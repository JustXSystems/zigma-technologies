import { requireAdmin } from '@/lib/auth';
import { errorResponse, jsonError, jsonOk } from '@/lib/api';
import { parseSearchQuery, parseSearchScope, runSitewideSearch } from '@/lib/sitewide-search';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const parsed = parseSearchQuery(searchParams.get('q'));
    if ('error' in parsed) return jsonError(parsed.error, 400);
    const scope = parseSearchScope(searchParams.get('scope'));
    const result = await runSitewideSearch(parsed.query, scope);
    return jsonOk(result);
  } catch (error) {
    return errorResponse(error, { fallback: 'Sitewide search failed' });
  }
}
