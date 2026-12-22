import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import test from 'node:test';
import game from '../src/data/game.json' with { type: 'json' };
import gear from '../src/data/gear.json' with { type: 'json' };
import { areaDiagram, rangeDiagram } from '../src/lib/diagram.ts';
import { damageHits, damagePower, elementRanking, projectHits } from '../src/lib/spellDamage.ts';
import { RARITY_MULT, setTotals, STAT_ORDER } from '../src/lib/gearFormat.ts';

const items = new Map(gear.items.map((i) => [i.id, i]));

test('the public catalog omits the dungeon route, artwork and boss identities', () => {
  const maps = new URL('../public/game/depth/', import.meta.url);
  assert.ok(!existsSync(maps) || !readdirSync(maps).length);
  assert.ok(!existsSync(new URL('../src/data/depth.json', import.meta.url)));
  assert.ok(!('giftFloor' in gear.mountRules));
  const drops = [...gear.items, ...gear.mounts].flatMap((item) => item.drops);
  assert.ok(drops.some((d) => d.kind === 'boss'));
  for (const d of drops) {
    assert.ok(!('floor' in d || 'floors' in d || 'boss' in d));
    if (d.kind === 'boss') assert.deepEqual(Object.keys(d).sort(), ['chance', 'kind']);
  }
});

test('superior set pieces come from combat', () => {
  const superior = gear.sets.filter((s) => s.superior);
  assert.ok(superior.length);
  for (const set of superior) {
    for (const id of set.pieces) {
      const item = items.get(id);
      assert.ok(item.drops.length && !item.recipe, id);
      assert.ok(item.drops.every((d) => d.kind === 'monster' || d.kind === 'boss'), id);
    }
  }
});

test('portal chests offer gear and exclude mounts', () => {
  assert.ok(gear.items.some((i) => i.drops.some((d) => d.kind === 'chest')));
  assert.ok(gear.mounts.every((m) => m.drops.every((d) => d.kind !== 'chest')));
});

test('mount bonuses and the gift match the equipment catalog', () => {
  const { vitality, element, initiative } = gear.mountRules;
  assert.ok(gear.mounts.some((m) => m.drops.some((d) => d.id === 'depth_ibarro')));
  for (const mount of gear.mounts) {
    const stat = (name) => mount.stats.find((s) => s.stat === name)?.min;
    assert.equal(stat('vitality'), vitality);
    assert.equal(stat('initiative'), initiative);
    for (const s of ['strength', 'intelligence', 'agility', 'chance']) assert.equal(stat(s), element);
  }
});

test('rarity scales positive rolls while preserving AP, MP and the active set bonus', () => {
  const stats = ['ap', 'mp', 'damage_fire'].map((stat) => ({ stat, min: 1, max: 2 }));
  const bonus = [{ pieces: 1, stats: [{ stat: 'damage_fire', value: 5 }] }];
  const totals = setTotals([{ stats }], bonus, RARITY_MULT.legendary);
  assert.deepEqual(totals.map((s) => s.total), [[1, 2], [1, 2], [7, 8]]);
  for (const item of gear.items) {
    for (const { stat } of item.stats) assert.ok(STAT_ORDER.includes(stat), stat);
  }
});

test('directional reach and sweep diagrams match the combat grid', () => {
  const reachable = (id) => rangeDiagram(game.spells[id]).cells.filter((c) => c === 'reach').length;
  assert.equal(reachable('triple_burst'), 16);
  assert.equal(reachable('rail_cannon'), 8);
  const sweep = areaDiagram({ shape: 'sweep', size: 1 });
  assert.deepEqual(sweep.cells.slice(3, 6), ['area', 'center', 'area']);
});

const example = {
  level: 80, stats: { earth: 40, fire: 180, water: 80, air: 120 },
  bonus: 0, bonuses: { earth: 0, fire: 0, water: 0, air: 0 },
};
const hitsOf = (id) => damageHits(game.spells[id].effects);

test('damage filters count distinct elements, including nested hits but not repeated hits', () => {
  for (const spell of Object.values(game.spells)) {
    const slots = new Set(hitsOf(spell.id).map((h) => h.slot));
    if (slots.size) assert.equal(spell.frame, slots.size > 1 ? 'mixed' : 'damage', spell.id);
    else assert.ok(['support', 'heal', 'summon'].includes(spell.frame), spell.id);
  }
  assert.deepEqual(hitsOf('serpent_nest').map((h) => h.slot), [0, 1]);
  assert.deepEqual(hitsOf('explosive_trap').map((h) => h.slot), [0, 1]);
  assert.deepEqual(hitsOf('triple_burst').map((h) => h.slot), [0, 0, 0]);
  assert.deepEqual(hitsOf('dagger_fan').map((h) => h.slot), [0, 1, 0]);
  assert.deepEqual(hitsOf('backstab').map((h) => h.slot), [0, 0, 1]);
});

test('ties prefer the class element, then earth, fire, water and air', () => {
  const equal = { earth: 10, fire: 10, water: 10, air: 10 };
  for (const c of game.classes) {
    assert.equal(elementRanking(equal, c.element)[0], c.element);
  }
  assert.deepEqual(elementRanking(equal, 'water'), ['water', 'earth', 'fire', 'air']);
  assert.deepEqual(elementRanking({ ...equal, water: 0 }, 'water'), ['earth', 'fire', 'air', 'water']);
});

test('projected damage scales by level and rounds down each hit before summing', () => {
  assert.equal(damagePower(20, game.combat), 1);
  assert.equal(damagePower(100, game.combat), 6.5);
  const result = projectHits(hitsOf('titan_fist'), 'fire', example, game.combat);
  assert.deepEqual(result.rows.map((r) => [r.element, r.low, r.high]), [['fire', 149, 183], ['air', 81, 99]]);
  assert.deepEqual(result.total, { min: 22, max: 27, low: 230, high: 282 });
  const [first] = projectHits(hitsOf('steam_jet'), 'fire', example, game.combat).rows;
  assert.deepEqual([first.min, first.max, first.low, first.high], [15, 20, 171, 229]);
});

test('bonuses change damage but not priority, and poison ticks stay separate', () => {
  const caster = { ...example, level: 1, bonus: 5, bonuses: { ...example.bonuses, air: 200, fire: 15 } };
  const { rows, total } = projectHits(hitsOf('blowtorch'), 'fire', caster, game.combat);
  assert.deepEqual(rows.map((r) => [r.kind, r.element, r.low, r.high]), [
    ['damage', 'fire', 15, 30], ['poison', 'fire', 9, 12],
  ]);
  assert.equal(rows[1].turns, 2);
  assert.equal(total, null);
});
