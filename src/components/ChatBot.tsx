import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Maximize2, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import type { useChat } from '../hooks/useChat'
import { ChatMarkdown } from './ChatMarkdown'
import { AssistantMode } from './AssistantMode'

const SUGGESTIONS = [
  '¿Qué empresas tienen quejas o reclamos pendientes?',
  'Resume los principales riesgos de esta semana',
  '¿Qué acuerdos están comprometidos y con quién?',
  '¿Cuáles visitas tienen nivel de interés alto?',
]

export function ChatBot({
  chat,
  open,
  onOpenChange,
  assistantMode,
  onAssistantModeChange,
}: {
  chat: ReturnType<typeof useChat>
  open: boolean
  onOpenChange: (open: boolean) => void
  assistantMode: boolean
  onAssistantModeChange: (assistantMode: boolean) => void
}) {
  const [input, setInput] = useState('')
  const { messages, sending, sendMessage, clear } = chat
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !assistantMode) onOpenChange(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [assistantMode, onOpenChange])

  function handleSend(text?: string) {
    const value = (text ?? input).trim()
    if (!value) return
    setInput('')
    void sendMessage(value)
  }

  function handleFloatingButtonClick() {
    if (assistantMode) {
      onAssistantModeChange(false)
      onOpenChange(false)
      return
    }
    onOpenChange(!open)
  }

  return (
    <>
      <button
        type="button"
        onClick={handleFloatingButtonClick}
        aria-label={assistantMode ? 'Salir del modo asistente' : open ? 'Cerrar Asistente Sellantes' : 'Abrir Asistente Sellantes'}
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30 transition hover:scale-105 active:scale-95"
      >
        {assistantMode || open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {assistantMode && (
        <AssistantMode
          messages={messages}
          sending={sending}
          onSend={handleSend}
          onClear={clear}
          onMinimize={() => {
            onAssistantModeChange(false)
            onOpenChange(true)
          }}
        />
      )}

      {open && !assistantMode && (
        <div className="fixed bottom-24 right-5 z-40 flex h-[32rem] w-[23rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between gap-2 border-b border-gray-100 bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-3 dark:border-gray-800">
            <div className="flex items-center gap-2 text-white">
              <Sparkles className="h-4 w-4" />
              <div>
                <p className="text-sm font-semibold leading-tight">Asistente Sellantes</p>
                <p className="text-[11px] text-white/80">Tu copiloto para visitas, almacén y más</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onAssistantModeChange(true)}
                aria-label="Cambiar a modo asistente"
                title="Modo asistente"
                className="rounded-md p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  className="rounded-md px-2 py-1 text-[11px] font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col justify-between">
                <div className="flex flex-col items-center gap-2 pt-6 text-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-500/10">
                    <Sparkles className="h-5 w-5 text-indigo-500" />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Pregúntame lo que quieras sobre tus visitas y salidas de almacén: resúmenes, quejas, compromisos,
                    patrones y más.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSend(s)}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-left text-xs text-gray-600 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-gray-700 dark:text-gray-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                        m.role === 'user'
                          ? 'rounded-br-sm bg-indigo-600 text-white'
                          : m.isError
                            ? 'rounded-bl-sm bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30'
                            : 'rounded-bl-sm bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100'
                      }`}
                    >
                      {m.isError && <AlertTriangle className="mb-1 h-3.5 w-3.5" />}
                      {m.role === 'user' || m.isError ? (
                        <p className="whitespace-pre-line text-sm">{m.content}</p>
                      ) : (
                        <ChatMarkdown content={m.content} tone="assistant" />
                      )}
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3 dark:bg-gray-800">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-end gap-2 border-t border-gray-100 p-3 dark:border-gray-800"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              rows={1}
              placeholder="Escribe tu pregunta..."
              className="max-h-24 flex-1 resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Enviar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
