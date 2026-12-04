// Sync game content + art from the Flagrum game repo into this website.
//
//   FLAGRUM_REPO=/path/to/flagrum node scripts/sync-game.mjs
//   (or: scripts/sync-game.sh, which runs it in a throwaway container)
//
// Writes:
//   src/data/game.json   classes, class spells (120), summons, in es/en/pt
//   src/data/gear.json   equipment (items) and sets (panoplias) with bonuses, in es/en/pt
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

// NOTE: a class's `kit` is only used here as the list of the 120 player spells. In the game classes
// are appearance + a passive (ADR-071/080); spells are not class-bound, so the site doesn't show
// `classId`. `level` is the spell level (monster level gate for drops), not a learn level.
for (const file of classFiles) {
  const id = file.replace(/\.json$/, '');
  const c = await readJson('assets/classes', file);
  const kit = [];
  for (const { spell: spellId, level } of c.kit) {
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
const items = [];
for (const file of (await readdir(path.join(repo, 'assets/items'))).filter((f) => f.endsWith('.json')).sort()) {
  const id = file.replace(/\.json$/, '');
  const it = await readJson('assets/items', file);
  if (it.type !== 'equipment') continue;
  items.push({
    id,
    name: tr(it, itemLocales, id, 'name'),
    description: tr(it, itemLocales, id, 'description'),
    slot: it.slot,
    level: it.requirements?.level ?? 1,
    set: it.set ?? null,
    stats: it.stats ?? [],
    weapon: it.weapon ?? null,
    sockets: it.sockets ?? 0,
    socketed: it.socketed ?? [],
  });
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
await writeFile(path.join(root, 'src/data/gear.json'), `${JSON.stringify({ items, sets })}\n`);
console.log(`gear.json: ${items.length} items, ${sets.length} sets`);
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
for (const it of items) {
  await webp(a('items/icons', `${it.id}.png`), out('game/items', `${it.id}.webp`), { width: 128, quality: 88 });
}
for (const color of ['blue', 'brown', 'gold', 'green', 'pink', 'purple', 'red']) {
  await webp(a('icons/spell-frames', `${color}.png`), out('game/frames', `${color}.webp`), { quality: 90 });
}
for (const el of ['air', 'earth', 'fire', 'water', 'heal']) {
  await webp(a('icons/elements', `${el}.png`), out('game/elements', `${el}.webp`), { quality: 90 });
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
