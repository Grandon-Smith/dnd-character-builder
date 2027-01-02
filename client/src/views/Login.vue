<script setup>
  import AuthLayout from '../components/AuthLayout.vue';
  import TextInput from '../components/TextInput.vue';
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../store/authStore.js';
  import {
    createAuthField,
    checkEmail,
    checkPassword,
    clearFieldError,
  } from '../composables/useAuthForm.js';

  const router = useRouter();
  const authStore = useAuthStore();
  authStore.setErrorMsg('');

  const emailInput = createAuthField();
  const passwordInput = createAuthField();

  async function submitLoginForm() {
    authStore.setErrorMsg('');

    checkEmail(emailInput);
    checkPassword(passwordInput);

    if (emailInput.value.hasError || passwordInput.value.hasError) {
      return;
    }

    try {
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
  <AuthLayout title="Welcome Back">
    <form class="auth-form" @submit.prevent="submitLoginForm">
      <TextInput
        :errorMsg="emailInput.errorMsg"
        :hasError="emailInput.hasError"
        inputId="email"
        labelText="Email"
        :maxLength="75"
        autocomplete="email"
        placeHolder="you@example.com"
        v-model="emailInput.textVal"
        @update:modelValue="clearFieldError(emailInput, authStore)"
      />
      <TextInput
        v-model="passwordInput.textVal"
        labelText="Password"
        inputType="password"
        autocomplete="current-password"
        inputId="password"
        :maxLength="20"
        placeHolder="Enter your password"
        :hasError="passwordInput.hasError"
        :errorMsg="passwordInput.errorMsg"
        @update:modelValue="clearFieldError(passwordInput, authStore)"
      />
      <p role="alert" v-if="authStore.errorMsg">
        {{ authStore.errorMsg }}
      </p>
      <p class="auth-form__recovery">
        <router-link to="/forgot-password">Forgot password?</router-link>
      </p>
      <button
        :disabled="authStore.isFetching"
        class="button button--primary"
        type="submit"
      >
        Log in
      </button>
      <p class="auth-form__alternative">
        New adventurer? <router-link to="/create-account">Create account</router-link>
      </p>
    </form>
  </AuthLayout>
</template>
