<template>
  <!-- Dev-only mirror of design/screens/0k.png. View of 0i.
       Used after Forgot password (reads "Check your email") AND after Create
       account (reads "Confirm your email"). The dev sample shows the Check
       variant. Careful wording ("if it has an account"), countdown disables
       Send again, and a tip row points to Spam/Promotions + Change email. -->
  <AuthShell :tagline="''" compact-head>
    <div class="auth-hero-icon" aria-hidden="true">
      <span class="ms">mark_email_unread</span>
    </div>

    <h1 class="auth-h1">Check your email</h1>

    <p class="auth-body">
      If <strong>mi•••@email.com</strong> has a Gala account, a link is on its way. It works for 1 hour.
    </p>

    <GButton variant="dark" size="lg" block>Open email app</GButton>

    <button type="button" class="auth-resend" disabled>Send again in 0:42</button>

    <div class="auth-tip">
      <span class="ms" aria-hidden="true">info</span>
      <span>Nothing in your inbox? Look in Spam or Promotions. Wrong address? <u><strong>Change email</strong></u>.</span>
    </div>

    <div class="auth-back">
      <button type="button" class="auth-back__btn">Back to log in</button>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import AuthShell from '@/components/auth/AuthShell.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
// Confirmation-screen primitives (reused by 0k, 0l-success variant).
:deep(.auth-hero-icon) {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--gala-araw);
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: flex-start;

  .ms { font-size: 32px; color: var(--gala-tinta); }
}

:deep(.auth-h1) {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.625rem; // 26px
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

  strong { font-weight: 700; }
}

:deep(.auth-resend) {
  all: unset;
  width: 100%;
  box-sizing: border-box;
  min-height: 52px;
  border-radius: 14px;
  background: #fff;
  border: 1.5px solid #D8CDB6;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  text-align: center;
  cursor: not-allowed;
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

  .ms {
    font-size: 18px;
    color: inherit;
    margin-top: 1px;
    flex: none;
  }
}

:deep(.auth-back) {
  text-align: center;
}
:deep(.auth-back__btn) {
  all: unset;
  min-height: 44px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
:deep(.auth-back__btn:focus-visible) {
  outline: 2px solid var(--gala-dagat);
  outline-offset: 2px;
  border-radius: 6px;
}
</style>
