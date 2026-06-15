import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase, isDemoMode, forceDemo } from '@/lib/supabase'
import { ROLES } from '@/lib/constants'

const AuthContext = createContext(null)

// Build a reliable demo profile for any role
function buildDemoProfile(id, role, email) {
  return {
    id,
    role,
    full_name: role === ROLES.ADMIN ? 'Admin User' : role === ROLES.POLICE ? 'Officer Sharma' : 'Demo User',
    email: email || `${role}@demo.com`,
    phone: '9876543210',
    address: '123 Demo Street, New Delhi',
    avatar_url: null,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  // Fetch profile — always falls back to a demo profile on error
  const fetchProfile = useCallback(async (userId, role = ROLES.CITIZEN, email = '') => {
    // Skip Supabase if demo mode or ID looks like a demo ID
    if (isDemoMode() || userId?.startsWith('demo-')) {
      const p = buildDemoProfile(userId, role, email)
      setProfile(p)
      return p
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()
      if (error) throw error
      setProfile(data)
      return data
    } catch (err) {
      console.warn('Profile fetch failed (Supabase may be paused):', err.message)
      // Force demo mode so all subsequent service calls use mock data
      forceDemo()
      const p = buildDemoProfile(userId, role, email)
      setProfile(p)
      return p
    }
  }, [])

  useEffect(() => {
    // Skip Supabase session check if demo mode
    if (isDemoMode()) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session }, error: sessionError }) => {
      if (sessionError) {
        console.warn('Supabase session error (project may be paused):', sessionError.message)
        forceDemo()
        setLoading(false)
        return
      }
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id, ROLES.CITIZEN, session.user.email)
          .finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    }).catch(err => {
      console.warn('Supabase unreachable:', err.message)
      forceDemo()
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id, ROLES.CITIZEN, session.user.email)
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )
    return () => subscription.unsubscribe()
  }, [fetchProfile])

  // ── Auth methods ──────────────────────────────────────
  const signUp = async ({ email, password, fullName, phone, role = ROLES.CITIZEN }) => {
    setError(null)
    if (isDemoMode()) {
      const id = `demo-${Date.now()}`
      const demoProfile = { id, role, full_name: fullName, email, phone: phone || '', address: '', avatar_url: null }
      setUser({ id, email })
      setProfile(demoProfile)
      return { data: { user: { id, email } }, error: null }
    }
    try {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: fullName, role } },
      })
      if (error) {
        if (error.message?.toLowerCase().includes('database error')) {
          const err = new Error('SCHEMA_NOT_APPLIED')
          err.code = 'SCHEMA_NOT_APPLIED'
          return { data: null, error: err }
        }
        throw error
      }
      if (data.user) {
        await new Promise(r => setTimeout(r, 500))
        try {
          await supabase.from('profiles').upsert({
            id: data.user.id, email, full_name: fullName, phone: phone || '', role,
          }, { onConflict: 'id', ignoreDuplicates: true })
        } catch (profileErr) {
          console.warn('Profile upsert (non-fatal):', profileErr.message)
        }
      }
      return { data, error: null }
    } catch (err) {
      console.warn('SignUp failed, switching to demo:', err.message)
      forceDemo()
      return signUp({ email, password, fullName, phone, role })
    }
  }

  const signIn = async ({ email, password }) => {
    setError(null)
    if (isDemoMode()) {
      setError('Supabase is not configured. Use the Demo Login buttons.')
      return { data: null, error: new Error('Demo mode') }
    }
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return { data, error: null }
    } catch (err) {
      // If Supabase is paused/unreachable, switch to demo mode
      if (err.message?.includes('fetch') || err.message?.includes('500') || err.message?.includes('network')) {
        forceDemo()
        setError('Supabase project appears to be paused. Use Demo Login instead.')
      } else {
        setError(err.message)
      }
      return { data: null, error: err }
    }
  }

  const signInWithGoogle = async () => {
    setError(null)
    if (isDemoMode()) {
      setError('Google sign-in not available in demo mode.')
      return
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      })
      if (error) throw error
    } catch (err) {
      setError(err.message)
    }
  }

  const signOut = async () => {
    if (!isDemoMode()) {
      try { await supabase.auth.signOut() } catch {}
    }
    // Clear runtime demo flag too
    if (typeof window !== 'undefined') window.__SCRS_DEMO_MODE__ = false
    setUser(null)
    setProfile(null)
  }

  const resetPassword = async (email) => {
    if (isDemoMode()) return { error: null }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    return { error }
  }

  const updateProfile = async (updates) => {
    if (!user) return { error: new Error('Not authenticated') }
    if (isDemoMode()) {
      setProfile(prev => ({ ...prev, ...updates }))
      return { data: { ...profile, ...updates }, error: null }
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single()
      if (error) throw error
      setProfile(data)
      return { data, error: null }
    } catch (err) {
      console.warn('Profile update failed, using local update:', err.message)
      setProfile(prev => ({ ...prev, ...updates }))
      return { data: { ...profile, ...updates }, error: null }
    }
  }

  // ── Demo login (no Supabase required) ─────────────────
  const demoLogin = (role = ROLES.CITIZEN) => {
    forceDemo()  // Ensure all services use mock data
    const id = `demo-${role}`
    const email = `${role}@demo.com`
    const demoUser = { id, email }
    const demoProfile = buildDemoProfile(id, role, email)
    setUser(demoUser)
    setProfile(demoProfile)
  }

  const value = {
    user, profile, loading, error,
    isAuthenticated: !!user,
    role: profile?.role || null,
    isCitizen: profile?.role === ROLES.CITIZEN,
    isPolice:  profile?.role === ROLES.POLICE,
    isAdmin:   profile?.role === ROLES.ADMIN,
    signUp, signIn, signInWithGoogle, signOut, resetPassword, updateProfile,
    demoLogin, fetchProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
