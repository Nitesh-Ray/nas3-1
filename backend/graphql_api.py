"""GraphQL layer: ek query (KPI summary) aur ek subscription (live ledger feed).

Endpoint: /graphql  (browser me kholo to GraphiQL playground milta hai)
"""
from collections import defaultdict
from statistics import median
from typing import AsyncGenerator

import strawberry
from sqlalchemy import func, select

import events
from db.database import NasData, SessionLocal

BASE_YEAR = "2011-12"
UNIT = "₹ Crore"


@strawberry.type
class KpiSummary:
    latest_year: str
    gdp_current: float  # ₹ lakh crore, current price
    gdp_constant: float  # ₹ lakh crore, constant price
    yoy_growth: float | None  # constant price, % (asli growth)
    sectors: int
    data_points: int
    years_span: str


@strawberry.type
class LedgerEvent:
    kind: str
    message: str
    timestamp: str


def _latest_rows(db, indicator: str):
    latest_rev = select(func.max(NasData.revision_id)).scalar_subquery()
    return (
        NasData.indicator == indicator,
        NasData.frequency == "Annual",
        NasData.base_year == BASE_YEAR,
        NasData.unit == UNIT,
        NasData.year_int.is_not(None),
        NasData.is_rejected.is_(False),
        NasData.revision_id == latest_rev,
    )


def compute_kpi_summary() -> KpiSummary:
    with SessionLocal() as db:
        gdp_rows = db.execute(
            select(NasData.year_int, NasData.current_price, NasData.constant_price).where(
                *_latest_rows(db, "Gross Domestic Product"), NasData.industry.is_(None)
            )
        ).all()
        if not gdp_rows:
            raise ValueError("Abhi koi data nahi hai. Pehle ETL chalao: python -m etl.ingest")

        by_year: dict[int, tuple[list[float], list[float]]] = defaultdict(lambda: ([], []))
        for year, cur, con in gdp_rows:
            if cur is not None:
                by_year[year][0].append(float(cur))
            if con is not None:
                by_year[year][1].append(float(con))
        # Ek saal ki kai rows (revisions) ho sakti hain -> median
        med = {y: (median(c) if c else 0.0, median(k) if k else 0.0) for y, (c, k) in by_year.items()}

        latest = max(med)
        cur, con = med[latest]
        prev_con = med.get(latest - 1, (0.0, 0.0))[1]
        yoy = (con / prev_con - 1) * 100 if prev_con else None

        sectors = db.scalar(
            select(func.count(func.distinct(NasData.industry))).where(
                *_latest_rows(db, "Gross Value Added"),
                NasData.year_int == latest,
                NasData.industry.is_not(None),
                NasData.industry.not_like("%Total%"),
            )
        )
        total = db.scalar(
            select(func.count()).select_from(NasData).where(NasData.is_rejected.is_(False))
        )

        return KpiSummary(
            latest_year=f"{latest}-{str(latest + 1)[-2:]}",
            gdp_current=cur / 1e5,
            gdp_constant=con / 1e5,
            yoy_growth=yoy,
            sectors=sectors or 0,
            data_points=total or 0,
            years_span=f"FY {min(med)} – FY {latest}",
        )


@strawberry.type
class Query:
    @strawberry.field
    def kpi_summary(self) -> KpiSummary:
        return compute_kpi_summary()


@strawberry.type
class Subscription:
    @strawberry.subscription
    async def ledger_feed(self) -> AsyncGenerator[LedgerEvent, None]:
        hello = events.make_event("system", "Live feed connected")
        yield LedgerEvent(kind=hello.kind, message=hello.message, timestamp=hello.timestamp)
        async for e in events.subscribe():
            yield LedgerEvent(kind=e.kind, message=e.message, timestamp=e.timestamp)


schema = strawberry.Schema(query=Query, subscription=Subscription)
