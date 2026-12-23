import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

export type RsvpStatus = 'interested' | 'going' | 'confirmed'
export type PollType = 'destination' | 'date' | 'custom'
export type PollStatus = 'open' | 'closed' | 'decided'

export interface RsvpEntry {
  profile_id: string
  display_name: string
  rsvp: RsvpStatus
}

export interface PollOption {
  id: string
  poll_id: string
  label: string
  value: string | null
  proposed_by: string | null
  is_shortlisted: boolean
  is_winner: boolean
  sort_order: number
  vote_count: number
  my_vote: boolean
}

export interface Poll {
  id: string
  trip_id: string
  question: string
  type: PollType
  status: PollStatus
  multi_vote: boolean
  created_by: string
  created_at: string
  options: PollOption[]
}

export function useDecide() {
  const polls = ref<Poll[]>([])
  const rsvpList = ref<RsvpEntry[]>([])
  const myRsvp = ref<RsvpStatus | null>(null)
  const loading = ref(false)

  async function loadRsvp(tripId: string) {
    const authStore = useAuthStore()
    const { data } = await supabase
      .from('trip_members')
      .select('profile_id, rsvp, profiles(display_name)')
      .eq('trip_id', tripId)
      .eq('is_active', true)

    rsvpList.value = (data ?? []).map(row => {
      // Supabase nested select — type refined at runtime
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = row.profiles as any
      return {
        profile_id: row.profile_id,
        display_name: p?.display_name ?? '?',
        rsvp: (row.rsvp ?? 'interested') as RsvpStatus
      }
    })

    const mine = rsvpList.value.find(r => r.profile_id === authStore.user?.id)
    myRsvp.value = mine?.rsvp ?? null
  }

  async function setRsvp(tripId: string, rsvp: RsvpStatus): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const { error } = await supabase
      .from('trip_members')
      .update({ rsvp })
      .eq('trip_id', tripId)
      .eq('profile_id', authStore.user.id)

    if (!error) {
      myRsvp.value = rsvp
      const entry = rsvpList.value.find(
        r => r.profile_id === authStore.user!.id
      )
      if (entry) entry.rsvp = rsvp
    }
    return !error
  }

  async function listPolls(tripId: string) {
    loading.value = true
    const authStore = useAuthStore()
    const myId = authStore.user?.id ?? ''

    const { data: rawPolls } = await supabase
      .from('polls')
      .select(`
        id, trip_id, question, type, status, multi_vote, created_by, created_at,
        poll_options(id, poll_id, label, value, proposed_by, is_shortlisted, is_winner, sort_order,
          poll_votes(profile_id)
        )
      `)
      .eq('trip_id', tripId)
      .order('created_at', { ascending: true })

    loading.value = false

    polls.value = (rawPolls ?? []).map(p => {
      // Supabase nested select returns untyped object — no static type for joined tables
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const options: PollOption[] = ((p.poll_options as any[]) ?? []).map(
        (opt: any) => ({
          id: opt.id,
          poll_id: opt.poll_id,
          label: opt.label,
          value: opt.value ?? null,
          proposed_by: opt.proposed_by ?? null,
          is_shortlisted: opt.is_shortlisted,
          is_winner: opt.is_winner,
          sort_order: opt.sort_order,
          vote_count: (opt.poll_votes ?? []).length,
          my_vote: (opt.poll_votes ?? []).some(
            (v: any) => v.profile_id === myId
          )
        })
      )
      options.sort((a, b) => a.sort_order - b.sort_order)

      return {
        id: p.id,
        trip_id: p.trip_id,
        question: p.question,
        type: p.type as PollType,
        status: p.status as PollStatus,
        multi_vote: p.multi_vote,
        created_by: p.created_by,
        created_at: p.created_at,
        options
      }
    })
  }

  async function createPoll(
    tripId: string,
    question: string,
    type: PollType,
    optionLabels: string[],
    multiVote = false
  ): Promise<Poll | null> {
    const authStore = useAuthStore()
    if (!authStore.user) return null

    const { data: poll, error: pollErr } = await supabase
      .from('polls')
      .insert({
        trip_id: tripId,
        question,
        type,
        multi_vote: multiVote,
        created_by: authStore.user.id
      })
      .select()
      .single()

    if (pollErr || !poll) return null

    if (optionLabels.length > 0) {
      await supabase.from('poll_options').insert(
        optionLabels.map((label, i) => ({
          poll_id: poll.id,
          label,
          sort_order: i,
          proposed_by: authStore.user!.id
        }))
      )
    }

    await listPolls(tripId)
    return polls.value.find(p => p.id === poll.id) ?? null
  }

  async function addPollOption(
    pollId: string,
    label: string,
    value?: string
  ): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const poll = polls.value.find(p => p.id === pollId)
    const nextSort = poll?.options.length ?? 0

    const { error } = await supabase.from('poll_options').insert({
      poll_id: pollId,
      label,
      value: value ?? null,
      proposed_by: authStore.user.id,
      sort_order: nextSort
    })

    if (!error && poll) {
      poll.options.push({
        id: crypto.randomUUID(), // placeholder; listPolls will sync real id
        poll_id: pollId,
        label,
        value: value ?? null,
        proposed_by: authStore.user.id,
        is_shortlisted: false,
        is_winner: false,
        sort_order: nextSort,
        vote_count: 0,
        my_vote: false
      })
    }
    return !error
  }

  async function vote(pollId: string, optionId: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const { error } = await supabase
      .from('poll_votes')
      .insert({
        poll_id: pollId,
        option_id: optionId,
        profile_id: authStore.user.id
      })

    if (!error) {
      const poll = polls.value.find(p => p.id === pollId)
      if (poll) {
        // For single-vote polls, clear previous vote first
        if (!poll.multi_vote) {
          poll.options.forEach(o => {
            if (o.my_vote) {
              o.my_vote = false
              o.vote_count--
            }
          })
        }
        const opt = poll.options.find(o => o.id === optionId)
        if (opt) {
          opt.my_vote = true
          opt.vote_count++
        }
      }
    }
    return !error
  }

  async function unvote(pollId: string, optionId: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const { error } = await supabase
      .from('poll_votes')
      .delete()
      .eq('poll_id', pollId)
      .eq('option_id', optionId)
      .eq('profile_id', authStore.user.id)

    if (!error) {
      const opt = polls.value
        .find(p => p.id === pollId)
        ?.options.find(o => o.id === optionId)
      if (opt) {
        opt.my_vote = false
        opt.vote_count = Math.max(0, opt.vote_count - 1)
      }
    }
    return !error
  }

  async function toggleShortlist(
    pollId: string,
    optionId: string,
    current: boolean
  ): Promise<boolean> {
    const { error } = await supabase
      .from('poll_options')
      .update({ is_shortlisted: !current })
      .eq('id', optionId)

    if (!error) {
      const opt = polls.value
        .find(p => p.id === pollId)
        ?.options.find(o => o.id === optionId)
      if (opt) opt.is_shortlisted = !current
    }
    return !error
  }

  async function decidePoll(
    pollId: string,
    optionId: string
  ): Promise<boolean> {
    const now = new Date().toISOString()

    // Clear any previous winner for this poll
    await supabase
      .from('poll_options')
      .update({ is_winner: false })
      .eq('poll_id', pollId)

    const { error: optErr } = await supabase
      .from('poll_options')
      .update({ is_winner: true })
      .eq('id', optionId)

    const { error: pollErr } = await supabase
      .from('polls')
      .update({ status: 'decided', decided_at: now })
      .eq('id', pollId)

    if (!optErr && !pollErr) {
      const poll = polls.value.find(p => p.id === pollId)
      if (poll) {
        poll.status = 'decided'
        poll.options.forEach(o => {
          o.is_winner = o.id === optionId
        })
      }
    }
    return !optErr && !pollErr
  }

  async function closePoll(pollId: string): Promise<boolean> {
    const { error } = await supabase
      .from('polls')
      .update({ status: 'closed' })
      .eq('id', pollId)

    if (!error) {
      const poll = polls.value.find(p => p.id === pollId)
      if (poll) poll.status = 'closed'
    }
    return !error
  }

  return {
    polls,
    rsvpList,
    myRsvp,
    loading,
    loadRsvp,
    setRsvp,
    listPolls,
    createPoll,
    addPollOption,
    vote,
    unvote,
    toggleShortlist,
    decidePoll,
    closePoll
  }
}
