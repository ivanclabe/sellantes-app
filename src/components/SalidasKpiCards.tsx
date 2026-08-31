import { Building2, CalendarClock, ListChecks, Package } from 'lucide-react'
import type { SalidaAlmacen } from '../lib/types'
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

export function SalidasKpiCards({ salidas }: { salidas: SalidaAlmacen[] }) {
  const total = salidas.length
  const clientes = new Set(salidas.map((s) => s.empresa_cliente?.trim()).filter(Boolean)).size
  const recientes = salidas.filter((s) => isWithinLastDays(s.fecha_solicitud, 7)).length
  const totalProductos = salidas.reduce((sum, s) => sum + (s.productos?.length ?? 0), 0)

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        icon={<ListChecks className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />}
        label="Total de solicitudes"
        help="Cantidad de solicitudes de salida de almacén registradas que cumplen con los filtros activos."
        value={total}
        sub="Según filtros aplicados"
        accent="bg-indigo-50 dark:bg-indigo-500/10"
      />
      <KpiCard
        icon={<Building2 className="h-5 w-5 text-violet-600 dark:text-violet-400" />}
        label="Clientes distintos"
        help="Número de empresas distintas que han solicitado una salida de almacén."
        value={clientes}
        sub="Empresas únicas"
        accent="bg-violet-50 dark:bg-violet-500/10"
      />
      <KpiCard
        icon={<Package className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />}
        label="Productos solicitados"
        help="Suma de todos los productos individuales pedidos en las solicitudes filtradas (una solicitud puede incluir varios productos)."
        value={totalProductos}
        sub="Suma de ítems en todas las solicitudes"
        accent="bg-emerald-50 dark:bg-emerald-500/10"
      />
      <KpiCard
        icon={<CalendarClock className="h-5 w-5 text-sky-600 dark:text-sky-400" />}
        label="Solicitudes recientes"
        help="Solicitudes cuya fecha registrada está dentro de los últimos 7 días a partir de hoy."
        value={recientes}
        sub="Últimos 7 días"
        accent="bg-sky-50 dark:bg-sky-500/10"
      />
    </div>
  )
}
