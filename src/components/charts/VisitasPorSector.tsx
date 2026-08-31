import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Visita } from '../../lib/types'
import { groupCount, topN } from '../../lib/aggregate'
import { ChartCard } from './ChartCard'
import { truncateLabel } from '../../lib/format'

export function VisitasPorSector({ visitas }: { visitas: Visita[] }) {
  const counts = groupCount(visitas, (v) => v.sector_actividad, 'Sin sector')
  const data = topN(counts, 8).sort((a, b) => a.count - b.count)

  return (
    <ChartCard
      title="Visitas por sector"
      subtitle="Sectores de actividad"
      help="Los sectores de actividad de los clientes visitados con más frecuencia."
      isEmpty={data.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barCategoryGap="25%">
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: 'currentColor' }} className="text-gray-500 dark:text-gray-400" />
          <YAxis
            type="category"
            dataKey="key"
            width={140}
            tickFormatter={(v: string) => truncateLabel(v, 20)}
            tick={{ fontSize: 11, fill: 'currentColor' }}
            className="text-gray-500 dark:text-gray-400"
          />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid rgb(229 231 235)', fontSize: 12 }}
            cursor={{ fill: 'rgb(139 92 246 / 0.06)' }}
          />
          <Bar dataKey="count" name="Visitas" fill="#8b5cf6" radius={[0, 6, 6, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
