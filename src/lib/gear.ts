// Equipment items and sets (panoplias), synced from the game by scripts/sync-game.mjs.
import raw from '../data/gear.json';
import { t, type Lang } from '../i18n/ui';
import { fill, gearText } from '../i18n/gear';
import { href } from '../i18n/routes';
import type { Area, Effect, L10n, Spell } from './game';
import { areaLabel, effectLines } from './spellText';
import type { Rarity } from './gearFormat';

export { RARITIES, RARITY_MULT, type Rarity } from './gearFormat';

export interface StatRange {
  stat: string;
  min: number;
  max: number;
}
export type DropSource =
  | { kind: 'monster'; name: L10n; chance: number; minLevel: number | null }
  | { kind: 'boss'; chance: number }
  | { kind: 'chest'; name: L10n; chance: number }
  | { kind: 'quest' | 'npc'; id: string; name: L10n; chance: null; rarity?: Rarity };

export interface GearItem {
  id: string;
  name: L10n;
  slot: string;
  level: number;
  set: string | null;
  stats: StatRange[];
  recipe: { job: 'tailor' | 'smith' | 'jeweler'; level: number } | null;
  weapon: { apCost: number; cast?: 'line' | 'diagonal'; area?: Area; affects?: Spell['affects']; range: { min: number; max: number }; effects: Effect[] } | null;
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
  superior: boolean;
  bonuses: SetBonus[];
  pieces: string[];
}

const data = raw as unknown as {
  items: GearItem[];
  sets: GearSet[];
  mounts: GearItem[];
  mountRules: {
    speedPct: number; bagSlots: number; vitality: number; hp: number; element: number; initiative: number;
  };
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
  slot: string;
  level: number;
  stats: StatRange[];
  setId: string | null;
  setName: string | null;
  setHref: string | null;
  superior: boolean;
  weapon: { meta: string; lines: string[] } | null;
  /** Acquisition sources. Only monster and portal drops have a percentage. */
  drops: DropView[];
}
export interface DropView {
  kind: 'monster' | 'chest' | 'quest' | 'npc' | 'craft';
  name: string;
  detail: string | null;
  chance: number | null;
}
export interface SetView {
  id: string;
  name: string;
  available: boolean;
  level: number;
  href: string;
  superior: boolean;
  pieces: { id: string; name: string; slot: string; level: number }[];
  bonuses: SetBonus[];
  /** Every stat on the pieces or in the bonuses (for the stat filter). */
  stats: string[];
}


function dropViews(sources: DropSource[], lang: Lang): DropView[] {
  const g = gearText(lang);
  return sources.map((d): DropView => {
    if (d.kind === 'boss') return { kind: 'monster', name: g.dropBoss, detail: null, chance: d.chance };
    let detail: string | null = null;
    if (d.kind === 'monster' && d.minLevel) detail = fill(g.dropMinLevel, d.minLevel);
    if ('rarity' in d && d.rarity) detail = g.rarities[d.rarity];
    return { kind: d.kind, name: d.name[lang], detail, chance: d.chance };
  }).sort((a, b) => (b.chance ?? 101) - (a.chance ?? 101) || a.name.localeCompare(b.name));
}

export function itemView(i: GearItem, lang: Lang): ItemView {
  const g = gearText(lang);
  const set = i.set ? getSet(i.set) : undefined;
  const drops = dropViews(i.drops, lang);
  if (i.recipe) {
    drops.push({ kind: 'craft', name: g.jobs[i.recipe.job], detail: fill(g.levelN, i.recipe.level), chance: null });
  }
  return {
    id: i.id,
    name: i.name[lang],
    slot: i.slot,
    level: i.level,
    stats: i.stats,
    superior: set?.superior ?? false,
    setId: set?.id ?? null,
    setName: set?.name[lang] ?? null,
    setHref: set ? href(lang, 'set', set.id) : null,
    weapon: i.weapon
      ? {
          meta: [
            g.apRange(i.weapon.apCost, i.weapon.range.min, i.weapon.range.max),
            i.weapon.cast && t(lang).spells.cast[i.weapon.cast],
            i.weapon.area && areaLabel(i.weapon.area, lang),
            i.weapon.affects === 'rivals' && t(lang).spell.rivalsOnly,
            i.weapon.affects === 'allies' && t(lang).spell.alliesOnly,
          ].filter(Boolean).join(' · '),
          lines: effectLines({ effects: i.weapon.effects, casterEffects: [] }, lang),
        }
      : null,
    drops,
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
  const available = s.pieces.some((id) => {
    const item = getItem(id)!;
    return item.recipe || item.drops.length;
  });
  return { id: s.id, available, superior: s.superior, name: s.name[lang], level: s.level, href: href(lang, 'set', s.id), pieces, bonuses: s.bonuses, stats: [...stats] };
}

// ---- mounts (their own section)

export type MountSource = 'drop' | 'shop' | 'gift';
export interface MountView {
  id: string;
  name: string;
  source: MountSource;
  chances: number[];
  giver: string | null;
  /** Shop price in USD, formatted for the language (only when `source` is `shop`). */
  price: string | null;
  search: string;
}

export function mountView(m: GearItem, lang: Lang): MountView {
  const shop = data.mountShop.ids.includes(m.id);
  const chances = m.drops.flatMap((d) => d.chance === null ? [] : [d.chance]);
  const gift = m.drops.find((d) => d.chance === null);
  const giver = gift?.name[lang] ?? null;
  const source: MountSource = shop ? 'shop' : chances.length > 0 ? 'drop' : 'gift';
  return {
    id: m.id,
    name: m.name[lang],
    source,
    chances,
    giver: source === 'gift' ? giver : null,
    price: shop
      ? new Intl.NumberFormat(lang, { style: 'currency', currency: 'USD' }).format(data.mountShop.usdCents / 100)
      : null,
    search: [m.name[lang], giver].join(' '),
  };
}
