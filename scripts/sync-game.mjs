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

// Damage icons take their colour from the player. Only distinct origins count as mixed.
const frameOf = (spell) => {
  const effects = spell.effects.flatMap((e) => [e, ...(e.effects ?? [])]);
  if (effects.some((e) => e.type === 'summon')) return 'summon';
  const origins = new Set(effects
    .filter((e) => (e.type === 'damage' || e.type === 'poison') && !e.fromSummoner)
    .map((e) => e.element));
  if (origins.size) return origins.size > 1 ? 'mixed' : 'damage';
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
      cast: s.cast ?? 'any',
      perTarget: s.perTarget ?? null,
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
    element: c.element,
    name: tr(c, locales.classes, id, 'name'),
    description: tr(c, locales.classes, id, 'description'),
    kit,
  });
}

const summons = {};
for (const id of [...summonIds].sort()) {
  const s = await readJson('assets/summons', `${id}.json`);
  summons[id] = { name: tr(s, locales.summons, id, 'name') };
}

const grab = async (file, re, what) => {
  const m = re.exec(await readFile(path.join(repo, file), 'utf8'));
  if (!m) throw new Error(`${what} not found in ${file}: update scripts/sync-game.mjs`);
  return m;
};
const levelCap = +(await grab('packages/game-core/src/entities/Character.ts', /PLAYER_LEVEL_CAP = (\d+)/, 'PLAYER_LEVEL_CAP'))[1];
const combatFile = 'packages/game-core/src/combat/CombatRules.ts';
const levelRules = (await grab('packages/game-core/src/entities/levelPower.ts', /const LEVEL_POWER = \{([\s\S]*?)\}/, 'LEVEL_POWER'))[1];
const power = {};
for (const key of ['from', 'to', 'big', 'exponent']) {
  const match = new RegExp(key + ':\\s*([\\d.]+)').exec(levelRules);
  if (!match) throw new Error('Missing LEVEL_POWER.' + key);
  power[key] = Number(match[1]);
}
const combat = {
  levelCap,
  power,
  critBase: +(await grab(combatFile, /critBase:\s*(\d+)/, 'critBase'))[1],
  critMultiplierPct: +(await grab(combatFile, /critMultiplierPct:\s*(\d+)/, 'critMultiplierPct'))[1],
};

await mkdir(path.join(root, 'src/data'), { recursive: true });
await writeFile(
  path.join(root, 'src/data/game.json'),
  `${JSON.stringify({ combat, classes, spells, summons }, null, 1)}\n`,
);
console.log(`game.json: ${classes.length} classes, ${Object.keys(spells).length} spells, ${Object.keys(summons).length} summons`);

if (process.argv.includes('--spells-only')) process.exit(0);

// ---- gear: equipment items + sets (panoplias)
const itemLocales = { en: await readLocale('en', 'items'), pt: await readLocale('pt', 'items') };
const setLocales = { en: await readLocale('en', 'sets'), pt: await readLocale('pt', 'sets') };

// ---- where each item comes from: monster drops (chance %, minLevel), portal chests, quest rewards
// and the items NPCs hand out in dialogue. `names.json` maps a Spanish name to en/pt.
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

// Use live encounters to determine eligibility, but keep the dungeon route, maps and boss
// identities in the game. The website only needs the resulting loot sources.
const { floors } = await readJson('assets/depth/floors.json');
for (const floor of floors) {
  const species = new Set();
  for (const map of [floor.antechamber, ...floor.rooms]) {
    const { layers } = await readJson('assets/maps', `${map}.tmj`);
    for (const layer of layers) {
      for (const obj of layer.objects ?? []) {
        for (const prop of obj.properties ?? []) {
          if (prop.name === 'monster') species.add(prop.value);
          if (prop.name === 'group') {
            const group = await readJson('assets/groups', `${prop.value}.json`);
            for (const follower of group.followers) species.add(follower.monster);
          }
        }
      }
    }
  }
  if (!species.has(floor.boss)) throw new Error(`Missing boss on floor ${floor.id}`);
  for (const id of species) {
    const m = await readJson('assets/monsters', `${id}.json`);
    for (const it of m.rewards?.items ?? []) {
      if (it.minLevel > floor.level) continue;
      if (m.boss || id === floor.boss) {
        if (!dropsOf.get(it.item)?.some((d) => d.kind === 'boss' && d.chance === it.chance)) {
          addDrop(it.item, { kind: 'boss', chance: it.chance });
        }
      } else {
        addDrop(it.item, {
          kind: 'monster', name: tr(m, monsterLocales, id, 'name'), chance: it.chance,
          minLevel: it.minLevel > floor.roomLevels[0] ? it.minLevel : null,
        });
      }
    }
  }
}

// portalGearLevels + portalChest in packages/game-content/src/dungeons/portalFloors.ts.
// Each eligible piece has its own roll. Only maps listed for this colour can spawn a portal.
const portals = [];
for (const file of await jsonFiles('assets/dungeons')) {
  const d = await readJson('assets/dungeons', file);
  if (!d.chest.gearChance) continue;
  portals.push({
    name: tr(d, dungeonLocales, file.replace(/\.json$/, ''), 'name'),
    chance: d.chest.gearChance,
    floors: floors.filter((f) => d.portalMaps.includes(f.antechamber)),
  });
}
const setData = new Map();
for (const file of await jsonFiles('assets/sets')) {
  setData.set(file.replace(/\.json$/, ''), await readJson('assets/sets', file));
}
const recipes = new Map();
for (const job of ['smith', 'jeweler', 'tailor']) {
  for (const [id, recipe] of Object.entries(await readJson('assets/recipes', `${job}.json`))) {
    recipes.set(id, { job, level: recipe.level });
  }
}

for (const file of await jsonFiles('assets/quests')) {
  const id = file.replace(/\.json$/, '');
  const q = await readJson('assets/quests', file);
  for (const it of q.rewards?.items ?? []) {
    addDrop(it.item, { kind: 'quest', id, name: tr(q, questLocales, id, 'name'), chance: null, rarity: it.rarity ?? 'common' });
  }
}
// Rewards given directly in dialogue. The NPC name is set on the map.
const equipment = new Map();
for (const file of await jsonFiles('assets/items')) {
  const item = await readJson('assets/items', file);
  if (item.type === 'equipment') equipment.set(file.replace(/\.json$/, ''), item);
}
const DIALOGUE_NPC = { depth_captain: 'Capitán Roble', depth_ibarro: 'Sargento Ibarro', elder_brisa: 'Anciana Brisa' };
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
    if (!given.some((g) => equipment.has(g))) continue;
    console.warn(`dialogue ${id} gives items but has no NPC name in DIALOGUE_NPC: ${given.join(', ')}`);
    continue;
  }
  for (const item of given) {
    // The captain also hands out the quest ring through a fallback dialogue.
    if (dropsOf.get(item)?.some((d) => d.kind === 'quest')) continue;
    addDrop(item, { kind: 'npc', id, name: trName(DIALOGUE_NPC[id]), chance: null });
  }
}

// Mounts (ADR-088) are equipment in the `mount` slot, but the site gives them their own section.
// Their rules and what the shop sells are constants in the game code: read them, and fail loudly
// if the code moved, so the site never shows stale numbers.
const offers = (await grab('packages/game-core/src/plans/catalog.ts', /MOUNT_OFFERS[^=]*=\s*\[([\s\S]*?)\]\.map/, 'MOUNT_OFFERS'))[1];
const equipmentFile = 'packages/game-core/src/inventory/Equipment.ts';
const [, vitality, element, initiative] = await grab(
  equipmentFile, /MOUNT_RULES\s*=\s*\{[\s\S]*?bonus:\s*\{\s*vitality:\s*(\d+),\s*element:\s*(\d+),\s*initiative:\s*(\d+)/, 'MOUNT_RULES.bonus',
);
const hpPerVitality = +(await grab('packages/game-core/src/entities/Character.ts', /hpPerVitality:\s*(\d+)/, 'hpPerVitality'))[1];
const mountRules = {
  speedPct: +(await grab(equipmentFile, /MOUNT_RULES\s*=\s*\{[\s\S]*?speedPct:\s*(\d+)/, 'MOUNT_RULES.speedPct'))[1],
  bagSlots: +(await grab(equipmentFile, /MOUNT_RULES\s*=\s*\{[\s\S]*?bagSlots:\s*(\d+)/, 'MOUNT_RULES.bagSlots'))[1],
  vitality: +vitality, hp: vitality * hpPerVitality, element: +element, initiative: +initiative,
};
const mountShop = {
  usdCents: +(await grab('packages/game-core/src/plans/catalog.ts', /MOUNT_USD_CENTS\s*=\s*(\d+)/, 'MOUNT_USD_CENTS'))[1],
  ids: [...offers.matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]),
};

const items = [];
const mounts = [];
for (const [id, it] of equipment) {
  const level = it.requirements?.level ?? 1;
  if (it.set && !setData.has(it.set)) throw new Error(`Unknown set ${it.set} for ${id}`);
  if (it.slot !== 'mount' && !setData.get(it.set)?.superior) {
    for (const portal of portals) {
      const eligible = portal.floors.some((f) => f.level >= levelCap
        ? level === levelCap
        : level > f.level && level <= Math.max(f.level + 1, Math.min(f.level + 10, levelCap - 1))
      );
      if (eligible) addDrop(id, { kind: 'chest', name: portal.name, chance: portal.chance });
    }
  }
  (it.slot === 'mount' ? mounts : items).push({
    id,
    name: tr(it, itemLocales, id, 'name'),
    slot: it.slot,
    level,
    recipe: recipes.get(id) ?? null,
    set: it.set ?? null,
    stats: it.stats ?? [],
    weapon: it.weapon ?? null,
    drops: dropsOf.get(id) ?? [],
  });
}
for (const id of mountShop.ids) {
  if (!mounts.some((m) => m.id === id)) throw new Error(`shop sells ${id}, which is not a mount item`);
}
for (const m of mounts) {
  if (m.drops.length === 0 && !mountShop.ids.includes(m.id)) throw new Error(`mount ${m.id} has no known source`);
}
const sets = [];
for (const [id, st] of setData) {
  const pieces = items.filter((i) => i.set === id);
  if (!pieces.length) throw new Error(`No pieces found for set ${id}`);
  sets.push({
    id,
    name: tr(st, setLocales, id, 'name'),
    level: Math.max(...pieces.map((p) => p.level)),
    superior: st.superior === true,
    bonuses: st.bonuses,
    pieces: pieces.map((p) => p.id),
  });
}

await writeFile(path.join(root, 'src/data/gear.json'), `${JSON.stringify({ items, sets, mounts, mountRules, mountShop })}\n`);
console.log(`gear.json: ${items.length} items, ${sets.length} sets, ${mounts.length} mounts`);

// ---------------------------------------------------------------- art

// Keep the directories watched by the dev server alive throughout a sync.
const generated = new Set();
const out = (...p) => {
  const file = path.join(root, 'public', ...p);
  generated.add(file);
  return file;
};

const webp = async (src, dest, { width, quality = 82, lossless = false } = {}) => {
  await mkdir(path.dirname(dest), { recursive: true });
  let img = sharp(src);
  if (width) img = img.resize({ width, withoutEnlargement: true });
  const data = await img.webp({ quality, lossless, alphaQuality: 90 }).toBuffer();
  if (!existsSync(dest) || !(await readFile(dest)).equals(data)) await writeFile(dest, data);
};

const a = (...p) => path.join(repo, 'assets', ...p);
const w = (...p) => path.join(repo, 'apps/web', ...p);

await webp(w('src/assets/brand/logo.png'), out('game/brand/logo.webp'), { quality: 90 });
await webp(w('src/assets/brand/loading-color.png'), out('game/brand/logo-small.webp'), { quality: 90 });
await copyFile(w('src/assets/shop/cosmeticos.webp'), await mk(out('game/shop/cosmeticos.webp')));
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
for (const name of ['hp', 'ap', 'mp', 'critical', 'initiative', 'ap-dodge', 'mp-dodge', 'coins', 'buff-range', 'buff-damage', 'shield']) {
  await webp(w('src/assets/icons/hud', `${name}.png`), out('game/stats', `${name}.webp`), { quality: 90 });
}
for (const f of ['frame-corner', 'title-flourish-left', 'title-flourish-right']) {
  await webp(w(`src/assets/ui/${f}.png`), out('game/ui', `${f}.webp`), { quality: 90 });
}

// Favicons (the site's fonts live in public/fonts and are not synced).
for (const f of await readdir(w('public/icons'))) {
  await copyFile(w('public/icons', f), await mk(out('icons', f)));
}

// Only prune obsolete game art once every conversion has succeeded.
const art = await readdir(path.join(root, 'public/game'), { recursive: true, withFileTypes: true });
for (const entry of art) {
  if (!entry.isFile() || !entry.name.endsWith('.webp')) continue;
  const file = path.join(entry.parentPath, entry.name);
  if (!generated.has(file)) await rm(file);
}
console.log('art + favicons copied to public/');

async function mk(file) {
  await mkdir(path.dirname(file), { recursive: true });
  return file;
}
