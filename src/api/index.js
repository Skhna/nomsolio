import { isDemoMode } from '../lib/supabase.js'
import { demoApi } from './demo.js'
import { supabaseApi } from './supabase.js'

export const api = isDemoMode ? demoApi : supabaseApi
