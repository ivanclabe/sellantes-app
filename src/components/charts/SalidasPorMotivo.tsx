import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { SalidaAlmacen } from '../../lib/types'
import { groupCount } from '../../lib/aggregate'
import { ChartCard } from './ChartCard'
import { truncateLabel } from '../../lib/format'

const PALETTE = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#06b6d4', '#8b5cf6', '#9ca3af']

export function SalidasPorMotivo({ salidas }: { salidas: SalidaAlmacen[] }) {
  const counts = groupCount(salidas, (s) => s.motivo, 'Sin motivo')

  return (
    <ChartCard
      title="Salidas por motivo"
      subtitle="Razones de las solicitudes"
      help="Cómo se reparten las solicitudes según el motivo indicado (por ejemplo, pruebas de producto, reposición, etc.)."
      isEmpty={counts.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={counts} dataKey="count" nameKey="key" innerRadius={50} outerRadius={78} paddingAngle={2}>
            {counts.map((entry, i) => (
              <Cell key={entry.key} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid rgb(229 231 235)', fontSize: 12, maxWidth: 240 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} formatter={(value: string) => truncateLabel(value, 26)} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
