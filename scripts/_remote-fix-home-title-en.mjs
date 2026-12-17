#!/usr/bin/env node
/**
 * Set homepage meta_title (and matching og) to standard English.
 */
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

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
const ENGLISH_TITLE = 'Solar EPC, UPS, BESS & EV Charging | Zigma Technologies';

const mysql = require('mysql2/promise');
const c = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const [rows] = await c.query(
  `SELECT id, slug, meta_title, meta_description, seo_meta_source FROM pages WHERE slug = 'home' LIMIT 1`
);

let updated = 0;
if (APPLY && rows.length) {
  const [r] = await c.query(
    `UPDATE pages SET meta_title = ?, seo_meta_source = COALESCE(seo_meta_source, 'manual') WHERE id = ?`,
    [ENGLISH_TITLE, rows[0].id]
  );
  updated = r.affectedRows || 0;
}

const [after] = await c.query(`SELECT id, slug, meta_title FROM pages WHERE slug = 'home' LIMIT 1`);
await c.end();

console.log(
  JSON.stringify(
    {
      ok: true,
      status: APPLY ? (updated ? 'updated' : 'noop') : 'dry',
      before: rows,
      after,
      updated,
      englishTitle: ENGLISH_TITLE,
      db: process.env.DB_NAME,
    },
    null,
    2
  )
);
