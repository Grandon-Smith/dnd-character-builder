<script setup>
  import { ref } from 'vue';

  defineProps({
    title: {
      type: String,
      default: 'Confirm action',
    },
    message: {
      type: String,
      default: 'Are you sure?',
    },
    confirmText: {
      type: String,
      default: 'Confirm',
    },
    cancelText: {
      type: String,
      default: 'Cancel',
    },
    busy: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['confirm', 'cancel']);
  const popoverRef = ref(null);

  function open() {
    popoverRef.value?.showPopover();
  }

  function close() {
    popoverRef.value?.hidePopover();
  }

  async function onConfirm() {
    emit('confirm');
  }

  function onCancel() {
    emit('cancel');
    close();
  }

  defineExpose({
    open,
    close,
  });
</script>

<template>
  <div ref="popoverRef" popover="manual" class="confirm-popover">
    <h3>{{ title }}</h3>
    <p>{{ message }}</p>
    <div class="confirm-popover__actions">
      <button type="button" class="button button--secondary" :disabled="busy" @click="onCancel">
        {{ cancelText }}
      </button>
      <button type="button" class="button button--primary" :disabled="busy" @click="onConfirm">
        {{ confirmText }}
      </button>
    </div>
  </div>
</template>

<style scoped>
  .confirm-popover {
    margin: auto;
    background: var(--paper);
    border: 1px solid var(--gold);
    border-radius: 0.5rem;
    padding: 1rem;
    width: min(90vw, 24rem);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.2);
  }

  .confirm-popover::backdrop {
    background-color: rgba(0, 0, 0, 0.45);
  }

  .confirm-popover__actions {
    margin-top: 1rem;
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }
</style>
