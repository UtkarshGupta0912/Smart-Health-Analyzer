# 🏥 Smart Health Analyzer — Clean Supabase Edition

> 100% Free · Zero Firebase · React + Vite + Supabase

---

## ✅ This version has ZERO Firebase code
No firebase imports anywhere. Clean from scratch.

---

## 🆓 Supabase Free Tier
- 500 MB database · 1 GB file storage · 50,000 users/month
- No credit card required · Projects pause after 7 days inactivity (just Resume)

---

## 🚀 Setup in 5 Steps

### Step 1 — Create Supabase Project
1. Go to **supabase.com** → Sign up (free)
2. New project → name it → pick region → Create
3. Wait ~2 minutes for setup

### Step 2 — Run SQL Setup
1. Supabase Dashboard → **SQL Editor** → New query
2. Open `supabase-setup.sql` from this folder
3. Copy everything → Paste → **Run**
4. Should show: `Setup complete!`

### Step 3 — Get Your Keys
Settings (gear icon) → API → copy:
- **Project URL** (https://xxx.supabase.co)  
- **anon public** key (eyJ...)

### Step 4 — Add Keys to App
Open `src/supabase/client.js` — replace:
```js
const SUPABASE_URL  = 'https://xxx.supabase.co'  // ← your URL
const SUPABASE_ANON = 'eyJ...'                    // ← your anon key
```

### Step 5 — Run
```bash
npm install
npm run dev
```
Open http://localhost:5173 ✅

---

## ⚡ Disable Email Confirmation (for easy testing)
Supabase Dashboard → Authentication → Providers → Email → 
toggle OFF "Confirm email" → Save

Now you can sign up and log in instantly without checking email.

---

## 📁 Project Structure
```
src/
├── supabase/client.js      ← ONLY file to edit (your keys)
├── contexts/
│   ├── AuthContext.jsx     ← Supabase auth
│   ├── ThemeContext.jsx    ← Dark mode
│   └── LanguageContext.jsx ← EN + Hindi
├── components/
│   ├── auth/               ← Login + Signup
│   ├── dashboard/          ← Home + Layout
│   ├── reports/            ← Upload + Detail
│   ├── family/             ← Family members
│   └── chatbot/            ← Health assistant
└── App.jsx
```
