<template>
  <!-- Dev-only mirror of design/screens/0a.png. Hardcoded sample.
       Welcome · log in: email + password + Forgot link, then primary Log in,
       then Google/Facebook row, then terms footer. Form styling comes from
       AuthShell's :deep() rules. -->
  <AuthShell tagline="Plan the trip. Split the gastos. Stay friends.">
    <div role="tablist" class="auth-tabs">
      <button type="button" role="tab" aria-selected="true" class="auth-tab is-active">Log in</button>
      <button type="button" role="tab" aria-selected="false" class="auth-tab">Create account</button>
    </div>

    <div class="auth-field">
      <label for="em" class="auth-field__label">Email</label>
      <div class="auth-input">
        <span class="ms auth-input__lead" aria-hidden="true">mail</span>
        <input id="em" type="email" value="migs@email.com" autocomplete="email" />
      </div>
    </div>

    <div class="auth-field">
      <div class="auth-field__row">
        <label for="pw" class="auth-field__label">Password</label>
        <button type="button" class="auth-link">Forgot password?</button>
      </div>
      <div class="auth-input">
        <span class="ms auth-input__lead" aria-hidden="true">lock</span>
        <input id="pw" type="password" value="kainTayo27" autocomplete="current-password" />
        <button type="button" class="auth-input__trail" aria-label="Show password">
          <span class="ms" aria-hidden="true">visibility</span>
        </button>
      </div>
    </div>

    <GButton variant="dark" size="lg" block>Log in</GButton>

    <div class="auth-rule"><span>or continue with</span></div>

    <div class="auth-oauth">
      <button type="button" class="auth-oauth__btn" aria-label="Continue with Google">
        <span class="auth-oauth__glyph" aria-hidden="true">G</span>Google
      </button>
      <button type="button" class="auth-oauth__btn" aria-label="Continue with Facebook">
        <span class="auth-oauth__glyph" aria-hidden="true">f</span>Facebook
      </button>
    </div>

    <p class="auth-terms">
      By continuing you agree to the <u>Terms</u> and <u>Privacy Policy</u>.
    </p>
  </AuthShell>
</template>

<script setup lang="ts">
import AuthShell from '@/components/auth/AuthShell.vue'
import GButton from '@/components/g/GButton.vue'
</script>
