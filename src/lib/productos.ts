import type { ProductoSalida } from './types'

const NAME_KEYS = ['producto', 'nombre', 'item', 'descripcion', 'name']
const QTY_KEYS = ['cantidad', 'qty', 'quantity']

export function productoLabel(p: ProductoSalida): string {
  if (typeof p === 'string') return p
  const nameKey = NAME_KEYS.find((k) => typeof p[k] === 'string' && (p[k] as string).trim())
  const name = nameKey ? (p[nameKey] as string) : null
  const qtyKey = QTY_KEYS.find((k) => p[k] !== undefined && p[k] !== null && p[k] !== '')
  const qty = qtyKey ? p[qtyKey] : null

  if (name && qty !== null) return `${name} (${qty})`
  if (name) return name
  return JSON.stringify(p)
}
