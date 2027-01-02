<script setup>
  import { computed, onMounted, ref } from 'vue';
  import { useCharacterStore } from '../store/characterStore.js';
  import { ASSET_BASE_URL } from '../services/characters.js';
  import CharacterForm from '../components/CharacterForm.vue';
  import { useRoute, useRouter } from 'vue-router';

  const characterStore = useCharacterStore();
  const route = useRoute();
  const router = useRouter();

  const selectedCharacterData = computed(() => characterStore.selectedCharacterData);
  const formReady = ref(false);

  const fallbackCharacter = {
    name: '',
    race: 'elf',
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
    initiative: 0,
    background: 'acolyte',
    skillProficiencies: [],
    feats: [],
    savingThrowProficiencies: [],
    inventory: [],
    spells: [],
    notes: '',
  };

  const initialCharacter = computed(() => {
    const source = selectedCharacterData.value;

    if (!source?._id) {
      return fallbackCharacter;
    }

    return {
      name: source.name || '',
      race: source.race || 'elf',
      subrace: source.subrace || '',
      classes: source.classes?.map((cls) => ({
        name: cls.name,
        subclass: cls.subclass,
        level: cls.level,
      })) || [
        { name: 'wizard', level: 1 },
      ],
      level: source.level || 1,
      abilityScores: {
        strength: source.abilityScores?.strength ?? 10,
        dexterity: source.abilityScores?.dexterity ?? 10,
        constitution: source.abilityScores?.constitution ?? 10,
        intelligence: source.abilityScores?.intelligence ?? 10,
        wisdom: source.abilityScores?.wisdom ?? 10,
        charisma: source.abilityScores?.charisma ?? 10,
      },
      hitPoints: {
        max: source.hitPoints?.max ?? 10,
        current: source.hitPoints?.current ?? 10,
        temporary: source.hitPoints?.temporary ?? 0,
      },
      armorClass: source.armorClass ?? 10,
      speed: source.speed ?? 30,
      initiative: source.initiative ?? 0,
      background: source.background || 'acolyte',
      skillProficiencies: Array.isArray(source.skillProficiencies)
        ? [...source.skillProficiencies]
        : [],
      feats: Array.isArray(source.feats) ? [...source.feats] : [],
      scoresAreRaw: source.scoresAreRaw === true,
      equipped: (source.equipped || []).map(entry => ({ ...entry })),
      featAbilityChoices: { ...(source.featAbilityChoices || {}) },
      savingThrowProficiencies: Array.isArray(source.savingThrowProficiencies)
        ? [...source.savingThrowProficiencies]
        : [],
      inventory: Array.isArray(source.inventory) ? [...source.inventory] : [],
      spells: Array.isArray(source.spells) ? [...source.spells] : [],
      notes: source.notes || '',
    };
  });

  const initialAvatarUrl = computed(() => {
    const url = selectedCharacterData.value?.avatarUrl;

    if (!url) {
      return '';
    }

    return url.startsWith('http') ? url : `${ASSET_BASE_URL}${url}`;
  });

  onMounted(async () => {
    const characterId = route.params.id;
    await characterStore.ensureCharacterById(characterId);

    if (!selectedCharacterData.value?._id) {
      router.push('/choose-character');
      return;
    }

    formReady.value = true;
  });

  async function onSubmitCharacter({ character, avatarDataUrl }) {
    try {
      const characterId = selectedCharacterData.value?._id;

      if (!characterId) {
        return;
      }

      await characterStore.updateCharacter(characterId, character);

      if (avatarDataUrl) {
        await characterStore.uploadAvatar(characterId, avatarDataUrl);
      }

      await characterStore.getAllCharacters();
      router.push(`/character-sheet/${characterId}`);
    } catch (error) {
      console.error(error);
      alert('Error updating character');
    }
  }
</script>

<template>
  <CharacterForm
    v-if="formReady"
    editing
    headerText="Edit Character"
    submitLabel="Save Character"
    :initialCharacter="initialCharacter"
    :initialAvatarUrl="initialAvatarUrl"
    :isSubmitting="characterStore.isFetching"
    @submit-character="onSubmitCharacter"
  />
</template>
