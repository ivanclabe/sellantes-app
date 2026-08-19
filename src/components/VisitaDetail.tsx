import { useEffect } from 'react'
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Tag,
  User,
  X,
} from 'lucide-react'
import type { Visita } from '../lib/types'
import { fmt, fmtDate, fmtList, hasValue } from '../lib/format'
import { NivelInteresBadge } from './NivelInteresBadge'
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

export function VisitaDetail({ visita, onClose }: { visita: Visita | null; onClose: () => void }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!visita) return null

  const acciones = fmtList(visita.acciones_solicitadas)
  const acuerdos = fmtList(visita.acuerdos_compromisos)
  const tieneQueja = hasValue(visita.quejas_reclamos)

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl dark:bg-gray-900">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-gray-100 bg-white/95 px-6 py-5 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-50">
              {visita.nombre_empresa?.trim() ? visita.nombre_empresa : 'Empresa sin nombre'}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <CalendarDays className="h-3.5 w-3.5" />
              {fmtDate(visita.fecha_visita)}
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
            <Field label="Ubicación" value={visita.ubicacion} />
            <Field label="Sector de actividad" value={visita.sector_actividad} />
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">Nivel de interés</p>
            <div className="mt-1">
              <NivelInteresBadge nivel={visita.nivel_interes} />
            </div>
          </div>
        </Section>

        <Section icon={<User className="h-4 w-4 text-violet-500" />} title="Contacto">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Nombre" value={visita.persona_contacto?.nombre} />
            <Field label="Cargo" value={visita.persona_contacto?.cargo} />
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {hasValue(visita.datos_contacto?.correo) ? (
              <a
                href={`mailto:${visita.datos_contacto?.correo}`}
                className="flex items-center gap-2 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <Mail className="h-4 w-4" /> {visita.datos_contacto?.correo}
              </a>
            ) : (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Mail className="h-4 w-4" /> <EmptyValue text="Correo no disponible" />
              </div>
            )}
            {hasValue(visita.datos_contacto?.telefono) ? (
              <a
                href={`tel:${visita.datos_contacto?.telefono}`}
                className="flex items-center gap-2 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <Phone className="h-4 w-4" /> {visita.datos_contacto?.telefono}
              </a>
            ) : (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Phone className="h-4 w-4" /> <EmptyValue text="Teléfono no disponible" />
              </div>
            )}
            {hasValue(visita.datos_contacto?.whatsapp) ? (
              <a
                href={`https://wa.me/${(visita.datos_contacto?.whatsapp ?? '').replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm text-emerald-600 hover:underline dark:text-emerald-400"
              >
                <MessageSquare className="h-4 w-4" /> {visita.datos_contacto?.whatsapp}
              </a>
            ) : (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <MessageSquare className="h-4 w-4" /> <EmptyValue text="WhatsApp no disponible" />
              </div>
            )}
          </div>
        </Section>

        <Section icon={<Package className="h-4 w-4 text-cyan-500" />} title="Situación comercial">
          <div className="flex flex-col gap-4">
            <Field label="Situación actual" value={visita.situacion_actual} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Producto / marca de la competencia" value={visita.producto_marca_competencia} />
              <Field label="Consumo mensual" value={visita.consumo_mensual} />
            </div>
            <Field label="Precio de referencia" value={visita.precio_referencia} />
          </div>
        </Section>

        <Section icon={<Tag className="h-4 w-4 text-amber-500" />} title="Acciones solicitadas">
          {acciones.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {acciones.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyValue text="No se registraron acciones solicitadas" />
          )}
        </Section>

        <Section icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />} title="Acuerdos y compromisos">
          {acuerdos.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {acuerdos.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyValue text="No se registraron acuerdos o compromisos" />
          )}
        </Section>

        <Section icon={<AlertTriangle className="h-4 w-4 text-rose-500" />} title="Quejas y reclamos">
          {tieneQueja ? (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              {visita.quejas_reclamos}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Sin quejas o reclamos registrados</p>
          )}
        </Section>

        <Section icon={<MapPin className="h-4 w-4 text-gray-400" />} title="Resumen ejecutivo">
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-200">
            {fmt(visita.resumen_ejecutivo, 'No hay resumen ejecutivo disponible para esta visita.')}
          </p>
        </Section>
      </div>
    </div>
  )
}
