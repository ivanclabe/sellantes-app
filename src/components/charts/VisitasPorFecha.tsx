import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Visita } from '../../lib/types'
import { groupCount } from '../../lib/aggregate'
import { ChartCard } from './ChartCard'
import { fmtDate } from '../../lib/format'

export function VisitasPorFecha({ visitas }: { visitas: Visita[] }) {
  const counts = groupCount(visitas, (v) => v.fecha_visita, 'Sin fecha')
  const data = counts
    .map((c) => ({ ...c, sortKey: c.key === 'Sin fecha' ? '' : c.key }))
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .map((c) => ({ label: c.key === 'Sin fecha' ? c.key : fmtDate(c.key), count: c.count }))

  return (
    <ChartCard
      title="Visitas por fecha"
      subtitle="Distribución cronológica"
      help="Cuántas visitas se registraron en cada fecha, para ver cómo varía la actividad comercial a lo largo del tiempo."
      isEmpty={data.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'currentColor' }} className="text-gray-500 dark:text-gray-400" />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'currentColor' }} className="text-gray-500 dark:text-gray-400" />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid rgb(229 231 235)', fontSize: 12 }}
            cursor={{ fill: 'rgb(99 102 241 / 0.06)' }}
          />
          <Bar dataKey="count" name="Visitas" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
