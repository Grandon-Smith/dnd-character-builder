<script setup>
  import { computed, ref, watch } from 'vue';
  import { useReferenceStore } from '../../store/referenceStore.js';
  import { calcAbilityModifier } from '../../utils.js';

  import { scoreBreakdown, baseForTotal, calculateScore } from '../../utils/abilityScores.js';

  const props = defineProps({
    editing: Boolean,
    character: {
      type: Object,
      required: true,
    },
  });

  const references = useReferenceStore();
  const manual = ref(props.editing);
  const abilityMaximums = computed(() => {
    const hasLevelTwentyBarbarian = props.character.classes.some(
      (characterClass) =>
        characterClass.name === 'barbarian' && characterClass.level === 20,
    );

    return {
      strength: hasLevelTwentyBarbarian ? 24 : 20,
      dexterity: 20,
      constitution: hasLevelTwentyBarbarian ? 24 : 20,
      intelligence: 20,
      wisdom: 20,
      charisma: 20,
    };
  });

  watch(
    abilityMaximums,
    (maximums) => {
      for (const [ability, maximum] of Object.entries(maximums)) {
        if (props.character.abilityScores[ability] > maximum) {
          props.character.abilityScores[ability] = maximum;
        }
      }
    },
    { immediate: true },
  );

  const breakdown = computed(() => scoreBreakdown(props.character, references));

  function editTotal(stat, input) {
    if (!input.validity.valid) return;
    const row = breakdown.value[stat];
    props.character.abilityScores[stat] = baseForTotal(input.valueAsNumber, row.raw, abilityMaximums.value[stat], row.sources);
  }

  const calculated = computed(() => {
    const modifier = calcAbilityModifier(breakdown.value.constitution.total);
    return props.character.classes.reduce((total, cls, index) => {
      const die = references.classByKey(cls.name)?.hitDie;
      if (!die || !cls.level) return total;
      const first = index === 0 ? 1 : 0;
      const gain = Math.max(1, die / 2 + 1 + modifier);
      return total + first * Math.max(1, die + modifier) + (cls.level - first) * gain;
    }, 0);
  });

  watch([calculated, manual], ([max, override]) => {
    if (!override) props.character.hitPoints.max = max;
  }, { immediate: true });
</script>

<template>
  <fieldset class="ability-health__scores form-section u-auto-grid">
    <legend>Ability Scores</legend>
    <div v-for="(row, stat) in breakdown" :key="stat">
      <label :for="stat">{{ stat.charAt(0).toUpperCase() + stat.slice(1) }}{{ row.lines.some(line => line.amount) ? '*' : '' }}</label>
      <input
        :id="stat"
        :value="row.total"
        @input="editTotal(stat, $event.target)"
        :aria-describedby="row.lines.length ? `breakdown-${stat}` : undefined"
        :min="calculateScore(1, row.sources).total"
        :max="calculateScore(abilityMaximums[stat], row.sources).total"
        type="number"
        required
      />
      <small v-if="row.lines.length" :id="`breakdown-${stat}`">
        Score: {{ row.raw }}
        <span v-for="line in row.lines" :key="line.name"><br>{{ line.name }}: +{{ line.amount }}</span>
      </small>
    </div>
  </fieldset>

  <fieldset class="ability-health__hp form-section">
    <legend>Hit Points</legend>
    <template v-if="manual">
      <label for="hp-max">Max HP</label>
      <input class="ability-health__hp-input" id="hp-max" v-model.number="character.hitPoints.max" type="number" min="1" required />
    </template>
    <div v-else>
      <strong>Max HP: <output>{{ calculated }}</output></strong>
      <p>Full hit die at first level, fixed gains after, plus Constitution modifier each level.</p>
    </div>
    <button type="button" class="ability-health__mode button button--secondary button--compact" @click="manual = !manual">
      {{ manual ? 'Use calculated HP' : 'Enter HP manually' }}
    </button>
  </fieldset>
</template>

<style scoped>
.ability-health__scores { --column-min: 7.6rem; }
.ability-health__hp-input { max-width: 8rem; }
.ability-health__mode { display: block; margin-top: .75rem; }
</style>
