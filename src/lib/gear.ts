// Equipment items and sets (panoplias), synced from the game by scripts/sync-game.mjs.
import raw from '../data/gear.json';
import { gearText } from '../i18n/gear';
import { href } from '../i18n/routes';
import type { Lang } from '../i18n/ui';
import type { Effect, L10n } from './game';
import { effectLines } from './spellText';
import { fill } from '../i18n/gear';

export { RARITIES, RARITY_MULT, type Rarity } from './gearFormat';

export interface StatRange {
  stat: string;
  min: number;
  max: number;
}
export type DropSource =
  | { kind: 'monster'; id: string; name: L10n; level: number; boss: boolean; chance: number; quantity: number; minLevel: number | null }
  | { kind: 'chest'; tier: number; name: L10n; zones: L10n[] | null; chance: number; quantity: number }
  | { kind: 'quest' | 'npc'; id: string; name: L10n; chance: null; quantity: number };

export interface GearItem {
  id: string;
  name: L10n;
  description: L10n;
  slot: string;
  level: number;
  set: string | null;
  stats: StatRange[];
  weapon: { apCost: number; range: { min: number; max: number }; effects: Effect[] } | null;
  drops: DropSource[];
}
export interface SetBonus {
  pieces: number;
  stats: { stat: string; value: number }[];
}
export interface GearSet {
  id: string;
  name: L10n;
  level: number;
  bonuses: SetBonus[];
  pieces: string[];
}

const data = raw as unknown as {
  items: GearItem[];
  sets: GearSet[];
  mounts: GearItem[];
  mountRules: { speedPct: number; bagSlots: number };
  mountShop: { usdCents: number; ids: string[] };
};
export const gearItems: readonly GearItem[] = data.items;
export const gearSets: readonly GearSet[] = data.sets;
export const gearMounts: readonly GearItem[] = data.mounts;
export const mountRules = data.mountRules;
const itemsById = new Map(gearItems.map((i) => [i.id, i]));
export const getItem = (id: string) => itemsById.get(id);
export const getSet = (id: string) => gearSets.find((s) => s.id === id);

export const SLOT_ORDER = ['hat', 'cloak', 'shoulders', 'amulet', 'ring', 'belt', 'boots', 'weapon', 'shield'];
const SLOT_RANK = new Map(SLOT_ORDER.map((s, i) => [s, i]));

export { STAT_ORDER } from './gearFormat';

// ---- plain, serialisable views for the Svelte islands (text already in the page language)

export interface ItemView {
  id: string;
  name: string;
  description: string;
  slot: string;
  level: number;
  stats: StatRange[];
  setId: string | null;
  setName: string | null;
  setHref: string | null;
  weapon: { meta: string; lines: string[] } | null;
  /** Who drops it and the chance (%); `chance` null means guaranteed (quest reward or NPC gift). */
  drops: DropView[];
}
export interface DropView {
  kind: 'monster' | 'chest' | 'quest' | 'npc';
  name: string;
  detail: string | null;
  chance: number | null;
}
export interface SetView {
  id: string;
  name: string;
  level: number;
  href: string;
  pieces: { id: string; name: string; slot: string; level: number }[];
  bonuses: SetBonus[];
  /** Every stat on the pieces or in the bonuses (for the stat filter). */
  stats: string[];
}

/** The sources of an item as rows: guaranteed ones first, then by drop chance, highest first. */
function dropViews(sources: DropSource[], lang: Lang, brief = false): DropView[] {
  const g = gearText(lang);
  const rows: DropView[] = [];
  // Portal chests with the same chance and zones collapse into one row ("Blue, Yellow, Red portal").
  const chests = new Map<string, { names: string[]; zones: string | null; chance: number }>();
  for (const d of sources) {
    if (d.kind === 'chest') {
      const zones = d.zones ? d.zones.map((z) => z[lang]).join(', ') : null;
      const key = `${d.chance}|${zones}`;
      const row = chests.get(key) ?? { names: [], zones, chance: d.chance };
      row.names.push(d.name[lang]);
      chests.set(key, row);
    } else if (d.kind === 'monster') {
      // A monster lives in zones of different levels: with a `minLevel` only that condition is
      // meaningful (the level in its file is just its base level).
      // `brief` (mounts): they drop at any monster level, so only the boss flag is worth saying.
      const detail = [
        brief ? null : d.minLevel !== null ? g.dropMinLevel.replace('{n}', String(d.minLevel)) : fill(g.dropLevel, d.level),
        d.boss ? g.dropBoss : null,
      ].filter(Boolean).join(' · ');
      rows.push({ kind: 'monster', name: d.name[lang], detail, chance: d.chance });
    } else {
      rows.push({ kind: d.kind, name: d.name[lang], detail: null, chance: null });
    }
  }
  for (const c of chests.values()) {
    rows.push({ kind: 'chest', name: c.names.join(', '), detail: c.zones, chance: c.chance });
  }
  return rows.sort(
    (a, b) => (b.chance ?? 101) - (a.chance ?? 101) || a.name.localeCompare(b.name),
  );
}

export function itemView(i: GearItem, lang: Lang): ItemView {
  const g = gearText(lang);
  const set = i.set ? getSet(i.set) : undefined;
  return {
    id: i.id,
    name: i.name[lang],
    description: i.description[lang],
    slot: i.slot,
    level: i.level,
    stats: i.stats,
    setId: set?.id ?? null,
    setName: set?.name[lang] ?? null,
    setHref: set ? href(lang, 'set', set.id) : null,
    weapon: i.weapon
      ? {
          meta: g.apRange(i.weapon.apCost, i.weapon.range.min, i.weapon.range.max),
          lines: effectLines({ effects: i.weapon.effects, casterEffects: [] }, lang),
        }
      : null,
    drops: dropViews(i.drops, lang),
  };
}

export function setView(s: GearSet, lang: Lang): SetView {
  const pieces = s.pieces
    .map((id) => getItem(id)!)
    .sort((a, b) => (SLOT_RANK.get(a.slot) ?? 99) - (SLOT_RANK.get(b.slot) ?? 99) || a.name[lang].localeCompare(b.name[lang]))
    .map((p) => ({ id: p.id, name: p.name[lang], slot: p.slot, level: p.level }));
  const stats = new Set<string>();
  for (const id of s.pieces) for (const st of getItem(id)!.stats) stats.add(st.stat);
  for (const b of s.bonuses) for (const st of b.stats) stats.add(st.stat);
  return { id: s.id, name: s.name[lang], level: s.level, href: href(lang, 'set', s.id), pieces, bonuses: s.bonuses, stats: [...stats] };
}

// ---- mounts (their own section)

export type MountSource = 'drop' | 'shop' | 'quest';
export interface MountView {
  id: string;
  name: string;
  description: string;
  source: MountSource;
  /** Monsters that drop it, with their chance (empty unless `source` is `drop`). */
  drops: DropView[];
  /** The quest that rewards it (only when `source` is `quest`; null if it has no source yet). */
  questName: string | null;
  /** Shop price in USD, formatted for the language (only when `source` is `shop`). */
  price: string | null;
  /** Everything a search should match: name and the bosses that drop it. */
  search: string;
}

export function mountView(m: GearItem, lang: Lang): MountView {
  const shop = data.mountShop.ids.includes(m.id);
  const rows = dropViews(m.drops, lang, true);
  const drops = rows.filter((r) => r.kind === 'monster' || r.kind === 'chest');
  const questName = rows.find((r) => r.kind === 'quest' || r.kind === 'npc')?.name ?? null;
  const source: MountSource = shop ? 'shop' : drops.length > 0 ? 'drop' : 'quest';
  return {
    id: m.id,
    name: m.name[lang],
    description: m.description[lang],
    source,
    drops: source === 'drop' ? drops : [],
    questName: source === 'quest' ? questName : null,
    price: shop
      ? new Intl.NumberFormat(lang, { style: 'currency', currency: 'USD' }).format(data.mountShop.usdCents / 100)
      : null,
    search: [m.name[lang], ...drops.map((d) => d.name), questName ?? ''].join(' '),
  };
}
