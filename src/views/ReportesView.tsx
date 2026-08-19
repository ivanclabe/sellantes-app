import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, Building2, ChevronLeft, ChevronRight, Download, FileText, Loader2, Mail, MapPin, Phone, Search, Sparkles } from 'lucide-react'
import type { Visita } from '../lib/types'
import { uniqueValues } from '../lib/aggregate'
import { fmt, fmtDate } from '../lib/format'
import { buildReportData, downloadBlob, generateReporteEmpresa, slugifyFilename } from '../lib/report'
import { EmptyValue } from '../components/EmptyValue'

function matchesSearch(empresa: string, term: string): boolean {
  if (!term) return true
  return empresa.toLowerCase().includes(term.toLowerCase())
}

export function ReportesView({ visitas, loading, error }: { visitas: Visita[]; loading: boolean; error: string | null }) {
  const empresas = useMemo(() => uniqueValues(visitas, (v) => v.nombre_empresa), [visitas])
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState<string | null>(null)
  const [generatedBlob, setGeneratedBlob] = useState<{ empresa: string; blob: Blob } | null>(null)

  const filteredEmpresas = useMemo(() => empresas.filter((e) => matchesSearch(e, search)), [empresas, search])

  useEffect(() => {
    if (!selected && empresas.length > 0) setSelected(empresas[0])
    if (selected && !empresas.includes(selected)) setSelected(empresas[0] ?? null)
  }, [empresas, selected])

  const visitasEmpresa = useMemo(
    () => (selected ? visitas.filter((v) => v.nombre_empresa?.trim() === selected) : []),
    [visitas, selected],
  )
  const visitasOrdenadas = useMemo(
    () => [...visitasEmpresa].sort((a, b) => (b.fecha_visita ?? '').localeCompare(a.fecha_visita ?? '')),
    [visitasEmpresa],
  )

  const currentIndex = selected ? empresas.indexOf(selected) : -1
  const canPrev = currentIndex > 0
  const canNext = currentIndex >= 0 && currentIndex < empresas.length - 1

  function selectEmpresa(empresa: string) {
    setSelected(empresa)
    setGeneratedBlob(null)
    setGenError(null)
  }

  async function handleGenerate() {
    if (!selected) return
    setGenerating(true)
    setGenError(null)
    try {
      const blob = await generateReporteEmpresa(selected, visitasEmpresa)
      setGeneratedBlob({ empresa: selected, blob })
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'No se pudo generar el reporte.')
    } finally {
      setGenerating(false)
    }
  }

  function handleDownload() {
    if (!generatedBlob || generatedBlob.empresa !== selected) return
    downloadBlob(generatedBlob.blob, `Reporte_${slugifyFilename(generatedBlob.empresa)}.docx`)
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
        <AlertCircle className="h-4 w-4 shrink-0" />
        No se pudieron cargar las visitas: {error}
      </div>
    )
  }

  if (loading) {
    return <div className="flex h-64 items-center justify-center text-sm text-gray-400">Cargando empresas...</div>
  }

  if (empresas.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 text-center text-gray-400">
        <p className="text-sm">No hay empresas visitadas todavía.</p>
        <p className="text-xs">Cuando existan visitas registradas, podrás generar su reporte aquí.</p>
      </div>
    )
  }

  const preview = selected ? buildReportData(selected, visitasEmpresa) : null

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[20rem_1fr]">
      <div className="flex flex-col rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:max-h-[calc(100vh-8rem)]">
        <div className="border-b border-gray-100 p-4 dark:border-gray-800">
          <h2 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100">Empresas visitadas</h2>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar empresa..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-3 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-indigo-500/20"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {filteredEmpresas.length === 0 ? (
            <p className="p-3 text-center text-sm text-gray-400">Sin coincidencias</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {filteredEmpresas.map((empresa) => {
                const count = visitas.filter((v) => v.nombre_empresa?.trim() === empresa).length
                const active = empresa === selected
                return (
                  <li key={empresa}>
                    <button
                      type="button"
                      onClick={() => selectEmpresa(empresa)}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                          : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'
                      }`}
                    >
                      <span className="truncate font-medium">{empresa}</span>
                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-xs ${
                          active
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                            : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {selected && (
          <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <button
              type="button"
              onClick={() => canPrev && selectEmpresa(empresas[currentIndex - 1])}
              disabled={!canPrev}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </button>
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
              Empresa {currentIndex + 1} de {empresas.length}
            </span>
            <button
              type="button"
              onClick={() => canNext && selectEmpresa(empresas[currentIndex + 1])}
              disabled={!canNext}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30 dark:text-gray-400 dark:hover:bg-gray-800"
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {!selected || !preview ? (
          <div className="flex h-64 items-center justify-center rounded-2xl border border-gray-200 bg-white text-sm text-gray-400 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            Selecciona una empresa para consultar su información y generar el reporte
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
                    Empresa seleccionada
                  </p>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-50">{selected}</h2>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  <FileText className="h-3.5 w-3.5" />
                  {visitasEmpresa.length} visita{visitasEmpresa.length === 1 ? '' : 's'} registrada
                  {visitasEmpresa.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">Dirección / ubicación</p>
                    <p className="text-gray-700 dark:text-gray-200">
                      {preview.direccion ? preview.direccion : <EmptyValue />}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">Teléfono</p>
                    <p className="text-gray-700 dark:text-gray-200">
                      {preview.telefono ? preview.telefono : <EmptyValue />}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">Contacto</p>
                    <p className="text-gray-700 dark:text-gray-200">
                      {preview.contacto_nombre ? preview.contacto_nombre : <EmptyValue />}
                      {preview.contacto_cargo ? ` · ${preview.contacto_cargo}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-400">Correo</p>
                    <p className="text-gray-700 dark:text-gray-200">
                      {preview.contacto_email ? preview.contacto_email : <EmptyValue />}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <h3 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-100">
                Historial de visitas comerciales
              </h3>
              {visitasOrdenadas.length === 0 ? (
                <p className="text-sm text-gray-400">Esta empresa no tiene visitas registradas.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {visitasOrdenadas.map((v) => (
                    <li key={v.id} className="border-l-2 border-indigo-200 pl-3 dark:border-indigo-500/30">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{fmtDate(v.fecha_visita)}</p>
                      <p className="text-sm text-gray-700 dark:text-gray-200">
                        {fmt(v.resumen_ejecutivo, 'Sin resumen registrado')}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                    Reporte de caracterización
                  </h3>
                  <p className="text-xs text-gray-400">
                    Genera una copia de la plantilla completada con la información de {selected}.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={generating}
                    className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    {generating ? 'Generando...' : 'Generar reporte'}
                  </button>
                  {generatedBlob && generatedBlob.empresa === selected && (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20"
                    >
                      <Download className="h-4 w-4" />
                      Descargar reporte
                    </button>
                  )}
                </div>
              </div>
              {genError && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {genError}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
