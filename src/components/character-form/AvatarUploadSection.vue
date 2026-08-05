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
    <p v-if="avatarError" class="avatar-error">{{ avatarError }}</p>
    <div v-if="avatarPreviewUrl" class="avatar-preview-wrapper">
      <img :src="avatarPreviewUrl" alt="Avatar preview" class="avatar-preview" />
    </div>
  </fieldset>
</template>
