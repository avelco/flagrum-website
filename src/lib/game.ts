import raw from '../data/game.json';
import type { DamageRules } from './spellDamage';
import type { Element, Frame, Lang } from '../i18n/ui';

export type L10n = Record<Lang, string>;

export interface Area {
  shape: 'point' | 'cross' | 'circle' | 'square' | 'ring' | 'line' | 'sweep';
  size: number;
}

/** Effect as stored in the game's spell JSON (only the fields the site reads). */
export interface Effect {
  type: string;
  element?: string;
  min?: number;
  max?: number;
  amount?: number;
  cells?: number;
  stat?: string;
  turns?: number;
  /** The state starts this many turns later (Reconfiguración). */
  delay?: number;
  resource?: 'ap' | 'mp';
  steal?: boolean;
  lifeSteal?: boolean;
  fromSummoner?: boolean;
  percentOf?: string;
  decay?: number;
  condition?: 'rooted' | 'stabilized' | 'sworn';
  summon?: string;
  percent?: number;
  area?: Area;
  effects?: Effect[];
}

export interface RankPatch {
  apCost?: number;
  range?: { min: number; max: number };
  lineOfSight?: boolean;
  effects?: Effect[];
  casterEffects?: Effect[];
  cooldown?: number;
  perTurn?: number | null;
  area?: Area;
}

export interface Spell {
  id: string;
  classId: string;
  level: number;
  name: L10n;
  description: L10n;
  frame: Frame;
  apCost: number;
  range: { min: number; max: number };
  lineOfSight: boolean;
  cast: 'any' | 'line' | 'diagonal';
  perTarget: number | null;
  target: 'fighter' | 'cell' | 'self';
  area: Area;
  affects: 'all' | 'rivals' | 'allies';
  cooldown: number;
  perTurn: number | null;
  effects: Effect[];
  casterEffects: Effect[];
  ranks: RankPatch[];
}

export interface GameClass {
  element: Element;
  id: string;
  name: L10n;
  description: L10n;
  kit: { spell: string; level: number }[];
}

const data = raw as unknown as {
  combat: DamageRules & { critBase: number; critMultiplierPct: number };
  classes: GameClass[];
  spells: Record<string, Spell>;
  summons: Record<string, { name: L10n }>;
};

export const classes: readonly GameClass[] = data.classes;
export const spellsById: Readonly<Record<string, Spell>> = data.spells;
export const combat = data.combat;
export const summons = data.summons;

export const getClass = (id: string) => classes.find((c) => c.id === id);
export const getSpell = (id: string) => spellsById[id];

/** The class's spells in kit order (by level, then as written in the game). */
export const classSpells = (classId: string): Spell[] =>
  (getClass(classId)?.kit ?? []).flatMap((k) => (spellsById[k.spell] ? [spellsById[k.spell]!] : []));

export const allSpells = (): Spell[] => classes.flatMap((c) => classSpells(c.id));

export const maxRank = (s: Spell) => 1 + s.ranks.length;

/** Highest rank a player can reach for now (SPELL_RANK_CAP); rank 6 asks for level 101 and stays closed. */
export const RANK_CAP = 5;
/** Spell points needed to raise a spell to `rank` (the game charges N − 1). */
export const rankCost = (rank: number) => rank - 1;

/** The spell at `rank`: base plus accumulated upgrades (port of spellAtRank in game-core). */
export function spellAtRank(s: Spell, rank: number): Spell {
  const top = Math.max(1, Math.min(Math.floor(rank), maxRank(s)));
  let out: Spell = { ...s, ranks: [] };
  for (const patch of s.ranks.slice(0, top - 1)) {
    const defined = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    out = { ...out, ...defined };
  }
  return out;
}
