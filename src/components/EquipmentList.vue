<script setup>
  import { computed, ref } from 'vue';
  import { useCharacterStore } from '../store/characterStore.js';
  import { useReferenceStore } from '../store/referenceStore.js';

  const props = defineProps({
    characterData: {
      type: Object,
      required: true,
    },
    isSaving: {
      type: Boolean,
      default: false,
    },
  });

  const characterStore = useCharacterStore();
  const referenceStore = useReferenceStore();

  const isAddModalOpen = ref(false);
  const searchQuery = ref('');
  const saveError = ref('');

  const allItems = computed(() => {
    const normalize = (item, sourceType) => ({
      id: String(item.key || item.index || item._id || ''),
      name: item.name || item.index || 'Unnamed Item',
      sourceType,
      category:
        item.equipment_category?.name ||
        item.equipment_category?.index ||
        item.rarity?.name ||
        sourceType,
      weight: Number(item.weight) || 0,
      details:
        item.desc?.join(' ') ||
        item.variant?.join(' ') ||
        item.contents
          ?.map((entry) => entry?.item?.name)
          .filter(Boolean)
          .join(', ') ||
        item.special?.join(' ') ||
        '',
    });

    const equipment = (referenceStore.equipment || []).map((item) =>
      normalize(item, 'equipment'),
    );
    const magicItems = (referenceStore.magicItems || []).map((item) =>
      normalize(item, 'magic-item'),
    );

    return [...equipment, ...magicItems].filter((item) => item.id);
  });

  const allItemsById = computed(() => {
    const map = new Map();
    for (const item of allItems.value) {
      map.set(item.id, item);
    }
    return map;
  });

  const ownedItemIds = computed(() => {
    return (props.characterData?.inventory || []).map((id) => String(id));
  });

  const ownedItems = computed(() => {
    return ownedItemIds.value.map((id) => allItemsById.value.get(id)).filter(Boolean);
  });

  const filteredSearchResults = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();

    if (!query) {
      return [];
    }

    const owned = new Set(ownedItemIds.value);

    return allItems.value
      .filter((item) => !owned.has(item.id))
      .filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          String(item.category).toLowerCase().includes(query),
      )
      .slice(0, 15);
  });

  const totalWeight = computed(() => {
    return ownedItems.value.reduce((sum, item) => sum + (item.weight || 0), 0);
  });

  function openAddModal() {
    saveError.value = '';
    searchQuery.value = '';
    isAddModalOpen.value = true;
  }

  function closeAddModal() {
    isAddModalOpen.value = false;
  }

  async function persistInventory(nextInventory) {
    if (!props.characterData?._id) {
      return;
    }

    saveError.value = '';

    try {
      await characterStore.updateCharacter(props.characterData._id, {
        ...props.characterData,
        inventory: nextInventory,
      });
    } catch (error) {
      saveError.value = error.message || 'Unable to update equipment.';
    }
  }

  async function addItem(itemId) {
    const currentInventory = ownedItemIds.value;

    if (currentInventory.includes(itemId)) {
      return;
    }

    await persistInventory([...currentInventory, itemId]);
    closeAddModal();
  }

  async function removeItem(itemId) {
    const nextInventory = ownedItemIds.value.filter((id) => id !== itemId);
    await persistInventory(nextInventory);
  }
</script>
<template>
  <div class="equipment-container">
    <div class="table-header-row">
      <h2>Equipment</h2>
      <button class="btn-1" :disabled="isSaving" @click="openAddModal">Add Item</button>
    </div>

    <p v-if="saveError" class="save-error">{{ saveError }}</p>

    <table class="equipment-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Type</th>
          <th>Weight</th>
          <th>Details</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in ownedItems" :key="item.id">
          <td>{{ item.name }}</td>
          <td>{{ item.category }}</td>
          <td>{{ item.weight || '-' }} lb</td>
          <td>
            <details>
              <summary>Properties</summary>
              <p>{{ item.details || 'No additional details.' }}</p>
            </details>
          </td>
          <td>
            <button class="remove-btn" :disabled="isSaving" @click="removeItem(item.id)">
              Remove
            </button>
          </td>
        </tr>
        <tr v-if="!ownedItems.length">
          <td colspan="5" class="empty-state">No equipment added yet.</td>
        </tr>
      </tbody>
    </table>

    <p class="total-weight"><strong>Total Weight:</strong> {{ totalWeight }} lb</p>

    <div v-if="isAddModalOpen" class="modal-backdrop" @click.self="closeAddModal">
      <div class="modal-panel">
        <div class="modal-header">
          <h3>Add Item</h3>
          <button class="close-btn" @click="closeAddModal">Close</button>
        </div>

        <input
          v-model="searchQuery"
          class="search-input"
          type="text"
          placeholder="Type to search equipment or magic items"
          autocomplete="off"
        />

        <ul class="search-results">
          <li v-for="result in filteredSearchResults" :key="result.id">
            <button class="search-result-btn" @click="addItem(result.id)">
              <span>{{ result.name }}</span>
              <span class="result-meta">{{ result.category }}</span>
            </button>
          </li>
          <li v-if="searchQuery && !filteredSearchResults.length" class="empty-search">
            No matching items found.
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .equipment-container {
    max-width: 100%;
    margin: auto;
    overflow: auto;
  }

  .table-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .save-error {
    color: #b00020;
    margin-bottom: 0.5rem;
  }

  .remove-btn {
    text-decoration: underline;
  }

  .equipment-table {
    width: 100%;
    border-collapse: collapse;
  }

  .equipment-table th,
  .equipment-table td {
    border: 1px solid #ccc;
    padding: 8px;
    vertical-align: top;
  }

  .equipment-table th {
    background-color: #f0f0f0;
  }

  .empty-state {
    text-align: center;
    color: #666;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: grid;
    place-items: center;
    padding: 1rem;
    z-index: 50;
  }

  .modal-panel {
    width: min(36rem, 100%);
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    padding: 1rem;
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;
  }

  .close-btn {
    text-decoration: underline;
  }

  .search-input {
    width: 100%;
    border: 1px solid #ccc;
    padding: 0.5rem 0.65rem;
    margin-bottom: 0.75rem;
  }

  .search-results {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 14rem;
    overflow: auto;
    border: 1px solid #ddd;
    border-radius: 0.4rem;
  }

  .search-result-btn {
    display: flex;
    width: 100%;
    justify-content: space-between;
    text-align: left;
    padding: 0.5rem 0.65rem;
    border-bottom: 1px solid #eee;
  }

  .search-result-btn:hover,
  .search-result-btn:focus {
    background: #f4f8ff;
  }

  .result-meta {
    color: #666;
    font-size: 0.9em;
    margin-left: 0.75rem;
  }

  .empty-search {
    padding: 0.65rem;
    color: #666;
  }

  .center {
    text-align: center;
  }

  .total-weight {
    margin-top: 10px;
    font-weight: bold;
  }
</style>
