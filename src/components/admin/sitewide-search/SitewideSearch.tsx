'use client';

import { FormEvent, useMemo, useState } from 'react';
import Link from 'next/link';
import type { DatabaseHit, FileHit, SitewideSearchResult, SitewideSearchScope } from '@/lib/sitewide-search-types';

function Highlight({ text, query }: { text: string; query: string }) {
  if (!text) return null;
  const lower = text.toLowerCase();
  const needle = query.toLowerCase();
  const parts: Array<{ t: string; hit: boolean }> = [];
  let from = 0;
  while (from < text.length) {
    const idx = lower.indexOf(needle, from);
    if (idx < 0) {
      parts.push({ t: text.slice(from), hit: false });
      break;
    }
    if (idx > from) parts.push({ t: text.slice(from, idx), hit: false });
    parts.push({ t: text.slice(idx, idx + query.length), hit: true });
    from = idx + query.length;
  }
  return (
    <>
      {parts.map((part, i) =>
        part.hit ? (
          <mark key={i} className="admin-sws-mark">
            {part.t}
          </mark>
        ) : (
          <span key={i}>{part.t}</span>
        )
      )}
    </>
  );
}

function formatWhen(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    /* clipboard may be blocked */
  }
}

export default function SitewideSearch() {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SitewideSearchScope>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SitewideSearchResult | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const dbHits = result?.database.hits || [];
  const fileHits = useMemo(() => result?.files.hits || [], [result]);
  const folderHits = useMemo(() => fileHits.filter((h) => h.kind === 'folder'), [fileHits]);
  const plainFileHits = useMemo(() => fileHits.filter((h) => h.kind === 'file'), [fileHits]);

  async function run(e?: FormEvent) {
    e?.preventDefault();
    const q = query.trim();
    if (q.length < 2) {
      setError('Enter at least 2 characters.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const params = new URLSearchParams({ q, scope });
      const res = await fetch(`/api/admin/search?${params.toString()}`, { credentials: 'same-origin' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      setResult(data as SitewideSearchResult);
      setOpenKey(null);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-page-stack">
      <section className="admin-card">
        <h2 className="admin-sws-title">Sitewide search</h2>
        <p className="admin-sws-lead">
          Find a keyword in this deployment&apos;s MySQL database and in files and folders on disk. Results show the
          table or path, plus file details such as size, type, and last modified time.
        </p>
        <form className="admin-sws-form" onSubmit={run}>
          <label className="admin-sws-field">
            <span>Keyword</span>
            <input
              className="admin-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. solar inverter, /assets/images, contact@"
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <div className="admin-sws-scopes" role="group" aria-label="Search scope">
            {(
              [
                ['all', 'Database and files'],
                ['database', 'Database only'],
                ['files', 'Files only'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`admin-sws-scope${scope === id ? ' is-active' : ''}`}
                onClick={() => setScope(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <button type="submit" className="admin-btn" disabled={busy}>
            {busy ? 'Searching…' : 'Search'}
          </button>
        </form>
        {error ? <div className="admin-error">{error}</div> : null}
      </section>

      {result ? (
        <>
          <section className="admin-card admin-sws-summary">
            <div>
              <strong>{result.database.hitCount + result.files.hitCount}</strong>
              <span>matches for “{result.query}”</span>
            </div>
            <div>
              <strong>{result.database.hitCount}</strong>
              <span>database</span>
            </div>
            <div>
              <strong>{result.files.hitCount}</strong>
              <span>files and folders</span>
            </div>
            <div>
              <strong>{(result.elapsedMs / 1000).toFixed(1)}s</strong>
              <span>scan time</span>
            </div>
            <p className="admin-sws-root">
              Deployment root: <code>{result.deploymentRoot}</code>
              {result.truncated ? ' · Search stopped at a safety limit; narrow the keyword if you need more.' : ''}
            </p>
            {result.scope !== 'files' && result.database.error ? (
              <p className="admin-sws-note">{result.database.error}</p>
            ) : null}
            {result.scope !== 'database' && result.files.error ? (
              <p className="admin-sws-note">{result.files.error}</p>
            ) : null}
            {result.scope !== 'files' ? (
              <p className="admin-sws-note">
                Scanned {result.database.tablesScanned} tables and {result.database.columnsScanned} columns.
              </p>
            ) : null}
            {result.scope !== 'database' ? (
              <p className="admin-sws-note">
                Scanned {result.files.filesScanned} files and {result.files.foldersScanned} folders. Skipped{' '}
                {result.files.skippedDirs.join(', ')}.
              </p>
            ) : null}
          </section>

          {result.scope !== 'files' ? (
            <section className="admin-card">
              <h3 className="admin-sws-section">Database</h3>
              {dbHits.length === 0 ? (
                <p className="admin-sws-empty">No database rows contain this keyword.</p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table admin-sws-table">
                    <thead>
                      <tr>
                        <th>Table</th>
                        <th>Column</th>
                        <th>Row</th>
                        <th>Match</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {dbHits.map((hit, i) => (
                        <DatabaseRow key={`${hit.table}-${hit.column}-${hit.rowKey}-${i}`} hit={hit} query={result.query} />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : null}

          {result.scope !== 'database' ? (
            <section className="admin-card">
              <h3 className="admin-sws-section">Folders</h3>
              {folderHits.length === 0 ? (
                <p className="admin-sws-empty">No folder names contain this keyword.</p>
              ) : (
                <ul className="admin-sws-list">
                  {folderHits.map((hit) => (
                    <FileRow
                      key={`folder-${hit.relativePath}`}
                      hit={hit}
                      query={result.query}
                      open={openKey === `folder-${hit.relativePath}`}
                      onToggle={() =>
                        setOpenKey((cur) => (cur === `folder-${hit.relativePath}` ? null : `folder-${hit.relativePath}`))
                      }
                    />
                  ))}
                </ul>
              )}

              <h3 className="admin-sws-section">Files</h3>
              {plainFileHits.length === 0 ? (
                <p className="admin-sws-empty">No file names or text contents contain this keyword.</p>
              ) : (
                <ul className="admin-sws-list">
                  {plainFileHits.map((hit, i) => {
                    const key = `file-${hit.relativePath}-${hit.match}-${hit.line ?? 'n'}-${i}`;
                    return (
                      <FileRow
                        key={key}
                        hit={hit}
                        query={result.query}
                        open={openKey === key}
                        onToggle={() => setOpenKey((cur) => (cur === key ? null : key))}
                      />
                    );
                  })}
                </ul>
              )}
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function DatabaseRow({ hit, query }: { hit: DatabaseHit; query: string }) {
  return (
    <tr>
      <td>
        <code>{hit.table}</code>
      </td>
      <td>
        <code>{hit.column}</code>
      </td>
      <td>
        <code>{hit.rowKey}</code>
      </td>
      <td>
        <Highlight text={hit.snippet} query={query} />
      </td>
      <td>
        {hit.href ? (
          <Link href={hit.href} className="admin-btn admin-btn-secondary">
            Open
          </Link>
        ) : null}
      </td>
    </tr>
  );
}

function FileRow({
  hit,
  query,
  open,
  onToggle,
}: {
  hit: FileHit;
  query: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <li className={`admin-sws-item${open ? ' is-open' : ''}`}>
      <button type="button" className="admin-sws-item-head" onClick={onToggle} aria-expanded={open}>
        <span className={`admin-badge ${hit.kind === 'folder' ? 'draft' : hit.match === 'content' ? 'new' : 'published'}`}>
          {hit.kind === 'folder' ? 'Folder' : hit.match === 'content' ? 'File content' : 'File name'}
        </span>
        <strong>
          <Highlight text={hit.relativePath} query={query} />
        </strong>
        <span>{hit.sizeLabel}</span>
      </button>
      {open ? (
        <dl className="admin-sws-detail">
          <div>
            <dt>Relative path</dt>
            <dd>
              <code>{hit.relativePath}</code>
            </dd>
          </div>
          <div>
            <dt>Absolute path</dt>
            <dd>
              <code>{hit.absolutePath}</code>
            </dd>
          </div>
          <div>
            <dt>Folder</dt>
            <dd>
              <code>{hit.folderPath}</code>
            </dd>
          </div>
          <div>
            <dt>Name</dt>
            <dd>{hit.name}</dd>
          </div>
          {hit.kind === 'file' ? (
            <div>
              <dt>Type</dt>
              <dd>{hit.extension}</dd>
            </div>
          ) : (
            <>
              <div>
                <dt>Files in folder</dt>
                <dd>{hit.childFiles ?? '—'}</dd>
              </div>
              <div>
                <dt>Subfolders</dt>
                <dd>{hit.childFolders ?? '—'}</dd>
              </div>
            </>
          )}
          <div>
            <dt>{hit.kind === 'folder' ? 'Size of files here' : 'Size'}</dt>
            <dd>
              {hit.sizeLabel}
              {hit.sizeBytes != null ? ` (${hit.sizeBytes} bytes)` : ''}
            </dd>
          </div>
          <div>
            <dt>Modified</dt>
            <dd>{formatWhen(hit.modifiedAt)}</dd>
          </div>
          {hit.line != null ? (
            <div>
              <dt>Line</dt>
              <dd>{hit.line}</dd>
            </div>
          ) : null}
          {hit.publicUrl ? (
            <div>
              <dt>Public URL</dt>
              <dd>
                <a href={hit.publicUrl} target="_blank" rel="noreferrer">
                  {hit.publicUrl}
                </a>
              </dd>
            </div>
          ) : null}
          {hit.snippet ? (
            <div className="admin-sws-detail-wide">
              <dt>Snippet</dt>
              <dd>
                <Highlight text={hit.snippet} query={query} />
              </dd>
            </div>
          ) : null}
          <div className="admin-sws-detail-wide">
            <button type="button" className="admin-btn admin-btn-secondary" onClick={() => copyText(hit.absolutePath)}>
              Copy absolute path
            </button>
          </div>
        </dl>
      ) : null}
    </li>
  );
}
