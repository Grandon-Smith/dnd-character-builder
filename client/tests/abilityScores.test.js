import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { baseForTotal, scoreBreakdown } from '../src/utils/abilityScores.js';

const feats = JSON.parse(readFileSync(new URL('../../server/db-seeding/feats/feats.json', import.meta.url)));
const references = { featByKey: key => feats.find(feat => feat.key === key), magicItemByKey: () => null };
const athlete = { feats: ['athlete'], featAbilityChoices: { athlete: 'strength' }, scoresAreRaw: true };
function strength(raw, character = athlete) {
  return scoreBreakdown({ ...character, abilityScores: { strength: raw } }, references).strength;
}

test('stacked feats only use available points and never lower a raw score above 20', () => {
  const stacked = { ...athlete, feats: ['athlete', 'heavily_armored'] };
  assert.deepEqual(strength(19, stacked).lines.map(line => line.amount), [1, 0]);
  for (const score of [20, 21, 24]) {
    assert.equal(strength(score, stacked).total, score);
    assert.equal(strength(score, { feats: [] }).total, score);
  }
});

test('choices, fixed bonuses, and changing or removing feats are derived from base', () => {
  assert.equal(strength(10).total, 11);
  assert.equal(strength(10, { ...athlete, featAbilityChoices: { athlete: 'dexterity' } }).total, 10);
  assert.equal(strength(10, { feats: ['heavily_armored'] }).total, 11);
  assert.equal(strength(10, { feats: ['alert'] }).total, 10);
});

test('legacy totals are not counted twice; a round trip preserves a capped raw score', () => {
  assert.equal(strength(11, { ...athlete, scoresAreRaw: false }).raw, 10);
  assert.equal(strength(20, JSON.parse(JSON.stringify(athlete))).raw, 20);
});

test('equipment has a named contribution only when active; editing totals adjusts the base', () => {
  const item = { itemKey: 'ioun_stone_of_strength', attuned: true };
  const row = strength(10, { ...athlete, equipped: [item] });
  assert.equal(row.total, 13);
  assert.deepEqual(row.lines.map(line => line.amount), [1, 2]);
  assert.equal(baseForTotal(15, row.raw, 20, row.sources), 12);
  assert.equal(strength(10, { ...athlete, equipped: [{ ...item, attuned: false }] }).total, 11);
  assert.equal(strength(10, { ...athlete, equipped: [{ ...item, itemKey: 'belt_of_giant_strength_hill' }] }).total, 21);
});