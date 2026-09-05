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
  <section class="info-block-container parchment-card">
    <h2>{{ infoHeader }}</h2>
    <div class="feats-table-wrapper">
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

<style scoped lang="scss">
  .info-block-container {
    position: relative;
  }

  .feats-table-wrapper {
    overflow-x: auto;
  }

  .feats-table {
    width: 100%;
    border-spacing: 0.5rem;

    & th,
    td {
      padding: 0.35rem 0.45rem;
      text-align: left;
      vertical-align: top;
    }

    & td:first-of-type,
    td:nth-of-type(2) {
      background-color: var(--muted);
      white-space: nowrap;
    }

    & td:nth-of-type(3) {
      background-color: var(--card);
      min-width: 260px;
    }
  }
</style>
