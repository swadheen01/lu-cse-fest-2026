'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from '@/components/AppLink';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  Download,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  blankSegment,
  photoSrc,
  slugify,
  teamKey,
  segmentHref,
  type Segment,
  type SiteContent,
  type SegmentCategory,
  type RegistrationMode,
  type RegistrationStatus,
  type IupcSlots,
  type IupcSlotRow,
  type IupcWaiting,
  type IupcWaitingRow,
  type IupcSelected,
  type IupcSelectedRow,
  type IupcTeamInfo,
} from '@/lib/data';

// Segments with hand-built pages: their slug must not change.
const LOCKED_SLUGS = new Set(['iupc', 'poster-presentation', 'fifa', 'efootball']);

type Section = 'fest' | 'segments' | 'timeline' | 'marquee' | 'committee' | 'shuttle';
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'fest', label: 'Fest & IUPC' },
  { id: 'segments', label: 'Segments' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'marquee', label: 'Marquee' },
  { id: 'committee', label: 'LUCC Committee' },
  { id: 'shuttle', label: 'Shuttle' },
];

// ── Small form primitives ───────────────────────────────────────────────────
const inputCls =
  'w-full px-3 py-2 rounded-lg bg-[#0D0F1A] border border-slate-700 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/15';

function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1">{label}</span>
      {children}
      {hint && <span className="block mt-1 text-[10px] text-slate-500">{hint}</span>}
    </label>
  );
}

function Text({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  return <input {...rest} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} ${rest.className ?? ''}`} />;
}

function Num({ value, onChange, min = 0, max }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return <input type="number" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className={`${inputCls} font-mono`} />;
}

function Select<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)} className={inputCls}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors ${checked ? 'bg-[#F5A623]' : 'bg-slate-700'}`}
      >
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
      <span className="text-xs text-slate-300">{label}</span>
    </label>
  );
}

function Card({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="rounded-2xl p-5 bg-[#111827] border border-slate-800">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="text-sm font-bold text-white font-display">{title}</h3>
        {actions}
      </div>
      {children}
    </section>
  );
}

const iconBtn = 'p-1.5 rounded-md border border-slate-700 text-slate-400 hover:text-[#F5A623] hover:border-[#F5A623] disabled:opacity-30 disabled:hover:text-slate-400 disabled:hover:border-slate-700';

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

// ── Main editor ─────────────────────────────────────────────────────────────
export default function ContentEditor() {
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [section, setSection] = useState<Section>('segments');
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState<{ kind: 'idle' | 'saving' | 'ok' | 'error'; msg?: string }>({ kind: 'idle' });
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const load = useCallback(() => {
    fetch('/api/admin/content', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data: SiteContent) => {
        setSaved(data);
        setDraft(structuredClone(data));
        setLoadError(null);
      })
      .catch((e: Error) => setLoadError(e.message));
  }, []);

  useEffect(load, [load]);

  const dirty = useMemo(() => !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved), [draft, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = (fn: (d: SiteContent) => void) =>
    setDraft((d) => {
      if (!d) return d;
      const next = structuredClone(d);
      fn(next);
      return next;
    });

  const save = async () => {
    if (!draft) return;
    setStatus({ kind: 'saving' });
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (res.status === 401 || res.status === 503) {
        setStatus({ kind: 'error', msg: data.error ?? 'Session expired — sign out and sign in again.' });
        return;
      }
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setSaved(data);
      setDraft(structuredClone(data));
      setStatus({ kind: 'ok', msg: 'Saved — the public site updates on next page load.' });
    } catch (e) {
      setStatus({ kind: 'error', msg: e instanceof Error ? e.message : 'Save failed.' });
    }
  };

  if (loadError) {
    return (
      <div className="rounded-2xl p-8 border border-[#E8431A]/40 bg-[#E8431A]/10 text-sm text-[#FCA5A5]">
        Could not load site content ({loadError}). <button onClick={load} className="underline">Retry</button>
      </div>
    );
  }
  if (!draft) {
    return (
      <div className="flex items-center gap-3 text-sm text-slate-400 font-mono"><Loader2 size={16} className="animate-spin" /> Loading content…</div>
    );
  }

  const seg = draft.segments[selected];

  return (
    <div className="space-y-5">
      {/* ── Save bar ── */}
      <div className="sticky top-[64px] lg:top-[72px] z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-[#0D0F1A]/95 backdrop-blur-xl border-b border-slate-800 flex flex-wrap items-center gap-3">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold ${section === s.id ? 'bg-[#F5A623] text-[#0D0F1A]' : 'bg-[#161D2E] text-slate-300 border border-slate-800 hover:border-slate-600'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {status.kind === 'ok' && <span className="hidden md:flex items-center gap-1.5 text-xs text-[#10B981]"><CheckCircle2 size={14} /> {status.msg}</span>}
          {status.kind === 'error' && <span className="flex items-center gap-1.5 text-xs text-[#FCA5A5]"><AlertCircle size={14} /> {status.msg}</span>}
          {dirty && <span className="text-[11px] font-mono text-[#F5A623]">Unsaved changes</span>}
          <button onClick={() => saved && setDraft(structuredClone(saved))} disabled={!dirty} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 disabled:opacity-40">
            <RotateCcw size={13} /> Discard
          </button>
          <button onClick={save} disabled={!dirty || status.kind === 'saving'} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono font-bold text-[#0D0F1A] disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#F5A623,#E8431A)' }}>
            {status.kind === 'saving' ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save & Publish
          </button>
        </div>
      </div>

      {saved?.updatedAt && <p className="text-[11px] font-mono text-slate-500">Last published {new Date(saved.updatedAt).toLocaleString()}</p>}

      {/* ── Fest & IUPC ── */}
      {section === 'fest' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <Card title="Fest Details">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Fest name"><Text value={draft.fest.name} onChange={(v) => update((d) => { d.fest.name = v; })} /></Field>
              <Field label="Year"><Num value={draft.fest.year} min={2000} max={2100} onChange={(v) => update((d) => { d.fest.year = v; })} /></Field>
              <Field label="Tagline" className="sm:col-span-2"><Text value={draft.fest.tagline} onChange={(v) => update((d) => { d.fest.tagline = v; })} /></Field>
              <Field label="Dates label" hint="Shown in hero & menus"><Text value={draft.fest.datesLabel} onChange={(v) => update((d) => { d.fest.datesLabel = v; })} /></Field>
              <Field label="Countdown target" hint="ISO date-time, e.g. 2027-01-28T09:00:00+06:00"><Text value={draft.fest.festDateISO} onChange={(v) => update((d) => { d.fest.festDateISO = v; })} className="font-mono" /></Field>
              <Field label="Venue name"><Text value={draft.fest.venueName} onChange={(v) => update((d) => { d.fest.venueName = v; })} /></Field>
              <Field label="Venue address"><Text value={draft.fest.venueAddress} onChange={(v) => update((d) => { d.fest.venueAddress = v; })} /></Field>
            </div>
          </Card>
          <Card title="Headline Numbers">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Total prize pool" hint="BDT only, e.g. BDT 2,50,000+"><Text value={draft.fest.totalPrizePool} onChange={(v) => update((d) => { d.fest.totalPrizePool = v; })} className="font-mono" /></Field>
              <Field label="Universities"><Text value={draft.fest.universities} onChange={(v) => update((d) => { d.fest.universities = v; })} /></Field>
              <Field label="Participants"><Text value={draft.fest.participants} onChange={(v) => update((d) => { d.fest.participants = v; })} /></Field>
            </div>
          </Card>
          <Card title="IUPC Settings">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Fee without coach (BDT)"><Num value={draft.iupc.feeWithoutCoach} onChange={(v) => update((d) => { d.iupc.feeWithoutCoach = v; })} /></Field>
              <Field label="Fee with coach (BDT)"><Num value={draft.iupc.feeWithCoach} onChange={(v) => update((d) => { d.iupc.feeWithCoach = v; })} /></Field>
              <Field label="Active phase" hint="Final registration opens when this is Phase 2 AND the IUPC segment's registration is Open">
                <Select
                  value={draft.iupc.activePhase}
                  onChange={(v) => update((d) => { d.iupc.activePhase = v; })}
                  options={[{ value: 'prereg', label: 'Phase 1 — Pre-Registration' }, { value: 'registration', label: 'Phase 2 — Final Registration & Payment' }]}
                />
              </Field>
              <Field label="Slot allocation date" hint="Follows Timeline → “IUPC Slot Allocation” — change it there"><Text value={draft.iupc.slotPublication} disabled onChange={(v) => update((d) => { d.iupc.slotPublication = v; })} className="disabled:opacity-50" /></Field>
              <Field label="Presented by (shows “Phitron Presents”; empty = hidden)"><Text value={draft.iupc.poweredBy} onChange={(v) => update((d) => { d.iupc.poweredBy = v; })} /></Field>
              <Field label="Problem setters & judges (empty = to be announced)"><Text value={draft.iupc.judge} onChange={(v) => update((d) => { d.iupc.judge = v; })} /></Field>
              <Field label="Rulebook link (empty = hidden; e.g. /rules/LU-IUPC-2027-Rulebook.pdf)"><Text value={draft.iupc.rulebookUrl} onChange={(v) => update((d) => { d.iupc.rulebookUrl = v; })} /></Field>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Pre-registration guidelines (page 1)</span>
                <AddBtn onClick={() => update((d) => { d.iupc.guidelines.push(''); })} />
              </div>
              <div className="space-y-2">
                {draft.iupc.guidelines.map((g, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Text value={g} onChange={(v) => update((d) => { d.iupc.guidelines[i] = v; })} />
                    <RowActions i={i} len={draft.iupc.guidelines.length} onMove={(to) => update((d) => { d.iupc.guidelines = move(d.iupc.guidelines, i, to); })} onRemove={() => update((d) => { d.iupc.guidelines.splice(i, 1); })} />
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <div className="xl:col-span-2">
            <SlotAllocationCard slots={draft.iupc.slots} slotDate={draft.iupc.slotPublication} update={(fn) => update((d) => { fn(d.iupc.slots); })} />
          </div>
          <div className="xl:col-span-2">
            <WaitingListCard waiting={draft.iupc.waiting} slots={draft.iupc.slots.rows} update={(fn) => update((d) => { fn(d.iupc.waiting); })} />
          </div>
          <div className="xl:col-span-2">
            <SelectedTeamsCard selected={draft.iupc.selected} slots={draft.iupc.slots.rows} update={(fn) => update((d) => { fn(d.iupc.selected); })} />
          </div>
          <div className="xl:col-span-2">
            <BkashNumbersCard
              numbers={draft.iupc.bkashNumbers}
              perNumber={draft.iupc.teamsPerNumber}
              teams={draft.iupc.slots.rows.reduce((n, r) => n + (r.slots || 0), 0)}
              onNumbers={(list) => update((d) => { d.iupc.bkashNumbers = list; })}
              onPer={(v) => update((d) => { d.iupc.teamsPerNumber = v; })}
            />
          </div>
          <Card title="Contact & Social">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Email"><Text type="email" value={draft.fest.contactEmail} onChange={(v) => update((d) => { d.fest.contactEmail = v; })} /></Field>
              <Field label="Phone"><Text value={draft.fest.contactPhone} onChange={(v) => update((d) => { d.fest.contactPhone = v; })} /></Field>
              <Field label="Facebook URL"><Text value={draft.fest.socials.facebook} onChange={(v) => update((d) => { d.fest.socials.facebook = v; })} /></Field>
              <Field label="Discord URL"><Text value={draft.fest.socials.discord} onChange={(v) => update((d) => { d.fest.socials.discord = v; })} /></Field>
              <Field label="Instagram URL" className="sm:col-span-2"><Text value={draft.fest.socials.instagram} onChange={(v) => update((d) => { d.fest.socials.instagram = v; })} /></Field>
            </div>
          </Card>

          <Card title="About LUCC (About page)">
            <Field label="About text" hint="Shown on the About page. Leave a blank line between paragraphs.">
              <textarea
                rows={6}
                value={draft.fest.aboutLucc}
                onChange={(e) => { const v = e.target.value; update((d) => { d.fest.aboutLucc = v; }); }}
                className={`${inputCls} leading-relaxed`}
              />
            </Field>
          </Card>
        </div>
      )}

      {/* ── Segments ── */}
      {section === 'segments' && (
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5">
          <div className="space-y-2">
            {draft.segments.map((s, i) => (
              <div
                key={`${s.slug}-${i}`}
                className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer ${i === selected ? 'border-[#F5A623]/60 bg-[#F5A623]/[0.07]' : 'border-slate-800 bg-[#111827] hover:border-slate-700'}`}
                onClick={() => { setSelected(i); setConfirmDelete(null); }}
              >
                <span className="text-lg">{s.emoji}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-white truncate">{s.shortTitle || s.title}</span>
                  <span className="block text-[10px] font-mono text-slate-500 truncate">/{s.slug} · <span className={s.registrationStatus === 'open' ? 'text-emerald-400' : s.registrationStatus === 'closed' ? 'text-slate-400' : 'text-[#F5A623]'}>{s.registrationStatus === 'open' ? 'Open' : s.registrationStatus === 'closed' ? 'Closed' : 'Coming soon'}</span>{!s.announced && <span className="text-slate-400"> · Hidden</span>}</span>
                </span>
                <button type="button" aria-label="Move up" className={iconBtn} disabled={i === 0} onClick={(e) => { e.stopPropagation(); update((d) => { d.segments = move(d.segments, i, i - 1); }); setSelected(i - 1); }}>
                  <ArrowUp size={12} />
                </button>
                <button type="button" aria-label="Move down" className={iconBtn} disabled={i === draft.segments.length - 1} onClick={(e) => { e.stopPropagation(); update((d) => { d.segments = move(d.segments, i, i + 1); }); setSelected(i + 1); }}>
                  <ArrowDown size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                const taken = new Set(draft.segments.map((s) => s.slug));
                let n = 1;
                let slug = 'new-segment';
                while (taken.has(slug)) slug = `new-segment-${++n}`;
                update((d) => { d.segments.push({ ...blankSegment(), slug }); });
                setSelected(draft.segments.length);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623]"
            >
              <Plus size={14} /> Add segment
            </button>
          </div>

          {seg && <SegmentForm key={selected} seg={seg} onChange={(fn) => update((d) => fn(d.segments[selected]))} slugTaken={(slug) => draft.segments.some((s, i) => i !== selected && s.slug === slug)} onDelete={
            seg.slug === 'iupc' ? undefined : () => {
              if (confirmDelete !== seg.slug) { setConfirmDelete(seg.slug); return; }
              update((d) => { d.segments.splice(selected, 1); });
              setSelected(Math.max(0, selected - 1));
              setConfirmDelete(null);
            }
          } confirmingDelete={confirmDelete === seg.slug} />}
        </div>
      )}

      {/* ── Timeline ── */}
      {section === 'timeline' && (
        <Card title="Master Timeline" actions={<AddBtn onClick={() => update((d) => { d.timeline.push({ date: '', title: '', description: '' }); })} />}>
          <div className="space-y-2.5">
            {draft.timeline.map((t, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-[140px_1fr_1.4fr_auto] gap-2 items-start p-3 rounded-xl border border-slate-800 bg-[#0D0F1A]/50">
                <Text value={t.date} placeholder="Jan 15, 2027" onChange={(v) => update((d) => { d.timeline[i].date = v; })} className="font-mono" />
                <Text value={t.title} placeholder="Title" onChange={(v) => update((d) => { d.timeline[i].title = v; })} />
                <Text value={t.description} placeholder="Short description" onChange={(v) => update((d) => { d.timeline[i].description = v; })} />
                <RowActions i={i} len={draft.timeline.length} onMove={(to) => update((d) => { d.timeline = move(d.timeline, i, to); })} onRemove={() => update((d) => { d.timeline.splice(i, 1); })} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-500">Write dates like “Jan 15, 2027” so the timeline shows the day and month. Items titled “Day 1”, “Day 2”, … are styled as fest days; the last one is the Finale.</p>
        </Card>
      )}

      {/* ── Marquee ── */}
      {section === 'marquee' && (
        <Card title="Announcement Ticker" actions={<AddBtn onClick={() => update((d) => { d.marquee.push(''); })} />}>
          <div className="space-y-2">
            {draft.marquee.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <Text value={m} onChange={(v) => update((d) => { d.marquee[i] = v; })} placeholder="Announcement text" />
                <RowActions i={i} len={draft.marquee.length} onMove={(to) => update((d) => { d.marquee = move(d.marquee, i, to); })} onRemove={() => update((d) => { d.marquee.splice(i, 1); })} />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── LUCC Executive Committee (About page) ── */}
      {section === 'committee' && (
        <Card title="LUCC Executive Committee" actions={<AddBtn onClick={() => update((d) => { d.committee.members.push({ name: '', role: '', details: '', photo: '', link: '' }); })} />}>
          <Field label="Section title" hint="e.g. Executive Committee 2026–27">
            <Text value={draft.committee.title} onChange={(v) => update((d) => { d.committee.title = v; })} />
          </Field>
          <div className="mt-4 space-y-2.5">
            {draft.committee.members.length === 0 && (
              <p className="text-xs text-slate-500">No members yet — the About page shows “Committee will be announced soon”. Click Add.</p>
            )}
            {draft.committee.members.map((m, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-[56px_1fr_1fr_auto] gap-2 items-start p-3 rounded-xl border border-slate-800 bg-[#0D0F1A]/50">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-slate-700 bg-[#111827] flex items-center justify-center text-[10px] font-mono text-slate-500">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {m.photo ? <img src={photoSrc(m.photo)} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : 'Photo'}
                </div>
                <div className="space-y-2">
                  <Text value={m.name} placeholder="Full name" onChange={(v) => update((d) => { d.committee.members[i].name = v; })} />
                  <Text value={m.role} placeholder="Role (e.g. President)" onChange={(v) => update((d) => { d.committee.members[i].role = v; })} />
                  <Text value={m.details} placeholder="Details (e.g. CSE, 52nd batch) — optional" onChange={(v) => update((d) => { d.committee.members[i].details = v; })} />
                </div>
                <div className="space-y-2">
                  <Text value={m.photo} placeholder="Photo URL (https://… or Google Drive share link)" onChange={(v) => update((d) => { d.committee.members[i].photo = v; })} />
                  <Text value={m.link} placeholder="Profile link (Facebook / LinkedIn) — optional" onChange={(v) => update((d) => { d.committee.members[i].link = v; })} />
                </div>
                <RowActions i={i} len={draft.committee.members.length} onMove={(to) => update((d) => { d.committee.members = move(d.committee.members, i, to); })} onRemove={() => update((d) => { d.committee.members.splice(i, 1); })} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-500">Photos: paste a direct image link, or a Google Drive link shared as “Anyone with the link”. Square photos look best. Order here = order on the page.</p>
        </Card>
      )}

      {/* ── Shuttle ── */}      {section === 'shuttle' && (
        <Card title="Shuttle Timetable" actions={<AddBtn onClick={() => update((d) => { d.shuttle.push({ from: '', time: '', note: '' }); })} />}>
          <div className="space-y-2">
            {draft.shuttle.map((s, i) => (
              <div key={i} className="grid grid-cols-1 md:grid-cols-[1fr_120px_1fr_auto] gap-2 items-start">
                <Text value={s.from} placeholder="Pickup point" onChange={(v) => update((d) => { d.shuttle[i].from = v; })} />
                <Text value={s.time} placeholder="Time (empty = announced soon)" onChange={(v) => update((d) => { d.shuttle[i].time = v; })} className="font-mono" />
                <Text value={s.note} placeholder="Note (optional)" onChange={(v) => update((d) => { d.shuttle[i].note = v; })} />
                <RowActions i={i} len={draft.shuttle.length} onMove={(to) => update((d) => { d.shuttle = move(d.shuttle, i, to); })} onRemove={() => update((d) => { d.shuttle.splice(i, 1); })} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function AddBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623]">
      <Plus size={13} /> Add
    </button>
  );
}

function RowActions({ i, len, onMove, onRemove }: { i: number; len: number; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button type="button" aria-label="Move up" className={iconBtn} disabled={i === 0} onClick={() => onMove(i - 1)}><ArrowUp size={12} /></button>
      <button type="button" aria-label="Move down" className={iconBtn} disabled={i === len - 1} onClick={() => onMove(i + 1)}><ArrowDown size={12} /></button>
      <button type="button" aria-label="Remove" className={`${iconBtn} hover:!text-[#E8431A] hover:!border-[#E8431A]`} onClick={onRemove}><Trash2 size={12} /></button>
    </div>
  );
}

// ── IUPC slot allocation ────────────────────────────────────────────────────
/** Split one CSV/TSV line (quotes allowed). */
function splitLine(line: string, sep: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === sep) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}

/** Rows from a CSV file or text copied out of Google Sheets / Excel: University, Slots, Teams (optional). */
function parseSlotTable(text: string): IupcSlotRow[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const sep = lines.some((l) => l.includes('\t')) ? '\t' : lines.some((l) => l.includes(';')) && !lines.some((l) => l.includes(',')) ? ';' : ',';
  const table = lines.map((l) => splitLine(l, sep));
  let uni = 0, slot = 1, team = 2;
  const head = table[0].map((h) => h.toLowerCase());
  const isHeader = head.some((h) => /univ|institut|slot|team/.test(h)) && !/^\d+$/.test(head[1] ?? '');
  if (isHeader) {
    const find = (re: RegExp) => head.findIndex((h) => re.test(h));
    uni = Math.max(0, find(/univ|institut|name/));
    slot = find(/slot|quota|count/);
    team = find(/team/);
    table.shift();
  }
  return table
    .map((r) => ({
      university: (r[uni] ?? '').slice(0, 160),
      slots: Math.max(0, Math.min(999, Math.round(Number((slot >= 0 ? r[slot] : '') || 0)) || 0)),
      teams: (team >= 0 ? r[team] ?? '' : '').slice(0, 1000),
    }))
    .filter((r) => r.university);
}

/** Optional private detail columns of the selected team list (coach + 3 members). */
const SELECTED_DETAIL_COLS = [
  'Coach Name', 'Coach Designation', 'Coach Email', 'Coach WhatsApp',
  ...[1, 2, 3].flatMap((n) => [`Member ${n} Name`, `Member ${n} Email`, `Member ${n} WhatsApp`, `Member ${n} T-shirt`, `Member ${n} Codeforces`]),
];
const MEMBER_KEYS = ['name', 'email', 'whatsapp', 'tshirt', 'cf'] as const;
const COACH_KEYS = ['name', 'designation', 'email', 'whatsapp'] as const;

/** Detail columns → row.info (undefined when every detail cell is empty). */
function rowInfo(get: (col: string) => string): IupcTeamInfo | undefined {
  const coach = { name: '', designation: '', email: '', whatsapp: '' };
  COACH_KEYS.forEach((k, i) => { coach[k] = get(SELECTED_DETAIL_COLS[i]); });
  const members = [0, 1, 2].map((m) => {
    const out = { name: '', email: '', whatsapp: '', tshirt: '', cf: '' };
    MEMBER_KEYS.forEach((k, i) => { out[k] = get(SELECTED_DETAIL_COLS[4 + m * 5 + i]); });
    return out;
  });
  const any = Object.values(coach).some(Boolean) || members.some((x) => Object.values(x).some(Boolean));
  return any ? { coach, members } : undefined;
}
function infoCells(info: IupcTeamInfo | undefined): string[] {
  if (!info) return SELECTED_DETAIL_COLS.map(() => '');
  return [...COACH_KEYS.map((k) => info.coach[k]), ...[0, 1, 2].flatMap((m) => MEMBER_KEYS.map((k) => info.members[m]?.[k] ?? ''))];
}

function parseSelectedTable(text: string): IupcSelectedRow[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const sep = lines.some((l) => l.includes('\t')) ? '\t' : lines.some((l) => l.includes(';')) && !lines.some((l) => l.includes(',')) ? ';' : ',';
  const table = lines.map((l) => splitLine(l, sep).map((c) => c.trim()));
  let team = 0, uni = 1;
  let detail: number[] = [];
  const head = table[0].map((h) => h.toLowerCase().replace(/\s+/g, ' '));
  if (head.some((h) => /team|univ|institut/.test(h))) {
    const find = (re: RegExp) => head.findIndex((h) => re.test(h));
    team = Math.max(0, find(/^team( name)?$/) >= 0 ? find(/^team( name)?$/) : find(/team/));
    uni = find(/univ|institut|college/);
    detail = SELECTED_DETAIL_COLS.map((c) => head.indexOf(c.toLowerCase()));
    table.shift();
  }
  return table
    .map((r) => {
      const row: IupcSelectedRow = { team: (r[team] ?? '').slice(0, 120), university: (uni >= 0 ? r[uni] ?? '' : '').slice(0, 160) };
      const info = detail.length ? rowInfo((col) => { const i = detail[SELECTED_DETAIL_COLS.indexOf(col)]; return i >= 0 ? (r[i] ?? '').slice(0, 120) : ''; }) : undefined;
      if (info) row.info = info;
      return row;
    })
    .filter((r) => r.team);
}

/** Rows from a CSV / pasted cells: Serial, Institution (Serial optional). */
function parseWaitingTable(text: string): IupcWaitingRow[] {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const sep = lines.some((l) => l.includes('\t')) ? '\t' : lines.some((l) => l.includes(';')) && !lines.some((l) => l.includes(',')) ? ';' : ',';
  const table = lines.map((l) => splitLine(l, sep).map((c) => c.trim()));
  let serial = -1, uni = 0;
  const head = table[0].map((h) => h.toLowerCase());
  if (head.some((h) => /^(serial|serial no\.?|sl\.?|sl\.? no\.?|s\.? ?no\.?|no\.?|#|university|institution|institute|university name|name)$/.test(h))) {
    const find = (re: RegExp) => head.findIndex((h) => re.test(h));
    serial = find(/serial|^sl|^no|^#/);
    uni = Math.max(0, find(/univ|institut|college|name/));
    table.shift();
  } else if (table[0].length > 1 && /^\d+$/.test(table[0][0])) {
    serial = 0; uni = 1; // no header: "101 | University"
  }
  return table
    .map((r) => ({ serial: (serial >= 0 ? r[serial] ?? '' : '').slice(0, 12), university: (r[uni] ?? '').slice(0, 160) }))
    .filter((r) => r.university);
}

/**
 * Waiting list: universities that get a slot, in serial order, if a university with a slot
 * gives it up. Shown on /iupc (#waiting) right after the slot list, only while ON.
 */
function WaitingListCard({ waiting, slots, update }: { waiting: IupcWaiting; slots: IupcSlotRow[]; update: (fn: (s: IupcWaiting) => void) => void }) {
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState('');

  const load = (text: string, from: string) => {
    const rows = parseWaitingTable(text);
    if (!rows.length) { setMsg(`No rows found in ${from}. Use columns: Serial, Institution.`); return; }
    if (waiting.rows.length && !window.confirm(`Replace the current waiting list (${waiting.rows.length} rows) with ${rows.length} from ${from}?`)) return;
    update((s) => { s.rows = rows; });
    setMsg(`Loaded ${rows.length} rows from ${from}. Check them, then Save & Publish.`);
    setPaste('');
  };

  const exportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = ['Serial,Institution', ...waiting.rows.map((r, i) => [r.serial || String(i + 1), r.university].map(esc).join(','))].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv' }));
    a.download = 'iupc-waiting-list.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const serials = waiting.rows.map((r) => r.serial).filter(Boolean);
  const dupSerials = [...new Set(serials.filter((x, i) => serials.indexOf(x) !== i))];
  const key = (u: string) => u.toLowerCase().replace(/[^a-z0-9]/g, '');
  const slotKeys = new Set(slots.map((s) => key(s.university)));
  const notInSlots = slots.length ? [...new Set(waiting.rows.filter((r) => !slotKeys.has(key(r.university))).map((r) => r.university))] : [];

  return (
    <Card title="IUPC Waiting List" actions={<span className="text-[10px] font-mono text-slate-500">{waiting.rows.length} rows</span>}>
      <div className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 mb-4 rounded-2xl border ${waiting.published ? 'border-emerald-500/40 bg-emerald-500/[0.07]' : 'border-[#F5A623]/35 bg-[#F5A623]/[0.06]'}`}>
        <div className="flex-1">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">Waiting list on the website</p>
          <p className="mt-0.5 text-sm text-white">
            <span className={`font-bold ${waiting.published ? 'text-emerald-400' : 'text-[#F5A623]'}`}>{waiting.published ? 'ON — published' : 'OFF — hidden'}</span>
            <span className="text-slate-400">
              {waiting.published ? ' · Shown on the IUPC page right after the slot allocation list.' : ' · Nothing about it is shown on the website.'}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => update((s) => { s.published = !s.published; })}
          className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider ${waiting.published ? 'border border-slate-600 text-slate-200 hover:border-[#F5A623]' : 'bg-emerald-500 text-[#04130D] hover:bg-emerald-400'}`}
        >
          {waiting.published ? 'Turn OFF' : 'Turn ON (publish)'}
        </button>
      </div>
      <p className="-mt-2 mb-4 text-[11px] text-slate-500">Then click <strong className="text-slate-300">Save &amp; Publish</strong> (top).</p>
      <Field label="Note above the list (optional)">
        <Text value={waiting.note} onChange={(v) => update((s) => { s.note = v; })} placeholder="Default: If a university does not use its slot, it goes to the next university on this list, in serial order." />
      </Field>

      <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1">Upload list</span>
          <p className="text-[11px] text-slate-500 mb-2">CSV with columns <span className="font-mono text-slate-300">Serial, Institution</span> (Serial optional — empty = numbered 1, 2, 3…). A university can appear more than once.</p>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] cursor-pointer">
              <Upload size={13} /> Upload CSV
              <input type="file" accept=".csv,.tsv,.txt,text/csv" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) load(await f.text(), f.name); }} />
            </label>
            <button type="button" onClick={exportCsv} disabled={!waiting.rows.length} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] disabled:opacity-40">
              <Download size={13} /> Download CSV
            </button>
            <button type="button" onClick={() => { if (window.confirm('Remove every row from the waiting list?')) update((s) => { s.rows = []; }); }} disabled={!waiting.rows.length} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#E8431A] hover:text-[#E8431A] disabled:opacity-40">
              <Trash2 size={13} /> Clear list
            </button>
          </div>
        </div>
        <div>
          <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1">Or paste from a sheet</span>
          <textarea rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'Copy the cells (Serial | Institution) and paste here'} className={`${inputCls} font-mono text-xs`} />
          <button type="button" onClick={() => load(paste, 'the pasted text')} disabled={!paste.trim()} className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] disabled:opacity-40">
            Use pasted list
          </button>
        </div>
      </div>
      {msg && <p role="status" className="mt-3 text-xs font-mono text-[#38BDF8]">{msg}</p>}
      {(dupSerials.length > 0 || notInSlots.length > 0) && (
        <div className="mt-3 space-y-1 text-[11px] text-[#F5A623]">
          {dupSerials.length > 0 && <p>Serial used twice: {dupSerials.join(', ')}</p>}
          {notInSlots.length > 0 && <p>Not in the slot list (fine if intended, else check spelling): {notInSlots.join(' · ')}</p>}
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Waiting list (in order)</span>
          <AddBtn onClick={() => update((s) => {
            const last = Number(s.rows[s.rows.length - 1]?.serial);
            s.rows.push({ serial: Number.isFinite(last) && last > 0 ? String(last + 1) : '', university: '' });
          })} />
        </div>
        {waiting.rows.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No rows yet — upload a CSV, paste a list or add rows.</p>
        ) : (
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {waiting.rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[5rem_1fr] sm:grid-cols-[5rem_minmax(0,1fr)_auto] gap-2 items-center">
                <Text value={r.serial} onChange={(v) => update((s) => { s.rows[i].serial = v.slice(0, 12); })} placeholder={String(i + 1)} aria-label="Serial" />
                <Text value={r.university} onChange={(v) => update((s) => { s.rows[i].university = v; })} placeholder="University" aria-label="University" />
                <div className="col-span-2 sm:col-span-1 justify-self-end">
                  <RowActions i={i} len={waiting.rows.length} onMove={(to) => update((s) => { s.rows = move(s.rows, i, to); })} onRemove={() => update((s) => { s.rows.splice(i, 1); })} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

/**
 * Teams selected by their universities for the slots. Published = shown on /iupc
 * (#selected) with Paid / Verifying / Unpaid, and only these teams can do final registration.
 */
function SelectedTeamsCard({ selected, slots, update }: { selected: IupcSelected; slots: IupcSlotRow[]; update: (fn: (s: IupcSelected) => void) => void }) {
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState('');

  /** Adds the uploaded teams to the list. Teams already on it (same team + university) are skipped,
   *  so uploading 2 new teams never removes the others. To start over: Clear list, then upload. */
  const load = (text: string, from: string) => {
    const rows = parseSelectedTable(text);
    if (!rows.length) { setMsg(`No rows found in ${from}. Use columns: Team Name, University.`); return; }
    const have = new Map(selected.rows.map((r, i) => [teamKey(r.team, r.university), i]));
    const added: IupcSelectedRow[] = [];
    const fill: [number, IupcTeamInfo][] = [];
    let skipped = 0;
    for (const r of rows) {
      const k = teamKey(r.team, r.university);
      const i = have.get(k);
      if (i === undefined) { have.set(k, -1); added.push(r); continue; }
      skipped++;
      // Same team already listed: keep it as it is; only fill details it does not have yet
      if (i >= 0 && r.info && !selected.rows[i].info) fill.push([i, r.info]);
    }
    update((s) => {
      fill.forEach(([i, info]) => { s.rows[i] = { ...s.rows[i], info }; });
      s.rows = [...s.rows, ...added];
    });
    const withInfo = added.filter((r) => r.info).length;
    setMsg(
      `${from}: ${added.length} new team${added.length === 1 ? '' : 's'} added${withInfo ? ` (${withInfo} with coach/member details)` : ''}` +
        `${skipped ? ` · ${skipped} already on the list, skipped` : ''}${fill.length ? ` (details added to ${fill.length})` : ''}` +
        ` · ${selected.rows.length + added.length} teams now. Check them, then Save & Publish.`,
    );
    setPaste('');
  };

  const exportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [['Team Name', 'University', ...SELECTED_DETAIL_COLS].join(','), ...selected.rows.map((r) => [r.team, r.university, ...infoCells(r.info)].map(esc).join(','))].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv' }));
    a.download = 'iupc-selected-teams.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // Selected teams per university vs. its slots
  const key = (u: string) => u.toLowerCase().replace(/[^a-z0-9]/g, '');
  const count = new Map<string, number>();
  selected.rows.forEach((r) => count.set(key(r.university), (count.get(key(r.university)) ?? 0) + 1));
  const over = slots.filter((s) => (count.get(key(s.university)) ?? 0) > s.slots).map((s) => `${s.university} (${count.get(key(s.university))}/${s.slots})`);
  const slotKeys = new Set(slots.map((s) => key(s.university)));
  const notInSlots = slots.length ? [...new Set(selected.rows.filter((r) => !slotKeys.has(key(r.university))).map((r) => r.university || '(no university)'))] : [];
  const dupes = selected.rows.filter((r, i) => selected.rows.findIndex((x) => x.team.trim().toLowerCase() === r.team.trim().toLowerCase() && key(x.university) === key(r.university)) !== i).map((r) => r.team);

  return (
    <Card title="IUPC Selected Teams (final registration)" actions={<span className="text-[10px] font-mono text-slate-500">{selected.rows.length} teams</span>}>
      <div className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 mb-4 rounded-2xl border ${selected.published ? 'border-emerald-500/40 bg-emerald-500/[0.07]' : 'border-[#F5A623]/35 bg-[#F5A623]/[0.06]'}`}>
        <div className="flex-1">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">Selected team list on the website</p>
          <p className="mt-0.5 text-sm text-white">
            <span className={`font-bold ${selected.published ? 'text-emerald-400' : 'text-[#F5A623]'}`}>{selected.published ? 'ON — published' : 'OFF — not published'}</span>
            <span className="text-slate-400">
              {selected.published
                ? ' · Shown on the IUPC page with Paid / Unpaid. Only these teams can do final registration.'
                : ' · The IUPC page says “will be published soon”. Any team can use the final registration form.'}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => update((s) => { s.published = !s.published; })}
          className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider ${selected.published ? 'border border-slate-600 text-slate-200 hover:border-[#F5A623]' : 'bg-emerald-500 text-[#04130D] hover:bg-emerald-400'}`}
        >
          {selected.published ? 'Turn OFF' : 'Turn ON (publish)'}
        </button>
      </div>
      <p className="-mt-2 mb-4 text-[11px] text-slate-500">Then click <strong className="text-slate-300">Save &amp; Publish</strong> (top). Paid / Unpaid comes from the final registration sheet: Status “Confirmed” = Paid (Admin → Payments → Verify).</p>
      <Field label="Note above the list (optional)">
        <Text value={selected.note} onChange={(v) => update((s) => { s.note = v; })} placeholder="e.g. Selected teams: complete final registration and payment by Jan 2, 2027." />
      </Field>

      <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1">Upload list</span>
          <p className="text-[11px] text-slate-500 mb-2">CSV with columns <span className="font-mono text-slate-300">Team Name, University</span> (university as in the slot list). Optional private columns fill the final registration form: <span className="font-mono text-slate-300">Coach Name/Designation/Email/WhatsApp, Member 1–3 Name/Email/WhatsApp/T-shirt/Codeforces</span> — never shown on the website. Download CSV gives the full format. <strong className="text-slate-300">Uploading adds teams</strong>: teams already on the list are skipped, nothing is removed. To replace the whole list, Clear list first.</p>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] cursor-pointer">
              <Upload size={13} /> Upload CSV
              <input type="file" accept=".csv,.tsv,.txt,text/csv" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) load(await f.text(), f.name); }} />
            </label>
            <button type="button" onClick={exportCsv} disabled={!selected.rows.length} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] disabled:opacity-40">
              <Download size={13} /> Download CSV
            </button>
            <button type="button" onClick={() => { if (window.confirm('Remove every team from the selected list?')) update((s) => { s.rows = []; }); }} disabled={!selected.rows.length} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#E8431A] hover:text-[#E8431A] disabled:opacity-40">
              <Trash2 size={13} /> Clear list
            </button>
          </div>
        </div>
        <div>
          <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1">Or paste from a sheet</span>
          <textarea rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'Copy the cells (Team Name | University) and paste here'} className={`${inputCls} font-mono text-xs`} />
          <button type="button" onClick={() => load(paste, 'the pasted text')} disabled={!paste.trim()} className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] disabled:opacity-40">
            Use pasted list
          </button>
        </div>
      </div>
      {msg && <p role="status" className="mt-3 text-xs font-mono text-[#38BDF8]">{msg}</p>}
      {(over.length > 0 || notInSlots.length > 0 || dupes.length > 0) && (
        <div className="mt-3 space-y-1 text-[11px] text-[#F5A623]">
          {over.length > 0 && <p>More teams than slots: {over.join(' · ')}</p>}
          {notInSlots.length > 0 && <p>University not in the slot list (check spelling): {notInSlots.join(' · ')}</p>}
          {dupes.length > 0 && <p>Listed twice: {dupes.join(', ')}</p>}
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Teams</span>
          <AddBtn onClick={() => update((s) => { s.rows.push({ team: '', university: '' }); })} />
        </div>
        {selected.rows.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No teams yet — upload a CSV, paste a list or add rows.</p>
        ) : (
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {selected.rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[2rem_1fr] sm:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1.4fr)_auto] gap-2 items-center">
                <span className="text-[10px] font-mono text-slate-500">{i + 1}</span>
                <Text value={r.team} onChange={(v) => update((s) => { s.rows[i].team = v; })} placeholder="Team name" aria-label="Team name" />
                <Text value={r.university} onChange={(v) => update((s) => { s.rows[i].university = v; })} placeholder="University" aria-label="University" className="col-span-2 sm:col-span-1" />
                <div className="col-span-2 sm:col-span-1 justify-self-end flex items-center gap-2">
                  <span
                    aria-hidden={!r.info}
                    title={r.info ? `Private details: ${[r.info.coach.name && 'coach', `${r.info.members.filter((m) => m.name || m.email).length} members`].filter(Boolean).join(', ')}` : undefined}
                    className={`px-2 py-0.5 rounded-full border border-emerald-500/40 text-[10px] font-mono text-emerald-400 ${r.info ? '' : 'invisible'}`}
                  >
                    details
                  </span>
                  <RowActions i={i} len={selected.rows.length} onMove={(to) => update((s) => { s.rows = move(s.rows, i, to); })} onRemove={() => update((s) => { s.rows.splice(i, 1); })} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

/**
 * IUPC final registration bKash numbers: every number takes N teams (default 10).
 * Code.gs gives each team its number when it loads its pre-registration
 * (first N teams → number 1, next N → number 2, …) and keeps the list in the
 * "bKash Assignments" tab of the IUPC final registration spreadsheet.
 */
function BkashNumbersCard({ numbers, perNumber, teams, onNumbers, onPer }: { numbers: string[]; perNumber: number; teams: number; onNumbers: (l: string[]) => void; onPer: (v: number) => void }) {
  const [text, setText] = useState(numbers.join('\n'));
  const lines = text.split(/[\n,]+/).map((l) => l.trim()).filter(Boolean);
  const clean = (l: string) => l.replace(/[^\d+]/g, '');
  const valid = (l: string) => /^(\+?88)?01[3-9]\d{8}$/.test(clean(l));
  const bad = lines.filter((l) => !valid(l));
  const capacity = numbers.length * perNumber;
  const change = (v: string) => {
    setText(v);
    onNumbers([...new Set(v.split(/[\n,]+/).map((l) => clean(l.trim())).filter((l) => /^(\+?88)?01[3-9]\d{8}$/.test(l)))]);
  };
  return (
    <Card title="IUPC bKash Numbers (final registration)">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-5">
        <div>
          <Field label="bKash numbers — one per line" hint="Teams get them in this order: the first teams fill number 1, the next teams number 2, and so on.">
            <textarea value={text} onChange={(e) => change(e.target.value)} rows={8} placeholder={'01XXXXXXXXX\n01XXXXXXXXX'} className={`${inputCls} font-mono`} />
          </Field>
          {bad.length > 0 && <p className="mt-1 text-[11px] text-[#FCA5A5]">Not a valid bKash number (skipped): {bad.join(', ')}</p>}
        </div>
        <div className="space-y-4">
          <Field label="Teams per number"><Num value={perNumber} min={1} max={1000} onChange={(v) => onPer(Math.max(1, Math.round(v) || 1))} /></Field>
          <div className="p-3 rounded-xl border border-slate-800 bg-[#0D0F1A] text-xs font-mono space-y-1">
            <p className="text-slate-400">{numbers.length} numbers × {perNumber} teams = <span className="text-white font-bold">{capacity}</span> teams</p>
            {teams > 0 && (
              <p className={capacity >= teams ? 'text-emerald-400' : 'text-[#F5A623]'}>
                Slot list: {teams} slots{capacity < teams ? ` — add ${Math.ceil((teams - capacity) / perNumber)} more number(s)` : ' — enough'}
              </p>
            )}
          </div>
        </div>
      </div>
      <p className="mt-4 text-[11px] text-slate-500 leading-relaxed">
        A team sees its own number on the final registration page after it presses “Load my pre-registration”, and the same team always gets the same number.
        Who got which number: “Open Google Sheet” for <span className="font-mono">iupc-final</span> → tab <strong className="text-slate-300">bKash Assignments</strong> (edit a cell there to move a team).
        These numbers are never shown on the public website. Empty list = everyone pays to the IUPC segment&apos;s bKash number.
      </p>
    </Card>
  );
}

function SlotAllocationCard({ slots, slotDate, update }: { slots: IupcSlots; slotDate: string; update: (fn: (s: IupcSlots) => void) => void }) {
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState('');
  const total = slots.rows.reduce((n, r) => n + (r.slots || 0), 0);

  const load = (text: string, from: string) => {
    const rows = parseSlotTable(text);
    if (!rows.length) { setMsg(`No rows found in ${from}. Use columns: University, Slots, Teams (optional).`); return; }
    if (slots.rows.length && !window.confirm(`Replace the current list (${slots.rows.length} universities) with ${rows.length} from ${from}?`)) return;
    update((s) => { s.rows = rows; });
    setMsg(`Loaded ${rows.length} universities from ${from}. Check them, then Save & Publish.`);
    setPaste('');
  };

  const exportCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = ['University,Slots,Teams', ...slots.rows.map((r) => [r.university, r.slots, r.teams].map(esc).join(','))].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv' }));
    a.download = 'iupc-slot-allocation.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Card
      title="IUPC Slot Allocation (university-wise)"
      actions={<span className="text-[10px] font-mono text-slate-500">{slots.rows.length} universities · {total} slots</span>}
    >
      <div className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 mb-4 rounded-2xl border ${slots.published ? 'border-emerald-500/40 bg-emerald-500/[0.07]' : 'border-[#F5A623]/35 bg-[#F5A623]/[0.06]'}`}>
        <div className="flex-1">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">Slot list on the website</p>
          <p className="mt-0.5 text-sm text-white">
            <span className={`font-bold ${slots.published ? 'text-emerald-400' : 'text-[#F5A623]'}`}>{slots.published ? 'ON — published' : 'OFF — not published'}</span>
            <span className="text-slate-400">
              {slots.published ? ' · The list below is shown on the IUPC page.' : ` · The IUPC page says “will be published on ${slotDate || 'the slot allocation date'}”.`}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => update((s) => { s.published = !s.published; })}
          className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider ${slots.published ? 'border border-slate-600 text-slate-200 hover:border-[#F5A623]' : 'bg-emerald-500 text-[#04130D] hover:bg-emerald-400'}`}
        >
          {slots.published ? 'Turn OFF' : 'Turn ON (publish)'}
        </button>
      </div>
      <p className="-mt-2 mb-4 text-[11px] text-slate-500">Then click <strong className="text-slate-300">Save &amp; Publish</strong> (top) to put it live.</p>
      <Field label="Note above the list (optional)">
        <Text value={slots.note} onChange={(v) => update((s) => { s.note = v; })} placeholder="e.g. Teams that got a slot must complete final registration by Dec 25, 2026." />
      </Field>

      <div className="mt-5 pt-4 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1">Upload list</span>
          <p className="text-[11px] text-slate-500 mb-2">CSV file with columns <span className="font-mono text-slate-300">University, Slots, Teams</span> (Teams optional). From Google Sheets / Excel: File → Download → CSV.</p>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] cursor-pointer">
              <Upload size={13} /> Upload CSV
              <input
                type="file"
                accept=".csv,.tsv,.txt,text/csv"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) load(await f.text(), f.name);
                }}
              />
            </label>
            <button type="button" onClick={exportCsv} disabled={!slots.rows.length} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] disabled:opacity-40">
              <Download size={13} /> Download CSV
            </button>
            <button type="button" onClick={() => { if (window.confirm('Remove every row from the slot list?')) update((s) => { s.rows = []; }); }} disabled={!slots.rows.length} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#E8431A] hover:text-[#E8431A] disabled:opacity-40">
              <Trash2 size={13} /> Clear list
            </button>
          </div>
        </div>
        <div>
          <span className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-1">Or paste from a sheet</span>
          <textarea
            rows={3}
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            placeholder={'Copy the cells (University | Slots | Teams) and paste here'}
            className={`${inputCls} font-mono text-xs`}
          />
          <button type="button" onClick={() => load(paste, 'the pasted text')} disabled={!paste.trim()} className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono font-bold text-slate-300 hover:border-[#F5A623] hover:text-[#F5A623] disabled:opacity-40">
            Use pasted list
          </button>
        </div>
      </div>
      {msg && <p role="status" className="mt-3 text-xs font-mono text-[#38BDF8]">{msg}</p>}

      <div className="mt-5 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">Universities</span>
          <AddBtn onClick={() => update((s) => { s.rows.push({ university: '', slots: 1, teams: '' }); })} />
        </div>
        {slots.rows.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No universities yet — upload a CSV, paste a list or add rows.</p>
        ) : (
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {slots.rows.map((r, i) => (
              <div key={i} className="grid grid-cols-[2rem_1fr_5rem] sm:grid-cols-[2rem_minmax(0,2fr)_5rem_minmax(0,2fr)_auto] gap-2 items-center">
                <span className="text-[10px] font-mono text-slate-500">{i + 1}</span>
                <Text value={r.university} onChange={(v) => update((s) => { s.rows[i].university = v; })} placeholder="University" aria-label="University" />
                <Num value={r.slots} max={999} onChange={(v) => update((s) => { s.rows[i].slots = Math.max(0, Math.round(v || 0)); })} />
                <Text value={r.teams} onChange={(v) => update((s) => { s.rows[i].teams = v; })} placeholder="Teams (optional)" aria-label="Teams" className="col-span-2 sm:col-span-1" />
                <div className="col-span-3 sm:col-span-1 justify-self-end">
                  <RowActions i={i} len={slots.rows.length} onMove={(to) => update((s) => { s.rows = move(s.rows, i, to); })} onRemove={() => update((s) => { s.rows.splice(i, 1); })} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

/** Opens the segment's own Google Sheet of registrations (IUPC: the main spreadsheet). */
function SheetLink({ slug }: { slug: string }) {
  const [state, setState] = useState<{ busy: boolean; error: string }>({ busy: false, error: '' });
  const open = async () => {
    const tab = window.open('', '_blank');
    setState({ busy: true, error: '' });
    try {
      const res = await fetch(`/api/admin/sheet-url?segment=${encodeURIComponent(slug)}`, { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || 'Could not open the sheet.');
      if (tab) tab.location.href = data.url;
      else window.location.href = data.url;
      setState({ busy: false, error: '' });
    } catch (err) {
      tab?.close();
      setState({ busy: false, error: err instanceof Error ? err.message : 'Could not open the sheet.' });
    }
  };
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl border border-slate-700 bg-white/[0.02]">
      <div className="flex-1">
        <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">{slug === 'iupc' ? 'Pre-registration sheet' : slug === 'iupc-final' ? 'Final registration sheet' : 'Registrations sheet'}</p>
        <p className="mt-0.5 text-xs text-slate-400">
          {slug === 'iupc'
            ? 'IUPC pre-registrations stay in the main Google Sheet (tab “iupc”).'
            : slug === 'iupc-final'
              ? 'IUPC final registrations (payments) have their own Google Sheet file.'
              : 'This segment has its own Google Sheet file (created the first time it is needed).'}
        </p>
        {state.error && <p role="alert" className="mt-1 text-xs text-[#E8431A]">{state.error}</p>}
      </div>
      <button type="button" onClick={open} disabled={state.busy || !slug} className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-600 text-xs font-mono font-bold uppercase tracking-wider text-slate-200 hover:border-[#38BDF8] hover:text-[#38BDF8] disabled:opacity-50">
        {state.busy ? <Loader2 size={13} className="animate-spin" /> : <ExternalLink size={13} />} Open Google Sheet
      </button>
    </div>
  );
}

// ── Segment form ────────────────────────────────────────────────────────────
function SegmentForm({
  seg,
  onChange,
  onDelete,
  confirmingDelete,
  slugTaken,
}: {
  seg: Segment;
  onChange: (fn: (s: Segment) => void) => void;
  onDelete?: () => void;
  confirmingDelete: boolean;
  slugTaken: (slug: string) => boolean;
}) {
  const locked = LOCKED_SLUGS.has(seg.slug);
  const set = <K extends keyof Segment>(k: K, v: Segment[K]) => onChange((s) => { s[k] = v; });
  const isOpen = seg.registrationStatus === 'open';
  const statusLabel = isOpen ? 'Open' : seg.registrationStatus === 'closed' ? 'Closed' : 'Coming soon';

  return (
    <div className="space-y-5">
      {/* ── Visibility switch: unannounced segments are blurred site-wide ── */}
      <div className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl border ${seg.announced ? 'border-[#38BDF8]/40 bg-[#38BDF8]/[0.07]' : 'border-slate-600 bg-white/[0.03]'}`}>
        <div className="flex-1">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">Visibility</p>
          <p className="mt-0.5 text-sm text-white">
            <span className={`font-bold ${seg.announced ? 'text-[#38BDF8]' : 'text-slate-300'}`}>{seg.announced ? 'Announced' : 'Hidden (blurred)'}</span>
            <span className="text-slate-400">
              {seg.announced
                ? ' · Visible everywhere; its pages open normally.'
                : ' · Shown blurred on the site; clicking it says “Segment will be announced soon”.'}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => set('announced', !seg.announced)}
          className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider ${seg.announced ? 'border border-slate-600 text-slate-200 hover:border-[#F5A623]' : 'bg-[#38BDF8] text-[#04101A] hover:bg-[#7dd3fc]'}`}
        >
          {seg.announced ? 'Hide (blur)' : 'Announce'}
        </button>
      </div>

      {/* ── Registration switch (one click) ── */}
      <div className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-2xl border ${isOpen ? 'border-emerald-500/40 bg-emerald-500/[0.07]' : 'border-[#F5A623]/35 bg-[#F5A623]/[0.06]'}`}>
        <div className="flex-1">
          <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400">Registration</p>
          <p className="mt-0.5 text-sm text-white">
            <span className={`font-bold ${isOpen ? 'text-emerald-400' : 'text-[#F5A623]'}`}>{statusLabel}</span>
            {seg.slug === 'iupc' && <span className="text-slate-400"> · Which phase (Pre-registration / Final registration) is set in Fest &amp; IUPC → Active phase</span>}
            {!isOpen && <span className="text-slate-400"> · Visitors see “Coming soon”, the form is hidden.</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange((s) => { s.registrationStatus = isOpen ? 'upcoming' : 'open'; if (!isOpen && s.registrationMode === 'none') s.registrationMode = 'online'; })}
          className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider ${isOpen ? 'border border-slate-600 text-slate-200 hover:border-[#F5A623]' : 'bg-emerald-500 text-[#04130D] hover:bg-emerald-400'}`}
        >
          {isOpen ? 'Set to Coming soon' : 'Start registration'}
        </button>
      </div>
      <p className="-mt-3 text-[11px] text-slate-500">Then click <strong className="text-slate-300">Save &amp; Publish</strong> (top) to put it live.</p>
      {seg.slug === 'iupc' && (
        <p className="-mt-2 text-[11px] text-slate-400">
          IUPC slot list (upload + ON/OFF): <strong className="text-slate-200">Fest &amp; IUPC</strong> tab → “IUPC Slot Allocation”. Final registration bKash numbers (one per 10 teams): <strong className="text-slate-200">Fest &amp; IUPC</strong> tab → “bKash Numbers”.
        </p>
      )}
      <SheetLink key={seg.slug} slug={seg.slug} />
      {seg.slug === 'iupc' && <SheetLink key="iupc-final" slug="iupc-final" />}
      <Card
        title="Identity"
        actions={
          <div className="flex items-center gap-2">
            <Link href={segmentHref(seg)} target="_blank" className="inline-flex items-center gap-1 text-[11px] font-mono text-[#38BDF8] hover:underline">
              View <ExternalLink size={11} />
            </Link>
            {onDelete && (
              <button type="button" onClick={onDelete} className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border ${confirmingDelete ? 'bg-[#E8431A] text-white border-[#E8431A]' : 'border-[#E8431A]/40 text-[#E8431A]'}`}>
                <Trash2 size={12} /> {confirmingDelete ? 'Click again to delete' : 'Delete'}
              </button>
            )}
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Field label="Full title" className="sm:col-span-2"><Text value={seg.title} onChange={(v) => set('title', v)} /></Field>
          <Field label="Short title"><Text value={seg.shortTitle} onChange={(v) => set('shortTitle', v)} /></Field>
          <Field label="URL slug" hint={locked ? 'Locked — this segment has a dedicated page' : slugTaken(seg.slug) ? '⚠ Already used by another segment' : `/events/${seg.slug}`}>
            <Text value={seg.slug} disabled={locked} onChange={(v) => set('slug', slugify(v))} className="font-mono disabled:opacity-50" />
          </Field>
          <Field label="Navbar label"><Text value={seg.navLabel} maxLength={16} onChange={(v) => set('navLabel', v.toUpperCase())} className="font-mono" /></Field>
          <Field label="Emoji"><Text value={seg.emoji} maxLength={8} onChange={(v) => set('emoji', v)} /></Field>
          <Field label="Category">
            <Select<SegmentCategory>
              value={seg.category}
              onChange={(v) => set('category', v)}
              options={[{ value: 'national', label: 'National' }, { value: 'divisional', label: 'Divisional' }, { value: 'esports', label: 'E-Sports' }, { value: 'festival', label: 'Outdoor Sports' }]}
            />
          </Field>
          <Field label="Category label"><Text value={seg.categoryLabel} onChange={(v) => set('categoryLabel', v)} /></Field>
          <Field label="Accent colour">
            <div className="flex items-center gap-2">
              <input type="color" value={seg.accent} onChange={(e) => set('accent', e.target.value)} className="w-10 h-9 rounded-lg bg-transparent border border-slate-700" aria-label="Accent colour" />
              <Text value={seg.accent} onChange={(v) => set('accent', v)} className="font-mono" />
            </div>
          </Field>
          <Field label="Tagline" className="sm:col-span-2 lg:col-span-3"><Text value={seg.tagline} onChange={(v) => set('tagline', v)} /></Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-5">
          <Toggle checked={seg.showInNav} onChange={(v) => set('showInNav', v)} label="Show in navbar" />
          <Toggle checked={seg.isFlagship} onChange={(v) => set('isFlagship', v)} label="Flagship (large card)" />
        </div>
      </Card>

      <Card title="Schedule & Registration">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Field label="Date"><Text value={seg.date} onChange={(v) => set('date', v)} /></Field>
          <Field label="Time"><Text value={seg.time} onChange={(v) => set('time', v)} /></Field>
          <Field label="Venue"><Text value={seg.venue} onChange={(v) => set('venue', v)} /></Field>
          <Field label="Team size (display)"><Text value={seg.teamSize} onChange={(v) => set('teamSize', v)} /></Field>
          <Field label="Min members"><Num value={seg.minMembers} min={1} max={20} onChange={(v) => set('minMembers', v)} /></Field>
          <Field label="Max members"><Num value={seg.maxMembers} min={1} max={20} onChange={(v) => set('maxMembers', v)} /></Field>
          <Field label="Entry fee" hint={seg.slug === 'iupc' ? 'IUPC fee is set in Fest & IUPC' : 'BDT only, e.g. BDT 500 / team'}>
            <Text value={seg.entryFee} disabled={seg.slug === 'iupc'} onChange={(v) => set('entryFee', v)} className="font-mono disabled:opacity-50" />
          </Field>
          <Field label="Registration deadline" hint={seg.slug === 'iupc' ? 'IUPC deadline follows the Timeline (pre-registration / final registration closes)' : undefined}>
            <Text value={seg.regDeadline} disabled={seg.slug === 'iupc'} onChange={(v) => set('regDeadline', v)} className="disabled:opacity-50" />
          </Field>
          <Field label="bKash number" hint={seg.slug === 'iupc' ? 'IUPC final registration uses the bKash numbers list in Fest & IUPC (this one is used only if that list is empty)' : 'Leave empty for no online payment'}><Text value={seg.paymentNumber} onChange={(v) => set('paymentNumber', v)} className="font-mono" /></Field>
          <Field label="Registration mode">
            <Select<RegistrationMode> value={seg.registrationMode} onChange={(v) => set('registrationMode', v)} options={[{ value: 'online', label: 'Online form' }, { value: 'onsite', label: 'On-site only' }, { value: 'none', label: 'No registration' }]} />
          </Field>
          <Field label="Registration status">
            <Select<RegistrationStatus> value={seg.registrationStatus} onChange={(v) => set('registrationStatus', v)} options={[{ value: 'open', label: 'Open' }, { value: 'upcoming', label: 'Coming soon' }, { value: 'closed', label: 'Closed' }]} />
          </Field>
        </div>
        <div className="mt-4 p-3 rounded-xl border border-[#38BDF8]/25 bg-[#38BDF8]/[0.05]">
          <Toggle checked={seg.showTeams} onChange={(v) => set('showTeams', v)} label="Publish registered team list on the website" />
          <p className="mt-1.5 text-[11px] text-slate-500">
            Off = hidden everywhere (the API returns nothing). On = shown {seg.slug === 'iupc' ? 'as a large section on the IUPC Hub' : 'on this segment’s page'}. Only Team name, Institution and Status are shown.
          </p>
        </div>
      </Card>

      <Card
        title="Prizes"
        actions={<AddBtn onClick={() => onChange((s) => { s.prizes.push({ position: '', amount: 'BDT ' }); })} />}
      >
        <Field label="Total prize pool" className="max-w-xs mb-4"><Text value={seg.prizePool} onChange={(v) => set('prizePool', v)} className="font-mono" /></Field>
        {seg.prizes.length === 0 && <p className="text-xs text-slate-500">No breakdown — the page will show only the total.</p>}
        <div className="space-y-2">
          {seg.prizes.map((p, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-6 text-center text-[11px] font-mono text-slate-500">{i + 1}</span>
              <Text value={p.position} placeholder="Champion" onChange={(v) => onChange((s) => { s.prizes[i].position = v; })} />
              <Text value={p.amount} placeholder="BDT 5,000" onChange={(v) => onChange((s) => { s.prizes[i].amount = v; })} className="font-mono max-w-[160px]" />
              <RowActions i={i} len={seg.prizes.length} onMove={(to) => onChange((s) => { s.prizes = move(s.prizes, i, to); })} onRemove={() => onChange((s) => { s.prizes.splice(i, 1); })} />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Key Facts" actions={<AddBtn onClick={() => onChange((s) => { s.highlights.push(''); })} />}>
        {seg.highlights.length === 0 && <p className="text-xs text-slate-500">Short one-line facts shown on the segment page (keep it concise).</p>}
        <div className="space-y-2">
          {seg.highlights.map((h, i) => (
            <div key={i} className="flex items-center gap-2">
              <Text value={h} onChange={(v) => onChange((s) => { s.highlights[i] = v; })} placeholder="e.g. Top 16 players compete at the venue." />
              <RowActions i={i} len={seg.highlights.length} onMove={(to) => onChange((s) => { s.highlights = move(s.highlights, i, to); })} onRemove={() => onChange((s) => { s.highlights.splice(i, 1); })} />
            </div>
          ))}
        </div>
      </Card>

      <Card title="Coordinator">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Name"><Text value={seg.coordinator.name} onChange={(v) => onChange((s) => { s.coordinator.name = v; })} /></Field>
          <Field label="Phone"><Text value={seg.coordinator.phone} onChange={(v) => onChange((s) => { s.coordinator.phone = v; })} /></Field>
        </div>
      </Card>

      <Card title="Rulebook">
        <Field label="Rulebook link (PDF)" hint="A /rules/… file on this site or any https link (e.g. Google Drive). Empty = no rulebook button.">
          <Text value={seg.rulebookUrl} onChange={(v) => onChange((s) => { s.rulebookUrl = v; })} placeholder="/rules/LU-CSE-FEST-2027-FIFA-Rulebook.pdf" className="font-mono" />
        </Field>
        {seg.rulebookUrl && (
          <a href={seg.rulebookUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-mono text-[#F5A623] hover:underline">Open rulebook ↗</a>
        )}
      </Card>
    </div>
  );
}
