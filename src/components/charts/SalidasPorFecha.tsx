import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SalidaAlmacen } from '../../lib/types'
import { groupCount } from '../../lib/aggregate'
import { ChartCard } from './ChartCard'
import { fmtDate } from '../../lib/format'

export function SalidasPorFecha({ salidas }: { salidas: SalidaAlmacen[] }) {
  const counts = groupCount(salidas, (s) => s.fecha_solicitud, 'Sin fecha')
  const data = counts
    .map((c) => ({ ...c, sortKey: c.key === 'Sin fecha' ? '' : c.key }))
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map((c) => ({ label: c.key === 'Sin fecha' ? c.key : fmtDate(c.key), count: c.count }))

  return (
    <ChartCard
      title="Salidas por fecha"
      subtitle="Distribución cronológica"
      help="Cuántas solicitudes de salida de almacén se registraron en cada fecha."
      isEmpty={data.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'currentColor' }} className="text-gray-500 dark:text-gray-400" />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'currentColor' }} className="text-gray-500 dark:text-gray-400" />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid rgb(229 231 235)', fontSize: 12 }}
            cursor={{ fill: 'rgb(16 185 129 / 0.06)' }}
          />
          <Bar dataKey="count" name="Solicitudes" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
