import { Pool } from 'pg';
const g = globalThis;
export const pool = g.__pool || (g.__pool = new Pool({ connectionString: (process.env.DATABASE_URL||'').replace('sslmode=require','sslmode=verify-full'), max: 3 }));
export async function q(text, params = []) { return (await pool.query(text, params)).rows; }
export async function one(text, params = []) { return (await q(text, params))[0] || null; }
export async function getSettings() { const r = await q('SELECT setting_key,setting_value FROM settings'); return Object.fromEntries(r.map(x => [x.setting_key, x.setting_value])); }
