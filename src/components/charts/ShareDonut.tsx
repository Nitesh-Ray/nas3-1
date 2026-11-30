import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatCrore, type IndustryValue } from '../../lib/data-utils'
import { PALETTE } from './palette'
import { tooltipStyle } from './chart-style'

// Donut: har sector ka hissa (economy ka structure)
export default function ShareDonut({ data }: { data: IndustryValue[] }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <ResponsiveContainer width="100%" height={360}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="industry"
          innerRadius={70}
          outerRadius={115}
          stroke="var(--line)"
          strokeWidth={2}
          isAnimationActive={false}
        >
          {data.map((d, i) => (
            <Cell key={d.industry} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, name) => [`${formatCrore(Number(v))} (${((Number(v) / total) * 100).toFixed(1)}%)`, String(name)]}
        />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Mono, monospace' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
