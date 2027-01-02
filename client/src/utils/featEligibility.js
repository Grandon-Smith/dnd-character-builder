import { scoreBreakdown } from './abilityScores.js';

const armorFeats = { lightly_armored: 'light', moderately_armored: 'medium', heavily_armored: 'heavy' };
const spellFeats = ['magic_initiate', 'artificer_initiate', 'ritual_caster', 'fey_touched', 'shadow_touched', 'telekinetic', 'telepathic', 'fey_teleportation', 'wood_elf_magic', 'drow_high_magic'];
const label = key => key.replaceAll('_', ' ');

export function featOptionsFor(character, references) {
  const race = references.raceByKey(character.race);
  const subrace = race?.subraces?.find(option => option.key === character.subrace);
  const traitKeys = new Set([...(race?.racial_traits || []), ...(subrace?.racial_traits || [])]);
  const traits = references.racialTraits.filter(trait => traitKeys.has(trait.key));
  const armor = new Set(traits.flatMap(trait => trait.modifiers?.armor_proficiencies || []));
  const weapons = new Set(traits.flatMap(trait => trait.modifiers?.weapon_proficiencies || []));
  const level = character.classes.reduce((sum, cls) => sum + Number(cls.level || 0), 0);
  let spellcasting = Boolean(character.spells?.length) || traits.some(trait => trait.choices?.wizard_cantrip ||
    trait.spells?.some(spell => (spell.character_level ?? spell.level ?? 1) <= level));

  for (const cls of character.classes) {
    const definition = references.classByKey(cls.name);
    if (!definition || cls.level < 1) continue;
    for (const proficiency of definition.armor_proficiencies ?? definition.armorProficiencies ?? []) armor.add(proficiency);
    for (const proficiency of definition.weapon_proficiencies ?? definition.weaponProficiencies ?? []) weapons.add(proficiency);
    const subclass = references.subclasses.find(option => option.classKey === cls.name && option.name === cls.subclass);
    const features = subclass?.features.filter(feature => feature.level <= cls.level).map(feature => feature.key) || [];
    if (features.some(key => key.startsWith('bonus_proficien') && key.includes('heavy'))) armor.add('heavy');
    if (features.includes('bonus_proficiencies_martial_heavy')) weapons.add('martial');
    const castingLevel = ['paladin', 'ranger'].includes(cls.name) ? 2 : 1;
    spellcasting ||= Boolean(definition.spellcasting && cls.level >= castingLevel) || features.includes('spellcasting');
  }

  const scores = scoreBreakdown(character, references);
  const equipped = (character.equipped || []).map(entry => references.equipmentByKey(entry.itemKey) ?? references.magicItemByKey(entry.itemKey));
  function check(rule) {
    const { type, value, choices, minimum } = rule;
    switch (type) {
      case 'race': {
        const races = choices ?? [value];
        return [races.includes(character.race) && (!rule.subrace || rule.subrace === subrace?.key),
          rule.subrace ? label(rule.subrace) : races.map(label).join(' or ')];
      }
      case 'size': return [race?.size === value, `${value} size`];
      case 'spellcasting': return [spellcasting || character.feats.some(key => spellFeats.includes(key)), 'spellcasting'];
      case 'armor_proficiency': return [armor.has(value) || character.feats.some(key => armorFeats[key] === value), `${value} armor proficiency`];
      case 'weapon_proficiency': return [weapons.has(value) || references.equipment.some(item => item.weapon_category?.toLowerCase() === value && weapons.has(item.key)), `${value} weapon proficiency`];
      case 'weapon_property': return [equipped.some(item => item?.properties?.some(property => property.key === value)), `an equipped ${value} weapon`];
      case 'ability_score': {
        const abilities = choices ?? [rule.ability];
        return [abilities.some(ability => scores[ability]?.total >= minimum), `${abilities.map(label).join(' or ')} ${minimum}+`];
      }
      default: return [false, label(type)];
    }
  }
  return references.feats.map(feat => {
    const conditions = (feat.prerequisites || []).map(check);
    return { ...feat, eligible: conditions.every(([met]) => met), requirement: conditions.map(([, description]) => description).join(' and ') };
  });
}