export interface NivelInteresStyle {
  label: string
  dot: string
  badge: string
  order: number
}

const STYLES: Record<string, NivelInteresStyle> = {
  alto: { label: 'Alto', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30', order: 0 },
  medio: { label: 'Medio', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30', order: 1 },
  bajo: { label: 'Bajo', dot: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/30', order: 2 },
}

const DEFAULT_STYLE: NivelInteresStyle = {
  label: 'No indicado',
  dot: 'bg-gray-400',
  badge: 'bg-gray-100 text-gray-600 ring-gray-500/20 dark:bg-gray-500/10 dark:text-gray-400 dark:ring-gray-500/30',
  order: 3,
}

export function nivelInteresStyle(nivel: string | null | undefined): NivelInteresStyle {
  if (!nivel || !nivel.trim()) return DEFAULT_STYLE
  const key = nivel.trim().toLowerCase()
  return STYLES[key] ?? { ...DEFAULT_STYLE, label: nivel }
}

export const NIVEL_COLORS = ['#10b981', '#f59e0b', '#f43f5e', '#9ca3af', '#6366f1', '#06b6d4']
