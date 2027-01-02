// Persistent equipment effects only; consumables and books are not wearing bonuses.
const equipmentRules = {
  belt_of_dwarvenkind: ['constitution', 'add', 2],
  ioun_stone_of_agility: ['dexterity', 'add', 2],
  ioun_stone_of_fortitude: ['constitution', 'add', 2],
  ioun_stone_of_insight: ['wisdom', 'add', 2],
  ioun_stone_of_intellect: ['intelligence', 'add', 2],
  ioun_stone_of_leadership: ['charisma', 'add', 2],
  ioun_stone_of_strength: ['strength', 'add', 2],
  amulet_of_health: ['constitution', 'floor', 19],
  headband_of_intellect: ['intelligence', 'floor', 19],
  gauntlets_of_ogre_power: ['strength', 'floor', 19],
  belt_of_giant_strength_hill: ['strength', 'floor', 21],
  belt_of_giant_strength_stone: ['strength', 'floor', 23],
  belt_of_giant_strength_frost: ['strength', 'floor', 23],
  belt_of_giant_strength_fire: ['strength', 'floor', 25],
  belt_of_giant_strength_cloud: ['strength', 'floor', 27],
  belt_of_giant_strength_storm: ['strength', 'floor', 29],
};

export function rawScores(character, references) {
  const scores = { ...character.abilityScores };
  // Older saves contain totals, but only recorded choices were baked into them.
  if (!character.scoresAreRaw) {
    for (const key of new Set(character.feats)) {
      const ability = character.featAbilityChoices?.[key];
      const bonus = references.featByKey(key)?.bonuses?.abilities;
      if (bonus?.choices.includes(ability)) scores[ability] = Math.max(1, scores[ability] - bonus.amount);
    }
  }
  return scores;
}

export function scoreEffects(character, references) {
  const effects = [];
  for (const key of new Set(character.feats)) {
    const feat = references.featByKey(key);
    const bonus = feat?.bonuses?.abilities;
    if (!bonus) continue;
    const ability = bonus.choices.length === 1 ? bonus.choices[0] : character.featAbilityChoices?.[key];
    if (bonus.choices.includes(ability)) effects.push({ ability, name: feat.name, type: 'add', value: bonus.amount });
  }
  const equipped = character.equipped || [];
  const attuned = new Set(equipped.filter(entry => entry.attuned).map(entry => entry.itemKey));
  // Apply additive increases before minimum-score effects, independent of equip order.
  for (const key of [...attuned].sort((a, b) => Number(equipmentRules[a]?.[1] === 'floor') - Number(equipmentRules[b]?.[1] === 'floor'))) {
    const rule = equipmentRules[key];
    if (!rule) continue;
    const [ability, type, value] = rule;
    effects.push({ ability, type, value, name: references.magicItemByKey(key)?.name || key.replaceAll('_', ' ') });
  }
  if (attuned.has('hammer_of_thunderbolts') && equipped.some(e => e.itemKey === 'gauntlets_of_ogre_power') && equipped.some(e => e.itemKey.startsWith('belt_of_giant_strength'))) {
    effects.push({ ability: 'strength', type: 'add', value: 4, cap: 30, name: 'Hammer of Thunderbolts' });
  }
  return effects;
}

export function calculateScore(raw, effects) {
  let total = raw;
  const lines = effects.map(({ name, type, value, cap = 20 }) => {
    const amount = type === 'floor' ? Math.max(0, value - total) : Math.min(value, Math.max(0, cap - total));
    total += amount;
    return { name, amount };
  });
  return { raw, total, lines };
}

// A cap or a score-setting item can make several raw scores yield the same total.
// Keep the closest matching base rather than losing points when editing another stat.
export function baseForTotal(target, current, maximum, effects) {
  let best = current;
  let distance = Infinity;
  for (let base = 1; base <= maximum; base++) {
    const difference = Math.abs(calculateScore(base, effects).total - target);
    if (difference < distance || (difference === distance && Math.abs(base - current) < Math.abs(best - current))) {
      best = base;
      distance = difference;
    }
  }
  return best;
}

export function scoreBreakdown(character, references) {
  const effects = scoreEffects(character, references);
  return Object.fromEntries(Object.entries(rawScores(character, references)).map(([stat, raw]) => {
    const sources = effects.filter(effect => effect.ability === stat);
    return [stat, { ...calculateScore(raw, sources), sources }];
  }));
}
