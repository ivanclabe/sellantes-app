export interface CountEntry {
  key: string
  count: number
}

export function groupCount<T>(items: T[], keyFn: (item: T) => string | null | undefined, fallback = 'Sin dato'): CountEntry[] {
  const map = new Map<string, number>()
  for (const item of items) {
    const raw = keyFn(item)
    const key = raw && raw.trim() ? raw.trim() : fallback
    map.set(key, (map.get(key) ?? 0) + 1)
  }
  return Array.from(map.entries()).map(([key, count]) => ({ key, count }))
}

export function topN(entries: CountEntry[], n: number, otherLabel = 'Otros'): CountEntry[] {
  const sorted = [...entries].sort((a, b) => b.count - a.count)
  if (sorted.length <= n) return sorted
  const head = sorted.slice(0, n)
  const restCount = sorted.slice(n).reduce((sum, e) => sum + e.count, 0)
  if (restCount > 0) head.push({ key: otherLabel, count: restCount })
  return head
}

export function uniqueValues<T>(items: T[], keyFn: (item: T) => string | null | undefined): string[] {
  const set = new Set<string>()
  for (const item of items) {
    const v = keyFn(item)
    if (v && v.trim()) set.add(v.trim())
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))
}
