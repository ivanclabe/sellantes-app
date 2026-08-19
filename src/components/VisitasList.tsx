import { useMemo, useState } from 'react'
import { LayoutGrid, Search, Table as TableIcon } from 'lucide-react'
import type { Visita } from '../lib/types'
import { fmt, fmtDate } from '../lib/format'
import { NivelInteresBadge } from './NivelInteresBadge'
import { EmptyValue } from './EmptyValue'

type SortKey = 'fecha_desc' | 'fecha_asc' | 'empresa_asc' | 'interes'
type ViewMode = 'table' | 'cards'

const NIVEL_ORDER: Record<string, number> = { alto: 0, medio: 1, bajo: 2 }

function matchesSearch(v: Visita, term: string): boolean {
  if (!term) return true
  const haystack = [
    v.nombre_empresa,
    v.ubicacion,
    v.sector_actividad,
    v.persona_contacto?.nombre,
    v.persona_contacto?.cargo,
    v.producto_marca_competencia,
    v.resumen_ejecutivo,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(term.toLowerCase())
}

export function VisitasList({ visitas, onSelect }: { visitas: Visita[]; onSelect: (v: Visita) => void }) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('fecha_desc')
  const [view, setView] = useState<ViewMode>('table')

  const filtered = useMemo(() => visitas.filter((v) => matchesSearch(v, search)), [visitas, search])

  const sorted = useMemo(() => {
    const arr = [...filtered]
    switch (sortKey) {
      case 'fecha_asc':
        return arr.sort((a, b) => (a.fecha_visita ?? '').localeCompare(b.fecha_visita ?? ''))
      case 'empresa_asc':
        return arr.sort((a, b) => (a.nombre_empresa ?? '').localeCompare(b.nombre_empresa ?? '', 'es'))
      case 'interes':
        return arr.sort((a, b) => {
          const oa = NIVEL_ORDER[(a.nivel_interes ?? '').toLowerCase()] ?? 3
          const ob = NIVEL_ORDER[(b.nivel_interes ?? '').toLowerCase()] ?? 3
          return oa - ob
        })
      case 'fecha_desc':
      default:
        return arr.sort((a, b) => (b.fecha_visita ?? '').localeCompare(a.fecha_visita ?? ''))
    }
  }, [filtered, sortKey])

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">Visitas</h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            {sorted.length}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar empresa, contacto, producto..."
              className="w-64 max-w-full rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-3 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-indigo-500/20"
            />
          </div>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-indigo-500/20"
          >
            <option value="fecha_desc">Fecha (recientes primero)</option>
            <option value="fecha_asc">Fecha (antiguas primero)</option>
            <option value="empresa_asc">Empresa (A-Z)</option>
            <option value="interes">Nivel de interés</option>
          </select>
          <div className="flex overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setView('table')}
              aria-label="Vista de tabla"
              className={`p-2 ${view === 'table' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
            >
              <TableIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView('cards')}
              aria-label="Vista de tarjetas"
              className={`p-2 ${view === 'cards' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400' : 'text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="flex h-40 items-center justify-center text-sm text-gray-400 dark:text-gray-600">
          No se encontraron visitas con los filtros actuales
        </div>
      ) : view === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400 dark:border-gray-800 dark:text-gray-500">
                <th className="px-4 py-3 font-medium">Empresa</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Ubicación</th>
                <th className="px-4 py-3 font-medium">Sector</th>
                <th className="px-4 py-3 font-medium">Contacto</th>
                <th className="px-4 py-3 font-medium">Interés</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((v) => (
                <tr
                  key={v.id}
                  onClick={() => onSelect(v)}
                  className="cursor-pointer border-b border-gray-50 transition hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/50"
                >
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                    {v.nombre_empresa?.trim() ? v.nombre_empresa : <EmptyValue />}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{fmtDate(v.fecha_visita)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {v.ubicacion?.trim() ? v.ubicacion : <EmptyValue />}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {v.sector_actividad?.trim() ? v.sector_actividad : <EmptyValue />}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {v.persona_contacto?.nombre?.trim() ? v.persona_contacto.nombre : <EmptyValue />}
                  </td>
                  <td className="px-4 py-3">
                    <NivelInteresBadge nivel={v.nivel_interes} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onSelect(v)}
              className="flex flex-col gap-2 rounded-xl border border-gray-200 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                  {v.nombre_empresa?.trim() ? v.nombre_empresa : <EmptyValue text="Empresa sin nombre" />}
                </h3>
                <NivelInteresBadge nivel={v.nivel_interes} size="sm" />
              </div>
              <p className="text-xs text-gray-400">{fmtDate(v.fecha_visita)}</p>
              <p className="line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                {fmt(v.resumen_ejecutivo, 'Sin resumen disponible')}
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                {v.ubicacion?.trim() && (
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">{v.ubicacion}</span>
                )}
                {v.sector_actividad?.trim() && (
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-800">{v.sector_actividad}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
