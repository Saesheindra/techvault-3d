import { put } from '@vercel/blob';
import { ok, readJson } from './_lib.js';
const PKGS = ['Starter', 'Signature Tour', 'Pro Pack', 'CAD Redraw only', 'Not sure, advise me'];
const TYPES = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/gif': 'gif' };
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
export default async function handler(req, res) {
  if (req.method !== 'POST') return ok(res, { ok: false, error: 'POST only' }, 405);
  let d; try { d = await readJson(req); } catch { return ok(res, { ok: false, error: 'Invalid request' }, 400); }
  if (d.website) return ok(res, { ok: true, id: 'TV-OK' });            // honeypot: silently drop bots
  const name = clip(d.name, 80), email = clip(d.email, 120);
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return ok(res, { ok: false, error: 'Name and a valid email are required' }, 400);
  const type = clip(d.fileType, 60).toLowerCase(); const ext = TYPES[type];
  if (!ext) return ok(res, { ok: false, error: 'Please upload a PDF or image file' }, 400);
  const buf = Buffer.from(String(d.file || ''), 'base64');
  if (!buf.length || buf.length > 4.2e6) return ok(res, { ok: false, error: 'File missing or larger than 4 MB' }, 400);
  const now = new Date();
  const id = 'TV-' + now.toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const base = `orders/${now.toISOString().slice(0, 10)}_${id}`;
  try {
    const file = await put(`${base}/plan.${ext}`, buf, { access: 'private', contentType: type });
    const order = { id, createdAt: now.toISOString(), name, email, phone: clip(d.phone, 30), country: clip(d.country, 60),
      package: PKGS.includes(d.package) ? d.package : 'Not sure, advise me', notes: clip(d.notes, 2000),
      fileName: clip(d.fileName, 120), filePath: file.pathname, status: 'new',
      ua: clip(req.headers['user-agent'], 160), ref: clip(req.headers['referer'], 200) };
    await put(`${base}/order.json`, JSON.stringify(order, null, 2), { access: 'private', contentType: 'application/json' });
    return ok(res, { ok: true, id });
  } catch (e) {
    console.error('order save failed', e);
    return ok(res, { ok: false, error: 'Storage error, please email your plan instead' }, 500);
  }
}
