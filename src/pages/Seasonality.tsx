import { CalendarDays, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import QuarterlyAreaChart from '../components/charts/QuarterlyAreaChart'
import SeasonChart from '../components/charts/SeasonChart'
import ChartCard from '../components/ChartCard'
import KpiCard from '../components/KpiCard'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import { Badge } from '../components/ui/badge'
import { useAllData } from '../hooks/useApi'
import { filterRows, formatPercent, quarterlySeries, seasonalIndex } from '../lib/data-utils'

const MONTHS: Record<string, string> = {
  Q1: 'Apr – Jun',
  Q2: 'Jul – Sep',
  Q3: 'Oct – Dec',
  Q4: 'Jan – Mar',
}

export default function Seasonality() {
  const gdp = useAllData({
    indicator: 'Gross Domestic Product',
    frequency: 'Quarterly',
    base_year: '2011-12',
    unit: '₹ Crore',
  })

  const v = useMemo(() => {
    const rows = filterRows(gdp.data ?? [], { industry: null })
    const cur = new Map(quarterlySeries(rows, 'current_price').map((p) => [p.label, p.value]))
    const constant = quarterlySeries(rows, 'constant_price')
    const season = seasonalIndex(constant)
    const sorted = [...season].sort((a, b) => b.deviation - a.deviation)
    return {
      season,
      strongest: sorted[0],
      weakest: sorted.at(-1),
      area: constant.map((p) => ({ label: p.label, constant: p.value, current: cur.get(p.label) ?? null })),
    }
  }, [gdp.data])

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="004 / Seasonal patterns"
        title={<>SEASON<span className="bg-volt px-2 text-black">ALITY</span></>}
        subtitle="The economy does not run evenly every quarter. See which quarters sit above or below the yearly average."
        chibi="seasons"
      />

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          label="Strongest quarter"
          tip="seasonality"
          icon={<TrendingUp className="h-5 w-5" />}
          value={v.strongest?.quarter ?? '—'}
          sub={
            v.strongest ? (
              <span className="delta-chip up">{formatPercent(v.strongest.deviation, 2)} vs avg · {MONTHS[v.strongest.quarter]}</span>
            ) : null
          }
        />
        <KpiCard
          label="Weakest quarter"
          icon={<TrendingDown className="h-5 w-5" />}
          value={v.weakest?.quarter ?? '—'}
          sub={
            v.weakest ? (
              <span className="delta-chip down">{formatPercent(v.weakest.deviation, 2)} vs avg · {MONTHS[v.weakest.quarter]}</span>
            ) : null
          }
          delay={0.05}
        />
        <KpiCard
          label="Fiscal year"
          tip="fiscalYear"
          icon={<CalendarDays className="h-5 w-5" />}
          value="Apr → Mar"
          sub={<span className="font-mono text-xs text-muted">Q1 = Apr–Jun · Q4 = Jan–Mar</span>}
          delay={0.1}
        />
      </div>

      <ChartCard
        title="Quarter vs yearly average"
        tip="seasonality"
        how="For each year we averaged its 4 quarters, measured how far Q1–Q4 sit above or below that average, then averaged across years. It is a simple ratio and still contains some within-year growth, which is why Q4 often looks higher."
      >
        <Panel q={gdp} ok={v.season.length > 0}>
          <SeasonChart data={v.season} />
        </Panel>
      </ChartCard>

      <div className="grid gap-8 lg:grid-cols-3">
        <ChartCard
          title="Quarterly GDP: current vs constant"
          tip="current"
          how="Quarter-wise GDP. Shows both the ups and downs within a year and the long-run trend."
          className="lg:col-span-2"
        >
          <Panel q={gdp} ok={v.area.length > 0}>
            <QuarterlyAreaChart data={v.area} />
          </Panel>
        </ChartCard>
        <ChartCard title="Fiscal quarters" tip="fiscalYear" delay={0.05}>
          <ul className="space-y-3">
            {Object.entries(MONTHS).map(([q, m]) => (
              <li key={q} className="flex items-center justify-between border-b-2 border-line/20 pb-2 text-sm">
                <Badge variant="cobalt">{q}</Badge>
                <span className="font-mono">{m}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            India&apos;s financial year starts in April, so &quot;Q4&quot; is January–March of the following calendar year.
          </p>
        </ChartCard>
      </div>
    </div>
  )
}
