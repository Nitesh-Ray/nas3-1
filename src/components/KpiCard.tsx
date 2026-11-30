import type { ReactNode } from 'react'
import type { GlossaryKey } from '../lib/glossary'
import Sparkline from './charts/Sparkline'
import InfoTip from './InfoTip'
import Reveal from './Reveal'

// Bada KPI card: label + icon, bada number, chhoti line (delta) aur sparkline
export default function KpiCard({
  label,
  tip,
  icon,
  value,
  sub,
  spark,
  delay = 0,
}: {
  label: string
  tip?: GlossaryKey
  icon: ReactNode
  value: ReactNode
  sub?: ReactNode
  spark?: number[]
  delay?: number
}) {
  return (
    <Reveal delay={delay} className="h-full">
      <div className="flex h-full flex-col justify-between gap-4 border-[3px] border-line bg-paper p-5 shadow-[6px_6px_0_var(--line)] transition-transform duration-200 hover:-translate-y-1">
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted">
            {label}
            {tip && <InfoTip term={tip} />}
          </span>
          <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-line bg-volt text-black">{icon}</span>
        </div>
        <div className="font-display text-3xl leading-none">{value}</div>
        <div className="flex items-end justify-between gap-2">
          <div className="text-sm">{sub}</div>
          {spark && <Sparkline data={spark} />}
        </div>
      </div>
    </Reveal>
  )
}
