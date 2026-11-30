import { Line, LineChart } from 'recharts'

// Chhota trend (axes ke bina): KPI aur sector cards me
export default function Sparkline({
  data,
  color = 'var(--ink)',
  width = 96,
  height = 34,
}: {
  data: number[]
  color?: string
  width?: number
  height?: number
}) {
  if (data.length < 2) return null
  return (
    <LineChart width={width} height={height} data={data.map((v) => ({ v }))} margin={{ top: 4, right: 2, bottom: 4, left: 2 }}>
      <Line dataKey="v" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
    </LineChart>
  )
}
