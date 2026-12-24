<template>
  <!-- Dev-only mirror of design/screens/6ad.png. Duplicate-check gate. -->
  <main class="s6ad">
    <header class="s6ad__bar">
      <button type="button" class="s6ad__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <h1 class="s6ad__title">Bagong gastos</h1>
    </header>

    <div class="s6ad__pad">
      <p class="s6ad__fieldLabel">Amount</p>
      <p class="s6ad__amt">₱2,480</p>

      <p class="s6ad__fieldLabel s6ad__fieldLabel--mt">Paid by</p>
      <div class="s6ad__paidByBox" role="combobox" aria-expanded="false" aria-label="Choose who paid">
        <span class="s6ad__placeholder">Choose who paid</span>
      </div>
      <p class="s6ad__fieldError" role="alert">
        <span class="ms" aria-hidden="true">error</span>
        Pick who paid before you save.
      </p>
    </div>

    <div class="s6ad__pad s6ad__pad--mt">
      <div class="s6ad__dup">
        <span class="ms s6ad__dupIcon" aria-hidden="true">content_copy</span>
        <p class="s6ad__dupBody">
          <strong>Looks like a duplicate.</strong>
          Bea added Lunch sa Kermit ₱2,480 three minutes ago.
        </p>
      </div>
      <div class="s6ad__dupActions">
        <GButton variant="outline" class="s6ad__dupBtn">View that one</GButton>
        <GButton variant="outline" class="s6ad__dupBtn">Keep both</GButton>
      </div>
    </div>

    <div class="s6ad__footer">
      <GButton variant="red" class="s6ad__cta" :disabled="true">Save expense</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s6ad {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 100px;
}

.s6ad__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
}
.s6ad__close {
  all: unset;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6ad__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}

.s6ad__pad { padding: 4px 20px 0; }
.s6ad__pad--mt { margin-top: 18px; }

.s6ad__fieldLabel {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.s6ad__fieldLabel--mt { margin-top: 18px; }
.s6ad__amt {
  margin: 4px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}

.s6ad__paidByBox {
  margin-top: 6px;
  min-height: 52px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-radius: 12px;
  background: #fff;
  border: 1.5px solid var(--gala-jeep);
}
.s6ad__placeholder {
  font-family: var(--gala-font-ui);
  font-size: 1rem;
  color: var(--gala-muted);
}
.s6ad__fieldError {
  margin: 8px 0 0;
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-danger-text);

  .ms { font-size: 18px; }
}

.s6ad__dup {
  background: #FDF0CC;
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.s6ad__dupIcon {
  font-size: 18px;
  color: var(--gala-warn-text);
  margin-top: 2px;
}
.s6ad__dupBody {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
  strong { font-weight: 700; }
}
.s6ad__dupActions {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.s6ad__dupBtn { flex: 1; }

.s6ad__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 16px;
  background: var(--gala-papel);
}
.s6ad__cta { width: 100%; }
</style>
