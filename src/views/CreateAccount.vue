<script setup>
  import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
  } from '@/components/ui/field';
  import { Input } from '@/components/ui/input';
  import { Button } from '@/components/ui/button';
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../store/authStore.js';
  import { PhEnvelopeSimple, PhLock, PhUserPlus } from '@phosphor-icons/vue';
  import {
    createAuthField,
    checkName,
    checkEmail,
    checkPassword,
    clearFieldError,
  } from '../composables/useAuthForm.js';

  const router = useRouter();
  const authStore = useAuthStore();

  const usernameInput = createAuthField();
  const emailInput = createAuthField();
  const passwordInput = createAuthField();

  async function submitCreateAccountForm() {
    authStore.setErrorMsg('');

    checkName(usernameInput);
    checkEmail(emailInput);
    checkPassword(passwordInput);

    if (
      usernameInput.value.hasError ||
      emailInput.value.hasError ||
      passwordInput.value.hasError
    ) {
      return;
    }

    try {
      await authStore.register({
        username: usernameInput.value.textVal,
        email: emailInput.value.textVal,
        password: passwordInput.value.textVal,
      });
      await authStore.login({
        email: emailInput.value.textVal,
        password: passwordInput.value.textVal,
      });

      await router.push('/choose-character');
    } catch {
      // Error message is set by authStore.
    }
  }
</script>

<template>
  <div
    class="login-screen-container flex flex-col items-center min-h-screen justify-center p-4"
  >
    <div class="parchment-card w-full max-w-lg p-6">
      <form @submit.prevent="submitCreateAccountForm">
        <h1 class="text-3xl sm:text-4xl font-extrabold mb-6 text-center text-primary">
          Welcome New Adventurer!
        </h1>
        <div class="w-full mb-6">
          <FieldSet>
            <FieldGroup>
              <Field>
                <FieldLabel class="font-bold" for="username">
                  <PhUserPlus :size="24" /> Username
                </FieldLabel>
                <Input
                  class="w-full bg-white"
                  id="username"
                  type="text"
                  placeholder="Baron von Swordson"
                  v-model="usernameInput.textVal"
                  @input="clearFieldError(usernameInput, authStore)"
                />
                <FieldError v-if="usernameInput.hasError">{{
                  usernameInput.errorMsg
                }}</FieldError>
              </Field>
              <Field>
                <FieldLabel class="font-bold" for="email">
                  <PhEnvelopeSimple :size="24" /> Email
                </FieldLabel>
                <Input
                  class="w-full bg-white"
                  id="email"
                  type="email"
                  placeholder="baron.vonswordson@dungeonmail.com"
                  v-model="emailInput.textVal"
                  @input="clearFieldError(emailInput, authStore)"
                />
                <FieldError v-if="emailInput.hasError">{{
                  emailInput.errorMsg
                }}</FieldError>
              </Field>
              <Field>
                <FieldLabel class="font-bold" for="password">
                  <PhLock :size="24" /> Password
                </FieldLabel>
                <Input
                  class="w-full bg-white"
                  id="password"
                  type="password"
                  placeholder="********"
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
        </div>
        <div class="flex flex-col items-center gap-3 text-center">
          <Button :disabled="authStore.isFetching" class="login-submit-btn w-full">
            <PhUserPlus />
            Create Account
          </Button>
          <p class="forgot-pass">
            Have an account?
            <router-link class="underline" to="/login">Log in</router-link>
          </p>
          <p class="forgot-pass">
            <router-link class="underline" to="/forgot-password"
              >Forgot password?</router-link
            >
          </p>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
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
