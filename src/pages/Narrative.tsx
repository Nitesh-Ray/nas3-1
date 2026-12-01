import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import GrowthChart from '../components/charts/GrowthChart'
import SeasonChart from '../components/charts/SeasonChart'
import SectorChart from '../components/charts/SectorChart'
import TradeChart, { type TradePoint } from '../components/charts/TradeChart'
import TrendChart from '../components/charts/TrendChart'
import QueryState from '../components/QueryState'
import PageHeader from '../components/PageHeader'
import { useAllData } from '../hooks/useApi'
import {
  annualSeries,
  filterRows,
  industryValues,
  isSector,
  quarterlySeries,
  seasonalIndex,
  yoyGrowth,
} from '../lib/data-utils'

const BASE = '2011-12'
const UNIT = '₹ Crore'

const CHAPTERS = [
  {
    title: 'The Long Arc',
    label: 'GDP over time: current vs constant price',
    text: 'The green dashed line is GDP at the prices of that year; the black line removes inflation. The gap between them is the effect of inflation. Real expansion shows in the black line.',
  },
  {
    title: 'The Shock',
    label: 'GDP growth, year on year',
    text: 'In FY2020-21 the pandemic pushed growth negative. Find the red bar, then watch the green bars return.',
  },
  {
    title: 'The Engine',
    label: 'Top sectors by GVA, latest year',
    text: 'Which sectors does the economy rest on today? The largest sectors in the latest year, by value added.',
  },
  {
    title: 'Seasonality',
    label: 'Quarter vs yearly average',
    text: 'The economy does not run evenly every quarter. Some quarters sit above the yearly average (festivals, harvest, government spending), others below.',
  },
  {
    title: 'Trade Balance',
    label: 'Exports vs imports',
    text: 'Beneath domestic growth sits the trade ledger. When imports exceed exports, the black line drops below zero.',
  },
]

function Empty() {
  return <p className="py-16 text-center font-mono text-sm text-muted">No data found for this chapter.</p>
}

export default function Narrative() {
  const [active, setActive] = useState(0)

  const f = { base_year: BASE, unit: UNIT }
  const gdp = useAllData({ indicator: 'Gross Domestic Product', frequency: 'Annual', ...f })
  const gva = useAllData({ indicator: 'Gross Value Added', frequency: 'Annual', ...f })
  const gdpQ = useAllData({ indicator: 'Gross Domestic Product', frequency: 'Quarterly', ...f })
  const exp = useAllData({ indicator: 'Export of Goods and Services', frequency: 'Annual', ...f })
  const imp = useAllData({ indicator: 'Import of Goods and Services', frequency: 'Annual', ...f })

  const arc = useMemo(() => {
    const rows = filterRows(gdp.data ?? [], { industry: null })
    const constant = annualSeries(rows, 'constant_price')
    const current = new Map(annualSeries(rows, 'current_price').map((p) => [p.year, p.value]))
    return {
      trend: constant.map((p) => ({ label: p.label, constant: p.value, current: current.get(p.year) ?? null })),
      growth: yoyGrowth(constant),
    }
  }, [gdp.data])

  const sectors = useMemo(() => {
    const rows = (gva.data ?? []).filter((r) => isSector(r.industry))
    if (rows.length === 0) return []
    const year = Math.max(...rows.map((r) => r.year_int ?? 0))
    return industryValues(rows, year, 'constant_price').slice(0, 8)
  }, [gva.data])

  const season = useMemo(() => {
    const rows = filterRows(gdpQ.data ?? [], { industry: null })
    return seasonalIndex(quarterlySeries(rows, 'constant_price'))
  }, [gdpQ.data])

  const trade = useMemo<TradePoint[]>(() => {
    const imports = new Map(annualSeries(imp.data ?? [], 'current_price').map((p) => [p.year, p.value]))
    return annualSeries(exp.data ?? [], 'current_price').flatMap((p) => {
      const im = imports.get(p.year)
      return im == null
        ? []
        : [{ label: p.label, exports: p.value / 1e5, imports: im / 1e5, balance: (p.value - im) / 1e5 }]
    })
  }, [exp.data, imp.data])

  // Active chapter ke hisaab se chart + uski loading state
  const panel = [
    { q: gdp, node: arc.trend.length > 0 ? <TrendChart data={arc.trend} /> : <Empty /> },
    { q: gdp, node: arc.growth.length > 1 ? <GrowthChart data={arc.growth} /> : <Empty /> },
    { q: gva, node: sectors.length > 0 ? <SectorChart data={sectors} /> : <Empty /> },
    { q: gdpQ, node: season.length > 0 ? <SeasonChart data={season} /> : <Empty /> },
    { q: exp.isPending ? exp : imp, node: trade.length > 0 ? <TradeChart data={trade} /> : <Empty /> },
  ][active]

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="001 / Narrative"
        title={<>INDIA&apos;S <span className="bg-volt px-2 text-black">ECONOMIC ENGINE</span></>}
        subtitle="One chart, five chapters. Pick a card below and the chart changes."
        chibi="narrative"
      />

      {/* Chart panel */}
      <section className="border-[3px] border-line bg-paper p-4 shadow-[8px_8px_0_var(--line)] md:p-6">
        <div className="mb-4 font-mono text-xs font-bold uppercase tracking-widest text-muted">
          {String(active + 1).padStart(2, '0')} · {CHAPTERS[active].label}
        </div>
        <QueryState isPending={panel.q.isPending} error={panel.q.error} />
        {!panel.q.isPending && !panel.q.error && panel.node}
      </section>

      {/* Chapter cards */}
      <section className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-6 pt-2">
        {CHAPTERS.map((c, i) => {
          const on = i === active
          return (
            <button
              key={c.title}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              className={`min-w-[250px] max-w-[300px] flex-1 snap-start border-[3px] bg-paper p-5 text-left transition-all ${
                on
                  ? '-translate-x-1 -translate-y-1 border-line shadow-[6px_6px_0_var(--cobalt)]'
                  : 'border-line/40 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="mb-3 flex items-center gap-3">
                <span className={`px-2 py-1 font-mono text-xs font-bold ${on ? 'bg-cobalt text-white' : 'border-2 border-line/40'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 className="font-display text-lg uppercase leading-tight">{c.title}</h2>
              </div>
              <p className="text-sm leading-relaxed text-muted">{c.text}</p>
            </button>
          )
        })}
      </section>

      <p className="font-mono text-sm">
        Now explore it yourself:{' '}
        <Link to="/dashboard" className="underline decoration-2 hover:bg-volt hover:text-black">
          Dashboard
        </Link>{' '}
        ·{' '}
        <Link to="/sectors" className="underline decoration-2 hover:bg-volt hover:text-black">
          Sectors
        </Link>
      </p>
    </div>
  )
}
