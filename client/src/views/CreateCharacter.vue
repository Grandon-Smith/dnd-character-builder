<script setup>
  import CharacterForm from '../components/CharacterForm.vue';
  import { useCharacterStore } from '../store/characterStore.js';
  import { useRouter } from 'vue-router';

  const characterStore = useCharacterStore();
  const router = useRouter();

  const defaultCharacter = {
    name: '',
    race: 'elf',
    subrace: '',
    classes: [{ name: 'wizard', level: 1 }],
    level: 1,
    abilityScores: {
      strength: 10,
      dexterity: 10,
      constitution: 10,
      intelligence: 10,
      wisdom: 10,
      charisma: 10,
    },
    hitPoints: {
      max: 10,
      current: 10,
      temporary: 0,
    },
    armorClass: 10,
    speed: 30,
    initiative: 2,
    background: 'acolyte',
    skillProficiencies: [],
    feats: [],
    savingThrowProficiencies: [],
    inventory: [],
    spells: [],
    notes: '',
    player: '',
  };

  async function onSubmitCharacter({ character, avatarDataUrl }) {
    try {
      const options = {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(character),
      };

      const newCharacter = await characterStore.createNewCharacter(options);

      if (avatarDataUrl) {
        await characterStore.uploadAvatar(newCharacter._id, avatarDataUrl);
      }

      await characterStore.getAllCharacters();
      router.push('/choose-character');
    } catch (error) {
      console.error(error);
      alert('Error creating character');
    }
  }
</script>

<template>
  <CharacterForm
    headerText="Create Your Character"
    submitLabel="Create Character"
    :initialCharacter="defaultCharacter"
    :isSubmitting="characterStore.isFetching"
    @submit-character="onSubmitCharacter"
  />
</template>
