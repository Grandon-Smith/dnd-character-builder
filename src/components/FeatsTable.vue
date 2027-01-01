<script setup>
  import { computed } from 'vue';
  import { useReferenceStore } from '../store/referenceStore.js';

  const props = defineProps({
    infoHeader: String,
    selectedFeats: {
      type: Array,
      default: () => [],
    },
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
  <section class="info-block-container panel">
    <h2>{{ infoHeader }}</h2>
    <div class="table-scroll">
      <table class="feats-table">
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
            <td>{{ Array.isArray(feat.bonuses) ? feat.bonuses.join(', ') : '' }}</td>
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
