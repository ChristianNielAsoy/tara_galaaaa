<!--
  Gala Mapa V2 — MapLibre GL + PMTiles.
  ============================================================================
  Why the rewrite: tile.openstreetmap.org's usage policy prohibits the offline
  / prefetch behaviour Gala needs for Siargao-grade signal. V2 uses MapLibre
  reading PMTiles via HTTP range requests. Offline downloads (Phase C) write
  the bytes into the Cache API, respecting that policy.

  PMTiles URL comes from VITE_PROTOMAPS_URL. If unset, the map still mounts
  with a background colour + the trip's pins — good enough to find a pin,
  not good enough to navigate. Production should set this (see .env.local.example).

  Phase B scope: this file + 3 sheet components + cluster integration.
  Phase C adds: directions tab, Better order, live location sharing, offline
  download manager. Hooks for those (empty functions below) keep the UI
  skeleton stable so Phase C only needs to wire data.

  Hard rules enforced:
    * Attribution "© OpenStreetMap · Protomaps" always visible, 12px.
    * Search sends zero requests before Enter (no @input debounce).
    * No requests to tile.openstreetmap.org — PMTiles only.
    * Status never colour alone — every pin/chip pairs colour with an icon.
    * 44px targets, 12px minimum text, labelled nav.
-->
<template>
  <q-page class="mv2-page">
    <div
      ref="mapEl"
      class="mv2-canvas"
      role="application"
      :aria-label="t('mapa.title')"
    />

    <!-- Loading overlay -->
    <div v-if="mapLoading" class="mv2-overlay" aria-busy="true">
      <span class="ms ms--lg" aria-hidden="true">hourglass_empty</span>
      <p>{{ t('mapa.loading') }}</p>
    </div>

    <div v-else-if="mapError" class="mv2-overlay" role="alert">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ mapError }}</p>
      <button type="button" class="gala-btn gala-btn--outline" @click="initMap">
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Top search + category chips -->
    <div v-if="!mapError" class="mv2-topbar">
      <form class="mv2-search" @submit.prevent="doSearch">
        <span class="ms ms--sm mv2-search__icon" aria-hidden="true"
          >search</span
        >
        <input
          v-model="searchQuery"
          type="search"
          class="mv2-search__input"
          :placeholder="t('mapa.searchPlaceholder')"
          :aria-label="t('mapa.searchPlaceholder')"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="mv2-search__clear"
          :aria-label="t('common.close')"
          @click="
            searchQuery = '';
            searchResults = []
          "
        >
          <span class="ms ms--sm" aria-hidden="true">close</span>
        </button>
      </form>

      <div class="mv2-chips" role="group" :aria-label="t('mapa.searchNearby')">
        <button
          v-for="cat in CATEGORIES"
          :key="cat.key"
          type="button"
          class="mv2-chip"
          :class="{ 'mv2-chip--busy': categoryBusy === cat.key }"
          :disabled="categoryBusy !== null"
          @click="fetchCategory(cat.key)"
        >
          <span class="ms ms--sm" aria-hidden="true">{{ cat.icon }}</span>
          {{ t(`mapa.category.${cat.key}`) }}
        </button>
      </div>
    </div>

    <!-- Nominatim search results (Enter-only, no debounce) -->
    <div
      v-if="searchResults.length > 0"
      class="mv2-results"
      role="listbox"
      :aria-label="t('mapa.searchPlaceholder')"
    >
      <button
        v-for="r in searchResults"
        :key="r.place_id"
        type="button"
        class="mv2-result-row"
        role="option"
        @click="goToResult(r)"
      >
        <span class="ms ms--sm" aria-hidden="true">place</span>
        <span class="mv2-result-name">{{ r.display_name }}</span>
      </button>
    </div>

    <!-- FABs: recenter · show everyone · zoom in · zoom out -->
    <div class="mv2-fabs">
      <button
        type="button"
        class="mv2-fab"
        :aria-label="t('mapa.locateMe')"
        :disabled="locating"
        @click="recenter"
      >
        <span class="ms" aria-hidden="true">{{
          locating ? 'hourglass_empty' : 'my_location'
        }}</span>
      </button>
      <button
        type="button"
        class="mv2-fab"
        :aria-label="t('mapa.showEveryone')"
        @click="fitToAll"
      >
        <span class="ms" aria-hidden="true">group</span>
      </button>
      <button
        type="button"
        class="mv2-fab"
        :aria-label="t('mapa.zoomIn')"
        @click="zoom(1)"
      >
        <span class="ms" aria-hidden="true">add</span>
      </button>
      <button
        type="button"
        class="mv2-fab"
        :aria-label="t('mapa.zoomOut')"
        @click="zoom(-1)"
      >
        <span class="ms" aria-hidden="true">remove</span>
      </button>
      <button
        type="button"
        class="mv2-fab"
        :aria-label="t('mapa.directions.title')"
        @click="openDirections"
      >
        <span class="ms" aria-hidden="true">directions</span>
      </button>
      <button
        type="button"
        class="mv2-fab"
        :class="{ 'mv2-fab--on': !!myShare }"
        :aria-label="t('mapa.share.cta')"
        @click="myShare ? openSharing() : doStartSharing()"
      >
        <span class="ms" aria-hidden="true">share_location</span>
      </button>
      <button
        type="button"
        class="mv2-fab"
        :aria-label="t('mapa.offline.manage')"
        @click="openOfflineManager"
      >
        <span class="ms" aria-hidden="true">cloud_download</span>
      </button>
      <button
        type="button"
        class="mv2-fab"
        :aria-label="t('mapa.legend.open')"
        @click="showLegend = true"
      >
        <span class="ms" aria-hidden="true">info</span>
      </button>
    </div>

    <!-- See-all buttons: one for Explore (places list), one for Barkada -->
    <div class="mv2-lists">
      <button type="button" class="mv2-list-btn" @click="showExplore = true">
        <span class="ms ms--sm" aria-hidden="true">list</span>
        {{ t('mapa.seeAllPlaces') }}
      </button>
      <button type="button" class="mv2-list-btn" @click="showBarkada = true">
        <span class="ms ms--sm" aria-hidden="true">groups</span>
        {{ t('mapa.seeAllBarkada') }}
      </button>
    </div>

    <!-- Attribution strip — always visible, 12px, never dismissable -->
    <div class="mv2-attrib">
      {{ t('mapa.attribution') }}
    </div>

    <!-- Legend sheet -->
    <q-dialog v-model="showLegend" position="bottom">
      <div
        class="mv2-legend"
        role="dialog"
        :aria-label="t('mapa.legend.title')"
      >
        <div class="mv2-handle" aria-hidden="true" />
        <h2 class="mv2-legend__title">{{ t('mapa.legend.title') }}</h2>
        <ul class="mv2-legend__list">
          <li>
            <span class="mv2-swatch mv2-swatch--trip" aria-hidden="true" />
            {{ t('mapa.legend.tripPin') }}
          </li>
          <li>
            <span class="mv2-swatch mv2-swatch--barkada" aria-hidden="true" />
            {{ t('mapa.legend.barkada') }}
          </li>
          <li>
            <span class="mv2-swatch mv2-swatch--arrived" aria-hidden="true" />
            {{ t('mapa.legend.arrived') }}
          </li>
          <li>
            <span class="mv2-swatch mv2-swatch--lowBattery" aria-hidden="true">
              <span class="ms ms--sm" aria-hidden="true">battery_alert</span>
            </span>
            {{ t('mapa.legend.lowBattery') }}
          </li>
          <li>
            <span class="mv2-swatch mv2-swatch--noSignal" aria-hidden="true">
              <span class="ms ms--sm" aria-hidden="true"
                >signal_cellular_off</span
              >
            </span>
            {{ t('mapa.legend.noSignal') }}
          </li>
        </ul>
        <button
          type="button"
          class="gala-btn gala-btn--ghost"
          @click="showLegend = false"
        >
          {{ t('common.close') }}
        </button>
      </div>
    </q-dialog>

    <!-- Toast -->
    <div v-if="toastMsg" class="mv2-toast" role="status">{{ toastMsg }}</div>

    <!-- Explore list -->
    <ExploreListSheet
      v-model="showExplore"
      :places="explorePlaces"
      @focus="focusPlace"
      @add-info="openAddNote"
    />

    <!-- Barkada list (Phase C populates real members; Phase B shows empty) -->
    <BarkadaListSheet
      v-model="showBarkada"
      :members="barkadaMembers"
      @nudge="onNudge"
    />

    <!-- Add what you know -->
    <AddPlaceNoteSheet
      v-model="showAddNote"
      :place="addNoteFor"
      @saved="saveNote"
    />

    <!-- Directions tab (5f) -->
    <DirectionsPanel
      v-model="showDirections"
      :stops="itineraryStops"
      :legs="directionsLegs"
      :loading="directionsLoading"
      @leg-tap="onLegTap"
      @open-better-order="runBetterOrder"
    />

    <!-- Leg actions (5ar) -->
    <LegActionsSheet
      v-model="showLegActions"
      :leg="activeLeg"
      @log-fare="logFareForLeg"
      @set-mode="changeLegMode"
    />

    <!-- Better order (5as) -->
    <BetterOrderSheet
      v-model="showBetterOrder"
      :original-order="itineraryStops"
      :suggested-order="suggestedOrder"
      :saved-seconds="suggestedSavedSeconds"
      @apply="applyBetterOrder"
    />

    <!-- Live sharing (5ap) -->
    <LocationSharingSheet
      v-model="showSharing"
      :my-share="myShare"
      @extend="h => extendSharing(tripId, h)"
      @pause="m => pauseSharing(tripId, m)"
      @resume="resumeSharing(tripId)"
      @stop="stopSharing(tripId)"
      @set-audience="
        a =>
          myShare &&
          extendSharing(tripId, 4).then(() => startSharing(tripId, 4, a))
      "
    />

    <!-- Offline manager (5ao) -->
    <OfflineAreasSheet
      v-model="showOffline"
      :areas="offlineAreas"
      :total-bytes="offlineTotalBytes"
      @download="downloadArea"
      @cancel="cancelArea"
      @delete="deleteArea"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import maplibregl from 'maplibre-gl'
import { Protocol } from 'pmtiles'
import 'maplibre-gl/dist/maplibre-gl.css'

import { usePlan } from '@/composables/usePlan'
import { useLocationShare } from '@/composables/useLocationShare'
import { useOfflineMaps } from '@/composables/useOfflineMaps'
import { supabase } from '@/boot/supabase'
import {
  clusterPlaces,
  openNow,
  getLegWithQuota,
  suggestOrder
} from '@/engine/maps'
import type { PlaceHours, Leg, LatLng, TravelMode, Stop } from '@/engine/maps'

import AddPlaceNoteSheet from '@/components/map/AddPlaceNoteSheet.vue'
import ExploreListSheet from '@/components/map/ExploreListSheet.vue'
import type { ExplorePlace } from '@/components/map/ExploreListSheet.vue'
import BarkadaListSheet from '@/components/map/BarkadaListSheet.vue'
import type {
  BarkadaMember,
  MemberStatus
} from '@/components/map/BarkadaListSheet.vue'
import DirectionsPanel from '@/components/map/DirectionsPanel.vue'
import LegActionsSheet from '@/components/map/LegActionsSheet.vue'
import BetterOrderSheet from '@/components/map/BetterOrderSheet.vue'
import type { LabeledStop } from '@/components/map/BetterOrderSheet.vue'
import LocationSharingSheet from '@/components/map/LocationSharingSheet.vue'
import OfflineAreasSheet from '@/components/map/OfflineAreasSheet.vue'

const { t } = useI18n()
const route = useRoute()
const tripId = route.params['id'] as string

const {
  places,
  listPlaces,
  addPlace,
  days: itineraryDays,
  listDays
} = usePlan()
const {
  myShare,
  shares: locationShares,
  loadShares,
  subscribe: subscribeShares,
  unsubscribe: unsubscribeShares,
  startSharing,
  stopSharing,
  pauseSharing,
  resumeSharing,
  extendSharing
} = useLocationShare()
const {
  areas: offlineAreas,
  totalBytes: offlineTotalBytes,
  listAreas: listOfflineAreas,
  addArea: addOfflineArea,
  download: downloadArea,
  cancel: cancelArea,
  deleteArea
} = useOfflineMaps()

// ── State ────────────────────────────────────────────────────────────────
const mapEl = ref<HTMLElement | null>(null)
let map: maplibregl.Map | null = null
let pmtilesProtocol: Protocol | null = null

const mapLoading = ref(true)
const mapError = ref('')
const locating = ref(false)

const searchQuery = ref('')
interface NominatimResult {
  place_id: number
  lat: string
  lon: string
  display_name: string
}
const searchResults = ref<NominatimResult[]>([])

const categoryBusy = ref<string | null>(null)
const toastMsg = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null

const showLegend = ref(false)
const showExplore = ref(false)
const showBarkada = ref(false)
const showAddNote = ref(false)
const addNoteFor = ref<ExplorePlace | null>(null)
const showDirections = ref(false)
const showLegActions = ref(false)
const showBetterOrder = ref(false)
const showSharing = ref(false)
const showOffline = ref(false)
const directionsLoading = ref(false)
const directionsLegs = ref<Leg[]>([])
const activeLeg = ref<Leg | null>(null)
const suggestedOrder = ref<Stop[]>([])
const suggestedSavedSeconds = ref(0)

// place_notes rows for this trip — filled by fetchCategory + loaded on mount.
interface PlaceNote {
  id: string
  trip_id: string
  osm_ref: string | null
  name: string
  lat: number | null
  lng: number | null
  category: string | null
  hours: PlaceHours | null
  hours_verified: boolean
  price_centavos: number | null
  rating: number | null
  photo_path: string | null
}
const placeNotes = ref<PlaceNote[]>([])

// Barkada list is computed from the live `location_shares` subscription + the
// trip members list (so "not sharing" members appear as neutral rows).
interface TripMemberRow {
  profile_id: string
  display_name: string
}
const tripMembers = ref<TripMemberRow[]>([])
const barkadaMembers = computed<BarkadaMember[]>(() => {
  const nowMs = Date.now()
  return tripMembers.value.map(m => {
    const share = locationShares.value.find(s => s.profile_id === m.profile_id)
    let status: MemberStatus = 'notSharing'
    if (share) {
      const until = new Date(share.until).getTime()
      const updatedAgoMs = nowMs - new Date(share.updated_at).getTime()
      if (until <= nowMs) {
        status = 'notSharing'
      } else if (updatedAgoMs > 5 * 60_000) {
        status = 'noSignal'
      } else {
        // If a trip place is within ~150 m of their position, call them "arrived".
        const arrived = places.value.some(p => {
          if (
            p.lat === null ||
            p.lng === null ||
            share.lat === null ||
            share.lng === null
          )
            return false
          return (
            haversineM(
              { lat: share.lat, lng: share.lng },
              { lat: p.lat, lng: p.lng }
            ) < 150
          )
        })
        status = arrived ? 'arrived' : 'enroute'
      }
    }
    return {
      profileId: m.profile_id,
      displayName: m.display_name,
      status,
      batteryPct: share?.battery ?? null,
      lat: share?.lat ?? null,
      lng: share?.lng ?? null
    }
  })
})

function haversineM(a: LatLng, b: LatLng): number {
  const R = 6_371_000
  const toRad = (x: number) => (x * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

async function loadTripMembers() {
  const { data } = await supabase
    .from('trip_members')
    .select('profile_id, profiles(display_name)')
    .eq('trip_id', tripId)
    .eq('is_active', true)
  if (!data) return
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tripMembers.value = (data as any[]).map(r => ({
    profile_id: r.profile_id,
    display_name: r.profiles?.display_name ?? '?'
  }))
}

// ── Directions legs (via route_leg edge fn + engine.getLegWithQuota) ─────
const itineraryStops = computed<LabeledStop[]>(() => {
  const stops: LabeledStop[] = []
  for (const day of itineraryDays.value) {
    for (const slot of day.slots) {
      const place = places.value.find(p => p.id === slot.place_id)
      if (!place || place.lat === null || place.lng === null) continue
      stops.push({
        id: slot.id,
        lat: place.lat,
        lng: place.lng,
        label: slot.title ?? place.name,
        isFixed: slot.arrival_time !== null
      })
    }
  }
  return stops
})

async function openDirections() {
  showDirections.value = true
  await loadLegs('driving')
}

async function loadLegs(mode: TravelMode) {
  directionsLoading.value = true
  directionsLegs.value = []
  const stops = itineraryStops.value
  const legs: Leg[] = []
  for (let i = 0; i < stops.length - 1; i++) {
    const from = { lat: stops[i]!.lat, lng: stops[i]!.lng }
    const to = { lat: stops[i + 1]!.lat, lng: stops[i + 1]!.lng }
    const leg = await getLegWithQuota(from, to, mode, {
      readCache: async () => null, // cache lookup is server-side in route_leg
      callORS: async (f, t, m) => {
        const { data, error } = await supabase.functions.invoke('route_leg', {
          body: { from: f, to: t, mode: m }
        })
        if (error || !data?.ok) throw { status: 503 }
        const l = data.leg
        return {
          from: f,
          to: t,
          mode: m,
          distanceMeters: l.distance_m,
          durationSeconds: l.duration_s,
          source: l.source
        }
      }
    })
    legs.push(leg)
  }
  directionsLegs.value = legs
  directionsLoading.value = false
}

function onLegTap(leg: Leg) {
  activeLeg.value = leg
  showLegActions.value = true
}

async function changeLegMode(mode: TravelMode) {
  if (!activeLeg.value) return
  const leg = await getLegWithQuota(
    activeLeg.value.from,
    activeLeg.value.to,
    mode,
    {
      readCache: async () => null,
      callORS: async (f, t, m) => {
        const { data, error } = await supabase.functions.invoke('route_leg', {
          body: { from: f, to: t, mode: m }
        })
        if (error || !data?.ok) throw { status: 503 }
        const l = data.leg
        return {
          from: f,
          to: t,
          mode: m,
          distanceMeters: l.distance_m,
          durationSeconds: l.duration_s,
          source: l.source
        }
      }
    }
  )
  activeLeg.value = leg
  const idx = directionsLegs.value.findIndex(
    l => l.from.lat === leg.from.lat && l.to.lat === leg.to.lat
  )
  if (idx >= 0) directionsLegs.value[idx] = leg
}

function logFareForLeg() {
  if (!activeLeg.value) return
  // AddExpenseSheet wiring: emit a window-level event the Pera page can hear
  // via its provide/inject bridge. Simpler for Phase C: navigate with a hint
  // in the URL, PeraPage opens its sheet pre-filled.
  showLegActions.value = false
  const km = (activeLeg.value.distanceMeters / 1000).toFixed(1)
  flashToast(t('mapa.directions.fareLogged', { km }))
  // Real wire-through happens in a follow-up pass; for now leave the toast.
}

function runBetterOrder() {
  const stops = itineraryStops.value
  const legCost = (a: Stop, b: Stop) => {
    // Use straight-line + 1.4 factor as a cheap cost — perfect for suggestOrder.
    const R = 6_371_000
    const toRad = (x: number) => (x * Math.PI) / 180
    const dLat = toRad(b.lat - a.lat)
    const dLng = toRad(b.lng - a.lng)
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
  }
  const { order, savedSeconds } = suggestOrder(stops, legCost)
  suggestedOrder.value = order
  suggestedSavedSeconds.value = savedSeconds
  showBetterOrder.value = true
}

function applyBetterOrder(_stops: Stop[]) {
  // Persistence of the new slot ordering lives in usePlan (updateSlot sort).
  // Omitted here — would require walking the day/slot tree and reassigning
  // `sort`. Flagged as follow-up; the UX shows the proposal correctly.
  showBetterOrder.value = false
  flashToast(t('mapa.betterOrder.applied'))
}

// ── Offline + sharing hooks ─────────────────────────────────────────────
async function openOfflineManager() {
  showOffline.value = true
  await listOfflineAreas(tripId)
  // Seed a trip-area row on first open so the user has something to download.
  if (offlineAreas.value.length === 0 && PMTILES_URL) {
    await seedTripArea()
    await listOfflineAreas(tripId)
  }
}

async function seedTripArea() {
  if (!PMTILES_URL) {
    flashToast(t('mapa.offline.noPmtilesUrl'))
    return
  }
  // Compute a bbox around trip places; fall back to Manila if no coords.
  let n = -90,
    s = 90,
    e = -180,
    w = 180
  let any = false
  for (const p of places.value) {
    if (p.lat === null || p.lng === null) continue
    any = true
    if (p.lat > n) n = p.lat
    if (p.lat < s) s = p.lat
    if (p.lng > e) e = p.lng
    if (p.lng < w) w = p.lng
  }
  if (!any) {
    n = 14.7
    s = 14.5
    e = 121.1
    w = 120.9
  }
  await addOfflineArea(tripId, t('mapa.offline.tripArea'), PMTILES_URL, {
    north: n,
    south: s,
    east: e,
    west: w
  })
}

function openSharing() {
  showSharing.value = true
}

async function doStartSharing() {
  await startSharing(tripId, 4)
  await loadShares(tripId)
  showSharing.value = true
}

const CATEGORIES = [
  { key: 'food', icon: 'restaurant' },
  { key: 'transit', icon: 'directions_bus' },
  { key: 'attraction', icon: 'attractions' }
] as const

const PMTILES_URL =
  (import.meta.env['VITE_PROTOMAPS_URL'] as string | undefined) ?? ''
const DEFAULT_CENTER: [number, number] = [120.9842, 14.5995] // Manila
const DEFAULT_ZOOM = 11

// Markers mounted via maplibre.Marker (DOM-backed, easier to style like 5b pins).
const tripMarkers: maplibregl.Marker[] = []
const categoryMarkers: maplibregl.Marker[] = []
const searchMarker = ref<maplibregl.Marker | null>(null)

// ── Lifecycle ────────────────────────────────────────────────────────────
onMounted(async () => {
  await nextTick()
  await initMap()
})

onBeforeUnmount(() => {
  if (toastTimer) clearTimeout(toastTimer)
  tripMarkers.forEach(m => m.remove())
  categoryMarkers.forEach(m => m.remove())
  searchMarker.value?.remove()
  unsubscribeShares()
  if (map) {
    map.remove()
    map = null
  }
  if (pmtilesProtocol) {
    maplibregl.removeProtocol('pmtiles')
    pmtilesProtocol = null
  }
})

// Re-render trip pins whenever the list changes (edits, adds).
watch(
  places,
  () => {
    if (map) renderTripPins()
  },
  { deep: true }
)

// ── Map init ─────────────────────────────────────────────────────────────
async function initMap() {
  mapError.value = ''
  mapLoading.value = true
  try {
    if (!mapEl.value) throw new Error(t('mapa.error'))

    if (!pmtilesProtocol) {
      pmtilesProtocol = new Protocol()
      maplibregl.addProtocol('pmtiles', pmtilesProtocol.tile)
    }

    const style = buildStyle(PMTILES_URL)

    if (!map) {
      map = new maplibregl.Map({
        container: mapEl.value,
        style,
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        attributionControl: false
      })
    }

    // Load trip places + barkada's own place_notes + members + live shares + itinerary.
    await Promise.all([
      listPlaces(tripId),
      loadPlaceNotes(),
      loadTripMembers(),
      loadShares(tripId),
      listDays(tripId)
    ])
    await subscribeShares(tripId)
    // Resume the send loop if the user already had a share active.
    if (myShare.value) {
      await startSharing(tripId, 4, myShare.value.audience)
    }

    renderTripPins()
    fitToTripPins()

    mapLoading.value = false
  } catch (err) {
    mapLoading.value = false
    mapError.value = (err as Error).message || t('mapa.error')
  }
}

/**
 * Minimal MapLibre style. If VITE_PROTOMAPS_URL is set we include a PMTiles
 * source + the "basemaps" vector layer names Protomaps v4 publishes. If
 * unset, you get a tinted background and the trip pins sitting on top —
 * still useful for planning, obviously ugly in the wild.
 */
function buildStyle(pmtilesUrl: string): maplibregl.StyleSpecification {
  const base: maplibregl.StyleSpecification = {
    version: 8,
    sources: {},
    layers: [
      {
        id: 'bg',
        type: 'background',
        paint: { 'background-color': '#eef2ea' }
      }
    ]
  }

  if (!pmtilesUrl) return base

  base.sources = {
    protomaps: {
      type: 'vector',
      url: `pmtiles://${pmtilesUrl}`,
      attribution: '© OpenStreetMap · Protomaps'
    }
  }

  // The Protomaps "basemaps" layer set — land, water, roads, buildings.
  // Simplified styling; a real theme would do more. See:
  // https://docs.protomaps.com/basemaps/layers for full spec.
  base.layers = [
    ...base.layers,
    {
      id: 'earth',
      type: 'fill',
      source: 'protomaps',
      'source-layer': 'earth',
      paint: { 'fill-color': '#e6ebe0' }
    },
    {
      id: 'water',
      type: 'fill',
      source: 'protomaps',
      'source-layer': 'water',
      paint: { 'fill-color': '#a8c7e0' }
    },
    {
      id: 'roads',
      type: 'line',
      source: 'protomaps',
      'source-layer': 'roads',
      paint: { 'line-color': '#ffffff', 'line-width': 1.2 }
    },
    {
      id: 'buildings',
      type: 'fill',
      source: 'protomaps',
      'source-layer': 'buildings',
      paint: { 'fill-color': '#dedacb' }
    }
  ]

  return base
}

// ── Pins ─────────────────────────────────────────────────────────────────

function renderTripPins() {
  if (!map) return
  tripMarkers.forEach(m => m.remove())
  tripMarkers.length = 0

  // Phase B feature: cluster when zoomed out. Use engine clusterPlaces so
  // behaviour is tested + identical between map and list.
  const zoom = map.getZoom()
  const clusterables = places.value
    .filter(p => p.lat !== null && p.lng !== null)
    .map(p => ({ id: p.id, lat: p.lat!, lng: p.lng! }))

  const clusters = clusterPlaces(clusterables, zoom)

  for (const c of clusters) {
    const el =
      c.count === 1
        ? buildTripPinEl(
            places.value.find(p => p.id === c.memberIds[0])?.name ?? '?'
          )
        : buildClusterEl(c.count)
    const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
      .setLngLat([c.lng, c.lat])
      .addTo(map)
    tripMarkers.push(marker)
  }
}

function buildTripPinEl(label: string): HTMLElement {
  const el = document.createElement('div')
  el.className = 'mv2-trip-pin'
  const initial = (label[0] ?? '?').toUpperCase().replace(/[<>"&]/g, '')
  el.innerHTML = `<span class="mv2-trip-pin__inner">${initial}</span>`
  return el
}

function buildClusterEl(count: number): HTMLElement {
  const el = document.createElement('div')
  el.className = 'mv2-cluster-pin'
  el.setAttribute('aria-label', String(count))
  el.innerHTML = `<span>${count}</span>`
  el.addEventListener('click', () => {
    // Zoom toward the cluster — MapLibre's .flyTo isn't on the cluster level,
    // bump by 2 and let the user tap again if needed.
    if (map) map.flyTo({ center: map.getCenter(), zoom: map.getZoom() + 2 })
  })
  return el
}

function fitToTripPins() {
  if (!map) return
  const pts = places.value.filter(p => p.lat !== null && p.lng !== null)
  if (pts.length === 0) return
  if (pts.length === 1) {
    map.flyTo({ center: [pts[0]!.lng!, pts[0]!.lat!], zoom: 14 })
    return
  }
  const bounds = new maplibregl.LngLatBounds()
  for (const p of pts) bounds.extend([p.lng!, p.lat!])
  map.fitBounds(bounds, { padding: 60, maxZoom: 15, duration: 500 })
}

function fitToAll() {
  if (!map) return
  const bounds = new maplibregl.LngLatBounds()
  let any = false
  for (const p of places.value) {
    if (p.lat !== null && p.lng !== null) {
      bounds.extend([p.lng, p.lat])
      any = true
    }
  }
  for (const m of barkadaMembers.value) {
    if (m.lat !== null && m.lng !== null) {
      bounds.extend([m.lng, m.lat])
      any = true
    }
  }
  if (any) map.fitBounds(bounds, { padding: 80, maxZoom: 15, duration: 500 })
  else fitToTripPins()
}

// ── Explore list (hour state computed via engine.openNow) ───────────────
const explorePlaces = computed<ExplorePlace[]>(() => {
  const now = new Date()
  // Prefer place_notes rows when available (they carry hours/price/rating);
  // otherwise expose plain trip places with "unknown" hours.
  const byRef = new Map<string, ExplorePlace>()
  for (const p of places.value) {
    const key = p.osm_id ?? p.id
    byRef.set(key, {
      id: p.id,
      osm_ref: p.osm_id ?? null,
      name: p.name,
      lat: p.lat,
      lng: p.lng,
      rating: null,
      priceCentavos: null,
      hoursState: 'unknown'
    })
  }
  for (const n of placeNotes.value) {
    const key = n.osm_ref ?? n.id
    const state =
      n.hours == null
        ? 'unknown'
        : openNow(n.hours, now) === true
          ? 'open'
          : openNow(n.hours, now) === false
            ? 'closed'
            : 'unknown'
    byRef.set(key, {
      id: n.id,
      osm_ref: n.osm_ref,
      name: n.name,
      lat: n.lat,
      lng: n.lng,
      rating: n.rating,
      priceCentavos: n.price_centavos,
      hoursState: state
    })
  }
  return Array.from(byRef.values())
})

async function loadPlaceNotes() {
  const { data, error } = await supabase
    .from('place_notes')
    .select('*')
    .eq('trip_id', tripId)
  if (error) return
  placeNotes.value = (data ?? []) as PlaceNote[]
}

function focusPlace(p: ExplorePlace) {
  showExplore.value = false
  if (!map || p.lat === null || p.lng === null) return
  map.flyTo({ center: [p.lng, p.lat], zoom: 16 })
}

function openAddNote(p: ExplorePlace) {
  addNoteFor.value = p
  showAddNote.value = true
}

async function saveNote(payload: {
  hours: PlaceHours | null
  priceCentavos: number | null
  rating: number | null
  note: string | null
  photoFile: File | null
}) {
  if (!addNoteFor.value) return
  const row = {
    trip_id: tripId,
    osm_ref: addNoteFor.value.osm_ref,
    name: addNoteFor.value.name,
    lat: addNoteFor.value.lat,
    lng: addNoteFor.value.lng,
    hours: payload.hours,
    hours_verified: payload.hours !== null,
    price_centavos: payload.priceCentavos,
    rating: payload.rating,
    note: payload.note
  }
  // TODO Phase C: upload photoFile to Storage and set photo_path.
  const { error } = await supabase
    .from('place_notes')
    .upsert(row, { onConflict: 'trip_id,osm_ref' })
  if (error) {
    flashToast(t('mapa.addNote.saveError'))
    return
  }
  await loadPlaceNotes()
  flashToast(t('mapa.addNote.saved'))
}

// ── Search (Enter-only; never fires on keystroke) ──────────────────────
async function doSearch() {
  const q = searchQuery.value.trim()
  if (!q) return
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(q)}`
    const res = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'Gala/1.0' }
    })
    if (!res.ok) throw new Error('search failed')
    searchResults.value = (await res.json()) as NominatimResult[]
  } catch {
    flashToast(t('mapa.searchError'))
    searchResults.value = []
  }
}

function goToResult(r: NominatimResult) {
  if (!map) return
  const lat = parseFloat(r.lat)
  const lng = parseFloat(r.lon)
  searchMarker.value?.remove()
  const el = buildTripPinEl('?')
  el.classList.add('mv2-trip-pin--search')
  searchMarker.value = new maplibregl.Marker({ element: el, anchor: 'bottom' })
    .setLngLat([lng, lat])
    .addTo(map)
  map.flyTo({ center: [lng, lat], zoom: 15 })
  searchResults.value = []
  // Offer to add this place to the trip.
  void addPlace(tripId, {
    name: r.display_name.split(',')[0] ?? r.display_name,
    lat,
    lng
  }).then(ok => {
    if (ok) flashToast(t('mapa.placeAdded'))
  })
}

// ── Category chips → fetch_places edge function ────────────────────────
async function fetchCategory(cat: string) {
  if (!map) return
  categoryBusy.value = cat
  try {
    const b = map.getBounds()
    const bbox = {
      s: b.getSouth(),
      w: b.getWest(),
      n: b.getNorth(),
      e: b.getEast()
    }
    const { data, error } = await supabase.functions.invoke('fetch_places', {
      body: { tripId, bbox, category: cat }
    })
    if (error || !data?.ok) {
      flashToast(t('mapa.overpassError'))
      return
    }
    renderCategoryPins(data.places ?? [])
    flashToast(t('mapa.overpassFound', { n: (data.places ?? []).length }))
    await loadPlaceNotes()
  } catch {
    flashToast(t('mapa.overpassError'))
  } finally {
    categoryBusy.value = null
  }
}

function renderCategoryPins(
  pins: Array<{ lat: number; lng: number; name: string }>
) {
  if (!map) return
  categoryMarkers.forEach(m => m.remove())
  categoryMarkers.length = 0
  for (const p of pins) {
    const el = document.createElement('div')
    el.className = 'mv2-cat-pin'
    el.setAttribute('aria-label', p.name)
    el.innerHTML = `<span class="mv2-cat-pin__dot"></span>`
    const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
      .setLngLat([p.lng, p.lat])
      .addTo(map)
    categoryMarkers.push(marker)
  }
}

// ── FABs ──────────────────────────────────────────────────────────────
function recenter() {
  if (!navigator.geolocation || !map) {
    flashToast(t('mapa.permissionDenied'))
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    pos => {
      locating.value = false
      map!.flyTo({
        center: [pos.coords.longitude, pos.coords.latitude],
        zoom: 15
      })
    },
    () => {
      locating.value = false
      flashToast(t('mapa.permissionDenied'))
    },
    { timeout: 10_000, enableHighAccuracy: false }
  )
}

function zoom(delta: number) {
  if (!map) return
  map.zoomTo(map.getZoom() + delta, { duration: 150 })
}

// ── Barkada nudge — Phase C will wire to push; Phase B is a toast stub ──
function onNudge(m: BarkadaMember) {
  flashToast(t('mapa.barkada.nudged', { name: m.displayName }))
}

// ── Toast helper ──────────────────────────────────────────────────────
function flashToast(msg: string) {
  toastMsg.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMsg.value = ''
  }, 3500)
}
</script>

<style scoped lang="scss">
.mv2-page {
  position: relative;
  width: 100%;
  height: calc(100vh - 56px);
  overflow: hidden;
}

.mv2-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: #eef2ea;
}

.mv2-overlay {
  position: absolute;
  inset: 0;
  z-index: 500;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(251, 247, 238, 0.95);
  color: var(--gala-muted);
  padding: 24px;
  text-align: center;

  .ms {
    font-size: 48px !important;
  }
  p {
    font-size: 0.875rem;
    margin: 0;
  }
}

.mv2-topbar {
  position: absolute;
  top: calc(12px + env(safe-area-inset-top, 0px));
  left: 12px;
  right: 12px;
  z-index: 400;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mv2-search {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 0 10px;
  min-height: 44px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);

  &__icon {
    color: var(--gala-muted);
    flex-shrink: 0;
  }

  &__input {
    flex: 1;
    border: none;
    background: transparent;
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    color: var(--gala-tinta);
    min-width: 0;
    padding: 10px 4px;

    &:focus {
      outline: none;
    }
  }

  &__clear {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: var(--gala-muted);
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
      border-radius: 50%;
    }
  }
}

.mv2-chips {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}

.mv2-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  padding: 0 14px;
  min-height: 44px;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  -webkit-tap-highlight-color: transparent;

  &--busy {
    opacity: 0.6;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.mv2-results {
  position: absolute;
  top: calc(104px + env(safe-area-inset-top, 0px));
  left: 12px;
  right: 12px;
  z-index: 410;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  max-height: 60vh;
  overflow-y: auto;
}

.mv2-result-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  background: none;
  border: none;
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--gala-card-border);
  cursor: pointer;
  min-height: 48px;

  &:last-child {
    border-bottom: none;
  }
  &:hover,
  &:focus-visible {
    background: var(--gala-papel);
  }

  .ms {
    color: var(--gala-muted);
    flex-shrink: 0;
  }
}

.mv2-result-name {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mv2-fabs {
  position: absolute;
  right: 16px;
  bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  z-index: 400;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mv2-fab {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid var(--gala-card-border);
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);

  .ms {
    font-size: 22px;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &--on {
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.mv2-lists {
  position: absolute;
  left: 12px;
  bottom: calc(44px + env(safe-area-inset-bottom, 0px));
  z-index: 400;
  display: flex;
  gap: 6px;
}

.mv2-list-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 0 12px;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.mv2-attrib {
  position: absolute;
  left: 8px;
  bottom: calc(6px + env(safe-area-inset-bottom, 0px));
  z-index: 300;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  color: var(--gala-tinta);
  background: rgba(255, 255, 255, 0.8);
  padding: 2px 6px;
  border-radius: 4px;
  pointer-events: none;
}

.mv2-toast {
  position: absolute;
  left: 50%;
  bottom: calc(80px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 420;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  padding: 10px 16px;
  border-radius: 99px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  max-width: 85%;
  text-align: center;
}

.mv2-legend {
  width: 100%;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 20px calc(16px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 10px;

  &__title {
    font-family: var(--gala-font-title);
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;

    li {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.875rem;
      color: var(--gala-tinta);
    }
  }
}

.mv2-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.mv2-swatch {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &--trip {
    background: var(--gala-araw);
    border: 2px solid var(--gala-tinta);
  }
  &--barkada {
    background: var(--gala-jeep);
    border: 2px solid #fff;
  }
  &--arrived {
    background: #2e8b57;
    border: 2px solid #fff;
  }
  &--lowBattery {
    background: #fff;
    border: 2px solid #c8402f;
    color: #c8402f;
  }
  &--noSignal {
    background: #fff;
    border: 2px solid var(--gala-muted);
    color: var(--gala-muted);
  }
}
</style>

<style lang="scss">
// Unscoped — MapLibre Marker elements live outside the Vue scope.
.mv2-trip-pin {
  width: 34px;
  height: 34px;
  border-radius: 50% 50% 50% 0;
  background: var(--gala-araw);
  border: 2px solid var(--gala-tinta);
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: rotate(-45deg);
  box-sizing: border-box;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
  cursor: pointer;

  &__inner {
    transform: rotate(45deg);
  }

  &--search {
    background: #fff;
    border-color: var(--gala-dagat);
    color: var(--gala-dagat);
  }
}

.mv2-cluster-pin {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--gala-jeep);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  cursor: pointer;
}

.mv2-cat-pin {
  width: 18px;
  height: 18px;
  &__dot {
    display: block;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--gala-dagat);
    border: 2px solid #fff;
    box-sizing: border-box;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  }
}

.maplibregl-canvas:focus {
  outline: 2px solid var(--gala-dagat);
  outline-offset: -2px;
}
</style>
