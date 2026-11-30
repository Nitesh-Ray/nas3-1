"""Live feed ka engine: chhota in-process pub/sub.

Do jagah se events aate hain:
  1. API routes (approve / reject / model train) -> publish() se
  2. ETL (alag process me chalta hai) -> watch_ingestion() DB ke audit log ko poll karke pakadta hai

Subscribers (GraphQL subscription) ko events asyncio.Queue se milte hain.
"""
import asyncio
import datetime as dt
from dataclasses import dataclass

from sqlalchemy import select

from db.database import IngestionAuditLog, SessionLocal


@dataclass
class Event:
    kind: str  # ingestion | review | model | system
    message: str
    timestamp: str


def make_event(kind: str, message: str) -> Event:
    return Event(kind=kind, message=message, timestamp=dt.datetime.now(dt.timezone.utc).isoformat())


_loop: asyncio.AbstractEventLoop | None = None
_subscribers: set[asyncio.Queue[Event]] = set()


def bind_loop(loop: asyncio.AbstractEventLoop) -> None:
    """Server start par event loop yaad rakho (sync routes alag thread me chalte hain)."""
    global _loop
    _loop = loop


def _dispatch(event: Event) -> None:
    for q in list(_subscribers):
        try:
            q.put_nowait(event)
        except asyncio.QueueFull:
            pass  # dheema subscriber: purana event chhod do


def publish(kind: str, message: str) -> None:
    """Kisi bhi thread se safe. Loop na ho (jaise tests me) to chupchap kuch nahi karta."""
    if _loop is None or _loop.is_closed():
        return
    _loop.call_soon_threadsafe(_dispatch, make_event(kind, message))


async def subscribe():
    """Har subscriber ki apni queue; disconnect par queue hata do."""
    q: asyncio.Queue[Event] = asyncio.Queue(maxsize=100)
    _subscribers.add(q)
    try:
        while True:
            yield await q.get()
    finally:
        _subscribers.discard(q)


# ---- ETL ko pakadna ----

def _finished_runs() -> list[tuple[int, int, bool, str | None]]:
    """Wo ingestion runs jo khatam ho chuke hain (success ya fail). 'Started' wale chhod do."""
    with SessionLocal() as db:
        rows = db.scalars(
            select(IngestionAuditLog).order_by(IngestionAuditLog.id.desc()).limit(20)
        ).all()
        return [
            (r.id, r.rows_processed, bool(r.success), r.error_message)
            for r in rows
            if r.success or (r.error_message and r.error_message != "Started")
        ]


async def watch_ingestion(poll_seconds: float = 2.0) -> None:
    seen = {run[0] for run in await asyncio.to_thread(_finished_runs)}  # purane events dobara nahi
    while True:
        await asyncio.sleep(poll_seconds)
        try:
            runs = await asyncio.to_thread(_finished_runs)
        except Exception:
            continue  # DB abhi busy/down ho sakta hai, agle round me try
        for run_id, rows, ok, err in sorted(runs):
            if run_id in seen:
                continue
            seen.add(run_id)
            if ok:
                publish("ingestion", f"Ingestion run #{run_id} complete: {rows:,} rows loaded")
            else:
                publish("ingestion", f"Ingestion run #{run_id} failed: {err}")
