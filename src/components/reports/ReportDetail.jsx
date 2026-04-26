// src/components/reports/ReportDetail.jsx — zero Firebase
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { useLang } from '../../contexts/LanguageContext'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import {
  ArrowLeft, AlertTriangle, CheckCircle2, TrendingUp, TrendingDown,
  Leaf, Heart, Trash2, ExternalLink, Loader2, FileText, Info
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts'

const STATUS_COLOR = { normal: '#14b8a6', high: '#ef4444', low: '#f59e0b' }

const StatusBadge = ({ status }) => {
  if (status === 'high') return <span className="badge-high"><TrendingUp size={10} />High</span>
  if (status === 'low')  return <span className="badge-low"><TrendingDown size={10} />Low</span>
  return <span className="badge-normal"><CheckCircle2 size={10} />Normal</span>
}

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl p-3 text-xs">
      <p className="font-semibold text-slate-700 dark:text-white mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.fill }}>{p.name}: <strong>{p.value}</strong></p>)}
    </div>
  )
}

export default function ReportDetail() {
  const { reportId } = useParams()
  const { user }     = useAuth()
  const { t }        = useLang()
  const navigate     = useNavigate()
  const [report, setReport]   = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const [tab, setTab]         = useState('overview')

  useEffect(() => {
    if (!user || !reportId) return
    const load = async () => {
      const [{ data: r }, { data: a }] = await Promise.all([
        supabase.from('reports').select('*').eq('id', reportId).eq('user_id', user.id).single(),
        supabase.from('analyses').select('*').eq('report_id', reportId).single(),
      ])
      if (!r) { toast.error('Report not found'); navigate('/dashboard'); return }
      setReport(r)
      if (a) setAnalysis(a)
      setLoading(false)
    }
    load()
  }, [reportId, user, navigate])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      // Delete from storage
      if (report.file_path) {
        await supabase.storage.from('medical-reports').remove([report.file_path])
      }
      // Delete DB rows
      await supabase.from('analyses').delete().eq('report_id', reportId)
      await supabase.from('reports').delete().eq('id', reportId)
      toast.success('Report deleted')
      navigate('/dashboard')
    } catch {
      toast.error('Failed to delete')
    }
    setDeleting(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={28} className="animate-spin text-brand-500" />
    </div>
  )
  if (!report) return null

  const params    = analysis?.parameters || []
  const abnormal  = params.filter(p => p.status !== 'normal')
  const normal    = params.filter(p => p.status === 'normal')
  const score     = params.length ? Math.round((normal.length / params.length) * 100) : null
  const barData   = params.filter(p => parseFloat(p.value)).map(p => ({
    name:   p.name?.length > 14 ? p.name.slice(0, 14) + '…' : p.name,
    value:  parseFloat(p.value) || 0,
    status: p.status || 'normal',
    unit:   p.unit || '',
  }))

  const TABS = [
    { id: 'overview',   label: 'Overview' },
    { id: 'parameters', label: `Parameters (${params.length})` },
    { id: 'advice',     label: 'Advice' },
    { id: 'remedies',   label: t('homeRemedies') },
  ]

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2 mt-0.5"><ArrowLeft size={18} /></button>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-800 dark:text-white">
              {report.file_name || 'Medical Report'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5 flex items-center gap-3">
              {report.member_name && <span>👤 {report.member_name}</span>}
              {report.created_at && <span>{format(new Date(report.created_at), 'MMM d, yyyy')}</span>}
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          {report.file_url && (
            <a href={report.file_url} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs px-3 py-2">
              <ExternalLink size={14} />View File
            </a>
          )}
          <button onClick={() => setConfirmDel(true)}
            className="btn-ghost p-2 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20">
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      {/* Delete confirm */}
      {confirmDel && (
        <div className="card border-2 border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10 animate-in">
          <p className="font-semibold text-slate-800 dark:text-white text-sm mb-2">Delete this report permanently?</p>
          <p className="text-xs text-slate-500 mb-4">The file and all analysis data will be removed. This cannot be undone.</p>
          <div className="flex gap-2">
            <button onClick={handleDelete} disabled={deleting}
              className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold flex items-center gap-2 transition-colors">
              {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              {deleting ? 'Deleting…' : 'Yes, Delete'}
            </button>
            <button onClick={() => setConfirmDel(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* Pending state */}
      {report.analysis_status === 'pending' && !analysis && (
        <div className="card bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
          <div className="flex items-center gap-3">
            <Info size={18} className="text-amber-500" />
            <div>
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">Analysis pending</p>
              <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
                AI analysis runs via Supabase Edge Functions. The file has been uploaded successfully and is ready to view.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Analysis results */}
      {analysis && (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Parameters',    value: params.length,   icon: FileText,     color: 'text-brand-500',   bg: 'bg-brand-50 dark:bg-brand-900/20' },
              { label: 'Normal',        value: normal.length,   icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'Abnormal',      value: abnormal.length, icon: AlertTriangle, color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-900/20' },
              { label: 'Health Score',  value: score !== null ? `${score}%` : '—', icon: Heart, color: 'text-pink-500', bg: 'bg-pink-50 dark:bg-pink-900/20' },
            ].map((s, i) => (
              <div key={s.label} className={`card animate-in stagger-${i + 1}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{s.label}</p>
                    <p className="text-2xl font-bold font-display text-slate-800 dark:text-white mt-0.5">{s.value}</p>
                  </div>
                  <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                    <s.icon size={16} className={s.color} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary — shown prominently */}
          {analysis.summary && (
            <div className="card animate-in stagger-2 bg-gradient-to-br from-brand-50 to-slate-50 dark:from-brand-900/20 dark:to-slate-900 border-brand-200 dark:border-brand-800">
              <h3 className="font-display font-bold text-slate-800 dark:text-white mb-3 flex items-center gap-2">
                <Info size={16} className="text-brand-500" />AI Summary
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{analysis.summary}</p>
              {analysis.keyFindings?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-brand-100 dark:border-brand-900">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Key Findings</p>
                  <ul className="space-y-1">
                    {analysis.keyFindings.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <span className="text-brand-500 mt-0.5 flex-shrink-0">•</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
            {TABS.map(tab_ => (
              <button key={tab_.id} onClick={() => setTab(tab_.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
                  tab === tab_.id
                    ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}>{tab_.label}</button>
            ))}
          </div>

          {/* Tab: Overview chart */}
          {tab === 'overview' && barData.length > 0 && (
            <div className="card animate-in">
              <h3 className="font-display font-bold text-slate-800 dark:text-white mb-4">Parameter Overview</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData} margin={{ top: 4, right: 4, left: -15, bottom: 45 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} angle={-35} textAnchor="end" height={55} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTip />} />
                  <Bar dataKey="value" radius={[5, 5, 0, 0]} name="Value">
                    {barData.map((entry, i) => <Cell key={i} fill={STATUS_COLOR[entry.status] || '#14b8a6'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex gap-4 mt-2 justify-center">
                {Object.entries({ normal: 'Normal', high: 'High', low: 'Low' }).map(([k, l]) => (
                  <span key={k} className="flex items-center gap-1.5 text-xs text-slate-500">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLOR[k] }} />{l}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Parameters */}
          {tab === 'parameters' && (
            <div className="space-y-3 animate-in">
              {abnormal.length > 0 && (
                <>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    <AlertTriangle size={14} className="text-red-500" />{t('abnormalValues')} ({abnormal.length})
                  </p>
                  {abnormal.map((p, i) => <ParamRow key={i} param={p} />)}
                  <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
                </>
              )}
              {normal.length > 0 && (
                <>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-500" />{t('normalValues')} ({normal.length})
                  </p>
                  {normal.map((p, i) => <ParamRow key={i} param={p} />)}
                </>
              )}
            </div>
          )}

          {/* Tab: Lifestyle Advice */}
          {tab === 'advice' && (
            <div className="card animate-in">
              <h3 className="font-display font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Heart size={16} className="text-pink-500" />{t('lifestyleAdvice')}
              </h3>
              {analysis.lifestyle_advice?.length ? (
                <ul className="space-y-3">
                  {analysis.lifestyle_advice.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                      <span className="w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                      <span className="leading-relaxed">{typeof tip === 'string' ? tip.replace(/^[-•*]\s*/, '') : tip}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-slate-400">No lifestyle advice available.</p>}
            </div>
          )}

          {/* Tab: Home Remedies */}
          {tab === 'remedies' && (
            <div className="card animate-in">
              <h3 className="font-display font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Leaf size={16} className="text-emerald-500" />{t('homeRemedies')}
              </h3>
              {analysis.home_remedies?.length ? (
                <ul className="space-y-3">
                  {analysis.home_remedies.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                      <span className="text-lg flex-shrink-0">🌿</span>
                      <span className="leading-relaxed">{typeof r === 'string' ? r.replace(/^[-•*]\s*/, '') : r}</span>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-sm text-slate-400">No home remedies available.</p>}
            </div>
          )}

          {/* Disclaimer */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
            <AlertTriangle size={14} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-700 dark:text-amber-300">{t('disclaimer')}</p>
          </div>
        </>
      )}
    </div>
  )
}

function ParamRow({ param }) {
  const val = parseFloat(param.value) || 0
  const parts = param.normalRange?.split('-') || []
  const min = parseFloat(parts[0]) || 0
  const max = parseFloat(parts[1]) || 100
  const pct = max > min ? Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100)) : 50
  const isAbnormal = param.status !== 'normal'

  return (
    <div className={`rounded-xl border p-4 ${isAbnormal ? 'bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800' : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'}`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <p className="font-semibold text-slate-800 dark:text-white text-sm">{param.name}</p>
          {param.normalRange && <p className="text-xs text-slate-400 mt-0.5">Normal: {param.normalRange} {param.unit}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="font-bold font-mono text-sm">{param.value} <span className="text-xs font-sans font-normal text-slate-400">{param.unit}</span></span>
          <StatusBadge status={param.status} />
        </div>
      </div>
      {max > 0 && (
        <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full relative overflow-visible">
          <div className="absolute inset-0 bg-emerald-100 dark:bg-emerald-900/20 rounded-full" />
          <div className="absolute top-0 h-full w-1.5 rounded-full"
            style={{ left: `${pct}%`, transform: 'translateX(-50%)', background: STATUS_COLOR[param.status] || '#14b8a6' }} />
        </div>
      )}
    </div>
  )
}
