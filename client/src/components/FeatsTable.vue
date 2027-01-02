<script setup>
import { computed } from "vue";
import { useReferenceStore } from "../store/referenceStore.js";

const props = defineProps({
  infoHeader: String,
  selectedFeats: {
    type: Array,
    default: () => [],
  },
  abilityChoices: { type: Object, default: () => ({}) },
});

const referenceStore = useReferenceStore();

const rows = computed(() => {
  if (!Array.isArray(props.selectedFeats) || !props.selectedFeats.length) {
    return [];
  }

  return props.selectedFeats
    .map((featKey) => referenceStore.featByKey(featKey))
    .filter(Boolean);
});
</script>

<template>
  <section class="feats-table panel">
    <h2>{{ infoHeader }}</h2>
    <div class="u-scroll-x">
      <table class="source-table feats-table__table">
        <thead>
          <tr>
            <th>Feat</th>
            <th>Bonuses</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="feat in rows" :key="feat.key">
            <td>{{ feat.name }}</td>
            <td>
              <template v-if="feat.bonuses?.abilities">
                <template v-if="feat.bonuses.abilities.choices.length === 1 || abilityChoices[feat.key]">
                  +{{ feat.bonuses.abilities.amount }} {{ abilityChoices[feat.key] || feat.bonuses.abilities.choices[0] }} (up to 20)
                </template>
                <template v-else>Ability increase not selected</template>
              </template>
            </td>
            <td>{{ feat.description }}</td>
          </tr>
          <tr v-if="!rows.length">
            <td colspan="3">No feats selected.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.feats-table__table td:nth-child(3) { min-width: 13rem; }
</style>
