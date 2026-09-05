<script setup>
  import { computed } from 'vue';
  import { calcProficiencyBonus, calcAbilityModifier } from '../utils';

  const props = defineProps({
    charData: Object,
  });

  // Passive Perception = 10 + Wisdom mod (+ proficiency if perception proficient).
  const calcPassivePerception = computed(() => {
    let perceptionBonus =
      10 + calcAbilityModifier(props.charData.abilityScores['wisdom']);

    if (props.charData.skillProfs?.includes('perception')) {
      //if proficient in perception skill, add that to bonus
      perceptionBonus += calcProficiencyBonus(props.charData.level);
    }

    return perceptionBonus;
  });
</script>

<template>
  <section class="info-block-container parchment-card">
    <h2>Base Stats</h2>
    <div class="torn-divider" aria-hidden="true"></div>
    <div class="stat-strip">
      <div class="stat-tile">
        <span class="stat-label">Initiative</span>
        <span class="stat-value"
          >+{{ calcAbilityModifier(charData.abilityScores['dexterity']) }}</span
        >
      </div>
      <div class="stat-tile">
        <span class="stat-label">Speed</span>
        <span class="stat-value">{{ charData.speed }}</span>
      </div>
      <div class="stat-tile">
        <span class="stat-label">Proficiency</span>
        <span class="stat-value">+{{ calcProficiencyBonus(charData.level) }}</span>
      </div>
      <div class="stat-tile">
        <span class="stat-label">Passive Perception</span>
        <span class="stat-value">{{ calcPassivePerception }}</span>
      </div>
      <div class="stat-tile">
        <span class="stat-label">Armor Class</span>
        <span class="stat-value">{{ charData.armorClass }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
  .stat-strip {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }

  .stat-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.15rem;
    padding: 0.5rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--muted);
    text-align: center;
  }

  .stat-label {
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted-foreground);
  }

  .stat-value {
    font-family: var(--font-heading);
    font-size: 1.25rem;
    font-weight: 700;
  }

  @media only screen and (min-width: 400px) {
    .stat-strip {
      grid-template-columns: repeat(3, 1fr);
    }
  }
</style>
