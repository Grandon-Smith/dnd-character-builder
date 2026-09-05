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
  import AbilityScoresTable from '../components/AbilityScoresTable.vue';
  import SkillsTable from '../components/SkillsTable.vue';
  import FeatsTable from '../components/FeatsTable.vue';
  import AttacksTable from '../components/AttacksTable.vue';
  import EquipmentList from '../components/EquipmentList.vue';

  const characterStore = useCharacterStore();
  const referenceStore = useReferenceStore();
  const route = useRoute();
  // Selected character comes from store cache to keep view rendering reactive.
  const characterData = computed(() => characterStore.selectedCharacterData);
  const avatarError = ref('');
  const abilityScoresError = ref('');
  const hitPointsError = ref('');
  const referenceError = ref('');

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

    if (!referenceStore.loaded) {
      try {
        await referenceStore.loadReferenceData();
      } catch (error) {
        referenceError.value = error.message || 'Unable to load skills reference data.';
      }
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
  <div class="character-sheet-container" v-if="characterData">
    <NavHeader :headerText="characterData.name" />
    <div class="page-shell stats-sections-container">
      <CharacterHeading
        class="full-width"
        :characterData="characterData"
        :avatarSrc="avatarSrc"
        :avatarError="avatarError"
        :isSaving="characterStore.isFetching"
        @avatar-selected="onAvatarSelected"
      />
      <HealthBar
        class="full-width"
        :currentHP="characterData.hitPoints.current"
        :maxHP="characterData.hitPoints.max"
        :tempHP="characterData.hitPoints.temporary"
        :isSaving="characterStore.isFetching"
        @save-hit-points="onSaveHitPoints"
      />
      <p v-if="hitPointsError" class="text-destructive hit-points-error full-width">
        {{ hitPointsError }}
      </p>
      <BaseStats class="full-width" :charData="characterData" />
      <AbilityScoresTable
        infoHeader="Ability Scores"
        :infoArray="characterData.abilityScores"
        :characterLevel="characterData.level"
        :savingThrowProfs="characterData.savingThrowProficiencies"
        :isSaving="characterStore.isFetching"
        @save-ability-scores="onSaveAbilityScores"
      />
      <p v-if="abilityScoresError" class="text-destructive ability-score-error full-width">
        {{ abilityScoresError }}
      </p>
      <p v-if="referenceError" class="text-destructive ability-score-error full-width">
        {{ referenceError }}
      </p>
      <SkillsTable
        infoHeader="Skills"
        :characterLevel="characterData.level"
        :skillProfs="characterData.skillProficiencies"
        :abilityScores="characterData.abilityScores"
      />
      <FeatsTable infoHeader="Feats" :selectedFeats="characterData.feats" />
      <EquipmentList
        :characterData="characterData"
        :isSaving="characterStore.isFetching"
      />
      <AttacksTable infoHeader="Attacks" :characterData="characterData" />
    </div>
  </div>
</template>

<style scoped lang="scss">
  .character-sheet-container {
    width: 100%;
    min-height: 100vh;
    padding-bottom: 2rem;
  }

  .stats-sections-container {
    display: grid;
    grid-template-columns: 1fr;
    padding: 0.75rem 0;

    & > * {
      min-width: 0;
      margin-bottom: 1.5rem;
    }

    & > .full-width {
      grid-column: 1 / -1;
    }
  }

  @media (min-width: 1000px) {
    .page-shell.stats-sections-container {
      max-width: 75rem;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: 1.5rem;
    }
  }

  .ability-score-error {
    margin: -1rem 0.5rem 0.5rem 0.5rem;
  }

  .hit-points-error {
    margin: -1rem 0.5rem 0.5rem 0.5rem;
  }
</style>
