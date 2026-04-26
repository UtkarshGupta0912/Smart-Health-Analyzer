// src/components/dashboard/DashboardHome.jsx — zero Firebase
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { useLang } from '../../contexts/LanguageContext'
import { format } from 'date-fns'
import { Upload, Users, FileText, MessageSquare, AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react'

export default function DashboardHome() {
  const { user, userName } = useAuth()
  const { t } = useLang()
  const [reports, setReports]           = useState([])
  const [membersCount, setMembersCount] = useState(0)
  const [loading, setLoading]           = useState(true)

  useEffect(() => {
    if (!user) return
    Promise.all([
      supabase.from('reports').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
      supabase.from('family_members').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    ]).then(([{ data: r }, { count }]) => {
      setReports(r || [])
      setMembersCount(count || 0)
      setLoading(false)
    })
  }, [user])

  const stats = [
    { label: 'Total Reports',  value: reports.length,                                        icon: FileText,     color: 'text-brand-500',   bg: 'bg-brand-50 dark:bg-brand-900/20' },
    { label: t('familyMembers'), value: membersCount,                                        icon: Users,        color: 'text-violet-500',  bg: 'bg-violet-50 dark:bg-violet-900/20' },
    { label: 'Analyzed',       value: reports.filter(r => r.analysis_status === 'complete').length, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { label: 'Abnormal Flags', value: reports.filter(r => r.has_abnormal).length,            icon: AlertTriangle, color: 'text-amber-500',  bg: 'bg-amber-50 dark:bg-amber-900/20' },
  ]

  return (
    <div className="space-y-7 animate-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">
            Welcome, {userName} 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </p>
        </div>
        <Link to="/dashboard/upload" className="btn-primary">
          <Upload size={16} /><span className="hidden sm:inline">{t('uploadReport')}</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`card animate-in stagger-${i + 1}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
                <p className="text-3xl font-bold font-display text-slate-800 dark:text-white mt-1">{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <s.icon size={18} className={s.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: '/dashboard/upload', icon: Upload,       label: t('uploadReport'),  desc: 'Upload PDF or image',    color: 'from-brand-500 to-brand-600' },
          { to: '/dashboard/family', icon: Users,        label: t('familyMembers'), desc: 'Manage your family',     color: 'from-violet-500 to-violet-600' },
          { to: '/dashboard/chat',   icon: MessageSquare, label: t('chatbot'),      desc: 'Ask health questions',   color: 'from-pink-500 to-pink-600' },
        ].map(item => (
          <Link key={item.to} to={item.to}
            className="group card flex items-center gap-4 hover:-translate-y-0.5 transition-all duration-200 hover:shadow-md">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center flex-shrink-0 shadow-md`}>
              <item.icon size={20} className="text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-800 dark:text-white text-sm">{item.label}</p>
              <p className="text-xs text-slate-400">{item.desc}</p>
            </div>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-brand-500 transition-colors flex-shrink-0" />
          </Link>
        ))}
      </div>

      {/* Recent reports */}
      <div className="animate-in stagger-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-slate-800 dark:text-white">{t('recentReports')}</h2>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="card h-16 animate-pulse" />)}
          </div>
        ) : reports.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-14 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
              <FileText size={28} className="text-slate-400" />
            </div>
            <p className="font-semibold text-slate-600 dark:text-slate-300">{t('noReports')}</p>
            <p className="text-sm text-slate-400 mt-1">Upload your first medical report to get started</p>
            <Link to="/dashboard/upload" className="btn-primary mt-4">
              <Upload size={16} />{t('uploadReport')}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r, i) => (
              <Link key={r.id} to={`/dashboard/report/${r.id}`}
                className={`card flex items-center gap-4 hover:-translate-y-0.5 transition-all hover:shadow-md group animate-in stagger-${Math.min(i + 1, 5)}`}>
                <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-brand-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 dark:text-white text-sm truncate">{r.file_name || 'Medical Report'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {r.member_name && <span className="mr-2">👤 {r.member_name}</span>}
                    {r.created_at && format(new Date(r.created_at), 'MMM d, yyyy')}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {r.has_abnormal
                    ? <span className="badge-high"><AlertTriangle size={10} />Abnormal</span>
                    : r.analysis_status === 'complete'
                      ? <span className="badge-normal"><CheckCircle2 size={10} />Normal</span>
                      : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700 text-slate-500">
                          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />Pending
                        </span>
                  }
                  <ArrowRight size={15} className="text-slate-300 group-hover:text-brand-500 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
