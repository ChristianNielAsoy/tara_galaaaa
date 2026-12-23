import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

// ── Types ──────────────────────────────────────────────────────────────────

export interface BarkadaMemberPreview {
  profile_id: string
  display_name: string
  avatar_url: string | null
  joined_at: string
}

export interface Barkada {
  id: string
  name: string
  created_by: string
  created_at: string
  member_count: number
  members: BarkadaMemberPreview[]
}

export interface BarkadaTrip {
  id: string
  name: string
  destination: string | null
  status: string
  stage: string
  created_at: string
}

// ── Composable ─────────────────────────────────────────────────────────────

export function useBarkadas() {
  const barkadas = ref<Barkada[]>([])
  const pastTrips = ref<BarkadaTrip[]>([])
  const loading = ref(false)
  const error = ref('')

  async function listBarkadas() {
    const authStore = useAuthStore()
    if (!authStore.user) return

    loading.value = true
    error.value = ''

    // Select via barkada_members so RLS matches barkada visibility (same pattern as listTrips).
    const { data, error: sbError } = await supabase
      .from('barkada_members')
      .select(`
        barkada:barkadas(
          id, name, created_by, created_at,
          barkada_members(
            profile_id, joined_at,
            profiles(display_name, avatar_url)
          )
        )
      `)
      .eq('profile_id', authStore.user.id)

    loading.value = false
    if (sbError) {
      error.value = sbError.message
      return
    }

    barkadas.value = (data ?? [])
      .map(row => {
        // Supabase nested select — joined `barkada` object has no static type.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const b = row.barkada as any
        if (!b) return null
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const members: BarkadaMemberPreview[] = (
          (b.barkada_members as any[]) ?? []
        ).map((m: any) => ({
          profile_id: m.profile_id,
          display_name: m.profiles?.display_name ?? '?',
          avatar_url: m.profiles?.avatar_url ?? null,
          joined_at: m.joined_at
        }))
        return {
          id: b.id,
          name: b.name,
          created_by: b.created_by,
          created_at: b.created_at,
          member_count: members.length,
          members
        } as Barkada
      })
      .filter((b): b is Barkada => b !== null)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
  }

  async function createBarkada(
    name: string,
    memberIds: string[] = []
  ): Promise<Barkada | null> {
    const authStore = useAuthStore()
    if (!authStore.user) {
      error.value = 'Not signed in.'
      return null
    }

    const trimmed = name.trim()
    if (!trimmed) {
      error.value = 'Name required.'
      return null
    }

    const { data: barkada, error: sbError } = await supabase
      .from('barkadas')
      .insert({ name: trimmed, created_by: authStore.user.id })
      .select()
      .single()

    if (sbError || !barkada) {
      error.value = sbError?.message ?? 'Could not create barkada.'
      return null
    }

    // Add the creator + any seeded members.
    const memberRows = Array.from(
      new Set([authStore.user.id, ...memberIds])
    ).map(pid => ({
      barkada_id: barkada.id,
      profile_id: pid
    }))

    const { error: memberErr } = await supabase
      .from('barkada_members')
      .insert(memberRows)

    if (memberErr) {
      // Keep the barkada row; creator can retry adding members later.
      error.value = `Barkada created, but could not add members: ${memberErr.message}`
    }

    await listBarkadas()
    return barkadas.value.find(b => b.id === barkada.id) ?? null
  }

  async function addMember(
    barkadaId: string,
    profileId: string
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('barkada_members')
      .insert({ barkada_id: barkadaId, profile_id: profileId })

    if (!sbError) {
      // Fetch the profile for local state update.
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('id', profileId)
        .single()

      const barkada = barkadas.value.find(b => b.id === barkadaId)
      if (barkada && profile) {
        barkada.members.push({
          profile_id: profileId,
          display_name: profile.display_name,
          avatar_url: profile.avatar_url,
          joined_at: new Date().toISOString()
        })
        barkada.member_count = barkada.members.length
      }
    }
    return !sbError
  }

  // Note on RLS: `barkada_members_delete` only allows `profile_id = auth.uid()`,
  // so this function will succeed only when a user is removing themself. To let
  // the creator kick others, a future migration would need a wider policy or
  // an RPC with `SECURITY DEFINER`.
  async function removeMember(
    barkadaId: string,
    profileId: string
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('barkada_members')
      .delete()
      .eq('barkada_id', barkadaId)
      .eq('profile_id', profileId)

    if (!sbError) {
      const barkada = barkadas.value.find(b => b.id === barkadaId)
      if (barkada) {
        barkada.members = barkada.members.filter(
          m => m.profile_id !== profileId
        )
        barkada.member_count = barkada.members.length
      }
    }
    return !sbError
  }

  // Trips tagged with this barkada_id, excluding drafts. Newest first.
  async function listPastTrips(barkadaId: string) {
    const { data, error: sbError } = await supabase
      .from('trips')
      .select('id, name, destination, status, stage, created_at')
      .eq('barkada_id', barkadaId)
      .neq('status', 'deleted')
      .order('created_at', { ascending: false })

    if (sbError) {
      error.value = sbError.message
      return
    }
    pastTrips.value = (data ?? []) as BarkadaTrip[]
  }

  return {
    barkadas,
    pastTrips,
    loading,
    error,
    listBarkadas,
    createBarkada,
    addMember,
    removeMember,
    listPastTrips
  }
}
