import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ArrowUp, Minimize2, Sparkles, Trash2 } from 'lucide-react'
import type { ChatMessage } from '../hooks/useChat'
import { ChatMarkdown } from './ChatMarkdown'

const SUGGESTIONS = [
  '¿Qué empresas tienen quejas o reclamos pendientes?',
  'Resume los principales riesgos de esta semana',
  '¿Qué acuerdos están comprometidos y con quién?',
  '¿Cuáles visitas tienen nivel de interés alto?',
]

function Composer({
  input,
  onInputChange,
  onSubmit,
  sending,
  autoFocus,
}: {
  input: string
  onInputChange: (v: string) => void
  onSubmit: () => void
  sending: boolean
  autoFocus?: boolean
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      className="flex items-end gap-2 rounded-3xl border border-gray-200 bg-white p-2 pl-4 shadow-sm transition focus-within:border-indigo-300 focus-within:shadow-md dark:border-gray-700 dark:bg-gray-900"
    >
      <textarea
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            onSubmit()
          }
        }}
        rows={1}
        autoFocus={autoFocus}
        placeholder="Pregunta lo que quieras sobre tus datos comerciales..."
        className="max-h-40 flex-1 resize-none bg-transparent py-2 text-[15px] text-gray-800 outline-none placeholder:text-gray-400 dark:text-gray-100 dark:placeholder:text-gray-500"
      />
      <button
        type="submit"
        disabled={sending || !input.trim()}
        aria-label="Enviar"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-30"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </form>
  )
}

export function AssistantMode({
  messages,
  sending,
  onSend,
  onClear,
  onMinimize,
}: {
  messages: ChatMessage[]
  sending: boolean
  onSend: (text: string) => void
  onClear: () => void
  onMinimize: () => void
}) {
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onMinimize()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onMinimize])

  function handleSubmit() {
    const value = input.trim()
    if (!value) return
    setInput('')
    onSend(value)
  }

  const isEmpty = messages.length === 0

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-950">
      <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-3 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">Asistente Sellantes</span>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Limpiar conversación"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpiar
            </button>
          )}
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Salir del modo asistente"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Volver al dashboard
          </button>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-4 py-10">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-50">¿En qué puedo ayudarte hoy?</h1>
            <p className="max-w-md text-sm text-gray-500 dark:text-gray-400">
              Tu copiloto para los datos de Sellantes: visitas comerciales, salidas de almacén y lo que venga
              después. Pregunta por resúmenes, quejas, compromisos, patrones y más.
            </p>
          </div>

          <div className="w-full max-w-2xl px-4">
            <Composer input={input} onInputChange={setInput} onSubmit={handleSubmit} sending={sending} autoFocus />
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSend(s)}
                  className="rounded-xl border border-gray-200 px-3.5 py-2.5 text-left text-sm text-gray-600 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-gray-700 dark:text-gray-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div ref={scrollRef} className="flex-1 overflow-y-auto">
            <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[75%] whitespace-pre-line rounded-2xl bg-gray-100 px-4 py-2.5 text-[15px] text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                      {m.content}
                    </p>
                  </div>
                ) : (
                  <div key={m.id} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600">
                      <Sparkles className="h-3.5 w-3.5 text-white" />
                    </div>
                    <div
                      className={`min-w-0 flex-1 text-[15px] ${
                        m.isError
                          ? 'rounded-xl bg-rose-50 px-3.5 py-2.5 text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30'
                          : 'text-gray-800 dark:text-gray-100'
                      }`}
                    >
                      {m.isError && <AlertTriangle className="mb-1 h-4 w-4" />}
                      {m.isError ? (
                        <p className="whitespace-pre-line">{m.content}</p>
                      ) : (
                        <ChatMarkdown content={m.content} tone="assistant" />
                      )}
                    </div>
                  </div>
                ),
              )}
              {sending && (
                <div className="flex items-center gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600">
                    <Sparkles className="h-3.5 w-3.5 text-white" />
                  </div>
                  <div className="flex items-center gap-1 py-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="shrink-0 border-t border-gray-100 bg-white/95 px-4 py-4 backdrop-blur dark:border-gray-800 dark:bg-gray-950/95">
            <div className="mx-auto max-w-3xl">
              <Composer input={input} onInputChange={setInput} onSubmit={handleSubmit} sending={sending} />
              <p className="mt-2 text-center text-[11px] text-gray-400 dark:text-gray-600">
                El asistente puede cometer errores. Verifica los datos importantes en el dashboard.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
