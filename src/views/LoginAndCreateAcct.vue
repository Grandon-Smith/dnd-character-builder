<script setup>
  import AuthLayout from '../components/AuthLayout.vue';
  import TextInput from '../components/TextInput.vue';
  import { ref } from 'vue';
  import { validateEmail } from '../utils.js';
  import { useRoute, useRouter } from 'vue-router';
  import { useAuthStore } from '../store/authStore.js';

  const route = useRoute();
  const router = useRouter();
  const authStore = useAuthStore();
  authStore.setErrorMsg('');

  const isCreateAcctPage = ref(route.path === '/create-account');

  const usernameInput = ref({
    textVal: '',
    hasError: false,
    errorMsg: '',
  });
  const emailInput = ref({
    textVal: '',
    hasError: false,
    errorMsg: '',
  });
  const passwordInput = ref({
    textVal: '',
    hasError: false,
    errorMsg: '',
  });

  // Client-side guard for faster UX; server still enforces final validation.
  function checkEmail() {
    let isEmailValid = false;
    if (!emailInput.value.textVal.length) {
      emailInput.value.hasError = true;
      emailInput.value.errorMsg = 'Please enter an email address';
      return;
    }

    isEmailValid = validateEmail(emailInput.value.textVal);

    if (!isEmailValid) {
      emailInput.value.hasError = true;
      emailInput.value.errorMsg = 'Please enter a valid email address';
      return;
    }
  }

  function checkName() {
    if (usernameInput.value.textVal.length < 3) {
      usernameInput.value.hasError = true;
      if (!usernameInput.value.textVal.length) {
        usernameInput.value.errorMsg = 'Please enter a user name';
        return;
      }
      usernameInput.value.errorMsg = 'User name must be longer';
    }
  }

  function checkPassword() {
    if (!passwordInput.value.textVal.length) {
      passwordInput.value.hasError = true;
      passwordInput.value.errorMsg = 'Please enter a password';
      return;
    }
  }

  // Normalizes TextInput emit handling for all field refs.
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
      // reset error status per field on text change
      target.hasError = false;
      target.errorMsg = '';
    }

    authStore.setErrorMsg('');
  }

  // Handles both login and register+login flows using authStore actions.
  async function submitLoginForm() {
    authStore.setErrorMsg('');

    if (isCreateAcctPage.value) {
      checkName();
    }

    checkEmail();
    checkPassword();

    if (
      emailInput.value.hasError ||
      passwordInput.value.hasError ||
      usernameInput.value.hasError
    ) {
      return;
    }

    try {
      if (isCreateAcctPage.value) {
        await authStore.register({
          username: usernameInput.value.textVal,
          email: emailInput.value.textVal,
          password: passwordInput.value.textVal,
        });
        await authStore.login({
          email: emailInput.value.textVal,
          password: passwordInput.value.textVal,
        });
      } else {
        await authStore.login({
          email: emailInput.value.textVal,
          password: passwordInput.value.textVal,
        });
      }

      await router.push('/choose-character');
    } catch {
      // Error message is set by authStore.
    }
  }

</script>

<template>
  <AuthLayout :title="isCreateAcctPage ? 'Create Account' : 'Welcome Back'">
    <form @submit.prevent="submitLoginForm">
      <TextInput
        v-if="isCreateAcctPage"
        :errorMsg="usernameInput.errorMsg"
        :hasError="usernameInput.hasError"
        inputId="username"
        labelText="Username"
        placeHolder="Choose a username"
        :textInput="usernameInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('usernameInput', e)"
      />
      <TextInput
        :errorMsg="emailInput.errorMsg"
        :hasError="emailInput.hasError"
        inputId="email"
        labelText="Email"
        :maxLength="75"
        autocomplete="email"
        placeHolder="you@example.com"
        :textInput="emailInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('emailInput', e)"
      />
      <TextInput
        :textInput="passwordInput.textVal"
        labelText="Password"
        inputType="password"
        :autocomplete="isCreateAcctPage ? 'new-password' : 'current-password'"
        inputId="password"
        :maxLength="20"
        placeHolder="Enter your password"
        :hasError="passwordInput.hasError"
        :errorMsg="passwordInput.errorMsg"
        v-on:emitTextInput="(e) => setTextInputValue('passwordInput', e)"
      />
      <p role="alert" v-if="authStore.errorMsg">
        {{ authStore.errorMsg }}
      </p>
      <p v-if="!isCreateAcctPage" class="forgot">
        <router-link to="/forgot-password">Forgot password?</router-link>
      </p>
      <button
        :disabled="authStore.isFetching"
        class="btn-1"
        type="submit"
      >
        {{ isCreateAcctPage ? 'Create Account' : 'Log in' }}
      </button>
      <p v-if="isCreateAcctPage" class="alternative">
        Already have an account? <router-link to="/login">Log in</router-link>
      </p>
      <p v-else class="alternative">
        New adventurer? <router-link to="/create-account">Create account</router-link>
      </p>
    </form>
  </AuthLayout>
</template>
