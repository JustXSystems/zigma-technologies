import { access, readFile, stat } from 'fs/promises';
import path from 'path';
import sharp from 'sharp';
import { z } from 'zod';
import { requireSession } from '@/lib/auth';
import { jsonError } from '@/lib/api';
import { findMediaById } from '@/lib/media-library';
import {
  isManagedMediaPath,
  legacyAssetDiskPaths,
  resolvePublicAssetDiskPath,
  toStorageMediaPath,
} from '@/lib/media-paths';
import { zipReadableStream, type ZipEntry } from '@/lib/zip-stream';

export const runtime = 'nodejs';

const DOWNLOAD_FORMATS = ['original', 'webp', 'png', 'jpeg', 'avif'] as const;
type DownloadFormat = (typeof DOWNLOAD_FORMATS)[number];

const RASTER_EXT = /\.(png|jpe?g|webp|gif|avif|tiff?)$/i;

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.m4v': 'video/mp4',
};

const FORMAT_TO_MIME: Record<Exclude<DownloadFormat, 'original'>, string> = {
  webp: 'image/webp',
  png: 'image/png',
  jpeg: 'image/jpeg',
  avif: 'image/avif',
};

const FORMAT_TO_EXT: Record<Exclude<DownloadFormat, 'original'>, string> = {
  webp: '.webp',
  png: '.png',
  jpeg: '.jpg',
  avif: '.avif',
};

async function resolveExistingDiskPath(publicPath: string): Promise<string | null> {
  const candidates: string[] = [];
  const primary = resolvePublicAssetDiskPath(publicPath);
  if (primary) candidates.push(primary);
  for (const legacy of legacyAssetDiskPaths(publicPath)) {
    if (!candidates.includes(legacy)) candidates.push(legacy);
  }
  for (const candidate of candidates) {
    try {
      await access(candidate);
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      // try next candidate
    }
  }
  return null;
}

function sanitizeDownloadFilename(name: string): string {
  const base = path.basename(name).replace(/[\r\n"\\/:*?<>|]+/g, '-').trim();
  return base || 'media-asset';
}

function buildOutputFilename(
  baseNameInput: string,
  format: DownloadFormat,
  width: number | null,
  transformed: boolean
): string {
  const safe = sanitizeDownloadFilename(baseNameInput);
  if (!transformed) return safe;

  const ext = path.extname(safe);
  const stem = ext ? safe.slice(0, -ext.length) : safe;
  const widthSuffix = width ? `-${width}w` : '';
  const outExt = format === 'original' ? ext || '.webp' : FORMAT_TO_EXT[format];
  return `${stem}${widthSuffix}${outExt}`;
}

function contentDispositionHeader(filename: string): string {
  const safeAscii = filename.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
  const encoded = encodeURIComponent(filename);
  return `attachment; filename="${safeAscii}"; filename*=UTF-8''${encoded}`;
}

function mimeForPath(filePath: string, fallback?: string | null): string {
  const ext = path.extname(filePath).toLowerCase();
  return EXT_TO_MIME[ext] || fallback || 'application/octet-stream';
}

async function prepareAssetBuffer(params: {
  diskPath: string;
  publicPath: string;
  originalName: string | null;
  mime: string | null;
  format: DownloadFormat;
  width: number | null;
  quality: number;
}): Promise<{ data: Buffer; contentType: string; filename: string; transformed: boolean }> {
  const raw = await readFile(params.diskPath);
  const baseName = params.originalName || path.basename(params.publicPath);
  const isRaster = RASTER_EXT.test(params.diskPath) && !/\.svg$/i.test(params.diskPath);
  const wantsTransform = isRaster && (params.format !== 'original' || params.width != null);

  if (!wantsTransform) {
    return {
      data: raw,
      contentType: mimeForPath(params.diskPath, params.mime),
      filename: buildOutputFilename(baseName, 'original', null, false),
      transformed: false,
    };
  }

  let pipeline = sharp(raw, { animated: params.format === 'webp' || params.format === 'original' }).rotate();

  if (params.width) {
    pipeline = pipeline.resize({
      width: params.width,
      withoutEnlargement: true,
      fit: 'inside',
    });
  }

  let targetFormat: DownloadFormat = params.format;
  if (targetFormat === 'original') {
    const ext = path.extname(params.diskPath).toLowerCase();
    if (ext === '.png') targetFormat = 'png';
    else if (ext === '.jpg' || ext === '.jpeg') targetFormat = 'jpeg';
    else if (ext === '.avif') targetFormat = 'avif';
    else targetFormat = 'webp';
  }

  switch (targetFormat) {
    case 'webp':
      pipeline = pipeline.webp({ quality: params.quality });
      break;
    case 'png':
      pipeline = pipeline.png({ compressionLevel: 8 });
      break;
    case 'jpeg':
      pipeline = pipeline.jpeg({ quality: params.quality, mozjpeg: true });
      break;
    case 'avif':
      pipeline = pipeline.avif({ quality: Math.max(45, params.quality - 10) });
      break;
  }

  const data = await pipeline.toBuffer();
  const contentType = FORMAT_TO_MIME[targetFormat];
  const filename = buildOutputFilename(baseName, params.format, params.width, true);

  return { data, contentType, filename, transformed: true };
}

function parseFormat(raw: string | null): DownloadFormat {
  if (raw && (DOWNLOAD_FORMATS as readonly string[]).includes(raw)) {
    return raw as DownloadFormat;
  }
  return 'original';
}

function parseWidth(raw: string | null): number | null {
  if (!raw || raw === 'original') return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 16 || n > 4096) return null;
  return Math.round(n);
}

function parseQuality(raw: string | null): number {
  if (!raw) return 85;
  const n = Number(raw);
  if (!Number.isFinite(n)) return 85;
  return Math.min(100, Math.max(50, Math.round(n)));
}

export async function GET(request: Request) {
  try {
    await requireSession();
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const pathParam = searchParams.get('path');
    const format = parseFormat(searchParams.get('format'));
    const width = parseWidth(searchParams.get('width'));
    const quality = parseQuality(searchParams.get('quality'));

    let publicPath: string | null = null;
    let originalName: string | null = null;
    let mime: string | null = null;

    if (idParam && /^\d+$/.test(idParam)) {
      const asset = await findMediaById(Number(idParam));
      if (!asset) {
        return jsonError('Media asset not found.', 404, { code: 'NOT_FOUND' });
      }
      publicPath = asset.path;
      originalName = asset.original_name;
      mime = asset.mime;
    } else if (pathParam) {
      publicPath = toStorageMediaPath(pathParam);
    } else {
      return jsonError('Provide an id or path to download.', 400, { code: 'ID_OR_PATH_REQUIRED' });
    }

    if (!publicPath || !isManagedMediaPath(publicPath)) {
      return jsonError('Requested path is outside managed media folders.', 400, {
        code: 'UNMANAGED_PATH',
      });
    }

    const diskPath = await resolveExistingDiskPath(publicPath);
    if (!diskPath) {
      return jsonError('Media file could not be found on disk.', 404, { code: 'FILE_MISSING' });
    }

    const prepared = await prepareAssetBuffer({
      diskPath,
      publicPath,
      originalName,
      mime,
      format,
      width,
      quality,
    });

    return new Response(new Uint8Array(prepared.data), {
      status: 200,
      headers: {
        'Content-Type': prepared.contentType,
        'Content-Length': String(prepared.data.length),
        'Content-Disposition': contentDispositionHeader(prepared.filename),
        'Cache-Control': 'no-store',
        'X-Media-Transformed': prepared.transformed ? '1' : '0',
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return jsonError('Unauthorized', 401);
    }
    console.error('[media-download] GET failed', error);
    const detail = error instanceof Error ? error.message : 'Unknown error';
    return jsonError(`Download failed: ${detail}`, 500, { code: 'DOWNLOAD_FAILED', detail });
  }
}

const batchSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int().positive().nullable().optional(),
        path: z.string().min(1),
        original_name: z.string().nullable().optional(),
        mime: z.string().nullable().optional(),
      })
    )
    .min(1, 'Select at least one media item to download.')
    .max(200, 'Select at most 200 media items per archive.'),
  format: z.enum(DOWNLOAD_FORMATS).optional().default('original'),
  width: z.number().int().min(16).max(4096).nullable().optional().default(null),
  quality: z.number().int().min(50).max(100).optional().default(85),
  bundleName: z.string().max(120).optional(),
});

function defaultBundleFilename(custom?: string): string {
  if (custom && custom.trim()) {
    const cleaned = sanitizeDownloadFilename(custom.trim()).replace(/\.zip$/i, '');
    if (cleaned) return `${cleaned}.zip`;
  }
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '-',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
  ].join('');
  return `zigma-media-bundle-${stamp}.zip`;
}

function folderForPublicPath(publicPath: string): string {
  if (publicPath.startsWith('/assets/video/')) return 'video';
  if (publicPath.startsWith('/assets/svg/')) return 'svg';
  if (publicPath.startsWith('/assets/images/')) return 'images';
  return 'other';
}

export async function POST(request: Request) {
  try {
    await requireSession();
    const parsed = batchSchema.parse(await request.json());

    const resolved: Array<{
      diskPath: string;
      publicPath: string;
      originalName: string | null;
      mime: string | null;
      folder: string;
    }> = [];

    const seenPaths = new Set<string>();
    for (const item of parsed.items) {
      const publicPath = toStorageMediaPath(item.path);
      if (!publicPath || seenPaths.has(publicPath) || !isManagedMediaPath(publicPath)) continue;
      seenPaths.add(publicPath);

      const diskPath = await resolveExistingDiskPath(publicPath);
      if (!diskPath) continue;

      let originalName = item.original_name ?? null;
      let mime = item.mime ?? null;
      if (!originalName && item.id) {
        const db = await findMediaById(item.id).catch(() => null);
        if (db) {
          originalName = db.original_name;
          mime = mime || db.mime;
        }
      }

      resolved.push({
        diskPath,
        publicPath,
        originalName,
        mime,
        folder: folderForPublicPath(publicPath),
      });
    }

    if (resolved.length === 0) {
      return jsonError('None of the selected media files could be found on disk.', 404, {
        code: 'NO_FILES_FOUND',
      });
    }

    const uniqueFolders = new Set(resolved.map((r) => r.folder));
    const useSubfolders = uniqueFolders.size > 1;
    const bundleFilename = defaultBundleFilename(parsed.bundleName);

    async function* generateEntries(): AsyncGenerator<ZipEntry> {
      for (const item of resolved) {
        const prepared = await prepareAssetBuffer({
          diskPath: item.diskPath,
          publicPath: item.publicPath,
          originalName: item.originalName,
          mime: item.mime,
          format: parsed.format,
          width: parsed.width,
          quality: parsed.quality,
        });
        const entryName = useSubfolders ? `${item.folder}/${prepared.filename}` : prepared.filename;
        yield {
          name: entryName,
          data: prepared.data,
          date: new Date(),
        };
      }
    }

    const stream = zipReadableStream(generateEntries());
    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': contentDispositionHeader(bundleFilename),
        'Cache-Control': 'no-store',
        'X-Bundle-Count': String(resolved.length),
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const detail = error.issues.map((i) => i.message).join('; ') || 'Invalid request';
      return jsonError(`Download failed: ${detail}`, 400, { code: 'INVALID_PAYLOAD' });
    }
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return jsonError('Unauthorized', 401);
    }
    console.error('[media-download] POST failed', error);
    const detail = error instanceof Error ? error.message : 'Unknown error';
    return jsonError(`Batch download failed: ${detail}`, 500, { code: 'BATCH_DOWNLOAD_FAILED', detail });
  }
}
