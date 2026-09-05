<script setup>
  import { ref } from 'vue';
  import { Button } from '@/components/ui/button';

  const props = defineProps({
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
  <div
    ref="popoverRef"
    popover="manual"
    class="confirm-popover rounded-lg border border-border bg-card text-card-foreground p-4 shadow-lg"
  >
    <h3 class="font-bold">{{ title }}</h3>
    <p class="text-sm text-muted-foreground">{{ message }}</p>
    <div class="mt-4 flex justify-end gap-2">
      <Button type="button" variant="outline" :disabled="busy" @click="onCancel">
        {{ cancelText }}
      </Button>
      <Button type="button" variant="destructive" :disabled="busy" @click="onConfirm">
        {{ confirmText }}
      </Button>
    </div>
  </div>
</template>

<style scoped>
  .confirm-popover {
    width: min(90vw, 24rem);
  }

  .confirm-popover::backdrop {
    background-color: rgba(0, 0, 0, 0.45);
  }
</style>
