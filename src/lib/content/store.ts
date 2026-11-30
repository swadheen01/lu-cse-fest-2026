// Server-only content store. Do NOT import from client components.
import { cache } from 'react';
import { normalizeContent } from './normalize';
import { getContentJson, setContentJson } from '@/lib/sheets';
import type { SiteContent } from '@/lib/data';

/**
 * Live site content is stored in the Google Sheet (hidden "_site_content" tab),
 * written by Admin → Site Content via PUT /api/admin/content.
 * Works on any host (Cloudflare Workers has no writable disk).
 * Falls back to DEFAULT_CONTENT (src/lib/data.ts) when nothing is saved yet
 * or the sheet is unreachable.
 */
async function readContent(fresh: boolean): Promise<SiteContent> {
  try {
    return normalizeContent(await getContentJson({ fresh }));
  } catch (err) {
    console.error('[content] could not read from Google Sheets, using defaults:', err);
    return normalizeContent(undefined);
  }
}

/** Per-request cached read for Server Components (data cached ~1 h, tag-revalidated on save). */
export const getSiteContent = cache(() => readContent(false));

/** Uncached read (admin editor). */
export const loadSiteContent = () => readContent(true);

export async function writeSiteContent(input: unknown): Promise<SiteContent> {
  const content = normalizeContent(input);
  content.updatedAt = new Date().toISOString();
  await setContentJson(content);
  return content;
}
