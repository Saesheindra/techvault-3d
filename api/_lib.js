export const ok = (res, body, code = 200) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };
export const authed = (req) => { const k = new URL(req.url, 'http://x').searchParams.get('key') || req.headers['x-admin-key']; return !!process.env.ADMIN_KEY && k === process.env.ADMIN_KEY; };
export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 6e6) throw new Error('too large'); chunks.push(c); }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}
