<script setup>
import { computed, onMounted, ref, toRaw, watch } from "vue";
import { useReferenceStore } from "../store/referenceStore.js";
import { rawScores } from "../utils/abilityScores.js";
import { featOptionsFor } from "../utils/featEligibility.js";
import NavHeader from "./NavHeader.vue";
import { createSquareAvatarDataUrl } from "../utils/image.js";
import DefiningTraitsSection from "./character-form/DefiningTraitsSection.vue";
import AbilityAndHealthSection from "./character-form/AbilityAndHealthSection.vue";
import AvatarUploadSection from "./character-form/AvatarUploadSection.vue";
import FeatsAndSkillsSection from "./character-form/FeatsAndSkillsSection.vue";

const props = defineProps({
  editing: Boolean,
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
    default: "",
  },
  isSubmitting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["submit-character"]);

const referenceStore = useReferenceStore();

const character = ref(structuredClone(props.initialCharacter));
character.value.featAbilityChoices ||= {};
const avatarDataUrl = ref("");
const avatarPreviewUrl = ref(props.initialAvatarUrl || "");
const avatarError = ref("");

// Rehydrate the local form when parent-provided character data changes.
watch(
  () => props.initialCharacter,
  (value) => {
    character.value = structuredClone(value);
    character.value.featAbilityChoices ||= {};
    avatarDataUrl.value = "";
  },
  { deep: true },
);

// Convert previous-format saved totals once, after feat references are available.
watch([character, () => referenceStore.loaded], ([draft, loaded]) => {
  if (!loaded || draft.scoresAreRaw) return;
  draft.abilityScores = rawScores(draft, referenceStore);
  draft.scoresAreRaw = true;
}, { immediate: true, flush: 'sync' });

// Keep preview synced to persisted avatar unless a new local upload is staged.
watch(
  () => props.initialAvatarUrl,
  (value) => {
    if (!avatarDataUrl.value) {
      avatarPreviewUrl.value = value || "";
    }
  },
);

const background = computed(() =>
  referenceStore.backgrounds.find(
    (option) => option.key === character.value.background,
  ),
);
const sources = computed(() =>
  [
    ...character.value.classes.map((cls) =>
      referenceStore.classByKey(cls.name),
    ),
    referenceStore.raceByKey(character.value.race),
    background.value,
  ].filter(Boolean),
);
const autoSkills = computed(() => [
  ...new Set(sources.value.flatMap((source) => source.autoProficiencies)),
]);
const availableSkills = computed(() => {
  const pool = new Set(sources.value.flatMap((source) => source.skills));
  return [...pool].filter((skill) => !autoSkills.value.includes(skill));
});
const maxSkillChoices = computed(() =>
  Math.min(
    availableSkills.value.length,
    sources.value.reduce((sum, source) => sum + source.skillChoices, 0),
  ),
);
const selectedSkillCount = computed(
  () =>
    character.value.skillProficiencies.filter((skill) =>
      availableSkills.value.includes(skill),
    ).length,
);

// Replace grants and prune invalid choices together, after reference loading.
watch(
  [autoSkills, availableSkills, maxSkillChoices, () => referenceStore.loaded],
  ([granted, pool, limit, loaded], previous) => {
    if (!loaded) return;
    const oldGrants = previous?.[0] ?? [];
    const picks = character.value.skillProficiencies.filter(
      (skill) => pool.includes(skill) && !oldGrants.includes(skill),
    );
    character.value.skillProficiencies = [...granted, ...picks.slice(0, limit)];
  },
  { immediate: true },
);

// Process avatar uploads into a square preview/data URL for submission.
async function onAvatarSelected(event) {
  const file = event.target.files?.[0];

  if (!file) {
    return;
  }

  avatarError.value = "";

  try {
    const squareDataUrl = await createSquareAvatarDataUrl(file);
    avatarDataUrl.value = squareDataUrl;
    avatarPreviewUrl.value = squareDataUrl;
  } catch (error) {
    avatarDataUrl.value = "";
    avatarPreviewUrl.value = "";
    avatarError.value = error.message || "Unable to process avatar image.";
  }
}

// Emit a normalized payload and staged avatar to the parent page.
const featOptions = computed(() => featOptionsFor(character.value, referenceStore));
const hasInvalidFeat = computed(() => featOptions.value.some(feat => !feat.eligible && character.value.feats.includes(feat.key)));

function submitCharacter() {
  if (hasInvalidFeat.value) return;
  character.value.level = character.value.classes.reduce(
    (sum, c) => sum + c.level,
    0,
  );

  const hp = character.value.hitPoints;
  hp.current = props.editing ? Math.min(hp.current, hp.max) : hp.max;
  emit("submit-character", {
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
    <p v-if="!referenceStore.loaded">{{ referenceStore.errorMsg || "Loading character options…" }}</p>
    <form v-else class="character-form page panel" @submit.prevent="submitCharacter">
      <DefiningTraitsSection
        :character="character"
        :background="background"
        :isSubmitting="isSubmitting"
      >
        <AvatarUploadSection
          :avatarPreviewUrl="avatarPreviewUrl"
          :avatarError="avatarError"
          @avatar-selected="onAvatarSelected"
        />
      </DefiningTraitsSection>

      <AbilityAndHealthSection :character="character" :editing="editing" />

      <FeatsAndSkillsSection
        :character="character"
        :featOptions="featOptions"
        :autoSkills="autoSkills"
        :availableSkills="availableSkills"
        :maxSkillChoices="maxSkillChoices"
        :selectedSkillCount="selectedSkillCount"
        :disableUnselected="selectedSkillCount >= maxSkillChoices"
        :isSubmitting="isSubmitting"
      />

      <button :disabled="isSubmitting || hasInvalidFeat" type="submit" class="button button--primary">
        {{ submitLabel }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.character-form {
  max-width: 55rem;
  display: grid;
  gap: 1.6rem;
}
</style>
