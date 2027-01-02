<script setup>
  import AuthLayout from '../components/AuthLayout.vue';
  import TextInput from '../components/TextInput.vue';
  import { useRouter } from 'vue-router';
  import { useAuthStore } from '../store/authStore.js';
  import {
    createAuthField,
    checkName,
    checkEmail,
    checkPassword,
    clearFieldError,
  } from '../composables/useAuthForm.js';

  const router = useRouter();
  const authStore = useAuthStore();
  authStore.setErrorMsg('');

  const usernameInput = createAuthField();
  const emailInput = createAuthField();
  const passwordInput = createAuthField();

  async function submitCreateAccountForm() {
    authStore.setErrorMsg('');

    checkName(usernameInput);
    checkEmail(emailInput);
    checkPassword(passwordInput, 8);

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
  <AuthLayout title="Create Account">
    <form class="auth-form" @submit.prevent="submitCreateAccountForm">
      <TextInput
        :errorMsg="usernameInput.errorMsg"
        :hasError="usernameInput.hasError"
        inputId="username"
        labelText="Username"
        placeHolder="Choose a username"
        v-model="usernameInput.textVal"
        @update:modelValue="clearFieldError(usernameInput, authStore)"
      />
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
        autocomplete="new-password"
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
        Create Account
      </button>
      <p class="auth-form__alternative">
        Already have an account? <router-link to="/login">Log in</router-link>
      </p>
    </form>
  </AuthLayout>
</template>
