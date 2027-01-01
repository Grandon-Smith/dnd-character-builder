<script setup>
  import { computed, onMounted, ref, toRaw, watch } from 'vue';
  import { useReferenceStore } from '../store/referenceStore.js';
  import NavHeader from './NavHeader.vue';
  import { createSquareAvatarDataUrl } from '../utils/image.js';
  import DefiningTraitsSection from './character-form/DefiningTraitsSection.vue';
  import AbilityAndHealthSection from './character-form/AbilityAndHealthSection.vue';
  import AvatarUploadSection from './character-form/AvatarUploadSection.vue';
  import FeatsAndSkillsSection from './character-form/FeatsAndSkillsSection.vue';

  const props = defineProps({
    headerText: {
      type: String,
      required: true,
    },
    submitLabel: {
      type: String,
      required: true,
    },
    initialCharacter: {
      type: Object,
      required: true,
    },
    initialAvatarUrl: {
      type: String,
      default: '',
    },
    isSubmitting: {
      type: Boolean,
      default: false,
    },
  });

  const emit = defineEmits(['submit-character']);

  const referenceStore = useReferenceStore();

  const character = ref(structuredClone(props.initialCharacter));
  const avatarDataUrl = ref('');
  const avatarPreviewUrl = ref(props.initialAvatarUrl || '');
  const avatarError = ref('');

  const backgroundData = {
    acolyte: { autoProficiencies: ['Insight', 'Religion'], skillChoices: 0, skills: [] },
    charlatan: {
      autoProficiencies: ['Deception', 'Sleight of Hand'],
      skillChoices: 0,
      skills: [],
    },
    criminal: {
      autoProficiencies: ['Deception', 'Stealth'],
      skillChoices: 0,
      skills: [],
    },
    entertainer: {
      autoProficiencies: ['Acrobatics', 'Performance'],
      skillChoices: 0,
      skills: [],
    },
    folkhero: {
      autoProficiencies: ['Animal Handling', 'Survival'],
      skillChoices: 0,
      skills: [],
    },
    guildartisan: {
      autoProficiencies: ['Insight', 'Persuasion'],
      skillChoices: 0,
      skills: [],
    },
    hermit: { autoProficiencies: ['Medicine', 'Religion'], skillChoices: 0, skills: [] },
    noble: { autoProficiencies: ['History', 'Persuasion'], skillChoices: 0, skills: [] },
    outlander: {
      autoProficiencies: ['Athletics', 'Survival'],
      skillChoices: 0,
      skills: [],
    },
    sage: { autoProficiencies: ['Arcana', 'History'], skillChoices: 0, skills: [] },
    sailor: {
      autoProficiencies: ['Athletics', 'Perception'],
      skillChoices: 0,
      skills: [],
    },
    soldier: {
      autoProficiencies: ['Athletics', 'Intimidation'],
      skillChoices: 0,
      skills: [],
    },
    urchin: {
      autoProficiencies: ['Sleight of Hand', 'Stealth'],
      skillChoices: 0,
      skills: [],
    },
  };

  // Rehydrate the local form when parent-provided character data changes.
  watch(
    () => props.initialCharacter,
    (value) => {
      character.value = structuredClone(value);
      avatarDataUrl.value = '';
    },
    { deep: true },
  );

  // Keep preview synced to persisted avatar unless a new local upload is staged.
  watch(
    () => props.initialAvatarUrl,
    (value) => {
      if (!avatarDataUrl.value) {
        avatarPreviewUrl.value = value || '';
      }
    },
  );

  // Build quick class lookup by key for downstream skill calculations.
  const classMap = computed(() => {
    const map = {};
    for (const classRef of referenceStore.classes) {
      map[classRef.key] = classRef;
    }
    return map;
  });

  // Build quick race lookup by key for downstream skill calculations.
  const raceMap = computed(() => {
    const map = {};
    for (const raceRef of referenceStore.races) {
      map[raceRef.key] = raceRef;
    }
    return map;
  });

  // Normalize selected race key for consistent lookups.
  const selectedRace = computed(() => character.value.race?.toLowerCase() || '');

  // Race-granted automatic proficiencies.
  const raceAutoSkills = computed(() => {
    const race = raceMap.value[selectedRace.value];
    return race?.autoProficiencies || [];
  });

  // Race-provided optional proficiency pool.
  const raceSelectableSkills = computed(() => {
    const race = raceMap.value[selectedRace.value];
    return race?.skills || [];
  });

  // Number of optional race skills the player may select.
  const raceSkillChoices = computed(() => {
    const race = raceMap.value[selectedRace.value];
    return race?.skillChoices || 0;
  });

  // Dropdown option collections from shared reference data.
  const classOptions = computed(() => referenceStore.classes);
  const raceOptions = computed(() => referenceStore.races);
  const featOptions = computed(() => referenceStore.feats);

  // Lightweight class-name list used by rules calculations.
  const selectedClassNames = computed(() => character.value.classes.map((c) => c.name));
  // Normalize background key for static rules lookup.
  const selectedBackground = computed(
    () => character.value.background?.toLowerCase() || '',
  );

  // Background-granted automatic proficiencies.
  const backgroundAutoSkills = computed(() => {
    const bg = backgroundData[selectedBackground.value];
    return bg?.autoProficiencies || [];
  });

  // Background-provided optional proficiency pool.
  const backgroundSelectableSkills = computed(() => {
    const bg = backgroundData[selectedBackground.value];
    return bg?.skills || [];
  });

  // Number of optional background skills the player may select.
  const backgroundSkillChoices = computed(() => {
    const bg = backgroundData[selectedBackground.value];
    return bg?.skillChoices || 0;
  });

  // Aggregate all auto-granted skills from class, race, and background.
  const autoSkills = computed(() => {
    const set = new Set();

    selectedClassNames.value.forEach((cls) => {
      (classMap.value[cls]?.autoProficiencies || []).forEach((s) => set.add(s));
    });

    raceAutoSkills.value.forEach((s) => set.add(s));
    backgroundAutoSkills.value.forEach((s) => set.add(s));

    return [...set];
  });

  // Compute all currently selectable skills, excluding auto-granted entries.
  const availableSkills = computed(() => {
    const skills = new Set();

    selectedClassNames.value.forEach((cls) => {
      (classMap.value[cls]?.skills || []).forEach((skill) => skills.add(skill));
    });

    raceSelectableSkills.value.forEach((skill) => skills.add(skill));
    backgroundSelectableSkills.value.forEach((skill) => skills.add(skill));

    autoSkills.value.forEach((auto) => skills.delete(auto));
    raceAutoSkills.value.forEach((auto) => skills.delete(auto));
    backgroundAutoSkills.value.forEach((auto) => skills.delete(auto));

    return [...skills];
  });

  // Total manual skill selections permitted by current build choices.
  const maxSkillChoices = computed(() => {
    const classChoices = selectedClassNames.value.reduce(
      (sum, cls) => sum + (classMap.value[cls]?.skillChoices || 0),
      0,
    );

    return classChoices + raceSkillChoices.value + backgroundSkillChoices.value;
  });

  // Count only manually selected skills (exclude automatic proficiencies).
  const selectedSkillCount = computed(() => {
    return character.value.skillProficiencies.filter(
      (skill) => !autoSkills.value.includes(skill),
    ).length;
  });

  // Prevent selecting more manual skills than the allowed total.
  const disableUnselected = computed(
    () => selectedSkillCount.value >= maxSkillChoices.value,
  );

  // Prune stale skill selections when the available pool changes.
  watch(availableSkills, (newList) => {
    character.value.skillProficiencies = character.value.skillProficiencies.filter(
      (skill) => newList.includes(skill),
    );
  });

  // Ensure auto-granted skills are always present and not duplicated in manual picks.
  watch(
    [autoSkills],
    () => {
      const current = character.value.skillProficiencies;
      const cleaned = current.filter((skill) => !autoSkills.value.includes(skill));
      character.value.skillProficiencies = [...autoSkills.value, ...cleaned];
    },
    { immediate: true },
  );

  // Process avatar uploads into a square preview/data URL for submission.
  async function onAvatarSelected(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    avatarError.value = '';

    try {
      const squareDataUrl = await createSquareAvatarDataUrl(file);
      avatarDataUrl.value = squareDataUrl;
      avatarPreviewUrl.value = squareDataUrl;
    } catch (error) {
      avatarDataUrl.value = '';
      avatarPreviewUrl.value = '';
      avatarError.value = error.message || 'Unable to process avatar image.';
    }
  }

  // Emit a normalized payload and staged avatar to the parent page.
  function submitCharacter() {
    character.value.level = character.value.classes.reduce((sum, c) => sum + c.level, 0);

    emit('submit-character', {
      character: structuredClone(toRaw(character.value)),
      avatarDataUrl: avatarDataUrl.value,
    });
  }

  // Safeguard load for reference data if app bootstrap did not complete it.
  onMounted(async () => {
    if (!referenceStore.loaded) {
      await referenceStore.loadReferenceData().catch(() => {});
    }
  });
</script>

<template>
  <div>
    <NavHeader :headerText="headerText" />
    <form class="page panel" @submit.prevent="submitCharacter">
      <DefiningTraitsSection
        :character="character"
        :classOptions="classOptions"
        :raceOptions="raceOptions"
        :isSubmitting="isSubmitting"
      />

      <AbilityAndHealthSection :character="character" />

      <AvatarUploadSection
        :avatarPreviewUrl="avatarPreviewUrl"
        :avatarError="avatarError"
        @avatar-selected="onAvatarSelected"
      />

      <FeatsAndSkillsSection
        :character="character"
        :featOptions="featOptions"
        :autoSkills="autoSkills"
        :availableSkills="availableSkills"
        :maxSkillChoices="maxSkillChoices"
        :selectedSkillCount="selectedSkillCount"
        :disableUnselected="disableUnselected"
        :isSubmitting="isSubmitting"
      />

      <button :disabled="isSubmitting" type="submit" class="btn-1">
        {{ submitLabel }}
      </button>
    </form>
  </div>
</template>

<style scoped>
  form { max-width: 55rem; display: grid; gap: 1.6rem; }
  form :deep(fieldset) { border: none; border-top: 1px solid var(--line); min-width: 0; }
  form :deep(legend) { padding-right: .75rem; margin-bottom: .65rem; }
  form :deep(label) { margin: .4rem 0 .25rem; }
  form :deep(.secondary) { margin-top: .7rem; font-size: .88rem; }
  form :deep(.class-row), form :deep(.feat-row) { margin-bottom: .75rem; }
  form :deep(.scores), form :deep(.skills) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.6rem), 1fr));
    gap: .45rem;
  }
  form :deep(.skills) { grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); }
  form :deep(.skills > :not(.skill)) { grid-column: 1 / -1; }
  form :deep(.skill label) { font-weight: normal; }
  form :deep(.skill input) { margin-right: .45rem; }
  form :deep(.avatar-preview) { display: block; width: 8rem; margin-top: .75rem; border: 3px double var(--gold); }
  @media (min-width: 45rem) {
    form :deep(.identity), form :deep(.class-row), form :deep(.feat-row) {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 1rem;
      align-items: end;
    }
    form :deep(.class-row) { grid-template-columns: 1fr 1.2fr 7rem auto; }
    form :deep(.feat-row) { grid-template-columns: 1fr auto; }
    form :deep(:is(.identity, .class-row, .feat-row) label) { grid-row: 1; }
    form :deep(:is(.identity, .class-row, .feat-row) :is(input, select)) { grid-row: 2; }
    form :deep(:is(.class-row, .feat-row) button) { grid-row: 2; grid-column: -2; }
    form :deep(#hp-max) { width: 8rem; }
  }
</style>
