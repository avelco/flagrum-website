import type { APIRoute } from 'astro';
import { query } from '../../lib/db';

export const prerender = false;

// Readiness probe: confirms the Postgres connection works.
export const GET: APIRoute = async () => {
  try {
    const { rows } = await query<{ db: string; now: string }>(
      'select current_database() as db, now()::text as now',
    );
    return Response.json({ status: 'ok', ...rows[0] });
  } catch (error) {
    console.error('[health] database check failed', error);
    return Response.json({ status: 'error', message: 'database unavailable' }, { status: 503 });
  }
};
