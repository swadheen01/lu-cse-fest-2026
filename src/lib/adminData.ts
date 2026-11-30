'use client';

/**
 * Admin dashboard data layer (TEMPORARY).
 * Combines seeded demo records with any registrations submitted from this
 * browser (saved by the /register/* forms as `team_<ID>` in localStorage).
 * Swap `loadTeams` / `updateTeamStatus` for Supabase queries later — the
 * shapes mirror the `teams` table in CLAUDE.md §8.
 */

export type TeamStatus = 'prereg' | 'shortlist' | 'payment_pending' | 'confirmed' | 'rejected';

export interface AdminTeam {
  id: string;
  segmentSlug: string;
  segment: string;
  teamName: string;
  institution: string;
  leaderName: string;
  leaderPhone: string;
  status: TeamStatus;
  fee: string;
  payment?: { method: string; sender: string; trxId: string };
  submittedAt: string;
  members: number;
  source: 'demo' | 'local';
}

export interface VolunteerApp {
  id: string;
  name: string;
  type: 'lu_volunteer' | 'campus_ambassador';
  institution: string;
  committee: string;
  phone: string;
  status: 'pending' | 'approved' | 'rejected';
}

export const STATUS_LABELS: Record<TeamStatus, string> = {
  prereg: 'Pre-Registered',
  shortlist: 'Shortlisted',
  payment_pending: 'Payment Pending',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
};

export const STATUS_COLORS: Record<TeamStatus, string> = {
  prereg: '#94A3B8',
  shortlist: '#38BDF8',
  payment_pending: '#F5A623',
  confirmed: '#10B981',
  rejected: '#E8431A',
};

export const SEGMENT_OPTIONS = [
  { slug: 'iupc', label: 'IUPC' },
  { slug: 'poster-presentation', label: 'Poster Presentation' },
  { slug: 'pubg-mobile', label: 'PUBG Mobile' },
  { slug: 'fifa', label: 'FIFA Tournament' },
  { slug: 'efootball', label: 'eFootball' },
  { slug: 'fifa-open-challenge', label: 'FIFA Open Challenge' },
  { slug: 'festival-arena', label: 'Festival Arena' },
  { slug: 'outdoor-games', label: 'Festival Arena' },
];

const DEMO_TEAMS: AdminTeam[] = [
  { id: 'LU27-IUPC-4821', segmentSlug: 'iupc', segment: 'IUPC', teamName: 'Null Pointers', institution: 'SUST', leaderName: 'Sabbir Ahmed', leaderPhone: '+880 1711-000101', status: 'confirmed', fee: 'BDT 6,000', payment: { method: 'bKash', sender: '01711000101', trxId: 'BK7H2K9QXA' }, submittedAt: '2027-01-03', members: 3, source: 'demo' },
  { id: 'LU27-IUPC-4822', segmentSlug: 'iupc', segment: 'IUPC', teamName: 'Bit Wizards', institution: 'KUET', leaderName: 'Tahsin Reza', leaderPhone: '+880 1711-000102', status: 'payment_pending', fee: 'BDT 6,000', payment: { method: 'Nagad', sender: '01811000102', trxId: 'NG93KD02LP' }, submittedAt: '2027-01-04', members: 3, source: 'demo' },
  { id: 'LU27-IUPC-4823', segmentSlug: 'iupc', segment: 'IUPC', teamName: 'Segfault Kings', institution: 'RUET', leaderName: 'Mahir Hasan', leaderPhone: '+880 1711-000103', status: 'shortlist', fee: 'BDT 5,000', submittedAt: '2027-01-05', members: 3, source: 'demo' },
  { id: 'LU27-IUPC-4824', segmentSlug: 'iupc', segment: 'IUPC', teamName: 'Team Compiler', institution: 'Leading University', leaderName: 'Rafiq Uddin', leaderPhone: '+880 1711-000104', status: 'prereg', fee: 'BDT 6,000', submittedAt: '2027-01-06', members: 3, source: 'demo' },
  { id: 'LU27-IUPC-4825', segmentSlug: 'iupc', segment: 'IUPC', teamName: 'Runtime Errors', institution: 'NSU', leaderName: 'Nayeem Khan', leaderPhone: '+880 1711-000105', status: 'prereg', fee: 'BDT 5,000', submittedAt: '2027-01-07', members: 3, source: 'demo' },
  { id: 'LU27-IUPC-4826', segmentSlug: 'iupc', segment: 'IUPC', teamName: 'Stack Overflow FC', institution: 'BUET', leaderName: 'Ishraq Islam', leaderPhone: '+880 1711-000106', status: 'payment_pending', fee: 'BDT 5,000', payment: { method: 'bKash', sender: '01911000106', trxId: 'BK1M8Z4WTR' }, submittedAt: '2027-01-08', members: 3, source: 'demo' },
  { id: 'LU-POSTER-310442', segmentSlug: 'poster-presentation', segment: 'Poster Presentation', teamName: 'Edge Vision', institution: 'MU Sylhet', leaderName: 'Nusrat Jahan', leaderPhone: '+880 1711-000201', status: 'payment_pending', fee: 'BDT 1,000', payment: { method: 'bKash', sender: '01711000201', trxId: 'BK5P0Q2NNE' }, submittedAt: '2027-01-09', members: 2, source: 'demo' },
  { id: 'LU-POSTER-310443', segmentSlug: 'poster-presentation', segment: 'Poster Presentation', teamName: 'AgriSense IoT', institution: 'SAU', leaderName: 'Fardin Alam', leaderPhone: '+880 1711-000202', status: 'confirmed', fee: 'BDT 1,000', payment: { method: 'Nagad', sender: '01611000202', trxId: 'NG22JD81AA' }, submittedAt: '2027-01-10', members: 3, source: 'demo' },
  { id: 'LU-PUBG-552190', segmentSlug: 'pubg-mobile', segment: 'PUBG Mobile', teamName: 'Surma Snipers', institution: 'Leading University', leaderName: 'Rafi Kabir', leaderPhone: '+880 1711-000301', status: 'confirmed', fee: 'BDT 400', payment: { method: 'bKash', sender: '01711000301', trxId: 'BK9Q7W3EXT' }, submittedAt: '2027-01-11', members: 5, source: 'demo' },
  { id: 'LU-PUBG-552191', segmentSlug: 'pubg-mobile', segment: 'PUBG Mobile', teamName: 'Tea Garden Titans', institution: 'SUST', leaderName: 'Arif Hossain', leaderPhone: '+880 1711-000302', status: 'payment_pending', fee: 'BDT 400', payment: { method: 'Nagad', sender: '01511000302', trxId: 'NG77LL20QZ' }, submittedAt: '2027-01-12', members: 4, source: 'demo' },
  { id: 'LU-FIFA-701233', segmentSlug: 'fifa', segment: 'FIFA Tournament', teamName: 'Surma Strikers', institution: 'MU Sylhet', leaderName: 'Tanvir Ahmed', leaderPhone: '+880 1711-000401', status: 'confirmed', fee: 'BDT 500', payment: { method: 'bKash', sender: '01711000401', trxId: 'BK3R6T8YUI' }, submittedAt: '2027-01-12', members: 5, source: 'demo' },
  { id: 'LU-EFB-801344', segmentSlug: 'efootball', segment: 'eFootball', teamName: 'Fahim (FS_Ronin)', institution: 'Leading University', leaderName: 'Fahim Shahriar', leaderPhone: '+880 1711-000501', status: 'payment_pending', fee: 'BDT 100', payment: { method: 'bKash', sender: '01711000501', trxId: 'BK0O9I8U7Y' }, submittedAt: '2027-01-13', members: 1, source: 'demo' },
];

export const DEMO_VOLUNTEERS: VolunteerApp[] = [
  { id: 'VOL-001', name: 'Ayesha Siddika', type: 'lu_volunteer', institution: 'Leading University', committee: 'Reception & Registration', phone: '+880 1712-000001', status: 'pending' },
  { id: 'VOL-002', name: 'Mehedi Hasan', type: 'lu_volunteer', institution: 'Leading University', committee: 'Lab & System Support', phone: '+880 1712-000002', status: 'approved' },
  { id: 'VOL-003', name: 'Sumaiya Akter', type: 'lu_volunteer', institution: 'Leading University', committee: 'Media', phone: '+880 1712-000003', status: 'pending' },
  { id: 'CA-001', name: 'Imran Chowdhury', type: 'campus_ambassador', institution: 'SUST', committee: 'Campus Ambassador', phone: '+880 1712-000004', status: 'pending' },
  { id: 'CA-002', name: 'Tasnim Rahman', type: 'campus_ambassador', institution: 'CUET', committee: 'Campus Ambassador', phone: '+880 1712-000005', status: 'approved' },
];

const STATUS_OVERRIDES_KEY = 'lu-admin-status-overrides';

function readOverrides(): Record<string, TeamStatus> {
  try {
    return JSON.parse(localStorage.getItem(STATUS_OVERRIDES_KEY) || '{}');
  } catch {
    return {};
  }
}

function labelFor(slug: string, fallback: string) {
  return SEGMENT_OPTIONS.find((s) => s.slug === slug)?.label ?? fallback;
}

/** Registrations submitted from the public forms in this browser. */
function loadLocalSubmissions(): AdminTeam[] {
  const out: AdminTeam[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith('team_')) continue;
    try {
      const r = JSON.parse(localStorage.getItem(key) || '{}');
      const contestants: { name?: string; phone?: string }[] = Array.isArray(r.contestants) ? r.contestants : [];
      const leader = r.captain ?? contestants[0] ?? {};
      out.push({
        id: r.id ?? key.slice(5),
        segmentSlug: r.slug ?? 'unknown',
        segment: labelFor(r.slug, r.segment ?? 'Unknown'),
        teamName: r.teamName ?? '—',
        institution: r.university ?? r.institution ?? '—',
        leaderName: leader.name || '—',
        leaderPhone: leader.phone || '—',
        status: (r.status as TeamStatus) ?? 'prereg',
        fee: typeof r.entryFee === 'string' ? r.entryFee.split(' / ')[0] : '—',
        payment: r.payment?.trxId ? r.payment : undefined,
        submittedAt: r.submittedAt ?? '—',
        members: contestants.length,
        source: 'local',
      });
    } catch {
      /* ignore malformed entries */
    }
  }
  return out;
}

export function loadTeams(): AdminTeam[] {
  const overrides = readOverrides();
  return [...loadLocalSubmissions(), ...DEMO_TEAMS].map((t) =>
    overrides[t.id] ? { ...t, status: overrides[t.id] } : t,
  );
}

export function updateTeamStatus(id: string, status: TeamStatus) {
  const overrides = readOverrides();
  overrides[id] = status;
  localStorage.setItem(STATUS_OVERRIDES_KEY, JSON.stringify(overrides));
  // Keep the participant-facing record (used by /dashboard) in sync
  const raw = localStorage.getItem(`team_${id}`);
  if (raw) {
    try {
      localStorage.setItem(`team_${id}`, JSON.stringify({ ...JSON.parse(raw), status }));
    } catch {
      /* ignore */
    }
  }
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
  const header = ['Team ID', 'Segment', 'Team Name', 'Institution', 'Leader', 'Phone', 'Status', 'Fee', 'Payment Method', 'TrxID', 'Submitted'];
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = teams.map((t) =>
    [t.id, t.segment, t.teamName, t.institution, t.leaderName, t.leaderPhone, STATUS_LABELS[t.status], t.fee, t.payment?.method ?? '', t.payment?.trxId ?? '', t.submittedAt]
      .map(esc)
      .join(','),
  );
  return [header.map(esc).join(','), ...rows].join('\n');
}
