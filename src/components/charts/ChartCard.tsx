import type { ReactNode } from 'react'
import { InfoTooltip } from '../InfoTooltip'

export function ChartCard({
  title,
  subtitle,
  help,
  isEmpty,
  children,
}: {
  title: string
  subtitle?: string
  help?: string
  isEmpty?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-3">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
          {help && <InfoTooltip text={help} />}
        </div>
        {subtitle && <p className="text-xs text-gray-400 dark:text-gray-500">{subtitle}</p>}
      </div>
      {isEmpty ? (
        <div className="flex h-56 items-center justify-center text-sm text-gray-400 dark:text-gray-600">
          Sin datos suficientes para graficar
        </div>
      ) : (
        <div className="h-56">{children}</div>
      )}
    </div>
  )
}
