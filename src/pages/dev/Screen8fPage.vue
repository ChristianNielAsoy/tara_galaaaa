<template>
  <!-- Dev-only mirror of design/screens/8f.png.
       Changing a pay detail · list + inline editor + warn-the-group note. -->
  <main class="s8f">
    <GTopBar title="Pay handles" back-action back-icon="arrow_back" back-label="Back" />

    <GSectionLabel label="How to pay me" />
    <div class="s8f__pad">
      <GListCard>
        <GRow title="GCash" subtitle="Default · editing">
          <template #avatar>
            <span class="ms s8f__icon" aria-hidden="true">
              account_balance_wallet
            </span>
          </template>
          <template #right>
            <span class="s8f__defaultChip">Default</span>
          </template>
        </GRow>
        <GRow title="Maya" subtitle="0918 ••• 1100">
          <template #avatar>
            <span class="ms s8f__icon" aria-hidden="true">
              account_balance_wallet
            </span>
          </template>
          <template #right>
            <span class="ms s8f__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
        <GRow title="BDO savings" subtitle="••• 3392">
          <template #avatar>
            <span class="ms s8f__icon" aria-hidden="true">account_balance</span>
          </template>
          <template #right>
            <span class="ms s8f__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Inline editor (notable card: ink border + araw drop-shadow) -->
    <div class="s8f__pad s8f__pad--spaced">
      <div class="s8f__editor">
        <div class="s8f__field">
          <label for="gnum" class="s8f__label">GCash number</label>
          <input
            id="gnum"
            class="s8f__input"
            type="text"
            value="0917 555 0192"
          />
        </div>
        <div class="s8f__field">
          <label for="gname" class="s8f__label">Name on account</label>
          <input
            id="gname"
            class="s8f__input"
            type="text"
            value="Beatriz Santos"
          />
        </div>
      </div>
    </div>

    <!-- Warn-the-group note -->
    <div class="s8f__pad s8f__pad--spaced">
      <div class="s8f__warn">
        <span class="ms s8f__warnIcon" aria-hidden="true">campaign</span>
        <span class="s8f__warnText">
          <strong>Gala tells the group:</strong>
          “Bea updated her GCash number.” Tropa ng UP and 2 open trips will see it,
          and the first payment after a change asks the payer to confirm.
        </span>
      </div>
    </div>

    <!-- Fixed footer: Cancel + Save and tell the group -->
    <footer class="s8f__footer">
      <button type="button" class="s8f__cancel">Cancel</button>
      <button type="button" class="s8f__save">Save and tell the group</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
</script>

<style scoped lang="scss">
.s8f {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
  padding-bottom: 100px; // room for the fixed CTA row
}

.s8f__pad { margin: 0 20px; }
.s8f__pad--spaced { margin-top: 12px; }

.s8f__icon {
  font-size: 22px;
  color: var(--gala-tinta);
}

.s8f__chev {
  font-size: 20px;
  color: var(--gala-muted);
}

.s8f__defaultChip {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem; // 12px
  padding: 4px 8px;
  border-radius: 99px;
  background: var(--gala-araw);
  color: var(--gala-tinta);
}

// Inline editor — notable "jeepney" card
.s8f__editor {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s8f__field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.s8f__label {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s8f__input {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.9375rem; // 15px
  min-height: 44px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1.5px solid var(--gala-tinta);
  background: #fff;
  color: var(--gala-tinta);
  box-sizing: border-box;
  width: 100%;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Warn-the-group note (araw tint)
.s8f__warn {
  padding: 10px 12px;
  border-radius: 12px;
  background: #FDF0CC;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s8f__warnIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #4A453D;
}
.s8f__warnText {
  strong { font-weight: 700; }
}

// Fixed footer: two buttons side by side
.s8f__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
  display: flex;
  gap: 8px;
}
.s8f__cancel,
.s8f__save {
  all: unset;
  box-sizing: border-box;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem; // 13px
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-align: center;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s8f__cancel {
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  flex: 1;
}
.s8f__save {
  background: var(--gala-jeep);
  color: #fff;
  flex: 2;
}
</style>
