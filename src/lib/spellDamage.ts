// Client-safe subset of the combat rules. Data for the level curve comes from the game sync.
import type { Element } from '../i18n/ui';
import type { Effect } from './game';

export const elements: Element[] = ['earth', 'fire', 'water', 'air'];
export interface DamageRules {
  levelCap: number;
  power: { from: number; to: number; big: number; exponent: number };
}

export interface Character {
  level: number;
  stats: Record<Element, number>;
  bonus: number;
  bonuses: Record<Element, number>;
}

export interface Hit {
  slot: number;
  min: number;
  max: number;
  kind: 'damage' | 'poison' | 'glyph' | 'trap' | 'lifeSteal';
  turns?: number;
}

/** ADR-100. Each distinct source gets one slot, even when the same element hits again later. */
export function damageHits(effects: Effect[]): Hit[] {
  const origins: string[] = [];
  const hits: Hit[] = [];
  function visit(e: Effect, parent?: Effect) {
    if (e.type === 'glyph' || e.type === 'trap') {
      e.effects?.forEach((inner) => visit(inner, e));
      return;
    }
    if ((e.type !== 'damage' && e.type !== 'poison') || !e.element || e.fromSummoner) return;
    if (!origins.includes(e.element)) origins.push(e.element);
    const kind = e.type === 'poison' ? 'poison' : parent?.type === 'glyph' ? 'glyph'
      : parent?.type === 'trap' ? 'trap' : e.lifeSteal ? 'lifeSteal' : 'damage';
    hits.push({
      slot: origins.indexOf(e.element), min: e.min!, max: e.max!, kind, turns: e.turns ?? parent?.turns,
    });
  }
  effects.forEach((e) => visit(e));
  return hits;
}

// Sort the total characteristics, never the damage bonuses. The class wins ties, then ELEMENTS.
export function elementRanking(stats: Character['stats'], home: Element): Element[] {
  const priority = (el: Element) => el === home ? -1 : elements.indexOf(el);
  return [...elements].sort((a, b) => stats[b] - stats[a] || priority(a) - priority(b));
}

export function damagePower(level: number, { power, levelCap }: DamageRules) {
  const progress = (Math.min(level, levelCap) - power.from) / (power.to - power.from);
  return 1 + (power.big - 1) * Math.min(1, Math.max(0, progress)) ** power.exponent;
}

/** The game rounds every hit down before adding hits, before crits and target resistances. */
export function projectHits(hits: Hit[], home: Element, caster: Character, rules: DamageRules) {
  const rank = elementRanking(caster.stats, home);
  const power = damagePower(caster.level, rules);
  const rows = hits.map((hit) => {
    const element = rank[hit.slot]!;
    const pct = caster.stats[element] + caster.bonus + caster.bonuses[element];
    const boost = (base: number) => Math.max(0, Math.floor((base * (100 + pct) * power) / 100));
    return { ...hit, element, low: boost(hit.min), high: boost(hit.max) };
  });
  // Poison is per turn. Never add future ticks to the direct damage of a cast.
  const direct = rows.filter((r) => r.kind !== 'poison');
  const total = direct.length > 1 ? direct.reduce((sum, hit) => ({
    min: sum.min + hit.min, max: sum.max + hit.max, low: sum.low + hit.low, high: sum.high + hit.high,
  }), { min: 0, max: 0, low: 0, high: 0 }) : null;
  return { rows, total };
}
