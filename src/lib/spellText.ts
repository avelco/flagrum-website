// Spell text in es/en/pt. Port of effectLines()/spellSummary() from the game client
// (apps/web/src/features/combat/combatText.ts), driven by the phrase tables in i18n/ui.ts.
import type { Area, Effect, Spell } from './game';
import { summons } from './game';
import { t, type Element, type Lang } from '../i18n/ui';

const signed = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);

/** Critical hits do ×1.5 (COMBAT_RULES.critMultiplierPct) and the base critical chance is 5 %. */
export const CRIT_MULTIPLIER_PCT = 150;
export const CRIT_BASE_PCT = 5;
export const criticalAmount = (amount: number) => Math.floor((amount * CRIT_MULTIPLIER_PCT) / 100);

export function areaShapeLabel(area: Area, lang: Lang): string {
  return area.shape === 'point' ? '' : `${t(lang).areaShape[area.shape]} ${area.size}`;
}

export function areaLabel(area: Area, lang: Lang): string {
  const shape = areaShapeLabel(area, lang);
  return shape ? t(lang).area(shape) : '';
}

function statAmount(stat: string, amount: number, lang: Lang): string {
  const fn = t(lang).stat[stat as keyof ReturnType<typeof t>['stat']];
  return fn ? fn(signed(amount)) : `${stat} ${signed(amount)}`;
}

/** One line per effect («Daño tierra 6–9», «Empuja 2 casillas»…). */
export function effectLines(
  spell: Pick<Spell, 'effects' | 'casterEffects'>,
  lang: Lang,
): string[] {
  return effectLinesOf(spell.effects, spell.casterEffects, lang);
}

function effectLinesOf(effects: readonly Effect[], caster: readonly Effect[], lang: Lang): string[] {
  const d = t(lang);
  const fx = d.fx;
  const el = (e?: string) => d.elementsLower[e as Element] ?? e ?? '';
  const turns = (n = 1) => d.turns(n);

  const own = caster.map((e) => (e.type === 'sacrifice' ? fx.sacrifice(e.percent ?? 0) : (effectLinesOf([e], [], lang)[0] ?? '')));
  const lines = effects.map((e): string => {
    switch (e.type) {
      case 'damage':
        return fx.damage(el(e.element), e.min ?? 0, e.max ?? 0);
      case 'heal':
        return fx.heal(e.min ?? 0, e.max ?? 0);
      case 'gainMp':
        return fx.gainMp(e.amount ?? 0);
      case 'push':
        return fx.push(d.cells(e.cells ?? 1));
      case 'pull':
        return fx.pull(d.cells(e.cells ?? 1));
      case 'teleport':
        return fx.teleport;
      case 'swap':
        return fx.swap;
      case 'charge':
        return fx.charge;
      case 'buff':
        return e.delay === undefined
          ? fx.buff(statAmount(e.stat ?? '', e.amount ?? 0, lang), turns(e.turns))
          : fx.buffLater(statAmount(e.stat ?? '', e.amount ?? 0, lang), turns(e.turns), e.delay);
      case 'reduce':
        return fx.reduce(e.steal === true, e.amount ?? 0, d[e.resource ?? 'ap']);
      case 'poison':
        return fx.poison(el(e.element), e.min ?? 0, e.max ?? 0, turns(e.turns));
      case 'shield': {
        const decay = e.decay === undefined ? '' : fx.shieldDecay(e.decay);
        return e.percentOf === undefined
          ? `${fx.shield(e.amount ?? 0, turns(e.turns))}${decay}`
          : `${fx.shieldPercent(e.amount ?? 0, e.percentOf === 'target', turns(e.turns))}${decay}`;
      }
      case 'condition':
        return e.condition === 'rooted' ? fx.rooted(turns(e.turns)) : fx.stabilized(turns(e.turns));
      case 'summon':
        return fx.summon(summons[e.summon ?? '']?.name[lang] ?? e.summon ?? '');
      case 'glyph':
      case 'trap': {
        const where = e.area ? areaShapeLabel(e.area, lang) : '';
        const inner = fx.inner(effectLinesOf(e.effects ?? [], [], lang));
        return e.type === 'glyph' ? fx.glyph(turns(e.turns), where, inner) : fx.trap(where, inner);
      }
      default:
        return '';
    }
  });
  return (own.length > 0 ? [...lines, fx.onCaster(own)] : lines).filter(Boolean);
}

export function rangeText(spell: Pick<Spell, 'range' | 'target'>, lang: Lang): string {
  if (spell.target === 'self') return t(lang).spells.self;
  const { min, max } = spell.range;
  return min === max ? `${max}` : `${min}–${max}`;
}

/** Who the spell hits, from `affects` and its area. */
export function affectsText(spell: Pick<Spell, 'affects' | 'area'>, lang: Lang): string {
  const s = t(lang).spell;
  if (spell.affects === 'rivals') return s.rivalsOnly;
  if (spell.affects === 'allies') return s.alliesOnly;
  return spell.area.shape !== 'point' ? s.alliesToo : '';
}

/** «Daño tierra 9–13» and its critical twin «Daño tierra 13–19», one pair per damage effect. */
export function damageLines(
  spell: Pick<Spell, 'effects'>,
  lang: Lang,
): { normal: string[]; critical: string[] } {
  const d = t(lang);
  const normal: string[] = [];
  const critical: string[] = [];
  for (const e of spell.effects) {
    if (e.type !== 'damage') continue;
    const el = d.elementsLower[e.element as Element] ?? e.element ?? '';
    const min = e.min ?? 0;
    const max = e.max ?? 0;
    normal.push(d.fx.damage(el, min, max));
    critical.push(d.fx.damage(el, criticalAmount(min), criticalAmount(max)));
  }
  return { normal, critical };
}

/** Effect lines that are not plain damage (those are shown apart, with their critical twin). */
export function otherLines(spell: Pick<Spell, 'effects' | 'casterEffects'>, lang: Lang): string[] {
  const rest = effectLines(spell, lang);
  for (const line of damageLines(spell, lang).normal) {
    const i = rest.indexOf(line);
    if (i >= 0) rest.splice(i, 1);
  }
  return rest;
}

/** Can the spell crit? (damage, shields and positive buffs, as in the game) */
export const canCrit = (spell: Pick<Spell, 'effects'>) =>
  spell.effects.some((e) => e.type === 'damage' || e.type === 'shield' || (e.type === 'buff' && (e.amount ?? 0) > 0));
