import { Link } from 'react-router-dom'
import { formatCrore, formatPercent, type SectorSummary } from '../lib/data-utils'
import Sparkline from './charts/Sparkline'
import Reveal from './Reveal'

// Ek sector ka card: naam, value, YoY chip, sparkline. Click = deep-dive page.
export default function SectorCard({
  s,
  color,
  dim,
  delay = 0,
}: {
  s: SectorSummary
  color: string
  dim: boolean
  delay?: number
}) {
  const up = (s.growth ?? 0) >= 0
  return (
    <Reveal delay={delay} className="h-full">
      <Link
        to={`/sectors/${encodeURIComponent(s.industry)}`}
        className={`b-card flex h-full flex-col justify-between gap-4 !p-5 !shadow-[6px_6px_0_var(--line)] ${dim ? 'opacity-30 grayscale' : ''}`}
      >
        <div className="flex items-start gap-3">
          <span className="mt-1 h-3 w-3 shrink-0 border-2 border-line" style={{ background: color }} />
          <h3 className="line-clamp-2 font-display text-sm uppercase leading-snug" title={s.industry}>
            {s.industry}
          </h3>
        </div>
        <div className="font-display text-2xl leading-none">{formatCrore(s.value)}</div>
        <div className="flex items-end justify-between gap-2">
          {s.growth != null ? (
            <span className={`delta-chip ${up ? 'up' : 'down'}`}>{formatPercent(s.growth)}</span>
          ) : (
            <span className="font-mono text-xs text-muted">—</span>
          )}
          <Sparkline data={s.spark} color={up ? 'var(--credit)' : 'var(--debit)'} />
        </div>
      </Link>
    </Reveal>
  )
}
