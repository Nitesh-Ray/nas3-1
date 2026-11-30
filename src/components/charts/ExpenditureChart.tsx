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
import type { YearRow } from '../../lib/data-utils'
import { axisTick, tooltipStyle } from './chart-style'

// GDP = C + I + G + (X - M). Pehle 4 stack hote hain, imports (jo ghatta hai) alag dashed line.
const STACK = [
  { key: 'Private consumption', color: '#d4ff3a' },
  { key: 'Government spending', color: '#00d97e' },
  { key: 'Investment (GFCF)', color: '#a855f7' },
  { key: 'Exports', color: '#2b2bff' },
]

export default function ExpenditureChart({ data }: { data: YearRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={380}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="var(--muted)" strokeOpacity={0.25} vertical={false} />
        <XAxis dataKey="label" tick={axisTick} interval="preserveStartEnd" minTickGap={30} />
        <YAxis tick={axisTick} tickFormatter={(v: number) => `${v.toFixed(0)}L`} width={48} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => `₹${Number(v).toFixed(1)}L Cr`} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }} />
        {STACK.map((s) => (
          <Area
            key={s.key}
            dataKey={s.key}
            stackId="gdp"
            stroke="var(--line)"
            strokeWidth={1.5}
            fill={s.color}
            fillOpacity={0.85}
            isAnimationActive={false}
          />
        ))}
        <Line dataKey="Imports" stroke="var(--alert)" strokeWidth={3} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
