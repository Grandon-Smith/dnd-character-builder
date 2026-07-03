<script setup>
  import TextInput from '../components/TextInput.vue';
  import { ref, watch } from 'vue';
  import { validateEmail } from '../utils.js';
  import { useRoute, useRouter } from 'vue-router';
  import { useAuthStore } from '../store/authStore.js';

  const route = useRoute();
  const router = useRouter();
  const authStore = useAuthStore();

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

  watch(
    () => route.path,
    (newPath) => {
      isCreateAcctPage.value = newPath === '/create-account';
    },
  );
</script>

<template>
  <div class="login-screen-container">
    <h1>
      {{ isCreateAcctPage ? 'Welcome New Adventurer!' : 'Welcome Back Adventurer' }}
    </h1>
    <form @submit.prevent="submitLoginForm">
      <TextInput
        v-if="isCreateAcctPage"
        :errorMsg="usernameInput.errorMsg"
        :hasError="usernameInput.hasError"
        inputId="username"
        labelText="username"
        :showLabel="false"
        placeHolder="Name"
        :textInput="usernameInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('usernameInput', e)"
      />
      <TextInput
        :errorMsg="emailInput.errorMsg"
        :hasError="emailInput.hasError"
        inputId="email"
        labelText="Email"
        :showLabel="false"
        :maxLength="75"
        placeHolder="Example@email.com"
        :textInput="emailInput.textVal"
        v-on:emitTextInput="(e) => setTextInputValue('emailInput', e)"
      />
      <TextInput
        :textInput="passwordInput.textVal"
        labelText="Password"
        :showLabel="false"
        inputType="password"
        inputId="password"
        :maxLength="20"
        placeHolder="Password"
        :hasError="passwordInput.hasError"
        :errorMsg="passwordInput.errorMsg"
        v-on:emitTextInput="(e) => setTextInputValue('passwordInput', e)"
      />
      <p v-if="authStore.errorMsg && authStore.errorMsg.length">
        {{ authStore.errorMsg }}
      </p>
      <button
        :disabled="authStore.isFetching"
        class="login-submit-btn btn-1"
        type="submit"
      >
        {{ isCreateAcctPage ? 'Create Account' : 'Log in' }}
      </button>
      <p class="forgot-pass" v-if="isCreateAcctPage">
        Have an account?
        <router-link to="/login">Log in</router-link>
      </p>
      <p class="forgot-pass">
        <router-link to="/forgot-password">Forgot password?</router-link>
      </p>
      <p v-if="!isCreateAcctPage">
        Don't have an account?
        <router-link to="/create-account">Sign up</router-link>
      </p>
    </form>
  </div>
</template>

<style scoped>
  .login-screen-container {
    background-image: url('../assets/login-bg.jpg');
    background-size: cover;
    height: 100%;
    padding: 20% 0 0 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow: auto;
  }

  .login-screen-container h1 {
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

  .login-submit-btn {
    border-radius: 0.3rem;
    width: 8em;
    margin: 2rem auto 1rem auto;
  }

  .forgot-pass {
    margin-bottom: 1rem;
  }

  @media only screen and (min-width: 350px) {
    .login-screen-container {
      padding: 20% 1.5rem 0 1.5rem;
    }
    form {
      padding: 0 2rem;
    }
  }
</style>
