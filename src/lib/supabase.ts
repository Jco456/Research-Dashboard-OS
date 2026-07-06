import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Publishable URL + key are safe to embed in frontend code (RLS protects data).
// Env vars override these when set — useful for local dev or a different Supabase project.
const DEFAULT_URL = 'https://hwscmclxhackcvbuioqg.supabase.co'
const DEFAULT_KEY = 'sb_publishable_DILg9tq7xO9JfU0bVMFxpw_FV_ezyQs'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || DEFAULT_URL
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || DEFAULT_KEY

export const isSupabaseConfigured = Boolean(url && key)

let client: SupabaseClient | null = null

function getClient(): SupabaseClient {
  if (!client) {
    client = createClient(url, key)
  }
  return client
}

/** Supabase client for browser use (publishable key only). */
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    return Reflect.get(getClient(), prop)
  },
})
