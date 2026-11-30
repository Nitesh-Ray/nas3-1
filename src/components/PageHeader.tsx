import type { ReactNode } from 'react'
import Chibi, { type ChibiName } from './Chibi'

// Har page ka upar ka hissa: eyebrow, bada title, ek line ka subtitle, chibi mascot
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  chibi,
  children,
}: {
  eyebrow: string
  title: ReactNode
  subtitle: string
  chibi?: ChibiName
  children?: ReactNode
}) {
  return (
    <header className="relative mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl space-y-4">
        <div className="eyebrow">{eyebrow}</div>
        <h1 className="font-display text-4xl leading-none tracking-tighter md:text-6xl">{title}</h1>
        <p className="border-l-[3px] border-line pl-5 text-lg font-medium text-muted">{subtitle}</p>
        {children}
      </div>
      {chibi && <Chibi name={chibi} size={170} className="hidden md:block" />}
    </header>
  )
}
