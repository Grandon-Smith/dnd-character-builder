<script setup>
  import { computed } from 'vue';
  import { useReferenceStore } from '../store/referenceStore';
  import { calcProficiencyBonus, calcAbilityModifier } from '../utils';

  const props = defineProps({
    infoHeader: {
      type: String,
      default: 'Attacks',
    },
    characterData: {
      type: Object,
      required: true,
    },
  });

  const referenceStore = useReferenceStore();

  function formatBonus(value) {
    return value >= 0 ? `+${value}` : String(value);
  }

  function getAttackAbilityModifier(item, abilityScores) {
    const strMod = calcAbilityModifier(abilityScores?.strength ?? 10);
    const dexMod = calcAbilityModifier(abilityScores?.dexterity ?? 10);
    const hasFinesse = Array.isArray(item?.properties)
      ? item.properties.some((prop) => prop?.key === 'finesse')
      : false;

    if (hasFinesse) {
      return Math.max(strMod, dexMod);
    }

    if (String(item?.weapon_range || '').toLowerCase() === 'ranged') {
      return dexMod;
    }

    return strMod;
  }

  function getWeaponDamageText(item, abilityMod) {
    const dice = item?.damage?.damage_dice;
    const damageType = item?.damage?.damage_type?.name || 'damage';

    if (!dice) {
      return `N/A (${damageType})`;
    }

    if (abilityMod === 0) {
      return `${dice} (${damageType})`;
    }

    return `${dice} ${abilityMod > 0 ? '+' : '-'} ${Math.abs(abilityMod)} (${damageType})`;
  }

  const attackOptions = computed(() => {
    const abilityScores = props.characterData?.abilityScores || {};
    const level = Number(props.characterData?.level || 1);
    const pb = calcProficiencyBonus(level);
    const strMod = calcAbilityModifier(abilityScores?.strength ?? 10);
    const combinedReferenceItems = new Map();

    for (const item of referenceStore.equipment || []) {
      combinedReferenceItems.set(String(item?.key || ''), item);
    }

    for (const item of referenceStore.magicItems || []) {
      combinedReferenceItems.set(String(item?.key || ''), item);
    }

    const rows = [
      {
        key: 'unarmed_strike',
        name: 'Unarmed Strike',
        attackBonus: formatBonus(strMod + pb),
        damageRoll: `${Math.max(1, 1 + strMod)} bludgeoning`,
        notes: 'Always available',
      },
    ];

    const equipped = Array.isArray(props.characterData?.equipped)
      ? props.characterData.equipped
      : [];

    equipped.forEach((entry, index) => {
      const itemKey = String(entry?.itemKey || '');
      const item = combinedReferenceItems.get(itemKey);
      const isWeapon =
        item?.equipment_category?.key === 'weapon' ||
        item?.equipment_category?.name === 'Weapon' ||
        typeof item?.weapon_category === 'string';

      if (!item || !isWeapon) {
        return;
      }

      const abilityMod = getAttackAbilityModifier(item, abilityScores);
      const slot = entry?.slot ? ` (${entry.slot})` : '';
      const attuned = entry?.attuned ? ' ΓÇó Attuned' : '';

      rows.push({
        key: `${itemKey}_${index}`,
        name: `${item.name}${slot}`,
        attackBonus: formatBonus(abilityMod + pb),
        damageRoll: getWeaponDamageText(item, abilityMod),
        notes: `${entry?.sourceType || 'equipment'}${attuned}`,
      });
    });

    return rows;
  });
</script>

<template>
  <section class="info-block-container parchment-card">
    <h2>{{ infoHeader }}</h2>
    <div class="attacks-table-wrapper">
      <table class="attacks-table">
        <thead>
          <tr>
            <th>Attack Name</th>
            <th>Attack Bonus</th>
            <th>Damage Roll</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="attack in attackOptions" :key="attack.key">
            <td>{{ attack.name }}</td>
            <td>{{ attack.attackBonus }}</td>
            <td>{{ attack.damageRoll }}</td>
            <td>{{ attack.notes }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped lang="scss">
  .info-block-container {
    position: relative;

    .attacks-table-wrapper {
      overflow-x: auto;

      .attacks-table {
        text-align: center;
        border-collapse: collapse;
        min-width: 300px;
        width: 100%;

        & td,
        th {
          border: 1px solid var(--border);
          padding: 8px;
        }

        & th {
          background-color: var(--muted);
        }

        & td:not(:first-of-type) {
          background-color: var(--card);
        }

        & tr > td:first-of-type,
        tr > th:first-of-type {
          text-align: right;
        }
      }
    }
  }
</style>
