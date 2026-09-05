<script setup>
  import { computed, ref } from 'vue';
  import { ASSET_BASE_URL } from '../services/characters.js';
  import { Button } from '@/components/ui/button';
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
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        class="rounded-full"
        :disabled="busy"
        aria-label="Character actions"
        @click="toggleMenu"
      >
        ...
      </Button>
      <div v-if="showMenu" class="dropdown-menu">
        <Button
          type="button"
          variant="ghost"
          class="dropdown-item w-full justify-start text-destructive hover:text-destructive"
          :disabled="busy"
          @click="openDeleteConfirm"
        >
          Delete
        </Button>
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
    border: 1px solid var(--border);
    border-radius: 8px;
    background-color: var(--card);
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

  .dropdown-menu {
    position: absolute;
    top: 2.2rem;
    right: 0;
    background: var(--popover);
    border: 1px solid var(--border);
    border-radius: 0.35rem;
    min-width: 8rem;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
    overflow: hidden;
  }

  .character-img-wrapper {
    width: 30%;
    aspect-ratio: 1/1;
    background-color: var(--muted);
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
