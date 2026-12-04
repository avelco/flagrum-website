// Equipment items and sets (panoplias), synced from the game by scripts/sync-game.mjs.
import raw from '../data/gear.json';
import { gearText } from '../i18n/gear';
import { href } from '../i18n/routes';
import type { Lang } from '../i18n/ui';
import { spellsById, type Effect, type L10n } from './game';
import { effectLines } from './spellText';

export { RARITIES, RARITY_MULT, type Rarity } from './gearFormat';

export interface StatRange {
  stat: string;
  min: number;
  max: number;
}
export interface GearItem {
  id: string;
  name: L10n;
  description: L10n;
  slot: string;
  level: number;
  set: string | null;
  stats: StatRange[];
  weapon: { apCost: number; range: { min: number; max: number }; effects: Effect[] } | null;
  sockets: number;
  socketed: string[];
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

const data = raw as unknown as { items: GearItem[]; sets: GearSet[] };
export const gearItems: readonly GearItem[] = data.items;
export const gearSets: readonly GearSet[] = data.sets;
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
  sockets: string | null;
  socketed: { name: string; href: string }[];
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
    sockets: i.sockets > 0 ? g.sockets(i.sockets) : null,
    socketed: i.socketed.flatMap((id) => {
      const sp = spellsById[id];
      return sp ? [{ name: sp.name[lang], href: href(lang, 'spell', id) }] : [];
    }),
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
