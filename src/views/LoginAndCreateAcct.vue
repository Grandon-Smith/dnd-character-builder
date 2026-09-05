<script setup>
import { ref, watch } from "vue";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { validateEmail } from "../utils.js";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../store/authStore.js";
import {
  PhEnvelopeSimple,
  PhLock,
  PhDoorOpen,
  PhUserPlus,
} from "@phosphor-icons/vue";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const isCreateAcctPage = ref(route.path === "/create-account");

const usernameInput = ref({
  textVal: "",
  hasError: false,
  errorMsg: "",
});
const emailInput = ref({
  textVal: "",
  hasError: false,
  errorMsg: "",
});
const passwordInput = ref({
  textVal: "",
  hasError: false,
  errorMsg: "",
});

// Client-side guard for faster UX; server still enforces final validation.
function checkEmail() {
  let isEmailValid = false;
  if (!emailInput.value.textVal.length) {
    emailInput.value.hasError = true;
    emailInput.value.errorMsg = "Please enter an email address";
    return;
  }

  isEmailValid = validateEmail(emailInput.value.textVal);

  if (!isEmailValid) {
    emailInput.value.hasError = true;
    emailInput.value.errorMsg = "Please enter a valid email address";
    return;
  }
}

function checkName() {
  if (usernameInput.value.textVal.length < 3) {
    usernameInput.value.hasError = true;
    if (!usernameInput.value.textVal.length) {
      usernameInput.value.errorMsg = "Please enter a user name";
      return;
    }
    usernameInput.value.errorMsg = "User name must be longer";
  }
}

function checkPassword() {
  if (!passwordInput.value.textVal.length) {
    passwordInput.value.hasError = true;
    passwordInput.value.errorMsg = "Please enter a password";
    return;
  }
}

// Resets error state per field on text change.
function clearFieldError(field) {
  if (field.value.hasError) {
    field.value.hasError = false;
    field.value.errorMsg = "";
  }

  authStore.setErrorMsg("");
}

// Handles both login and register+login flows using authStore actions.
async function submitLoginForm() {
  authStore.setErrorMsg("");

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

    await router.push("/choose-character");
  } catch {
    // Error message is set by authStore.
  }
}

watch(
  () => route.path,
  (newPath) => {
    isCreateAcctPage.value = newPath === "/create-account";
  },
);
</script>

<template>
  <div
    class="login-screen-container flex flex-col items-center min-h-screen justify-center"
  >
    <form @submit.prevent="submitLoginForm">
      <h1 class="text-4xl font-extrabold mb-8 text-shadow-lg">
        {{
          isCreateAcctPage
            ? "Welcome New Adventurer!"
            : "Welcome Back Adventurer"
        }}
      </h1>
      <div class="w-full mb-6">
        <FieldSet>
          <FieldGroup>
            <Field v-if="isCreateAcctPage">
              <FieldLabel class="font-bold" for="username">
                <PhUserPlus :size="24" /> Username
              </FieldLabel>
              <Input
                class="w-full bg-white"
                id="username"
                type="text"
                placeholder="Baron von Swordson"
                v-model="usernameInput.textVal"
                @input="clearFieldError(usernameInput)"
              />
              <FieldError v-if="usernameInput.hasError">{{
                usernameInput.errorMsg
              }}</FieldError>
              <FieldDescription v-else>
                Enter your adventurer name.
              </FieldDescription>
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
                @input="clearFieldError(emailInput)"
              />
              <FieldError v-if="emailInput.hasError">{{
                emailInput.errorMsg
              }}</FieldError>
              <FieldDescription v-else>
                Enter your email address.
              </FieldDescription>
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
                @input="clearFieldError(passwordInput)"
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
          <PhUserPlus v-if="isCreateAcctPage" />
          <PhDoorOpen v-else />

          {{ isCreateAcctPage ? "Create Account" : "Log in" }}
        </Button>
        <p class="forgot-pass" v-if="isCreateAcctPage">
          Have an account?
          <router-link class="underline" to="/login">Log in</router-link>
        </p>
        <p class="forgot-pass" v-if="isCreateAcctPage">
          <router-link class="underline" to="/forgot-password"
            >Forgot password?</router-link
          >
        </p>
        <div v-if="!isCreateAcctPage">
          Don't have an account?
          <router-link class="underline" to="/create-account"
            >Sign up</router-link
          >
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
.login-screen-container {
  background-image: url("../assets/login-bg.jpg");
  background-size: cover;
}
</style>

