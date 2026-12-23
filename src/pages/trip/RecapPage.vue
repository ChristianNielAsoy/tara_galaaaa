<template>
  <q-page class="recap-page">
    <!-- Loading -->
    <div v-if="loading" class="recap-state">
      <div v-for="i in 4" :key="i" class="recap-skeleton" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="recap-state recap-state--center">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ error }}</p>
      <button type="button" class="gala-btn gala-btn--outline" @click="loadAll">
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Empty -->
    <div
      v-else-if="expenses.length === 0"
      class="recap-state recap-state--center"
    >
      <span class="ms ms--lg" aria-hidden="true">receipt_long</span>
      <p>{{ t('recap.emptyExpenses') }}</p>
    </div>

    <!-- Content -->
    <template v-else>
      <!-- Shared header (back · bell · ⋯). Lives above the dark hero card
           so the arrow-back route stays reachable from Settle screens. -->
      <TripHeader
        :name="tripName || t('common.formerMember')"
        back-to="/"
        @open-notifications="goToInbox"
        @open-menu="goToTripMenu"
      />

      <!-- Dark hero card -->
      <section class="recap-hero">
        <span class="recap-hero__label"
          >{{ t('recap.title') }} · {{ formatPeriod() }}</span
        >
        <h1 class="recap-hero__name" tabindex="-1">{{
          (tripName || '').toUpperCase()
        }}</h1>
      </section>

      <!-- Stat tiles -->
      <section class="recap-stats" :aria-label="t('recap.title')">
        <article class="recap-stat">
          <span class="recap-stat__value">{{ formatPHP(totalCentavos) }}</span>
          <span class="recap-stat__label">{{
            t('recap.stat.totalSpent')
          }}</span>
        </article>
        <article class="recap-stat">
          <span class="recap-stat__value">{{ formatPHP(perHead) }}</span>
          <span class="recap-stat__label">{{ t('recap.stat.perHead') }}</span>
        </article>
        <article class="recap-stat">
          <span class="recap-stat__value">{{ daysCount }}</span>
          <span class="recap-stat__label">{{ t('recap.stat.days') }}</span>
        </article>
        <article class="recap-stat">
          <span class="recap-stat__value">{{ expenses.length }}</span>
          <span class="recap-stat__label">{{
            t('recap.stat.expensesCount')
          }}</span>
        </article>
      </section>

      <!-- Biggest expense card -->
      <section v-if="biggestExpense" class="recap-card">
        <span class="recap-card__eyebrow">{{
          t('recap.stat.biggestExpense')
        }}</span>
        <p class="recap-card__amount">{{
          formatPHP(biggestExpense.amount_centavos)
        }}</p>
        <p class="recap-card__sub">{{ biggestExpense.description }}</p>
        <p class="recap-card__meta">
          {{ formatDate(biggestExpense.expense_date) }} ·
          {{ memberName(biggestExpense.paid_by) }}
        </p>
      </section>

      <!-- Biggest spender card -->
      <section v-if="biggestSpender" class="recap-card recap-card--yellow">
        <span class="recap-stat__emoji" aria-hidden="true">🍧</span>
        <span class="recap-card__eyebrow">{{
          t('recap.stat.biggestSpender')
        }}</span>
        <p class="recap-card__name">{{ biggestSpender.name }}</p>
        <p class="recap-card__meta">
          {{ formatPHP(biggestSpender.centavos) }}
          {{ t('recap.spentAcross', { n: biggestSpender.count }) }}
        </p>
      </section>

      <!-- Most-expensive day -->
      <section v-if="mostExpensiveDay" class="recap-card">
        <span class="recap-stat__emoji" aria-hidden="true">📅</span>
        <span class="recap-card__eyebrow">{{
          t('recap.stat.mostActiveDay')
        }}</span>
        <p class="recap-card__name">{{ formatDate(mostExpensiveDay.date) }}</p>
        <p class="recap-card__meta">
          {{ formatPHP(mostExpensiveDay.centavos) }} ·
          {{ t('recap.expensesLogged', { n: mostExpensiveDay.count }) }}
        </p>
      </section>

      <!-- Category breakdown -->
      <section v-if="categoryBreakdown.length > 0" class="recap-section">
        <h2 class="recap-section__heading">{{ t('recap.byCategory') }}</h2>
        <ul class="recap-cat-list" role="list">
          <li
            v-for="cat in categoryBreakdown"
            :key="cat.key"
            class="recap-cat-row"
          >
            <span class="recap-cat-name">{{ t(`category.${cat.key}`) }}</span>
            <span class="recap-cat-amount">{{ formatPHP(cat.centavos) }}</span>
            <span class="recap-cat-pct" aria-hidden="true"
              >{{ Math.round((cat.centavos / totalCentavos) * 100) }}%</span
            >
          </li>
        </ul>
      </section>

      <!-- Export actions -->
      <section class="recap-exports">
        <h2 class="recap-section__heading">{{ t('recap.export.title') }}</h2>
        <div class="recap-export-row">
          <button
            type="button"
            class="recap-export-btn"
            :disabled="exporting"
            @click="exportJson"
          >
            <span class="ms ms--sm" aria-hidden="true">data_object</span>
            {{ t('recap.export.json') }}
          </button>
          <button
            type="button"
            class="recap-export-btn"
            :disabled="exporting"
            @click="exportCsv"
          >
            <span class="ms ms--sm" aria-hidden="true">table_view</span>
            {{ t('recap.export.csv') }}
          </button>
        </div>
        <button
          type="button"
          class="recap-export-btn recap-export-btn--wide"
          :disabled="exporting"
          @click="exportPdf"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{ exporting ? 'hourglass_empty' : 'menu_book' }}
          </span>
          {{ exporting ? t('recap.export.generating') : t('recap.export.pdf') }}
        </button>

        <!-- 6b: cover-only PDF (1-page, landscape — small, social-friendly) -->
        <button
          type="button"
          class="recap-export-btn recap-export-btn--wide"
          :disabled="exporting"
          @click="exportCoverPdf"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{ exporting ? 'hourglass_empty' : 'description' }}
          </span>
          {{ t('recap.export.pdfCover') }}
        </button>

        <!-- 6b: iCal export + Google Calendar quick-add -->
        <div class="recap-export-row">
          <button
            type="button"
            class="recap-export-btn"
            :disabled="exporting || !hasItinerary"
            :aria-label="t('recap.export.ical')"
            @click="exportIcal"
          >
            <span class="ms ms--sm" aria-hidden="true">event</span>
            {{ t('recap.export.ical') }}
          </button>
          <button
            type="button"
            class="recap-export-btn"
            :disabled="exporting || !hasItinerary"
            :aria-label="t('recap.export.googleCal')"
            @click="exportIcal"
          >
            <span class="ms ms--sm" aria-hidden="true">calendar_add_on</span>
            {{ t('recap.export.googleCal') }}
          </button>
        </div>
        <p v-if="!hasItinerary" class="recap-export-note">{{
          t('recap.export.icalEmpty')
        }}</p>

        <!-- 6b: share card PNG — social-ready (1080×1920) -->
        <button
          type="button"
          class="recap-export-btn recap-export-btn--wide recap-export-btn--primary"
          :disabled="exporting"
          @click="shareCard"
        >
          <span class="ms ms--sm" aria-hidden="true">
            {{ exporting ? 'hourglass_empty' : 'ios_share' }}
          </span>
          {{ t('recap.export.share') }}
        </button>

        <p v-if="exportMsg" class="recap-export-msg" role="status">{{
          exportMsg
        }}</p>
      </section>

      <!-- 7e: Clone this trip — same members, same places, fresh dates. -->
      <section class="recap-exports">
        <h2 class="recap-section__heading">{{ t('clone.sectionTitle') }}</h2>
        <p class="recap-export-note">{{ t('clone.sectionHint') }}</p>
        <button
          type="button"
          class="recap-export-btn recap-export-btn--wide"
          @click="showCloneSheet = true"
        >
          <span class="ms ms--sm" aria-hidden="true">content_copy</span>
          {{ t('clone.cta') }}
        </button>
      </section>
    </template>

    <CloneTripSheet
      v-if="tripName"
      v-model="showCloneSheet"
      :source-trip-id="tripId"
      :source-name="tripName"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useExpenses, type Expense } from '@/composables/useExpenses'
import { useMembers } from '@/composables/useMembers'
import { useTrips } from '@/composables/useTrips'
import { usePlan } from '@/composables/usePlan'
import { formatPHP } from '@/composables/useCurrency'
import CloneTripSheet from '@/components/CloneTripSheet.vue'
import TripHeader from '@/components/TripHeader.vue'
import { useRouter } from 'vue-router'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const tripId = route.params['id'] as string

function goToInbox() {
  void router.push('/inbox')
}
function goToTripMenu() {
  void router.push(`/trip/${tripId}/byahe`)
}

const { expenses, listExpenses } = useExpenses()
const { members, listMembers } = useMembers()
const { getTrip } = useTrips()
const { days, listDays } = usePlan()

const loading = ref(true)
const error = ref('')
const tripName = ref('')
const exporting = ref(false)
const showCloneSheet = ref(false)
const exportMsg = ref('')
let exportMsgTimer: ReturnType<typeof setTimeout> | null = null

onMounted(loadAll)

async function loadAll() {
  loading.value = true
  error.value = ''
  try {
    const [trip] = await Promise.all([
      getTrip(tripId),
      listMembers(tripId),
      listExpenses(tripId),
      listDays(tripId)
    ])
    if (!trip) {
      error.value = t('recap.loadError')
      loading.value = false
      return
    }
    tripName.value = trip.name
    loading.value = false
  } catch {
    loading.value = false
    error.value = t('recap.loadError')
  }
}

// ── Aggregates ──────────────────────────────────────────────────────────────

const totalCentavos = computed(() =>
  expenses.value.reduce((sum, e) => sum + e.amount_centavos, 0)
)

const perHead = computed(() => {
  if (members.value.length === 0) return 0
  return Math.round(totalCentavos.value / members.value.length)
})

const daysCount = computed(() => {
  const set = new Set(expenses.value.map(e => e.expense_date))
  return set.size
})

const biggestExpense = computed<Expense | null>(() => {
  if (expenses.value.length === 0) return null
  return expenses.value.reduce((max, e) =>
    e.amount_centavos > max.amount_centavos ? e : max
  )
})

interface PersonTotal {
  profile_id: string
  name: string
  centavos: number
  count: number
}

const biggestSpender = computed<PersonTotal | null>(() => {
  if (expenses.value.length === 0) return null
  const byPayer = new Map<string, { centavos: number; count: number }>()
  for (const e of expenses.value) {
    const entry = byPayer.get(e.paid_by) ?? { centavos: 0, count: 0 }
    entry.centavos += e.amount_centavos
    entry.count++
    byPayer.set(e.paid_by, entry)
  }
  let topId = ''
  let topCentavos = 0
  let topCount = 0
  for (const [id, { centavos, count }] of byPayer.entries()) {
    if (centavos > topCentavos) {
      topId = id
      topCentavos = centavos
      topCount = count
    }
  }
  if (!topId) return null
  return {
    profile_id: topId,
    name: memberName(topId),
    centavos: topCentavos,
    count: topCount
  }
})

interface DayTotal {
  date: string
  centavos: number
  count: number
}

const mostExpensiveDay = computed<DayTotal | null>(() => {
  if (expenses.value.length === 0) return null
  const byDay = new Map<string, { centavos: number; count: number }>()
  for (const e of expenses.value) {
    const entry = byDay.get(e.expense_date) ?? { centavos: 0, count: 0 }
    entry.centavos += e.amount_centavos
    entry.count++
    byDay.set(e.expense_date, entry)
  }
  let topDate = ''
  let topCentavos = 0
  let topCount = 0
  for (const [date, { centavos, count }] of byDay.entries()) {
    if (centavos > topCentavos) {
      topDate = date
      topCentavos = centavos
      topCount = count
    }
  }
  if (!topDate) return null
  return { date: topDate, centavos: topCentavos, count: topCount }
})

interface CategoryTotal {
  key: string
  centavos: number
}

const categoryBreakdown = computed<CategoryTotal[]>(() => {
  const byCat = new Map<string, number>()
  for (const e of expenses.value) {
    const key = e.category ?? 'other'
    byCat.set(key, (byCat.get(key) ?? 0) + e.amount_centavos)
  }
  return Array.from(byCat.entries())
    .map(([key, centavos]) => ({ key, centavos }))
    .sort((a, b) => b.centavos - a.centavos)
})

// ── Helpers ─────────────────────────────────────────────────────────────────

// Deleted profiles keep their row but their display_name goes null → '?' in
// useMembers. Per CLAUDE.md hard rule 6 we show them as "Former member" in any
// export so balances stay attributable without naming a ghost.
function memberName(profileId: string): string {
  const raw = members.value.find(m => m.profile_id === profileId)?.display_name
  if (!raw || raw === '?') return t('common.formerMember')
  return raw
}

// True when the trip has at least one slot with a known arrival time to
// anchor an .ics VEVENT. Guards the iCal + Calendar quick-add buttons.
const hasItinerary = computed(() =>
  days.value.some(d => d.slots.some(s => !!s.arrival_time))
)

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return iso
  }
}

function formatPeriod(): string {
  if (expenses.value.length === 0) return ''
  const dates = expenses.value.map(e => e.expense_date).sort()
  const first = dates[0]!
  const last = dates[dates.length - 1]!
  if (first === last) return formatDate(first)
  return `${formatDate(first)} – ${formatDate(last)}`
}

function showExportMsg(msg: string) {
  exportMsg.value = msg
  if (exportMsgTimer) clearTimeout(exportMsgTimer)
  exportMsgTimer = setTimeout(() => {
    exportMsg.value = ''
  }, 4000)
}

// ── Export ─────────────────────────────────────────────────────────────────
// Per CLAUDE.md hard rule 6: export is JSON + CSV, free, via native Blob.

function exportJson() {
  exporting.value = true
  const payload = {
    trip: { id: tripId, name: tripName.value },
    exportedAt: new Date().toISOString(),
    members: members.value.map(m => ({
      profile_id: m.profile_id,
      display_name: m.display_name,
      role: m.role
    })),
    summary: {
      totalCentavos: totalCentavos.value,
      perHeadCentavos: perHead.value,
      daysCount: daysCount.value,
      expensesCount: expenses.value.length
    },
    expenses: expenses.value.map(e => ({
      id: e.id,
      date: e.expense_date,
      description: e.description,
      category: e.category,
      amountCentavos: e.amount_centavos,
      currency: e.currency,
      exchangeRate: e.exchange_rate,
      paidBy: memberName(e.paid_by),
      paidById: e.paid_by,
      shares: e.expense_shares.map(s => ({
        profile_id: s.profile_id,
        name: memberName(s.profile_id),
        centavos: s.final_centavos
      }))
    }))
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json'
  })
  triggerDownload(blob, `${slugify(tripName.value)}-recap.json`)
  exporting.value = false
  showExportMsg(t('recap.export.success'))
}

function exportCsv() {
  exporting.value = true
  const rows: string[] = []
  rows.push(
    [
      'date',
      'description',
      'category',
      'paid_by',
      'amount_centavos',
      'currency'
    ].join(',')
  )
  for (const e of expenses.value) {
    rows.push(
      [
        e.expense_date,
        csvCell(e.description),
        csvCell(e.category ?? ''),
        csvCell(memberName(e.paid_by)),
        String(e.amount_centavos),
        e.currency
      ].join(',')
    )
  }
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' })
  triggerDownload(blob, `${slugify(tripName.value)}-recap.csv`)
  exporting.value = false
  showExportMsg(t('recap.export.success'))
}

function csvCell(s: string): string {
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'trip'
  )
}

// Scrapbook PDF: cover + day-by-day sections with totals, expenses, and
// receipt photos embedded. Uses dynamic import so jsPDF (~400KB) only loads
// when the user asks for it. Falls back to JSON on any error.
async function exportPdf() {
  exporting.value = true
  exportMsg.value = ''
  try {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const page = {
      w: doc.internal.pageSize.getWidth(),
      h: doc.internal.pageSize.getHeight()
    }
    const margin = 40
    let y = margin

    // ── Cover ──
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(122, 85, 0) // Araw-ish amber
    doc.text(t('recap.title').toUpperCase() + ' · ' + formatPeriod(), margin, y)
    y += 30

    doc.setFontSize(36)
    doc.setTextColor(34, 32, 28) // Tinta
    const title = (tripName.value || 'Trip').toUpperCase()
    const titleLines = doc.splitTextToSize(title, page.w - margin * 2)
    doc.text(titleLines, margin, y)
    y += titleLines.length * 38 + 10

    // Totals row
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(107, 100, 88) // Muted
    const stats = [
      `${t('recap.stat.totalSpent')}: ${formatPHP(totalCentavos.value)}`,
      `${t('recap.stat.perHead')}: ${formatPHP(perHead.value)}`,
      `${t('recap.stat.days')}: ${daysCount.value}`,
      `${t('recap.stat.expensesCount')}: ${expenses.value.length}`
    ]
    for (const s of stats) {
      doc.text(s, margin, y)
      y += 14
    }
    y += 8

    // Members
    if (members.value.length > 0) {
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(34, 32, 28)
      doc.text(t('barkada.membersTitle'), margin, y)
      y += 14
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(107, 100, 88)
      const names = members.value.map(m => m.display_name).join(' · ')
      const nameLines = doc.splitTextToSize(names, page.w - margin * 2)
      doc.text(nameLines, margin, y)
      y += nameLines.length * 12 + 16
    }

    // ── Day-by-day sections ──
    // Pre-load receipt photos once so we don't block per-expense.
    const photoCache = new Map<string, string>()
    for (const e of expenses.value) {
      if (e.receipt_url && !photoCache.has(e.receipt_url)) {
        const dataUrl = await fetchAsDataUrl(e.receipt_url).catch(() => null)
        if (dataUrl) photoCache.set(e.receipt_url, dataUrl)
      }
    }

    const expensesByDay = groupExpensesByDay(expenses.value)
    for (const day of expensesByDay) {
      if (y > page.h - margin - 80) {
        doc.addPage()
        y = margin
      }

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.setTextColor(34, 32, 28)
      doc.text(formatDate(day.date), margin, y)
      y += 18

      doc.setFontSize(9)
      doc.setTextColor(107, 100, 88)
      doc.text(
        `${t('recap.expensesLogged', { n: day.expenses.length })} · ${formatPHP(day.total)}`,
        margin,
        y
      )
      y += 18

      for (const e of day.expenses) {
        if (y > page.h - margin - 60) {
          doc.addPage()
          y = margin
        }

        doc.setFont('helvetica', 'bold')
        doc.setFontSize(11)
        doc.setTextColor(34, 32, 28)
        const descLines = doc.splitTextToSize(
          e.description,
          page.w - margin * 2 - 70
        )
        doc.text(descLines, margin, y)

        doc.setFont('helvetica', 'normal')
        doc.text(formatPHP(e.amount_centavos), page.w - margin, y, {
          align: 'right'
        })
        y += descLines.length * 13

        doc.setFontSize(9)
        doc.setTextColor(107, 100, 88)
        const meta = `${memberName(e.paid_by)} · ${e.category ? t(`category.${e.category}`) : '—'}`
        doc.text(meta, margin, y)
        y += 12

        // Embed receipt photo if cached
        if (e.receipt_url && photoCache.has(e.receipt_url)) {
          if (y > page.h - margin - 130) {
            doc.addPage()
            y = margin
          }
          try {
            doc.addImage(
              photoCache.get(e.receipt_url)!,
              'JPEG',
              margin,
              y,
              110,
              110,
              undefined,
              'FAST'
            )
            y += 118
          } catch {
            y += 4
          }
        }
        y += 6
      }
      y += 10
    }

    // Footer
    const pageCount = doc.getNumberOfPages()
    for (let p = 1; p <= pageCount; p++) {
      doc.setPage(p)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(138, 129, 112)
      doc.text(`Gala! · ${p} / ${pageCount}`, page.w / 2, page.h - 16, {
        align: 'center'
      })
    }

    const blob = doc.output('blob') as Blob
    triggerDownload(blob, `${slugify(tripName.value)}-scrapbook.pdf`)
    showExportMsg(t('recap.export.success'))
  } catch {
    showExportMsg(t('recap.export.pdfError'))
  } finally {
    exporting.value = false
  }
}

// ── 6b: Cover-only PDF (landscape 1-pager, social-shareable) ───────────────
// Smaller file than the scrapbook; designed for IG story / Messenger upload.
async function exportCoverPdf() {
  exporting.value = true
  exportMsg.value = ''
  try {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({
      unit: 'pt',
      format: 'a4',
      orientation: 'landscape'
    })
    const page = {
      w: doc.internal.pageSize.getWidth(),
      h: doc.internal.pageSize.getHeight()
    }

    // Full-bleed papel background
    doc.setFillColor(251, 247, 238) // Papel
    doc.rect(0, 0, page.w, page.h, 'F')

    // Araw bar across the top
    doc.setFillColor(242, 178, 27)
    doc.rect(0, 0, page.w, 16, 'F')

    const margin = 48
    let y = margin + 20

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.setTextColor(200, 64, 47) // Jeep
    doc.text(t('recap.title').toUpperCase() + ' · ' + formatPeriod(), margin, y)
    y += 42

    doc.setFontSize(54)
    doc.setTextColor(34, 32, 28)
    const title = (tripName.value || 'Trip').toUpperCase()
    const titleLines = doc.splitTextToSize(title, page.w - margin * 2)
    doc.text(titleLines, margin, y)
    y += titleLines.length * 56 + 20

    // 4-up stats grid
    const cellW = (page.w - margin * 2) / 4
    const cellY = y
    const stats = [
      {
        label: t('recap.stat.totalSpent'),
        value: formatPHP(totalCentavos.value)
      },
      { label: t('recap.stat.perHead'), value: formatPHP(perHead.value) },
      { label: t('recap.stat.days'), value: String(daysCount.value) },
      {
        label: t('recap.stat.expensesCount'),
        value: String(expenses.value.length)
      }
    ]
    stats.forEach((s, i) => {
      const x = margin + i * cellW
      doc.setFontSize(22)
      doc.setTextColor(34, 32, 28)
      doc.setFont('helvetica', 'bold')
      doc.text(s.value, x, cellY)
      doc.setFontSize(9)
      doc.setTextColor(107, 100, 88)
      doc.setFont('helvetica', 'normal')
      doc.text(s.label, x, cellY + 14)
    })

    // Members line
    if (members.value.length > 0) {
      doc.setFontSize(10)
      doc.setTextColor(107, 100, 88)
      const names = members.value
        .map(m => memberName(m.profile_id))
        .join('  ·  ')
      doc.text(
        doc.splitTextToSize(names, page.w - margin * 2),
        margin,
        page.h - margin - 24
      )
    }

    // Wordmark footer
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(200, 64, 47)
    doc.text('Gala!', page.w - margin, page.h - margin, { align: 'right' })

    triggerDownload(
      doc.output('blob') as Blob,
      `${slugify(tripName.value)}-cover.pdf`
    )
    showExportMsg(t('recap.export.success'))
  } catch {
    showExportMsg(t('recap.export.pdfError'))
  } finally {
    exporting.value = false
  }
}

// ── 6b: iCal (.ics) export ─────────────────────────────────────────────────
// Hand-rolled RFC 5545 — one VEVENT per slot with an arrival time.
// VEVENT dates are in the device's local timezone; we write them as a floating
// local datetime (no TZID) so any calendar app interprets correctly without
// VTIMEZONE blocks.
function exportIcal() {
  exporting.value = true
  exportMsg.value = ''
  try {
    const lines: string[] = []
    const now = toIcsStamp(new Date())
    const tripUid = slugify(tripName.value) + '-' + tripId.slice(0, 8)

    lines.push('BEGIN:VCALENDAR')
    lines.push('VERSION:2.0')
    lines.push('PRODID:-//Gala//Trip itinerary//EN')
    lines.push('CALSCALE:GREGORIAN')
    lines.push('METHOD:PUBLISH')
    lines.push(
      icsFold(`X-WR-CALNAME:${escapeIcsText(tripName.value || 'Trip')}`)
    )

    let eventCount = 0
    for (const day of days.value) {
      for (const slot of day.slots) {
        if (!slot.arrival_time) continue
        const start = combineDateTime(day.date, slot.arrival_time)
        if (!start) continue
        // 90-min default if no departure
        const end = slot.departure_time
          ? (combineDateTime(day.date, slot.departure_time) ??
            new Date(start.getTime() + 90 * 60_000))
          : new Date(start.getTime() + 90 * 60_000)

        const summary = slot.title || t('today.unnamedPlace')
        lines.push('BEGIN:VEVENT')
        lines.push(`UID:${tripUid}-${slot.id}@gala.app`)
        lines.push(`DTSTAMP:${now}`)
        lines.push(`DTSTART:${toIcsStamp(start)}`)
        lines.push(`DTEND:${toIcsStamp(end)}`)
        lines.push(icsFold(`SUMMARY:${escapeIcsText(summary)}`))
        if (slot.notes)
          lines.push(icsFold(`DESCRIPTION:${escapeIcsText(slot.notes)}`))
        lines.push('END:VEVENT')
        eventCount++
      }
    }
    lines.push('END:VCALENDAR')

    if (eventCount === 0) {
      showExportMsg(t('recap.export.icalEmpty'))
      exporting.value = false
      return
    }

    const content = lines.join('\r\n')
    const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
    triggerDownload(blob, `${slugify(tripName.value)}.ics`)
    showExportMsg(t('recap.export.success'))
  } catch {
    showExportMsg(t('recap.export.icalError'))
  } finally {
    exporting.value = false
  }
}

function toIcsStamp(d: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

function combineDateTime(dateIso: string, time: string): Date | null {
  // date is YYYY-MM-DD; time is HH:MM or HH:MM:SS (may include timezone suffix)
  const [y, m, d] = dateIso.split('-').map(Number)
  if (!y || !m || !d) return null
  const [h, min] = time.split(':').map(Number)
  const dt = new Date(y, m - 1, d, h || 0, min || 0, 0, 0)
  return isNaN(dt.getTime()) ? null : dt
}

function escapeIcsText(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
}

// RFC 5545 §3.1: lines > 75 octets must be folded onto continuation lines
// starting with a space. Keep it ASCII-safe by using character length.
function icsFold(line: string): string {
  if (line.length <= 75) return line
  const out: string[] = []
  let i = 0
  while (i < line.length) {
    if (i === 0) {
      out.push(line.slice(0, 75))
      i = 75
    } else {
      out.push(' ' + line.slice(i, i + 74))
      i += 74
    }
  }
  return out.join('\r\n')
}

// ── 6b: Share card PNG (1080×1920, IG-story shaped) ───────────────────────
// Canvas-rendered so we can navigator.share() the blob on mobile. Falls back
// to a plain download on desktop or if sharing is unavailable.
async function shareCard() {
  exporting.value = true
  exportMsg.value = ''
  try {
    const { generateShareCard } = await import('@/composables/recap-card')
    const blob = await generateShareCard({
      title: tripName.value || 'Trip',
      period: formatPeriod(),
      stats: [
        {
          label: t('recap.stat.totalSpent'),
          value: formatPHP(totalCentavos.value)
        },
        { label: t('recap.stat.perHead'), value: formatPHP(perHead.value) },
        { label: t('recap.stat.days'), value: String(daysCount.value) },
        {
          label: t('recap.stat.expensesCount'),
          value: String(expenses.value.length)
        }
      ],
      members: members.value.map(m => memberName(m.profile_id)),
      wordmark: 'Gala!'
    })

    const filename = `${slugify(tripName.value)}-recap.png`
    const file = new File([blob], filename, { type: 'image/png' })

    // Prefer navigator.share when the browser supports file sharing (mostly
    // mobile). canShare() guards: Firefox desktop returns true for share but
    // throws on files, so we check per-platform.
    const nav = navigator as Navigator & {
      canShare?: (d: ShareData) => boolean
    }
    if (nav.share && nav.canShare && nav.canShare({ files: [file] })) {
      try {
        await nav.share({
          files: [file],
          title: tripName.value,
          text: tripName.value
        })
        showExportMsg(t('recap.export.success'))
        return
      } catch {
        // User cancelled or share failed — fall through to download.
      }
    }
    triggerDownload(blob, filename)
    showExportMsg(t('recap.export.success'))
  } catch {
    showExportMsg(t('recap.export.shareError'))
  } finally {
    exporting.value = false
  }
}

// Fetch a (public) receipt URL and convert to data: URL for jsPDF embedding.
async function fetchAsDataUrl(url: string): Promise<string | null> {
  const res = await fetch(url)
  if (!res.ok) return null
  const blob = await res.blob()
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('read failed'))
    reader.readAsDataURL(blob)
  })
}

interface DayGroup {
  date: string
  expenses: Expense[]
  total: number
}
function groupExpensesByDay(exps: Expense[]): DayGroup[] {
  const map = new Map<string, DayGroup>()
  for (const e of exps) {
    const g = map.get(e.expense_date) ?? {
      date: e.expense_date,
      expenses: [],
      total: 0
    }
    g.expenses.push(e)
    g.total += e.amount_centavos
    map.set(e.expense_date, g)
  }
  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
</script>

<style scoped lang="scss">
.recap-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 16px calc(24px + env(safe-area-inset-bottom, 0px));
  min-height: 100%;
  background: var(--gala-papel);
}

// ── States ─────────────────────────────────────────────────────────────────
.recap-state {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recap-state--center {
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  color: var(--gala-muted);

  .ms {
    font-size: 48px !important;
  }
  p {
    font-size: 0.875rem;
    margin: 0;
  }
}

.recap-skeleton {
  height: 80px;
  border-radius: 14px;
  background: linear-gradient(
    90deg,
    var(--gala-card-border) 25%,
    var(--gala-papel) 50%,
    var(--gala-card-border) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .recap-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// ── Hero (dark card) ───────────────────────────────────────────────────────
.recap-hero {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border-radius: 20px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  &__label {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--gala-araw);
  }

  &__name {
    font-family: var(--gala-font-title);
    font-size: 2.25rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 0.95;
    margin: 0;
    word-break: break-word;
  }
}

// ── Stat tiles grid ───────────────────────────────────────────────────────
// Phase 8b: 2×2 on phone, 4×1 on tablet+. Grid auto-fits so a 5th stat
// (if added) wraps cleanly instead of overflowing.
.recap-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
@media (min-width: 768px) {
  .recap-stats {
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
  }
}

.recap-stat {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 2px;

  &__value {
    font-family: var(--gala-font-title);
    // Fluid between 24px (phone) and 32px (desktop) — content-header rule.
    font-size: clamp(1.5rem, 1.25rem + 1.25vw, 2rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--gala-papel);
    line-height: 1.05;
  }

  &__label {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    color: var(--gala-muted);
  }

  &__emoji {
    font-size: 1.75rem;
    line-height: 1;
  }
}

// ── Cards ─────────────────────────────────────────────────────────────────
.recap-card {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  padding: 14px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  display: flex;
  flex-direction: column;
  gap: 4px;

  &--yellow {
    background: var(--gala-araw);
    color: var(--gala-tinta);
  }

  &__eyebrow {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--gala-muted);
  }

  &__amount {
    font-family: var(--gala-font-money);
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__name {
    font-family: var(--gala-font-title);
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__sub {
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__meta {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    color: var(--gala-muted);
    margin: 0;
  }
}

.recap-card--yellow {
  .recap-card__eyebrow,
  .recap-card__meta {
    color: var(--gala-tinta);
    opacity: 0.8;
  }
}

// ── Sections ───────────────────────────────────────────────────────────────
.recap-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recap-section__heading {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
  margin: 0;
}

// ── Category breakdown ───────────────────────────────────────────────────
.recap-cat-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
}

.recap-cat-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--gala-card-border);
  min-height: 44px;

  &:last-child {
    border-bottom: none;
  }
}

.recap-cat-name {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-tinta);
}

.recap-cat-amount {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-tinta);
}

.recap-cat-pct {
  font-family: var(--gala-font-money);
  font-size: 0.75rem;
  color: var(--gala-muted);
  min-width: 36px;
  text-align: right;
}

// ── Exports ──────────────────────────────────────────────────────────────
.recap-exports {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recap-export-row {
  display: flex;
  gap: 8px;
}

.recap-export-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--gala-tinta);
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 10px 14px;
  min-height: 48px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  &--wide {
    width: 100%;
    flex: none;
    margin-top: 4px;
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
    border-width: 1.5px;
  }

  // Primary share CTA — jeep red with white text, high contrast
  &--primary {
    background: var(--gala-jeep);
    border-color: var(--gala-jeep);
    color: #fff;
  }
}

.recap-export-note {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
}

.recap-export-msg {
  font-size: 0.8125rem;
  color: var(--gala-dahon-text);
  background: rgba(46, 139, 87, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}
</style>
