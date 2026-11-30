import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCrore } from '../../lib/data-utils'
import { axisTick, tooltipStyle } from './chart-style'

export interface BacktestRow {
  quarter: string
  actual: number // ₹ crore
  predicted: number
}

// Model ki report card: asli (kaali) vs model ne jo socha (cobalt dashed)
export default function BacktestChart({ data }: { data: BacktestRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="var(--muted)" strokeOpacity={0.25} vertical={false} />
        <XAxis dataKey="quarter" tick={axisTick} />
        <YAxis
          tick={axisTick}
          tickFormatter={(v: number) => `${(v / 1e5).toFixed(0)}L`}
          width={48}
          domain={['auto', 'auto']}
        />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCrore(Number(v))} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }} />
        <Line dataKey="actual" name="Actual" stroke="var(--ink)" strokeWidth={3} dot={{ r: 4, fill: 'var(--paper)', stroke: 'var(--ink)', strokeWidth: 2 }} isAnimationActive={false} />
        <Line dataKey="predicted" name="Model prediction" stroke="var(--cobalt)" strokeWidth={3} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
