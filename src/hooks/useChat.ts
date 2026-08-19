import { useCallback, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  isError?: boolean
}

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

async function extractServerErrorMessage(error: unknown): Promise<string | null> {
  const context = (error as { context?: Response }).context
  if (!context || typeof context.clone !== 'function') return null
  try {
    const body = await context.clone().json()
    return typeof body?.error === 'string' ? body.error : null
  } catch {
    return null
  }
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sending, setSending] = useState(false)

  const sendMessage = useCallback(
    async (question: string) => {
      const trimmed = question.trim()
      if (!trimmed || sending) return

      const userMsg: ChatMessage = { id: makeId(), role: 'user', content: trimmed }
      const history = messages
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, content: m.content }))

      setMessages((prev) => [...prev, userMsg])
      setSending(true)

      try {
        const { data, error } = await supabase.functions.invoke('chat-visitas', {
          body: { question: trimmed, history },
        })

        if (error) {
          const serverMessage = await extractServerErrorMessage(error)
          setMessages((prev) => [
            ...prev,
            { id: makeId(), role: 'assistant', content: serverMessage ?? error.message, isError: true },
          ])
          return
        }
        if (data?.error) {
          setMessages((prev) => [...prev, { id: makeId(), role: 'assistant', content: data.error, isError: true }])
          return
        }

        setMessages((prev) => [
          ...prev,
          { id: makeId(), role: 'assistant', content: data?.answer ?? 'No se recibió respuesta.' },
        ])
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error desconocido al contactar al asistente.'
        setMessages((prev) => [
          ...prev,
          { id: makeId(), role: 'assistant', content: `No se pudo obtener respuesta: ${message}`, isError: true },
        ])
      } finally {
        setSending(false)
      }
    },
    [messages, sending],
  )

  const clear = useCallback(() => setMessages([]), [])

  return { messages, sending, sendMessage, clear }
}
