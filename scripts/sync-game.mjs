// Sync game content + art from the Flagrum game repo into this website.
//
//   FLAGRUM_REPO=/path/to/flagrum node scripts/sync-game.mjs
//   (or: scripts/sync-game.sh, which runs it in a throwaway container)
//
// Writes:
//   src/data/game.json   classes, class spells (120), summons, in es/en/pt
//   src/data/gear.json   equipment (items), sets (panoplias) with bonuses and mounts (own section),
//                        in es/en/pt; mounts also carry the game's mount rules and shop prices
//   public/game/**       art converted to WebP
//   public/icons/**      favicons
// The outputs are committed, so the site never needs the game repo to build.
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.resolve(process.env.FLAGRUM_REPO ?? path.join(root, '../../flagrum'));

if (!existsSync(path.join(repo, 'assets/classes'))) {
  console.error(`Flagrum repo not found at ${repo} (set FLAGRUM_REPO)`);
  process.exit(1);
}

const readJson = async (...p) => JSON.parse(await readFile(path.join(repo, ...p), 'utf8'));
const readLocale = async (lang, file) => {
  try {
    return await readJson('assets/locales', lang, `${file}.json`);
  } catch {
    return {};
  }
};

// ---------------------------------------------------------------- data

const classFiles = (await readdir(path.join(repo, 'assets/classes'))).filter((f) => f.endsWith('.json')).sort();
const locales = {
  classes: { en: await readLocale('en', 'classes'), pt: await readLocale('pt', 'classes') },
  spells: { en: await readLocale('en', 'spells'), pt: await readLocale('pt', 'spells') },
  summons: { en: await readLocale('en', 'summons'), pt: await readLocale('pt', 'summons') },
};

const tr = (base, table, id, key) => ({
  es: base[key],
  en: table.en[id]?.[key] ?? base[key],
  pt: table.pt[id]?.[key] ?? base[key],
});

const classes = [];
const spells = {};
const summonIds = new Set();

// Frame colour rules: apps/web/src/features/hud/spellFrame.ts
const frameOf = (spell) => {
  const effects = spell.effects.flatMap((e) => [e, ...(e.effects ?? [])]);
  if (effects.some((e) => e.type === 'summon')) return 'summon';
  for (const e of effects) {
    if ((e.type === 'damage' || e.type === 'poison') && ['earth', 'fire', 'water', 'air'].includes(e.element)) {
      return e.element;
    }
  }
  if (effects.some((e) => e.type === 'heal')) return 'heal';
  return 'support';
};

const collectSummons = (effects) => {
  for (const e of effects ?? []) {
    if (e.type === 'summon') summonIds.add(e.summon);
    collectSummons(e.effects);
  }
};

// Each class learns its own 20 spells by level (2026-12-04, amendment to ADR-071): `spells` in the
// class file (`kit` is the same list, for simulations). `level` is the level the class learns it at.
for (const file of classFiles) {
  const id = file.replace(/\.json$/, '');
  const c = await readJson('assets/classes', file);
  const kit = [];
  for (const { spell: spellId, level } of c.spells ?? c.kit) {
    const s = await readJson('assets/spells', `${spellId}.json`);
    spells[spellId] = {
      id: spellId,
      classId: id,
      level,
      name: tr(s, locales.spells, spellId, 'name'),
      description: tr(s, locales.spells, spellId, 'description'),
      frame: frameOf(s),
      apCost: s.apCost,
      range: s.range ?? { min: 1, max: 1 },
      lineOfSight: s.lineOfSight ?? true,
      target: s.target ?? 'fighter',
      area: s.area ?? { shape: 'point', size: 0 },
      affects: s.affects ?? 'all',
      cooldown: s.cooldown ?? 0,
      perTurn: s.perTurn ?? null,
      effects: s.effects ?? [],
      casterEffects: s.casterEffects ?? [],
      ranks: s.ranks ?? [],
    };
    collectSummons(s.effects);
    for (const r of s.ranks ?? []) collectSummons(r.effects);
    kit.push({ spell: spellId, level });
  }
  classes.push({
    id,
    name: tr(c, locales.classes, id, 'name'),
    description: tr(c, locales.classes, id, 'description'),
    trait: c.trait,
    kit,
  });
}

const summons = {};
for (const id of [...summonIds].sort()) {
  const s = await readJson('assets/summons', `${id}.json`);
  summons[id] = { name: tr(s, locales.summons, id, 'name') };
}

// ---- gear: equipment items + sets (panoplias)
const itemLocales = { en: await readLocale('en', 'items'), pt: await readLocale('pt', 'items') };
const setLocales = { en: await readLocale('en', 'sets'), pt: await readLocale('pt', 'sets') };

// ---- where each item comes from: monster drops (chance %, minLevel), portal chests, quest rewards
// and the items two NPCs hand out in dialogue. `names.json` maps a Spanish name to en/pt.
const nameMap = { en: await readLocale('en', 'names'), pt: await readLocale('pt', 'names') };
const trName = (es) => ({ es, en: nameMap.en[es] ?? es, pt: nameMap.pt[es] ?? es });
const monsterLocales = { en: await readLocale('en', 'monsters'), pt: await readLocale('pt', 'monsters') };
const dungeonLocales = { en: await readLocale('en', 'dungeons'), pt: await readLocale('pt', 'dungeons') };
const questLocales = { en: await readLocale('en', 'quests'), pt: await readLocale('pt', 'quests') };
const dropsOf = new Map(); // itemId -> source[]
const addDrop = (itemId, source) => {
  if (!dropsOf.has(itemId)) dropsOf.set(itemId, []);
  dropsOf.get(itemId).push(source);
};
const jsonFiles = async (dir) => (await readdir(path.join(repo, dir))).filter((f) => f.endsWith('.json')).sort();

for (const file of await jsonFiles('assets/monsters')) {
  const id = file.replace(/\.json$/, '');
  const m = await readJson('assets/monsters', file);
  for (const it of m.rewards?.items ?? []) {
    addDrop(it.item, {
      kind: 'monster',
      id,
      name: tr(m, monsterLocales, id, 'name'),
      level: m.level,
      boss: m.boss === true,
      chance: it.chance,
      quantity: it.quantity ?? 1,
      minLevel: it.minLevel ?? null,
    });
  }
}
// Portal chests: every zone has its own chest per portal colour (tier). Group the equal ones by
// colour, and name the zones only when the item is not in all of them.
const chestRows = []; // { itemId, tier, tierName, zone, chance, quantity }
const zonesPerTier = new Map();
for (const file of await jsonFiles('assets/dungeons')) {
  const id = file.replace(/\.json$/, '');
  const d = await readJson('assets/dungeons', file);
  const zone = d.zone ? trName((await readJson('assets/portals', `${d.zone}.json`)).name) : null;
  zonesPerTier.set(d.tier, (zonesPerTier.get(d.tier) ?? 0) + 1);
  for (const it of d.chest?.items ?? []) {
    chestRows.push({ itemId: it.item, tier: d.tier, tierName: tr(d, dungeonLocales, id, 'name'), zone, chance: it.chance, quantity: it.quantity ?? 1 });
  }
}
const chestGroups = new Map();
for (const r of chestRows) {
  const key = `${r.itemId}|${r.tier}|${r.chance}`;
  if (!chestGroups.has(key)) chestGroups.set(key, { ...r, zones: [], count: 0 });
  const g = chestGroups.get(key);
  g.count += 1;
  if (r.zone) g.zones.push(r.zone);
}
for (const g of chestGroups.values()) {
  addDrop(g.itemId, {
    kind: 'chest',
    tier: g.tier,
    name: g.tierName,
    // null: the item is in the chest of that colour in every zone
    zones: g.count === zonesPerTier.get(g.tier) ? null : g.zones.length ? g.zones : null,
    chance: g.chance,
    quantity: g.quantity,
  });
}
for (const file of await jsonFiles('assets/quests')) {
  const id = file.replace(/\.json$/, '');
  const q = await readJson('assets/quests', file);
  for (const it of q.rewards?.items ?? []) {
    addDrop(it.item, { kind: 'quest', id, name: tr(q, questLocales, id, 'name'), chance: null, quantity: it.quantity ?? 1 });
  }
}
// Items given by an NPC in dialogue (the NPC's name is set on the map; two NPCs do it today).
const equipmentIds = new Set();
for (const file of await jsonFiles('assets/items')) {
  if ((await readJson('assets/items', file)).type === 'equipment') equipmentIds.add(file.replace(/\.json$/, ''));
}
const DIALOGUE_NPC = { militia_captain: 'Capitán Roble', elder_brisa: 'Anciana Brisa' };
const giveItems = (node, out = []) => {
  if (Array.isArray(node)) node.forEach((n) => giveItems(n, out));
  else if (node && typeof node === 'object') {
    if (node.type === 'giveItem') out.push(node.item);
    Object.values(node).forEach((n) => giveItems(n, out));
  }
  return out;
};
for (const file of await jsonFiles('assets/dialogues')) {
  const id = file.replace(/\.json$/, '');
  const given = [...new Set(giveItems(await readJson('assets/dialogues', file)))];
  if (given.length === 0) continue;
  if (!DIALOGUE_NPC[id]) {
    if (!given.some((g) => equipmentIds.has(g))) continue;
    console.warn(`dialogue ${id} gives items but has no NPC name in DIALOGUE_NPC: ${given.join(', ')}`);
    continue;
  }
  for (const item of given) addDrop(item, { kind: 'npc', id, name: trName(DIALOGUE_NPC[id]), chance: null, quantity: 1 });
}

// Mounts (ADR-088) are equipment in the `mount` slot, but the site gives them their own section.
// Their rules and what the shop sells are constants in the game code: read them, and fail loudly
// if the code moved, so the site never shows stale numbers.
const grab = async (file, re, what) => {
  const m = re.exec(await readFile(path.join(repo, file), 'utf8'));
  if (!m) throw new Error(`${what} not found in ${file}: update scripts/sync-game.mjs`);
  return m;
};
const offers = (await grab('packages/game-core/src/plans/catalog.ts', /ITEM_OFFERS[^=]*=\s*\[([\s\S]*?)\]\.map/, 'ITEM_OFFERS'))[1];
const mountRules = {
  speedPct: +(await grab('packages/game-core/src/inventory/Equipment.ts', /MOUNT_RULES\s*=\s*\{[\s\S]*?speedPct:\s*(\d+)/, 'MOUNT_RULES.speedPct'))[1],
  bagSlots: +(await grab('packages/game-core/src/inventory/Equipment.ts', /MOUNT_RULES\s*=\s*\{[\s\S]*?bagSlots:\s*(\d+)/, 'MOUNT_RULES.bagSlots'))[1],
};
const mountShop = {
  usdCents: +(await grab('packages/game-core/src/plans/catalog.ts', /MOUNT_USD_CENTS\s*=\s*(\d+)/, 'MOUNT_USD_CENTS'))[1],
  ids: [...offers.matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]),
};

const items = [];
const mounts = [];
for (const file of (await readdir(path.join(repo, 'assets/items'))).filter((f) => f.endsWith('.json')).sort()) {
  const id = file.replace(/\.json$/, '');
  const it = await readJson('assets/items', file);
  if (it.type !== 'equipment') continue;
  (it.slot === 'mount' ? mounts : items).push({
    id,
    name: tr(it, itemLocales, id, 'name'),
    description: tr(it, itemLocales, id, 'description'),
    slot: it.slot,
    level: it.requirements?.level ?? 1,
    set: it.set ?? null,
    stats: it.stats ?? [],
    weapon: it.weapon ?? null,
    drops: dropsOf.get(id) ?? [],
  });
}
for (const it of items) {
  if (it.drops.length === 0) console.warn(`item ${it.id}: no drop, quest or NPC source (unobtainable, or a test item)`);
}
for (const id of mountShop.ids) {
  if (!mounts.some((m) => m.id === id)) throw new Error(`shop sells ${id}, which is not a mount item`);
}
for (const m of mounts) {
  if (m.drops.length === 0 && !mountShop.ids.includes(m.id)) console.warn(`mount ${m.id}: no drop and not in the shop (quest reward?)`);
}
const sets = [];
for (const file of (await readdir(path.join(repo, 'assets/sets'))).filter((f) => f.endsWith('.json')).sort()) {
  const id = file.replace(/\.json$/, '');
  const st = await readJson('assets/sets', file);
  const pieces = items.filter((i) => i.set === id);
  sets.push({
    id,
    name: tr(st, setLocales, id, 'name'),
    level: Math.max(...pieces.map((p) => p.level)),
    bonuses: st.bonuses,
    pieces: pieces.map((p) => p.id),
  });
}

await mkdir(path.join(root, 'src/data'), { recursive: true });
await writeFile(path.join(root, 'src/data/gear.json'), `${JSON.stringify({ items, sets, mounts, mountRules, mountShop })}\n`);
console.log(`gear.json: ${items.length} items, ${sets.length} sets, ${mounts.length} mounts`);
await writeFile(
  path.join(root, 'src/data/game.json'),
  `${JSON.stringify({ classes, spells, summons }, null, 1)}\n`,
);
console.log(`game.json: ${classes.length} classes, ${Object.keys(spells).length} spells, ${Object.keys(summons).length} summons`);

// ---------------------------------------------------------------- art

const out = (...p) => path.join(root, 'public', ...p);
await rm(out('game'), { recursive: true, force: true });

const webp = async (src, dest, { width, quality = 82, lossless = false } = {}) => {
  await mkdir(path.dirname(dest), { recursive: true });
  let img = sharp(src);
  if (width) img = img.resize({ width, withoutEnlargement: true });
  await img.webp({ quality, lossless, alphaQuality: 90 }).toFile(dest);
};

const a = (...p) => path.join(repo, 'assets', ...p);
const w = (...p) => path.join(repo, 'apps/web', ...p);

await webp(w('src/assets/brand/logo.png'), out('game/brand/logo.webp'), { quality: 90 });
await webp(w('src/assets/brand/loading-color.png'), out('game/brand/logo-small.webp'), { quality: 90 });
await webp(a('sources/continent-world-source.png'), out('game/world/continent.webp'), { width: 1536 });
await copyFile(w('src/assets/login/background.webp'), await mk(out('game/world/island.webp')));
for (const name of ['leyenda', 'viajero', 'cosmeticos']) {
  await copyFile(w(`src/assets/shop/${name}.webp`), await mk(out(`game/shop/${name}.webp`)));
}
for (const c of classes) {
  await webp(a('hd/characters/medallions', `${c.id}.png`), out('game/classes', `${c.id}.webp`), { quality: 88 });
}
for (const id of Object.keys(spells)) {
  await webp(a('icons/spells', `${id}.png`), out('game/spells', `${id}.webp`), { quality: 88 });
}
for (const it of [...items, ...mounts]) {
  await webp(a('items/icons', `${it.id}.png`), out('game/items', `${it.id}.webp`), { width: 128, quality: 88 });
}
for (const color of ['blue', 'brown', 'gold', 'green', 'pink', 'purple', 'red']) {
  await webp(a('icons/spell-frames', `${color}.png`), out('game/frames', `${color}.webp`), { quality: 90 });
}
for (const el of ['air', 'earth', 'fire', 'water', 'heal']) {
  await webp(a('icons/elements', `${el}.png`), out('game/elements', `${el}.webp`), { quality: 90 });
}
// HUD icons the game draws next to equipment lines (apps/web/src/features/progress/equipmentText.ts)
for (const name of ['hp', 'ap', 'mp', 'critical', 'coins', 'buff-range', 'buff-damage', 'shield']) {
  await webp(w('src/assets/icons/hud', `${name}.png`), out('game/stats', `${name}.webp`), { quality: 90 });
}
for (const f of ['frame-corner', 'title-flourish-left', 'title-flourish-right']) {
  await webp(w(`src/assets/ui/${f}.png`), out('game/ui', `${f}.webp`), { quality: 90 });
}

// Favicons (the site's fonts live in public/fonts and are not synced).
for (const f of await readdir(w('public/icons'))) {
  await copyFile(w('public/icons', f), await mk(out('icons', f)));
}

console.log('art + favicons copied to public/');

async function mk(file) {
  await mkdir(path.dirname(file), { recursive: true });
  return file;
}
