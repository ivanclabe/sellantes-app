import { RotateCcw } from 'lucide-react'
import type { Visita } from '../lib/types'
import { uniqueValues } from '../lib/aggregate'
import { EMPTY_FILTERS, type Filters } from '../lib/filters'

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <label className="flex min-w-[9rem] flex-1 flex-col gap-1">
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-indigo-500/20"
      >
        <option value="">Todos</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  )
}

export function FiltersBar({
  visitas,
  filters,
  onChange,
}: {
  visitas: Visita[]
  filters: Filters
  onChange: (f: Filters) => void
}) {
  const empresas = uniqueValues(visitas, (v) => v.nombre_empresa)
  const ubicaciones = uniqueValues(visitas, (v) => v.ubicacion)
  const sectores = uniqueValues(visitas, (v) => v.sector_actividad)
  const nivelesInteres = uniqueValues(visitas, (v) => v.nivel_interes || 'No indicado')
  const productos = uniqueValues(visitas, (v) => v.producto_marca_competencia)

  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch })
  const hasActiveFilters = Object.values(filters).some((v) => v !== '')

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Desde</span>
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => set({ dateFrom: e.target.value })}
            className="rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-indigo-500/20"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Hasta</span>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => set({ dateTo: e.target.value })}
            className="rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-indigo-500/20"
          />
        </label>
        <Select label="Empresa" value={filters.empresa} onChange={(v) => set({ empresa: v })} options={empresas} />
        <Select label="Ubicación" value={filters.ubicacion} onChange={(v) => set({ ubicacion: v })} options={ubicaciones} />
        <Select label="Sector" value={filters.sector} onChange={(v) => set({ sector: v })} options={sectores} />
        <Select
          label="Nivel de interés"
          value={filters.nivelInteres}
          onChange={(v) => set({ nivelInteres: v })}
          options={nivelesInteres}
        />
        <Select label="Producto / marca" value={filters.producto} onChange={(v) => set({ producto: v })} options={productos} />

        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          disabled={!hasActiveFilters}
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Limpiar
        </button>
      </div>
    </div>
  )
}
