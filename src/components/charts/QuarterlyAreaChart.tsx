import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCrore } from '../../lib/data-utils'
import { axisTick, tooltipStyle } from './chart-style'

export interface QuarterRow {
  label: string
  current: number | null // ₹ crore
  constant: number | null
}

// Quarter-wise GDP: current (volt) vs constant (ink)
export default function QuarterlyAreaChart({ data }: { data: QuarterRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={340}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="var(--muted)" strokeOpacity={0.25} vertical={false} />
        <XAxis dataKey="label" tick={axisTick} interval="preserveStartEnd" minTickGap={60} />
        <YAxis tick={axisTick} tickFormatter={(v: number) => `${(v / 1e5).toFixed(0)}L`} width={48} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCrore(Number(v))} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }} />
        <Area dataKey="current" name="Current price" stroke="var(--line)" strokeWidth={2.5} fill="var(--volt)" fillOpacity={0.35} isAnimationActive={false} />
        <Area dataKey="constant" name="Constant price" stroke="var(--line)" strokeWidth={2} strokeDasharray="5 4" fill="var(--ink)" fillOpacity={0.12} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}
