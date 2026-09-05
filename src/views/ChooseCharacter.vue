<script setup>
  import ChooseCharacterCard from '../components/ChooseCharacterCard.vue';
  import NavHeader from '../components/NavHeader.vue';
  import { Button } from '@/components/ui/button';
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
  <div class="choose-character-container">
    <NavHeader :headerText="'Choose Character'" />
    <div class="page-shell">
      <div class="flex gap-4 py-3 text-sm">
        <router-link class="underline" to="/login">go login</router-link>
        <router-link class="underline" to="/">go home</router-link>
      </div>
      <section
        v-if="characterStore.characters.length"
        role="region"
        class="characters-container"
      >
        <ChooseCharacterCard
          v-for="(character, i) in characterStore.characters"
          :characterObj="character"
          :cardIndex="i"
          :busy="characterStore.isFetching"
          :key="character._id"
          @delete-character="handleDeleteCharacter"
        />
      </section>
      <p v-if="characterStore.errorMsg" class="text-destructive">
        {{ characterStore.errorMsg }}
      </p>
      <p v-if="!characterStore.characters.length" class="no-character-warn">
        Looks like you don't have a character yet. Lets change that!
      </p>
      <Button as-child size="lg" class="new-char-btn">
        <router-link to="/create-character">Create a new character!</router-link>
      </Button>
    </div>
  </div>
</template>

<style scoped>
  .choose-character-container {
    min-height: 100vh;
  }

  .characters-container {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    padding: 1rem 0;
  }

  .no-character-warn {
    padding: 1rem 0;
  }

  .new-char-btn {
    margin: 1.5rem auto;
    display: flex;
  }

  @media only screen and (min-width: 480px) {
    .characters-container {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
