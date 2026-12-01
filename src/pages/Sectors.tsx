import { ArrowRight, Factory, TrendingDown, TrendingUp, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CompositionChart from '../components/charts/CompositionChart'
import SectorChart from '../components/charts/SectorChart'
import SectorYoYChart from '../components/charts/SectorYoYChart'
import ShareDonut from '../components/charts/ShareDonut'
import ChartCard from '../components/ChartCard'
import InfoTip from '../components/InfoTip'
import KpiCard from '../components/KpiCard'
import PageHeader from '../components/PageHeader'
import Panel from '../components/Panel'
import SectionTitle from '../components/SectionTitle'
import SectorCard from '../components/SectorCard'
import { PALETTE } from '../components/charts/palette'
import { useAllData } from '../hooks/useApi'
import { formatPercent, sectorMatrix, sectorSummaries, sectorYears, withOthers } from '../lib/data-utils'

const UNIT = '₹ Crore'
type Base = '2011-12' | '2022-23'
type Filter = 'all' | 'growing' | 'contracting'

function TopList({
  items,
  tone,
  onSelect,
}: {
  items: { industry: string; growth: number | null }[]
  tone: 'up' | 'down'
  onSelect: (i: string) => void
}) {
  if (items.length === 0) return <p className="font-mono text-sm text-muted">None this year.</p>
  return (
    <ul className="space-y-2">
      {items.map((s, i) => (
        <li key={s.industry}>
          <button
            type="button"
            onClick={() => onSelect(s.industry)}
            className="flex w-full items-center justify-between gap-3 border-b-2 border-line/20 pb-2 text-left text-sm font-semibold transition-colors hover:text-cobalt"
          >
            <span className="truncate">{i + 1}. {s.industry}</span>
            <span className={`delta-chip ${tone}`}>{formatPercent(s.growth)}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export default function Sectors() {
  const [base, setBase] = useState<Base>('2011-12')
  const [pickedYear, setPickedYear] = useState<number | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('all')

  const gva = useAllData({ indicator: 'Gross Value Added', frequency: 'Annual', base_year: base, unit: UNIT })

  const view = useMemo(() => {
    const rows = gva.data ?? []
    const years = sectorYears(rows)
    const year = pickedYear && years.includes(pickedYear) ? pickedYear : (years.at(-1) ?? null)
    const summaries = year ? sectorSummaries(rows, year, 'constant_price') : []
    const byGrowth = summaries
      .filter((s) => s.growth != null)
      .sort((a, b) => (b.growth ?? 0) - (a.growth ?? 0))
    const industries = summaries.map((s) => s.industry)
    return {
      years,
      year,
      summaries,
      industries,
      growing: byGrowth.filter((s) => (s.growth ?? 0) > 0).slice(0, 5),
      contracting: byGrowth.filter((s) => (s.growth ?? 0) < 0).reverse().slice(0, 5),
      fastest: byGrowth[0],
      slowest: byGrowth.at(-1),
      matrix: sectorMatrix(rows, industries, 'constant_price'),
      values: summaries.map((s) => ({ industry: s.industry, value: s.value })),
    }
  }, [gva.data, pickedYear])

  const total = view.values.reduce((s, v) => s + v.value, 0)
  const largest = view.summaries[0]
  const yoyRows =
    filter === 'all'
      ? view.summaries
      : view.summaries.filter((s) => (filter === 'growing' ? (s.growth ?? 0) > 0 : (s.growth ?? 0) < 0))

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="003 / Industry breakdown"
        title={<>SECTORAL <span className="bg-volt px-2 text-black">VIEW</span></>}
        subtitle="Which sectors are growing, which are shrinking, and how the structure of the economy has shifted. Click any sector to dive in."
        chibi="industry"
      >
        <div className="flex flex-wrap items-center gap-3 pt-2">
          {(['2011-12', '2022-23'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                setBase(b)
                setPickedYear(null)
                setSelected(null)
              }}
              className={`pill ${base === b ? 'is-active' : ''}`}
            >
              Base {b}
            </button>
          ))}
          <InfoTip term="baseYear" />
          <select
            value={view.year ?? ''}
            onChange={(e) => setPickedYear(Number(e.target.value))}
            aria-label="Choose year"
            className="cursor-pointer border-[3px] border-line bg-paper px-3 py-1.5 font-mono text-xs font-bold shadow-[3px_3px_0_var(--line)] outline-none focus:bg-volt focus:text-black"
          >
            {view.years.map((y) => (
              <option key={y} value={y}>
                FY {y}-{String(y + 1).slice(-2)}
              </option>
            ))}
          </select>
          {selected && (
            <>
              <Link to={`/sectors/${encodeURIComponent(selected)}`} className="pill !bg-volt !text-black">
                {selected.length > 24 ? `${selected.slice(0, 22)}…` : selected} · Deep dive{' '}
                <ArrowRight className="ml-1 inline h-3 w-3" />
              </Link>
              <button type="button" onClick={() => setSelected(null)} className="pill" aria-label="Clear selection">
                <X className="inline h-3 w-3" /> Clear
              </button>
            </>
          )}
        </div>
      </PageHeader>

      {/* ---- Summary cards ---- */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Sectors tracked"
          tip="gva"
          icon={<Factory className="h-5 w-5" />}
          value={view.summaries.length}
          sub={<span className="font-mono text-xs text-muted">FY {view.year ?? '—'} · base {base}</span>}
        />
        <KpiCard
          label="Largest sector"
          icon={<Factory className="h-5 w-5" />}
          value={<span className="line-clamp-2 text-xl leading-tight">{largest?.industry ?? '—'}</span>}
          sub={
            largest && total > 0 ? (
              <span className="delta-chip up">{((largest.value / total) * 100).toFixed(1)}% of GVA</span>
            ) : null
          }
          delay={0.05}
        />
        <KpiCard
          label="Fastest growing"
          tip="yoy"
          icon={<TrendingUp className="h-5 w-5" />}
          value={<span className="line-clamp-2 text-xl leading-tight">{view.fastest?.industry ?? '—'}</span>}
          sub={view.fastest ? <span className="delta-chip up">{formatPercent(view.fastest.growth)}</span> : null}
          delay={0.1}
        />
        <KpiCard
          label="Biggest drag"
          tip="yoy"
          icon={<TrendingDown className="h-5 w-5" />}
          value={<span className="line-clamp-2 text-xl leading-tight">{view.slowest?.industry ?? '—'}</span>}
          sub={
            view.slowest ? (
              <span className={`delta-chip ${(view.slowest.growth ?? 0) >= 0 ? 'up' : 'down'}`}>
                {formatPercent(view.slowest.growth)}
              </span>
            ) : null
          }
          delay={0.15}
        />
      </div>

      {/* ---- 01 Composition ---- */}
      <SectionTitle no="01">Structure over time</SectionTitle>
      <div className="grid gap-8 lg:grid-cols-3">
        <ChartCard
          title="Economy composition"
          tip="gva"
          how="Each year adds up to 100%. Click an area or a legend item to highlight that sector."
          className="lg:col-span-2"
        >
          <Panel q={gva} ok={view.matrix.length > 0}>
            <CompositionChart data={view.matrix} industries={view.industries} selected={selected} onSelect={setSelected} />
          </Panel>
        </ChartCard>
        <div className="flex flex-col gap-8">
          <ChartCard title={`Top 5 growing · FY ${view.year ?? ''}`} tip="yoy">
            <TopList items={view.growing} tone="up" onSelect={setSelected} />
          </ChartCard>
          <ChartCard title="Top contracting" delay={0.05}>
            <TopList items={view.contracting} tone="down" onSelect={setSelected} />
          </ChartCard>
        </div>
      </div>

      {/* ---- 02 Sector cards ---- */}
      <SectionTitle no="02">All sectors</SectionTitle>
      <Panel q={gva} ok={view.summaries.length > 0}>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {view.summaries.map((s, i) => (
            <SectorCard
              key={s.industry}
              s={s}
              color={PALETTE[i % PALETTE.length]}
              dim={selected !== null && selected !== s.industry}
              delay={Math.min(i * 0.04, 0.4)}
            />
          ))}
        </div>
      </Panel>

      {/* ---- 03 Growth & share ---- */}
      <SectionTitle no="03">Growth & share</SectionTitle>
      <ChartCard
        title={`YoY growth by sector · FY ${view.year ?? ''}`}
        tip="yoy"
        how="How much each sector grew or shrank versus the previous year (constant price). Click a bar to select a sector."
        action={
          <div className="flex gap-2">
            {(['all', 'growing', 'contracting'] as const).map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={`pill ${filter === f ? 'is-active' : ''}`}>
                {f}
              </button>
            ))}
          </div>
        }
      >
        <Panel q={gva} ok={yoyRows.length > 0}>
          <SectorYoYChart data={yoyRows} selected={selected} onSelect={setSelected} />
        </Panel>
      </ChartCard>

      <div className="grid gap-8 lg:grid-cols-2">
        <ChartCard title="Top sectors by GVA" how="The largest sectors at constant prices for the selected year.">
          <Panel q={gva} ok={view.values.length > 0}>
            <SectorChart data={view.values.slice(0, 10)} />
          </Panel>
        </ChartCard>
        <ChartCard title="Share of total GVA" how="Small sectors are grouped under 'Others'." delay={0.05}>
          <Panel q={gva} ok={view.values.length > 0}>
            <ShareDonut data={withOthers(view.values, 7)} />
          </Panel>
        </ChartCard>
      </div>
    </div>
  )
}
