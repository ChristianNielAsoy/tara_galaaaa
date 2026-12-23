<!--
  Tiny dispatcher — chooses between the legacy Leaflet-based MapaPage (V1)
  and the new MapLibre+PMTiles MapaPageV2 based on `?v=2` in the URL.

  V2 is the default. Passing `?v=1` keeps the old page reachable for
  one release cycle so we can A/B against users on the ground before
  deleting MapaPage.vue.

  We dynamically import both pages so MapLibre's ~230 KB gzipped JS only
  ships when V2 is actually rendered.
-->
<template>
  <component :is="activeComponent" />
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

const V1 = defineAsyncComponent(() => import('./MapaPage.vue'))
const V2 = defineAsyncComponent(() => import('./MapaPageV2.vue'))

const route = useRoute()
const activeComponent = computed(() => (route.query['v'] === '1' ? V1 : V2))
</script>
