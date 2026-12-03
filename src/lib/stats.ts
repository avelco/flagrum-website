import { query } from './db';

export interface Stats {
  characters: number;
  /** Share of characters per class id, 0–100 (rounded). */
  byClass: Record<string, number>;
}

const TTL_OK = 5 * 60_000;
const TTL_FAIL = 60_000;

let cache: { at: number; ttl: number; value: Stats | null } | undefined;
let inflight: Promise<Stats | null> | undefined;

async function load(): Promise<Stats | null> {
  try {
    const byClass = await query<{ class_id: string; n: number }>(
      'select class_id, count(*)::int as n from characters group by class_id',
    );
    const characters = byClass.rows.reduce((sum, r) => sum + r.n, 0);
    return {
      characters,
      byClass: Object.fromEntries(
        byClass.rows.map((r) => [r.class_id, characters ? Math.round((r.n / characters) * 100) : 0]),
      ),
    };
  } catch (error) {
    console.error('[stats] database query failed', error);
    return null;
  }
}

/** Aggregate, read-only game stats; cached 5 min (1 min after a failure). Null if the DB is down. */
export async function getStats(): Promise<Stats | null> {
  if (cache && Date.now() - cache.at < cache.ttl) return cache.value;
  inflight ??= load().then((value) => {
    cache = { at: Date.now(), ttl: value ? TTL_OK : TTL_FAIL, value };
    inflight = undefined;
    return value;
  });
  return inflight;
}
