import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import test from 'node:test';
import game from '../src/data/game.json' with { type: 'json' };
import gear from '../src/data/gear.json' with { type: 'json' };
import { areaDiagram, rangeDiagram } from '../src/lib/diagram.ts';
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
