// src/supabase/gemini.js
// AI: Groq (FREE) — console.groq.com → API Keys → Create
// For local dev: paste key below
// For Render deploy: set VITE_GROQ_API_KEY environment variable

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || 'YOUR_GROQ_API_KEY'

const GROQ_URL     = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL_TEXT   = 'llama-3.3-70b-versatile'
const MODEL_VISION = 'meta-llama/llama-4-scout-17b-16e-instruct'

export const isGeminiConfigured = () =>
  GROQ_API_KEY !== 'YOUR_GROQ_API_KEY' && GROQ_API_KEY.length > 10

async function callGroq(messages, model = MODEL_TEXT) {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.1, max_tokens: 2048 }),
  })
  if (!res.ok) {
    const e = await res.json().catch(() => ({}))
    throw new Error(e?.error?.message || `Groq error ${res.status}`)
  }
  const data = await res.json()
  return data.choices?.[0]?.message?.content || ''
}

async function pdfToImageBase64(file) {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader()
    fileReader.onload = async (e) => {
      try {
        if (!window.pdfjsLib) {
          await new Promise((res, rej) => {
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
            script.onload = res; script.onerror = rej
            document.head.appendChild(script)
          })
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
        }
        const typedArray = new Uint8Array(e.target.result)
        const pdf = await window.pdfjsLib.getDocument({ data: typedArray }).promise
        const numPages = Math.min(pdf.numPages, 3)
        const images = []
        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i)
          const viewport = page.getViewport({ scale: 2.0 })
          const canvas = document.createElement('canvas')
          canvas.width = viewport.width; canvas.height = viewport.height
          await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
          images.push(canvas.toDataURL('image/jpeg', 0.9))
        }
        resolve(images)
      } catch (err) { reject(err) }
    }
    fileReader.onerror = reject
    fileReader.readAsArrayBuffer(file)
  })
}

async function extractTextFromPDF(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        if (!window.pdfjsLib) {
          await new Promise((res, rej) => {
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
            script.onload = res; script.onerror = rej
            document.head.appendChild(script)
          })
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
        }
        const typedArray = new Uint8Array(e.target.result)
        const pdf = await window.pdfjsLib.getDocument({ data: typedArray }).promise
        let text = ''
        for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
          const page = await pdf.getPage(i)
          const content = await page.getTextContent()
          text += content.items.map(item => item.str).join(' ') + '\n'
        }
        resolve(text.trim().slice(0, 8000))
      } catch { resolve('') }
    }
    reader.onerror = () => resolve('')
    reader.readAsArrayBuffer(file)
  })
}

function imageToBase64DataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload  = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function parseJSON(raw) {
  const cleaned = raw.replace(/```json/gi,'').replace(/```/g,'').trim()
  const start = cleaned.indexOf('{')
  const end   = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1) throw new Error('No JSON')
  return JSON.parse(cleaned.slice(start, end + 1))
}

function buildPrompt(contentDesc, memberName, fileName) {
  const ctx = memberName ? `Patient: ${memberName}. ` : ''
  return `You are a senior pathologist. ${ctx}Analyze this medical report and extract all lab test results.

${contentDesc}

Return ONLY this JSON (no markdown):
{
  "parameters": [
    {
      "name": "lab test name (e.g. Haemoglobin, WBC, Platelet, Blood Glucose, Creatinine, SGPT, TSH, Cholesterol)",
      "value": "exact numeric value",
      "unit": "unit (g/dL, mg/dL, IU/L, etc.)",
      "normalRange": "reference range (e.g. 13.0-17.0)",
      "status": "normal or high or low",
      "description": "one sentence: what this test measures and what this value means"
    }
  ],
  "summary": "2-3 specific sentences about this patient's health from these exact results. Name any abnormal values.",
  "keyFindings": ["Most important finding", "Second finding", "Third finding"],
  "lifestyleAdvice": [
    "Specific diet advice for the abnormal values found",
    "Exercise tip relevant to these results",
    "Sleep/stress tip",
    "Hydration/lifestyle change",
    "Follow-up recommendation"
  ],
  "homeRemedies": [
    "Ayurvedic remedy for the abnormal values (with Hindi name e.g. हल्दी/Haldi)",
    "Remedy 2 with Hindi name",
    "Remedy 3 with Hindi name",
    "Remedy 4",
    "Remedy 5"
  ],
  "disclaimer": "This AI analysis is for informational purposes only. Consult a qualified doctor."
}

RULES:
- Extract ONLY lab test results with numeric values
- SKIP: Age, Sex, Name, Date, Weight, Height, Doctor name, Hospital name
- Use EXACT values from report
- status: high if above range, low if below range, normal if within range
- Advice and remedies MUST be specific to the actual test results found`
}

export async function analyzeReport(file, memberName) {
  let raw = ''

  if (file.type.startsWith('image/')) {
    const dataUrl = await imageToBase64DataUrl(file)
    try {
      raw = await callGroq([{
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: dataUrl } },
          { type: 'text', text: buildPrompt('Read ALL lab values from this medical report image.', memberName, file.name) },
        ],
      }], MODEL_VISION)
    } catch {
      raw = await callGroq([
        { role: 'system', content: 'Medical analyzer. JSON only.' },
        { role: 'user', content: buildPrompt(`Image: ${file.name}`, memberName, file.name) },
      ])
    }
  } else {
    const text = await extractTextFromPDF(file)
    const hasMedical = /\b(mg|dl|g\/dl|units|cells|count|serum|blood|urine|result|normal|range)\b/i.test(text)

    if (text.replace(/\s/g,'').length > 200 && hasMedical) {
      raw = await callGroq([
        { role: 'system', content: 'Senior pathologist. Extract ONLY lab test parameters. JSON only, no markdown.' },
        { role: 'user', content: buildPrompt(`Report text:\n---\n${text}\n---`, memberName, file.name) },
      ])
    } else {
      try {
        const images = await pdfToImageBase64(file)
        const parts = images.map(img => ({ type: 'image_url', image_url: { url: img } }))
        parts.push({ type: 'text', text: buildPrompt('Read ALL lab values from these medical report pages.', memberName, file.name) })
        raw = await callGroq([{ role: 'user', content: parts }], MODEL_VISION)
      } catch {
        throw new Error('Could not read PDF. Please upload as JPG/PNG image instead.')
      }
    }
  }

  try {
    const r = parseJSON(raw)
    const SKIP = ['age','sex','gender','name','date','dob','weight','height','address','mobile','phone','pid']
    const parameters = (r.parameters || []).filter(p => {
      const n = (p.name || '').toLowerCase().trim()
      return !SKIP.some(s => n === s || n.startsWith(s+' ') || n.startsWith(s+':'))
        && p.value && /\d/.test(String(p.value))
    })
    return {
      parameters,
      summary:         r.summary          || 'Analysis complete.',
      keyFindings:     Array.isArray(r.keyFindings)     ? r.keyFindings     : [],
      lifestyleAdvice: Array.isArray(r.lifestyleAdvice) ? r.lifestyleAdvice : [],
      homeRemedies:    Array.isArray(r.homeRemedies)    ? r.homeRemedies    : [],
      disclaimer:      r.disclaimer       || 'This AI analysis is for informational purposes only.',
    }
  } catch {
    return {
      parameters: [],
      summary: 'Could not extract values. Try uploading as JPG/PNG image for better results.',
      keyFindings: ['Try uploading report as a JPG or PNG image'],
      lifestyleAdvice: ['Please consult your doctor to review this report.'],
      homeRemedies: ['Consult your doctor for personalized advice.'],
      disclaimer: 'This AI analysis is for informational purposes only.',
    }
  }
}

export async function chatWithGemini(userMessage, history = []) {
  const system = `You are a knowledgeable, friendly health assistant for Smart Health Analyzer (Indian health app).
- Give detailed helpful answers about health, wellness, nutrition, lifestyle
- Always include Indian/Ayurvedic remedies with Hindi names (हल्दी/Haldi, मेथी/Methi, अजवाइन/Ajwain, आंवला/Amla, नीम/Neem, तुलसी/Tulsi)
- Use **bold** for key points, bullet points for lists
- NEVER prescribe medications or dosages
- NEVER diagnose conditions
- Recommend doctor for serious symptoms
- Under 350 words
- End with: "⚠️ Please consult a qualified doctor for personalized advice."`

  return await callGroq([
    { role: 'system', content: system },
    ...history.slice(-6).map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ])
}
