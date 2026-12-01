import { Activity, BarChart3, IndianRupee, Layers, Percent, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import AnomalyTable from '../components/AnomalyTable'
import BacktestChart from '../components/charts/BacktestChart'
import ChartCard from '../components/ChartCard'
import ExpenditureChart from '../components/charts/ExpenditureChart'
import GdpForecastChart from '../components/charts/GdpForecastChart'
import GrowthChart from '../components/charts/GrowthChart'
import QuarterlyAreaChart from '../components/charts/QuarterlyAreaChart'
import SectorChart from '../components/charts/SectorChart'
import ShareDonut from '../components/charts/ShareDonut'
import TradeChart from '../components/charts/TradeChart'
import TrendChart from '../components/charts/TrendChart'
import CountUp from '../components/CountUp'
import InfoTip from '../components/InfoTip'
import KpiCard from '../components/KpiCard'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import SectionTitle from '../components/SectionTitle'
import { Badge } from '../components/ui/badge'
import { useAllData, useBacktest, useForecast, useHistory, useStatus } from '../hooks/useApi'
import { GLOSSARY } from '../lib/glossary'
import {
  annualSeries,
  expenditureMatrix,
  filterRows,
  formatPercent,
  industryValues,
  isSector,
  officialGrowth,
  quarterlySeries,
  tradeSeries,
  withOthers,
  yoyGrowth,
} from '../lib/data-utils'

const UNIT = '₹ Crore'
type Base = '2011-12' | '2022-23'

function Delta({ v, label }: { v: number | null | undefined; label: string }) {
  if (v == null) return null
  return (
    <span className={`delta-chip ${v >= 0 ? 'up' : 'down'}`}>
      {formatPercent(v)} {label}
    </span>
  )
}

export default function Dashboard() {
  const [base, setBase] = useState<Base>('2011-12')

  // Ek baar saare annual rows, baaki sab browser me filter (kam requests)
  const annual = useAllData({ frequency: 'Annual', base_year: base, unit: UNIT })
  const growthQ = useAllData({ indicator: 'GDP Growth Rate', frequency: 'Annual', base_year: base, unit: '%' })
  const quarterly = useAllData({ indicator: 'Gross Domestic Product', frequency: 'Quarterly', base_year: base, unit: UNIT })
  const history = useHistory()
  const forecast = useForecast(4)
  const backtest = useBacktest()
  const status = useStatus()

  const v = useMemo(() => {
    const rows = annual.data ?? []
    const gdpRows = filterRows(rows, { indicator: 'Gross Domestic Product', industry: null })
    const cur = annualSeries(gdpRows, 'current_price')
    const con = annualSeries(gdpRows, 'constant_price')
    const curMap = new Map(cur.map((p) => [p.year, p.value]))

    const gva = rows.filter((r) => r.indicator === 'Gross Value Added' && isSector(r.industry))
    const sYear = gva.length ? Math.max(...gva.map((r) => r.year_int ?? 0)) : null
    const sectorVals = sYear ? industryValues(gva, sYear, 'constant_price') : []

    return {
      cur,
      con,
      curG: yoyGrowth(cur),
      conG: yoyGrowth(con),
      trend: con.map((p) => ({ label: p.label, constant: p.value, current: curMap.get(p.year) ?? null })),
      sYear,
      sectorVals,
      donut: withOthers(sectorVals, 7),
      expenditure: expenditureMatrix(rows),
      trade: tradeSeries(rows),
    }
  }, [annual.data])

  const growth = useMemo(() => {
    const official = officialGrowth(growthQ.data ?? [])
    return official.length > 0 ? official : v.conG
  }, [growthQ.data, v.conG])

  const quarters = useMemo(() => {
    const rows = filterRows(quarterly.data ?? [], { industry: null })
    const cur = new Map(quarterlySeries(rows, 'current_price').map((p) => [p.label, p.value]))
    return quarterlySeries(rows, 'constant_price').map((p) => ({
      label: p.label,
      constant: p.value,
      current: cur.get(p.label) ?? null,
    }))
  }, [quarterly.data])

  const latestCur = v.curG.at(-1)
  const latestCon = v.conG.at(-1)
  const latestGrowth = growth.at(-1)
  const nextQ = forecast.data?.[0]
  const ing = status.data

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="002 / Macro indicators"
        title={<>MACRO <span className="bg-volt px-2 text-black">DASHBOARD</span></>}
        subtitle="India's economy at a glance: size, growth, forecast and structure. Hover the (i) icon on any card for a plain-language definition."
        chibi="magnifying"
      >
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {(['2011-12', '2022-23'] as const).map((b) => (
            <button key={b} type="button" onClick={() => setBase(b)} className={`pill ${base === b ? 'is-active' : ''}`}>
              Base {b}
            </button>
          ))}
          <InfoTip term="baseYear" />
          {ing?.timestamp && <Badge variant="mint">Ingested {new Date(ing.timestamp).toLocaleString()}</Badge>}
        </div>
      </PageHeader>

      {/* ---- KPI cards ---- */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          label="GDP · current price"
          tip="current"
          icon={<IndianRupee className="h-5 w-5" />}
          value={latestCur ? <CountUp value={latestCur.value / 1e5} prefix="₹" suffix=" L Cr" /> : '—'}
          sub={<Delta v={latestCur?.growth} label="YoY" />}
          spark={v.cur.slice(-12).map((p) => p.value / 1e5)}
        />
        <KpiCard
          label="GDP · constant price"
          tip="constant"
          icon={<BarChart3 className="h-5 w-5" />}
          value={latestCon ? <CountUp value={latestCon.value / 1e5} prefix="₹" suffix=" L Cr" /> : '—'}
          sub={<Delta v={latestCon?.growth} label="real YoY" />}
          spark={v.con.slice(-12).map((p) => p.value / 1e5)}
          delay={0.05}
        />
        <KpiCard
          label="GDP growth rate"
          tip="growthRate"
          icon={<Percent className="h-5 w-5" />}
          value={latestGrowth?.growth != null ? <CountUp value={latestGrowth.growth} suffix="%" /> : '—'}
          sub={<span className="font-mono text-xs text-muted">FY {latestGrowth?.label ?? '—'}</span>}
          spark={growth.map((p) => p.growth ?? 0).slice(-12)}
          delay={0.1}
        />
        <KpiCard
          label="Next quarter forecast"
          tip="forecast"
          icon={<Sparkles className="h-5 w-5" />}
          value={nextQ ? <CountUp value={nextQ.yhat / 1e5} prefix="₹" suffix=" L Cr" /> : '—'}
          sub={<span className="font-mono text-xs text-muted">{nextQ?.quarter ?? '—'} · base 2011-12</span>}
          delay={0.15}
        />
        <KpiCard
          label="Model error (MAPE)"
          tip="mape"
          icon={<Activity className="h-5 w-5" />}
          value={backtest.data ? <CountUp value={backtest.data.metrics.mape_pct} decimals={2} suffix="%" /> : '—'}
          sub={<span className="font-mono text-xs text-muted">backtest FY {backtest.data?.test_year ?? '—'}</span>}
          delay={0.2}
        />
        <KpiCard
          label="Sectors tracked"
          tip="gva"
          icon={<Layers className="h-5 w-5" />}
          value={<CountUp value={v.sectorVals.length} decimals={0} />}
          sub={<span className="font-mono text-xs text-muted">{(annual.data?.length ?? 0).toLocaleString('en-IN')} annual rows</span>}
          delay={0.25}
        />
      </div>

      {/* ---- 01 Size & growth ---- */}
      <SectionTitle no="01">Size & growth</SectionTitle>
      <div className="grid gap-8 lg:grid-cols-2">
        <ChartCard
          title="GDP trend"
          tip="current"
          how="The green dashed line is GDP at that year's prices; the black line removes inflation. The gap between them is the effect of inflation."
        >
          <Panel q={annual} ok={v.trend.length > 0}>
            <TrendChart data={v.trend} />
          </Panel>
        </ChartCard>
        <ChartCard
          title="GDP growth rate (YoY)"
          tip="growthRate"
          how="Green bar = the economy grew, red = it shrank. The red bar in FY2020-21 is the pandemic effect."
          delay={0.05}
        >
          <Panel q={growthQ} ok={growth.length > 1}>
            <GrowthChart data={growth} />
          </Panel>
        </ChartCard>
      </div>

      {/* ---- 02 Forecast ---- */}
      <SectionTitle no="02">Forecast & model</SectionTitle>
      <ChartCard
        title="Quarterly GDP + Prophet forecast"
        tip="confidence"
        how="The black line is actual quarterly GDP and the green dashed line is the model's estimate. The yellow band is the range: the real value usually lands inside it."
        action={<Badge variant="cobalt">Prophet · 4 quarters</Badge>}
      >
        <Panel
          q={{ isPending: history.isPending || forecast.isPending, error: history.error ?? forecast.error }}
          ok={(history.data?.length ?? 0) > 0}
        >
          <GdpForecastChart history={history.data ?? []} forecast={forecast.data ?? []} />
        </Panel>
      </ChartCard>
      <div className="grid gap-8 lg:grid-cols-2">
        <ChartCard
          title="Backtest: the model's report card"
          tip="backtest"
          how="We hid one full year, asked the model to predict it, then compared with reality. The closer the two lines, the better the model."
          action={backtest.data && <Badge variant="volt">MAE ₹{(backtest.data.metrics.mae / 1e5).toFixed(1)}L</Badge>}
        >
          <Panel q={backtest} ok={(backtest.data?.details.length ?? 0) > 0}>
            <BacktestChart data={backtest.data?.details ?? []} />
          </Panel>
        </ChartCard>
        <ChartCard
          title="Quarterly GDP: current vs constant"
          tip="seasonality"
          how="Splitting by quarter reveals the yearly pattern: some quarters are consistently higher."
          delay={0.05}
        >
          <Panel q={quarterly} ok={quarters.length > 0}>
            <QuarterlyAreaChart data={quarters} />
          </Panel>
        </ChartCard>
      </div>

      {/* ---- 03 Structure ---- */}
      <SectionTitle no="03">Economy structure</SectionTitle>
      <div className="grid gap-8 lg:grid-cols-2">
        <ChartCard
          title={`Top sectors by GVA ${v.sYear ?? ''}`}
          tip="gva"
          how="Which sectors add the most value in the latest year (constant price)."
        >
          <Panel q={annual} ok={v.sectorVals.length > 0}>
            <SectorChart data={v.sectorVals.slice(0, 10)} />
          </Panel>
        </ChartCard>
        <ChartCard
          title="Sector share of GVA"
          how="The structure of the economy: how much each sector contributes. Small sectors are grouped under 'Others'."
          delay={0.05}
        >
          <Panel q={annual} ok={v.donut.length > 0}>
            <ShareDonut data={v.donut} />
          </Panel>
        </ChartCard>
      </div>

      <ChartCard
        title="Expenditure components"
        tip="expenditure"
        how="GDP by spending: consumption + investment + government spending + exports. Imports are subtracted, so they appear as the separate red dashed line."
      >
        <Panel q={annual} ok={v.expenditure.length > 0}>
          <ExpenditureChart data={v.expenditure} />
        </Panel>
      </ChartCard>

      <div className="grid gap-8 lg:grid-cols-2">
        <ChartCard
          title="Trade balance"
          tip="tradeBalance"
          how="Blue = exports, red = imports. The black dashed line is the difference: below zero means a trade deficit."
        >
          <Panel q={annual} ok={v.trade.length > 0}>
            <TradeChart data={v.trade} />
          </Panel>
        </ChartCard>
        <ChartCard title="How is GDP measured?" tip="expenditure" delay={0.05}>
          <p className="mb-4 border-[3px] border-line bg-ink p-4 text-center font-mono text-lg font-bold text-paper">
            GDP = C + I + G + (X − M)
          </p>
          <ul className="space-y-3 text-sm">
            <li><Badge variant="volt">C</Badge> <b>{GLOSSARY.pfce.term}:</b> {GLOSSARY.pfce.short}</li>
            <li><Badge variant="mint">G</Badge> <b>{GLOSSARY.gfce.term}:</b> {GLOSSARY.gfce.short}</li>
            <li><Badge variant="ink">I</Badge> <b>{GLOSSARY.gfcf.term}:</b> {GLOSSARY.gfcf.short}</li>
            <li><Badge variant="cobalt">X−M</Badge> <b>{GLOSSARY.tradeBalance.term}:</b> {GLOSSARY.tradeBalance.short}</li>
          </ul>
        </ChartCard>
      </div>

      {/* ---- 04 Data quality ---- */}
      <SectionTitle no="04">Data quality</SectionTitle>
      <div className="grid gap-8 lg:grid-cols-3">
        <ChartCard
          title="Anomaly review"
          tip="anomaly"
          how="Rows flagged by a statistical rule. OK = the data is fine, REJECT = it is wrong (soft delete, the row stays in the database). The live feed shows the event."
          className="lg:col-span-2"
        >
          <AnomalyTable />
        </ChartCard>
        <ChartCard title="Data provenance" tip="provenance" delay={0.05}>
          {ing?.timestamp ? (
            <dl className="space-y-3 font-mono text-xs">
              <div className="flex justify-between gap-3"><dt className="text-muted">Status</dt><dd><Badge variant={ing.success ? 'mint' : 'alert'}>{ing.success ? 'success' : 'failed'}</Badge></dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Rows</dt><dd>{(ing.rows_processed ?? 0).toLocaleString('en-IN')}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">When</dt><dd>{new Date(ing.timestamp).toLocaleString()}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">SHA-256</dt><dd title={ing.source_file_hash ?? ''}>{ing.source_file_hash?.slice(0, 12) ?? '—'}…</dd></div>
              <a href="/graphql" target="_blank" rel="noreferrer" className="block border-t-2 border-line pt-3 underline decoration-2 hover:bg-volt hover:text-black">
                Open GraphQL playground →
              </a>
            </dl>
          ) : (
            <p className="font-mono text-sm text-muted">No ingestion has run yet.</p>
          )}
        </ChartCard>
      </div>
    </div>
  )
}
