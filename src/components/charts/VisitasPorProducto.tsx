import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Visita } from '../../lib/types'
import { groupCount, topN } from '../../lib/aggregate'
import { ChartCard } from './ChartCard'
import { truncateLabel } from '../../lib/format'

export function VisitasPorProducto({ visitas }: { visitas: Visita[] }) {
  const withProducto = visitas.filter((v) => v.producto_marca_competencia?.trim())
  const counts = groupCount(withProducto, (v) => v.producto_marca_competencia, 'Sin dato')
  const data = topN(counts, 8).sort((a, b) => a.count - b.count)

  return (
    <ChartCard
      title="Producto / marca de la competencia"
      subtitle="Menciones más frecuentes"
      help="Qué productos o marcas de la competencia se mencionan con más frecuencia durante las visitas."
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
            cursor={{ fill: 'rgb(244 63 94 / 0.06)' }}
          />
          <Bar dataKey="count" name="Menciones" fill="#f43f5e" radius={[0, 6, 6, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
