<script setup>
  import { ref, computed, watch } from 'vue';
  import { calcProficiencyBonus, calcAbilityModifier } from '../utils';

  import { calculateScore } from '../utils/abilityScores.js';

  const props = defineProps({
    breakdown: {
      required: true,
    },
    infoHeader: String,
    characterLevel: Number,
    characterClasses: {
      type: Array,
      default: () => [],
    },
    savingThrowProfs: Array,
    isSaving: Boolean,
  });

  const emit = defineEmits(['save-ability-scores']);

  const baseScores = computed(() => Object.fromEntries(Object.entries(props.breakdown).map(([stat, row]) => [stat, row.raw])));
  const isEditing = ref(false);
  const editScores = ref({ ...baseScores.value });
  const validationError = ref('');

  const abilityMaximums = computed(() => {
    const hasLevelTwentyBarbarian = props.characterClasses.some(
      (characterClass) =>
        characterClass.name === 'barbarian' && characterClass.level === 20,
    );

    return Object.fromEntries(
      Object.keys(baseScores.value).map((ability) => [
        ability,
        hasLevelTwentyBarbarian &&
        (ability === 'strength' || ability === 'constitution')
          ? 24
          : 20,
      ]),
    );
  });

  watch(
    () => baseScores.value,
    (newScores) => {
      if (!isEditing.value) {
        editScores.value = { ...newScores };
      }
    },
    { deep: true },
  );

  const isDirty = computed(() => {
    return Object.keys(baseScores.value).some(
      (key) => Number(editScores.value[key]) !== Number(baseScores.value[key]),
    );
  });

  const actionLabel = computed(() => {
    if (!isEditing.value) {
      return 'edit';
    }

    return isDirty.value ? 'save' : 'cancel';
  });

  const hasInvalidScore = computed(() => {
    return Object.entries(editScores.value).some(([ability, value]) => {
      const score = Number(value);
      return !Number.isInteger(score) || score < 1 || score > abilityMaximums.value[ability];
    });
  });

  function startEditing() {
    editScores.value = { ...baseScores.value };
    validationError.value = '';
    isEditing.value = true;
  }

  function cancelEditing() {
    editScores.value = { ...baseScores.value };
    validationError.value = '';
    isEditing.value = false;
  }

  function handleActionClick() {
    if (!isEditing.value) {
      startEditing();
      return;
    }

    if (!isDirty.value) {
      cancelEditing();
      return;
    }

    if (hasInvalidScore.value) {
      validationError.value = 'Ability scores must be integers between 1 and the class maximum.';
      return;
    }

    validationError.value = '';
    emit('save-ability-scores', {
      strength: Number(editScores.value.strength),
      dexterity: Number(editScores.value.dexterity),
      constitution: Number(editScores.value.constitution),
      intelligence: Number(editScores.value.intelligence),
      wisdom: Number(editScores.value.wisdom),
      charisma: Number(editScores.value.charisma),
    });
    isEditing.value = false;
  }

  const totals = computed(() => Object.fromEntries(Object.entries(props.breakdown).map(([stat, row]) =>
    [stat, isEditing.value ? calculateScore(Number(editScores.value[stat]), row.sources).total : row.total])));

  function calcSavingThrow(key) {
    const mod = calcAbilityModifier(totals.value[key]);
    const pb = calcProficiencyBonus(props.characterLevel);
    const proficient = props.savingThrowProfs?.includes(key);

    return proficient ? mod + pb : mod;
  }
</script>

<template>
  <section class="ability-scores panel">
    <div class="u-split-row">
      <h2>{{ infoHeader }}</h2>
      <button class="button button--secondary button--compact" :disabled="isSaving" @click="handleActionClick">
        {{ actionLabel }}
      </button>
    </div>
    <p v-if="validationError" role="alert">{{ validationError }}</p>
    <div class="u-scroll-x">
      <table class="source-table ability-scores__table source-table--numeric">
        <thead>
          <tr>
            <th>Ability</th>
            <th>Score</th>
            <th>Modifier</th>
            <th>Saves</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(value, key, i) in totals"
            :key="key + i"
          >
            <td>{{ key }}{{ breakdown[key].lines.some(line => line.amount) ? '*' : '' }}</td>
            <td>
              <input
                v-if="isEditing"
                type="number"
                v-model.number="editScores[key]"
                min="1"
                :max="abilityMaximums[key]"
                step="1"
                :aria-label="key" class="ability-scores__input"
                :aria-describedby="`score-maximum-${key}`"
              />
              <span v-else>{{ value }}</span>
              <small v-if="isEditing" :id="`score-maximum-${key}`" class="ability-scores__hint">
                Base score · Total: {{ value }}
              </small>
            </td>
            <td>
              <span>
                {{
                  calcAbilityModifier(value) >= 0
                    ? '+' + calcAbilityModifier(value)
                    : calcAbilityModifier(value)
                }}
              </span>
            </td>
            <td>
              {{
                calcSavingThrow(key) >= 0
                  ? '+' + calcSavingThrow(key)
                  : calcSavingThrow(key)
              }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
  .ability-scores__input { width: 4.5rem; padding: .25rem; }
  .ability-scores__table td:first-child { text-transform: capitalize; }
</style>
