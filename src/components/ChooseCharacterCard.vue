<script setup>
  import { computed, ref } from 'vue';
  import { ASSET_BASE_URL } from '../services/characters.js';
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
  <article class="card-shell">
    <div class="card-actions" @click.stop>
      <button
        type="button"
        class="menu-btn"
        :disabled="busy"
        aria-label="Character actions"
        @click="toggleMenu"
      >
        ...
      </button>
      <div v-if="showMenu" class="dropdown-menu">
        <button
          type="button"
          class="dropdown-item"
          :disabled="busy"
          @click="openDeleteConfirm"
        >
          Delete
        </button>
      </div>
    </div>

    <router-link class="character-container" :to="'/character-sheet/' + characterObj._id">
      <div class="character-img-wrapper">
        <img
          v-if="avatarSrc"
          :src="avatarSrc"
          alt="Character avatar"
          class="avatar-img"
        />
      </div>
      <div class="character-info-container">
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

<style scoped lang="scss">
  .card-shell {
    position: relative;
  }

  .character-container {
    border: 1px solid var(--clr-black-1);
    border-radius: 8px;
    background-color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin: 0 auto;
    padding: 0.75em;
    max-width: 22rem;
    min-width: 15rem;
    width: 100%;
    transition: transform 0.2s;

    &:hover {
      transform: scale(1.05);
    }
  }

  .card-actions {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    z-index: 2;
  }

  .menu-btn {
    width: 2rem;
    height: 2rem;
    border-radius: 999px;
    border: 1px solid #bdbdbd;
    background-color: #fff;
    line-height: 0;
    font-size: 1.1rem;
  }

  .dropdown-menu {
    position: absolute;
    top: 2.2rem;
    right: 0;
    background: #fff;
    border: 1px solid #bbb;
    border-radius: 0.35rem;
    min-width: 8rem;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
  }

  .dropdown-item {
    width: 100%;
    padding: 0.5rem 0.75rem;
    text-align: left;
    border: none;
    background: transparent;
  }

  .dropdown-item:hover {
    background-color: #f6eaea;
  }

  .character-img-wrapper {
    width: 30%;
    aspect-ratio: 1/1;
    background-color: pink;
    overflow: hidden;
  }

  .avatar-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .character-info-container {
    margin-top: 0.75rem;
    text-align: left;
    width: 100%;
  }

  .character-info-container h3 {
    font-weight: 500;
    line-height: 1.25rem;
  }

  @media only screen and (min-width: 400px) {
    .character-container {
      flex-direction: row;
      align-items: center;
      margin: 0 auto;
      padding: 1rem;
    }
    .character-info-container {
      text-align: left;
      margin-left: 3%;
      margin-top: 0;
    }
  }
</style>
