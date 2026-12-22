import { ACCENT, UPCOMING_CLASSES } from '../data/classMeta';
import { href } from '../i18n/routes';
import type { Lang } from '../i18n/ui';
import { classes, getClass } from './game';

export function classCards(lang: Lang) {
  const available = classes.map(({ id, name, description }) => ({
    id,
    name: name[lang],
    description: description[lang],
    href: href(lang, 'class', id),
    image: `/game/classes/${id}.webp`,
    colors: ACCENT[id]!,
  }));
  const upcoming = UPCOMING_CLASSES.filter(({ id }) => !getClass(id)).map(({ id, name }) => ({
    id,
    name,
    description: null,
    href: null,
    image: `/upcoming/${id}.webp`,
    colors: ACCENT[id]!,
  }));
  return [...available, ...upcoming];
}

export type ClassCardItem = ReturnType<typeof classCards>[number];
