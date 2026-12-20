// Plain, serialisable spell data for the Svelte islands (all text already in the page language).
import { href } from '../i18n/routes';
import { t, type Frame, type Lang } from '../i18n/ui';
import { getClass, maxRank, RANK_CAP, rankCost, spellAtRank, type Spell } from './game';
import { areaDiagram, rangeDiagram, type Diagram } from './diagram';
import { affectsText, areaLabel, criticalLines, effectLines, rangeText } from './spellText';

export interface SpellCardData {
  id: string;
  name: string;
  description: string;
  level: number;
  frame: Frame;
  classId: string;
  className: string;
  ap: number;
  range: string;
  cooldown: number;
  effects: string[];
  href: string;
}

export function spellCard(s: Spell, lang: Lang): SpellCardData {
  return {
    id: s.id,
    name: s.name[lang],
    description: s.description[lang],
    level: s.level,
    frame: s.frame,
    classId: s.classId,
    className: getClass(s.classId)?.name[lang] ?? s.classId,
    ap: s.apCost,
    range: rangeText(s, lang),
    cooldown: s.cooldown,
    effects: effectLines(s, lang),
    href: href(lang, 'spell', s.id),
  };
}

export interface RankView {
  rank: number;
  /** «Cuesta N puntos de hechizo», empty for rank 1. */
  costText: string;
  /** Beyond the rank cap: shown, but not reachable yet. */
  locked: boolean;
  stats: { label: string; value: string; changed: boolean }[];
  damage: { text: string; changed: boolean }[];
  critical: { text: string; changed: boolean }[];
  others: { text: string; changed: boolean }[];
  rangeDiagram: Diagram;
  /** null when the spell hits a single cell. */
  areaDiagram: Diagram | null;
  self: boolean;
  notes: string[];
}

/** One view per rank, flagging what each rank changes against the previous one. */
export function rankViews(base: Spell, lang: Lang): RankView[] {
  const d = t(lang);
  const views: RankView[] = [];
  let prev: { stats: string[]; effects: Set<string>; crit: Set<string> } | undefined;
  for (let rank = 1; rank <= maxRank(base); rank++) {
    const s = spellAtRank(base, rank);
    const stats = [
      { label: d.spells.ap, value: String(s.apCost) },
      { label: d.spells.range, value: rangeText(s, lang) },
      { label: d.spells.cooldown, value: s.cooldown > 0 ? d.turns(s.cooldown) : d.spells.noCooldown },
    ];
    const damage = effectLines({ effects: s.effects.filter((e) => e.type === 'damage'), casterEffects: [] }, lang);
    const others = effectLines({ effects: s.effects.filter((e) => e.type !== 'damage'), casterEffects: s.casterEffects }, lang);
    const critical = criticalLines(s, lang);
    const notes = [
      s.perTurn ? d.spells.perTurn(s.perTurn) : '',
      s.perTarget ? d.spells.perTarget(s.perTarget) : '',
      s.cast !== 'any' ? d.spells.cast[s.cast] : '',
      areaLabel(s.area, lang),
      affectsText(s, lang),
      s.target !== 'self' && !s.lineOfSight ? d.spell.noLineOfSight : '',
    ].filter(Boolean);
    views.push({
      rank,
      costText: rank > 1 ? d.spells.rankCost(rankCost(rank)) : '',
      locked: rank > RANK_CAP,
      stats: stats.map((x, i) => ({ ...x, changed: !!prev && prev.stats[i] !== x.value })),
      damage: damage.map((text) => ({ text, changed: !!prev && !prev.effects.has(text) })),
      critical: critical.map((text) => ({ text, changed: !!prev && !prev.crit.has(text) })),
      others: others.map((text) => ({ text, changed: !!prev && !prev.effects.has(text) })),
      rangeDiagram: rangeDiagram(s),
      areaDiagram: s.area.shape === 'point' ? null : areaDiagram(s.area),
      self: s.target === 'self',
      notes,
    });
    prev = { stats: stats.map((x) => x.value), effects: new Set([...damage, ...others]), crit: new Set(critical) };
  }
  return views;
}
