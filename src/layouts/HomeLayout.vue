<template>
  <q-layout view="lHh lpr lFf">
    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer :style="{ padding: 0, border: 'none' }">
      <nav class="gala-tab-bar" :aria-label="t('nav.home')">
        <router-link to="/" class="gala-tab" exact :aria-label="t('nav.home')">
          <span class="ms" aria-hidden="true">home</span>
          <span class="gala-tab-label">{{ t('nav.home') }}</span>
        </router-link>

        <router-link to="/barkada" class="gala-tab" :aria-label="t('nav.barkada')">
          <span class="ms" aria-hidden="true">group</span>
          <span class="gala-tab-label">{{ t('nav.barkada') }}</span>
        </router-link>

        <button
          class="gala-tab-add"
          type="button"
          :aria-label="t('nav.add')"
          @click="onAddTrip"
        >
          <span class="ms ms--lg" aria-hidden="true">add</span>
        </button>

        <router-link to="/inbox" class="gala-tab" :aria-label="t('nav.inbox')">
          <span class="ms" aria-hidden="true">inbox</span>
          <span class="gala-tab-label">{{ t('nav.inbox') }}</span>
        </router-link>

        <router-link to="/ako" class="gala-tab" :aria-label="t('nav.ako')">
          <span class="ms" aria-hidden="true">person</span>
          <span class="gala-tab-label">{{ t('nav.ako') }}</span>
        </router-link>
      </nav>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

function onAddTrip() {
  // Phase 0 placeholder — will open "New trip" bottom sheet in Phase 2
}
</script>
