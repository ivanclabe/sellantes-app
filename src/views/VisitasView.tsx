import { useMemo, useState } from 'react'
import { AlertCircle } from 'lucide-react'
import type { Visita } from '../lib/types'
import { KpiCards } from '../components/KpiCards'
import { FiltersBar } from '../components/FiltersBar'
import { EMPTY_FILTERS, type Filters } from '../lib/filters'
import { VisitasList } from '../components/VisitasList'
import { VisitaDetail } from '../components/VisitaDetail'
import { VisitasPorFecha } from '../components/charts/VisitasPorFecha'
import { VisitasPorUbicacion } from '../components/charts/VisitasPorUbicacion'
import { VisitasPorSector } from '../components/charts/VisitasPorSector'
import { VisitasPorInteres } from '../components/charts/VisitasPorInteres'
import { VisitasPorProducto } from '../components/charts/VisitasPorProducto'

function applyFilters(visitas: Visita[], filters: Filters): Visita[] {
  return visitas.filter((v) => {
    if (filters.dateFrom && (!v.fecha_visita || v.fecha_visita < filters.dateFrom)) return false
    if (filters.dateTo && (!v.fecha_visita || v.fecha_visita > filters.dateTo)) return false
    if (filters.empresa && v.nombre_empresa?.trim() !== filters.empresa) return false
    if (filters.ubicacion && v.ubicacion?.trim() !== filters.ubicacion) return false
    if (filters.sector && v.sector_actividad?.trim() !== filters.sector) return false
    if (filters.nivelInteres && (v.nivel_interes?.trim() || 'No indicado') !== filters.nivelInteres) return false
    if (filters.producto && v.producto_marca_competencia?.trim() !== filters.producto) return false
    return true
  })
}

export function VisitasView({ visitas, loading, error }: { visitas: Visita[]; loading: boolean; error: string | null }) {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [selected, setSelected] = useState<Visita | null>(null)

  const filtered = useMemo(() => applyFilters(visitas, filters), [visitas, filters])

  return (
    <>
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          No se pudieron cargar las visitas: {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center text-sm text-gray-400">Cargando visitas...</div>
      ) : visitas.length === 0 && !error ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-center text-gray-400">
          <p className="text-sm">No hay visitas registradas todavía.</p>
          <p className="text-xs">Cuando se agreguen registros en Supabase aparecerán aquí automáticamente.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <KpiCards visitas={filtered} />

          <FiltersBar visitas={visitas} filters={filters} onChange={setFilters} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <VisitasPorFecha visitas={filtered} />
            <VisitasPorInteres visitas={filtered} />
            <VisitasPorUbicacion visitas={filtered} />
            <VisitasPorSector visitas={filtered} />
            <div className="lg:col-span-2">
              <VisitasPorProducto visitas={filtered} />
            </div>
          </div>

          <VisitasList visitas={filtered} onSelect={setSelected} />
        </div>
      )}

      <VisitaDetail visita={selected} onClose={() => setSelected(null)} />
    </>
  )
}
