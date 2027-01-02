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
  <section class="character-heading">
    <div>
      <h3>{{ classDisplay }}</h3>
      <h3>{{ levelDisplay }}</h3>
      <h3>Background: {{ (characterData.background || 'acolyte').replaceAll('_', ' ') }}</h3>
      <h3>Race: {{ characterData.race }}</h3>
    </div>
    <CharacterProfileImage class="character-heading__portrait" :avatar-src="props.avatarSrc" />

    <div v-if="!props.avatarSrc" class="character-heading__upload">
      <label for="sheet-avatar-upload">Update Avatar</label>
      <input
        id="sheet-avatar-upload"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        :disabled="props.isSaving"
        @change="onAvatarFileChange"
      />
      <p v-if="props.avatarError" class="u-error">{{ props.avatarError }}</p>
    </div>
  </section>
</template>

<style scoped>
  .character-heading { display: flex; gap: 1.25rem; align-items: center; flex-wrap: wrap; }
  .character-heading > * { min-width: 0; }
  .character-heading__portrait { order: -1; }
  h3 { font-size: 1rem; line-height: 1.6; }
  .character-heading__upload { margin-left: auto; }
</style>
