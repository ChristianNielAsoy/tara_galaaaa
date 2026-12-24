<template>
  <!-- Dev-only mirror of design/screens/0l.png. Hardcoded sample.
       Set a new password · one field (no "type it twice"), strength meter in
       words + colour, dark Save CTA, sign-out-other-devices info note. -->
  <AuthShell :tagline="''" compact-head>
    <h1 class="auth-h1">Set a new password</h1>

    <div class="auth-field">
      <label for="pw3" class="auth-field__label">New password</label>
      <div class="auth-input">
        <span class="ms auth-input__lead" aria-hidden="true">lock</span>
        <input id="pw3" type="password" value="bukodTangi2027" autocomplete="new-password" />
        <button type="button" class="auth-input__trail" aria-label="Hide password">
          <span class="ms" aria-hidden="true">visibility_off</span>
        </button>
      </div>
    </div>

    <div class="pw-meter" role="img" aria-label="Strength: good">
      <div class="pw-meter__bars">
        <span class="pw-meter__bar pw-meter__bar--on"></span>
        <span class="pw-meter__bar pw-meter__bar--on"></span>
        <span class="pw-meter__bar pw-meter__bar--on"></span>
        <span class="pw-meter__bar"></span>
      </div>
      <span class="pw-meter__label">Good. 14 characters.</span>
    </div>

    <GButton variant="dark" size="lg" block>Save and log in</GButton>

    <div class="auth-tip">
      <span class="ms" aria-hidden="true">info</span>
      <span>You'll be logged out of your other phones and browsers. Your trips and balances are not affected.</span>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import AuthShell from '@/components/auth/AuthShell.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
:deep(.auth-h1) {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.625rem;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}
:deep(.auth-tip) {
  margin: 0;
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

  .ms { font-size: 18px; color: inherit; margin-top: 1px; flex: none; }
}

// Password-strength meter — 4 bars, label beneath.
:deep(.pw-meter) {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
:deep(.pw-meter__bars) {
  display: flex;
  gap: 4px;
}
:deep(.pw-meter__bar) {
  flex: 1;
  height: 6px;
  border-radius: 99px;
  background: #F1EADB;
}
:deep(.pw-meter__bar--on) {
  background: var(--gala-dahon);
}
:deep(.pw-meter__label) {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-dahon-text);
}
</style>
