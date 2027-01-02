<script setup>
import { ref } from "vue";

defineProps({
  errorMsg: String,
  hasError: Boolean,
  inputId: { type: String, required: true },
  inputType: { type: String, default: "text" },
  labelText: { type: String, required: true },
  maxLength: { type: Number, default: 30 },
  placeHolder: String,
  modelValue: { type: String, required: true },
  autocomplete: String,
});
defineEmits(["update:modelValue"]);
const revealed = ref(false);
</script>

<template>
  <div class="text-input">
    <label :for="inputId">{{ labelText }}</label>
    <div class="text-input__control">
      <input
        :id="inputId"
        :maxlength="maxLength"
        :placeholder="placeHolder"
        :type="revealed ? 'text' : inputType"
        :value="modelValue"
        :autocomplete="autocomplete"
        :aria-invalid="hasError"
        :aria-describedby="hasError ? `${inputId}-error` : undefined"
        @input="$emit('update:modelValue', $event.target.value)"
      />
      <button
        v-if="inputType === 'password'"
        type="button"
        :aria-label="revealed ? 'Hide password' : 'Show password'"
        @click="revealed = !revealed"
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          aria-hidden="true"
        >
          <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          <path v-if="revealed" d="M3 3L21 21" />
        </svg>
      </button>
    </div>
    <p v-if="hasError" :id="`${inputId}-error`" role="alert">{{ errorMsg }}</p>
  </div>
</template>

<style scoped>
.text-input {
  text-align: left;
}
.text-input__control {
  position: relative;
  margin-top: 0.3rem;
}
input {
  padding: 0.7rem 0.85rem;
}
.text-input__control:has(button) input {
  padding-right: 3rem;
}
button {
  position: absolute;
  inset: 0 0 0 auto;
  width: 3rem;
  color: #68533b;
  display: grid;
  place-items: center;
}
[aria-invalid="true"] {
  border-color: var(--red);
}
</style>
