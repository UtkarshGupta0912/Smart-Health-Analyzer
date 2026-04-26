// src/contexts/AuthContext.jsx
// ✅ Uses ONLY Supabase — zero Firebase imports
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../supabase/client'

const AuthContext = createContext(null)

function friendly(err) {
  const m = err?.message || ''
  if (m.includes('Invalid login credentials'))  return 'Incorrect email or password.'
  if (m.includes('Email not confirmed'))         return 'Check your email and click the confirmation link first.'
  if (m.includes('User already registered'))     return 'Account already exists. Try logging in.'
  if (m.includes('Password should be'))          return 'Password must be at least 6 characters.'
  if (m.includes('rate limit'))                  return 'Too many attempts. Wait a minute and try again.'
  return m || 'Something went wrong. Please try again.'
}

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  const signup = async (email, password, name) => {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name } }
    })
    if (error) throw new Error(friendly(error))
    if (data.user) {
      await supabase.from('profiles').upsert({ id: data.user.id, email, full_name: name })
    }
    return data
  }

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(friendly(error))
    return data
  }

  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` }
    })
    if (error) throw new Error(friendly(error))
  }

  const logout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(friendly(error))
  }

  const userName  = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
  const userEmail = user?.email || ''

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, loginWithGoogle, logout, userName, userEmail }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
