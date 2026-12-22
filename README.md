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
| Sets + items (71 / 555) | `/es/panoplias/` | `/en/sets/` | `/pt/conjuntos/` |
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

The sync reads the current checkout of the game repository. The generated data and art are
committed here so that builds can run independently. To refresh the site from a local checkout of
the game's `dev` branch, run the following commands.

```bash
FLAGRUM_REPO=/path/to/flagrum npm run sync:game   # default: ../../flagrum
node --test scripts/game.test.mjs
npm run build
```

It runs `scripts/sync-game.mjs` in a throwaway `node:22-alpine` container (same `sharp` build as the
dev container). The sync writes game art to `public/game/` and favicons to `public/icons/`.

- `src/data/gear.json` includes items, sets, recipes, sources, mount bonuses and shop prices. The sync
  reads the encounters on each floor and mirrors `portalGearLevels` from the game for portal chests.
  Dungeon layouts, floor order and boss identities stay in the game. The public catalog only shows
  generic boss drops. Items without a current source remain searchable.
- `src/data/game.json` contains the combat constants, six classes, 120 player spells and summon names.
  Each class learns 20 spells by level. Rank N costs N − 1 spell points. Rank 6 appears locked
  (`RANK_CAP` in `src/lib/game.ts`). Class colours live in `src/data/classMeta.ts`.

Spell text is built by `src/lib/spellText.ts`, a port of the game client's `effectLines()`
(`apps/web/src/features/combat/combatText.ts`); rank upgrades use a port of `spellAtRank()`
(`packages/game-core/src/combat/Spell.ts`).

The spell simulator uses the level curve and each class's tie-breaking element from
`game.json`. Run `node scripts/sync-game.mjs --spells-only` to refresh this file without
regenerating gear or artwork. `src/lib/spellDamage.ts` mirrors the player's element order and
per-hit damage calculation before critical hits and resistances. Poison is shown per turn.
Run `node --test scripts/game.test.mjs` to check the catalog and damage calculations.

## Layout

- `src/pages/{es,en,pt}` — thin route files; the pages live in `src/views`
- `src/i18n` — UI strings (`ui.ts`) and translated URL slugs (`routes.ts`)
- `src/components` — Astro components + Svelte islands (`SpellExplorer`, `RankSelector`, `ClassCarousel`, `MobileNav`)
- `src/lib` — `game.ts` (data access), `spellText.ts`, `spellView.ts`, `stats.ts`, `db.ts` (shared `pg` pool)
- `src/styles/global.css` — "piedra" theme tokens from the game client

## Notes

- Synced art comes from Flagrum (see the game repo's `assets/PROVENANCE.md`). The site illustration
  `public/depth.webp` was generated with ImageGen using Flagrum artwork as a visual reference and is maintained separately.
- The site never mentions the hidden meaning of the game's name (see the game's `docs/LORE.md`).
