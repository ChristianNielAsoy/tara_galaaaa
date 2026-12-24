<template>
  <!-- Dev-only mirror of design/screens/8h.png with hardcoded sample content.
       Ako · edit profile (sheet view). Name, nickname, photo, pay-handle visibility. -->
  <main class="s8h">
    <GTopBar title="Edit profile" back-action back-icon="close" back-label="Close">
      <template #action>
        <GButton variant="dark" size="sm">Save</GButton>
      </template>
    </GTopBar>

    <!-- Photo + Change photo -->
    <section class="s8h__photo">
      <div class="s8h__avatarWrap">
        <span class="s8h__avatar" aria-hidden="true">MG</span>
        <span class="s8h__cam" aria-hidden="true">
          <span class="ms" aria-hidden="true">photo_camera</span>
        </span>
      </div>
      <button type="button" class="s8h__change">Change photo</button>
    </section>

    <!-- Name field -->
    <div class="s8h__field">
      <label for="pname" class="s8h__label">Name</label>
      <input
        id="pname"
        class="s8h__input"
        type="text"
        value="Migs Garcia"
      />
      <p class="s8h__hint">Shown on your expenses and in the recap</p>
    </div>

    <!-- Nickname field -->
    <div class="s8h__field">
      <label for="pnick" class="s8h__label">Nickname</label>
      <input
        id="pnick"
        class="s8h__input"
        type="text"
        value="Migs"
      />
      <p class="s8h__hint">What the barkada sees in chat and splits</p>
    </div>

    <!-- Who can see my pay handles -->
    <GSectionLabel label="Who can see my pay handles" />
    <div class="s8h__pad">
      <GListCard>
        <label class="s8h__opt">
          <input
            v-model="visibility"
            type="radio"
            name="s8hvis"
            value="balances"
            class="s8h__radioNative"
          />
          <span
            class="ms s8h__radio"
            :class="{ 's8h__radio--on': visibility === 'balances' }"
            aria-hidden="true"
          >
            {{ visibility === 'balances' ? 'radio_button_checked' : 'radio_button_unchecked' }}
          </span>
          <span class="s8h__optText">
            <span class="s8h__optTitle">People I owe or who owe me</span>
            <span class="s8h__optSub">Default · shown only on a Pay button</span>
          </span>
        </label>
        <label class="s8h__opt">
          <input
            v-model="visibility"
            type="radio"
            name="s8hvis"
            value="everyone"
            class="s8h__radioNative"
          />
          <span
            class="ms s8h__radio"
            :class="{ 's8h__radio--on': visibility === 'everyone' }"
            aria-hidden="true"
          >
            {{ visibility === 'everyone' ? 'radio_button_checked' : 'radio_button_unchecked' }}
          </span>
          <span class="s8h__optText">
            <span class="s8h__optTitle">Everyone in my trips</span>
            <span class="s8h__optSub">Includes guests</span>
          </span>
        </label>
        <label class="s8h__opt">
          <input
            v-model="visibility"
            type="radio"
            name="s8hvis"
            value="request"
            class="s8h__radioNative"
          />
          <span
            class="ms s8h__radio"
            :class="{ 's8h__radio--on': visibility === 'request' }"
            aria-hidden="true"
          >
            {{ visibility === 'request' ? 'radio_button_checked' : 'radio_button_unchecked' }}
          </span>
          <span class="s8h__optText">
            <span class="s8h__optTitle">Only when I send a request</span>
            <span class="s8h__optSub">Handles stay hidden</span>
          </span>
        </label>
      </GListCard>
    </div>

    <!-- Lock reassurance note -->
    <div class="s8h__pad s8h__pad--spaced">
      <div class="s8h__lock">
        <span class="ms s8h__lockIcon" aria-hidden="true">lock</span>
        <span class="s8h__lockText">
          Pay handles never show in chat. Gala never stores passwords, PINs or card numbers.
        </span>
      </div>
    </div>

    <div class="s8h__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'

type Visibility = 'balances' | 'everyone' | 'request'
const visibility = ref<Visibility>('balances')
</script>

<style scoped lang="scss">
.s8h {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

// Photo header
.s8h__photo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 0 14px;
}
.s8h__avatarWrap {
  position: relative;
  width: 84px;
}
.s8h__avatar {
  width: 84px;
  height: 84px;
  flex: none;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.75rem; // 28px
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s8h__cam {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: 2px solid var(--gala-papel);
  display: inline-flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 16px; color: inherit; }
}
.s8h__change {
  all: unset;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem; // 12px
  color: var(--gala-jeep);
  cursor: pointer;
  min-height: 24px;
  padding: 4px 8px;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}

// Fields
.s8h__field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0 20px 10px;
}
.s8h__label {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem; // 12px
  color: var(--gala-muted);
}
.s8h__input {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.875rem; // 14px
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
.s8h__hint {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s8h__pad { margin: 0 20px; }
.s8h__pad--spaced { margin-top: 12px; }

// Radio options
.s8h__opt {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  cursor: pointer;
  color: var(--gala-tinta);
  -webkit-tap-highlight-color: transparent;

  & + .s8h__opt { border-top: 1px solid #F1EADB; }
}
.s8h__radioNative {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;

  &:focus-visible ~ .s8h__radio {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}
.s8h__radio {
  font-size: 22px;
  color: var(--gala-muted);
  flex-shrink: 0;
}
.s8h__radio--on {
  color: var(--gala-tinta);
  font-variation-settings: 'FILL' 1;
}
.s8h__optText {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.s8h__optTitle {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem; // 13px
  color: var(--gala-tinta);
}
.s8h__optSub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}

// Lock note
.s8h__lock {
  padding: 10px 12px;
  border-radius: 12px;
  background: #F1EADB;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s8h__lockIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #4A453D;
  font-variation-settings: 'FILL' 1;
}
.s8h__lockText { flex: 1; min-width: 0; }

.s8h__footer { height: 40px; }
</style>
