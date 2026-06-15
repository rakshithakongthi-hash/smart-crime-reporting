import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key'

/**
 * Returns true when Supabase is not properly configured.
 */
export function isDemoMode() {
  const hasValidUrl = supabaseUrl
    && !supabaseUrl.includes('placeholder')
    && !supabaseUrl.includes('your-project')
  const hasValidKey = supabaseAnonKey
    && !supabaseAnonKey.includes('placeholder')
    && supabaseAnonKey !== 'your-anon-key-here'

  // Also allow runtime override (set when Supabase returns errors)
  if (typeof window !== 'undefined' && window.__SCRS_DEMO_MODE__) return true

  return !hasValidUrl || !hasValidKey
}

/**
 * Force demo mode at runtime (called when Supabase is unreachable / 500)
 */
export function forceDemo() {
  if (typeof window !== 'undefined') {
    window.__SCRS_DEMO_MODE__ = true
  }
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

export default supabase
