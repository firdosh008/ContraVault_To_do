import { createBrowserClient } from "@supabase/ssr"

let supabaseClient: ReturnType<typeof createBrowserClient> | null = null

export function getSupabaseClient() {
  if (!supabaseClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!url || !key) {
      throw new Error(
        `Missing Supabase environment variables:\n` +
        `NEXT_PUBLIC_SUPABASE_URL: ${url ? '✓' : '✗'}\n` +
        `NEXT_PUBLIC_SUPABASE_ANON_KEY: ${key ? '✓' : '✗'}\n` +
        `Make sure .env.local exists and restart your dev server.`
      )
    }
    
    supabaseClient = createBrowserClient(url, key)
  }
  return supabaseClient
}
