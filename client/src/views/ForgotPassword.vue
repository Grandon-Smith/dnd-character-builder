<script setup>
  import AuthLayout from '../components/AuthLayout.vue';
  import TextInput from '../components/TextInput.vue';
  import { computed, ref } from 'vue';
  import { useAuthStore } from '../store/authStore.js';
  import {
    createAuthField,
    checkEmail,
    checkPassword,
    clearFieldError,
  } from '../composables/useAuthForm.js';

  const authStore = useAuthStore();
  authStore.setErrorMsg('');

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

    checkEmail(emailInput);

    return !usernameInput.value.hasError && !emailInput.value.hasError;
  }

  function validatePasswordInput() {
    clearFieldError(passwordInput.value, authStore);
    checkPassword(passwordInput, 8);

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
</script>

<template>
  <AuthLayout title="Forgot Password">
    <form class="auth-form" @submit.prevent="identityVerified ? resetPassword() : verifyIdentity()">
      <TextInput
        :errorMsg="usernameInput.errorMsg"
        :hasError="usernameInput.hasError"
        inputId="forgot-username"
        labelText="Username"
        placeHolder="Username"
        v-model="usernameInput.textVal"
        @update:modelValue="clearFieldError(usernameInput, authStore); successMsg = ''"
      />

      <TextInput
        :errorMsg="emailInput.errorMsg"
        :hasError="emailInput.hasError"
        inputId="forgot-email"
        :maxLength="75"
        labelText="Email"
        autocomplete="email"
        placeHolder="you@example.com"
        v-model="emailInput.textVal"
        @update:modelValue="clearFieldError(emailInput, authStore); successMsg = ''"
      />

      <TextInput
        v-if="identityVerified"
        :errorMsg="passwordInput.errorMsg"
        :hasError="passwordInput.hasError"
        inputId="forgot-password"
        :maxLength="20"
        inputType="password"
        autocomplete="new-password"
        labelText="New Password"
        placeHolder="New password"
        v-model="passwordInput.textVal"
        @update:modelValue="clearFieldError(passwordInput, authStore); successMsg = ''"
      />

      <p role="alert" v-if="authStore.errorMsg">
        {{ authStore.errorMsg }}
      </p>
      <p v-if="successMsg" role="status">{{ successMsg }}</p>

      <button
        :disabled="authStore.isFetching || (!identityVerified && !canSubmitIdentity)"
        class="button button--primary"
        type="submit"
      >
        {{ identityVerified ? 'Update Password' : 'Verify Account' }}
      </button>

      <p class="auth-form__alternative"><router-link to="/login">Back to login</router-link></p>
    </form>
  </AuthLayout>
</template>
