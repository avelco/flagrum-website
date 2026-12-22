import { writable } from 'svelte/store';
import type { Element } from '../i18n/ui';

// The detail page header and its rank selector hydrate as separate Astro islands.
// Only the browser-side simulator writes to this store.
export const detailElement = writable<Element | undefined>();
