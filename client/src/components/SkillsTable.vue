<script setup>
import { onMounted } from "vue";
import { useReferenceStore } from "../store/referenceStore";
import { calcProficiencyBonus, calcAbilityModifier } from "../utils";

const props = defineProps({
  infoHeader: String,
  characterLevel: Number,
  skillProfs: Array,
  abilityScores: Object,
});

const referenceStore = useReferenceStore();

onMounted(async () => {
  if (referenceStore.loading) {
    return;
  }

  const shouldForceReload =
    referenceStore.loaded && !referenceStore.skills.length;
  const shouldInitialLoad = !referenceStore.loaded;

  if (shouldInitialLoad || shouldForceReload) {
    await referenceStore.loadReferenceData(shouldForceReload).catch(() => {});
  }
});

// Skill bonus = ability modifier (+ proficiency bonus when proficient).
function calcSkillBonus(ability, skillName) {
  const mod = calcAbilityModifier(props.abilityScores[ability]);
  const pb = calcProficiencyBonus(props.characterLevel);
  const proficient = props.skillProfs?.includes(skillName);

  const bonus = proficient ? mod + pb : mod;
  return bonus > 0 ? "+" + bonus : bonus;
}
</script>

<template>
  <section class="skills-table panel">
    <h2>{{ infoHeader }}</h2>
    <div class="u-scroll-x">
      <table class="source-table skills-table__table source-table--numeric">
        <thead>
          <tr>
            <th>Skill Name</th>
            <th>Bonus</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="skill in referenceStore.skills" :key="skill.key">
            <td>
              <span
                v-if="skillProfs?.includes(skill.name)"
                aria-label="Proficient"
                role="img"
                >●</span
              >
              {{ skill.name }}
            </td>
            <td>{{ calcSkillBonus(skill.ability, skill.name) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
