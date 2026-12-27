import type { IupcTeamInfo } from '@/lib/data';

/**
 * IUPC final registration: combine a team's pre-registration (Google Sheet) with the
 * details its university confirmed (selected team list, Admin → Selected Teams CSV).
 * Server only — the result goes to the team that loads it, never into page data.
 */

type Member = IupcTeamInfo['members'][number];
type Coach = IupcTeamInfo['coach'];

const emptyMember = (): Member => ({ name: '', email: '', whatsapp: '', tshirt: '', cf: '' });
const emptyCoach = (): Coach => ({ name: '', designation: '', email: '', whatsapp: '' });
/** "Md. Atikur Rahman" and "MD Atikur Rahman" are the same person */
const nameKey = (v: string) => v.toLowerCase().replace(/\bmd\b\.?/g, '').replace(/[^a-z]/g, '');
const mailKey = (v: string) => v.trim().toLowerCase();
const hasAny = (o: object) => Object.values(o).some(Boolean);
/** List value wins; empty list fields are filled from the pre-registration. */
function fill<T extends object>(list: T, pre: T): T {
  const out = { ...list };
  for (const k of Object.keys(pre) as (keyof T)[]) if (!out[k]) out[k] = pre[k];
  return out;
}
const samePerson = (a: { name: string; email: string }, b: { name: string; email: string }) =>
  (!!a.name && !!b.name && nameKey(a.name) === nameKey(b.name)) || (!!a.email && !!b.email && mailKey(a.email) === mailKey(b.email));

/** Pre-registration sheet columns → team info. */
export function fromPrereg(t: Record<string, string> | null): IupcTeamInfo | null {
  if (!t) return null;
  const g = (k: string) => (t[k] ?? '').trim();
  return {
    coach: { name: g('Coach Name'), designation: g('Coach Designation'), email: g('Coach Email'), whatsapp: g('Coach WhatsApp') },
    members: [1, 2, 3].map((n) => ({
      name: g(`Member ${n} Name`),
      email: g(`Member ${n} Email`),
      whatsapp: g(`Member ${n} WhatsApp`),
      tshirt: g(`Member ${n} T-shirt`),
      cf: g(`Member ${n} Codeforces`),
    })),
  };
}

/**
 * The confirmed list decides who is in the team. A listed member is matched with the
 * pre-registered one by name or email and only their empty fields are filled from it,
 * so a replaced member never gets the old member's phone or email.
 */
export function mergeTeam(list: IupcTeamInfo | undefined, pre: IupcTeamInfo | null): IupcTeamInfo {
  const pad = (m: Member[]) => [...m, emptyMember(), emptyMember(), emptyMember()].slice(0, 3);
  if (!list) return pre ? { coach: pre.coach, members: pad(pre.members) } : { coach: emptyCoach(), members: pad([]) };
  if (!pre) return { coach: list.coach, members: pad(list.members) };

  const listed = list.members.filter(hasAny);
  let members: Member[];
  if (!listed.length) members = pre.members;
  else {
    const used = new Set<number>();
    members = listed.map((lm) => {
      const i = pre.members.findIndex((pm, j) => !used.has(j) && samePerson(lm, pm));
      if (i < 0) return lm;
      used.add(i);
      return fill(lm, pre.members[i]);
    });
  }
  // Same coach (or no coach name on the list) → fill the gaps; a different coach → list only
  const coach = !list.coach.name || samePerson(list.coach, pre.coach) ? fill(list.coach, pre.coach) : list.coach;
  return { coach, members: pad(members) };
}

/** Without a matching email: names, designation, T-shirt and Codeforces only — no emails or phones. */
export function withoutContacts(info: IupcTeamInfo): IupcTeamInfo {
  return {
    coach: { ...info.coach, email: '', whatsapp: '' },
    members: info.members.map((m) => ({ ...m, email: '', whatsapp: '' })),
  };
}

/** Every email on the confirmed list (coach + members). */
export const teamEmails = (info: IupcTeamInfo | undefined) =>
  info ? [info.coach.email, ...info.members.map((m) => m.email)].filter(Boolean).map(mailKey) : [];

export const isEmpty = (info: IupcTeamInfo) => !hasAny(info.coach) && !info.members.some(hasAny);

/** Team info → the column names the final registration form reads. */
export function toFields(info: IupcTeamInfo): Record<string, string> {
  const out: Record<string, string> = {
    'Coach Name': info.coach.name,
    'Coach Designation': info.coach.designation,
    'Coach Email': info.coach.email,
    'Coach WhatsApp': info.coach.whatsapp,
  };
  info.members.slice(0, 3).forEach((m, i) => {
    const n = i + 1;
    out[`Member ${n} Name`] = m.name;
    out[`Member ${n} Email`] = m.email;
    out[`Member ${n} WhatsApp`] = m.whatsapp;
    out[`Member ${n} T-shirt`] = m.tshirt;
    out[`Member ${n} Codeforces`] = m.cf;
  });
  return out;
}
