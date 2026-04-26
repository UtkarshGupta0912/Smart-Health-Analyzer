// src/components/auth/LoginPage.jsx — zero Firebase
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useLang } from '../../contexts/LanguageContext'
import { useTheme } from '../../contexts/ThemeContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Heart, Moon, Sun, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth()
  const { t, lang, toggleLang }   = useLang()
  const { dark, toggle }          = useTheme()
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [show, setShow]           = useState(false)
  const [loading, setLoading]     = useState(false)
  const [gLoading, setGLoading]   = useState(false)
  const [error, setError]         = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim())    { setError('Please enter your email.'); return }
    if (!password.trim()) { setError('Please enter your password.'); return }
    setLoading(true)
    try { await login(email.trim(), password); toast.success('Welcome back! 👋') }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }

  const handleGoogle = async () => {
    setError(''); setGLoading(true)
    try { await loginWithGoogle() }
    catch (err) { setError(err.message); setGLoading(false) }
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      {/* Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-brand-600 to-brand-800 relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Heart size={20} className="text-white" fill="white" />
          </div>
          <span className="font-display text-xl font-bold text-white">{t('appName')}</span>
        </div>
        <div className="relative z-10 space-y-6">
          <h1 className="font-display text-5xl font-bold text-white leading-tight">
            Your health,<br/><span className="text-brand-200">analyzed</span><br/>intelligently.
          </h1>
          <p className="text-brand-100 text-lg leading-relaxed">Upload medical reports and get AI-powered analysis, health insights, and personalized advice.</p>
          <div className="flex gap-3 flex-wrap">
            {['Free Storage','Family Health','Hindi Support','AI Analysis'].map(f => (
              <span key={f} className="px-3 py-1.5 rounded-full bg-white/20 text-white text-xs font-semibold">{f}</span>
            ))}
          </div>
        </div>
        <div className="relative z-10 flex gap-6 text-sm text-brand-200">
          <span>🔒 Secure</span><span>🤖 AI-Powered</span><span>👨‍👩‍👧 Family Ready</span>
        </div>
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">
        <div className="absolute top-6 right-6 flex gap-2">
          <button onClick={toggleLang} className="btn-ghost text-xs px-3 py-1.5">{lang==='en'?'हिं':'EN'}</button>
          <button onClick={toggle} className="btn-ghost p-2">{dark?<Sun size={16}/>:<Moon size={16}/>}</button>
        </div>

        <div className="w-full max-w-md animate-in">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center">
              <Heart size={20} className="text-white" fill="white" />
            </div>
            <span className="font-display text-xl font-bold text-gradient">{t('appName')}</span>
          </div>

          <h2 className="font-display text-3xl font-bold text-slate-800 dark:text-white mb-1">Welcome back</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">{t('tagline')}</p>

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
              <label className="label">{t('email')}</label>
              <input type="email" value={email} onChange={e=>{setEmail(e.target.value);setError('')}}
                className="input-field" placeholder="you@example.com" autoComplete="email"/>
            </div>
            <div>
              <label className="label">{t('password')}</label>
              <div className="relative">
                <input type={show?'text':'password'} value={password} onChange={e=>{setPassword(e.target.value);setError('')}}
                  className="input-field pr-12" placeholder="••••••••" autoComplete="current-password"/>
                <button type="button" onClick={()=>setShow(s=>!s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1">
                  {show?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading||gLoading} className="btn-primary w-full justify-center py-3 text-base">
              {loading?<span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Signing in…</span>:t('login')}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-brand-600 dark:text-brand-400 font-semibold hover:underline">{t('signup')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
