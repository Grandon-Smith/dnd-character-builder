<script setup>
  defineProps({
    character: {
      type: Object,
      required: true,
    },
  });
</script>

<template>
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
</template>
