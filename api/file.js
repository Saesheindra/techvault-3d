import { get } from '@vercel/blob';
import { ok, authed } from './_lib.js';
export default async function handler(req, res) {
  if (!authed(req)) return ok(res, { ok: false, error: 'unauthorised' }, 401);
  const p = new URL(req.url, 'http://x').searchParams.get('p') || '';
  if (!p.startsWith('orders/') || p.includes('..')) return ok(res, { ok: false, error: 'bad path' }, 400);
  const g = await get(p, { access: 'private' });
  if (!g) return ok(res, { ok: false, error: 'not found' }, 404);
  res.setHeader('Content-Type', g.blob.contentType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename="${p.split('/').slice(-2).join('_')}"`);
  res.setHeader('Cache-Control', 'no-store');
  res.end(Buffer.from(await new Response(g.stream).arrayBuffer()));
}
