import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { Visita } from '../../lib/types'
import { groupCount } from '../../lib/aggregate'
import { nivelInteresStyle } from '../../lib/nivelInteres'
import { ChartCard } from './ChartCard'

const DOT_HEX: Record<string, string> = {
  alto: '#10b981',
  medio: '#f59e0b',
  bajo: '#f43f5e',
}

function colorFor(key: string): string {
  return DOT_HEX[key.trim().toLowerCase()] ?? '#9ca3af'
}

export function VisitasPorInteres({ visitas }: { visitas: Visita[] }) {
  const counts = groupCount(visitas, (v) => v.nivel_interes, 'No indicado').sort((a, b) => {
    return nivelInteresStyle(a.key).order - nivelInteresStyle(b.key).order
  })

  return (
    <ChartCard
      title="Visitas por nivel de interés"
      subtitle="Distribución del interés comercial"
      help="Cómo se reparten las visitas según el nivel de interés detectado en el cliente (Alto, Medio, Bajo o No indicado)."
      isEmpty={counts.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={counts} dataKey="count" nameKey="key" innerRadius={50} outerRadius={78} paddingAngle={2}>
            {counts.map((entry) => (
              <Cell key={entry.key} fill={colorFor(entry.key)} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid rgb(229 231 235)', fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
