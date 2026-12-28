/**
 * Repair known CMS copy defects that leaked onto public pages.
 * Applied on read and written back so admin + crawlers see the same text.
 */
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool, { isDbUnavailableError } from '@/lib/db';
import { parseJsonField } from '@/lib/types';

/** Exact strings that were stored after a botched in-place edit. */
export const CMS_TEXT_REPAIRS: ReadonlyArray<readonly [from: string, to: string]> = [
  ['IndustEV Charging Infrastructurery name', 'EV Charging Infrastructure'],
];

export function repairCmsText(value: string): string {
  let next = value;
  for (const [from, to] of CMS_TEXT_REPAIRS) {
    if (next.includes(from)) next = next.split(from).join(to);
  }
  return next;
}

export function repairCmsJson<T>(value: T): { value: T; changed: boolean } {
  const walked = walk(value);
  return { value: walked.value as T, changed: walked.changed };
}

function walk(value: unknown): { value: unknown; changed: boolean } {
  if (typeof value === 'string') {
    const next = repairCmsText(value);
    return { value: next, changed: next !== value };
  }
  if (Array.isArray(value)) {
    let changed = false;
    const next = value.map((item) => {
      const repaired = walk(item);
      if (repaired.changed) changed = true;
      return repaired.value;
    });
    return { value: changed ? next : value, changed };
  }
  if (value && typeof value === 'object') {
    let changed = false;
    const next: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      const repaired = walk(item);
      if (repaired.changed) changed = true;
      next[key] = repaired.value;
    }
    return { value: changed ? next : value, changed };
  }
  return { value, changed: false };
}

let persistOnce: Promise<number> | null = null;

/** Rewrite stored page_sections JSON that still contains a known corrupt string. */
export function persistCmsContentRepairs(): Promise<number> {
  if (!persistOnce) {
    persistOnce = persistCmsContentRepairsNow().catch((err) => {
      persistOnce = null;
      if (isDbUnavailableError(err)) return 0;
      console.error('[cms] content repair failed', err);
      return 0;
    });
  }
  return persistOnce;
}

async function persistCmsContentRepairsNow(): Promise<number> {
  const needles = CMS_TEXT_REPAIRS.map(([from]) => from);
  if (!needles.length) return 0;
  const clauses: string[] = [];
  const params: string[] = [];
  for (const needle of needles) {
    clauses.push('CAST(content_json AS CHAR) LIKE ?', 'CAST(style_json AS CHAR) LIKE ?');
    params.push(`%${needle}%`, `%${needle}%`);
  }
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, content_json, style_json FROM page_sections WHERE ${clauses.join(' OR ')}`,
    params
  );
  return persistRows(rows);
}

async function persistRows(rows: RowDataPacket[]): Promise<number> {
  let updated = 0;
  for (const row of rows) {
    const content = parseJsonField<Record<string, unknown>>(row.content_json, {});
    const style = parseJsonField<Record<string, unknown>>(row.style_json, {});
    const nextContent = repairCmsJson(content);
    const nextStyle = repairCmsJson(style);
    if (!nextContent.changed && !nextStyle.changed) continue;
    const fields: string[] = [];
    const values: unknown[] = [];
    if (nextContent.changed) {
      fields.push('content_json = ?');
      values.push(JSON.stringify(nextContent.value));
    }
    if (nextStyle.changed) {
      fields.push('style_json = ?');
      values.push(JSON.stringify(nextStyle.value));
    }
    values.push(row.id);
    const [result] = await pool.query<ResultSetHeader>(`UPDATE page_sections SET ${fields.join(', ')} WHERE id = ?`, values);
    updated += result.affectedRows;
  }
  if (updated) console.info(`[cms] repaired visible copy in ${updated} page section${updated === 1 ? '' : 's'}`);
  return updated;
}
