/**
 * Ensure /certifications has a crawlable credential register even when the
 * saved CMS page still has the older three-section layout.
 */
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool, { isDbUnavailableError } from '@/lib/db';
import {
  CERTS_REGISTER_KEY,
  CERTS_SLUG,
  defaultCertsRegisterContent,
  pageHasCertsRegister,
} from '@/lib/certifications-sections';

let persistOnce: Promise<void> | null = null;

export function persistCertificationsRegisterSection(): Promise<void> {
  if (!persistOnce) {
    persistOnce = persistNow().catch((err) => {
      persistOnce = null;
      if (isDbUnavailableError(err)) return;
      console.error('[cms] certifications register persist failed', err);
    });
  }
  return persistOnce;
}

async function persistNow(): Promise<void> {
  const [pages] = await pool.query<RowDataPacket[]>('SELECT id FROM pages WHERE slug = ? LIMIT 1', [CERTS_SLUG]);
  const pageId = Number(pages[0]?.id);
  if (!pageId) return;

  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, type, section_key, sort_order FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC, id ASC',
    [pageId]
  );
  const sections = rows.map((s) => ({ type: String(s.type || ''), section_key: s.section_key == null ? null : String(s.section_key) }));
  if (!rows.length || pageHasCertsRegister(sections)) return;

  const galleryAt = rows.findIndex(
    (s) => s.type === 'certs_gallery' || s.type === 'logo_marquee' || s.section_key === 'oem-marquee'
  );
  const ctaAt = rows.findIndex((s) => s.type === 'certs_cta' || s.type === 'cert_cta' || s.section_key === 'cert-cta');
  const insertAt = galleryAt >= 0 ? galleryAt + 1 : ctaAt >= 0 ? ctaAt : rows.length;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [again] = await conn.query<RowDataPacket[]>(
      'SELECT id, type, section_key FROM page_sections WHERE page_id = ? FOR UPDATE',
      [pageId]
    );
    if (pageHasCertsRegister(again.map((s) => ({ type: String(s.type || ''), section_key: s.section_key == null ? null : String(s.section_key) })))) {
      await conn.commit();
      return;
    }
    for (let i = rows.length - 1; i >= insertAt; i--) {
      await conn.query('UPDATE page_sections SET sort_order = ? WHERE id = ?', [i + 1, rows[i].id]);
    }
    await conn.query<ResultSetHeader>(
      `INSERT INTO page_sections (page_id, type, section_key, title, sort_order, enabled, content_json, style_json)
       VALUES (?, 'certs_register', ?, 'Credential register', ?, 1, ?, '{}')`,
      [pageId, CERTS_REGISTER_KEY, insertAt, JSON.stringify(defaultCertsRegisterContent())]
    );
    await conn.commit();
    console.info('[cms] added certifications credential register section');
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
