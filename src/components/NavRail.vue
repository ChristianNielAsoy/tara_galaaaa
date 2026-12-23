<template>
  <!-- 8c: Desktop vertical nav rail. Replaces the bottom tab bar at ≥1024px.
       Hidden by default; wrapper CSS in the layout flips it on at the right
       breakpoint. Renders the same five slots as the bottom bar: two left,
       the floating ＋ pivot, two right. -->
  <nav
    class="nav-rail"
    :class="{ 'nav-rail--collapsed': collapsed }"
    :aria-label="ariaLabel"
  >
    <!-- Brand -->
    <div class="nav-rail__brand" aria-hidden="true">
      <span class="nav-rail__wordmark">
        <span>G</span><span class="nav-rail__wordmark-exclaim">!</span>
      </span>
      <span v-if="!collapsed" class="nav-rail__wordmark-full">
        Gala<span class="nav-rail__wordmark-exclaim">!</span>
      </span>
    </div>

    <ul class="nav-rail__list" role="list">
      <li v-for="item in leading" :key="item.key">
        <router-link
          :to="item.to"
          class="nav-rail__item"
          :exact="item.exact"
          :aria-label="item.label"
        >
          <span class="ms nav-rail__icon" aria-hidden="true">{{
            item.icon
          }}</span>
          <span v-if="!collapsed" class="nav-rail__label">{{
            item.label
          }}</span>
          <span
            v-if="item.badge && item.badge > 0"
            class="nav-rail__badge"
            aria-hidden="true"
          >
            {{ item.badge > 99 ? '99+' : item.badge }}
          </span>
        </router-link>
      </li>
    </ul>

    <!-- Pivot ＋ action -->
    <button
      type="button"
      class="nav-rail__add"
      :aria-label="addLabel"
      @click="emit('add')"
    >
      <span class="ms ms--lg" aria-hidden="true">add</span>
      <span v-if="!collapsed" class="nav-rail__add-label">{{ addLabel }}</span>
    </button>

    <ul class="nav-rail__list" role="list">
      <li v-for="item in trailing" :key="item.key">
        <router-link
          :to="item.to"
          class="nav-rail__item"
          :exact="item.exact"
          :aria-label="item.label"
        >
          <span class="ms nav-rail__icon" aria-hidden="true">{{
            item.icon
          }}</span>
          <span v-if="!collapsed" class="nav-rail__label">{{
            item.label
          }}</span>
          <span
            v-if="item.badge && item.badge > 0"
            class="nav-rail__badge"
            aria-hidden="true"
          >
            {{ item.badge > 99 ? '99+' : item.badge }}
          </span>
        </router-link>
      </li>
    </ul>

    <!-- Collapse / expand -->
    <button
      type="button"
      class="nav-rail__collapse"
      :aria-label="collapsed ? expandLabel : collapseLabel"
      :aria-pressed="collapsed"
      @click="emit('toggleCollapsed')"
    >
      <span class="ms ms--sm" aria-hidden="true">
        {{ collapsed ? 'chevron_right' : 'chevron_left' }}
      </span>
    </button>
  </nav>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

export interface NavRailItem {
  key: string
  to: RouteLocationRaw
  icon: string
  label: string
  exact?: boolean
  badge?: number
}

defineProps<{
  leading: NavRailItem[]
  trailing: NavRailItem[]
  addLabel: string
  ariaLabel: string
  collapseLabel: string
  expandLabel: string
  collapsed: boolean
}>()

const emit = defineEmits<{ add: []; toggleCollapsed: [] }>()
</script>

<style scoped lang="scss">
.nav-rail {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--gala-nav-rail-w);
  background: var(--gala-tab-bg);
  border-right: 1px solid var(--gala-card-border);
  padding: 20px 14px calc(20px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 12px;
  z-index: 100;
  transition: width 0.18s ease;

  &--collapsed {
    width: var(--gala-nav-rail-collapsed-w);
    padding-left: 10px;
    padding-right: 10px;
    align-items: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-rail {
    transition: none;
  }
}

// Brand row at the top.
.nav-rail__brand {
  display: flex;
  align-items: baseline;
  gap: 2px;
  padding: 4px 8px 12px;
  border-bottom: 1px solid var(--gala-card-border);
}

.nav-rail__wordmark {
  font-family: var(--gala-font-title);
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--gala-tinta);
  line-height: 1;
}

.nav-rail--collapsed .nav-rail__wordmark-full {
  display: none;
}

.nav-rail__wordmark-full {
  font-family: var(--gala-font-title);
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin-left: 2px;
}

.nav-rail__wordmark-exclaim {
  color: var(--gala-jeep);
}

// Items list.
.nav-rail__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav-rail__item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: 10px;
  color: var(--gala-muted);
  text-decoration: none;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 600;
  -webkit-tap-highlight-color: transparent;
  transition:
    background 0.12s,
    color 0.12s;

  &:hover {
    background: var(--gala-papel);
    color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  // Vue Router's active class.
  &.router-link-active,
  &.router-link-exact-active {
    background: var(--gala-tinta);
    color: var(--gala-papel);
  }
}

.nav-rail--collapsed .nav-rail__item {
  justify-content: center;
  padding: 10px;
}

.nav-rail__icon {
  flex-shrink: 0;
  font-size: 22px !important;
  color: inherit;
}

.nav-rail__label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-rail__badge {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: var(--gala-jeep);
  color: #fff;
  font-size: 0.6875rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

// Pivot ＋ action — primary CTA, gets the araw accent so it stands out.
.nav-rail__add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  margin: 8px 0;
  padding: 0 14px;
  background: var(--gala-jeep);
  color: #fff;
  border: none;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(200, 64, 47, 0.25);
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-tinta);
    outline-offset: 3px;
  }

  .ms {
    color: inherit;
  }
}

.nav-rail--collapsed .nav-rail__add {
  width: 44px;
  padding: 0;
  align-self: center;

  .nav-rail__add-label {
    display: none;
  }
}

// Collapse control at the bottom.
.nav-rail__collapse {
  margin-top: auto;
  align-self: flex-end;
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid var(--gala-card-border);
  border-radius: 8px;
  color: var(--gala-muted);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.nav-rail--collapsed .nav-rail__collapse {
  align-self: center;
}
</style>
