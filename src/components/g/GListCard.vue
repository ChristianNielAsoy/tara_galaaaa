<template>
  <div class="g-list-card">
    <slot />
  </div>
</template>

<script setup lang="ts">
// No props. Hosts GRow children; hairline dividers come from GRow's :not(:last-child).
</script>

<style scoped lang="scss">
.g-list-card {
  background: #fff;
  border: 1px solid var(--gala-card-border); // #EAE2D2
  border-radius: 14px;
  padding: 0 12px;
  overflow: hidden;
}

// Hairline between rows, no divider under the last row.
.g-list-card :deep(.g-row:not(:last-child)) {
  border-bottom: 1px solid #F1EADB;
}
</style>
