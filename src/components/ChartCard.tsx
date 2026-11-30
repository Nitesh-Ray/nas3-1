import type { ReactNode } from 'react'
import type { GlossaryKey } from '../lib/glossary'
import InfoTip from './InfoTip'
import Reveal from './Reveal'

// Har chart ka standard card: title + (i) tip + "kaise padhein" + chart
export default function ChartCard({
  title,
  tip,
  how,
  action,
  children,
  className = '',
  delay = 0,
}: {
  title: string
  tip?: GlossaryKey
  how?: string
  action?: ReactNode
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <Reveal delay={delay} className={`h-full ${className}`}>
      <section className="flex h-full flex-col border-[3px] border-line bg-paper p-5 shadow-[8px_8px_0_var(--line)] md:p-6">
        <header className="mb-1 flex items-start justify-between gap-3">
          <h3 className="font-display text-lg uppercase leading-tight">
            {title}
            {tip && <InfoTip term={tip} />}
          </h3>
          {action}
        </header>
        {how && <p className="mb-4 text-sm leading-relaxed text-muted">{how}</p>}
        <div className="min-h-0 flex-1">{children}</div>
      </section>
    </Reveal>
  )
}
