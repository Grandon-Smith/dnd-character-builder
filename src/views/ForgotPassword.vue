<script setup>
  import AuthLayout from '../components/AuthLayout.vue';
  import { computed, ref } from 'vue';
  import TextInput from '../components/TextInput.vue';
  import { validateEmail } from '../utils.js';
  import { useAuthStore } from '../store/authStore.js';

  const authStore = useAuthStore();
  authStore.setErrorMsg('');

  const usernameInput = ref({ textVal: '', hasError: false, errorMsg: '' });
  const emailInput = ref({ textVal: '', hasError: false, errorMsg: '' });
  const passwordInput = ref({ textVal: '', hasError: false, errorMsg: '' });

  const identityVerified = ref(false);
  const successMsg = ref('');

  const canSubmitIdentity = computed(
    () => !!usernameInput.value.textVal.trim() && !!emailInput.value.textVal.trim(),
  );

  function clearFieldError(fieldRef) {
    fieldRef.value.hasError = false;
    fieldRef.value.errorMsg = '';
  }

  function setTextInputValue(inputField, e) {
    const fields = {
      usernameInput,
      emailInput,
      passwordInput,
    };

    const target = fields[inputField]?.value;

    if (!target) {
      return;
    }

    target.textVal = e.target.value;

    if (target.hasError) {
      target.hasError = false;
      target.errorMsg = '';
    }

    successMsg.value = '';
    authStore.setErrorMsg('');
  }

  function validateIdentityInputs() {
    clearFieldError(usernameInput);
    clearFieldError(emailInput);

    if (!usernameInput.value.textVal.trim()) {
      usernameInput.value.hasError = true;
      usernameInput.value.errorMsg = 'Please enter your username';
    }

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
    clearFieldError(passwordInput);

    if (!passwordInput.value.textVal.length) {
      passwordInput.value.hasError = true;
      passwordInput.value.errorMsg = 'Please enter a new password';
    } else if (passwordInput.value.textVal.length < 8) {
      passwordInput.value.hasError = true;
      passwordInput.value.errorMsg = 'Password must be at least 8 characters';
    }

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
    <form @submit.prevent="identityVerified ? resetPassword() : verifyIdentity()">
      <TextInput
        :errorMsg="usernameInput.errorMsg"
        :hasError="usernameInput.hasError"
        inputId="forgot-username"
        labelText="Username"
        placeHolder="Username"
        :textInput="usernameInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('usernameInput', e)"
      />

      <TextInput
        :errorMsg="emailInput.errorMsg"
        :hasError="emailInput.hasError"
        inputId="forgot-email"
        labelText="Email"
        autocomplete="email"
        placeHolder="you@example.com"
        :textInput="emailInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('emailInput', e)"
      />

      <TextInput
        v-if="identityVerified"
        :errorMsg="passwordInput.errorMsg"
        :hasError="passwordInput.hasError"
        inputId="forgot-password"
        inputType="password"
        autocomplete="new-password"
        labelText="New Password"
        placeHolder="New password"
        :textInput="passwordInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('passwordInput', e)"
      />

      <p role="alert" v-if="authStore.errorMsg">
        {{ authStore.errorMsg }}
      </p>
      <p v-if="successMsg" role="status">{{ successMsg }}</p>

      <button
        :disabled="authStore.isFetching || (!identityVerified && !canSubmitIdentity)"
        class="btn-1"
        type="submit"
      >
        {{ identityVerified ? 'Update Password' : 'Verify Account' }}
      </button>

      <p class="alternative"><router-link to="/login">Back to login</router-link></p>
    </form>
  </AuthLayout>
</template>
