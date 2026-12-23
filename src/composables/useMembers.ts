import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

export interface Member {
  profile_id: string
  display_name: string
  avatar_url: string | null
  role: string
}

export interface JoinRequest {
  id: string
  trip_id: string
  profile_id: string | null
  display_name: string | null
  status: 'pending' | 'approved' | 'rejected'
  requested_at: string
}

export function useMembers() {
  const members = ref<Member[]>([])
  const loading = ref(false)
  const joinRequests = ref<JoinRequest[]>([])

  async function listMembers(tripId: string) {
    loading.value = true
    const { data } = await supabase
      .from('trip_members')
      .select('profile_id, role, profiles(display_name, avatar_url)')
      .eq('trip_id', tripId)
      .eq('is_active', true)
    loading.value = false

    members.value = (data ?? []).map((row) => {
      // Supabase nested select — type is refined at runtime, not statically inferred
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = row.profiles as any
      return {
        profile_id: row.profile_id,
        display_name: p?.display_name ?? '?',
        avatar_url: p?.avatar_url ?? null,
        role: row.role,
      }
    })
  }

  // Soft-remove: sets is_active=false and records left_at.
  // Blocked by RLS if the caller is not owner/co-organizer (or the member themselves).
  async function removeMember(tripId: string, profileId: string): Promise<boolean> {
    const { error } = await supabase
      .from('trip_members')
      .update({ is_active: false, left_at: new Date().toISOString() })
      .eq('trip_id', tripId)
      .eq('profile_id', profileId)
    if (!error) {
      members.value = members.value.filter((m) => m.profile_id !== profileId)
    }
    return !error
  }

  async function setRole(
    tripId: string,
    profileId: string,
    role: 'owner' | 'co-organizer' | 'member' | 'guest',
  ): Promise<boolean> {
    const { error } = await supabase
      .from('trip_members')
      .update({ role })
      .eq('trip_id', tripId)
      .eq('profile_id', profileId)
    if (!error) {
      const m = members.value.find((m) => m.profile_id === profileId)
      if (m) m.role = role
    }
    return !error
  }

  async function listJoinRequests(tripId: string) {
    const { data } = await supabase
      .from('join_requests')
      .select('id, trip_id, profile_id, display_name, status, requested_at')
      .eq('trip_id', tripId)
      .eq('status', 'pending')
      .order('requested_at', { ascending: true })
    joinRequests.value = (data ?? []) as JoinRequest[]
  }

  // Approve or reject a pending join request.
  // On approval, inserts a trip_members row for the requester.
  async function resolveJoinRequest(
    id: string,
    status: 'approved' | 'rejected',
    resolvedBy: string,
  ): Promise<boolean> {
    const req = joinRequests.value.find((r) => r.id === id)

    const { error } = await supabase
      .from('join_requests')
      .update({
        status,
        resolved_at: new Date().toISOString(),
        resolved_by: resolvedBy,
      })
      .eq('id', id)

    if (error) return false

    if (status === 'approved' && req?.profile_id) {
      await supabase.from('trip_members').insert({
        trip_id: req.trip_id,
        profile_id: req.profile_id,
        role: 'member',
      })
    }

    joinRequests.value = joinRequests.value.filter((r) => r.id !== id)
    return true
  }

  return {
    members,
    loading,
    joinRequests,
    listMembers,
    removeMember,
    setRole,
    listJoinRequests,
    resolveJoinRequest,
  }
}
