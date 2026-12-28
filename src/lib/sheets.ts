// Server-only Google Sheets client (talks to the Apps Script Web App in google-apps-script/Code.gs).

const WEBAPP_URL = process.env.GOOGLE_SHEETS_WEBAPP_URL;
const SECRET = process.env.GOOGLE_SHEETS_SECRET;

export const sheetsConfigured = () => !!WEBAPP_URL && !!SECRET;

/** Cache tag for a segment's public team list (revalidated after each registration). */
export const teamsTag = (segment: string) => `teams-${segment}`;

export interface PublicTeam {
  teamName: string;
  institution: string;
  status: string;
  submittedAt: string;
}

type AppendResult = { ok: true } | { ok: false; error: string };

export async function appendRegistration(
  segment: string,
  row: Record<string, string>,
  dedupe: string[] = ['Team Name', 'Institution'],
): Promise<AppendResult> {
  if (!WEBAPP_URL || !SECRET) return { ok: false, error: 'not_configured' };
  // Apps Script answers POST with a 302 to the result; fetch follows it.
  const res = await fetch(WEBAPP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: SECRET, segment, row, dedupe }),
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) return { ok: false, error: `sheets_http_${res.status}` };
  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!data?.ok) return { ok: false, error: data?.error ?? 'sheets_error' };
  return { ok: true };
}

export const CONTENT_TAG = 'site-content';

/** Read the admin-edited site content JSON (null if never saved). */
export async function getContentJson(opts: { fresh?: boolean } = {}): Promise<unknown | null> {
  if (!WEBAPP_URL || !SECRET) return null;
  const url = new URL(WEBAPP_URL);
  url.searchParams.set('secret', SECRET);
  url.searchParams.set('action', 'getContent');
  const res = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(15_000),
    ...(opts.fresh ? { cache: 'no-store' as const } : { next: { revalidate: 3600, tags: [CONTENT_TAG] } }),
  });
  if (!res.ok) throw new Error(`sheets_http_${res.status}`);
  const data = (await res.json()) as { ok: boolean; error?: string; content?: string | null };
  if (!data.ok) throw new Error(data.error ?? 'sheets_error');
  return data.content ? JSON.parse(data.content) : null;
}

/** Save the admin-edited site content JSON. */
export async function setContentJson(content: unknown): Promise<void> {
  if (!WEBAPP_URL || !SECRET) throw new Error('Google Sheets is not configured (GOOGLE_SHEETS_WEBAPP_URL / GOOGLE_SHEETS_SECRET).');
  const res = await fetch(WEBAPP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: SECRET, action: 'setContent', content: JSON.stringify(content) }),
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`sheets_http_${res.status}`);
  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!data?.ok) {
    // An older Code.gs (without setContent) treats this as a malformed registration
    if (data?.error === 'bad_request') throw new Error('Apps Script is out of date — paste the latest Code.gs and redeploy as a new version.');
    throw new Error(data?.error ?? 'Unexpected response from Google Sheets.');
  }
}

export async function listTeams(segment: string): Promise<PublicTeam[]> {
  if (!WEBAPP_URL || !SECRET) return [];
  const url = new URL(WEBAPP_URL);
  url.searchParams.set('secret', SECRET);
  url.searchParams.set('segment', segment);
  const res = await fetch(url, {
    redirect: 'follow',
    // 30 min: each refresh is a Workers KV write (free plan: 1,000/day). New registrations and admin
    // status changes refresh it at once (revalidateTag); only edits typed straight into the sheet wait.
    next: { revalidate: 1800, tags: [teamsTag(segment)] },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`sheets_http_${res.status}`);
  const data = (await res.json()) as { ok: boolean; error?: string; teams?: Record<string, string>[] };
  if (!data.ok) throw new Error(data.error ?? 'sheets_error');
  return (data.teams ?? []).map((t) => ({
    teamName: t['Team Name'] ?? '',
    institution: t['Institution'] ?? '',
    status: t['Status'] ?? '',
    submittedAt: t['Submitted At'] ?? '',
  }));
}

/** Admin: link to a segment's own Google Sheet (Apps Script creates it on first use). */
export async function segmentSheetUrl(segment: string): Promise<string> {
  if (!WEBAPP_URL || !SECRET) throw new Error('Google Sheets is not configured.');
  const res = await fetch(WEBAPP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: SECRET, action: 'sheetUrl', segment }),
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`sheets_http_${res.status}`);
  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; url?: string } | null;
  if (!data?.ok || !data.url) {
    if (data?.error === 'bad_request') throw new Error('Apps Script is out of date — paste the latest Code.gs and deploy a new version.');
    throw new Error(data?.error ?? 'Unexpected response from Google Sheets.');
  }
  return data.url;
}

export type PreregTeam = Record<string, string>;
export interface PreregResult { team: PreregTeam | null; bkash: string; bkashFull: boolean }

async function callScript<T extends { ok?: boolean; error?: string }>(payload: Record<string, unknown>, timeout = 20_000): Promise<T> {
  if (!WEBAPP_URL || !SECRET) throw new Error('not_configured');
  const res = await fetch(WEBAPP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: SECRET, ...payload }),
    redirect: 'follow',
    cache: 'no-store',
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`sheets_http_${res.status}`);
  const data = (await res.json().catch(() => null)) as T | null;
  if (!data?.ok) throw new Error(data?.error === 'bad_request' ? 'script_out_of_date' : data?.error ?? 'sheets_error');
  return data;
}

/**
 * IUPC final registration: a team's pre-registration (needs the leader's email to match) + its bKash number.
 * `listed` = the team is on the selected team list: it gets a bKash number even without a pre-registration.
 */
export async function getPrereg(team: string, institution: string, email: string, listed = false): Promise<PreregResult> {
  const data = await callScript<{ ok?: boolean; error?: string; found?: boolean; team?: PreregTeam; bkash?: string; bkashFull?: boolean }>({ action: 'getPrereg', team, institution, email, listed });
  return { team: data.found && data.team ? data.team : null, bkash: data.bkash ?? '', bkashFull: !!data.bkashFull };
}

export interface SheetRows { headers: string[]; rows: { n: number; cells: string[] }[] }
export interface AllRows { sheets: Record<string, SheetRows>; assignments: string[][] }

/** Admin: every row of these sheets (full columns — admin only!) + bKash assignments. */
export async function listRows(sheets: string[]): Promise<AllRows> {
  const data = await callScript<{ ok?: boolean; error?: string } & Partial<AllRows>>({ action: 'listRows', sheets }, 45_000);
  if (!data.sheets) throw new Error('script_out_of_date');
  return { sheets: data.sheets, assignments: data.assignments ?? [] };
}

/** Admin: set one row's Status in its sheet. */
export async function setRowStatus(p: { sheet: string; row: number; team: string; institution: string; status: string }): Promise<void> {
  await callScript({ action: 'setStatus', ...p });
}
