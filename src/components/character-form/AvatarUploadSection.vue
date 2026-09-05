<script setup>
  defineProps({
    avatarPreviewUrl: {
      type: String,
      default: '',
    },
    avatarError: {
      type: String,
      default: '',
    },
  });

  const emit = defineEmits(['avatar-selected']);

  function onAvatarSelected(event) {
    emit('avatar-selected', event);
  }
</script>

<template>
  <fieldset>
    <legend>Avatar</legend>
    <label for="avatar-upload">Upload Avatar (square crop applied)</label>
    <input
      id="avatar-upload"
      type="file"
      accept="image/png,image/jpeg,image/webp"
      @change="onAvatarSelected"
    />
    <p v-if="avatarError" class="text-destructive">{{ avatarError }}</p>
    <div v-if="avatarPreviewUrl" class="avatar-preview-wrapper">
      <img :src="avatarPreviewUrl" alt="Avatar preview" class="avatar-preview" />
    </div>
  </fieldset>
</template>

<style scoped>
  .avatar-preview-wrapper {
    width: 10rem;
    aspect-ratio: 1 / 1;
    margin: 0.5rem;
    border: 1px solid var(--border);
    overflow: hidden;
  }

  .avatar-preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
</style>
