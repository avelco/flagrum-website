import { DEFAULT_LANG, LANGS, type Lang } from './ui';

export type Page = 'home' | 'classes' | 'class' | 'spells' | 'spell' | 'gear' | 'set' | 'mounts' | 'community';

// Translated URL slugs: /es/clases, /en/classes, /pt/classes, /pt/feiticos…
export const SLUGS: Record<Lang, { classes: string; spells: string; gear: string; mounts: string; community: string }> = {
  es: { classes: 'clases', spells: 'hechizos', gear: 'panoplias', mounts: 'monturas', community: 'comunidad' },
  en: { classes: 'classes', spells: 'spells', gear: 'sets', mounts: 'mounts', community: 'community' },
  pt: { classes: 'classes', spells: 'feiticos', gear: 'conjuntos', mounts: 'montarias', community: 'comunidade' },
};

export function href(lang: Lang, page: Page, id?: string): string {
  const s = SLUGS[lang];
  switch (page) {
    case 'home':
      return `/${lang}/`;
    case 'classes':
      return `/${lang}/${s.classes}/`;
    case 'class':
      return `/${lang}/${s.classes}/${id}/`;
    case 'spells':
      return `/${lang}/${s.spells}/`;
    case 'spell':
      return `/${lang}/${s.spells}/${id}/`;
    case 'gear':
      return `/${lang}/${s.gear}/`;
    case 'set':
      return `/${lang}/${s.gear}/${id}/`;
    case 'mounts':
      return `/${lang}/${s.mounts}/`;
    case 'community':
      return `/${lang}/${s.community}/`;
  }
}

/** The same page in every language (language switcher + hreflang). */
export function alternates(page: Page, id?: string): Record<Lang, string> {
  return Object.fromEntries(LANGS.map((l) => [l, href(l, page, id)])) as Record<Lang, string>;
}

/** Picks the best language from an Accept-Language header. */
export function pickLang(header: string | null | undefined): Lang {
  for (const part of (header ?? '').split(',')) {
    const code = part.split(';')[0]?.trim().toLowerCase().slice(0, 2);
    const hit = LANGS.find((l) => l === code);
    if (hit) return hit;
  }
  return DEFAULT_LANG;
}
