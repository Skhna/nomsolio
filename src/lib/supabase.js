import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Supabase тохируулаагүй бол демо горим: өгөгдөл браузерын localStorage-д хадгалагдана.
export const isDemoMode = !url || !key
export const supabase = isDemoMode ? null : createClient(url, key)
