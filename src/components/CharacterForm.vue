<script setup>
  import { computed, onMounted, ref, toRaw, watch } from 'vue';
  import { useReferenceStore } from '../store/referenceStore.js';
  import NavHeader from './NavHeader.vue';
  import { createSquareAvatarDataUrl } from '../utils/image.js';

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

  // Adds a new empty class row for multiclass entry.
  function addClass() {
    character.value.classes.push({ name: '', subclass: '', level: 1 });
  }

  // Removes a class row at the selected index.
  function removeClass(index) {
    character.value.classes.splice(index, 1);
  }

  // Adds a new feat selection row.
  function addFeat() {
    character.value.feats.push('');
  }

  // Removes a feat selection row.
  function removeFeat(index) {
    character.value.feats.splice(index, 1);
  }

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
      <fieldset class="identity">
        <legend>Identity</legend>
        <label for="name">Character Name</label>
        <input id="name" v-model="character.name" required maxlength="50" />

        <label for="race">Race</label>
        <select id="race" v-model="character.race" required>
          <option v-for="race in raceOptions" :value="race.key" :key="race.key">
            {{ race.name }}
          </option>
        </select>
      </fieldset>

      <fieldset>
        <legend>Classes</legend>
        <div class="class-row" v-for="(cls, index) in character.classes" :key="index">
          <label :for="`class-name-${index}`">Class Name</label>
          <select :id="`class-name-${index}`" v-model="cls.name" required>
            <option
              v-for="charClass in classOptions"
              :key="charClass.key"
              :value="charClass.key"
            >
              {{ charClass.name }}
            </option>
          </select>

          <label :for="`class-subclass-${index}`">Subclass (optional)</label>
          <input
            :id="`class-subclass-${index}`"
            v-model="cls.subclass"
            type="text"
            maxlength="80"
          />

          <label :for="`class-level-${index}`">Class Level</label>
          <input
            :id="`class-level-${index}`"
            v-model.number="cls.level"
            type="number"
            min="1"
            required
          />

          <button
            :disabled="isSubmitting"
            class="secondary"
            type="button"
            @click="removeClass(index)"
          >
            Remove
          </button>
        </div>
        <button :disabled="isSubmitting" class="secondary" type="button" @click="addClass">
          Add Class
        </button>
      </fieldset>

      <fieldset class="scores">
        <legend>Ability Scores</legend>
        <div v-for="(value, stat) in character.abilityScores" :key="stat">
          <label :for="stat">{{ stat.charAt(0).toUpperCase() + stat.slice(1) }}</label>
          <input
            :id="stat"
            v-model.number="character.abilityScores[stat]"
            type="number"
            required
          />
        </div>
      </fieldset>

      <fieldset>
        <legend>Hit Points</legend>
        <label for="hp-max">Max HP</label>
        <input
          id="hp-max"
          v-model.number="character.hitPoints.max"
          type="number"
          required
        />
      </fieldset>

      <fieldset>
        <legend>Avatar</legend>
        <label for="avatar-upload">Upload Avatar (square crop applied)</label>
        <input
          id="avatar-upload"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          @change="onAvatarSelected"
        />
        <p v-if="avatarError" role="alert">{{ avatarError }}</p>
        <div v-if="avatarPreviewUrl" class="avatar-preview-wrapper">
          <img :src="avatarPreviewUrl" alt="Avatar preview" class="avatar-preview" />
        </div>
      </fieldset>

      <fieldset>
        <legend>Feats</legend>
        <div class="feat-row" v-for="(feat, index) in character.feats" :key="`feat-${index}`">
          <label :for="`feat-${index}`">Feat</label>
          <select :id="`feat-${index}`" v-model="character.feats[index]" required>
            <option value="" disabled>Select feat</option>
            <option
              v-for="featOption in featOptions"
              :key="featOption.key"
              :value="featOption.key"
            >
              {{ featOption.name }}
            </option>
          </select>
          <button
            :disabled="isSubmitting"
            class="secondary"
            type="button"
            @click="removeFeat(index)"
          >
            Remove
          </button>
        </div>
        <button :disabled="isSubmitting" class="secondary" type="button" @click="addFeat">
          Add Feat
        </button>
      </fieldset>

      <fieldset class="skills">
        <legend>Skill Proficiencies</legend>

        <p>
          Choose {{ maxSkillChoices }} skills
          <strong>{{ selectedSkillCount }}/{{ maxSkillChoices }}</strong>
          selected
        </p>

        <div v-if="autoSkills.length">
          <p><strong>Automatic Proficiencies:</strong></p>
          <ul>
            <li v-for="skill in autoSkills" :key="`auto-${skill}`">
              {{ skill }}
            </li>
          </ul>
        </div>

        <div v-for="skill in availableSkills" :key="skill" class="skill">
          <label>
            <input
              type="checkbox"
              :value="skill"
              v-model="character.skillProficiencies"
              :disabled="
                disableUnselected && !character.skillProficiencies.includes(skill)
              "
            />
            {{ skill }}
          </label>
        </div>
      </fieldset>

      <button :disabled="isSubmitting" type="submit" class="btn-1">
        {{ submitLabel }}
      </button>
    </form>
  </div>
</template>

<style scoped>
  form { max-width: 55rem; display: grid; gap: 1.6rem; }
  fieldset { border: none; border-top: 1px solid var(--line); min-width: 0; }
  legend { padding-right: .75rem; margin-bottom: .65rem; }
  label { margin: .4rem 0 .25rem; }
  .secondary { margin-top: .7rem; font-size: .88rem; }
  .class-row, .feat-row { margin-bottom: .75rem; }
  .scores, .skills {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.6rem), 1fr));
    gap: .45rem;
  }
  .skills { grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); }
  .skills > :not(.skill) { grid-column: 1 / -1; }
  .skill label { font-weight: normal; }
  .skill input { margin-right: .45rem; }
  .avatar-preview { display: block; width: 8rem; margin-top: .75rem; border: 3px double var(--gold); }
  @media (min-width: 45rem) {
    .identity, .class-row, .feat-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 1rem;
      align-items: end;
    }
    .class-row { grid-template-columns: 1fr 1.2fr 7rem auto; }
    .feat-row { grid-template-columns: 1fr auto; }
    :is(.identity, .class-row, .feat-row) label { grid-row: 1; }
    :is(.identity, .class-row, .feat-row) :is(input, select) { grid-row: 2; }
    :is(.class-row, .feat-row) button { grid-row: 2; grid-column: -2; }
    #hp-max { width: 8rem; }
  }
</style>
