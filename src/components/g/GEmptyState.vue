<template>
  <!-- Nine empty states from design/empty-states.png share one shape:
       yellow icon circle with ink border, bold title, muted body, optional
       action in the default slot. Caller decides the body copy (the plan
       reserves different wording for members who cannot add).

       Use only after loading finishes with zero items. While loading, show
       a skeleton. On an error, show the error, not "empty". See
       design/EMPTY_STATES.md for the rules. -->
  <div class="g-empty" role="status">
    <span class="g-empty__icon" aria-hidden="true">
      <span class="ms">{{ icon }}</span>
    </span>
    <h3 class="g-empty__title">{{ title }}</h3>
    <p v-if="body" class="g-empty__body">{{ body }}</p>
    <div v-if="$slots.default" class="g-empty__action">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  icon: string
  title: string
  body?: string
}>()
</script>

<style scoped lang="scss">
.g-empty {
  padding: 24px 18px;
  border-radius: 16px;
  border: 1.5px dashed var(--gala-icon-grey); // #8A8170
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}

.g-empty__icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;

  .ms {
    font-size: 30px;
    color: var(--gala-tinta);
  }
}

.g-empty__title {
  margin: 6px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.25rem; // 20px per spec
  line-height: 1.15;
  letter-spacing: -0.01em;
  color: var(--gala-tinta);
  text-wrap: balance;
}

.g-empty__body {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem; // 13px per spec
  line-height: 1.45;
  color: var(--gala-muted);
  text-wrap: balance;
}

.g-empty__action {
  margin-top: 8px;
}
</style>
