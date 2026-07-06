import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

/**
 * Loads all rows from a table (RLS scopes them to the signed-in user)
 * and exposes a refresh function for after create/update/delete.
 */
export function useRows<T>(table: string, orderBy = 'updated_at', ascending = false) {
  const [rows, setRows] = useState<T[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    const { data, error: err } = await supabase
      .from(table)
      .select('*')
      .order(orderBy, { ascending })
    if (err) {
      setError(err.message)
    } else {
      setRows((data as T[]) ?? [])
      setError(null)
    }
    setLoading(false)
  }, [table, orderBy, ascending])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { rows, loading, error, refresh }
}
