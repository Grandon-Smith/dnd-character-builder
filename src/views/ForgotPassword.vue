<script setup>
  import { computed, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import TextInput from '../components/TextInput.vue';
  import { validateEmail } from '../utils.js';
  import { useAuthStore } from '../store/authStore.js';

  const router = useRouter();
  const authStore = useAuthStore();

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

  async function goToLogin() {
    await router.push('/login');
  }
</script>

<template>
  <div class="forgot-password-screen-container">
    <h1>Forgot Password</h1>
    <form @submit.prevent="identityVerified ? resetPassword() : verifyIdentity()">
      <TextInput
        :errorMsg="usernameInput.errorMsg"
        :hasError="usernameInput.hasError"
        inputId="forgot-username"
        labelText="Username"
        :showLabel="false"
        placeHolder="Username"
        :textInput="usernameInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('usernameInput', e)"
      />

      <TextInput
        :errorMsg="emailInput.errorMsg"
        :hasError="emailInput.hasError"
        inputId="forgot-email"
        labelText="Email"
        :showLabel="false"
        placeHolder="Example@email.com"
        :textInput="emailInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('emailInput', e)"
      />

      <TextInput
        v-if="identityVerified"
        :errorMsg="passwordInput.errorMsg"
        :hasError="passwordInput.hasError"
        inputId="forgot-password"
        inputType="password"
        labelText="New Password"
        :showLabel="false"
        placeHolder="New password"
        :textInput="passwordInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('passwordInput', e)"
      />

      <p v-if="authStore.errorMsg && authStore.errorMsg.length">
        {{ authStore.errorMsg }}
      </p>
      <p v-if="successMsg" class="success-msg">{{ successMsg }}</p>

      <button
        :disabled="authStore.isFetching || (!identityVerified && !canSubmitIdentity)"
        class="forgot-submit-btn btn-1"
        type="submit"
      >
        {{ identityVerified ? 'Update Password' : 'Verify Account' }}
      </button>

      <p class="forgot-pass">
        Remembered your password?
        <router-link to="/login">Log in</router-link>
      </p>
    </form>
  </div>
</template>

<style scoped>
  .forgot-password-screen-container {
    background-image: url('../assets/login-bg.jpg');
    background-size: cover;
    height: 100%;
    padding: 20% 0 0 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow: auto;
  }

  .forgot-password-screen-container h1 {
    font-weight: 800;
    text-align: center;
  }

  form {
    width: 100%;
    max-width: 25em;
    padding: 0 1.5em;
    margin: 2em 0;
    display: flex;
    flex-direction: column;
  }

  .forgot-submit-btn {
    border-radius: 0.3rem;
    width: 11em;
    margin: 2rem auto 1rem auto;
  }

  .secondary-btn {
    width: 10em;
    margin: 0 auto;
  }

  .success-msg {
    color: #0a5c22;
    font-weight: 600;
  }

  .forgot-pass {
    margin-bottom: 1rem;
  }

  @media only screen and (min-width: 350px) {
    .forgot-password-screen-container {
      padding: 20% 1.5rem 0 1.5rem;
    }

    form {
      padding: 0 2rem;
    }
  }
</style>
