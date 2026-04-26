// src/components/reports/UploadReport.jsx
import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { supabase } from '../../supabase/client'
import { analyzeReport, isGeminiConfigured } from '../../supabase/gemini'
import { useAuth } from '../../contexts/AuthContext'
import { useLang } from '../../contexts/LanguageContext'
import toast from 'react-hot-toast'
import { Upload, FileText, X, Loader2, User, AlertCircle, Sparkles } from 'lucide-react'

export default function UploadReport() {
  const { user } = useAuth()
  const { t }    = useLang()
  const [files, setFiles]         = useState([])
  const [members, setMembers]     = useState([])
  const [selected, setSelected]   = useState('')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress]   = useState(0)
  const [stage, setStage]         = useState('')
  const geminiOk = isGeminiConfigured()

  useEffect(() => {
    if (!user) return
    supabase.from('family_members').select('id,name').eq('user_id', user.id).then(({ data }) => {
      setMembers(data || [])
      if (data?.length) setSelected(data[0].id)
    })
  }, [user])

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length) { toast.error('Only PDF/image files accepted (max 10MB)'); return }
    setFiles(prev => [...prev, ...accepted.map(f =>
      Object.assign(f, { preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null })
    )].slice(0, 5))
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf':['.pdf'], 'image/jpeg':['.jpg','.jpeg'], 'image/png':['.png'], 'image/webp':['.webp'] },
    maxSize: 10 * 1024 * 1024,
    multiple: true,
  })

  const remove = i => setFiles(prev => prev.filter((_, j) => j !== i))

  const uploadAll = async () => {
    if (!files.length) { toast.error('Please select at least one file'); return }
    setUploading(true)

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      setProgress(10)
      setStage(`Uploading ${file.name}… (${i+1}/${files.length})`)

      try {
        // 1. Upload to Supabase Storage
        const path = `${user.id}/${Date.now()}_${file.name}`
        const { error: upErr } = await supabase.storage
          .from('medical-reports').upload(path, file, { cacheControl:'3600' })
        if (upErr) throw new Error(`Storage error: ${upErr.message}`)
        setProgress(35)

        // 2. Get public URL
        const { data: { publicUrl } } = supabase.storage.from('medical-reports').getPublicUrl(path)

        // 3. Save report metadata
        setStage('Saving report…')
        const member = members.find(m => m.id === selected)
        const { data: reportRow, error: dbErr } = await supabase.from('reports').insert({
          user_id: user.id, member_id: selected || null, member_name: member?.name || null,
          file_name: file.name, file_type: file.type, file_url: publicUrl, file_path: path,
          analysis_status: 'processing', has_abnormal: false,
        }).select().single()
        if (dbErr) throw new Error(`DB error: ${dbErr.message}`)
        setProgress(50)

        // 4. Run Gemini AI analysis
        if (geminiOk) {
          setStage('🤖 Gemini AI analyzing your report…')
          try {
            const analysis = await analyzeReport(file, member?.name)
            setProgress(85)

            const hasAbnormal = analysis.parameters.some(p => p.status !== 'normal')

            // Save analysis to DB
            await supabase.from('analyses').insert({
              report_id:       reportRow.id,
              user_id:         user.id,
              parameters:      analysis.parameters,
              summary:         analysis.summary,
              key_findings:    analysis.keyFindings,
              lifestyle_advice: analysis.lifestyleAdvice,
              home_remedies:   analysis.homeRemedies,
              disclaimer:      analysis.disclaimer,
            })

            // Update report status
            await supabase.from('reports').update({
              analysis_status: 'complete',
              has_abnormal: hasAbnormal,
            }).eq('id', reportRow.id)

            setProgress(100)
            toast.success(`✅ ${file.name} analyzed by Gemini AI!`)
          } catch (aiErr) {
            console.error('AI analysis failed:', aiErr)
            await supabase.from('reports').update({ analysis_status: 'failed' }).eq('id', reportRow.id)
            toast.success(`📁 ${file.name} uploaded! AI analysis failed: ${aiErr.message}`)
          }
        } else {
          setProgress(100)
          toast.success(`📁 ${file.name} uploaded! Add Gemini API key for AI analysis.`)
        }
      } catch (err) {
        console.error(err)
        toast.error(`Failed: ${err.message}`)
      }
    }

    setFiles([]); setProgress(0); setStage(''); setUploading(false)
  }

  const fmtSize = b => b < 1024*1024 ? `${(b/1024).toFixed(1)} KB` : `${(b/(1024*1024)).toFixed(1)} MB`

  return (
    <div className="space-y-6 animate-in max-w-2xl mx-auto">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white">{t('uploadReport')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Upload medical reports for AI-powered analysis</p>
      </div>

      {/* Gemini status */}
      {geminiOk ? (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300 w-fit">
          <Sparkles size={13} /><span><strong>Gemini AI</strong> connected — reports will be analyzed automatically</span>
        </div>
      ) : (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <AlertCircle size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-amber-700 dark:text-amber-300">
            <p className="font-bold mb-1">⚙️ Add Gemini API key for AI analysis (free)</p>
            <ol className="list-decimal ml-4 space-y-1">
              <li>Go to <strong>aistudio.google.com/app/apikey</strong></li>
              <li>Click <strong>"Create API key"</strong> (100% free)</li>
              <li>Paste it in <code className="bg-amber-100 dark:bg-amber-800 px-1 rounded">src/supabase/gemini.js</code> line 9</li>
              <li>Restart dev server (<code>npm run dev</code>)</li>
            </ol>
          </div>
        </div>
      )}

      {/* Member selector */}
      {members.length > 0 && (
        <div className="card animate-in stagger-1">
          <label className="label flex items-center gap-2"><User size={13}/>{t('selectMember')}</label>
          <div className="flex gap-2 flex-wrap mt-2">
            {members.map(m => (
              <button key={m.id} onClick={() => setSelected(m.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                  selected === m.id
                    ? 'bg-brand-500 text-white border-brand-500 shadow-md'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-300'
                }`}>{m.name}</button>
            ))}
          </div>
        </div>
      )}

      {/* Drop zone */}
      <div {...getRootProps()} className={`card border-2 border-dashed cursor-pointer transition-all duration-200 ${
        isDragActive
          ? 'border-brand-400 bg-brand-50/50 dark:bg-brand-900/20 scale-[1.01]'
          : 'border-slate-200 dark:border-slate-700 hover:border-brand-300 dark:hover:border-brand-700'
      }`}>
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${
            isDragActive ? 'bg-brand-100 scale-110' : 'bg-slate-100 dark:bg-slate-800'
          }`}>
            <Upload size={28} className={isDragActive ? 'text-brand-500' : 'text-slate-400'} />
          </div>
          {isDragActive ? <p className="text-brand-600 font-semibold">Drop files here!</p> : (
            <>
              <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">{t('uploadFile')}</p>
                <p className="text-sm text-slate-400 mt-1">or click to browse</p>
              </div>
              <div className="flex gap-2 flex-wrap justify-center">
                {['.pdf','.jpg','.png','.webp'].map(e => (
                  <span key={e} className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 font-mono">{e}</span>
                ))}
              </div>
              <p className="text-xs text-slate-400">Max 10 MB per file · Up to 5 files</p>
            </>
          )}
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2 animate-in">
          {files.map((file, i) => (
            <div key={i} className="card flex items-center gap-3 py-3 group">
              {file.preview
                ? <img src={file.preview} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0"/>
                : <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center flex-shrink-0">
                    <FileText size={18} className="text-red-400"/>
                  </div>
              }
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate text-slate-700 dark:text-slate-200">{file.name}</p>
                <p className="text-xs text-slate-400">{fmtSize(file.size)}</p>
              </div>
              {uploading
                ? <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full transition-all" style={{width:`${progress}%`}}/>
                  </div>
                : <button onClick={() => remove(i)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500">
                    <X size={15}/>
                  </button>
              }
            </div>
          ))}
        </div>
      )}

      {/* Progress */}
      {uploading && (
        <div className="card bg-brand-50 dark:bg-brand-900/20 border-brand-200 dark:border-brand-800">
          <div className="flex items-center gap-3">
            <Loader2 size={18} className="text-brand-500 animate-spin flex-shrink-0"/>
            <div className="flex-1">
              <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">{stage}</p>
              <div className="mt-2 h-1.5 bg-brand-200 dark:bg-brand-800 rounded-full overflow-hidden">
                <div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{width:`${progress}%`}}/>
              </div>
            </div>
            <span className="text-sm font-mono font-bold text-brand-600">{progress}%</span>
          </div>
        </div>
      )}

      <button onClick={uploadAll} disabled={uploading || !files.length}
        className="btn-primary w-full justify-center py-3 text-base">
        {uploading
          ? <><Loader2 size={16} className="animate-spin"/>
              {geminiOk ? 'Uploading & Analyzing with Gemini AI…' : 'Uploading…'}</>
          : <><Upload size={17}/>
              {geminiOk ? '🤖 Upload & Analyze with Gemini AI' : 'Upload Reports'}
              {files.length > 0 ? ` (${files.length})` : ''}</>
        }
      </button>

      <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-500">
        <AlertCircle size={14} className="mt-0.5 flex-shrink-0"/>
        <p>{t('disclaimer')}</p>
      </div>
    </div>
  )
}
