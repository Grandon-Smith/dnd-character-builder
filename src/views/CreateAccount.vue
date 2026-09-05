<script setup>
  import {
    Field,
    FieldDescription,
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
    class="login-screen-container flex flex-col items-center min-h-screen justify-center"
  >
    <form @submit.prevent="submitCreateAccountForm">
      <h1 class="text-4xl font-extrabold mb-8 text-shadow-lg">Welcome New Adventurer!</h1>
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
              <FieldDescription v-else> Enter your adventurer name. </FieldDescription>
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
              <FieldDescription v-else> Enter your email address. </FieldDescription>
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
              <FieldDescription v-else>
                Must be at least 8 characters long.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>
        <p v-if="authStore.errorMsg && authStore.errorMsg.length" class="mt-4">
          {{ authStore.errorMsg }}
        </p>
      </div>
      <div class="flex items-center justify-between gap-4">
        <Button :disabled="authStore.isFetching" class="login-submit-btn">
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
</template>

<!-- <style scoped src="./auth-shared.css"></style> -->
