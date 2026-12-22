// Spell text in es/en/pt. Port of effectLines()/spellSummary() from the game client
// (apps/web/src/features/combat/combatText.ts), driven by the phrase tables in i18n/ui.ts.
import type { Area, Effect, Spell } from './game';
import { combat, summons } from './game';
import { t, type Lang } from '../i18n/ui';

const signed = (n: number) => (n > 0 ? `+${n}` : `−${-n}`);

export const CRIT_MULTIPLIER_PCT = combat.critMultiplierPct;
export const CRIT_BASE_PCT = combat.critBase;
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
  const origins: string[] = [];
  const el = (origin = '') => {
    if (!origins.includes(origin)) origins.push(origin);
    return d.damageElements[origins.indexOf(origin)] ?? '';
  };
  const turns = (n = 1) => d.turns(n);

  const own = caster.map((e) => (e.type === 'sacrifice' ? fx.sacrifice(e.percent ?? 0) : (effectLinesOf([e], [], lang)[0] ?? '')));
  const lines = effects.map((e): string => {
    switch (e.type) {
      case 'damage':
        return (e.lifeSteal ? fx.lifeSteal : fx.damage)(el(e.element), e.min ?? 0, e.max ?? 0);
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
        return e.condition ? fx[e.condition](turns(e.turns)) : '';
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

// A critical hit boosts damage, shields and positive percentage buffs. AP, MP and range
// never scale (game-core buffCrits). Include support effects applied to the caster too.
export function criticalLines(spell: Pick<Spell, 'effects' | 'casterEffects'>, lang: Lang): string[] {
  const effects = [...spell.effects, ...spell.casterEffects].flatMap((e): Effect[] => {
    if (e.type === 'damage') {
      return [{ ...e, min: criticalAmount(e.min ?? 0), max: criticalAmount(e.max ?? 0) }];
    }
    const buff = e.type === 'buff' && !['ap', 'mp', 'range'].includes(e.stat ?? '');
    if ((e.type === 'shield' || buff) && e.amount && e.amount > 0) {
      return [{ ...e, amount: criticalAmount(e.amount) }];
    }
    return [];
  });
  return effectLinesOf(effects, [], lang);
}
