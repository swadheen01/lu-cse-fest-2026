'use client';

/**
 * Admin dashboard data — real registrations from the Google Sheets
 * (GET /api/admin/registrations, admin cookie only). Status changes are written
 * back to the sheet's Status column (POST /api/admin/registrations).
 * No demo data.
 */

export type TeamStatus = 'prereg' | 'shortlist' | 'registered' | 'payment_pending' | 'confirmed' | 'rejected';

/** Status values written to the sheet (same list as STATUS_VALUES in Code.gs). */
export const SHEET_STATUSES = ['Pre-Registered', 'Shortlisted', 'Registered', 'Payment Pending', 'Confirmed', 'Rejected'] as const;
export type SheetStatus = (typeof SHEET_STATUSES)[number];

export interface AdminTeam {
  id: string; // "<sheet>:<row>"
  sheet: string;
  row: number;
  segmentSlug: string;
  segment: string;
  teamName: string;
  /** IUPC final: the name the team asked for ("New Team Name" column), if it changed it. */
  newName: string;
  institution: string;
  leaderName: string;
  leaderPhone: string;
  leaderEmail: string;
  /** Exactly as in the sheet (committee may type its own wording). */
  statusText: string;
  status: TeamStatus;
  fee: string;
  payment?: { method: string; sender: string; trxId: string; paidTo: string };
  submittedAt: string;
  members: number;
}

export interface Assignment { team: string; institution: string; number: string; at: string }

export const STATUS_LABELS: Record<TeamStatus, string> = {
  prereg: 'Pre-Registered',
  shortlist: 'Shortlisted',
  registered: 'Registered',
  payment_pending: 'Payment Pending',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
};

export const STATUS_COLORS: Record<TeamStatus, string> = {
  prereg: '#94A3B8',
  shortlist: '#38BDF8',
  registered: '#A855F7',
  payment_pending: '#F5A623',
  confirmed: '#10B981',
  rejected: '#E8431A',
};

export function statusKey(s: string): TeamStatus {
  const t = s.toLowerCase();
  if (/reject|cancel|invalid/.test(t)) return 'rejected';
  if (/confirm|verified|paid/.test(t)) return 'confirmed';
  if (/pending/.test(t)) return 'payment_pending';
  if (/shortlist|slot/.test(t)) return 'shortlist';
  if (/pre-?reg/.test(t)) return 'prereg';
  return 'registered';
}

/** Phone numbers saved before the sheet fix lost their leading 0. */
export const fixPhone = (v: string) => {
  const s = v.replace(/^'/, '').trim();
  return /^1[3-9]\d{8}$/.test(s) ? `0${s}` : s;
};

interface SheetRows { headers: string[]; rows: { n: number; cells: string[] }[] }

function toTeam(sheet: string, label: string, headers: string[], n: number, cells: string[]): AdminTeam {
  const rec: Record<string, string> = {};
  headers.forEach((h, i) => { if (h) rec[h] = (cells[i] ?? '').replace(/^'/, '').trim(); });
  const first = (...keys: string[]) => keys.map((k) => rec[k]).find((v) => v) ?? '';
  const match = (re: RegExp, not?: RegExp) => headers.find((h) => re.test(h) && !(not && not.test(h)) && rec[h]) ?? '';
  const leaderNameKey = match(/^(member 1|captain|leader|player 1)?.*name$/i, /team|coach|institution|university/i);
  const phoneKey = match(/whatsapp|phone|mobile|contact/i, /coach|sender|paid/i);
  const emailKey = match(/email/i, /coach|sent/i);
  const trxId = first('TrxID', 'Transaction ID', 'payment.trxId');
  const statusText = rec['Status'] || '';
  return {
    id: `${sheet}:${n}`,
    sheet,
    row: n,
    segmentSlug: sheet,
    segment: label,
    teamName: rec['Team Name'] || '—',
    newName: rec['New Team Name'] || '',
    institution: rec['Institution'] || '—',
    leaderName: first('Member 1 Name', 'Team Leader Name') || (leaderNameKey ? rec[leaderNameKey] : '') || '—',
    leaderPhone: fixPhone(first('Member 1 WhatsApp', 'Team Leader WhatsApp') || (phoneKey ? rec[phoneKey] : '')) || '—',
    leaderEmail: first('Member 1 Email') || (emailKey ? rec[emailKey] : ''),
    statusText: statusText || '—',
    status: statusKey(statusText),
    fee: first('Amount', 'Fee') || '—',
    payment: trxId
      ? {
          method: first('Payment Method', 'payment.method') || 'bKash',
          sender: fixPhone(first('Sender Number', 'payment.sender')),
          trxId: trxId.toUpperCase(),
          paidTo: fixPhone(first('Paid To')),
        }
      : undefined,
    submittedAt: rec['Submitted At'] || '',
    members: headers.filter((h) => /^(member|player|substitute) \d+ name$/i.test(h) && rec[h]).length || 1,
  };
}

/** Loads every registration. `labels`: sheet name → segment label shown in admin. */
export async function loadAdminData(labels: Record<string, string>): Promise<{ teams: AdminTeam[]; assignments: Assignment[] }> {
  const res = await fetch('/api/admin/registrations', { cache: 'no-store' });
  const data = (await res.json().catch(() => ({}))) as { sheets?: Record<string, SheetRows>; assignments?: string[][]; error?: string };
  if (!res.ok || !data.sheets) throw new Error(data.error ?? 'Could not load registrations.');
  const teams: AdminTeam[] = [];
  for (const [sheet, { headers, rows }] of Object.entries(data.sheets)) {
    for (const r of rows) teams.push(toTeam(sheet, labels[sheet] ?? sheet, headers, r.n, r.cells));
  }
  // Newest first ("Submitted At" is "24/12/2026, 10:15:30" — en-GB, Dhaka time)
  const time = (t: AdminTeam) => {
    const m = t.submittedAt.match(/(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    return m ? Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] ?? 0)) : 0;
  };
  teams.sort((a, b) => time(b) - time(a) || b.row - a.row);
  const assignments = (data.assignments ?? []).map(([team = '', institution = '', number = '', at = '']) => ({ team, institution, number: fixPhone(number), at }));
  return { teams, assignments };
}

/** Writes the Status cell of one row in its sheet. */
export async function saveStatus(t: AdminTeam, status: SheetStatus): Promise<void> {
  const res = await fetch('/api/admin/registrations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sheet: t.sheet, row: t.row, team: t.teamName, institution: t.institution, status }),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(data.error ?? 'Could not update the sheet.');
}

/** Parse "BDT 6,000" → 6000. */
export function feeToNumber(fee: string): number {
  const n = Number(fee.replace(/[^0-9]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function formatBDT(n: number): string {
  // South-Asian digit grouping (e.g. 1,24,000)
  return `BDT ${n.toLocaleString('en-IN')}`;
}

export function teamsToCsv(teams: AdminTeam[]): string {
  const header = ['Segment', 'Team Name', 'New Team Name', 'Institution', 'Leader', 'Phone', 'Email', 'Status', 'Amount', 'Paid To', 'Sender', 'TrxID', 'Submitted'];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = teams.map((t) =>
    [t.segment, t.teamName, t.newName, t.institution, t.leaderName, t.leaderPhone, t.leaderEmail, t.statusText, t.fee, t.payment?.paidTo ?? '', t.payment?.sender ?? '', t.payment?.trxId ?? '', t.submittedAt]
      .map(esc)
      .join(','),
  );
  return [header.map(esc).join(','), ...rows].join('\n');
}
