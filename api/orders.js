import { list, get } from '@vercel/blob';
import { ok, authed } from './_lib.js';
export default async function handler(req, res) {
  if (!authed(req)) return ok(res, { ok: false, error: 'unauthorised' }, 401);
  const out = []; let cursor;
  do {
    const r = await list({ prefix: 'orders/', cursor, limit: 1000 });
    for (const b of r.blobs) if (b.pathname.endsWith('/order.json')) {
      try { const g = await get(b.pathname, { access: 'private', useCache: false }); out.push(JSON.parse(await new Response(g.stream).text())); } catch (e) { out.push({ id: b.pathname, error: String(e) }); }
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return ok(res, { ok: true, count: out.length, orders: out });
}
