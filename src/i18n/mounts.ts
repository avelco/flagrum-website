// UI text for the Monturas (mounts) page. Facts come from the game (ADR-088): every mount gives the
// same, only the look changes; some drop from bosses, six are sold in the shop, one is a gift.
import type { Lang } from './ui';
import { mountRules } from '../lib/gear';

const { speedPct: speed, bagSlots: bag, vitality, hp, element, initiative } = mountRules;

export interface MountText {
  title: string;
  lead: string;
  rulesTitle: string;
  rules: string[];
  search: string;
  all: string;
  sources: { drop: string; shop: string; gift: string };
  sourceLabel: string;
  results: string; // template with {n} and {total}
  none: string;
  reset: string;
  shopLine: string; // template with {price}
}

const es: MountText = {
  title: 'Monturas',
  lead: 'Todas dan los mismos bonus. Elige por su aspecto y descubre dónde conseguirla.',
  rulesTitle: 'Qué da una montura',
  rules: [
    `+${speed} % de velocidad al moverte fuera de combate.`,
    `+${bag} huecos de bolsa mientras la llevas puesta.`,
    `+${vitality} de vitalidad (${hp} PV), +${element} a cada elemento y +${initiative} de iniciativa. Conservas estos bonus al combatir a pie.`,
    'Se pueden vender y cambiar, pero solo las que no llevas puestas.',
  ],
  search: 'Buscar por nombre…',
  all: 'Todas',
  sources: { drop: 'Botín de jefe', shop: 'Tienda', gift: 'Regalo' },
  sourceLabel: 'Cómo se consigue',
  results: '{n} de {total} monturas',
  none: 'Ninguna montura coincide con esos filtros.',
  reset: 'Quitar filtros',
  shopLine: '{price}',
};

const en: MountText = {
  title: 'Mounts',
  lead: 'All mounts give the same bonuses. Pick a look and find out where to get it.',
  rulesTitle: 'What a mount gives',
  rules: [
    `+${speed}% movement speed outside combat.`,
    `+${bag} bag slots while you wear it.`,
    `+${vitality} vitality (${hp} HP), +${element} to each element and +${initiative} initiative. You keep these bonuses while fighting on foot.`,
    'They can be sold and traded, but only the ones you are not wearing.',
  ],
  search: 'Search by name…',
  all: 'All',
  sources: { drop: 'Boss drop', shop: 'Shop', gift: 'Gift' },
  sourceLabel: 'How to get it',
  results: '{n} of {total} mounts',
  none: 'No mount matches those filters.',
  reset: 'Clear filters',
  shopLine: '{price}',
};

const pt: MountText = {
  title: 'Montarias',
  lead: 'Todas dão os mesmos bônus. Escolha pelo visual e descubra onde consegui-la.',
  rulesTitle: 'O que uma montaria dá',
  rules: [
    `+${speed}% de velocidade ao se mover fora de combate.`,
    `+${bag} espaços na bolsa enquanto você a usa.`,
    `+${vitality} de vitalidade (${hp} PV), +${element} em cada elemento e +${initiative} de iniciativa. Você mantém esses bônus ao lutar a pé.`,
    'Podem ser vendidas e trocadas, mas só as que você não está usando.',
  ],
  search: 'Buscar por nome…',
  all: 'Todas',
  sources: { drop: 'Saque de chefe', shop: 'Loja', gift: 'Presente' },
  sourceLabel: 'Como conseguir',
  results: '{n} de {total} montarias',
  none: 'Nenhuma montaria corresponde a esses filtros.',
  reset: 'Limpar filtros',
  shopLine: '{price}',
};

const texts: Record<Lang, MountText> = { es, en, pt };
export const mountText = (lang: Lang): MountText => texts[lang];

/** The rules are rendered by Astro, so the island only needs the filters and source labels. */
export function mountLabels(lang: Lang) {
  const { rules: _r, ...labels } = mountText(lang);
  return labels;
}
export type MountLabels = ReturnType<typeof mountLabels>;
