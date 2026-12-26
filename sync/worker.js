// Progress sync for airliner.id. Each sync code has its own Durable Object holding one save.
//   GET /<code>            -> { v, save }, or 404 if nothing is stored
//   PUT /<code>?base=<v>   -> { v } if <v> is still the stored version (0 = nothing stored), else 409
// The code is the only credential: 128 random bits, made in the browser.
import { DurableObject } from 'cloudflare:workers';

const ORIGINS = /^(https:\/\/(www\.)?airliner\.id|http:\/\/localhost:\d+)$/;
const MAX = 100_000;   // characters; a full save is about 40,000

export class Save extends DurableObject {
  read() { return this.ctx.storage.get('s'); }
  async write(base, save) {
    const v = (await this.read())?.v ?? 0;
    if (v !== base) return null;
    await this.ctx.storage.put('s', { v: v + 1, save });
    return { v: v + 1 };
  }
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '', url = new URL(req.url);
    const headers = { 'Cache-Control': 'no-store', Vary: 'Origin' };
    if (ORIGINS.test(origin)) Object.assign(headers, { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, PUT', 'Access-Control-Max-Age': '86400' });
    const reply = (status, body = {}) => Response.json(body, { status, headers });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const code = url.pathname.match(/^\/([\w-]{22})$/)?.[1];
    if (!code) return reply(404);
    const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'local' });
    if (!success) return reply(429);
    const obj = env.SAVES.get(env.SAVES.idFromName(code));

    if (req.method === 'GET') { const s = await obj.read(); return s ? reply(200, s) : reply(404); }
    if (req.method === 'PUT') {
      const base = Number(url.searchParams.get('base') ?? NaN);
      if (!Number.isInteger(base)) return reply(400);
      if (Number(req.headers.get('Content-Length')) > MAX) return reply(413);
      const save = await req.text();
      if (save.length > MAX) return reply(413);
      try { if (JSON.parse(save).app !== 'airliner-id') return reply(400); } catch { return reply(400); }
      const r = await obj.write(base, save);
      return r ? reply(200, r) : reply(409);
    }
    return reply(405);
  },
};
