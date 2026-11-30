import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatPercent, type SectorSummary } from '../../lib/data-utils'
import { axisTick, tooltipStyle } from './chart-style'

// Har sector ka YoY, diverging bars. Bar par click = sector select.
export default function SectorYoYChart({
  data,
  selected,
  onSelect,
}: {
  data: SectorSummary[]
  selected: string | null
  onSelect: (industry: string) => void
}) {
  const rows = data.filter((d) => d.growth != null).map((d) => ({ industry: d.industry, growth: d.growth as number }))
  return (
    <ResponsiveContainer width="100%" height={Math.max(300, rows.length * 30)}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="var(--muted)" strokeOpacity={0.25} horizontal={false} />
        <XAxis type="number" tick={axisTick} tickFormatter={(v: number) => `${v}%`} />
        <YAxis
          type="category"
          dataKey="industry"
          width={200}
          tick={{ ...axisTick, fontSize: 10 }}
          tickFormatter={(v: string) => (v.length > 30 ? `${v.slice(0, 28)}…` : v)}
        />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatPercent(Number(v), 2)} cursor={{ fill: 'var(--muted)', fillOpacity: 0.15 }} />
        <ReferenceLine x={0} stroke="var(--line)" strokeWidth={2} />
        <Bar dataKey="growth" name="YoY growth" stroke="var(--line)" strokeWidth={1.5} isAnimationActive={false}>
          {rows.map((r) => (
            <Cell
              key={r.industry}
              cursor="pointer"
              onClick={() => onSelect(r.industry)}
              fill={r.growth >= 0 ? 'var(--credit)' : 'var(--debit)'}
              fillOpacity={selected === null || selected === r.industry ? 1 : 0.25}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
