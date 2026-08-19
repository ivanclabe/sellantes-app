import { nivelInteresStyle } from '../lib/nivelInteres'

export function NivelInteresBadge({ nivel, size = 'md' }: { nivel: string | null | undefined; size?: 'sm' | 'md' }) {
  const style = nivelInteresStyle(nivel)
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset ${padding} ${style.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  )
}
