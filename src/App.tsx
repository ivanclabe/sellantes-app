import { useState } from 'react'
import { useVisitas } from './hooks/useVisitas'
import { useSalidas } from './hooks/useSalidas'
import { useTheme } from './hooks/useTheme'
import { useChat } from './hooks/useChat'
import type { DashboardView } from './lib/navigation'
import { Header } from './components/Header'
import { ChatBot } from './components/ChatBot'
import { VisitasView } from './views/VisitasView'
import { SalidasView } from './views/SalidasView'
import { ReportesView } from './views/ReportesView'

function App() {
  const visitasData = useVisitas()
  const salidasData = useSalidas()
  const { theme, toggleTheme } = useTheme()
  const chat = useChat()
  const [view, setView] = useState<DashboardView>('visitas')
  const [chatOpen, setChatOpen] = useState(false)
  const [assistantMode, setAssistantMode] = useState(false)

  const loading = view === 'salidas' ? salidasData.loading : visitasData.loading
  const refetch = view === 'salidas' ? salidasData.refetch : visitasData.refetch

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onRefresh={refetch}
        loading={loading}
        view={view}
        onChangeView={setView}
        onOpenAssistant={() => setAssistantMode(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {view === 'visitas' ? (
          <VisitasView visitas={visitasData.visitas} loading={visitasData.loading} error={visitasData.error} />
        ) : view === 'salidas' ? (
          <SalidasView salidas={salidasData.salidas} loading={salidasData.loading} error={salidasData.error} />
        ) : (
          <ReportesView visitas={visitasData.visitas} loading={visitasData.loading} error={visitasData.error} />
        )}
      </main>

      <ChatBot
        chat={chat}
        open={chatOpen}
        onOpenChange={setChatOpen}
        assistantMode={assistantMode}
        onAssistantModeChange={setAssistantMode}
      />
    </div>
  )
}

export default App
