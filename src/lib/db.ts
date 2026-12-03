import pg from 'pg';

const connectionString = process.env.DATABASE_URL ?? import.meta.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

// One pool per server process (survives HMR in dev via globalThis).
const globalForPool = globalThis as unknown as { __pgPool?: pg.Pool };

export const pool: pg.Pool =
  globalForPool.__pgPool ??
  (globalForPool.__pgPool = new pg.Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  }));

export const query = <T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params?: unknown[],
) => pool.query<T>(text, params);
