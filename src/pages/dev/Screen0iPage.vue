<template>
  <!-- Dev-only mirror of design/screens/0i.png. Hardcoded sample.
       Create account · 3 fields (name, email, password), hint, explicit consent
       checkbox, dark CTA, Google/Facebook row. -->
  <AuthShell tagline="Join the barkada" tagline-size="sm">
    <div role="tablist" class="auth-tabs">
      <button type="button" role="tab" aria-selected="false" class="auth-tab">Log in</button>
      <button type="button" role="tab" aria-selected="true" class="auth-tab is-active">Create account</button>
    </div>

    <div class="auth-field">
      <label for="nm" class="auth-field__label">Name (shown to your barkada)</label>
      <div class="auth-input">
        <span class="ms auth-input__lead" aria-hidden="true">person</span>
        <input id="nm" type="text" value="Migs" autocomplete="name" />
      </div>
    </div>

    <div class="auth-field">
      <label for="em2" class="auth-field__label">Email</label>
      <div class="auth-input">
        <span class="ms auth-input__lead" aria-hidden="true">mail</span>
        <input id="em2" type="email" value="migs@email.com" autocomplete="email" />
      </div>
    </div>

    <div class="auth-field">
      <label for="pw2" class="auth-field__label">Password</label>
      <div class="auth-input">
        <span class="ms auth-input__lead" aria-hidden="true">lock</span>
        <input id="pw2" type="password" value="kainTayo27" autocomplete="new-password" />
        <button type="button" class="auth-input__trail" aria-label="Show password">
          <span class="ms" aria-hidden="true">visibility</span>
        </button>
      </div>
      <p class="auth-field__hint">8 or more characters. A phrase like "kain tayo sa Siargao" works well.</p>
    </div>

    <label class="auth-consent">
      <span class="auth-consent__box" aria-hidden="true">
        <span class="ms">check</span>
      </span>
      <input type="checkbox" checked class="auth-consent__input" />
      <span>I agree to the <u>Terms</u> and <u>Privacy Policy</u></span>
    </label>

    <GButton variant="dark" size="lg" block>Create account</GButton>

    <div class="auth-rule"><span>or sign up with</span></div>

    <div class="auth-oauth">
      <button type="button" class="auth-oauth__btn" aria-label="Continue with Google">
        <span class="auth-oauth__glyph" aria-hidden="true">G</span>Google
      </button>
      <button type="button" class="auth-oauth__btn" aria-label="Continue with Facebook">
        <span class="auth-oauth__glyph" aria-hidden="true">f</span>Facebook
      </button>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import AuthShell from '@/components/auth/AuthShell.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
// Hide the native checkbox input — the painted box above acts as its visual.
// (Clicking the label still toggles because for=... works via label wrapping.)
:deep(.auth-consent__input) {
  position: absolute;
  opacity: 0;
  pointer-events: none;
  width: 0;
  height: 0;
}
</style>
