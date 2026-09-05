<script setup>
  import { onMounted } from 'vue';
  import { useReferenceStore } from '../store/referenceStore';
  import { calcProficiencyBonus, calcAbilityModifier } from '../utils';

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

    const shouldForceReload = referenceStore.loaded && !referenceStore.skills.length;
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
    return bonus > 0 ? '+' + bonus : bonus;
  }
</script>

<template>
  <section class="info-block-container parchment-card">
    <h2>{{ infoHeader }}</h2>
    <div class="torn-divider" aria-hidden="true"></div>
    <ul class="skills-grid">
      <li
        v-for="skill in referenceStore.skills"
        :key="skill.key"
        class="skill-row"
        :class="{ 'is-proficient': skillProfs?.includes(skill.name) }"
      >
        <span class="skill-dot" aria-hidden="true"></span>
        <span class="skill-name">{{ skill.name }}</span>
        <span class="skill-bonus">{{ calcSkillBonus(skill.ability, skill.name) }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
  .info-block-container {
    position: relative;
  }

  .skills-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0 1rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .skill-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.35rem 0.15rem;
    border-bottom: 1px dotted var(--border);
  }

  .skill-dot {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    border: 1.5px solid var(--muted-foreground);
    flex-shrink: 0;
  }

  .is-proficient .skill-dot {
    background: var(--primary);
    border-color: var(--primary);
  }

  .skill-name {
    flex: 1;
    text-transform: capitalize;
    min-width: 0;
  }

  .skill-bonus {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    min-width: 2rem;
    text-align: right;
  }

  @media only screen and (min-width: 400px) {
    .skills-grid {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
