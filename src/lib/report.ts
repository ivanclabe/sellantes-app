import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import type { Visita } from './types'
import { fmt, fmtDate, hasValue } from './format'

const TEMPLATE_URL = '/templates/FormatoRegistroCaracterizacion.docx'

function sortByFechaDesc(visitas: Visita[]): Visita[] {
  return [...visitas].sort((a, b) => (b.fecha_visita ?? '').localeCompare(a.fecha_visita ?? ''))
}

function sortByFechaAsc(visitas: Visita[]): Visita[] {
  return [...visitas].sort((a, b) => (a.fecha_visita ?? '').localeCompare(b.fecha_visita ?? ''))
}

function firstNonEmpty(visitas: Visita[], pick: (v: Visita) => string | null | undefined): string | null {
  for (const v of visitas) {
    const value = pick(v)
    if (hasValue(value)) return (value as string).trim()
  }
  return null
}

function buildConsumosSummary(visitas: Visita[]): string | null {
  const lines: string[] = []
  for (const v of sortByFechaDesc(visitas)) {
    const parts: string[] = []
    if (hasValue(v.producto_marca_competencia)) parts.push(`Producto/marca: ${v.producto_marca_competencia}`)
    if (hasValue(v.consumo_mensual)) parts.push(`Consumo mensual: ${v.consumo_mensual}`)
    if (hasValue(v.precio_referencia)) parts.push(`Precio de referencia: ${v.precio_referencia}`)
    if (parts.length > 0) {
      lines.push(`${fmtDate(v.fecha_visita)} — ${parts.join(' | ')}`)
    }
  }
  return lines.length > 0 ? lines.join('; ') : null
}

export interface ReportData {
  razon_social: string | null
  nit: string | null
  direccion: string | null
  telefono: string | null
  forma_pago: string | null
  contacto_nombre: string | null
  contacto_cargo: string | null
  contacto_telefono: string | null
  contacto_email: string | null
  consumos: string | null
  visitas: { fecha: string; resumen: string }[]
}

export function buildReportData(empresa: string, visitasEmpresa: Visita[]): ReportData {
  const recientePrimero = sortByFechaDesc(visitasEmpresa)
  const contactoVisita = recientePrimero.find(
    (v) => hasValue(v.persona_contacto?.nombre) || hasValue(v.datos_contacto?.correo) || hasValue(v.datos_contacto?.telefono),
  )

  return {
    razon_social: empresa,
    nit: null,
    direccion: firstNonEmpty(recientePrimero, (v) => v.ubicacion),
    telefono: firstNonEmpty(recientePrimero, (v) => v.datos_contacto?.telefono ?? v.datos_contacto?.whatsapp),
    forma_pago: null,
    contacto_nombre: contactoVisita?.persona_contacto?.nombre?.trim() || null,
    contacto_cargo: contactoVisita?.persona_contacto?.cargo?.trim() || null,
    contacto_telefono: contactoVisita?.datos_contacto?.telefono?.trim() || null,
    contacto_email: contactoVisita?.datos_contacto?.correo?.trim() || null,
    consumos: buildConsumosSummary(visitasEmpresa),
    visitas: sortByFechaAsc(visitasEmpresa).map((v) => ({
      fecha: fmtDate(v.fecha_visita),
      resumen: fmt(v.resumen_ejecutivo, 'Sin resumen registrado'),
    })),
  }
}

export async function generateReporteEmpresa(empresa: string, visitasEmpresa: Visita[]): Promise<Blob> {
  const res = await fetch(TEMPLATE_URL)
  if (!res.ok) {
    throw new Error('No se pudo cargar la plantilla del reporte.')
  }
  const arrayBuffer = await res.arrayBuffer()

  const zip = new PizZip(arrayBuffer)
  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    nullGetter: () => 'No disponible',
  })

  doc.render(buildReportData(empresa, visitasEmpresa))

  return doc.getZip().generate({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  }) as Blob
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function slugifyFilename(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}
