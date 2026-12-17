#!/usr/bin/env node
/**
 * Disable homepage Meridian growth FAQ section (meridian-growth-faq) on Production DB.
 * Clears .next/cache so the homepage stops serving the section.
 */
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);

function loadEnv() {
  if (!existsSync('.env')) return;
  for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!m || process.env[m[1]]) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}
loadEnv();

const APPLY = process.argv.includes('--apply');
const MARKER = 'meridian-growth-faq';

const mysql = require('mysql2/promise');
const c = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const [before] = await c.query(
  `SELECT ps.id, ps.enabled, ps.title, p.slug
   FROM page_sections ps
   JOIN pages p ON p.id = ps.page_id
   WHERE ps.section_key = ?`,
  [MARKER]
);

let updated = 0;
if (APPLY && before.length) {
  const [r] = await c.query(`UPDATE page_sections SET enabled = 0 WHERE section_key = ?`, [MARKER]);
  updated = r.affectedRows || 0;
}

const [after] = await c.query(
  `SELECT ps.id, ps.enabled, ps.title, p.slug
   FROM page_sections ps
   JOIN pages p ON p.id = ps.page_id
   WHERE ps.section_key = ?`,
  [MARKER]
);
await c.end();

let cacheCleared = false;
if (APPLY) {
  const cache = join(process.cwd(), '.next', 'cache');
  try {
    if (existsSync(cache)) {
      rmSync(cache, { recursive: true, force: true });
      cacheCleared = true;
    }
  } catch {
    cacheCleared = false;
  }
}

console.log(
  JSON.stringify(
    {
      ok: true,
      status: APPLY ? (updated ? 'disabled' : before.length ? 'noop' : 'missing') : 'dry',
      message: APPLY
        ? updated
          ? `Disabled ${updated} meridian-growth-faq section(s)`
          : before.length
            ? 'Section already disabled or unchanged'
            : 'No meridian-growth-faq section found'
        : `Dry-run · found ${before.length} section(s)`,
      before,
      after,
      updated,
      cacheCleared,
      db: process.env.DB_NAME,
    },
    null,
    2
  )
);
