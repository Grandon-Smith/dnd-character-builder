<script setup>
  import CharacterProfileImage from '../CharacterProfileImage.vue';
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
  <fieldset class="avatar-upload form-section">
    <legend>Avatar</legend>
    <label class="avatar-upload__label">
      <CharacterProfileImage class="avatar-upload__preview" :avatar-src="avatarPreviewUrl" />
      <span>
        <span class="avatar-upload__action button button--secondary button--compact">{{ avatarPreviewUrl ? 'Change Avatar' : 'Upload Avatar' }}</span>
        <small>PNG, JPEG or WebP · Cropped to a square</small>
      </span>
      <input class="u-visually-hidden" id="avatar-upload" type="file" accept="image/png,image/jpeg,image/webp" @change="onAvatarSelected" />
    </label>
    <p v-if="avatarError" role="alert">{{ avatarError }}</p>
  </fieldset>
</template>

<style scoped>
  .avatar-upload__label { display: flex; align-items: center; gap: 1rem; cursor: pointer; width: fit-content; }
  .avatar-upload__label:focus-within .avatar-upload__action { outline: var(--focus-ring); outline-offset: 3px; }
  .avatar-upload__label:hover .avatar-upload__action { background: #fff8de; }
  .avatar-upload__preview { width: clamp(5rem, 22vw, 7rem); }
  small { display: block; margin-top: .5rem; font-weight: normal; }
</style>
