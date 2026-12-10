# Flagrum Website

Marketing + encyclopedia site for the Flagrum game, in the style of dofus.com.
Astro (SSR, Node adapter) + Svelte 5 islands, backed by the `flagrum` Postgres database.

Public URL: https://flagrum.online/ (game: https://game.flagrum.online/)

## Pages (es / en / pt)

| | es | en | pt |
|---|---|---|---|
| Home (live stats) | `/es/` | `/en/` | `/pt/` |
| Classes (6) | `/es/clases/` | `/en/classes/` | `/pt/classes/` |
| Class | `/es/clases/<id>/` | `/en/classes/<id>/` | `/pt/classes/<id>/` |
| Spells (120) | `/es/hechizos/` | `/en/spells/` | `/pt/feiticos/` |
| Sets + items (48 / 396; opens on items) | `/es/panoplias/` | `/en/sets/` | `/pt/conjuntos/` |
| Set (bonuses + pieces) | `/es/panoplias/<id>/` | `/en/sets/<id>/` | `/pt/conjuntos/<id>/` |
| Spell (ranks 1–6) | `/es/hechizos/<id>/` | `/en/spells/<id>/` | `/pt/feiticos/<id>/` |
| Mounts (13; own section) | `/es/monturas/` | `/en/mounts/` | `/pt/montarias/` |
| Community → r/Flagrum_RPG | `/es/comunidad/` | `/en/community/` | `/pt/comunidade/` |

`/` redirects by `Accept-Language` (Spanish by default). `/up` is liveness, `/api/health` checks Postgres.

Home and the classes index are server-rendered (they read aggregate counts from the DB, cached 5 min,
and degrade silently if it is down). Everything else is prerendered at build time.

## Development

```bash
cp .env.example .env   # then set DATABASE_URL
docker compose up -d
docker compose logs -f site
```

The dev container joins the external `service_network` (Traefik + the `postgres` container) and
serves with hot reload on port 4321 behind Traefik.

## Production

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

## Game content

Classes, spells, equipment (`src/data/gear.json`: items, sets and bonuses), translations and art come from the game repo and are committed here
(`src/data/game.json`, `public/game/`, `public/fonts/`, `public/icons/`), so building the site never
needs the game repo. After the game's content changes, re-sync:

```bash
FLAGRUM_REPO=/path/to/flagrum npm run sync:game   # default: ../../flagrum
```

It runs `scripts/sync-game.mjs` in a throwaway `node:22-alpine` container (same `sharp` build as the
dev container) and converts the art to WebP. Only the 120 player spells are published (not monster or
summon spells). Since 2026-12-04 each class learns its own 20 spells by level (`spells` in the class
file, same list as `kit`), so the class page shows its spell book and every spell page names the class
that learns it. Ranks are bought with spell points (2 per level, rank N costs N − 1) and the game caps
them at 5 for now: the site shows rank 6 but marks it closed (`RANK_CAP` in `src/lib/game.ts`). The passive
texts and decorative accent colours live in `src/data/classMeta.ts`.

Spell text is built by `src/lib/spellText.ts`, a port of the game client's `effectLines()`
(`apps/web/src/features/combat/combatText.ts`); rank upgrades use a port of `spellAtRank()`
(`packages/game-core/src/combat/Spell.ts`).

## Layout

- `src/pages/{es,en,pt}` — thin route files; the pages live in `src/views`
- `src/i18n` — UI strings (`ui.ts`) and translated URL slugs (`routes.ts`)
- `src/components` — Astro components + Svelte islands (`SpellExplorer`, `RankSelector`, `ClassCarousel`, `MobileNav`)
- `src/lib` — `game.ts` (data access), `spellText.ts`, `spellView.ts`, `stats.ts`, `db.ts` (shared `pg` pool)
- `src/styles/global.css` — "piedra" theme tokens from the game client

## Notes

- Art is the game's own (see the game repo's `assets/PROVENANCE.md`); nothing is taken from dofus.com.
- The site never mentions the hidden meaning of the game's name (see the game's `docs/LORE.md`).
