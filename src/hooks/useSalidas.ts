import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { SalidaAlmacen } from '../lib/types'

interface UseSalidasResult {
  salidas: SalidaAlmacen[]
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useSalidas(): UseSalidasResult {
  const [salidas, setSalidas] = useState<SalidaAlmacen[]>([])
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
        .from('salidas_almacen')
        .select('*')
        .order('fecha_solicitud', { ascending: false, nullsFirst: false })
        .order('id', { ascending: false })

      if (cancelled) return

      if (error) {
        setError(error.message)
        setSalidas([])
      } else {
        setSalidas((data ?? []) as SalidaAlmacen[])
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadToken])

  return { salidas, loading, error, refetch }
}
