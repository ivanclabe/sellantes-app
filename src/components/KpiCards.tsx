import { Building2, CalendarClock, Gauge, ListChecks } from 'lucide-react'
import type { Visita } from '../lib/types'
import { nivelInteresStyle } from '../lib/nivelInteres'
import { parseDate } from '../lib/format'
import { InfoTooltip } from './InfoTooltip'

function isWithinLastDays(dateStr: string | null | undefined, days: number): boolean {
  const d = parseDate(dateStr)
  if (!d) return false
  const diff = Date.now() - d.getTime()
  return diff >= 0 && diff <= days * 24 * 60 * 60 * 1000
}

interface KpiCardProps {
  icon: React.ReactNode
  label: string
  help: string
  value: React.ReactNode
  sub?: string
  accent: string
}

function KpiCard({ icon, label, help, value, sub, accent }: KpiCardProps) {
  return (
    <div className="flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}>{icon}</div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <InfoTooltip text={help} />
        </div>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-50">{value}</p>
        {sub && <p className="mt-0.5 truncate text-xs text-gray-400 dark:text-gray-500">{sub}</p>}
      </div>
    </div>
  )
}

export function KpiCards({ visitas }: { visitas: Visita[] }) {
  const total = visitas.length
  const empresas = new Set(visitas.map((v) => v.nombre_empresa?.trim()).filter(Boolean)).size
  const recientes = visitas.filter((v) => isWithinLastDays(v.fecha_visita, 7)).length

  const nivelCounts = new Map<string, number>()
  for (const v of visitas) {
    const key = v.nivel_interes?.trim() || 'No indicado'
    nivelCounts.set(key, (nivelCounts.get(key) ?? 0) + 1)
  }
  let topNivel: string | null = null
  let topNivelCount = 0
  for (const [key, count] of nivelCounts) {
    if (count > topNivelCount) {
      topNivel = key
      topNivelCount = count
    }
  }
  const topNivelStyle = nivelInteresStyle(topNivel)
  const topNivelPct = total > 0 ? Math.round((topNivelCount / total) * 100) : 0

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        icon={<ListChecks className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />}
        label="Total de visitas"
        help="Cantidad de visitas comerciales registradas que cumplen con los filtros activos."
        value={total}
        sub="Según filtros aplicados"
        accent="bg-indigo-50 dark:bg-indigo-500/10"
      />
      <KpiCard
        icon={<Building2 className="h-5 w-5 text-violet-600 dark:text-violet-400" />}
        label="Empresas visitadas"
        help="Número de empresas distintas con al menos una visita registrada, sin contar duplicados."
        value={empresas}
        sub="Empresas únicas"
        accent="bg-violet-50 dark:bg-violet-500/10"
      />
      <KpiCard
        icon={<Gauge className={`h-5 w-5 ${total ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`} />}
        label="Nivel de interés predominante"
        help="El nivel de interés (Alto, Medio, Bajo o No indicado) que aparece con más frecuencia entre las visitas filtradas, con el porcentaje que representa."
        value={topNivel ?? '—'}
        sub={total ? `${topNivelPct}% de las visitas` : 'Sin datos'}
        accent={topNivel ? topNivelStyle.badge.split(' ').slice(0, 1).join(' ') : 'bg-gray-100 dark:bg-gray-500/10'}
      />
      <KpiCard
        icon={<CalendarClock className="h-5 w-5 text-sky-600 dark:text-sky-400" />}
        label="Visitas recientes"
        help="Visitas cuya fecha registrada está dentro de los últimos 7 días a partir de hoy."
        value={recientes}
        sub="Últimos 7 días"
        accent="bg-sky-50 dark:bg-sky-500/10"
      />
    </div>
  )
}
