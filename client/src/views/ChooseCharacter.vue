<script setup>
  import ChooseCharacterCard from '../components/ChooseCharacterCard.vue';
  import NavHeader from '../components/NavHeader.vue';
  import { useCharacterStore } from '../store/characterStore.js';
  import { onBeforeMount } from 'vue';

  const characterStore = useCharacterStore();

  onBeforeMount(() => {
    // Lazy-load list so repeated visits can reuse cached store data.
    if (!characterStore.characters.length) {
      characterStore.getAllCharacters().catch(() => {
        // Store handles error state.
      });
    }
  });

  async function handleDeleteCharacter(characterId) {
    try {
      await characterStore.deleteCharacter(characterId);
    } catch {
      // Store handles error state.
    }
  }
</script>

<template>
  <NavHeader headerText="Choose Character" />
  <main class="page">
    <section
      v-if="characterStore.characters.length"
      role="region"
      class="characters-container"
    >
      <ChooseCharacterCard
        v-for="character in characterStore.characters"
        :characterObj="character"
        :busy="characterStore.isFetching"
        :key="character._id"
        @delete-character="handleDeleteCharacter"
      />
    </section>
    <p v-if="characterStore.errorMsg" role="alert">{{ characterStore.errorMsg }}</p>
    <p v-else-if="!characterStore.characters.length">
      {{ characterStore.isFetching ? 'Loading characters…' : 'Create your first character to begin.' }}
    </p>
    <router-link to="/create-character" class="btn-1">Create Character</router-link>
  </main>
</template>

<style scoped>
  main { text-align: center; }
  .characters-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 1.25rem;
  }
  .btn-1 { margin-top: 2rem; }
</style>
