<script setup>
  import { computed, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { Field, FieldError, FieldGroup, FieldSet } from '@/components/ui/field';
  import { Input } from '@/components/ui/input';
  import { Button } from '@/components/ui/button';
  import { validateEmail } from '../utils.js';
  import { useAuthStore } from '../store/authStore.js';
  import {
    createAuthField,
    checkPassword,
    clearFieldError,
  } from '../composables/useAuthForm.js';

  const router = useRouter();
  const authStore = useAuthStore();

  const usernameInput = createAuthField();
  const emailInput = createAuthField();
  const passwordInput = createAuthField();

  const identityVerified = ref(false);
  const successMsg = ref('');

  const canSubmitIdentity = computed(
    () => !!usernameInput.value.textVal.trim() && !!emailInput.value.textVal.trim(),
  );

  function checkUsername() {
    if (!usernameInput.value.textVal.trim()) {
      usernameInput.value.hasError = true;
      usernameInput.value.errorMsg = 'Please enter your username';
    }
  }

  function validateIdentityInputs() {
    clearFieldError(usernameInput.value, authStore);
    clearFieldError(emailInput.value, authStore);

    checkUsername();

    if (!emailInput.value.textVal.trim()) {
      emailInput.value.hasError = true;
      emailInput.value.errorMsg = 'Please enter your email address';
    } else if (!validateEmail(emailInput.value.textVal)) {
      emailInput.value.hasError = true;
      emailInput.value.errorMsg = 'Please enter a valid email address';
    }

    return !usernameInput.value.hasError && !emailInput.value.hasError;
  }

  function validatePasswordInput() {
    clearFieldError(passwordInput.value, authStore);
    checkPassword(passwordInput);

    return !passwordInput.value.hasError;
  }

  async function verifyIdentity() {
    authStore.setErrorMsg('');
    successMsg.value = '';

    if (!validateIdentityInputs()) {
      return;
    }

    try {
      await authStore.verifyForgotPasswordIdentity({
        email: emailInput.value.textVal,
        username: usernameInput.value.textVal,
      });

      identityVerified.value = true;
    } catch {
      identityVerified.value = false;
    }
  }

  async function resetPassword() {
    authStore.setErrorMsg('');
    successMsg.value = '';

    if (!validateIdentityInputs() || !validatePasswordInput()) {
      return;
    }

    try {
      await authStore.resetForgotPassword({
        email: emailInput.value.textVal,
        username: usernameInput.value.textVal,
        newPassword: passwordInput.value.textVal,
      });

      successMsg.value = 'Password updated. You can now log in with your new password.';
      passwordInput.value.textVal = '';
      identityVerified.value = false;
    } catch {
      // Error message is set by authStore.
    }
  }

  async function goToLogin() {
    await router.push('/login');
  }
</script>

<template>
  <div
    class="login-screen-container flex flex-col items-center min-h-screen justify-center p-4"
  >
    <div class="parchment-card w-full max-w-sm p-6">
      <form @submit.prevent="identityVerified ? resetPassword() : verifyIdentity()">
        <h1 class="text-3xl sm:text-4xl font-extrabold mb-6 text-center text-primary">
          Forgot Password
        </h1>
        <div class="w-full mb-6">
          <FieldSet>
            <FieldGroup>
              <Field>
                <Input
                  class="w-full bg-white"
                  id="forgot-username"
                  type="text"
                  placeholder="Username"
                  v-model="usernameInput.textVal"
                  @input="clearFieldError(usernameInput, authStore)"
                />
                <FieldError v-if="usernameInput.hasError">{{
                  usernameInput.errorMsg
                }}</FieldError>
              </Field>
              <Field>
                <Input
                  class="w-full bg-white"
                  id="forgot-email"
                  type="email"
                  placeholder="Example@email.com"
                  v-model="emailInput.textVal"
                  @input="clearFieldError(emailInput, authStore)"
                />
                <FieldError v-if="emailInput.hasError">{{
                  emailInput.errorMsg
                }}</FieldError>
              </Field>
              <Field v-if="identityVerified">
                <Input
                  class="w-full bg-white"
                  id="forgot-password"
                  type="password"
                  placeholder="New password"
                  v-model="passwordInput.textVal"
                  @input="clearFieldError(passwordInput, authStore)"
                />
                <FieldError v-if="passwordInput.hasError">{{
                  passwordInput.errorMsg
                }}</FieldError>
              </Field>
            </FieldGroup>
          </FieldSet>
          <p
            v-if="authStore.errorMsg && authStore.errorMsg.length"
            class="auth-alert mt-4"
          >
            {{ authStore.errorMsg }}
          </p>
          <p v-if="successMsg" class="success-msg mt-4">{{ successMsg }}</p>
        </div>

        <Button
          :disabled="authStore.isFetching || (!identityVerified && !canSubmitIdentity)"
          type="submit"
          class="mx-auto w-full"
        >
          {{ identityVerified ? 'Update Password' : 'Verify Account' }}
        </Button>

        <p class="forgot-pass mt-4 text-center">
          Remembered your password?
          <router-link class="underline" to="/login">Log in</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<style scoped>
  .success-msg {
    color: var(--chart-2);
    font-weight: 600;
    text-align: center;
  }

  .auth-alert {
    background: color-mix(in oklch, var(--destructive) 12%, var(--card));
    border: 1px solid var(--destructive);
    color: var(--destructive);
    border-radius: var(--radius-sm);
    padding: 0.5rem 0.75rem;
    font-size: 0.9rem;
    text-align: center;
  }
</style>
