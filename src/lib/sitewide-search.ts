/**
 * Admin sitewide locator: find a keyword in MySQL and on disk under this deployment.
 *
 * Full-admin diagnostic tool. Content snippets from secret-looking columns and
 * private upload bodies are withheld; filenames and paths are still reported.
 */
import { readdir, readFile, stat } from 'fs/promises';
import path from 'path';
import type { RowDataPacket } from 'mysql2';
import pool, { isDbUnavailableError } from '@/lib/db';
import type {
  DatabaseHit,
  FileHit,
  SitewideSearchResult,
  SitewideSearchScope,
} from '@/lib/sitewide-search-types';

export type { DatabaseHit, FileHit, SitewideSearchResult, SitewideSearchScope };

export const SITEWIDE_SEARCH_MIN_LEN = 2;
export const SITEWIDE_SEARCH_MAX_LEN = 80;

const DB_MAX_HITS = 200;
const DB_HITS_PER_TABLE = 12;
const DB_ROWS_PER_TABLE = 25;
const FILE_MAX_HITS = 150;
const FOLDER_MAX_HITS = 40;
const MAX_FILE_BYTES = 1_500_000;
const MAX_FILES_SCANNED = 12_000;
const TIME_BUDGET_MS = 20_000;
const SNIPPET_RADIUS = 70;

const SKIP_DIR_NAMES = new Set([
  'node_modules',
  '.next',
  '.git',
  '.github',
  '.cursor',
  '.idea',
  'dist',
  'coverage',
  '__tests__',
  '.turbo',
]);

const PREFERRED_TOP_DIRS = ['public', 'src', 'scripts', 'storage', 'packages'];

const TABLE_PRIORITY = [
  'pages',
  'page_sections',
  'catalog_items',
  'catalog_media',
  'catalog_categories',
  'catalog_page_settings',
  'nav_items',
  'resource_posts',
  'press_posts',
  'site_testimonials',
  'theme_settings',
  'media_assets',
  'form_definitions',
  'form_fields',
  'redirects',
  'enquiries',
  'career_jobs',
  'career_candidates',
];

const TEXT_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.css',
  '.scss',
  '.html',
  '.htm',
  '.md',
  '.txt',
  '.csv',
  '.xml',
  '.svg',
  '.yml',
  '.yaml',
  '.sql',
  '.sh',
  '.env',
  '.example',
  '.map',
  '.log',
  '.ini',
  '.conf',
  '.toml',
]);

const SKIP_DATA_TYPES = new Set(['blob', 'tinyblob', 'mediumblob', 'longblob', 'binary', 'varbinary', 'geometry', 'bit']);

const SECRET_COLUMN_RE = /pass(word)?|secret|token|hash|smtp|credential|private[_-]?key|api[_-]?key/i;

const TABLE_HREFS: Record<string, string> = {
  pages: '/admin/pages',
  page_sections: '/admin/pages',
  page_seed_state: '/admin/pages',
  catalog_items: '/admin/inventory',
  catalog_media: '/admin/inventory',
  catalog_categories: '/admin/catalog-settings',
  catalog_page_settings: '/admin/catalog-settings',
  catalog_transfer_jobs: '/admin/inventory',
  resource_posts: '/admin/resources',
  press_posts: '/admin/press',
  site_testimonials: '/admin/testimonials',
  enquiries: '/admin/enquiries',
  enquiry_exports: '/admin/enquiries',
  career_jobs: '/admin/hiring',
  career_candidates: '/admin/hiring',
  career_events: '/admin/hiring',
  media_assets: '/admin/media',
  nav_items: '/admin/header-footer',
  theme_settings: '/admin/theme',
  css_overrides: '/admin/theme',
  redirects: '/admin/seo',
  seo_url_queue: '/admin/seo',
  newsletter_subscribers: '/admin/newsletter',
  form_definitions: '/admin/forms',
  form_fields: '/admin/forms',
  partner_users: '/admin/partners',
  partner_documents: '/admin/partners',
  ztools_tools: '/admin/ztools',
  ztools_users: '/admin/ztools',
  ztools_push_tokens: '/admin/ztools',
  admin_users: '/admin/users',
  admin_roles: '/admin/roles',
  mail_settings: '/admin/email',
  mail_log: '/admin/email',
};

export function deploymentRoot(): string {
  return path.resolve(process.env.ZIGMA_APP_DIR || process.cwd());
}

export function parseSearchQuery(raw: string | null): { query: string } | { error: string } {
  const query = String(raw || '').trim();
  if (query.length < SITEWIDE_SEARCH_MIN_LEN) {
    return { error: `Enter at least ${SITEWIDE_SEARCH_MIN_LEN} characters.` };
  }
  if (query.length > SITEWIDE_SEARCH_MAX_LEN) {
    return { error: `Keep the search under ${SITEWIDE_SEARCH_MAX_LEN} characters.` };
  }
  if (/[\u0000-\u001f]/.test(query)) {
    return { error: 'Search cannot include control characters.' };
  }
  return { query };
}

export function parseSearchScope(raw: string | null): SitewideSearchScope {
  if (raw === 'database' || raw === 'files') return raw;
  return 'all';
}

function quoteIdent(name: string): string {
  return `\`${name.replace(/`/g, '``')}\``;
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

function formatBytes(bytes: number | null): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10_240 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10_485_760 ? 1 : 0)} MB`;
}

function toPosix(rel: string): string {
  return rel.split(path.sep).join('/');
}

function includesInsensitive(haystack: string, needle: string): boolean {
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

function snippetAround(text: string, query: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (!flat) return '';
  const idx = flat.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) return flat.slice(0, SNIPPET_RADIUS * 2);
  const start = Math.max(0, idx - SNIPPET_RADIUS);
  const end = Math.min(flat.length, idx + query.length + SNIPPET_RADIUS);
  return `${start > 0 ? '…' : ''}${flat.slice(start, end)}${end < flat.length ? '…' : ''}`;
}

function valueToText(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') return String(value);
  if (value instanceof Date) return value.toISOString();
  if (Buffer.isBuffer(value)) return '';
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function hrefForTable(table: string, row: Record<string, unknown>, pkCols: string[]): string | null {
  const base = TABLE_HREFS[table] || null;
  if (table === 'pages' && row.id != null) return `/admin/pages/${row.id}`;
  if (table === 'page_sections' && row.page_id != null) return `/admin/pages/${row.page_id}`;
  if (!base) return null;
  if (pkCols.length === 1 && row[pkCols[0]] != null && (table === 'enquiries' || table === 'career_candidates')) {
    const id = row[pkCols[0]];
    if (table === 'enquiries') return `/admin/enquiries?id=${id}`;
  }
  return base;
}

type ColumnMeta = { table: string; column: string; dataType: string };
type TableMeta = { table: string; pk: string[]; columns: ColumnMeta[] };

async function loadSchema(): Promise<TableMeta[]> {
  const [colRows] = await pool.query<RowDataPacket[]>(
    `SELECT TABLE_NAME AS table_name, COLUMN_NAME AS column_name, DATA_TYPE AS data_type
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
     ORDER BY TABLE_NAME, ORDINAL_POSITION`
  );
  const [pkRows] = await pool.query<RowDataPacket[]>(
    `SELECT TABLE_NAME AS table_name, COLUMN_NAME AS column_name, ORDINAL_POSITION AS ordinal_position
     FROM information_schema.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = DATABASE() AND CONSTRAINT_NAME = 'PRIMARY'
     ORDER BY TABLE_NAME, ORDINAL_POSITION`
  );

  const pkByTable = new Map<string, string[]>();
  for (const row of pkRows) {
    const table = String(row.table_name);
    const list = pkByTable.get(table) || [];
    list.push(String(row.column_name));
    pkByTable.set(table, list);
  }

  const byTable = new Map<string, ColumnMeta[]>();
  for (const row of colRows) {
    const table = String(row.table_name);
    const column = String(row.column_name);
    const dataType = String(row.data_type || '').toLowerCase();
    if (SKIP_DATA_TYPES.has(dataType)) continue;
    const list = byTable.get(table) || [];
    list.push({ table, column, dataType });
    byTable.set(table, list);
  }

  const tables = [...byTable.entries()].map(([table, columns]) => ({
    table,
    pk: pkByTable.get(table) || (columns[0] ? [columns[0].column] : []),
    columns,
  }));
  tables.sort((a, b) => {
    const ai = TABLE_PRIORITY.indexOf(a.table);
    const bi = TABLE_PRIORITY.indexOf(b.table);
    const ap = ai === -1 ? TABLE_PRIORITY.length : ai;
    const bp = bi === -1 ? TABLE_PRIORITY.length : bi;
    if (ap !== bp) return ap - bp;
    return a.table.localeCompare(b.table);
  });
  return tables;
}

async function searchDatabase(query: string, deadline: number): Promise<SitewideSearchResult['database']> {
  const hits: DatabaseHit[] = [];
  let tablesScanned = 0;
  let columnsScanned = 0;
  let truncated = false;

  try {
    const tables = await loadSchema();
    const like = `%${escapeLike(query)}%`;

    for (const table of tables) {
      if (Date.now() > deadline || hits.length >= DB_MAX_HITS) {
        truncated = true;
        break;
      }
      if (!table.columns.length || !table.pk.length) continue;
      tablesScanned += 1;
      columnsScanned += table.columns.length;

      const selectCols = [...new Set([...table.pk, ...table.columns.map((c) => c.column), 'id', 'page_id'])].filter(
        (col) => table.pk.includes(col) || table.columns.some((c) => c.column === col)
      );
      const where = table.columns
        .map((c) => `CAST(${quoteIdent(c.column)} AS CHAR(16777215)) LIKE ? ESCAPE '\\\\'`)
        .join(' OR ');
      const sql = `SELECT ${selectCols.map(quoteIdent).join(', ')}
        FROM ${quoteIdent(table.table)}
        WHERE ${where}
        LIMIT ${DB_ROWS_PER_TABLE}`;

      let rows: RowDataPacket[] = [];
      try {
        const [result] = await pool.query<RowDataPacket[]>(
          sql,
          table.columns.map(() => like)
        );
        rows = result;
      } catch (err) {
        console.error(`[sitewide-search] table ${table.table}`, err);
        continue;
      }

      let tableHits = 0;
      for (const row of rows) {
        const record = row as Record<string, unknown>;
        const rowKey = table.pk.map((col) => `${col}=${valueToText(record[col])}`).join(', ');
        for (const col of table.columns) {
          if (hits.length >= DB_MAX_HITS || tableHits >= DB_HITS_PER_TABLE) {
            truncated = hits.length >= DB_MAX_HITS;
            break;
          }
          const text = valueToText(record[col.column]);
          if (!text || !includesInsensitive(text, query)) continue;
          const redacted = SECRET_COLUMN_RE.test(col.column);
          hits.push({
            source: 'database',
            table: table.table,
            column: col.column,
            rowKey,
            snippet: redacted ? 'Match in a protected field (value hidden).' : snippetAround(text, query),
            redacted,
            href: hrefForTable(table.table, record, table.pk),
          });
          tableHits += 1;
        }
        if (hits.length >= DB_MAX_HITS || tableHits >= DB_HITS_PER_TABLE) break;
      }
    }

    return {
      available: true,
      error: truncated ? 'Database search stopped after the result or time limit.' : null,
      tablesScanned,
      columnsScanned,
      hitCount: hits.length,
      hits,
    };
  } catch (err) {
    if (isDbUnavailableError(err)) {
      return {
        available: false,
        error: 'Database is unreachable.',
        tablesScanned,
        columnsScanned,
        hitCount: 0,
        hits: [],
      };
    }
    const detail = err instanceof Error ? err.message : String(err);
    return {
      available: false,
      error: detail,
      tablesScanned,
      columnsScanned,
      hitCount: hits.length,
      hits,
    };
  }
}

function isSecretFile(name: string): boolean {
  const lower = name.toLowerCase();
  if (lower === '.env' || lower.startsWith('.env.')) return true;
  if (/\.(pem|key|p12|pfx|crt)$/i.test(lower)) return true;
  if (/^(id_rsa|id_ed25519|credentials|secrets?)/i.test(lower)) return true;
  return false;
}

function isPrivateUpload(relativePath: string): boolean {
  const posix = toPosix(relativePath);
  return (
    posix.startsWith('public/assets/uploads/') ||
    posix.startsWith('public/uploads/') ||
    posix.startsWith('storage/resumes/')
  );
}

function publicUrlFor(relativePath: string): string | null {
  const posix = toPosix(relativePath);
  if (!posix.startsWith('public/')) return null;
  const url = `/${posix.slice('public/'.length)}`;
  if (url.startsWith('/assets/uploads')) return null;
  return url;
}

function looksBinary(buf: Buffer): boolean {
  const n = Math.min(buf.length, 512);
  for (let i = 0; i < n; i += 1) {
    if (buf[i] === 0) return true;
  }
  return false;
}

type WalkState = {
  root: string;
  query: string;
  deadline: number;
  hits: FileHit[];
  filesScanned: number;
  foldersScanned: number;
  truncated: boolean;
};

async function folderStats(absDir: string): Promise<{ files: number; folders: number; bytes: number }> {
  let files = 0;
  let folders = 0;
  let bytes = 0;
  let entries;
  try {
    entries = await readdir(absDir, { withFileTypes: true });
  } catch {
    return { files, folders, bytes };
  }
  for (const ent of entries) {
    if (ent.isSymbolicLink()) continue;
    const full = path.join(absDir, ent.name);
    if (ent.isDirectory()) {
      folders += 1;
      continue;
    }
    if (!ent.isFile()) continue;
    files += 1;
    try {
      bytes += (await stat(full)).size;
    } catch {
      /* ignore unreadable */
    }
  }
  return { files, folders, bytes };
}

function pushHit(state: WalkState, hit: FileHit) {
  const folderHits = state.hits.filter((h) => h.kind === 'folder').length;
  const fileHits = state.hits.length - folderHits;
  if (hit.kind === 'folder' && folderHits >= FOLDER_MAX_HITS) {
    state.truncated = true;
    return;
  }
  if (hit.kind === 'file' && fileHits >= FILE_MAX_HITS) {
    state.truncated = true;
    return;
  }
  state.hits.push(hit);
}

async function inspectFile(state: WalkState, absFile: string, name: string): Promise<void> {
  const relativePath = toPosix(path.relative(state.root, absFile));
  let info;
  try {
    info = await stat(absFile);
  } catch {
    return;
  }
  if (!info.isFile()) return;
  state.filesScanned += 1;

  const extension = path.extname(name).toLowerCase();
  const nameMatch = includesInsensitive(name, state.query) || includesInsensitive(relativePath, state.query);
  const base: Omit<FileHit, 'match' | 'line' | 'snippet'> = {
    source: 'file',
    kind: 'file',
    relativePath,
    absolutePath: absFile,
    folderPath: toPosix(path.dirname(relativePath)) || '.',
    name,
    extension: extension || '(none)',
    sizeBytes: info.size,
    sizeLabel: formatBytes(info.size),
    modifiedAt: info.mtime.toISOString(),
    publicUrl: publicUrlFor(relativePath),
    childFiles: null,
    childFolders: null,
  };

  if (nameMatch) {
    pushHit(state, { ...base, match: 'name', line: null, snippet: relativePath });
  }

  if (isSecretFile(name) || isPrivateUpload(relativePath)) return;
  if (info.size > MAX_FILE_BYTES) return;
  if (extension && !TEXT_EXTENSIONS.has(extension) && extension !== '') {
    // Still try unknown small files that look like text, except known binaries.
    if (/\.(png|jpe?g|gif|webp|ico|mp4|webm|mov|woff2?|ttf|eot|zip|gz|tgz|7z|pdf|exe|dll|so|wasm)$/i.test(name)) {
      return;
    }
  }

  let buf: Buffer;
  try {
    buf = await readFile(absFile);
  } catch {
    return;
  }
  if (looksBinary(buf)) return;
  const text = buf.toString('utf8');
  if (!includesInsensitive(text, state.query)) return;

  const lines = text.split(/\r?\n/);
  let lineNo = 1;
  let snippet = snippetAround(text, state.query);
  for (let i = 0; i < lines.length; i += 1) {
    if (includesInsensitive(lines[i], state.query)) {
      lineNo = i + 1;
      snippet = snippetAround(lines[i], state.query);
      break;
    }
  }
  pushHit(state, { ...base, match: 'content', line: lineNo, snippet });
}

async function walk(state: WalkState, absDir: string): Promise<void> {
  if (Date.now() > state.deadline || state.filesScanned >= MAX_FILES_SCANNED) {
    state.truncated = true;
    return;
  }
  let entries;
  try {
    entries = await readdir(absDir, { withFileTypes: true });
  } catch {
    return;
  }

  const relativeDir = toPosix(path.relative(state.root, absDir)) || '.';
  state.foldersScanned += 1;

  if (relativeDir !== '.') {
    const dirName = path.basename(absDir);
    if (includesInsensitive(dirName, state.query) || includesInsensitive(relativeDir, state.query)) {
      const stats = await folderStats(absDir);
      let info;
      try {
        info = await stat(absDir);
      } catch {
        info = null;
      }
      pushHit(state, {
        source: 'file',
        kind: 'folder',
        match: 'name',
        relativePath: relativeDir,
        absolutePath: absDir,
        folderPath: toPosix(path.dirname(relativeDir)) || '.',
        name: dirName,
        extension: '',
        sizeBytes: stats.bytes,
        sizeLabel: formatBytes(stats.bytes),
        modifiedAt: info ? info.mtime.toISOString() : null,
        line: null,
        snippet: `${stats.files} file${stats.files === 1 ? '' : 's'}, ${stats.folders} subfolder${stats.folders === 1 ? '' : 's'} here`,
        publicUrl: publicUrlFor(relativeDir),
        childFiles: stats.files,
        childFolders: stats.folders,
      });
    }
  }

  const ordered = [...entries].sort((a, b) => {
    if (relativeDir !== '.') return a.name.localeCompare(b.name);
    const rank = (name: string, dir: boolean) => {
      if (!dir) return PREFERRED_TOP_DIRS.length + 1;
      const idx = PREFERRED_TOP_DIRS.indexOf(name);
      return idx === -1 ? PREFERRED_TOP_DIRS.length : idx;
    };
    return rank(a.name, a.isDirectory()) - rank(b.name, b.isDirectory()) || a.name.localeCompare(b.name);
  });

  for (const ent of ordered) {
    if (Date.now() > state.deadline || state.filesScanned >= MAX_FILES_SCANNED) {
      state.truncated = true;
      return;
    }
    if (ent.isSymbolicLink()) continue;
    const full = path.join(absDir, ent.name);
    if (ent.isDirectory()) {
      if (SKIP_DIR_NAMES.has(ent.name)) continue;
      await walk(state, full);
      continue;
    }
    if (!ent.isFile()) continue;
    await inspectFile(state, full, ent.name);
  }
}

async function searchFiles(query: string, deadline: number): Promise<SitewideSearchResult['files']> {
  const root = deploymentRoot();
  const state: WalkState = {
    root,
    query,
    deadline,
    hits: [],
    filesScanned: 0,
    foldersScanned: 0,
    truncated: false,
  };

  try {
    await walk(state, root);
    return {
      available: true,
      error: state.truncated ? 'File search stopped after the result, file, or time limit.' : null,
      filesScanned: state.filesScanned,
      foldersScanned: state.foldersScanned,
      skippedDirs: [...SKIP_DIR_NAMES],
      hitCount: state.hits.length,
      hits: state.hits,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      available: false,
      error: detail,
      filesScanned: state.filesScanned,
      foldersScanned: state.foldersScanned,
      skippedDirs: [...SKIP_DIR_NAMES],
      hitCount: state.hits.length,
      hits: state.hits,
    };
  }
}

export async function runSitewideSearch(query: string, scope: SitewideSearchScope): Promise<SitewideSearchResult> {
  const started = Date.now();
  const deadline = started + TIME_BUDGET_MS;
  const emptyDb: SitewideSearchResult['database'] = {
    available: false,
    error: null,
    tablesScanned: 0,
    columnsScanned: 0,
    hitCount: 0,
    hits: [],
  };
  const emptyFiles: SitewideSearchResult['files'] = {
    available: false,
    error: null,
    filesScanned: 0,
    foldersScanned: 0,
    skippedDirs: [...SKIP_DIR_NAMES],
    hitCount: 0,
    hits: [],
  };

  const [database, files] = await Promise.all([
    scope === 'files' ? Promise.resolve(emptyDb) : searchDatabase(query, deadline),
    scope === 'database' ? Promise.resolve(emptyFiles) : searchFiles(query, deadline),
  ]);

  if (scope === 'files') {
    database.available = false;
    database.error = null;
  }
  if (scope === 'database') {
    files.available = false;
    files.error = null;
  }

  return {
    query,
    scope,
    deploymentRoot: deploymentRoot(),
    scannedAt: new Date().toISOString(),
    elapsedMs: Date.now() - started,
    truncated: Boolean(
      (database.error && database.error.includes('limit')) || (files.error && files.error.includes('limit'))
    ),
    database,
    files,
  };
}
