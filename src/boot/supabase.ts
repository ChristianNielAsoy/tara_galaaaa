import { defineBoot } from '@quasar/app-vite'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Populated in the boot function so import.meta.env is fully resolved first.
// Live ES module binding — all importers see the updated reference after boot.
export let supabase: SupabaseClient = null!

export default defineBoot(() => {
  supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL as string,
    import.meta.env.VITE_SUPABASE_ANON_KEY as string,
    {
      auth: {
        // Pin the storage key so it stays stable regardless of how
        // supabase-js hashes the new sb_publishable_... anon key format.
        storageKey: 'gala-auth',
        persistSession: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    },
  )
})
