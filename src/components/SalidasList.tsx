import { useMemo, useState } from 'react'
import { LayoutGrid, Search, Table as TableIcon } from 'lucide-react'
import type { SalidaAlmacen } from '../lib/types'
import { fmt, fmtDate } from '../lib/format'
import { productoLabel } from '../lib/productos'
import { EmptyValue } from './EmptyValue'

type SortKey = 'fecha_desc' | 'fecha_asc' | 'empresa_asc'
type ViewMode = 'table' | 'cards'

function matchesSearch(s: SalidaAlmacen, term: string): boolean {
  if (!term) return true
  const haystack = [
    s.empresa_cliente,
    s.solicitante_nombre,
    s.solicitante_email,
    s.motivo,
    s.asunto_original,
    s.resumen_ejecutivo,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(term.toLowerCase())
}

export function SalidasList({ salidas, onSelect }: { salidas: SalidaAlmacen[]; onSelect: (s: SalidaAlmacen) => void }) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('fecha_desc')
  const [view, setView] = useState<ViewMode>('table')

  const filtered = useMemo(() => salidas.filter((s) => matchesSearch(s, search)), [salidas, search])

  const sorted = useMemo(() => {
    const arr = [...filtered]
    switch (sortKey) {
      case 'fecha_asc':
        return arr.sort((a, b) => (a.fecha_solicitud ?? '').localeCompare(b.fecha_solicitud ?? ''))
      case 'empresa_asc':
        return arr.sort((a, b) => (a.empresa_cliente ?? '').localeCompare(b.empresa_cliente ?? '', 'es'))
      case 'fecha_desc':
      default:
        return arr.sort((a, b) => (b.fecha_solicitud ?? '').localeCompare(a.fecha_solicitud ?? ''))
    }
  }, [filtered, sortKey])

  return (
    <div className="rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-100">Solicitudes de salida</h2>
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
              placeholder="Buscar empresa, solicitante, motivo..."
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
          No se encontraron solicitudes con los filtros actuales
        </div>
      ) : view === 'table' ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400 dark:border-gray-800 dark:text-gray-500">
                <th className="px-4 py-3 font-medium">Empresa</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Solicitante</th>
                <th className="px-4 py-3 font-medium">Motivo</th>
                <th className="px-4 py-3 font-medium">Productos</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => onSelect(s)}
                  className="cursor-pointer border-b border-gray-50 transition hover:bg-gray-50 dark:border-gray-800/60 dark:hover:bg-gray-800/50"
                >
                  <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                    {s.empresa_cliente?.trim() ? s.empresa_cliente : <EmptyValue />}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{fmtDate(s.fecha_solicitud)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {s.solicitante_nombre?.trim() ? s.solicitante_nombre : <EmptyValue />}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {s.motivo?.trim() ? s.motivo : <EmptyValue />}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {s.productos && s.productos.length > 0 ? `${s.productos.length} ítem(s)` : <EmptyValue />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(s)}
              className="flex flex-col gap-2 rounded-xl border border-gray-200 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                  {s.empresa_cliente?.trim() ? s.empresa_cliente : <EmptyValue text="Empresa sin nombre" />}
                </h3>
                {s.motivo?.trim() && (
                  <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    {s.motivo}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400">{fmtDate(s.fecha_solicitud)}</p>
              <p className="line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                {fmt(s.resumen_ejecutivo, 'Sin resumen disponible')}
              </p>
              {s.productos && s.productos.length > 0 && (
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                  {s.productos.slice(0, 3).map(productoLabel).join(', ')}
                  {s.productos.length > 3 ? '…' : ''}
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
