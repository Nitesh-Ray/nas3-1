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
import { formatCrore, type YearRow } from '../../lib/data-utils'
import { PALETTE } from './palette'
import { axisTick, tooltipStyle } from './chart-style'

// 100% stacked area: har saal ka total 100%, to sirf *hissa* dikhta hai (structural shift).
// Kisi area ya legend par click = us sector ko select/isolate.
export default function CompositionChart({
  data,
  industries,
  selected,
  onSelect,
}: {
  data: YearRow[]
  industries: string[]
  selected: string | null
  onSelect: (industry: string) => void
}) {
  return (
    <ResponsiveContainer width="100%" height={430}>
      <AreaChart data={data} stackOffset="expand" margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="var(--muted)" strokeOpacity={0.25} vertical={false} />
        <XAxis dataKey="label" tick={axisTick} interval="preserveStartEnd" minTickGap={30} />
        <YAxis tick={axisTick} tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`} width={44} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCrore(Number(v))} />
        <Legend
          wrapperStyle={{ fontSize: 10, fontFamily: 'IBM Plex Mono, monospace', cursor: 'pointer' }}
          onClick={(e) => onSelect(String((e as { dataKey?: string }).dataKey ?? ''))}
        />
        {industries.map((ind, i) => (
          <Area
            key={ind}
            dataKey={ind}
            stackId="share"
            stroke="var(--line)"
            strokeWidth={1}
            fill={PALETTE[i % PALETTE.length]}
            fillOpacity={selected === null || selected === ind ? 0.9 : 0.12}
            cursor="pointer"
            onClick={() => onSelect(ind)}
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}
