import { useEffect } from 'react'
import { Building2, CalendarDays, Mail, MapPin, Package, Tag, User, X } from 'lucide-react'
import type { SalidaAlmacen } from '../lib/types'
import { fmt, fmtDate, hasValue } from '../lib/format'
import { productoLabel } from '../lib/productos'
import { EmptyValue } from './EmptyValue'

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-gray-100 px-6 py-5 last:border-b-0 dark:border-gray-800">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
        {icon}
        {title}
      </div>
      {children}
    </section>
  )
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">{label}</p>
      <p className="mt-0.5 text-sm text-gray-800 dark:text-gray-100">{hasValue(value) ? value : <EmptyValue />}</p>
    </div>
  )
}

export function SalidaDetail({ salida, onClose }: { salida: SalidaAlmacen | null; onClose: () => void }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!salida) return null

  const productos = salida.productos ?? []

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl dark:bg-gray-900">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-gray-100 bg-white/95 px-6 py-5 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">
              {salida.empresa_cliente?.trim() ? salida.empresa_cliente : 'Empresa sin nombre'}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <CalendarDays className="h-3.5 w-3.5" />
              {fmtDate(salida.fecha_solicitud)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <Section icon={<Building2 className="h-4 w-4 text-indigo-500" />} title="Información general">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Motivo" value={salida.motivo} />
            <Field label="Asunto original" value={salida.asunto_original} />
          </div>
        </Section>

        <Section icon={<User className="h-4 w-4 text-violet-500" />} title="Solicitante">
          <div className="flex flex-col gap-4">
            <Field label="Nombre" value={salida.solicitante_nombre} />
            {hasValue(salida.solicitante_email) ? (
              <a
                href={`mailto:${salida.solicitante_email}`}
                className="flex items-center gap-2 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <Mail className="h-4 w-4" /> {salida.solicitante_email}
              </a>
            ) : (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Mail className="h-4 w-4" /> <EmptyValue text="Correo no disponible" />
              </div>
            )}
          </div>
        </Section>

        <Section icon={<Package className="h-4 w-4 text-emerald-500" />} title="Productos solicitados">
          {productos.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {productos.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  {productoLabel(p)}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyValue text="No se registraron productos en esta solicitud" />
          )}
        </Section>

        <Section icon={<Tag className="h-4 w-4 text-amber-500" />} title="Referencia">
          <Field label="ID de mensaje (Gmail)" value={salida.gmail_message_id} />
        </Section>

        <Section icon={<MapPin className="h-4 w-4 text-gray-400" />} title="Resumen ejecutivo">
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            {fmt(salida.resumen_ejecutivo, 'No hay resumen ejecutivo disponible para esta solicitud.')}
          </p>
        </Section>
      </div>
    </div>
  )
}
