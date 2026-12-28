/** Shared types for admin sitewide search (safe to import from client components). */

export type SitewideSearchScope = 'all' | 'database' | 'files';

export type DatabaseHit = {
  source: 'database';
  table: string;
  column: string;
  rowKey: string;
  snippet: string;
  redacted: boolean;
  href: string | null;
};

export type FileHit = {
  source: 'file';
  kind: 'file' | 'folder';
  match: 'name' | 'content';
  relativePath: string;
  absolutePath: string;
  folderPath: string;
  name: string;
  extension: string;
  sizeBytes: number | null;
  sizeLabel: string;
  modifiedAt: string | null;
  line: number | null;
  snippet: string | null;
  publicUrl: string | null;
  childFiles: number | null;
  childFolders: number | null;
};

export type SitewideSearchResult = {
  query: string;
  scope: SitewideSearchScope;
  deploymentRoot: string;
  scannedAt: string;
  elapsedMs: number;
  truncated: boolean;
  database: {
    available: boolean;
    error: string | null;
    tablesScanned: number;
    columnsScanned: number;
    hitCount: number;
    hits: DatabaseHit[];
  };
  files: {
    available: boolean;
    error: string | null;
    filesScanned: number;
    foldersScanned: number;
    skippedDirs: string[];
    hitCount: number;
    hits: FileHit[];
  };
};
