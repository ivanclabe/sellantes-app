import { useMemo, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import type { SalidaAlmacen } from '../lib/types'
import { SalidasKpiCards } from '../components/SalidasKpiCards'
import { SalidasFiltersBar } from '../components/SalidasFiltersBar'
import { EMPTY_SALIDAS_FILTERS, type SalidasFilters } from '../lib/salidasFilters'
import { SalidasList } from '../components/SalidasList'
import { SalidaDetail } from '../components/SalidaDetail'
import { SalidasPorFecha } from '../components/charts/SalidasPorFecha'
import { SalidasPorEmpresa } from '../components/charts/SalidasPorEmpresa'
import { SalidasPorMotivo } from '../components/charts/SalidasPorMotivo'

function applyFilters(salidas: SalidaAlmacen[], filters: SalidasFilters): SalidaAlmacen[] {
  return salidas.filter((s) => {
    if (filters.dateFrom && (!s.fecha_solicitud || s.fecha_solicitud < filters.dateFrom)) return false
    if (filters.dateTo && (!s.fecha_solicitud || s.fecha_solicitud > filters.dateTo)) return false
    if (filters.empresa && s.empresa_cliente?.trim() !== filters.empresa) return false
    if (filters.solicitante && s.solicitante_nombre?.trim() !== filters.solicitante) return false
    if (filters.motivo && s.motivo?.trim() !== filters.motivo) return false
    return true
  })
}

export function SalidasView({
  salidas,
  loading,
  error,
}: {
  salidas: SalidaAlmacen[]
  loading: boolean
  error: string | null
}) {
  const [filters, setFilters] = useState<SalidasFilters>(EMPTY_SALIDAS_FILTERS)
  const [selected, setSelected] = useState<SalidaAlmacen | null>(null)

  const filtered = useMemo(() => applyFilters(salidas, filters), [salidas, filters])

  return (
    <>
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          No se pudieron cargar las salidas de almacén: {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-gray-400">Cargando solicitudes...</div>
      ) : salidas.length === 0 && !error ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-center text-gray-400">
          <p className="text-sm">No hay solicitudes de salida de almacén registradas todavía.</p>
          <p className="text-xs">Cuando se agreguen registros en Supabase aparecerán aquí automáticamente.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <SalidasKpiCards salidas={filtered} />

          <SalidasFiltersBar salidas={salidas} filters={filters} onChange={setFilters} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SalidasPorFecha salidas={filtered} />
            <SalidasPorMotivo salidas={filtered} />
            <div className="lg:col-span-2">
              <SalidasPorEmpresa salidas={filtered} />
            </div>
          </div>

          <SalidasList salidas={filtered} onSelect={setSelected} />
        </div>
      )}

      <SalidaDetail salida={selected} onClose={() => setSelected(null)} />
    </>
  )
}
