<template>
  <q-page class="inbox-page">
    <div class="inbox-page__pad">
      <GEmptyState
        icon="inbox"
        :title="t('empty.inbox.title')"
        :body="t('empty.inbox.body')"
      />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import GEmptyState from '@/components/g/GEmptyState.vue'

const { t } = useI18n()
</script>

<style scoped lang="scss">
.inbox-page {
  background: var(--gala-papel);
  min-height: 100vh;
}
.inbox-page__pad {
  padding: 24px 20px;
}
</style>
