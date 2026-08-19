import { Building2, ClipboardList, FileText, Moon, RefreshCw, Sparkles, Sun } from 'lucide-react'
import type { DashboardView } from '../lib/navigation'

const TABS: { id: DashboardView; label: string; icon: typeof ClipboardList }[] = [
  { id: 'visitas', label: 'Visitas', icon: ClipboardList },
  { id: 'salidas', label: 'Salidas de almacén', icon: Building2 },
  { id: 'reportes', label: 'Reportes', icon: FileText },
]

export function Header({
  theme,
  onToggleTheme,
  onRefresh,
  loading,
  view,
  onChangeView,
  onOpenAssistant,
}: {
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onRefresh: () => void
  loading: boolean
  view: DashboardView
  onChangeView: (v: DashboardView) => void
  onOpenAssistant: () => void
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/80 backdrop-blur dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white">
            SA
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight text-gray-900 dark:text-gray-50">Sellantes App</h1>
            <p className="text-xs text-gray-400 dark:text-gray-500">Dashboard comercial</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-800 dark:bg-gray-900">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = tab.id === view
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeView(tab.id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-gray-800 dark:text-indigo-400'
                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 px-3 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-500/25 transition hover:brightness-110"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Asistente Sellantes
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Cambiar tema"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}
