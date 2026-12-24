<template>
  <!-- Dev-only mirror of design/screens/0j.png. Hardcoded sample.
       Forgot password · one field, one button. The reply is the same (0k) whether
       or not the email has an account, so it can't be used for lookup. Info note
       at the bottom reminds Google/Facebook users they have no password. -->
  <AuthShell :tagline="''" compact-head>
    <button type="button" class="auth-backlink">
      <span class="ms" aria-hidden="true">arrow_back</span>
      <span>Log in</span>
    </button>

    <h1 class="auth-h1">Forgot your password?</h1>

    <p class="auth-body">
      Type your email. If it has a Gala account, we'll send a link to set a new one.
    </p>

    <div class="auth-field">
      <label for="em3" class="auth-field__label">Email</label>
      <div class="auth-input">
        <span class="ms auth-input__lead" aria-hidden="true">mail</span>
        <input id="em3" type="email" value="migs@email.com" autocomplete="email" />
      </div>
    </div>

    <GButton variant="dark" size="lg" block>Send reset link</GButton>

    <div class="auth-tip">
      <span class="ms" aria-hidden="true">info</span>
      <span>Signed up with Google or Facebook? You don't have a password. Use that button on the log in screen.</span>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import AuthShell from '@/components/auth/AuthShell.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
// Back-link row (also used on 0l and 0g). Icon + "Log in", 44px tap target.
:deep(.auth-backlink) {
  all: unset;
  align-self: flex-start;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  cursor: pointer;

  .ms { font-size: 20px; color: inherit; }
}
:deep(.auth-backlink:focus-visible) {
  outline: 2px solid var(--gala-dagat);
  outline-offset: 2px;
  border-radius: 6px;
}

// Same primitives as 0k — re-declared here per page scope.
:deep(.auth-h1) {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.625rem;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}
:deep(.auth-body) {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  line-height: 1.5;
  color: #3a342a;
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
</style>
