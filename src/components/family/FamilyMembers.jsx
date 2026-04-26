// src/components/family/FamilyMembers.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../supabase/client'
import { useAuth } from '../../contexts/AuthContext'
import { useLang } from '../../contexts/LanguageContext'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import {
  UserPlus, Trash2, User, X, Save, FileText,
  AlertTriangle, CheckCircle2, ArrowRight,
  ChevronDown, ChevronUp, Activity, Loader2
} from 'lucide-react'

const RELATIONS = ['self','father','mother','spouse','child','sibling']
const GENDERS   = ['male','female','other']
const EMOJI     = { self:'🙋', father:'👨', mother:'👩', spouse:'💑', child:'👶', sibling:'👫' }
const COLORS    = [
  'bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400',
  'bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400',
  'bg-pink-100 dark:bg-pink-900/40 text-pink-600 dark:text-pink-400',
  'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',
  'bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400',
]
const EMPTY = { name:'', age:'', gender:'male', relation:'self' }

export default function FamilyMembers() {
  const { user }  = useAuth()
  const { t }     = useLang()
  const [members, setMembers]         = useState([])
  const [loading, setLoading]         = useState(true)
  const [showForm, setShowForm]       = useState(false)
  const [form, setForm]               = useState(EMPTY)
  const [saving, setSaving]           = useState(false)
  const [confirm, setConfirm]         = useState(null)
  const [expanded, setExpanded]       = useState(null)
  const [memberReports, setMemberReports] = useState({})
  const [loadingReports, setLoadingReports] = useState({})

  const fetchMembers = async () => {
    const { data, error } = await supabase
      .from('family_members')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at')
    if (!error) setMembers(data || [])
    setLoading(false)
  }

  useEffect(() => { if (user) fetchMembers() }, [user])

  const fetchReportsForMember = async (memberId) => {
    // Don't re-fetch if already loaded
    if (memberReports[memberId] !== undefined) return

    setLoadingReports(prev => ({ ...prev, [memberId]: true }))

    const { data, error } = await supabase
      .from('reports')
      .select('id, file_name, analysis_status, has_abnormal, created_at')
      .eq('user_id', user.id)
      .eq('member_id', memberId)
      .order('created_at', { ascending: false })

    setMemberReports(prev => ({ ...prev, [memberId]: error ? [] : (data || []) }))
    setLoadingReports(prev => ({ ...prev, [memberId]: false }))
  }

  const toggleExpand = async (memberId) => {
    if (expanded === memberId) {
      setExpanded(null)
      return
    }
    setExpanded(memberId)
    await fetchReportsForMember(memberId)
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.name.trim())          { toast.error('Name is required'); return }
    if (!form.age || form.age < 0)  { toast.error('Enter a valid age'); return }
    setSaving(true)
    const { error } = await supabase.from('family_members').insert({
      user_id:  user.id,
      name:     form.name.trim(),
      age:      parseInt(form.age),
      gender:   form.gender,
      relation: form.relation,
    })
    if (error) toast.error('Failed to add member: ' + error.message)
    else {
      toast.success(`${form.name} added!`)
      setForm(EMPTY)
      setShowForm(false)
      fetchMembers()
    }
    setSaving(false)
  }

  const handleDelete = async (id, name) => {
    const { error } = await supabase.from('family_members').delete().eq('id', id)
    if (error) toast.error('Failed to delete')
    else {
      toast.success(`${name} removed`)
      setConfirm(null)
      setExpanded(null)
      // Remove from cache
      setMemberReports(prev => { const n={...prev}; delete n[id]; return n })
      fetchMembers()
    }
  }

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">{t('familyMembers')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage health profiles and view records for each member
          </p>
        </div>
        <button onClick={() => { setShowForm(true); setForm(EMPTY) }} className="btn-primary">
          <UserPlus size={16} /><span className="hidden sm:inline">{t('addMember')}</span>
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="card border-2 border-brand-200 dark:border-brand-800 animate-in">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-bold text-slate-800 dark:text-white">{t('addMember')}</h3>
            <button onClick={() => setShowForm(false)} className="btn-ghost p-2"><X size={16} /></button>
          </div>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t('name')}</label>
              <input type="text" value={form.name} onChange={set('name')}
                className="input-field" placeholder="Full name" required />
            </div>
            <div>
              <label className="label">{t('age')}</label>
              <input type="number" value={form.age} onChange={set('age')}
                className="input-field" placeholder="Age" min="0" max="120" required />
            </div>
            <div>
              <label className="label">{t('gender')}</label>
              <select value={form.gender} onChange={set('gender')} className="input-field">
                {GENDERS.map(g => <option key={g} value={g}>{t(g)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{t('relation')}</label>
              <select value={form.relation} onChange={set('relation')} className="input-field">
                {RELATIONS.map(r => <option key={r} value={r}>{EMOJI[r]} {t(r)}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving
                  ? <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
                      Saving…
                    </span>
                  : <><Save size={15} />Save Member</>
                }
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Members list */}
      {loading ? (
        <div className="space-y-3">
          {[1,2].map(i => <div key={i} className="card h-20 animate-pulse" />)}
        </div>
      ) : members.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <User size={28} className="text-slate-400" />
          </div>
          <p className="font-semibold text-slate-600 dark:text-slate-300">No family members yet</p>
          <p className="text-sm text-slate-400 mt-1">Add members to track their health records</p>
          <button onClick={() => setShowForm(true)} className="btn-primary mt-4">
            <UserPlus size={16} />{t('addMember')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {members.map((m, i) => {
            const isOpen    = expanded === m.id
            const reports   = memberReports[m.id]
            const isLoadingR = loadingReports[m.id]
            const color     = COLORS[(m.name?.charCodeAt(0) || 0) % COLORS.length]

            return (
              <div key={m.id} className={`card transition-all duration-200 animate-in stagger-${Math.min(i+1,5)} ${isOpen ? 'ring-2 ring-brand-300 dark:ring-brand-700' : 'hover:shadow-md'}`}>

                {/* Delete confirm overlay */}
                {confirm === m.id && (
                  <div className="absolute inset-0 bg-white/95 dark:bg-slate-900/95 rounded-2xl flex flex-col items-center justify-center gap-3 z-10">
                    <p className="text-sm font-semibold text-slate-800 dark:text-white">Remove {m.name}?</p>
                    <div className="flex gap-2">
                      <button onClick={() => handleDelete(m.id, m.name)}
                        className="px-4 py-2 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors">
                        Remove
                      </button>
                      <button onClick={() => setConfirm(null)}
                        className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-semibold">
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Member row */}
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold flex-shrink-0 ${color}`}>
                    {m.name[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 dark:text-white">{m.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {EMOJI[m.relation]} {t(m.relation)} · {m.age} yrs · {t(m.gender)}
                    </p>
                  </div>

                  {/* Report count badge — only show when loaded */}
                  {reports !== undefined && (
                    <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                      <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
                        <FileText size={11} />{reports.length} report{reports.length !== 1 ? 's' : ''}
                      </span>
                      {reports.filter(r => r.has_abnormal).length > 0 && (
                        <span className="badge-high">
                          <AlertTriangle size={10} />
                          {reports.filter(r => r.has_abnormal).length} abnormal
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => setConfirm(m.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={15} />
                    </button>
                    <button onClick={() => toggleExpand(m.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-xs font-semibold hover:bg-brand-100 dark:hover:bg-brand-900/40 transition-colors">
                      <Activity size={13} />
                      {isOpen ? 'Hide' : 'View'} Records
                      {isOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>
                </div>

                {/* Expanded health records */}
                {isOpen && (
                  <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-slate-700 dark:text-slate-200 text-sm flex items-center gap-2">
                        <FileText size={15} className="text-brand-500" />
                        Health Records — {m.name}
                      </h4>
                      <Link to="/dashboard/upload"
                        className="text-xs text-brand-500 font-semibold hover:underline flex items-center gap-1">
                        <UserPlus size={12} />Add Report
                      </Link>
                    </div>

                    {/* Loading state */}
                    {isLoadingR && (
                      <div className="flex items-center justify-center py-8 gap-2 text-slate-400">
                        <Loader2 size={18} className="animate-spin" />
                        <span className="text-sm">Loading records…</span>
                      </div>
                    )}

                    {/* Reports loaded */}
                    {!isLoadingR && reports !== undefined && (
                      <>
                        {/* Stats row */}
                        {reports.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mb-4">
                            {[
                              { label:'Total',    value: reports.length,                                          bg:'bg-brand-50 dark:bg-brand-900/20',   text:'text-brand-600 dark:text-brand-400' },
                              { label:'Analyzed', value: reports.filter(r=>r.analysis_status==='complete').length, bg:'bg-emerald-50 dark:bg-emerald-900/20', text:'text-emerald-600 dark:text-emerald-400' },
                              { label:'Abnormal', value: reports.filter(r=>r.has_abnormal).length,                bg:'bg-red-50 dark:bg-red-900/20',         text:'text-red-600 dark:text-red-400' },
                            ].map(s => (
                              <div key={s.label} className={`${s.bg} rounded-xl p-3 text-center`}>
                                <p className={`text-2xl font-bold font-display ${s.text}`}>{s.value}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* No reports */}
                        {reports.length === 0 && (
                          <div className="text-center py-10 text-slate-400">
                            <FileText size={36} className="mx-auto mb-3 opacity-30" />
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                              No reports uploaded for {m.name} yet
                            </p>
                            <p className="text-xs mt-1 text-slate-400">
                              Go to Upload Report and select {m.name} as the member
                            </p>
                            <Link to="/dashboard/upload" className="btn-primary mt-4 mx-auto w-fit text-sm">
                              <Upload size={14} />Upload Report
                            </Link>
                          </div>
                        )}

                        {/* Report list */}
                        {reports.length > 0 && (
                          <div className="space-y-2">
                            {reports.map(r => (
                              <Link key={r.id} to={`/dashboard/report/${r.id}`}
                                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-brand-200 dark:hover:border-brand-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group">
                                <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center flex-shrink-0">
                                  <FileText size={16} className="text-brand-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                                    {r.file_name}
                                  </p>
                                  <p className="text-xs text-slate-400">
                                    {format(new Date(r.created_at), 'MMM d, yyyy')}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  {r.has_abnormal
                                    ? <span className="badge-high"><AlertTriangle size={10} />Abnormal</span>
                                    : r.analysis_status === 'complete'
                                      ? <span className="badge-normal"><CheckCircle2 size={10} />Normal</span>
                                      : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-slate-100 dark:bg-slate-700 text-slate-500">
                                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                                          {r.analysis_status === 'processing' ? 'Analyzing' : 'Pending'}
                                        </span>
                                  }
                                  <ArrowRight size={14} className="text-slate-300 group-hover:text-brand-500 transition-colors" />
                                </div>
                              </Link>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
