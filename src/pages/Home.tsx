import { Link } from 'react-router-dom'
import Card from '../components/Card'
import Chibi from '../components/Chibi'
import Reveal from '../components/Reveal'
import { Badge } from '../components/ui/badge'
import Odometer from '../components/Odometer'
import { useKpi } from '../hooks/useKpi'
import { useLedgerFeed } from '../hooks/useLedgerFeed'
import { formatPercent } from '../lib/data-utils'

const KIND_STYLE: Record<string, string> = {
  ingestion: 'bg-cobalt text-white',
  review: 'bg-volt text-black',
  model: 'bg-mint text-black',
  system: 'bg-ink text-paper',
}

const ENTRIES = [
  { to: '/narrative', tag: '+ CREDIT', tagClass: 'bg-mint text-black', icon: '📖', title: 'The Long Arc', text: 'One chart, five chapters: the story of GDP, from the pandemic shock to trade.' },
  { to: '/dashboard', tag: 'DATA', tagClass: 'bg-cobalt text-white', icon: '📈', title: 'Macro Dashboard', text: 'GDP, Prophet forecast, sector GVA and anomaly review in one place.' },
  { to: '/sectors', tag: 'DEEP DIVE', tagClass: 'bg-paper text-ink', icon: '🏭', title: 'Sectors', text: 'Which sectors are growing and which are shrinking. Click any sector to dive in.' },
  { to: '/seasonality', tag: 'PATTERN', tagClass: 'bg-volt text-black', icon: '🔁', title: 'Seasonality', text: 'Which quarters run above or below the yearly average.' },
  { to: '/learn', tag: 'START HERE', tagClass: 'bg-alert text-white', icon: '🎓', title: 'Learn the basics', text: 'Terms like GDP, GVA and constant price in plain language, and how this project is built.' },
]

export default function Home() {
  const kpi = useKpi()
  const feed = useLedgerFeed(8)
  const k = kpi.data

  return (
    <div className="space-y-16">
      {/* ---- Hero ---- */}
      <section className="relative space-y-8 border-b-[3px] border-line pb-14">
        <Chibi name="accountant" size={230} className="absolute right-0 top-0 hidden lg:block" />
        <div className="eyebrow">
          <span className={`live-dot ${feed.status === 'offline' ? '!animate-none opacity-30' : ''}`} />
          {feed.status === 'live' ? 'Live ledger feed' : feed.status === 'connecting' ? 'Connecting…' : 'Feed offline'}
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <span className="font-display text-[clamp(2.5rem,8vw,6rem)] leading-none">₹</span>
          {k ? (
            <div className="border-4 border-line bg-ink px-4 py-2 text-paper shadow-[8px_8px_0_var(--cobalt)]">
              <Odometer value={k.gdpCurrent} className="font-display text-[clamp(3rem,10vw,7rem)]" />
            </div>
          ) : (
            <div className="h-[clamp(5rem,14vw,9rem)] w-72 animate-pulse border-4 border-line bg-ink/10" />
          )}
          <span className="mb-3 font-mono text-lg font-semibold">LAKH CR</span>
          {k?.yoyGrowth != null && (
            <span className={`delta-chip mb-3 ${k.yoyGrowth >= 0 ? 'up' : 'down'}`}>
              {formatPercent(k.yoyGrowth, 1)} REAL YoY
            </span>
          )}
        </div>

        {kpi.isError && (
          <p className="font-mono text-sm text-debit">
            {kpi.error instanceof Error ? kpi.error.message : 'Could not load KPIs'}
          </p>
        )}
        <p className="font-mono text-sm uppercase tracking-wide text-muted">
          Latest annual GDP (current prices){k ? ` · FY ${k.latestYear}` : ''} · base year 2011-12
        </p>
        <p className="max-w-[34ch] border-l-[3px] border-line pl-5 text-[clamp(1.4rem,2.6vw,2.1rem)] font-medium leading-snug">
          India&apos;s economy, decoded one ledger entry at a time.
        </p>

        {k && (
          <div className="flex flex-wrap gap-x-10 gap-y-2 font-mono text-sm">
            <span><b>{k.sectors}</b> sectors</span>
            <span><b>{k.dataPoints.toLocaleString('en-IN')}</b> data points</span>
            <span><b>{k.yearsSpan}</b></span>
          </div>
        )}
      </section>

      {/* ---- Live feed ---- */}
      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Live ledger feed · GraphQL subscription">
          {feed.events.length === 0 ? (
            <p className="font-mono text-sm text-muted">Waiting for events…</p>
          ) : (
            <ul className="space-y-2">
              {feed.events.map((e, i) => (
                <li key={`${e.timestamp}-${i}`} className="feed-in flex flex-wrap items-center gap-3 font-mono text-xs">
                  <span className="text-muted">{new Date(e.timestamp).toLocaleTimeString()}</span>
                  <span className={`px-2 py-0.5 font-bold uppercase ${KIND_STYLE[e.kind] ?? KIND_STYLE.system}`}>
                    {e.kind}
                  </span>
                  <span>{e.message}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="How to see it live">
          <p className="text-sm text-muted">
            Click <b>OK</b> or <b>REJECT</b> on an anomaly in the Dashboard, or run{' '}
            <code className="font-mono">uv run python -m etl.ingest</code> in a terminal. The event shows up here instantly, no refresh.
          </p>
        </Card>
      </section>

      {/* ---- Ledger entries ---- */}
      <section>
        <div className="mb-8 border-b-[3px] border-line pb-3 font-mono text-xs uppercase tracking-[0.15em]">
          002 / Ledger entries
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {ENTRIES.map((e, i) => (
            <Reveal key={e.to} delay={i * 0.06} className="h-full">
            <Link to={e.to} className="b-card h-full">
              <span className={`absolute right-0 top-0 border-b-[3px] border-l-[3px] border-line px-3 py-2 font-mono text-xs font-bold tracking-wider ${e.tagClass}`}>
                {e.tag}
              </span>
              <span className="mb-4 block text-4xl">{e.icon}</span>
              <h3 className="mb-2 font-display text-2xl leading-tight">{e.title}</h3>
              <p className="text-sm text-muted">{e.text}</p>
            </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---- Built with ---- */}
      <Reveal>
        <section className="border-[3px] border-line bg-ink p-6 text-paper shadow-[8px_8px_0_var(--cobalt)]">
          <p className="mb-4 font-mono text-xs font-bold uppercase tracking-[0.15em]">Built with</p>
          <div className="flex flex-wrap gap-2">
            {['FastAPI', 'PostgreSQL', 'GraphQL', 'WebSocket', 'Prophet', 'pandas', 'React 19', 'TypeScript', 'Recharts', 'GSAP', 'Docker', 'pytest'].map((t) => (
              <Badge key={t} variant="volt">{t}</Badge>
            ))}
          </div>
          <p className="mt-4 text-sm opacity-80">
            Idempotent ETL, anomaly review, a live GraphQL feed and time-series forecasting. See the{' '}
            <Link to="/learn" className="underline decoration-2 hover:bg-volt hover:text-black">Learn</Link> page for details.
          </p>
        </section>
      </Reveal>
    </div>
  )
}
