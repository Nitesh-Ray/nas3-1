import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { axisTick, tooltipStyle } from './chart-style'

export interface TradePoint {
  label: string
  exports: number // ₹ lakh crore
  imports: number
  balance: number // exports - imports
}

const fmt = (v: number) => `₹${v.toFixed(1)}L Cr`

// Exports vs imports ke beech ka fark = trade balance (kaali line; 0 se neeche = deficit)
export default function TradeChart({ data }: { data: TradePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={340}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="var(--muted)" strokeOpacity={0.25} vertical={false} />
        <XAxis dataKey="label" tick={axisTick} interval="preserveStartEnd" minTickGap={30} />
        <YAxis tick={axisTick} tickFormatter={(v: number) => `${v.toFixed(0)}L`} width={48} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(Number(v))} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }} />
        <Area dataKey="exports" name="Exports" stroke="var(--line)" strokeWidth={2} fill="var(--cobalt)" fillOpacity={0.55} isAnimationActive={false} />
        <Area dataKey="imports" name="Imports" stroke="var(--line)" strokeWidth={2} fill="var(--alert)" fillOpacity={0.45} isAnimationActive={false} />
        <Line dataKey="balance" name="Trade balance" stroke="var(--ink)" strokeWidth={2} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
