import { ref } from 'vue';
import { validateEmail } from '../utils.js';

// Shared field factory keeps the { textVal, hasError, errorMsg } shape consistent.
export function createAuthField() {
  return ref({
    textVal: '',
    hasError: false,
    errorMsg: '',
  });
}

// Client-side guard for faster UX; server still enforces final validation.
export function checkEmail(emailInput) {
  if (!emailInput.value.textVal.length) {
    emailInput.value.hasError = true;
    emailInput.value.errorMsg = 'Please enter an email address';
    return;
  }

  if (!validateEmail(emailInput.value.textVal)) {
    emailInput.value.hasError = true;
    emailInput.value.errorMsg = 'Please enter a valid email address';
  }
}

export function checkPassword(passwordInput, minLength = 1) {
  if (!passwordInput.value.textVal.length) {
    passwordInput.value.hasError = true;
    passwordInput.value.errorMsg = 'Please enter a password';
  } else if (passwordInput.value.textVal.length < minLength) {
    passwordInput.value.hasError = true;
    passwordInput.value.errorMsg = `Password must be at least ${minLength} characters`;
  }
}

export function checkName(usernameInput) {
  if (usernameInput.value.textVal.trim().length < 3) {
    usernameInput.value.hasError = true;
    usernameInput.value.errorMsg = !usernameInput.value.textVal.trim().length
      ? 'Please enter a user name'
      : 'User name must be longer';
  }
}

// Resets error state per field on text change.
// `field` arrives already unwrapped since the template auto-unwraps top-level refs.
export function clearFieldError(field, authStore) {
  if (field.hasError) {
    field.hasError = false;
    field.errorMsg = '';
  }

  authStore.setErrorMsg('');
}
