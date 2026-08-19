import { RotateCcw } from 'lucide-react'
import type { SalidaAlmacen } from '../lib/types'
import { uniqueValues } from '../lib/aggregate'
import { EMPTY_SALIDAS_FILTERS, type SalidasFilters } from '../lib/salidasFilters'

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

export function SalidasFiltersBar({
  salidas,
  filters,
  onChange,
}: {
  salidas: SalidaAlmacen[]
  filters: SalidasFilters
  onChange: (f: SalidasFilters) => void
}) {
  const empresas = uniqueValues(salidas, (s) => s.empresa_cliente)
  const solicitantes = uniqueValues(salidas, (s) => s.solicitante_nombre)
  const motivos = uniqueValues(salidas, (s) => s.motivo)

  const set = (patch: Partial<SalidasFilters>) => onChange({ ...filters, ...patch })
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
        <Select label="Empresa cliente" value={filters.empresa} onChange={(v) => set({ empresa: v })} options={empresas} />
        <Select label="Solicitante" value={filters.solicitante} onChange={(v) => set({ solicitante: v })} options={solicitantes} />
        <Select label="Motivo" value={filters.motivo} onChange={(v) => set({ motivo: v })} options={motivos} />

        <button
          type="button"
          onClick={() => onChange(EMPTY_SALIDAS_FILTERS)}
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
