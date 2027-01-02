import { defineStore } from 'pinia';
import { referenceServices } from '../services/reference.js';

const FALLBACK_SKILLS = [
  { key: 'acrobatics', name: 'Acrobatics', ability: 'dexterity' },
  { key: 'animal_handling', name: 'Animal Handling', ability: 'wisdom' },
  { key: 'arcana', name: 'Arcana', ability: 'intelligence' },
  { key: 'athletics', name: 'Athletics', ability: 'strength' },
  { key: 'deception', name: 'Deception', ability: 'charisma' },
  { key: 'history', name: 'History', ability: 'intelligence' },
  { key: 'insight', name: 'Insight', ability: 'wisdom' },
  { key: 'intimidation', name: 'Intimidation', ability: 'charisma' },
  { key: 'investigation', name: 'Investigation', ability: 'intelligence' },
  { key: 'medicine', name: 'Medicine', ability: 'wisdom' },
  { key: 'nature', name: 'Nature', ability: 'intelligence' },
  { key: 'perception', name: 'Perception', ability: 'wisdom' },
  { key: 'performance', name: 'Performance', ability: 'charisma' },
  { key: 'persuasion', name: 'Persuasion', ability: 'charisma' },
  { key: 'religion', name: 'Religion', ability: 'intelligence' },
  { key: 'sleight_of_hand', name: 'Sleight of Hand', ability: 'dexterity' },
  { key: 'stealth', name: 'Stealth', ability: 'dexterity' },
  { key: 'survival', name: 'Survival', ability: 'wisdom' },
];

function normalizeSkillName(rawName = '') {
  return String(rawName)
    .replace(/^Skill:\s*/i, '')
    .trim();
}

function getChoiceGroups(item) {
  if (Array.isArray(item?.proficiency_choices)) {
    return item.proficiency_choices;
  }

  if (item?.starting_proficiency_options) {
    return [item.starting_proficiency_options];
  }

  return [];
}

function getSkillOptionsFromChoice(choice) {
  const options = choice?.from?.options;
  if (!Array.isArray(options)) {
    return [];
  }

  return options
    .map((option) => normalizeSkillName(option?.item?.name || option?.of?.name || ''))
    .filter(Boolean);
}

function extractSkillChoices(item) {
  if (typeof item?.skillChoices === 'number') {
    return item.skillChoices;
  }

  return getChoiceGroups(item).reduce((sum, choice) => {
    const hasSkillOptions = getSkillOptionsFromChoice(choice).length > 0;
    return hasSkillOptions ? sum + (Number(choice?.choose) || 0) : sum;
  }, 0);
}

function extractSkillPool(item) {
  if (Array.isArray(item?.skills) && item.skills.length) {
    return item.skills;
  }

  const skills = new Set();

  for (const choice of getChoiceGroups(item)) {
    for (const skill of getSkillOptionsFromChoice(choice)) {
      skills.add(skill);
    }
  }

  return [...skills];
}

function extractAutoProficiencies(item) {
  if (Array.isArray(item?.autoProficiencies) && item.autoProficiencies.length) {
    return item.autoProficiencies;
  }

  const proficiencyLists = [];

  if (Array.isArray(item?.proficiencies)) {
    proficiencyLists.push(item.proficiencies);
  }
  if (Array.isArray(item?.starting_proficiencies)) {
    proficiencyLists.push(item.starting_proficiencies);
  }

  const skills = new Set();

  for (const list of proficiencyLists) {
    for (const entry of list) {
      const name = normalizeSkillName(entry?.name || '');
      if (name && name !== entry?.name) {
        skills.add(name);
      }
    }
  }

  return [...skills];
}

function normalizeReferenceOption(item, skills, traits = []) {
  const choices = item.skill_choices ?? item.skillChoices;
  const racialChoices = traits.map(t => t.choices?.skill_proficiency).filter(Boolean);
  const skillName = (key) => {
    const normalized = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    return skills.find(skill => skill.key === normalized)?.name ?? key;
  };
  const pool = choices?.options ?? extractSkillPool(item);
  const granted = [
    ...extractAutoProficiencies(item),
    ...(item.skill_proficiencies ?? []),
    ...traits.flatMap(t => t.modifiers?.skill_proficiencies ?? []),
  ];
  return {
    ...item,
    key: item?.key || item?.index || '',
    hitDie: item.hit_die ?? item.hitDie,
    // The builder unlocks cleric domains at 2, unlike the level-1 seed.
    subclassLevel: item.key === 'cleric' ? 2 : item.subclass_level ?? item.subclassLevel,
    skillChoices: (choices?.choose ?? extractSkillChoices(item)) +
      racialChoices.reduce((sum, choice) => sum + choice.count, 0),
    skills: [...pool, ...racialChoices.flatMap(choice =>
      choice.options ?? skills.map(skill => skill.key)
    )].map(skillName),
    autoProficiencies: granted.map(skillName),
  };
}

function normalizeAbilityKey(rawAbility = '') {
  const value = String(rawAbility).trim().toLowerCase();

  if (value === 'str') return 'strength';
  if (value === 'dex') return 'dexterity';
  if (value === 'con') return 'constitution';
  if (value === 'int') return 'intelligence';
  if (value === 'wis') return 'wisdom';
  if (value === 'cha') return 'charisma';

  return value;
}

function normalizeSkill(item) {
  const abilitySource =
    item?.ability || item?.ability_score?.index || item?.ability_score?.name || '';

  return {
    ...item,
    key: item?.key || item?.index || '',
    ability: normalizeAbilityKey(abilitySource),
  };
}

function normalizeReferenceItem(item) {
  return {
    ...item,
    key: item?.key || item?.index || item?._id || '',
  };
}

// Reference store caches canonical rules content for classes, races, and skills.
export const useReferenceStore = defineStore('referenceStore', {
  state: () => ({
    classes: [],
    subclasses: [],
    backgrounds: [],
    races: [],
    racialTraits: [],
    skills: [],
    feats: [],
    equipment: [],
    magicItems: [],
    loading: false,
    loaded: false,
    errorMsg: '',
  }),

  getters: {
    classByKey: (state) => (key) => state.classes.find((item) => item.key === key),
    raceByKey: (state) => (key) => state.races.find((item) => item.key === key),
    featByKey: (state) => (key) => state.feats.find((item) => item.key === key),
    equipmentByKey: (state) => (key) => state.equipment.find((item) => item.key === key),
    magicItemByKey: (state) => (key) => state.magicItems.find((item) => item.key === key),
    skillsMap: (state) => {
      const map = {};

      for (const skill of state.skills) {
        map[skill.key] = skill.ability;
      }

      return map;
    },
    classOptions: (state) => state.classes.map((item) => item.key),
    raceOptions: (state) => state.races.map((item) => item.key),
    featOptions: (state) => state.feats.map((item) => item.key),
  },

  actions: {
    setErrorMsg(message = '') {
      this.errorMsg = message;
    },

    async loadReferenceData(force = false) {
      if (this.loaded && !force) {
        return;
      }

      this.loading = true;
      this.setErrorMsg('');

      try {
        const result = await referenceServices.getBootstrap();
        this.skills = (result?.data?.skills ?? []).map(normalizeSkill);
        if (!this.skills.length) {
          this.skills = FALLBACK_SKILLS;
        }
        const data = result?.data ?? {};
        const normalize = (item) => normalizeReferenceOption(item, this.skills);
        this.classes = (data.classes ?? []).map(normalize);
        this.subclasses = data.subclasses ?? [];
        this.backgrounds = (data.backgrounds ?? []).map(normalize);
        this.racialTraits = data.racialTraits ?? [];
        this.races = (data.races ?? []).map(race => normalizeReferenceOption(
          race, this.skills,
          this.racialTraits.filter(trait => race.racial_traits?.includes(trait.key)),
        ));
        this.feats = data.feats ?? [];
        this.equipment = (result?.data?.equipment ?? []).map(normalizeReferenceItem);
        this.magicItems = (result?.data?.magicItems ?? []).map(normalizeReferenceItem);
        this.loaded = true;
      } catch (error) {
        this.setErrorMsg(error.message || 'Failed to load reference data');
        throw error;
      } finally {
        this.loading = false;
      }
    },
  },
});
