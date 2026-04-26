// src/components/dashboard/DashboardLayout.jsx — zero Firebase
import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useLang } from '../../contexts/LanguageContext'
import { useTheme } from '../../contexts/ThemeContext'
import toast from 'react-hot-toast'
import { LayoutDashboard, Upload, Users, MessageSquare, LogOut, Heart, Moon, Sun, Menu, X, Globe } from 'lucide-react'

export default function DashboardLayout() {
  const { logout, userName, userEmail } = useAuth()
  const { t, lang, toggleLang } = useLang()
  const { dark, toggle }        = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/login')
  }

  const navItems = [
    { to:'/dashboard',        label:t('dashboard'),      icon:LayoutDashboard, end:true },
    { to:'/dashboard/upload', label:t('uploadReport'),   icon:Upload },
    { to:'/dashboard/family', label:t('familyMembers'),  icon:Users },
    { to:'/dashboard/chat',   label:t('chatbot'),        icon:MessageSquare },
  ]

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100 dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-md shadow-brand-500/25">
          <Heart size={18} className="text-white" fill="white" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-gradient truncate">{t('appName')}</p>
          <p className="text-[10px] text-slate-400 truncate">{t('tagline')}</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setOpen(false)}>
            <item.icon size={17} />{item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 mb-2">
          <div className="w-8 h-8 rounded-lg bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
            <span className="text-brand-600 dark:text-brand-400 font-bold text-sm">{userName[0].toUpperCase()}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{userName}</p>
            <p className="text-[11px] text-slate-400 truncate">{userEmail}</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={toggle} className="btn-ghost flex-1 justify-center py-1.5 text-xs rounded-lg gap-1.5">
            {dark?<Sun size={13}/>:<Moon size={13}/>}{dark?'Light':'Dark'}
          </button>
          <button onClick={toggleLang} className="btn-ghost flex-1 justify-center py-1.5 text-xs rounded-lg gap-1.5">
            <Globe size={13}/>{lang==='en'?'हिं':'EN'}
          </button>
        </div>
        <button onClick={handleLogout}
          className="nav-link w-full text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600">
          <LogOut size={16}/>{t('logout')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950">
      <aside className="hidden lg:flex w-60 flex-col flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <Sidebar />
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="relative w-64 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 z-10">
            <button onClick={() => setOpen(false)} className="absolute top-4 right-3 btn-ghost p-2"><X size={17}/></button>
            <Sidebar />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden flex items-center gap-4 px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <button onClick={() => setOpen(true)} className="btn-ghost p-2"><Menu size={20}/></button>
          <span className="font-display text-sm font-bold text-gradient">{t('appName')}</span>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto p-4 lg:p-7"><Outlet /></div>
        </main>
      </div>
    </div>
  )
}
