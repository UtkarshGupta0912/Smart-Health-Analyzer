// src/components/auth/SignupPage.jsx — zero Firebase
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useLang } from '../../contexts/LanguageContext'
import { useTheme } from '../../contexts/ThemeContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Heart, Moon, Sun, CheckCircle2, AlertCircle } from 'lucide-react'

export default function SignupPage() {
  const { signup, loginWithGoogle } = useAuth()
  const { t, lang, toggleLang }    = useLang()
  const { dark, toggle }           = useTheme()
  const [form, setForm]   = useState({ name:'', email:'', password:'' })
  const [show, setShow]   = useState(false)
  const [loading, setLoading] = useState(false)
  const [gLoading, setGLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone]   = useState(false)

  const set = k => e => { setForm(f=>({...f,[k]:e.target.value})); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('')
    if (!form.name.trim())                  { setError('Please enter your name.'); return }
    if (!/\S+@\S+\.\S+/.test(form.email))  { setError('Please enter a valid email.'); return }
    if (form.password.length < 6)           { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    try { await signup(form.email.trim(), form.password, form.name.trim()); setDone(true) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const handleGoogle = async () => {
    setError(''); setGLoading(true)
    try { await loginWithGoogle() }
    catch (err) { setError(err.message); setGLoading(false) }
  }

  if (done) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
      <div className="card w-full max-w-md text-center animate-in p-10">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={32} className="text-emerald-500" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-800 dark:text-white mb-2">Check your email!</h2>
        <p className="text-slate-500 text-sm mb-6">We sent a confirmation link to <strong>{form.email}</strong>. Click it to activate your account.</p>
        <p className="text-xs text-slate-400 mb-6">💡 Tip: To skip email confirmation for testing, go to Supabase → Authentication → Providers → Email → turn off "Confirm email"</p>
        <Link to="/login" className="btn-primary w-full justify-center py-3">Go to Login</Link>
      </div>
    </div>
  )

  const strength = [form.password.length>=6, /\d/.test(form.password), /[A-Z]/.test(form.password)].filter(Boolean).length

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 relative">
      <div className="absolute top-6 right-6 flex gap-2">
        <button onClick={toggleLang} className="btn-ghost text-xs px-3 py-1.5">{lang==='en'?'हिं':'EN'}</button>
        <button onClick={toggle} className="btn-ghost p-2">{dark?<Sun size={16}/>:<Moon size={16}/>}</button>
      </div>
      <div className="w-full max-w-md animate-in">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center">
            <Heart size={20} className="text-white" fill="white" />
          </div>
          <span className="font-display text-xl font-bold text-gradient">{t('appName')}</span>
        </div>
        <h2 className="font-display text-3xl font-bold text-slate-800 dark:text-white mb-1">Create account</h2>
        <p className="text-slate-500 text-sm mb-8">Start your health journey — free forever</p>

        {error && (
          <div className="flex items-start gap-3 p-4 mb-5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        <button onClick={handleGoogle} disabled={gLoading||loading} className="btn-secondary w-full justify-center py-3 mb-4">
          {gLoading
            ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin"/>Connecting…</span>
            : <><svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>{t('signInGoogle')}</>
          }
        </button>

        <div className="my-5 flex items-center gap-4">
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"/>
          <span className="text-xs text-slate-400">{t('orContinueWith')} email</span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"/>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="label">{t('name')}</label>
            <input type="text" value={form.name} onChange={set('name')} className="input-field" placeholder="John Doe" autoComplete="name"/>
          </div>
          <div>
            <label className="label">{t('email')}</label>
            <input type="email" value={form.email} onChange={set('email')} className="input-field" placeholder="you@example.com" autoComplete="email"/>
          </div>
          <div>
            <label className="label">{t('password')}</label>
            <div className="relative">
              <input type={show?'text':'password'} value={form.password} onChange={set('password')}
                className="input-field pr-12" placeholder="Min 6 characters" autoComplete="new-password"/>
              <button type="button" onClick={()=>setShow(s=>!s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 p-1">
                {show?<EyeOff size={16}/>:<Eye size={16}/>}
              </button>
            </div>
            {form.password && (
              <div className="flex gap-1 mt-2">
                {[0,1,2].map(i=>(
                  <div key={i} className={`flex-1 h-1 rounded-full transition-all ${i<strength?strength===1?'bg-red-400':strength===2?'bg-amber-400':'bg-emerald-400':'bg-slate-200 dark:bg-slate-700'}`}/>
                ))}
              </div>
            )}
          </div>
          <button type="submit" disabled={loading||gLoading} className="btn-primary w-full justify-center py-3 text-base">
            {loading?<span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Creating account…</span>:t('signup')}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 font-semibold hover:underline">{t('login')}</Link>
        </p>
      </div>
    </div>
  )
}
