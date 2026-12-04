// Client-safe helpers to show equipment lines (shared by the Svelte islands).
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export const RARITY_MULT: Record<Rarity, number> = { common: 1, rare: 1.2, epic: 1.4, legendary: 1.5 };
export const RARITIES: Rarity[] = ['common', 'rare', 'epic', 'legendary'];

/** Stats shown as a percentage (as in the game's equipmentText.ts). */
export const isPercent = (stat: string) =>
  stat === 'damage' || stat === 'critical' || stat === 'heals' || stat === 'drop' || stat.startsWith('res_');

/** A rarity multiplies positive values and rounds them (game-core rarity.ts `scaled`). */
export const scale = (v: number, m: number) => (v > 0 ? Math.round(v * m) : v);

const num = (n: number) => (n < 0 ? `−${-n}` : `${n}`);
export const unit = (stat: string) => (isPercent(stat) ? ' %' : '');

export function rangeText(min: number, max: number): string {
  return min === max ? num(min) : `${num(min)}–${num(max)}`;
}
export function signed(n: number): string {
  return n > 0 ? `+${n}` : num(n);
}

/** The game's symbol for a line: the element icon of its characteristic or resistance. */
const ELEMENT_OF: Record<string, string> = {
  strength: 'earth', intelligence: 'fire', chance: 'water', agility: 'air',
  res_earth: 'earth', res_fire: 'fire', res_water: 'water', res_air: 'air',
  resfix_earth: 'earth', resfix_fire: 'fire', resfix_water: 'water', resfix_air: 'air',
  vitality: 'heal', heals: 'heal',
};
export const statIcon = (stat: string): string | null => {
  const el = ELEMENT_OF[stat];
  return el ? `/game/elements/${el}.webp` : null;
};

/** Order the stats appear in (filters, lists and totals). */
export const STAT_ORDER = [
  'vitality', 'strength', 'intelligence', 'chance', 'agility', 'ap', 'mp', 'range', 'damage', 'critical',
  'heals', 'drop', 'summons', 'traps', 'push_damage', 'push_resistance',
  'res_earth', 'res_fire', 'res_water', 'res_air', 'resfix_earth', 'resfix_fire', 'resfix_water', 'resfix_air',
];

export interface PieceStats {
  stats: { stat: string; min: number; max: number }[];
}
export interface BonusStep {
  pieces: number;
  stats: { stat: string; value: number }[];
}

/** The highest threshold reached with `count` pieces (the game only applies that one). */
export const activeBonus = (bonuses: BonusStep[], count: number): BonusStep | null =>
  bonuses.filter((b) => b.pieces <= count).at(-1) ?? null;

export interface TotalLine {
  stat: string;
  pieces: [number, number];
  bonus: number;
  total: [number, number];
}

/**
 * What a set gives with the chosen pieces: their lines (lowest to highest roll, scaled by the
 * rarity) plus the active bonus, which the rarity does not change.
 */
export function setTotals(pieces: PieceStats[], bonuses: BonusStep[], mult: number): TotalLine[] {
  const acc = new Map<string, TotalLine>();
  const line = (stat: string) => {
    let l = acc.get(stat);
    if (!l) acc.set(stat, (l = { stat, pieces: [0, 0], bonus: 0, total: [0, 0] }));
    return l;
  };
  for (const p of pieces) {
    for (const s of p.stats) {
      const l = line(s.stat);
      l.pieces[0] += scale(s.min, mult);
      l.pieces[1] += scale(s.max, mult);
    }
  }
  for (const s of activeBonus(bonuses, pieces.length)?.stats ?? []) line(s.stat).bonus = s.value;
  for (const l of acc.values()) l.total = [l.pieces[0] + l.bonus, l.pieces[1] + l.bonus];
  const rank = (s: string) => {
    const i = STAT_ORDER.indexOf(s);
    return i < 0 ? 99 : i;
  };
  return [...acc.values()].sort((a, b) => rank(a.stat) - rank(b.stat));
}
