// UI text for the Monturas (mounts) page. Facts come from the game (ADR-088): every mount gives the
// same, only the look changes; some drop from bosses, six are sold in the shop, one is a quest reward.
import type { Lang } from './ui';

export interface MountText {
  title: string;
  lead: string;
  rulesTitle: string;
  rules: (speedPct: number, bagSlots: number) => string[];
  search: string;
  all: string;
  sources: { drop: string; shop: string; quest: string };
  sourceLabel: string;
  results: string; // template with {n} and {total}
  none: string;
  reset: string;
  shopLine: string; // template with {price}
  questSoon: string;
}

const es: MountText = {
  title: 'Monturas',
  lead: 'Todas las monturas de Flagrum. Cambian el aspecto, nada más: ninguna es mejor que otra.',
  rulesTitle: 'Qué da una montura',
  rules: (speed, bag) => [
    `+${speed} % de velocidad al moverte fuera de combate.`,
    `+${bag} huecos de bolsa mientras la llevas puesta.`,
    'Todas dan lo mismo: solo cambia cómo se ven.',
    'Se pueden vender y cambiar, pero solo las que no llevas puestas.',
  ],
  search: 'Buscar por nombre, jefe o misión…',
  all: 'Todas',
  sources: { drop: 'Botín de jefe', shop: 'Tienda', quest: 'Misión' },
  sourceLabel: 'Cómo se consigue',
  results: '{n} de {total} monturas',
  none: 'Ninguna montura coincide con esos filtros.',
  reset: 'Quitar filtros',
  shopLine: '{price}',
  questSoon: 'Próximamente',
};

const en: MountText = {
  title: 'Mounts',
  lead: 'Every mount in Flagrum. They only change your look: none is better than another.',
  rulesTitle: 'What a mount gives',
  rules: (speed, bag) => [
    `+${speed}% movement speed outside combat.`,
    `+${bag} bag slots while you wear it.`,
    'They all give the same: only the look changes.',
    'They can be sold and traded, but only the ones you are not wearing.',
  ],
  search: 'Search by name, boss or quest…',
  all: 'All',
  sources: { drop: 'Boss drop', shop: 'Shop', quest: 'Quest' },
  sourceLabel: 'How to get it',
  results: '{n} of {total} mounts',
  none: 'No mount matches those filters.',
  reset: 'Clear filters',
  shopLine: '{price}',
  questSoon: 'Coming soon',
};

const pt: MountText = {
  title: 'Montarias',
  lead: 'Todas as montarias de Flagrum. Elas só mudam o visual: nenhuma é melhor que outra.',
  rulesTitle: 'O que uma montaria dá',
  rules: (speed, bag) => [
    `+${speed}% de velocidade ao se mover fora de combate.`,
    `+${bag} espaços na bolsa enquanto você a usa.`,
    'Todas dão o mesmo: só muda o visual.',
    'Podem ser vendidas e trocadas, mas só as que você não está usando.',
  ],
  search: 'Buscar por nome, chefe ou missão…',
  all: 'Todas',
  sources: { drop: 'Saque de chefe', shop: 'Loja', quest: 'Missão' },
  sourceLabel: 'Como conseguir',
  results: '{n} de {total} montarias',
  none: 'Nenhuma montaria corresponde a esses filtros.',
  reset: 'Limpar filtros',
  shopLine: '{price}',
  questSoon: 'Em breve',
};

const texts: Record<Lang, MountText> = { es, en, pt };
export const mountText = (lang: Lang): MountText => texts[lang];

/** The labels an island needs: plain data only (the `rules` function stays on the server). */
export function mountLabels(lang: Lang) {
  const { rules: _r, ...labels } = mountText(lang);
  return { ...labels, boss: gearBoss[lang] };
}
const gearBoss: Record<Lang, string> = { es: 'Jefe', en: 'Boss', pt: 'Chefe' };
export type MountLabels = ReturnType<typeof mountLabels>;
