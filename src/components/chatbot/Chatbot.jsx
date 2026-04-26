// src/components/chatbot/Chatbot.jsx — Real Gemini AI chatbot
import { useEffect, useRef, useState } from 'react'
import { chatWithGemini, isGeminiConfigured } from '../../supabase/gemini'
import { useLang } from '../../contexts/LanguageContext'
import { Send, Bot, User, AlertTriangle, Loader2, RotateCcw, Sparkles, AlertCircle } from 'lucide-react'

const DISCLAIMER = '⚠️ General health information only. Always consult a qualified doctor for medical advice.'

const SUGGESTIONS = [
  'What foods help lower blood pressure?',
  'How to control blood sugar naturally?',
  'Symptoms of high cholesterol?',
  'How much water should I drink daily?',
  'Best exercises for heart health?',
  'How to improve sleep quality?',
  'What is a healthy diet for Indians?',
  'Home remedies for acidity?',
]

const WELCOME = `Hello! 👋 I'm your **Smart Health Assistant** powered by **Gemini AI**.

I can help you with:
• Health & wellness questions
• Understanding your medical reports
• Diet and nutrition advice
• Indian home remedies (Gharelu Upchar)
• Lifestyle tips

Ask me anything about your health! 🌿`

export default function Chatbot() {
  const { t } = useLang()
  const geminiOk = isGeminiConfigured()

  const [messages, setMessages] = useState([{
    role: 'assistant', content: WELCOME, time: new Date()
  }])
  const [input, setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')

    const userMsg = { role: 'user', content: msg, time: new Date() }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      let reply
      if (geminiOk) {
        // Use real Gemini AI
        const history = messages.slice(1).slice(-8) // last 8 messages for context
        reply = await chatWithGemini(msg, history)
      } else {
        // Fallback when no API key
        await new Promise(r => setTimeout(r, 500))
        reply = `I need a Gemini API key to give you personalized AI responses!\n\n**To enable AI:**\n1. Go to **aistudio.google.com/app/apikey**\n2. Create a free API key\n3. Add it to \`src/supabase/gemini.js\`\n\n${DISCLAIMER}`
      }
      setMessages(prev => [...prev, { role: 'assistant', content: reply, time: new Date() }])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Sorry, I couldn't get a response. Error: ${err.message}\n\nPlease check your Gemini API key in \`src/supabase/gemini.js\``,
        time: new Date(),
        isError: true,
      }])
    }
    setLoading(false)
    inputRef.current?.focus()
  }

  const fmt = (content) => content
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>')

  const timeStr = d => d instanceof Date
    ? d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''

  return (
    <div className="flex flex-col animate-in" style={{ height: 'calc(100vh - 10rem)', maxHeight: '800px' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Sparkles size={20} className="text-brand-500"/>{t('chatbot')}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 flex items-center gap-2">
            {geminiOk
              ? <><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"/><span className="text-emerald-600 dark:text-emerald-400 font-medium">Gemini AI Active</span></>
              : <><span className="w-2 h-2 rounded-full bg-amber-400 inline-block"/><span className="text-amber-600 dark:text-amber-400">Add API key to enable AI</span></>
            }
          </p>
        </div>
        <button onClick={() => { setMessages([{ role:'assistant', content:WELCOME, time:new Date() }]); setInput('') }}
          className="btn-ghost text-xs gap-1.5 px-3 py-2">
          <RotateCcw size={13}/>New Chat
        </button>
      </div>

      {/* API Key warning */}
      {!geminiOk && (
        <div className="flex-shrink-0 flex items-start gap-3 p-3 mb-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <AlertCircle size={14} className="text-amber-500 mt-0.5 flex-shrink-0"/>
          <p className="text-xs text-amber-700 dark:text-amber-300">
            <strong>Gemini API key not set.</strong> Get a free key at <strong>aistudio.google.com/app/apikey</strong> and add it to <code className="bg-amber-100 dark:bg-amber-800 px-1 rounded">src/supabase/gemini.js</code>
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-2 pr-1">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 animate-in ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
              msg.role === 'assistant'
                ? 'bg-gradient-to-br from-brand-400 to-brand-600 shadow-md shadow-brand-500/25'
                : 'bg-gradient-to-br from-violet-400 to-violet-600 shadow-md'
            }`}>
              {msg.role === 'assistant' ? <Bot size={15} className="text-white"/> : <User size={15} className="text-white"/>}
            </div>
            <div className={`max-w-[78%] flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-brand-500 text-white rounded-br-sm'
                  : msg.isError
                    ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-bl-sm'
                    : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-sm shadow-sm'
              }`}>
                {msg.role === 'assistant'
                  ? <div dangerouslySetInnerHTML={{ __html: fmt(msg.content) }}/>
                  : msg.content
                }
              </div>
              <span className="text-[10px] text-slate-400 px-1">{timeStr(msg.time)}</span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 animate-in">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
              <Bot size={15} className="text-white"/>
            </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {[0,1,2].map(i => (
                    <span key={i} className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>
                  ))}
                </div>
                <span className="text-xs text-slate-400 ml-1">Gemini is thinking…</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="flex-shrink-0 mb-3">
          <p className="text-xs text-slate-400 mb-2 font-medium">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s, i) => (
              <button key={i} onClick={() => send(s)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300 hover:border-brand-300 hover:text-brand-600 transition-all">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="flex-shrink-0 flex items-start gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 mb-3">
        <AlertTriangle size={13} className="text-amber-500 mt-0.5 flex-shrink-0"/>
        <p className="text-xs text-amber-700 dark:text-amber-300">{DISCLAIMER}</p>
      </div>

      {/* Input */}
      <div className="flex-shrink-0 flex gap-2">
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
          placeholder={geminiOk ? t('askHealth') : 'Add Gemini API key to enable AI chat…'}
          rows={1}
          className="input-field resize-none py-3 min-h-[48px] max-h-[120px]"
          onInput={e => { e.target.style.height='auto'; e.target.style.height=Math.min(e.target.scrollHeight,120)+'px' }}
        />
        <button onClick={() => send()} disabled={loading || !input.trim()}
          className="btn-primary px-4 py-3 rounded-xl self-end flex-shrink-0">
          {loading ? <Loader2 size={17} className="animate-spin"/> : <Send size={17}/>}
        </button>
      </div>
    </div>
  )
}
