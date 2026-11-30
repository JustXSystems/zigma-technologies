'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  MEDIA_UPLOAD_ACCEPT,
  MEDIA_UPLOAD_MAX_BYTES,
  MEDIA_UPLOAD_RESTRICTIONS,
  MEDIA_UPLOAD_TYPE_INFO,
  formatMediaBytes,
  validateMediaUploadFile,
} from '@/lib/media-upload-rules';
import {
  MEDIA_COMPRESS_MAX_IMAGES,
  MEDIA_COMPRESS_MAX_VIDEOS,
  isCompressibleMedia,
  mediaCompressUiKind,
} from '@/lib/media-compress-shared';

type Asset = {
  id: number | null;
  path: string;
  mime: string | null;
  alt: string | null;
  original_name?: string | null;
  size_bytes?: number | null;
  tags_json?: string[] | null;
  created_at?: string | null;
  category?: string;
  source?: 'database' | 'filesystem' | 'legacy';
  /** True when the scanner found no CMS/DB or runtime-default references. */
  unused?: boolean;
};

type UsageSummary = {
  unusedCount: number;
  usedCount: number;
  scannedAt: string;
  dbRefCount: number;
  codeRefCount: number;
  available: boolean;
};

type ApiErrorBody = {
  error?: string;
  code?: string;
  detail?: string;
  receivedType?: string | null;
  receivedBytes?: number;
  maxBytes?: number;
  fileName?: string | null;
  allowedTypes?: string[];
};

function parseTags(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function formatApiError(data: ApiErrorBody, fallback: string, status?: number): string {
  const parts: string[] = [];
  if (data.error) parts.push(data.error);
  else parts.push(fallback);
  if (data.code && !parts[0].includes(data.code)) {
    parts.push(`Code: ${data.code}`);
  }
  if (typeof data.receivedBytes === 'number' && typeof data.maxBytes === 'number') {
    parts.push(
      `Received ${formatMediaBytes(data.receivedBytes)} / limit ${formatMediaBytes(data.maxBytes)}.`
    );
  }
  if (data.receivedType != null && data.code === 'UNSUPPORTED_TYPE') {
    parts.push(`Reported type: ${data.receivedType || '(none)'}.`);
  }
  if (status && status >= 500 && data.detail && data.detail !== data.error) {
    parts.push(data.detail);
  }
  if (status && !data.error) {
    parts.push(`HTTP ${status}`);
  }
  return parts.filter(Boolean).join(' ');
}

type CompressApiResult = ApiErrorBody & {
  message?: string;
  created?: number;
  skipped?: number;
  failed?: number;
  savedBytes?: number;
  results?: Array<{
    sourcePath: string;
    kind?: string;
    ok: boolean;
    skipped?: boolean;
    reason?: string;
    path?: string;
  }>;
};

type DownloadFormat = 'original' | 'webp' | 'png' | 'jpeg' | 'avif';

const DOWNLOAD_FORMAT_OPTIONS: Array<{ value: DownloadFormat; label: string; hint: string }> = [
  { value: 'original', label: 'Original', hint: 'Exact source' },
  { value: 'webp', label: 'WebP', hint: 'Modern web' },
  { value: 'avif', label: 'AVIF', hint: 'Next-gen' },
  { value: 'png', label: 'PNG', hint: 'Lossless' },
  { value: 'jpeg', label: 'JPEG', hint: 'Universal' },
];

const DOWNLOAD_WIDTH_PRESETS: Array<{ value: number | null; label: string; hint: string }> = [
  { value: null, label: 'Original', hint: 'Full res' },
  { value: 1920, label: '1920px', hint: 'HD / Hero' },
  { value: 1200, label: '1200px', hint: 'Web' },
  { value: 800, label: '800px', hint: 'Card' },
  { value: 480, label: '480px', hint: 'Thumb' },
];

function isRasterImageAsset(mime: string | null | undefined, assetPath: string): boolean {
  if (mime === 'image/svg+xml' || /\.svg$/i.test(assetPath)) return false;
  return (mime != null && mime.startsWith('image/')) || /\.(png|jpe?g|webp|gif|avif)$/i.test(assetPath);
}

function filenameFromContentDisposition(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]);
    } catch {
      // fall through
    }
  }
  const basicMatch = header.match(/filename="([^"]+)"/i);
  return basicMatch?.[1] || fallback;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function MediaPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [compressProgress, setCompressProgress] = useState('');
  const [stripAudio, setStripAudio] = useState(false);
  const [query, setQuery] = useState('');
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [editing, setEditing] = useState<Asset | null>(null);
  const [preview, setPreview] = useState<Asset | null>(null);
  const [editAlt, setEditAlt] = useState('');
  const [editTags, setEditTags] = useState('');
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [exportModal, setExportModal] = useState<{ items: Asset[]; mode: 'single' | 'batch' } | null>(null);
  const [exportFormat, setExportFormat] = useState<DownloadFormat>('original');
  const [exportWidth, setExportWidth] = useState<number | null>(null);
  const [exportQuality, setExportQuality] = useState(85);
  const [exportBundleName, setExportBundleName] = useState('');
  const [exporting, setExporting] = useState(false);

  async function load(q = query) {
    setLoading(true);
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const res = await fetch(`/api/admin/media${qs}`);
      let data: { error?: string; assets?: Asset[]; usage?: UsageSummary } = {};
      try {
        data = await res.json();
      } catch {
        throw new Error(res.ok ? 'Failed to load media' : `Failed to load media (HTTP ${res.status})`);
      }
      if (!res.ok) throw new Error(formatApiError(data, 'Failed to load media', res.status));
      setAssets(data.assets || []);
      setUsage(data.usage || null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch((e) => {
      setError(e instanceof Error ? e.message : 'Failed to load media');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredHint = useMemo(() => (query.trim() ? `Showing matches for “${query.trim()}”` : ''), [query]);

  const visibleAssets = useMemo(
    () => (unusedOnly ? assets.filter((a) => a.unused) : assets),
    [assets, unusedOnly]
  );

  const compressibleAssets = useMemo(
    () => visibleAssets.filter((a) => isCompressibleMedia(a.mime, a.path)),
    [visibleAssets]
  );

  const selectedAssets = useMemo(
    () => visibleAssets.filter((a) => selected[a.path]),
    [visibleAssets, selected]
  );

  const selectedCompressible = useMemo(
    () => selectedAssets.filter((a) => isCompressibleMedia(a.mime, a.path)),
    [selectedAssets]
  );

  const selectedImages = useMemo(
    () => selectedCompressible.filter((a) => mediaCompressUiKind(a.mime, a.path) === 'image'),
    [selectedCompressible]
  );
  const selectedVideos = useMemo(
    () => selectedCompressible.filter((a) => mediaCompressUiKind(a.mime, a.path) === 'video'),
    [selectedCompressible]
  );
  const selectedTotalBytes = useMemo(
    () => selectedAssets.reduce((sum, a) => sum + (a.size_bytes || 0), 0),
    [selectedAssets]
  );

  function toggleSelected(path: string, next?: boolean) {
    setSelected((prev) => {
      const on = next ?? !prev[path];
      if (!on) {
        const { [path]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [path]: true };
    });
  }

  function selectAllVisible() {
    const next: Record<string, boolean> = {};
    for (const asset of visibleAssets) next[asset.path] = true;
    setSelected(next);
  }

  function selectAllCompressible() {
    const next: Record<string, boolean> = {};
    for (const asset of compressibleAssets) next[asset.path] = true;
    setSelected(next);
  }

  function clearSelection() {
    setSelected({});
  }

  function openExportModal(items: Asset[], mode: 'single' | 'batch') {
    setExportFormat('original');
    setExportWidth(null);
    setExportQuality(85);
    setExportBundleName('');
    setExportModal({ items, mode });
  }

  async function downloadSingleAsset(
    asset: Asset,
    opts?: { format?: DownloadFormat; width?: number | null; quality?: number }
  ) {
    const key = asset.path;
    setError('');
    setDownloadingKey(key);
    try {
      const params = new URLSearchParams();
      if (asset.id) params.set('id', String(asset.id));
      else params.set('path', asset.path);
      if (opts?.format && opts.format !== 'original') params.set('format', opts.format);
      if (opts?.width) params.set('width', String(opts.width));
      if (opts?.quality && (opts.format !== 'original' || opts.width)) {
        params.set('quality', String(opts.quality));
      }

      const res = await fetch(`/api/admin/media/download?${params.toString()}`);
      if (!res.ok) {
        let data: ApiErrorBody = {};
        try {
          data = await res.json();
        } catch {
          // non-JSON error
        }
        throw new Error(formatApiError(data, 'Download failed', res.status));
      }

      const blob = await res.blob();
      const fallbackName = asset.original_name || asset.path.split('/').pop() || 'media-asset';
      const filename = filenameFromContentDisposition(res.headers.get('Content-Disposition'), fallbackName);
      triggerBlobDownload(blob, filename);
      setMessage(`Downloaded ${filename}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Download failed');
    } finally {
      setDownloadingKey(null);
    }
  }

  async function downloadBatchAssets(
    items: Asset[],
    opts?: { format?: DownloadFormat; width?: number | null; quality?: number; bundleName?: string }
  ) {
    if (!items.length) return;
    if (items.length === 1 && !opts?.bundleName) {
      await downloadSingleAsset(items[0], opts);
      return;
    }

    setError('');
    setDownloadingKey('__batch__');
    try {
      const res = await fetch('/api/admin/media/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((a) => ({
            id: a.id,
            path: a.path,
            original_name: a.original_name ?? null,
            mime: a.mime ?? null,
          })),
          format: opts?.format || 'original',
          width: opts?.width ?? null,
          quality: opts?.quality ?? 85,
          bundleName: opts?.bundleName?.trim() || undefined,
        }),
      });

      if (!res.ok) {
        let data: ApiErrorBody = {};
        try {
          data = await res.json();
        } catch {
          // non-JSON error
        }
        throw new Error(formatApiError(data, 'Batch download failed', res.status));
      }

      const blob = await res.blob();
      const filename = filenameFromContentDisposition(
        res.headers.get('Content-Disposition'),
        'zigma-media-bundle.zip'
      );
      const count = res.headers.get('X-Bundle-Count') || String(items.length);
      triggerBlobDownload(blob, filename);
      setMessage(`Downloaded ${filename} (${count} ${count === '1' ? 'file' : 'files'})`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Batch download failed');
    } finally {
      setDownloadingKey(null);
    }
  }

  async function runSmartExport(e: React.FormEvent) {
    e.preventDefault();
    if (!exportModal || !exportModal.items.length) return;
    setExporting(true);
    try {
      if (exportModal.items.length === 1) {
        await downloadSingleAsset(exportModal.items[0], {
          format: exportFormat,
          width: exportWidth,
          quality: exportQuality,
        });
      } else {
        await downloadBatchAssets(exportModal.items, {
          format: exportFormat,
          width: exportWidth,
          quality: exportQuality,
          bundleName: exportBundleName,
        });
      }
      setExportModal(null);
    } finally {
      setExporting(false);
    }
  }

  async function postCompress(items: Asset[], label: string): Promise<CompressApiResult> {
    setCompressProgress(label);
    const res = await fetch('/api/admin/media/compress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((asset) => ({ id: asset.id, path: asset.path })),
        stripAudio,
      }),
    });
    let data: CompressApiResult = {};
    try {
      data = await res.json();
    } catch {
      throw new Error(res.ok ? 'Compress failed' : `Compress failed (HTTP ${res.status})`);
    }
    if (!res.ok) {
      throw new Error(formatApiError(data, 'Compress failed', res.status));
    }
    return data;
  }

  async function compressSelected() {
    if (!selectedCompressible.length) {
      setError('Select one or more images (JPEG/PNG/WebP/GIF) or videos (MP4/WebM) to compress.');
      return;
    }

    const images = selectedImages.slice(0, MEDIA_COMPRESS_MAX_IMAGES);
    const videos = selectedVideos.slice(0, MEDIA_COMPRESS_MAX_VIDEOS);
    if (selectedVideos.length > MEDIA_COMPRESS_MAX_VIDEOS) {
      setError(
        `Select at most ${MEDIA_COMPRESS_MAX_VIDEOS} videos at a time (encoding is slow). Images can go up to ${MEDIA_COMPRESS_MAX_IMAGES}.`
      );
      return;
    }

    setError('');
    setMessage('');
    setCompressing(true);
    setCompressProgress('Starting…');

    const failures: string[] = [];
    let created = 0;
    let skipped = 0;
    let failed = 0;

    try {
      // Images in one batch; videos one-by-one to avoid request timeouts on long encodes.
      if (images.length) {
        const data = await postCompress(
          images,
          `Compressing ${images.length} image${images.length === 1 ? '' : 's'}…`
        );
        created += data.created || 0;
        skipped += data.skipped || 0;
        failed += data.failed || 0;
        for (const r of data.results || []) {
          if (!r.ok && !r.skipped) failures.push(`${r.sourcePath}: ${r.reason || 'failed'}`);
        }
      }

      for (let i = 0; i < videos.length; i++) {
        const video = videos[i];
        const data = await postCompress(
          [video],
          `Compressing video ${i + 1}/${videos.length} (${video.original_name || video.path})…`
        );
        created += data.created || 0;
        skipped += data.skipped || 0;
        failed += data.failed || 0;
        for (const r of data.results || []) {
          if (!r.ok && !r.skipped) failures.push(`${r.sourcePath}: ${r.reason || 'failed'}`);
        }
      }

      const summary = [
        created ? `Created ${created}` : 'No new copies',
        skipped ? `${skipped} skipped` : null,
        failed ? `${failed} failed` : null,
        'Originals unchanged',
      ]
        .filter(Boolean)
        .join(' · ');
      const detail =
        failures.length > 0
          ? ` · ${failures.slice(0, 3).join('; ')}${failures.length > 3 ? '…' : ''}`
          : '';
      setMessage(`${summary}${detail}`);
      clearSelection();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Compress failed');
      // Still refresh if some batches succeeded before the failure.
      await load().catch(() => undefined);
    } finally {
      setCompressing(false);
      setCompressProgress('');
    }
  }

  async function onUpload(file: File | undefined) {
    if (!file) return;
    setError('');
    setMessage('');

    const invalid = validateMediaUploadFile(file);
    if (invalid) {
      setError(invalid.message);
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      let data: ApiErrorBody & { path?: string } = {};
      try {
        data = await res.json();
      } catch {
        throw new Error(
          res.ok
            ? 'Upload failed — server returned an empty response.'
            : `Upload failed (HTTP ${res.status}). The server may have rejected a large body before validation.`
        );
      }
      if (!res.ok) {
        setError(formatApiError(data, 'Upload failed', res.status));
        return;
      }
      setMessage(`Uploaded: ${data.path}`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function copyPath(path: string) {
    try {
      await navigator.clipboard.writeText(path);
      setMessage(`Copied ${path}`);
    } catch {
      setMessage(path);
    }
  }

  async function remove(asset: Asset) {
    const warning = asset.unused
      ? `Delete ${asset.path}?\n\nThis file is not referenced in the CMS or site defaults.\nDeletion is permanent and cannot be undone.`
      : `Delete ${asset.path}?\n\nDeletion is permanent and cannot be undone.`;
    if (!confirm(warning)) return;
    setError('');
    const qs = asset.id ? `id=${asset.id}` : `path=${encodeURIComponent(asset.path)}`;
    const res = await fetch(`/api/admin/media?${qs}`, { method: 'DELETE' });
    let data: ApiErrorBody = {};
    try {
      data = await res.json();
    } catch {
      setError(`Delete failed (HTTP ${res.status})`);
      return;
    }
    if (!res.ok) {
      setError(formatApiError(data, 'Delete failed', res.status));
      return;
    }
    setMessage('Deleted');
    await load();
  }

  function openEdit(asset: Asset) {
    setEditing(asset);
    setEditAlt(asset.alt || '');
    setEditTags(parseTags(asset.tags_json).join(', '));
  }

  function openPreview(asset: Asset) {
    setPreview(asset);
  }

  function closePreview() {
    setPreview(null);
  }

  useEffect(() => {
    if (!preview) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closePreview();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [preview]);

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError('');
    const tags = editTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const res = await fetch('/api/admin/media', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editing.id ?? undefined,
        path: editing.path,
        alt: editAlt || null,
        tags,
      }),
    });
    let data: ApiErrorBody = {};
    try {
      data = await res.json();
    } catch {
      setError(`Update failed (HTTP ${res.status})`);
      return;
    }
    if (!res.ok) {
      setError(formatApiError(data, 'Update failed', res.status));
      return;
    }
    setMessage('Media metadata saved');
    setEditing(null);
    await load();
  }

  const isImage = (mime: string | null | undefined, assetPath: string) =>
    (mime != null && mime.startsWith('image/')) || /\.(png|jpe?g|webp|gif|svg)$/i.test(assetPath);

  const isVideo = (mime: string | null | undefined, assetPath: string) =>
    (mime != null && mime.startsWith('video/')) || /\.(mp4|webm|m4v)$/i.test(assetPath);

  const canPreview = (mime: string | null | undefined, assetPath: string) =>
    isImage(mime, assetPath) || isVideo(mime, assetPath);

  return (
    <div>
      <div className="admin-card" style={{ marginBottom: '1rem' }}>
        <h2 style={{ marginTop: 0 }}>Media library</h2>
        <p style={{ color: 'var(--admin-muted)' }}>
          Browse CMS assets from <code>/assets/images</code>, <code>/assets/svg</code>, and <code>/assets/video</code>{' '}
          (including seeded static files). Uploads are saved by type. Edit alt text and tags — metadata is stored in the
          database.
        </p>
        {error ? (
          <div className="admin-error" role="alert">
            <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Something went wrong</strong>
            {error}
          </div>
        ) : null}
        {message ? <div className="admin-success">{message}</div> : null}
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label
            className={`admin-btn admin-btn-primary${uploading ? ' is-disabled' : ''}`}
            style={{ cursor: uploading ? 'wait' : 'pointer', opacity: uploading ? 0.7 : 1 }}
          >
            {uploading ? 'Uploading…' : 'Upload file'}
            <input
              type="file"
              accept={MEDIA_UPLOAD_ACCEPT}
              hidden
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                void onUpload(file).finally(() => {
                  e.target.value = '';
                });
              }}
            />
          </label>
          <input
            className="admin-input"
            style={{ maxWidth: 280 }}
            placeholder="Search path, alt, tags…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') load(query).catch((err) => setError(err.message));
            }}
          />
          <button type="button" className="admin-btn admin-btn-secondary" onClick={() => load(query).catch((e) => setError(e.message))}>
            Search
          </button>
          <label className="admin-media-unused-filter">
            <input
              type="checkbox"
              checked={unusedOnly}
              onChange={(e) => setUnusedOnly(e.target.checked)}
              disabled={!usage?.available}
            />
            Unused only
            {usage?.available ? (
              <span className="admin-media-unused-count">{usage.unusedCount}</span>
            ) : null}
          </label>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            disabled={!visibleAssets.length || compressing}
            onClick={selectAllVisible}
          >
            Select all
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            disabled={!compressibleAssets.length || compressing}
            onClick={selectAllCompressible}
          >
            Select compressible
          </button>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            disabled={!selectedAssets.length || compressing}
            onClick={clearSelection}
          >
            Clear selection
          </button>
          <label
            className="admin-media-unused-filter"
            title="For hero/background loops. Leave unchecked to keep soundtrack."
          >
            <input
              type="checkbox"
              checked={stripAudio}
              onChange={(e) => setStripAudio(e.target.checked)}
              disabled={compressing || !selectedVideos.length}
            />
            Strip video audio
          </label>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            disabled={!selectedCompressible.length || compressing || uploading}
            onClick={() => void compressSelected()}
            title="Creates a smaller copy (WebP for images, H.264 MP4 for video). Originals and CMS references stay unchanged."
          >
            {compressing
              ? compressProgress || 'Compressing…'
              : selectedCompressible.length
                ? `Compress selected (${selectedImages.length} img · ${selectedVideos.length} vid)`
                : 'Compress selected'}
          </button>
        </div>
        <p className="admin-hint" style={{ marginTop: '0.65rem' }}>
          Max {formatMediaBytes(MEDIA_UPLOAD_MAX_BYTES)} · JPEG, PNG, WebP, GIF, SVG, MP4, WebM
        </p>
        <p className="admin-hint" style={{ marginTop: '0.35rem' }}>
          Compress adds a new library file and leaves the original unchanged. Images → WebP (sharp). Videos → H.264 MP4
          (ffmpeg is auto-installed on VPS deploy / first use via <code>scripts/ensure-ffmpeg.sh</code>; up to{' '}
          {MEDIA_COMPRESS_MAX_VIDEOS} videos / {MEDIA_COMPRESS_MAX_IMAGES} images per run). Verify quality, update
          references, then delete unused originals manually. SVG is not compressible here.
        </p>
        {compressing && compressProgress ? (
          <p className="admin-hint" style={{ marginTop: '0.35rem' }} role="status">
            {compressProgress}
          </p>
        ) : null}
        {usage?.available ? (
          <p className="admin-media-unused-legend" role="note">
            <span className="admin-media-unused-dot" aria-hidden="true" />
            Red dot beside Delete = not referenced in any CMS database field or site runtime default.
            Review carefully — deleted files cannot be recovered.
            {usage.unusedCount > 0 ? ` · ${usage.unusedCount} unused` : ' · none unused'}
          </p>
        ) : null}
        {filteredHint ? <p style={{ color: 'var(--admin-muted)', fontSize: '0.85rem' }}>{filteredHint}</p> : null}
      </div>

      <div className="admin-card admin-media-rules" style={{ marginBottom: '1rem' }}>
        <h3 style={{ marginTop: 0, fontSize: '0.98rem' }}>Supported files &amp; restrictions</h3>
        <p className="admin-hint" style={{ marginTop: 0, marginBottom: '0.85rem' }}>
          These rules are enforced by the upload API. Invalid files are rejected before they are saved.
        </p>
        <div className="admin-media-rules-grid">
          <div>
            <h4 className="admin-media-rules-title">Supported types</h4>
            <table className="admin-media-rules-table">
              <thead>
                <tr>
                  <th>Format</th>
                  <th>Extensions</th>
                  <th>MIME type</th>
                  <th>Saved under</th>
                </tr>
              </thead>
              <tbody>
                {MEDIA_UPLOAD_TYPE_INFO.map((row) => (
                  <tr key={row.mime}>
                    <td>{row.label}</td>
                    <td>
                      <code>{row.extensions}</code>
                    </td>
                    <td>
                      <code>{row.mime}</code>
                    </td>
                    <td>
                      <code>{row.folder}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h4 className="admin-media-rules-title">Current restrictions</h4>
            <ul className="admin-media-rules-list">
              {MEDIA_UPLOAD_RESTRICTIONS.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <h3 style={{ marginTop: 0, fontSize: '0.98rem' }}>Library</h3>
        {loading ? <p style={{ color: 'var(--admin-muted)' }}>Loading…</p> : null}
        {!loading && assets.length === 0 ? (
          <p className="admin-empty">No files found under /assets/images, /assets/svg, or /assets/video.</p>
        ) : null}
        {!loading && assets.length > 0 && visibleAssets.length === 0 ? (
          <p className="admin-empty">No unused files in this view. Clear “Unused only” to see the full library.</p>
        ) : null}
        {!loading && visibleAssets.length > 0 ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '0.9rem',
            }}
          >
            {visibleAssets.map((asset) => {
              const kind = mediaCompressUiKind(asset.mime, asset.path);
              const isSelected = !!selected[asset.path];
              const isDownloadingThis = downloadingKey === asset.path;
              const isRaster = isRasterImageAsset(asset.mime, asset.path);
              return (
              <div
                key={asset.id ?? asset.path}
                className={`admin-media-lib-card${isSelected ? ' is-selected' : ''}`}
              >
                <div className="admin-media-lib-card-head">
                  <label className="admin-media-select-toggle">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={compressing}
                      onChange={(e) => toggleSelected(asset.path, e.target.checked)}
                    />
                    <span>{isSelected ? 'Selected' : 'Select'}</span>
                  </label>
                  <div className="admin-media-quick-tools">
                    {kind === 'video' ? (
                      <span className="admin-media-kind-pill">Video</span>
                    ) : asset.category === 'svg' ? (
                      <span className="admin-media-kind-pill">SVG</span>
                    ) : null}
                    <button
                      type="button"
                      className="admin-media-icon-btn"
                      disabled={isDownloadingThis}
                      onClick={() => void downloadSingleAsset(asset)}
                      title="Instant download (original file)"
                      aria-label={`Download ${asset.original_name || asset.path}`}
                    >
                      {isDownloadingThis ? '…' : '↓'}
                    </button>
                  </div>
                </div>
                {canPreview(asset.mime, asset.path) ? (
                  <button
                    type="button"
                    className="admin-media-thumb-btn"
                    onClick={() => openPreview(asset)}
                    title={isVideo(asset.mime, asset.path) ? 'Play video preview' : 'Preview image'}
                  >
                    {isImage(asset.mime, asset.path) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={asset.path} alt={asset.alt || ''} className="admin-media-thumb" />
                    ) : (
                      <span className="admin-media-thumb admin-media-thumb--video">
                        <video
                          src={asset.path}
                          muted
                          playsInline
                          preload="metadata"
                          className="admin-media-thumb-video"
                        />
                        <span className="admin-media-thumb-play" aria-hidden="true">
                          ▶
                        </span>
                      </span>
                    )}
                  </button>
                ) : (
                  <div className="admin-media-thumb admin-media-thumb--file">{asset.mime || 'file'}</div>
                )}
                {asset.original_name ? (
                  <div
                    title="Original file name — use this in catalog import sheets"
                    style={{ marginTop: '0.55rem', fontSize: '0.8rem', fontWeight: 600, wordBreak: 'break-all' }}
                  >
                    {asset.original_name}
                    {asset.size_bytes ? (
                      <span style={{ marginLeft: '0.35rem', fontWeight: 400, color: 'var(--admin-muted)', fontSize: '0.7rem' }}>
                        {formatMediaBytes(asset.size_bytes)}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                <code style={{ display: 'block', marginTop: asset.original_name ? '0.2rem' : '0.55rem', fontSize: '0.72rem', wordBreak: 'break-all' }}>
                  {asset.path}
                </code>
                {asset.source === 'filesystem' ? (
                  <div style={{ fontSize: '0.68rem', color: 'var(--admin-muted)', marginTop: '0.25rem' }}>On disk · not in DB yet</div>
                ) : null}
                {asset.alt ? (
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-muted)', marginTop: '0.35rem' }}>{asset.alt}</div>
                ) : null}
                <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.55rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {canPreview(asset.mime, asset.path) ? (
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary"
                      onClick={() => openPreview(asset)}
                      title={isVideo(asset.mime, asset.path) ? 'Play full preview' : 'Open full preview'}
                    >
                      {isVideo(asset.mime, asset.path) ? 'Play' : 'Preview'}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary"
                    disabled={isDownloadingThis}
                    onClick={() => void downloadSingleAsset(asset)}
                    title="Download original file"
                  >
                    {isDownloadingThis ? 'Saving…' : 'Download'}
                  </button>
                  {isRaster ? (
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-media-export-btn"
                      onClick={() => openExportModal([asset], 'single')}
                      title="Convert format (WebP/AVIF/PNG/JPEG) or resize on download"
                    >
                      Export…
                    </button>
                  ) : null}
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={() => copyPath(asset.path)}>
                    Copy URL
                  </button>
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={() => openEdit(asset)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary admin-media-delete-btn"
                    onClick={() => remove(asset)}
                    title={
                      asset.unused
                        ? 'Not referenced in the CMS or site defaults — deletion is permanent'
                        : 'Delete permanently'
                    }
                  >
                    Delete
                    {asset.unused ? (
                      <span
                        className="admin-media-unused-dot"
                        aria-label="Not in use"
                        title="Not referenced in the CMS or site defaults"
                      />
                    ) : null}
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {editing ? (
        <div className="admin-modal-backdrop" onClick={() => setEditing(null)}>
          <form className="admin-modal" onClick={(e) => e.stopPropagation()} onSubmit={saveEdit}>
            <h2>Edit media</h2>
            <p style={{ color: 'var(--admin-muted)', fontSize: '0.85rem' }}>
              <code>{editing.path}</code>
            </p>
            <div className="admin-form-grid">
              <div className="admin-field full">
                <label>Alt text</label>
                <input className="admin-input" value={editAlt} onChange={(e) => setEditAlt(e.target.value)} />
              </div>
              <div className="admin-field full">
                <label>Tags (comma-separated)</label>
                <input className="admin-input" value={editTags} onChange={(e) => setEditTags(e.target.value)} />
              </div>
            </div>
            <div className="admin-modal-actions">
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="admin-btn admin-btn-primary">
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {preview ? (
        <div className="admin-modal-backdrop" onClick={closePreview} role="presentation">
          <div
            className="admin-modal admin-modal--wide admin-media-preview-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={isVideo(preview.mime, preview.path) ? 'Video preview' : 'Image preview'}
          >
            <div className="admin-modal-header">
              <div className="admin-modal-header-text">
                <h2>{isVideo(preview.mime, preview.path) ? 'Play media' : 'Preview media'}</h2>
                <p>
                  {preview.original_name || preview.path}
                  {preview.size_bytes != null ? ` · ${formatMediaBytes(preview.size_bytes)}` : ''}
                </p>
              </div>
              <button type="button" className="admin-modal-close" onClick={closePreview} aria-label="Close preview">
                ×
              </button>
            </div>
            <div className="admin-modal-body admin-media-preview-body">
              {isVideo(preview.mime, preview.path) ? (
                <video
                  key={preview.path}
                  className="admin-media-preview-player"
                  src={preview.path}
                  controls
                  autoPlay
                  playsInline
                  preload="auto"
                >
                  Your browser cannot play this video.
                </video>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={preview.path}
                  className="admin-media-preview-image"
                  src={preview.path}
                  alt={preview.alt || preview.original_name || preview.path}
                />
              )}
              <p className="admin-hint admin-media-preview-meta">
                <code>{preview.path}</code>
                {preview.alt ? ` · alt: ${preview.alt}` : ''}
              </p>
            </div>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                disabled={downloadingKey === preview.path}
                onClick={() => void downloadSingleAsset(preview)}
              >
                {downloadingKey === preview.path ? 'Downloading…' : 'Download original'}
              </button>
              {isRasterImageAsset(preview.mime, preview.path) ? (
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary admin-media-export-btn"
                  onClick={() => openExportModal([preview], 'single')}
                >
                  Smart Export…
                </button>
              ) : null}
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => copyPath(preview.path)}>
                Copy URL
              </button>
              <button type="button" className="admin-btn admin-btn-primary" onClick={closePreview}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {selectedAssets.length > 0 ? (
        <div className="admin-media-dock" role="region" aria-label="Selected media actions">
          <div className="admin-media-dock-info">
            <span className="admin-media-dock-pulse" aria-hidden="true" />
            <strong>
              {selectedAssets.length} {selectedAssets.length === 1 ? 'asset' : 'assets'} selected
            </strong>
            {selectedTotalBytes > 0 ? (
              <span className="admin-media-dock-size">{formatMediaBytes(selectedTotalBytes)}</span>
            ) : null}
          </div>
          <div className="admin-media-dock-actions">
            <button
              type="button"
              className="admin-media-dock-btn admin-media-dock-btn--primary"
              disabled={downloadingKey != null || compressing}
              onClick={() => void downloadBatchAssets(selectedAssets)}
            >
              {downloadingKey === '__batch__'
                ? 'Bundling ZIP…'
                : selectedAssets.length === 1
                  ? '↓ Download'
                  : `↓ Download ZIP (${selectedAssets.length})`}
            </button>
            <button
              type="button"
              className="admin-media-dock-btn admin-media-dock-btn--glow"
              disabled={downloadingKey != null || compressing}
              onClick={() => openExportModal(selectedAssets, selectedAssets.length === 1 ? 'single' : 'batch')}
            >
              ✦ Smart Export
            </button>
            {selectedCompressible.length > 0 ? (
              <button
                type="button"
                className="admin-media-dock-btn"
                disabled={compressing || uploading}
                onClick={() => void compressSelected()}
              >
                {compressing ? 'Compressing…' : `Compress (${selectedCompressible.length})`}
              </button>
            ) : null}
            <button
              type="button"
              className="admin-media-dock-btn admin-media-dock-btn--ghost"
              disabled={compressing}
              onClick={clearSelection}
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}

      {exportModal ? (
        <div
          className="admin-modal-backdrop"
          onClick={() => {
            if (!exporting) setExportModal(null);
          }}
          role="presentation"
        >
          <form
            className="admin-modal admin-media-export-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={runSmartExport}
            role="dialog"
            aria-modal="true"
            aria-label="Smart media export"
          >
            <div className="admin-media-export-hero">
              <div>
                <span className="admin-media-export-eyebrow">SMART MEDIA EXPORT</span>
                <h2>
                  {exportModal.items.length === 1
                    ? 'Export & Transform Asset'
                    : `Export ${exportModal.items.length} Assets as ZIP`}
                </h2>
                <p>
                  {exportModal.items.length === 1
                    ? exportModal.items[0].original_name || exportModal.items[0].path
                    : 'Convert raster images on-the-fly and package everything into a clean ZIP archive.'}
                </p>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                disabled={exporting}
                onClick={() => setExportModal(null)}
                aria-label="Close export studio"
              >
                ×
              </button>
            </div>

            {(() => {
              const rasterCount = exportModal.items.filter((a) => isRasterImageAsset(a.mime, a.path)).length;
              const nonRasterCount = exportModal.items.length - rasterCount;
              const isLossyTarget =
                exportFormat === 'webp' || exportFormat === 'jpeg' || exportFormat === 'avif' || exportWidth != null;

              return (
                <div className="admin-media-export-body">
                  {rasterCount > 0 ? (
                    <>
                      <div className="admin-media-export-section">
                        <label className="admin-media-export-label">
                          Output format
                          {nonRasterCount > 0 ? (
                            <span> ({rasterCount} raster converted · {nonRasterCount} video/SVG kept original)</span>
                          ) : null}
                        </label>
                        <div className="admin-media-pill-grid">
                          {DOWNLOAD_FORMAT_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              className={`admin-media-pill${exportFormat === opt.value ? ' is-active' : ''}`}
                              disabled={exporting}
                              onClick={() => setExportFormat(opt.value)}
                            >
                              <strong>{opt.label}</strong>
                              <span>{opt.hint}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="admin-media-export-section">
                        <label className="admin-media-export-label">Max width (aspect ratio preserved)</label>
                        <div className="admin-media-pill-grid">
                          {DOWNLOAD_WIDTH_PRESETS.map((preset) => (
                            <button
                              key={String(preset.value)}
                              type="button"
                              className={`admin-media-pill${exportWidth === preset.value ? ' is-active' : ''}`}
                              disabled={exporting}
                              onClick={() => setExportWidth(preset.value)}
                            >
                              <strong>{preset.label}</strong>
                              <span>{preset.hint}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {isLossyTarget && exportFormat !== 'png' ? (
                        <div className="admin-media-export-section">
                          <div className="admin-media-export-range-head">
                            <label className="admin-media-export-label" htmlFor="export-quality-range">
                              Compression quality
                            </label>
                            <span className="admin-media-export-range-val">{exportQuality}%</span>
                          </div>
                          <input
                            id="export-quality-range"
                            type="range"
                            min={55}
                            max={100}
                            step={5}
                            value={exportQuality}
                            disabled={exporting}
                            onChange={(e) => setExportQuality(Number(e.target.value))}
                            className="admin-media-export-range"
                          />
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <p className="admin-hint" style={{ margin: 0 }}>
                      Selected items are videos or SVGs and will be packaged at original quality without re-encoding.
                    </p>
                  )}

                  {exportModal.items.length > 1 ? (
                    <div className="admin-media-export-section">
                      <label className="admin-media-export-label" htmlFor="export-bundle-name">
                        ZIP archive name (optional)
                      </label>
                      <input
                        id="export-bundle-name"
                        className="admin-input"
                        placeholder="zigma-media-bundle"
                        value={exportBundleName}
                        disabled={exporting}
                        onChange={(e) => setExportBundleName(e.target.value)}
                      />
                    </div>
                  ) : null}

                  <div className="admin-media-export-summary">
                    <span>
                      {exportModal.items.length === 1
                        ? 'Single file download'
                        : `${exportModal.items.length} files → ZIP archive`}
                    </span>
                    <span>·</span>
                    <span>{exportFormat === 'original' ? 'Original format' : exportFormat.toUpperCase()}</span>
                    <span>·</span>
                    <span>{exportWidth ? `Max ${exportWidth}px` : 'Full resolution'}</span>
                  </div>
                </div>
              );
            })()}

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                disabled={exporting}
                onClick={() => setExportModal(null)}
              >
                Cancel
              </button>
              <button type="submit" className="admin-btn admin-btn-primary" disabled={exporting}>
                {exporting
                  ? exportModal.items.length > 1
                    ? 'Building ZIP…'
                    : 'Preparing file…'
                  : exportModal.items.length > 1
                    ? `Download ZIP (${exportModal.items.length})`
                    : 'Download file'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
