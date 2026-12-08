import { ok } from './_lib.js';
export default function handler(req, res) { ok(res, { ok: true, blob: !!process.env.BLOB_READ_WRITE_TOKEN || !!process.env.BLOB_STORE_ID, admin: !!process.env.ADMIN_KEY }); }
