<script setup>
import { computed } from "vue";
import { calcProficiencyBonus, calcAbilityModifier } from "../utils";

const props = defineProps({
  charData: Object,
});

// Passive Perception = 10 + Wisdom mod (+ proficiency if perception proficient).
const calcPassivePerception = computed(() => {
  let perceptionBonus =
    10 + calcAbilityModifier(props.charData.abilityScores["wisdom"]);

  if (props.charData.skillProficiencies?.includes("Perception")) {
    //if proficient in perception skill, add that to bonus
    perceptionBonus += calcProficiencyBonus(props.charData.level);
  }

  return perceptionBonus;
});
</script>

<template>
  <section class="base-stats panel">
    <h2>Base Stats</h2>
    <div class="base-stats__values">
      <div>
        Initiative: +{{
          calcAbilityModifier(charData.abilityScores["dexterity"])
        }}
      </div>
      <div>Speed: {{ charData.speed }}</div>
      <div>Proficiency: +{{ calcProficiencyBonus(charData.level) }}</div>
      <div>Passive Perception: {{ calcPassivePerception }}</div>
      <div>Armor Class: {{ charData.armorClass }}</div>
    </div>
  </section>
</template>

<style scoped>
.base-stats__values {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  justify-content: space-between;
  margin-top: 0.75rem;
  font-weight: bold;
}
</style>
