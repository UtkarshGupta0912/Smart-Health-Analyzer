// src/supabase/client.js
// Keys come from environment variables in production (Render)
// or from these constants in local development

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL  || 'YOUR_SUPABASE_URL'
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON || 'YOUR_SUPABASE_ANON_KEY'

if (SUPABASE_URL.includes('YOUR_') || SUPABASE_ANON.includes('YOUR_')) {
  console.error('🚨 Supabase not configured! Add your keys to src/supabase/client.js or set VITE_SUPABASE_URL environment variable.')
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON)
export default supabase
