import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

export type TemplateSlotKind = 'travel' | 'meal' | 'stay' | 'activity'

export interface TemplateSlot {
  id: string
  day: number
  arrival_time: string | null
  title: string
  kind: TemplateSlotKind
  notes: string | null
  sort_order: number
}

export interface TripTemplate {
  id: string
  slug: string
  name_en: string
  name_fil: string
  destination: string
  days: number
  stage_defaults: Record<string, unknown>
  sort_order: number
  is_official: boolean
  slots: TemplateSlot[]
}

export type StartFromTemplateResult =
  | { ok: true; tripId: string }
  | {
      ok: false
      reason:
        | 'not_signed_in'
        | 'template_not_found'
        | 'starts_on_in_past'
        | 'rpc_error'
      message?: string
    }

// ── Composable ─────────────────────────────────────────────────────────────

export function useTripTemplates() {
  const templates = ref<TripTemplate[]>([])
  const loading = ref(false)
  const error = ref('')

  async function listOfficial(): Promise<void> {
    loading.value = true
    error.value = ''

    // Single call — nested select pulls the slot rows per template. Cheaper
    // than two round-trips even for ~5 templates with ~10 slots each.
    const { data, error: sbError } = await supabase
      .from('trip_templates')
      .select(`
        id, slug, name_en, name_fil, destination, days,
        stage_defaults, sort_order, is_official,
        trip_template_slots(
          id, day, arrival_time, title, kind, notes, sort_order
        )
      `)
      .eq('is_official', true)
      .order('sort_order', { ascending: true })

    loading.value = false

    if (sbError) {
      error.value = sbError.message
      templates.value = []
      return
    }
    templates.value = (data ?? []).map(mapTemplate)
  }

  async function startFromTemplate(
    templateId: string,
    name: string,
    startsOn: string // ISO date 'YYYY-MM-DD'
  ): Promise<StartFromTemplateResult> {
    const { data, error: sbError } = await supabase.rpc(
      'start_trip_from_template',
      {
        p_template_id: templateId,
        p_name: name.trim(),
        p_starts_on: startsOn
      }
    )

    if (sbError) {
      const msg = sbError.message ?? ''
      // Postgres RAISE EXCEPTION bubbles up with the message string unchanged.
      if (/not_signed_in/.test(msg))
        return { ok: false, reason: 'not_signed_in', message: msg }
      if (/template_not_found/.test(msg))
        return { ok: false, reason: 'template_not_found', message: msg }
      if (/starts_on_in_past/.test(msg))
        return { ok: false, reason: 'starts_on_in_past', message: msg }
      return { ok: false, reason: 'rpc_error', message: msg }
    }

    if (!data)
      return { ok: false, reason: 'rpc_error', message: 'empty_response' }
    return { ok: true, tripId: data as string }
  }

  return {
    templates,
    loading,
    error,
    listOfficial,
    startFromTemplate
  }
}

// ── Internal ───────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTemplate(row: any): TripTemplate {
  const slots: TemplateSlot[] = (
    (row.trip_template_slots ?? []) as TemplateSlot[]
  )
    .slice()
    .sort((a, b) => a.day - b.day || a.sort_order - b.sort_order)
  return {
    id: row.id,
    slug: row.slug,
    name_en: row.name_en,
    name_fil: row.name_fil,
    destination: row.destination,
    days: row.days,
    stage_defaults: row.stage_defaults ?? {},
    sort_order: row.sort_order ?? 0,
    is_official: Boolean(row.is_official),
    slots
  }
}
