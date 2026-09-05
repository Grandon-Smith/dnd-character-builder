<script setup>
  import { computed, ref } from 'vue';
  import { useCharacterStore } from '../store/characterStore.js';
  import { useReferenceStore } from '../store/referenceStore.js';
  import { Button } from '@/components/ui/button';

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
  const searchError = ref('');
  const ATTUNEMENT_LIMIT = 3;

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
      isWeapon:
        item.equipment_category?.key === 'weapon' ||
        item.equipment_category?.name === 'Weapon' ||
        typeof item.weapon_category === 'string',
      hasLightProperty: Array.isArray(item.properties)
        ? item.properties.some((prop) => prop?.key === 'light')
        : false,
      requiresAttunement: Array.isArray(item.desc)
        ? item.desc.join(' ').toLowerCase().includes('requires attunement')
        : false,
    });

    const equipment = (referenceStore.equipment || []).map((item) =>
      normalize(item, 'equipment'),
    );
    const magicItems = (referenceStore.magicItems || []).map((item) =>
      normalize(item, 'magic-item'),
    );

    const byId = new Map();
    for (const item of [...equipment, ...magicItems]) {
      if (!item.id || byId.has(item.id)) {
        continue;
      }

      byId.set(item.id, item);
    }

    return [...byId.values()];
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

  const equippedEntries = computed(() => {
    return Array.isArray(props.characterData?.equipped)
      ? props.characterData.equipped
      : [];
  });

  const equippedByItemKey = computed(() => {
    const map = new Map();

    for (const entry of equippedEntries.value) {
      const key = String(entry?.itemKey || '');
      if (key) {
        map.set(key, entry);
      }
    }

    return map;
  });

  const attunedCount = computed(() => {
    return equippedEntries.value.filter((entry) => entry?.attuned).length;
  });

  const filteredSearchResults = computed(() => {
    const query = searchQuery.value.trim().toLowerCase();
    const owned = new Set(ownedItemIds.value);
    const basePool = allItems.value.filter((item) => !owned.has(item.id));

    if (!query) {
      return basePool.slice(0, 25);
    }

    return basePool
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

  async function openAddModal() {
    saveError.value = '';
    searchError.value = '';
    searchQuery.value = '';

    if (!referenceStore.loaded && !referenceStore.loading) {
      try {
        await referenceStore.loadReferenceData();
      } catch (error) {
        searchError.value = error.message || 'Unable to load equipment and magic items.';
      }
    }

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
      await characterStore.updateInventory(props.characterData._id, nextInventory);
    } catch (error) {
      saveError.value = error.message || 'Unable to update equipment.';
    }
  }

  async function persistEquipped(nextEquipped) {
    if (!props.characterData?._id) {
      return;
    }

    saveError.value = '';

    try {
      await characterStore.updateEquipped(props.characterData._id, nextEquipped);
    } catch (error) {
      saveError.value = error.message || 'Unable to update equipped state.';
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

  function itemIsEquipped(itemId) {
    return equippedByItemKey.value.has(String(itemId));
  }

  async function equipItem(itemId) {
    const item = allItemsById.value.get(String(itemId));

    if (!item || itemIsEquipped(itemId)) {
      return;
    }

    const nextEquipped = [...equippedEntries.value];

    if (item.isWeapon) {
      const equippedWeapons = nextEquipped
        .map((entry) => allItemsById.value.get(String(entry?.itemKey || '')))
        .filter((entryItem) => entryItem?.isWeapon);

      if (equippedWeapons.length >= 2) {
        saveError.value = 'You can equip at most two weapons.';
        return;
      }

      if (equippedWeapons.length === 1 && !item.hasLightProperty) {
        saveError.value = 'A second weapon must have the light property.';
        return;
      }

      const slot = equippedWeapons.length === 0 ? 'main-hand' : 'off-hand';

      nextEquipped.push({
        itemKey: item.id,
        sourceType: item.sourceType,
        slot,
        attuned: false,
      });
    } else {
      nextEquipped.push({
        itemKey: item.id,
        sourceType: item.sourceType,
        slot: '',
        attuned: false,
      });
    }

    await persistEquipped(nextEquipped);
  }

  async function unequipItem(itemId) {
    const nextEquipped = equippedEntries.value.filter(
      (entry) => String(entry?.itemKey || '') !== String(itemId),
    );

    await persistEquipped(nextEquipped);
  }

  async function toggleAttuned(itemId) {
    const item = allItemsById.value.get(String(itemId));
    const currentEntry = equippedByItemKey.value.get(String(itemId));

    if (!item || !currentEntry || !item.requiresAttunement) {
      return;
    }

    const wantsAttuned = !currentEntry.attuned;
    if (wantsAttuned && attunedCount.value >= ATTUNEMENT_LIMIT) {
      saveError.value = 'A character can attune to at most 3 magic items.';
      return;
    }

    const nextEquipped = equippedEntries.value.map((entry) => {
      if (String(entry?.itemKey || '') !== String(itemId)) {
        return entry;
      }

      return {
        ...entry,
        attuned: wantsAttuned,
      };
    });

    await persistEquipped(nextEquipped);
  }
</script>
<template>
  <div class="equipment-container parchment-card">
    <div class="table-header-row">
      <h2>Equipment</h2>
      <Button :disabled="isSaving" @click="openAddModal">Add Item</Button>
    </div>
    <div class="torn-divider" aria-hidden="true"></div>

    <p v-if="saveError" class="text-destructive mb-2">{{ saveError }}</p>

    <div class="equipment-table-wrapper">
      <table class="equipment-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Weight</th>
            <th>Equipped</th>
            <th>Attunement</th>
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
              <span v-if="itemIsEquipped(item.id)">
                Equipped
                {{
                  equippedByItemKey.get(item.id)?.slot
                    ? `(${equippedByItemKey.get(item.id)?.slot})`
                    : ''
                }}
              </span>
              <span v-else>Not equipped</span>
            </td>
            <td>
              <span v-if="!item.requiresAttunement">N/A</span>
              <span v-else>{{
                equippedByItemKey.get(item.id)?.attuned ? 'Attuned' : 'Not attuned'
              }}</span>
            </td>
            <td>
              <details>
                <summary>Properties</summary>
                <p>{{ item.details || 'No additional details.' }}</p>
              </details>
            </td>
            <td class="actions-cell">
              <Button
                v-if="!itemIsEquipped(item.id)"
                variant="outline"
                size="sm"
                :disabled="isSaving"
                @click="equipItem(item.id)"
              >
                Equip
              </Button>
              <Button
                v-else
                variant="outline"
                size="sm"
                :disabled="isSaving"
                @click="unequipItem(item.id)"
              >
                Unequip
              </Button>
              <Button
                v-if="item.requiresAttunement && itemIsEquipped(item.id)"
                variant="outline"
                size="sm"
                :disabled="isSaving"
                @click="toggleAttuned(item.id)"
              >
                {{ equippedByItemKey.get(item.id)?.attuned ? 'Unattune' : 'Attune' }}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                :disabled="isSaving"
                @click="removeItem(item.id)"
              >
                Remove
              </Button>
            </td>
          </tr>
          <tr v-if="!ownedItems.length">
            <td colspan="7" class="empty-state">No equipment added yet.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="total-weight"><strong>Total Weight:</strong> {{ totalWeight }} lb</p>
    <p class="total-weight"><strong>Attuned:</strong> {{ attunedCount }}/3</p>

    <div v-if="isAddModalOpen" class="modal-backdrop" @click.self="closeAddModal">
      <div class="modal-panel bg-card text-card-foreground border border-border">
        <div class="modal-header">
          <h3 class="font-bold">Add Equipment</h3>
          <Button variant="ghost" size="sm" @click="closeAddModal">Close</Button>
        </div>

        <p v-if="searchError" class="text-destructive mb-2">{{ searchError }}</p>

        <input
          v-model="searchQuery"
          class="search-input"
          type="text"
          placeholder="Type to search equipment or magic items"
          autocomplete="off"
        />

        <ul class="search-results">
          <li v-for="result in filteredSearchResults" :key="result.id">
            <button
              type="button"
              class="search-result-btn hover:bg-accent hover:text-accent-foreground"
              @click="addItem(result.id)"
            >
              <span>{{ result.name }}</span>
              <span class="result-meta">{{ result.category }}</span>
            </button>
          </li>
          <li v-if="!searchQuery && !filteredSearchResults.length" class="empty-search">
            No available items to add.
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
  }

  .equipment-table-wrapper {
    overflow-x: auto;
  }

  .table-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }

  .actions-cell {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }

  .equipment-table {
    width: 100%;
    min-width: 640px;
    border-collapse: collapse;
  }

  .equipment-table th,
  .equipment-table td {
    border: 1px solid var(--border);
    padding: 8px;
    vertical-align: top;
  }

  .equipment-table th {
    background-color: var(--muted);
  }

  .empty-state {
    text-align: center;
    color: var(--muted-foreground);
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

  .search-input {
    width: 100%;
    margin-bottom: 0.75rem;
  }

  .search-results {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 14rem;
    overflow: auto;
    border: 1px solid var(--border);
    border-radius: 0.4rem;
  }

  .search-result-btn {
    display: flex;
    width: 100%;
    justify-content: space-between;
    text-align: left;
    padding: 0.5rem 0.65rem;
    border-bottom: 1px solid var(--border);
  }

  .result-meta {
    color: var(--muted-foreground);
    font-size: 0.9em;
    margin-left: 0.75rem;
  }

  .empty-search {
    padding: 0.65rem;
    color: var(--muted-foreground);
  }

  .total-weight {
    margin-top: 10px;
    font-weight: bold;
  }
</style>
