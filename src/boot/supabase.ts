import { defineBoot } from '#q-app/wrappers'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default defineBoot(() => {
  // Supabase client is a singleton; nothing to inject into Vue globally.
  // Import { supabase } directly in stores and composables.
})
