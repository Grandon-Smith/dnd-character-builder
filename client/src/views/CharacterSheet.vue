<script setup>
  import { onBeforeMount, computed, ref } from 'vue';
  import { useRoute } from 'vue-router';
  import { useCharacterStore } from '../store/characterStore.js';
  import { useReferenceStore } from '../store/referenceStore.js';
  import { ASSET_BASE_URL } from '../services/characters.js';
  import { createSquareAvatarDataUrl } from '../utils/image.js';
  import NavHeader from '../components/NavHeader.vue';
  import CharacterHeading from '../components/CharacterHeading.vue';
  import HealthBar from '../components/HealthBar.vue';
  import BaseStats from '../components/BaseStats.vue';
  import { scoreBreakdown } from '../utils/abilityScores.js';
  import AbilityScoresTable from '../components/AbilityScoresTable.vue';
  import SkillsTable from '../components/SkillsTable.vue';
  import FeatsTable from '../components/FeatsTable.vue';
  import AttacksTable from '../components/AttacksTable.vue';
  import EquipmentList from '../components/EquipmentList.vue';

  const characterStore = useCharacterStore();
  const referenceStore = useReferenceStore();
  const route = useRoute();
  // Selected character comes from store cache to keep view rendering reactive.
  const breakdown = computed(() => scoreBreakdown(characterStore.selectedCharacterData || {}, referenceStore));
  const characterData = computed(() => {
    const character = characterStore.selectedCharacterData;
    if (!character) return null;
    const abilityScores = Object.fromEntries(Object.entries(breakdown.value).map(([stat, row]) => [stat, row.total]));
    return { ...character, abilityScores };
  });
  const avatarError = ref('');
  const abilityScoresError = ref('');
  const hitPointsError = ref('');

  const avatarSrc = computed(() => {
    const url = characterData.value?.avatarUrl;

    if (!url) {
      return '';
    }

    return url.startsWith('http') ? url : `${ASSET_BASE_URL}${url}`;
  });

  onBeforeMount(async () => {
    // Ensures deep links work even when list cache is empty.
    await characterStore.ensureCharacterById(route.params.id);

    if (!referenceStore.loaded && !referenceStore.loading) {
      await referenceStore.loadReferenceData().catch(() => {
        // The store exposes the error until a successful retry.
      });
    }
  });

  async function onAvatarSelected(event) {
    const file = event.target.files?.[0];

    if (!file || !characterData.value?._id) {
      return;
    }

    avatarError.value = '';

    try {
      const squareDataUrl = await createSquareAvatarDataUrl(file);
      await characterStore.uploadAvatar(characterData.value._id, squareDataUrl);
    } catch (error) {
      avatarError.value = error.message || 'Unable to upload avatar.';
    }
  }

  async function onSaveAbilityScores(abilityScores) {
    if (!characterData.value?._id) {
      return;
    }

    abilityScoresError.value = '';

    try {
      await characterStore.updateAbilityScores(characterData.value._id, abilityScores);
    } catch (error) {
      abilityScoresError.value = error.message || 'Unable to save ability scores.';
    }
  }

  async function onSaveHitPoints(hitPoints) {
    if (!characterData.value?._id) {
      return;
    }

    hitPointsError.value = '';

    try {
      await characterStore.updateHitPoints(characterData.value._id, hitPoints);
    } catch (error) {
      hitPointsError.value = error.message || 'Unable to save hit points.';
    }
  }
</script>

<template>
  <div class="character-sheet" v-if="characterData">
    <NavHeader :headerText="characterData.name" />
    <main class="page character-sheet__layout">
      <CharacterHeading
        :characterData="characterData"
        :avatarSrc="avatarSrc"
        :avatarError="avatarError"
        :isSaving="characterStore.isFetching"
        @avatar-selected="onAvatarSelected"
      />
      <HealthBar
        :currentHP="characterData.hitPoints.current"
        :maxHP="characterData.hitPoints.max"
        :tempHP="characterData.hitPoints.temporary"
        :isSaving="characterStore.isFetching"
        @save-hit-points="onSaveHitPoints"
      />
      <p v-if="hitPointsError" class="u-error">{{ hitPointsError }}</p>
      <BaseStats :charData="characterData" />
      <p v-if="referenceStore.errorMsg" role="alert">{{ referenceStore.errorMsg }}</p>
      <div class="character-sheet__details">
        <AbilityScoresTable
          infoHeader="Ability Scores"
          :breakdown="breakdown"
          :characterLevel="characterData.level"
          :characterClasses="characterData.classes"
          :savingThrowProfs="characterData.savingThrowProficiencies"
          :isSaving="characterStore.isFetching || !referenceStore.loaded"
          @save-ability-scores="onSaveAbilityScores"
        />
        <p v-if="abilityScoresError" class="u-error">
          {{ abilityScoresError }}
        </p>
        <FeatsTable infoHeader="Feats" :selectedFeats="characterData.feats" :abilityChoices="characterData.featAbilityChoices" />
        <AttacksTable infoHeader="Attacks" :characterData="characterData" />
      </div>
      <SkillsTable class="character-sheet__skills"
        infoHeader="Skills"
        :characterLevel="characterData.level"
        :skillProfs="characterData.skillProficiencies"
        :abilityScores="characterData.abilityScores"
      />
      <EquipmentList
        :characterData="characterData"
        :isSaving="characterStore.isFetching"
      />
    </main>
  </div>
</template>

<style scoped>
  .character-sheet__layout, .character-sheet__details {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.4rem;
    align-items: start;
  }
  .character-sheet__layout > * { grid-column: 1 / -1; min-width: 0; }
  @media (min-width: 52rem) {
    .character-sheet__layout { grid-template-columns: 1.7fr 1fr; }
    .character-sheet__layout > .character-sheet__details, .character-sheet__layout > .character-sheet__skills { grid-column: auto; }
  }
</style>
