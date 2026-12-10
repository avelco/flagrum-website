// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

const HOST = process.env.SITE_HOST ?? 'flagrum.online';
const SITE = process.env.SITE_URL ?? `https://${HOST}`;
const traefikDev = process.env.TRAEFIK_DEV === '1';

// SSR pages (live stats from Postgres) are not in the sitemap automatically.
const ssrPages = ['es', 'en', 'pt'].flatMap((lang) => {
  const classes = { es: 'clases', en: 'classes', pt: 'classes' }[lang];
  return [`${SITE}/${lang}/`, `${SITE}/${lang}/${classes}/`];
});

// https://astro.build/config
export default defineConfig({
  site: SITE,
  // SSR so pages and endpoints can query Postgres at request time; content pages opt in to
  // `prerender` (see src/pages). Routing is by hand: /es, /en, /pt with translated slugs.
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  trailingSlash: 'ignore',
  integrations: [svelte(), sitemap({ customPages: ssrPages })],
  devToolbar: { enabled: false },
  server: {
    host: true,
    port: 4321,
    allowedHosts: [HOST, `www.${HOST}`],
  },
  security: {
    // Behind Traefik/edge: the Origin header carries the public https host.
    allowedDomains: [{ hostname: HOST, protocol: 'https' }],
  },
  vite: traefikDev
    ? {
        server: {
          // The edge terminates TLS, so HMR must connect over wss:443.
          ws: { protocol: 'wss', host: HOST, clientPort: 443 },
        },
      }
    : {},
});
