export function hasValue(v: unknown): boolean {
  if (v === null || v === undefined) return false
  if (typeof v === 'string') return v.trim().length > 0
  if (Array.isArray(v)) return v.length > 0
  return true
}

export function fmt(v: string | null | undefined, fallback = 'No disponible'): string {
  return hasValue(v) ? (v as string).trim() : fallback
}

export function fmtDate(v: string | null | undefined): string {
  if (!hasValue(v)) return 'Sin fecha'
  const raw = (v as string).trim()
  const isoDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw)
  const d = isoDateOnly ? new Date(`${raw}T00:00:00`) : new Date(raw)
  if (Number.isNaN(d.getTime())) return raw
  return new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }).format(d)
}

export function parseDate(v: string | null | undefined): Date | null {
  if (!hasValue(v)) return null
  const raw = (v as string).trim()
  const isoDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw)
  const d = isoDateOnly ? new Date(`${raw}T00:00:00`) : new Date(raw)
  return Number.isNaN(d.getTime()) ? null : d
}

export function fmtList(v: string[] | null | undefined): string[] {
  if (!v || v.length === 0) return []
  return v.filter((item) => hasValue(item))
}

export function truncateLabel(text: string, max = 20): string {
  if (!text) return text
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}
