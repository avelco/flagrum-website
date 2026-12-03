import type { APIRoute } from 'astro';

export const prerender = false;

// Liveness probe for Docker/Traefik. Does not touch the database.
export const GET: APIRoute = () => new Response('ok', { status: 200 });
