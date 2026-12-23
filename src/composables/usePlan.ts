import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

export interface ItineraryDay {
  id: string
  trip_id: string
  date: string
  label: string | null
  sort: number
  slots: ItinerarySlot[]
}

export interface ItinerarySlot {
  id: string
  day_id: string
  place_id: string | null
  title: string | null
  arrival_time: string | null
  departure_time: string | null
  notes: string | null
  sort: number
}

export interface TripPlace {
  id: string
  trip_id: string
  name: string
  lat: number | null
  lng: number | null
  osm_id: string | null
  hours_verified: boolean
  opens: string | null
  closes: string | null
  last_order: string | null
}

export interface TripTask {
  id: string
  trip_id: string
  title: string
  assigned_to: string | null
  is_done: boolean
  due_date: string | null
  created_by: string | null
}

export interface Ambagan {
  id: string
  trip_id: string
  label: string
  target_centavos: number
  per_person_centavos: number | null
  deadline: string | null
  created_by: string | null
}

export interface AmbagangContribution {
  id: string
  ambagan_id: string
  profile_id: string
  amount_centavos: number
  paid_at: string
  confirmed_by: string | null
  confirmed_at: string | null
  note: string | null
}

export function usePlan() {
  const days = ref<ItineraryDay[]>([])
  const places = ref<TripPlace[]>([])
  const tasks = ref<TripTask[]>([])
  const ambagan = ref<Ambagan | null>(null)
  const contributions = ref<AmbagangContribution[]>([])
  const loading = ref(false)

  // ─── ITINERARY DAYS ────────────────────────────────────────────────────────

  async function listDays(tripId: string) {
    loading.value = true
    const { data } = await supabase
      .from('itinerary_days')
      .select(`
        id, trip_id, date, label, sort,
        itinerary_slots(id, day_id, place_id, title, arrival_time, departure_time, notes, sort)
      `)
      .eq('trip_id', tripId)
      .order('date', { ascending: true })
    loading.value = false

    days.value = (data ?? []).map(d => ({
      id: d.id,
      trip_id: d.trip_id,
      date: d.date,
      label: d.label ?? null,
      sort: d.sort,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      slots: ((d.itinerary_slots as any[]) ?? []).sort(
        (a: any, b: any) => a.sort - b.sort
      )
    }))
  }

  async function addDay(
    tripId: string,
    date: string,
    label?: string
  ): Promise<ItineraryDay | null> {
    const nextSort = days.value.length
    const { data, error } = await supabase
      .from('itinerary_days')
      .insert({ trip_id: tripId, date, label: label ?? null, sort: nextSort })
      .select()
      .single()
    if (error || !data) return null

    const newDay: ItineraryDay = {
      ...data,
      label: data.label ?? null,
      slots: []
    }
    days.value.push(newDay)
    return newDay
  }

  async function updateDay(
    id: string,
    updates: Partial<Pick<ItineraryDay, 'label' | 'sort'>>
  ): Promise<boolean> {
    const { error } = await supabase
      .from('itinerary_days')
      .update(updates)
      .eq('id', id)
    if (!error) {
      const day = days.value.find(d => d.id === id)
      if (day) Object.assign(day, updates)
    }
    return !error
  }

  async function deleteDay(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('itinerary_days')
      .delete()
      .eq('id', id)
    if (!error) days.value = days.value.filter(d => d.id !== id)
    return !error
  }

  // ─── ITINERARY SLOTS ──────────────────────────────────────────────────────

  async function addSlot(
    dayId: string,
    data: Pick<
      ItinerarySlot,
      'title' | 'place_id' | 'arrival_time' | 'departure_time' | 'notes'
    >
  ): Promise<ItinerarySlot | null> {
    const authStore = useAuthStore()
    const day = days.value.find(d => d.id === dayId)
    const nextSort = day?.slots.length ?? 0

    const { data: row, error } = await supabase
      .from('itinerary_slots')
      .insert({
        day_id: dayId,
        ...data,
        sort: nextSort,
        created_by: authStore.user?.id ?? null
      })
      .select()
      .single()

    if (error || !row) return null
    const slot = row as ItinerarySlot
    if (day) day.slots.push(slot)
    return slot
  }

  async function updateSlot(
    id: string,
    updates: Partial<
      Pick<
        ItinerarySlot,
        | 'title'
        | 'place_id'
        | 'arrival_time'
        | 'departure_time'
        | 'notes'
        | 'sort'
      >
    >
  ): Promise<boolean> {
    const { error } = await supabase
      .from('itinerary_slots')
      .update(updates)
      .eq('id', id)
    if (!error) {
      for (const day of days.value) {
        const slot = day.slots.find(s => s.id === id)
        if (slot) {
          Object.assign(slot, updates)
          break
        }
      }
    }
    return !error
  }

  async function deleteSlot(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('itinerary_slots')
      .delete()
      .eq('id', id)
    if (!error) {
      for (const day of days.value) {
        const idx = day.slots.findIndex(s => s.id === id)
        if (idx !== -1) {
          day.slots.splice(idx, 1)
          break
        }
      }
    }
    return !error
  }

  // ─── PLACES ───────────────────────────────────────────────────────────────

  async function listPlaces(tripId: string) {
    const { data } = await supabase
      .from('places')
      .select(
        'id, trip_id, name, lat, lng, osm_id, hours_verified, opens, closes, last_order'
      )
      .eq('trip_id', tripId)
      .order('name', { ascending: true })
    places.value = (data ?? []) as TripPlace[]
  }

  async function addPlace(
    tripId: string,
    place: Pick<TripPlace, 'name'> &
      Partial<
        Pick<
          TripPlace,
          'lat' | 'lng' | 'osm_id' | 'opens' | 'closes' | 'last_order'
        >
      >
  ): Promise<TripPlace | null> {
    const { data, error } = await supabase
      .from('places')
      .insert({ trip_id: tripId, ...place })
      .select()
      .single()
    if (error || !data) return null
    const p = data as TripPlace
    places.value.push(p)
    return p
  }

  async function updatePlace(
    id: string,
    updates: Partial<
      Pick<
        TripPlace,
        'name' | 'opens' | 'closes' | 'last_order' | 'hours_verified'
      >
    >
  ): Promise<boolean> {
    const { error } = await supabase.from('places').update(updates).eq('id', id)
    if (!error) {
      const p = places.value.find(pl => pl.id === id)
      if (p) Object.assign(p, updates)
    }
    return !error
  }

  // ─── TASKS ────────────────────────────────────────────────────────────────

  async function listTasks(tripId: string) {
    const { data } = await supabase
      .from('trip_tasks')
      .select('id, trip_id, title, assigned_to, is_done, due_date, created_by')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: true })
    tasks.value = (data ?? []) as TripTask[]
  }

  async function addTask(
    tripId: string,
    title: string,
    assignedTo?: string,
    dueDate?: string
  ): Promise<TripTask | null> {
    const authStore = useAuthStore()
    const { data, error } = await supabase
      .from('trip_tasks')
      .insert({
        trip_id: tripId,
        title,
        assigned_to: assignedTo ?? null,
        due_date: dueDate ?? null,
        created_by: authStore.user?.id ?? null
      })
      .select()
      .single()
    if (error || !data) return null
    const task = data as TripTask
    tasks.value.push(task)
    return task
  }

  async function toggleTask(id: string, isDone: boolean): Promise<boolean> {
    const { error } = await supabase
      .from('trip_tasks')
      .update({ is_done: isDone, updated_at: new Date().toISOString() })
      .eq('id', id)
    if (!error) {
      const task = tasks.value.find(t => t.id === id)
      if (task) task.is_done = isDone
    }
    return !error
  }

  async function deleteTask(id: string): Promise<boolean> {
    const { error } = await supabase.from('trip_tasks').delete().eq('id', id)
    if (!error) tasks.value = tasks.value.filter(t => t.id !== id)
    return !error
  }

  // ─── AMBAGAN (TRIP FUND) ──────────────────────────────────────────────────

  async function loadAmbagan(tripId: string) {
    const { data } = await supabase
      .from('ambagan')
      .select('*')
      .eq('trip_id', tripId)
      .maybeSingle()
    ambagan.value = data as Ambagan | null

    if (ambagan.value) {
      const { data: contribs } = await supabase
        .from('ambagan_contributions')
        .select('*')
        .eq('ambagan_id', ambagan.value.id)
        .order('paid_at', { ascending: true })
      contributions.value = (contribs ?? []) as AmbagangContribution[]
    } else {
      contributions.value = []
    }
  }

  async function createAmbagan(
    tripId: string,
    label: string,
    targetCentavos: number,
    perPersonCentavos?: number,
    deadline?: string
  ): Promise<Ambagan | null> {
    const authStore = useAuthStore()
    const { data, error } = await supabase
      .from('ambagan')
      .insert({
        trip_id: tripId,
        label,
        target_centavos: targetCentavos,
        per_person_centavos: perPersonCentavos ?? null,
        deadline: deadline ?? null,
        created_by: authStore.user?.id ?? null
      })
      .select()
      .single()
    if (error || !data) return null
    ambagan.value = data as Ambagan
    return ambagan.value
  }

  async function addContribution(
    ambaganId: string,
    profileId: string,
    amountCentavos: number,
    note?: string
  ): Promise<boolean> {
    const { data, error } = await supabase
      .from('ambagan_contributions')
      .insert({
        ambagan_id: ambaganId,
        profile_id: profileId,
        amount_centavos: amountCentavos,
        note: note ?? null
      })
      .select()
      .single()
    if (!error && data) contributions.value.push(data as AmbagangContribution)
    return !error
  }

  async function confirmContribution(
    id: string,
    confirmedBy: string
  ): Promise<boolean> {
    const now = new Date().toISOString()
    const { error } = await supabase
      .from('ambagan_contributions')
      .update({ confirmed_by: confirmedBy, confirmed_at: now })
      .eq('id', id)
    if (!error) {
      const c = contributions.value.find(c => c.id === id)
      if (c) {
        c.confirmed_by = confirmedBy
        c.confirmed_at = now
      }
    }
    return !error
  }

  return {
    days,
    places,
    tasks,
    ambagan,
    contributions,
    loading,
    listDays,
    addDay,
    updateDay,
    deleteDay,
    addSlot,
    updateSlot,
    deleteSlot,
    listPlaces,
    addPlace,
    updatePlace,
    listTasks,
    addTask,
    toggleTask,
    deleteTask,
    loadAmbagan,
    createAmbagan,
    addContribution,
    confirmContribution
  }
}
