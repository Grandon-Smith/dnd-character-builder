<script setup>
  import { computed, ref } from 'vue';
  import { ASSET_BASE_URL } from '../services/characters.js';
  import CharacterProfileImage from './CharacterProfileImage.vue';
  import ConfirmPopover from './ConfirmPopover.vue';

  const props = defineProps({
    characterObj: {
      type: Object,
      required: true,
    },
    busy: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['delete-character']);
  const showMenu = ref(false);
  const confirmPopoverRef = ref(null);

  // Uploaded avatars are stored as server-relative paths, so resolve against API host.
  const avatarSrc = computed(() => {
    const url = props.characterObj?.avatarUrl;

    if (!url) {
      return '';
    }

    return url.startsWith('http') ? url : `${ASSET_BASE_URL}${url}`;
  });

  function toggleMenu() {
    showMenu.value = !showMenu.value;
  }

  function openDeleteConfirm() {
    showMenu.value = false;
    confirmPopoverRef.value?.open();
  }

  function handleConfirmDelete() {
    emit('delete-character', props.characterObj._id);
    confirmPopoverRef.value?.close();
  }
</script>

<template>
  <article class="character-card">
    <div class="character-card__actions" @click.stop>
      <button
        type="button"
        class="character-card__toggle"
        :disabled="busy"
        :aria-expanded="showMenu"
        aria-label="Character actions"
        @click="toggleMenu"
      >
        •••
      </button>
      <div v-if="showMenu" class="character-card__menu">
        <button
          type="button"
          class="character-card__menu-item"
          :disabled="busy"
          @click="openDeleteConfirm"
        >
          Delete
        </button>
      </div>
    </div>

    <router-link class="character-card__link panel" :to="'/character-sheet/' + characterObj._id">
      <CharacterProfileImage :avatar-src="avatarSrc" />
      <div class="character-card__info">
        <h3>{{ characterObj.name }}</h3>
        <p>
          Class:
          <span v-for="classes in characterObj.classes" :key="classes.name"
            >{{ classes.name + ' ' }}
          </span>
        </p>
        <p>Level: {{ characterObj.level }}</p>
      </div>
    </router-link>

    <ConfirmPopover
      ref="confirmPopoverRef"
      title="Delete Character"
      :message="`Delete ${characterObj.name}? This action cannot be undone.`"
      confirmText="Delete"
      cancelText="Cancel"
      :busy="busy"
      @confirm="handleConfirmDelete"
    />
  </article>
</template>

<style scoped>
  .character-card { position: relative; }
  .character-card__link {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding-right: 2.8rem;
    height: 100%;
    color: var(--ink);
    text-align: left;
    text-decoration: none;
    text-transform: capitalize;
    overflow-wrap: anywhere;
    border-top: 3px solid var(--red);
  }
  .character-card__link:hover { background: #fff8e7; }
  .character-card__actions { position: absolute; top: .4rem; right: .4rem; }
  .character-card__toggle { width: 2.25rem; height: 2.25rem; }
  .character-card__menu { position: absolute; right: 0; background: var(--paper); border: 1px solid var(--line); z-index: 2; }
  .character-card__menu-item { padding: .6rem 1rem; }
  .character-card__menu-item:hover, .character-card__toggle:hover { background: var(--sage); }
</style>
