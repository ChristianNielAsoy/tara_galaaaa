<template>
  <q-layout view="lHh lpr lFf">
    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer :style="{ padding: 0, border: 'none' }">
      <nav class="gala-tab-bar" :aria-label="t('nav.trip')">
        <router-link :to="`/trip/${tripId}/byahe`" class="gala-tab" :aria-label="t('nav.trip')">
          <span class="ms" aria-hidden="true">luggage</span>
          <span class="gala-tab-label">{{ t('nav.trip') }}</span>
        </router-link>

        <router-link :to="`/trip/${tripId}/pera`" class="gala-tab" :aria-label="t('nav.pera')">
          <span class="ms" aria-hidden="true">payments</span>
          <span class="gala-tab-label">{{ t('nav.pera') }}</span>
        </router-link>

        <button
          class="gala-tab-add gala-tab-add--trip"
          type="button"
          :aria-label="t('nav.add')"
          @click="onAddExpense"
        >
          <span class="ms ms--lg" aria-hidden="true">add</span>
        </button>

        <router-link :to="`/trip/${tripId}/chat`" class="gala-tab" :aria-label="t('nav.chat')">
          <span class="ms" aria-hidden="true">forum</span>
          <span class="gala-tab-label">{{ t('nav.chat') }}</span>
        </router-link>

        <router-link :to="`/trip/${tripId}/mapa`" class="gala-tab" :aria-label="t('nav.mapa')">
          <span class="ms" aria-hidden="true">map</span>
          <span class="gala-tab-label">{{ t('nav.mapa') }}</span>
        </router-link>
      </nav>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const route = useRoute()

const tripId = computed(() => route.params['id'] as string)

function onAddExpense() {
  // Phase 0 placeholder — will open "Add expense" bottom sheet in Phase 3
}
</script>
