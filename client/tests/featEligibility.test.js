import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { featOptionsFor } from '../src/utils/featEligibility.js';

const seed = path => JSON.parse(readFileSync(new URL(`../../server/db-seeding/${path}.json`, import.meta.url)));
const lookup = entries => key => entries.find(entry => entry.key === key);
const feats = seed('feats/feats');
const equipment = seed('equipment/equipment');
const references = {
  feats, equipment, featByKey: lookup(feats), equipmentByKey: lookup(equipment), magicItemByKey: () => undefined,
  raceByKey: lookup(seed('races/races')), racialTraits: seed('racial_traits/racial-traits'),
  classByKey: lookup(['fighter', 'wizard', 'paladin', 'cleric'].map(key => seed(`classes/${key}`))),
  subclasses: seed('subclasses/fighter').subclasses,
};
const draft = () => ({ race: 'dragonborn', classes: [{ name: 'fighter', level: 1 }], feats: [], abilityScores: { strength: 12, wisdom: 13 }, scoresAreRaw: true });
const option = (character, key) => lookup(featOptionsFor(character, references))(key);

test('all feats remain listed; race, subrace, alternative races and size track the draft', () => {
  const c = draft();
  assert.equal(featOptionsFor(c, references).length, feats.length);
  assert.equal(option(c, 'dragon_fear').eligible, true);
  c.race = 'dwarf';
  assert.equal(option(c, 'dragon_fear').eligible, false);
  assert.equal(option(c, 'dragon_fear').requirement, 'dragonborn');
  assert.equal(option(c, 'dwarven_fortitude').eligible, true);
  c.race = 'elf';
  assert.equal(option(c, 'drow_high_magic').eligible, false);
  c.subrace = 'drow';
  assert.equal(option(c, 'drow_high_magic').eligible, true);
  assert.equal(option(c, 'wood_elf_magic').eligible, false);
  c.race = 'half_orc';
  assert.equal(option(c, 'prodigy').eligible, true);
  c.race = 'gnome';
  assert.equal(option(c, 'squat_nimbleness').eligible, true);
});

test('class, level, subclass and multiclass changes update training and spellcasting', () => {
  const c = draft();
  assert.equal(option(c, 'war_caster').eligible, false);
  assert.equal(option(c, 'heavy_armor_master').eligible, true);
  assert.equal(option(c, 'fighting_initiate').eligible, true);
  c.classes[0] = { name: 'wizard', level: 1 };
  assert.equal(option(c, 'war_caster').eligible, true);
  assert.equal(option(c, 'heavy_armor_master').eligible, false);
  c.classes = [{ name: 'paladin', level: 1 }];
  assert.equal(option(c, 'war_caster').eligible, false);
  c.classes[0].level++;
  assert.equal(option(c, 'war_caster').eligible, true);
  c.classes = [{ name: 'fighter', level: 3, subclass: 'Eldritch Knight' }];
  assert.equal(option(c, 'war_caster').eligible, true);
  c.classes[0].subclass = 'Champion';
  c.classes.push({ name: 'cleric', level: 1 });
  assert.equal(option(c, 'war_caster').eligible, true);
});

test('effective ability scores and equipped weapon properties satisfy their respective requirements', () => {
  const c = draft();
  assert.equal(option(c, 'grappler').eligible, false);
  c.feats.push('athlete');
  c.featAbilityChoices = { athlete: 'strength' };
  assert.equal(option(c, 'grappler').eligible, true);
  assert.equal(option(c, 'ritual_caster').eligible, true);
  assert.equal(option(c, 'defensive_duelist').eligible, false);
  c.equipped = [{ itemKey: 'dagger' }];
  assert.equal(option(c, 'defensive_duelist').eligible, true);
});