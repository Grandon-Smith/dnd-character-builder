<script setup>
  import { computed } from 'vue';
  import CharacterProfileImage from './CharacterProfileImage.vue';

  const props = defineProps({
    characterData: {
      type: Object,
      required: true,
    },
    avatarSrc: {
      type: String,
      default: '',
    },
    avatarError: {
      type: String,
      default: '',
    },
    isSaving: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['avatar-selected']);

  function onAvatarFileChange(event) {
    emit('avatar-selected', event);
  }

  const classDisplay = computed(() => {
    const classes = props.characterData.classes;

    if (!classes?.length) {
      return '';
    }

    const formatted = classes.map((cls) => {
      const name = cls.name || '';
      return cls.subclass ? `${name} (${cls.subclass})` : name;
    });

    return 'Class: ' + formatted.join(' | ');
  });

  const levelDisplay = computed(() => {
    const classes = props.characterData.classes;
    const totalLevel = props.characterData.level;

    if (!classes?.length) {
      return `Level: ${totalLevel}`;
    }

    if (classes.length === 1) {
      return `Level: ${totalLevel}`;
    }

    const breakdown = classes.map((cls) => `${cls.name}: ${cls.level}`).join(', ');

    return `Level: ${totalLevel} - ${breakdown}`;
  });
</script>

<template>
  <section class="heading-section">
    <div>
      <h3>{{ classDisplay }}</h3>
      <h3>{{ levelDisplay }}</h3>
      <h3>Background: {{ props.characterData.background || 'acolyte' }}</h3>
      <h3>Add inspiration up here. btn to add it?</h3>
    </div>
    <CharacterProfileImage :avatar-src="props.avatarSrc" />

    <div v-if="!props.avatarSrc" class="avatar-controls">
      <label for="sheet-avatar-upload">Update Avatar</label>
      <input
        id="sheet-avatar-upload"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        :disabled="props.isSaving"
        @change="onAvatarFileChange"
      />
      <p v-if="props.avatarError" class="avatar-error">{{ props.avatarError }}</p>
    </div>
  </section>
</template>

<style scoped lang="scss">
  .heading-section {
    display: flex;
    flex-direction: column;
    width: 100%;
  }

  .avatar-controls {
    margin-bottom: 1rem;
  }

  .avatar-error {
    color: #b00020;
  }

  @media only screen and (min-width: 600px) {
    .heading-section {
      flex-direction: row;
      gap: 1rem;
      padding: 0.5rem;
    }
  }
</style>
