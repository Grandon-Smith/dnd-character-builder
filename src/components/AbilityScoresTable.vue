<script setup>
  import { ref, computed, watch } from 'vue';
  import { Button } from '@/components/ui/button';
  import { calcProficiencyBonus, calcAbilityModifier } from '../utils';

  const props = defineProps({
    infoArray: {
      required: true,
    },
    infoHeader: String,
    characterLevel: Number,
    savingThrowProfs: Array,
    isSaving: Boolean,
  });

  const emit = defineEmits(['save-ability-scores']);

  const isEditing = ref(false);
  const editScores = ref({ ...props.infoArray });
  const validationError = ref('');

  watch(
    () => props.infoArray,
    (newScores) => {
      if (!isEditing.value) {
        editScores.value = { ...newScores };
      }
    },
    { deep: true },
  );

  const isDirty = computed(() => {
    return Object.keys(props.infoArray).some(
      (key) => Number(editScores.value[key]) !== Number(props.infoArray[key]),
    );
  });

  const actionLabel = computed(() => {
    if (!isEditing.value) {
      return 'edit';
    }

    return isDirty.value ? 'save' : 'cancel';
  });

  const hasInvalidScore = computed(() => {
    return Object.values(editScores.value).some((value) => {
      const score = Number(value);
      return !Number.isInteger(score) || score < 3 || score > 24;
    });
  });

  function startEditing() {
    editScores.value = { ...props.infoArray };
    validationError.value = '';
    isEditing.value = true;
  }

  function cancelEditing() {
    editScores.value = { ...props.infoArray };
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
      validationError.value = 'All ability scores must be integers between 3 and 24.';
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

  function calcSavingThrow(key) {
    const source = isEditing.value ? editScores.value : props.infoArray;
    const mod = calcAbilityModifier(source[key]);
    const pb = calcProficiencyBonus(props.characterLevel);
    const proficient = props.savingThrowProfs?.includes(key);

    return proficient ? mod + pb : mod;
  }
</script>

<template>
  <section class="info-block-container parchment-card">
    <div class="table-header-row">
      <h2>{{ infoHeader }}</h2>
      <Button class="edit-btn" :disabled="isSaving" @click="handleActionClick">
        {{ actionLabel }}
      </Button>
    </div>
    <div class="torn-divider" aria-hidden="true"></div>
    <p v-if="validationError" class="text-destructive validation-error">
      {{ validationError }}
    </p>
    <div class="ability-table-wrapper">
      <table class="ability-table">
        <thead>
          <tr>
            <th>Score</th>
            <th>Ability</th>
            <th>Modifier</th>
            <th>Saves</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(value, key, i) in isEditing ? editScores : infoArray"
            :key="key + i"
          >
            <td>{{ key }}</td>
            <td>
              <input
                v-if="isEditing"
                type="number"
                v-model.number="editScores[key]"
                min="3"
                max="24"
                step="1"
                class="score-input"
              />
              <span v-else>{{ value }}</span>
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

<style scoped lang="scss">
  .info-block-container {
    position: relative;

    .validation-error {
      margin: 0.25rem 0.5rem 0.5rem 0.5rem;
    }

    .score-input {
      width: 4.5rem;
    }

    .ability-table-wrapper {
      overflow-x: auto;

      .ability-table {
        text-align: center;
        border-collapse: collapse;
        min-width: 300px; // or whatever width triggers overflow
        width: 100%;

        & td,
        th {
          border: 1px solid var(--border);
          padding: 8px;
          text-transform: capitalize;
        }

        & th {
          background-color: var(--muted);
        }

        & td:first-of-type {
          background-color: var(--muted);
        }

        & td:not(:first-of-type) {
          background-color: var(--card);
        }

        & tr > td:first-of-type,
        tr > th:first-of-type {
          text-align: right;
        }
      }
    }
  }
</style>
