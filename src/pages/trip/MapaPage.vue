<template>
  <q-page class="mapa-page">
    <!-- Map container (Leaflet mounts here) -->
    <div
      ref="mapEl"
      class="mapa-canvas"
      role="application"
      :aria-label="t('mapa.title')"
    />

    <!-- Loading overlay -->
    <div
      v-if="mapLoading"
      class="mapa-overlay mapa-overlay--center"
      aria-busy="true"
    >
      <span class="ms ms--lg" aria-hidden="true">hourglass_empty</span>
      <p>{{ t('mapa.loading') }}</p>
    </div>

    <!-- Error overlay -->
    <div
      v-else-if="mapError"
      class="mapa-overlay mapa-overlay--center"
      role="alert"
    >
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ mapError }}</p>
      <button type="button" class="gala-btn gala-btn--outline" @click="initMap">
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Top search / nearby bar -->
    <div v-if="!mapError" class="mapa-topbar">
      <div class="mapa-search">
        <span class="ms ms--sm mapa-search__icon" aria-hidden="true"
          >search</span
        >
        <input
          v-model="searchQuery"
          type="search"
          class="mapa-search__input"
          :placeholder="t('mapa.searchPlaceholder')"
          :aria-label="t('mapa.searchPlaceholder')"
          @keydown.enter.prevent="doNominatimSearch"
        />
        <button
          v-if="searchQuery"
          type="button"
          class="mapa-search__clear"
          :aria-label="t('common.close')"
          @click="
            searchQuery = '';
            searchResults = []
          "
        >
          <span class="ms ms--sm" aria-hidden="true">close</span>
        </button>
      </div>

      <div class="mapa-chips" role="group" :aria-label="t('mapa.searchNearby')">
        <button
          v-for="cat in CATEGORIES"
          :key="cat.key"
          type="button"
          class="mapa-chip"
          :class="{ 'mapa-chip--loading': overpassBusy === cat.key }"
          :disabled="overpassBusy !== null"
          @click="doOverpass(cat.key)"
        >
          <span class="ms ms--sm" aria-hidden="true">{{ cat.icon }}</span>
          {{ t(`mapa.category.${cat.key}`) }}
        </button>
      </div>
    </div>

    <!-- Nominatim search results dropdown -->
    <div v-if="searchResults.length > 0" class="mapa-results" role="listbox">
      <button
        v-for="r in searchResults"
        :key="r.place_id"
        type="button"
        class="mapa-result-row"
        role="option"
        @click="goToResult(r)"
      >
        <span class="ms ms--sm" aria-hidden="true">place</span>
        <span class="mapa-result-name">{{ r.display_name }}</span>
      </button>
    </div>

    <!-- Floating action buttons -->
    <div class="mapa-fabs">
      <button
        type="button"
        class="mapa-fab"
        :aria-label="t('mapa.locateMe')"
        :disabled="locating"
        @click="locateMe"
      >
        <span class="ms" aria-hidden="true">{{
          locating ? 'hourglass_empty' : 'my_location'
        }}</span>
      </button>
      <button
        type="button"
        class="mapa-fab mapa-fab--sos"
        :aria-label="t('mapa.sos.button')"
        @click="showSosSheet = true"
      >
        <span class="ms" aria-hidden="true">sos</span>
      </button>
    </div>

    <!-- Overpass empty-result toast -->
    <div v-if="overpassMsg" class="mapa-toast" role="status">{{
      overpassMsg
    }}</div>

    <!-- Add place sheet -->
    <q-dialog v-model="showAddPlaceSheet">
      <div class="mapa-sheet" role="dialog" :aria-label="t('mapa.addPlace')">
        <div class="mapa-sheet__handle" aria-hidden="true" />
        <h2 class="mapa-sheet__heading">{{ t('mapa.addPlace') }}</h2>

        <label class="mapa-label" for="place-name">{{
          t('mapa.placeName')
        }}</label>
        <input
          id="place-name"
          v-model="addForm.name"
          type="text"
          class="mapa-input"
          :placeholder="t('mapa.placeNamePlaceholder')"
          :disabled="adding"
        />

        <p v-if="addForm.lat !== null" class="mapa-coord">
          {{ addForm.lat.toFixed(4) }}, {{ addForm.lng?.toFixed(4) }}
        </p>

        <p v-if="addError" class="mapa-error" role="alert">{{ addError }}</p>

        <div class="mapa-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!addForm.name.trim() || adding"
            @click="doAddPlace"
          >
            {{ adding ? t('pera.addExpense.saving') : t('mapa.addToTrip') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            :disabled="adding"
            @click="showAddPlaceSheet = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>

    <!-- SOS sheet -->
    <q-dialog v-model="showSosSheet">
      <div
        class="mapa-sheet mapa-sheet--sos"
        role="dialog"
        :aria-label="t('mapa.sos.title')"
      >
        <div class="mapa-sheet__handle" aria-hidden="true" />
        <span class="ms ms--lg mapa-sos__icon" aria-hidden="true"
          >emergency</span
        >
        <h2 class="mapa-sheet__heading">{{ t('mapa.sos.title') }}</h2>
        <p class="mapa-sos__body">{{ t('mapa.sos.body') }}</p>

        <a href="tel:911" class="mapa-sos-btn mapa-sos-btn--primary">
          <span class="ms ms--sm" aria-hidden="true">call</span>
          {{ t('mapa.sos.call911') }}
        </a>
        <a href="tel:117" class="mapa-sos-btn mapa-sos-btn--secondary">
          <span class="ms ms--sm" aria-hidden="true">local_police</span>
          {{ t('mapa.sos.call117') }}
        </a>

        <button
          type="button"
          class="mapa-sos-btn mapa-sos-btn--share"
          :disabled="sharingLocation"
          @click="shareMyLocation"
        >
          <span class="ms ms--sm" aria-hidden="true">share_location</span>
          {{
            sharingLocation ? t('mapa.loading') : t('mapa.sos.shareLocation')
          }}
        </button>
        <p v-if="sosMsg" class="mapa-sos__msg" role="status">{{ sosMsg }}</p>

        <button
          type="button"
          class="gala-btn gala-btn--ghost"
          @click="showSosSheet = false"
        >
          {{ t('common.close') }}
        </button>
      </div>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { usePlan } from '@/composables/usePlan'
import { useLocation } from '@/composables/useLocation'

// Leaflet's default marker icon paths break under bundlers — provide inline SVG icons instead.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl

const { t } = useI18n()
const route = useRoute()
const tripId = route.params['id'] as string

const { places, listPlaces, addPlace } = usePlan()
const {
  activeSessions,
  positions,
  loadActiveSessions,
  subscribe: subscribeLocation,
  unsubscribe: unsubscribeLocation
} = useLocation()

// ── DOM / Leaflet refs ─────────────────────────────────────────────────────
const mapEl = ref<HTMLElement | null>(null)
let map: L.Map | null = null
const placeMarkerLayer: L.LayerGroup = L.layerGroup()
const overpassLayer: L.LayerGroup = L.layerGroup()
const searchMarkerLayer: L.LayerGroup = L.layerGroup()
const memberLayer: L.LayerGroup = L.layerGroup()
// Marker handle per profile_id so we can update position without flicker.
const memberMarkers = new Map<string, L.Marker>()

// ── State ────────────────────────────────────────────────────────────────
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

const overpassBusy = ref<string | null>(null)
const overpassMsg = ref('')
let overpassMsgTimer: ReturnType<typeof setTimeout> | null = null
// In-memory cache: overpass results per category per bbox-key
const overpassCache = new Map<string, OverpassElement[]>()

// Add-place sheet
const showAddPlaceSheet = ref(false)
const addForm = ref<{ name: string; lat: number | null; lng: number | null }>({
  name: '',
  lat: null,
  lng: null
})
const adding = ref(false)
const addError = ref('')

// SOS
const showSosSheet = ref(false)
const sharingLocation = ref(false)
const sosMsg = ref('')
let sosMsgTimer: ReturnType<typeof setTimeout> | null = null

// Nearby categories
const CATEGORIES = [
  {
    key: 'food',
    icon: 'restaurant',
    query: '["amenity"~"restaurant|cafe|fast_food|food_court"]'
  },
  {
    key: 'transit',
    icon: 'directions_bus',
    query:
      '["amenity"~"bus_station|ferry_terminal"]["public_transport"~"platform|station"]'
  },
  {
    key: 'attractions',
    icon: 'attractions',
    query: '["tourism"~"attraction|museum|viewpoint|gallery|zoo"]'
  }
] as const

// Default centre (Manila) — replaced when places or geolocation land
const DEFAULT_CENTRE: L.LatLngTuple = [14.5995, 120.9842]
const DEFAULT_ZOOM = 12

// ── Lifecycle ────────────────────────────────────────────────────────────

onMounted(async () => {
  await nextTick() // ensure q-page is in the DOM
  await initMap()
})

onBeforeUnmount(() => {
  unsubscribeLocation()
  memberMarkers.clear()
  if (map) {
    map.remove()
    map = null
  }
  if (overpassMsgTimer) clearTimeout(overpassMsgTimer)
  if (sosMsgTimer) clearTimeout(sosMsgTimer)
})

// Re-render / update member dots whenever a new broadcast arrives.
watch(
  positions,
  map2 => {
    if (!map) return
    for (const [profileId, pos] of Object.entries(map2)) {
      const name =
        activeSessions.value.find(s => s.profile_id === profileId)
          ?.display_name ?? '?'
      const existing = memberMarkers.get(profileId)
      if (existing) {
        existing.setLatLng([pos.lat, pos.lng])
        existing.setPopupContent(`<strong>${escapeHtml(name)}</strong>`)
      } else {
        const marker = L.marker([pos.lat, pos.lng], { icon: memberIcon(name) })
        marker.bindPopup(`<strong>${escapeHtml(name)}</strong>`)
        marker.addTo(memberLayer)
        memberMarkers.set(profileId, marker)
      }
    }
    // Remove markers for profiles that no longer have a session
    const activeIds = new Set(activeSessions.value.map(s => s.profile_id))
    for (const [id, marker] of memberMarkers) {
      if (!activeIds.has(id)) {
        memberLayer.removeLayer(marker)
        memberMarkers.delete(id)
      }
    }
  },
  { deep: true }
)

function memberIcon(label: string): L.DivIcon {
  const initial = (label[0] ?? '?').toUpperCase().replace(/[<>"&]/g, '')
  return L.divIcon({
    className: 'mapa-member-pin',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
    html: `<div class="mapa-member-pin__ring"></div><div class="mapa-member-pin__inner">${initial}</div>`
  })
}

function escapeHtml(s: string): string {
  return s.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

async function initMap() {
  mapError.value = ''
  mapLoading.value = true
  try {
    if (!mapEl.value) throw new Error(t('mapa.error'))

    if (!map) {
      map = L.map(mapEl.value, {
        zoomControl: false,
        attributionControl: true
      }).setView(DEFAULT_CENTRE, DEFAULT_ZOOM)

      L.control.zoom({ position: 'topright' }).addTo(map)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19
      }).addTo(map)

      placeMarkerLayer.addTo(map)
      overpassLayer.addTo(map)
      searchMarkerLayer.addTo(map)
      memberLayer.addTo(map)

      // Long-press on map → add place at that spot
      map.on('contextmenu', (e: L.LeafletMouseEvent) =>
        openAddPlaceAt(e.latlng)
      )
    }

    // Load trip places
    await listPlaces(tripId)
    renderPlaces()
    fitBoundsToPlaces()

    // Live location: subscribe (watch others) + load session list.
    // Our own position is only broadcast if the user turned sharing on in TripPage.
    await loadActiveSessions(tripId)
    await subscribeLocation(tripId)

    mapLoading.value = false
  } catch (err) {
    mapLoading.value = false
    mapError.value = (err as Error).message || t('mapa.error')
  }
}

// ── Render places ────────────────────────────────────────────────────────

function renderPlaces() {
  placeMarkerLayer.clearLayers()
  for (const p of places.value) {
    if (p.lat === null || p.lng === null) continue
    const marker = L.marker([p.lat, p.lng], { icon: tripIcon(p.name) })
    marker.bindPopup(buildPlacePopup(p.name))
    marker.addTo(placeMarkerLayer)
  }
}

function fitBoundsToPlaces() {
  if (!map) return
  const latlngs: L.LatLngTuple[] = []
  for (const p of places.value) {
    if (p.lat !== null && p.lng !== null) latlngs.push([p.lat, p.lng])
  }
  if (latlngs.length > 0) {
    map.fitBounds(L.latLngBounds(latlngs), { padding: [48, 48], maxZoom: 15 })
  }
}

function tripIcon(label: string): L.DivIcon {
  // Yellow Araw-coloured pin; initial letter inside
  const initial = (label[0] ?? '?').toUpperCase().replace(/[<>"&]/g, '')
  return L.divIcon({
    className: 'mapa-trip-pin',
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -30],
    html: `<div class="mapa-trip-pin__inner">${initial}</div>`
  })
}

function overpassIcon(): L.DivIcon {
  return L.divIcon({
    className: 'mapa-overpass-pin',
    iconSize: [22, 22],
    iconAnchor: [11, 22],
    popupAnchor: [0, -20],
    html: `<div class="mapa-overpass-pin__inner"></div>`
  })
}

function buildPlacePopup(name: string): string {
  const safe = name
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
  return `<strong>${safe}</strong>`
}

// ── Nominatim search (OSM address search, free, same CSP connect-src) ─────
// Uses the public nominatim.openstreetmap.org endpoint via Overpass if needed.
// For this UI we fall back to Nominatim through supabase edge-proxy in production;
// in dev we call nominatim directly.
async function doNominatimSearch() {
  const q = searchQuery.value.trim()
  if (!q) return
  try {
    // Nominatim allows CORS. We can hit it directly.
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(q)}`
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error('search failed')
    searchResults.value = (await res.json()) as NominatimResult[]
  } catch {
    showOverpassMsg(t('mapa.searchError'))
    searchResults.value = []
  }
}

function goToResult(r: NominatimResult) {
  if (!map) return
  const lat = parseFloat(r.lat)
  const lng = parseFloat(r.lon)
  searchMarkerLayer.clearLayers()
  const m = L.marker([lat, lng], { icon: overpassIcon() })
  m.bindPopup(buildPlacePopup(r.display_name))
  m.addTo(searchMarkerLayer)
  map.setView([lat, lng], 15)
  m.openPopup()
  searchResults.value = []
  // Queue this as a potential add
  addForm.value = { name: r.display_name.split(',')[0] ?? '', lat, lng }
  showAddPlaceSheet.value = true
}

// ── Overpass API nearby ──────────────────────────────────────────────────

interface OverpassElement {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

async function doOverpass(key: string) {
  if (!map) return
  const cat = CATEGORIES.find(c => c.key === key)
  if (!cat) return

  const bounds = map.getBounds()
  const bboxKey = `${key}:${bounds.getSouth().toFixed(3)},${bounds.getWest().toFixed(3)},${bounds.getNorth().toFixed(3)},${bounds.getEast().toFixed(3)}`

  overpassBusy.value = key
  overpassLayer.clearLayers()

  const cached = overpassCache.get(bboxKey)
  if (cached) {
    renderOverpass(cached)
    overpassBusy.value = null
    return
  }

  const bbox = `${bounds.getSouth()},${bounds.getWest()},${bounds.getNorth()},${bounds.getEast()}`
  const query = `[out:json][timeout:15];(node${cat.query}(${bbox});way${cat.query}(${bbox}););out center 60;`

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'data=' + encodeURIComponent(query)
    })
    if (!res.ok) throw new Error('overpass failed')
    const json = (await res.json()) as { elements: OverpassElement[] }
    overpassCache.set(bboxKey, json.elements)
    renderOverpass(json.elements)
  } catch {
    showOverpassMsg(t('mapa.overpassError'))
  } finally {
    overpassBusy.value = null
  }
}

function renderOverpass(elements: OverpassElement[]) {
  let count = 0
  for (const el of elements) {
    const lat = el.lat ?? el.center?.lat
    const lon = el.lon ?? el.center?.lon
    if (lat === undefined || lon === undefined) continue
    const name = el.tags?.['name'] ?? el.tags?.['operator'] ?? '(unnamed)'
    const marker = L.marker([lat, lon], { icon: overpassIcon() })
    marker.bindPopup(buildOverpassPopup(name, lat, lon))
    marker.on('popupopen', () => {
      // Attach handler to the "Add to trip" link inside the popup
      const btn = document.querySelector(
        `[data-op-add="${el.id}"]`
      ) as HTMLElement | null
      if (btn)
        btn.onclick = () => openAddPlaceAt({ lat, lng: lon } as L.LatLng, name)
    })
    marker.addTo(overpassLayer)
    count++
  }
  if (count === 0) showOverpassMsg(t('mapa.overpassEmpty'))
  else showOverpassMsg(t('mapa.overpassFound', { n: count }))
}

function buildOverpassPopup(name: string, _lat: number, _lon: number): string {
  const safe = name
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
  return `<strong>${safe}</strong><br><button type="button" data-op-add="${Math.random()}" class="mapa-popup-btn">+ ${t('mapa.addToTrip')}</button>`
}

// ── Add place ────────────────────────────────────────────────────────────

function openAddPlaceAt(latlng: L.LatLng, name = '') {
  addForm.value = { name, lat: latlng.lat, lng: latlng.lng }
  addError.value = ''
  showAddPlaceSheet.value = true
}

async function doAddPlace() {
  addError.value = ''
  if (!addForm.value.name.trim()) return
  adding.value = true
  const result = await addPlace(tripId, {
    name: addForm.value.name.trim(),
    lat: addForm.value.lat,
    lng: addForm.value.lng
  })
  adding.value = false
  if (!result) {
    addError.value = t('mapa.addError')
    return
  }
  renderPlaces()
  showOverpassMsg(t('mapa.placeAdded'))
  showAddPlaceSheet.value = false
}

// ── Locate / SOS ─────────────────────────────────────────────────────────

function locateMe() {
  if (!navigator.geolocation || !map) {
    showOverpassMsg(t('mapa.permissionDenied'))
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    pos => {
      locating.value = false
      map!.setView([pos.coords.latitude, pos.coords.longitude], 15)
    },
    () => {
      locating.value = false
      showOverpassMsg(t('mapa.permissionDenied'))
    },
    { timeout: 10_000, enableHighAccuracy: false }
  )
}

async function shareMyLocation() {
  sharingLocation.value = true
  sosMsg.value = ''
  if (!navigator.geolocation) {
    sharingLocation.value = false
    showSosMsg(t('mapa.permissionDenied'))
    return
  }
  navigator.geolocation.getCurrentPosition(
    async pos => {
      sharingLocation.value = false
      const url = `https://www.openstreetmap.org/?mlat=${pos.coords.latitude}&mlon=${pos.coords.longitude}#map=17/${pos.coords.latitude}/${pos.coords.longitude}`
      const text = `${t('mapa.sos.locationShareText')} ${url}`
      if (navigator.share) {
        try {
          await navigator.share({ title: t('mapa.sos.title'), text, url })
        } catch {
          /* cancelled */
        }
      } else {
        try {
          await navigator.clipboard.writeText(text)
          showSosMsg(t('mapa.sos.copied'))
        } catch {
          showSosMsg(url)
        }
      }
    },
    () => {
      sharingLocation.value = false
      showSosMsg(t('mapa.permissionDenied'))
    },
    { timeout: 10_000, enableHighAccuracy: true }
  )
}

// ── Toast helpers ────────────────────────────────────────────────────────

function showOverpassMsg(msg: string) {
  overpassMsg.value = msg
  if (overpassMsgTimer) clearTimeout(overpassMsgTimer)
  overpassMsgTimer = setTimeout(() => {
    overpassMsg.value = ''
  }, 4000)
}

function showSosMsg(msg: string) {
  sosMsg.value = msg
  if (sosMsgTimer) clearTimeout(sosMsgTimer)
  sosMsgTimer = setTimeout(() => {
    sosMsg.value = ''
  }, 4000)
}
</script>

<style lang="scss">
// ── Leaflet overrides (unscoped because popups render outside Vue component tree) ──
.mapa-trip-pin__inner {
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

  > * {
    transform: rotate(45deg);
  }
}

.mapa-overpass-pin__inner {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--gala-dagat);
  border: 2px solid #fff;
  box-sizing: border-box;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  margin-left: 2px;
  margin-top: 2px;
}

// Live-location member pin (circular avatar with pulsing ring)
.mapa-member-pin {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mapa-member-pin__inner {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--gala-jeep);
  border: 3px solid #fff;
  color: #fff;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 2;
}

.mapa-member-pin__ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(200, 64, 47, 0.3);
  animation: member-pulse 2s infinite ease-out;
  z-index: 1;
}

@keyframes member-pulse {
  0% {
    transform: scale(0.6);
    opacity: 0.6;
  }
  100% {
    transform: scale(1.4);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mapa-member-pin__ring {
    animation: none;
    opacity: 0;
  }
}

.leaflet-popup-content {
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-tinta);
}

.mapa-popup-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  color: #fff;
  background: var(--gala-tinta);
  border: none;
  border-radius: 8px;
  padding: 6px 10px;
  margin-top: 8px;
  cursor: pointer;
  min-height: 36px;
}
</style>

<style scoped lang="scss">
.mapa-page {
  position: relative;
  width: 100%;
  height: calc(100vh - 56px);
  overflow: hidden;
}

.mapa-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
}

// Phase 8b: on tablet landscape (≥768px AND wider than tall), reserve a
// 320px left gutter. The search dropdown + quick-pick chips move into that
// gutter; the map fills the remainder. On phones + tablet portrait the
// current full-bleed layout is preserved.
@media (min-width: 768px) and (orientation: landscape) {
  .mapa-page {
    padding-left: 320px;
  }
  .mapa-canvas {
    left: 320px;
  }
  .mapa-topbar {
    max-width: 320px;
    left: 0 !important;
  }
  .mapa-results {
    max-width: 320px;
  }
}
// At true desktop widths (≥1024px) the gutter stays even in portrait — we
// have enough horizontal space that a side list is always the better layout.
@media (min-width: 1024px) {
  .mapa-page {
    padding-left: 320px;
  }
  .mapa-canvas {
    left: 320px;
  }
  .mapa-topbar {
    max-width: 320px;
    left: 0 !important;
  }
  .mapa-results {
    max-width: 320px;
  }
}

.mapa-overlay {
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

// ── Top search / categories ───────────────────────────────────────────────────
.mapa-topbar {
  position: absolute;
  top: calc(12px + env(safe-area-inset-top, 0px));
  left: 12px;
  right: 12px;
  z-index: 400;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mapa-search {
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
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: var(--gala-muted);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
      border-radius: 50%;
    }
  }
}

.mapa-chips {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar {
    display: none;
  }
}

.mapa-chip {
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

  &--loading {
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

// ── Search results dropdown ──────────────────────────────────────────────────
.mapa-results {
  position: absolute;
  top: calc(96px + env(safe-area-inset-top, 0px));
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

.mapa-result-row {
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
  -webkit-tap-highlight-color: transparent;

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
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }
}

.mapa-result-name {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── Floating action buttons ──────────────────────────────────────────────────
.mapa-fabs {
  position: absolute;
  right: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  z-index: 400;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mapa-fab {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid var(--gala-card-border);
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  -webkit-tap-highlight-color: transparent;

  .ms {
    font-size: 22px;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  &--sos {
    background: var(--gala-jeep);
    color: #fff;
    border-color: var(--gala-jeep);
  }
}

// ── Toast ────────────────────────────────────────────────────────────────────
.mapa-toast {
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

// ── Sheets ──────────────────────────────────────────────────────────────────
.mapa-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 85vh;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
    flex-shrink: 0;
  }

  &__heading {
    font-family: var(--gala-font-title);
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 4px;
  }

  &--sos {
    align-items: stretch;

    .mapa-sheet__heading {
      text-align: center;
    }
  }
}

.mapa-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.mapa-input {
  width: 100%;
  height: 48px;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 0 14px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  background: #fff;
  box-sizing: border-box;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}

.mapa-coord {
  font-family: var(--gala-font-money);
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
}

.mapa-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

// ── SOS specific ───────────────────────────────────────────────────────────
.mapa-sos__icon {
  color: var(--gala-jeep);
  align-self: center;
  font-size: 48px !important;
  margin: 2px 0;
}

.mapa-sos__body {
  font-size: 0.875rem;
  color: var(--gala-muted);
  text-align: center;
  margin: 0 0 6px;
}

.mapa-sos-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  border: 1px solid transparent;
  border-radius: 12px;
  padding: 10px 14px;
  min-height: 52px;
  text-decoration: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &--primary {
    background: var(--gala-jeep);
    color: #fff;
    border-color: var(--gala-jeep);
  }
  &--secondary {
    background: var(--gala-tinta);
    color: #fff;
    border-color: var(--gala-tinta);
  }
  &--share {
    background: #fff;
    color: var(--gala-tinta);
    border-color: var(--gala-card-border);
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

.mapa-sos__msg {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
  text-align: center;
  padding: 6px 0;
}
</style>
