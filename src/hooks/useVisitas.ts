import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Visita } from '../lib/types'

interface UseVisitasResult {
  visitas: Visita[]
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useVisitas(): UseVisitasResult {
  const [visitas, setVisitas] = useState<Visita[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  const refetch = useCallback(() => setReloadToken((t) => t + 1), [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      const { data, error } = await supabase
        .from('visitas')
        .select('*')
        .order('fecha_visita', { ascending: false, nullsFirst: false })
        .order('id', { ascending: false })

      if (cancelled) return

      if (error) {
        setError(error.message)
        setVisitas([])
      } else {
        setVisitas((data ?? []) as Visita[])
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  return { visitas, loading, error, refetch }
}
