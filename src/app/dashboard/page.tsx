'use client';

import { useState, useMemo, useSyncExternalStore, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  Printer,
  Award,
  Search,
  Check,
  Copy,
  Utensils,
  Shirt,
} from 'lucide-react';

type TeamStatus = 'prereg' | 'shortlist' | 'payment_pending' | 'confirmed';
interface StoredTeam {
  id?: string;
  teamName?: string;
  segment?: string;
  university?: string;
  status?: TeamStatus;
  contestants?: { name?: string; studentId?: string; tshirt?: string }[];
}
const noopSubscribe = () => () => {};

function DashboardContent() {
  const searchParams = useSearchParams();
  const urlTeamId = searchParams.get('teamId') || 'LU27-IUPC-4821';

  const [searchId, setSearchId] = useState(urlTeamId);
  const [copied, setCopied] = useState(false);

  // Volunteer scanner simulator state
  const [checkedIn, setCheckedIn] = useState(false);
  const [tshirtIssued, setTshirtIssued] = useState(false);
  const [foodIssued, setFoodIssued] = useState(false);

  // Team saved in this browser by a registration form (read directly — no setState-in-effect)
  const stored = useSyncExternalStore(
    noopSubscribe,
    () => {
      try { return localStorage.getItem(`team_${urlTeamId}`); } catch { return null; }
    },
    () => null,
  );

  // Demo team data, overridden by the stored team when there is one
  const team = useMemo(() => {
    const demo = {
      id: urlTeamId,
      teamName: 'Null Pointers',
      segment: 'IUPC',
      university: 'Shahjalal University of Science & Technology',
      status: 'confirmed' as TeamStatus,
      contestants: [
        { name: 'Sabbir Ahmed', role: 'Team Leader', id: '2019331001', tshirt: 'L' },
        { name: 'Fahim Hasan', role: 'Contestant 2', id: '2019331045', tshirt: 'M' },
        { name: 'Sadia Rahman', role: 'Contestant 3', id: '2019331088', tshirt: 'S' },
      ],
      coach: 'Dr. Ahsan Habib',
      hallRoom: 'Lab 4 - Terminal 12',
    };
    if (!stored) return demo;
    try {
      const parsed = JSON.parse(stored) as StoredTeam;
      return {
        ...demo,
        id: parsed.id ?? demo.id,
        teamName: parsed.teamName ?? demo.teamName,
        segment: parsed.segment ?? demo.segment,
        university: parsed.university ?? demo.university,
        status: parsed.status ?? demo.status,
        contestants: Array.isArray(parsed.contestants)
          ? parsed.contestants.map((c, i) => ({
              name: c.name || `Member ${i + 1}`,
              role: i === 0 ? 'Team Leader' : `Contestant ${i + 1}`,
              id: c.studentId || '20210000',
              tshirt: c.tshirt || 'L',
            }))
          : demo.contestants,
      };
    } catch {
      return demo;
    }
  }, [stored, urlTeamId]);

  const copyRef = () => {
    navigator.clipboard.writeText(team.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const printPass = () => {
    window.print();
  };

  return (
    <div className="min-h-screen pt-32 pb-16 px-4 bg-[#0D0F1A]">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* ── Top Bar & Search ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs uppercase font-mono text-[#38BDF8] tracking-widest font-semibold">
              Participant Pass & Team Dashboard
            </span>
            <h1
              className="text-2xl sm:text-3xl font-bold text-white mt-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Team Portal: <span className="text-[#F5A623]">{team.teamName}</span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Lookup Reference ID..."
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-700 bg-[#111827] text-xs text-white font-mono focus:outline-none focus:border-[#F5A623]"
            />
            <Link
              href={`/dashboard?teamId=${searchId}`}
              className="p-2 rounded-lg bg-[#F5A623] text-[#0D0F1A] text-xs font-bold font-mono hover:bg-[#F5A623]/90"
            >
              <Search size={16} />
            </Link>
          </div>
        </div>

        {/* ── State Machine Pipeline ── */}
        <div className="rounded-2xl p-6 bg-[#111827] border border-slate-800">
          <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-4">
            Registration Lifecycle Pipeline
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                step: '1. Pre-Registered',
                desc: 'Application logged',
                active: true,
                done: true,
              },
              {
                step: '2. Shortlisted',
                desc: 'Slot allocated',
                active: team.status !== 'prereg',
                done: team.status !== 'prereg',
              },
              {
                step: '3. Payment Verified',
                desc: 'BDT 5,000 / 6,000 received',
                active: team.status === 'confirmed',
                done: team.status === 'confirmed',
              },
              {
                step: '4. Confirmed & Issued',
                desc: 'Admit Pass Ready',
                active: team.status === 'confirmed',
                done: team.status === 'confirmed',
              },
            ].map((p, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl border text-center transition-all ${
                  p.done
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-800 bg-[#161D2E] text-slate-500'
                }`}
              >
                <div className="flex items-center justify-center gap-1 text-xs font-bold font-mono mb-1">
                  {p.done ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                  <span>{p.step}</span>
                </div>
                <p className="text-[11px] text-slate-400">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── DIGITAL ADMIT CARD / QR CHECK-IN PASS ── */}
        <div className="rounded-3xl border-2 border-[#F5A623]/40 bg-gradient-to-br from-[#161D2E] via-[#111827] to-[#0D0F1A] p-6 sm:p-10 relative overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-[#F5A623] shadow-[0_0_10px_#F5A623]" />
              <div>
                <p className="text-xs uppercase font-mono tracking-widest text-[#38BDF8]">
                  Official Digital Entry Pass
                </p>
                <h2 className="font-brand text-xl sm:text-2xl text-white">
                  LU CSE FEST 2027
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyRef}
                className="px-3 py-1.5 rounded-lg border border-slate-700 bg-[#0D0F1A] text-xs font-mono text-slate-300 hover:text-white flex items-center gap-1.5"
              >
                {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                {team.id}
              </button>
              <button
                onClick={printPass}
                className="px-4 py-1.5 rounded-lg bg-[#F5A623] text-[#0D0F1A] text-xs font-bold font-mono flex items-center gap-1.5 hover:bg-[#F5A623]/90"
              >
                <Printer size={13} /> Print Pass
              </button>
            </div>
          </div>

          {/* Pass Body: Info + QR Code */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8 items-center">
            {/* Left: Team and Venue Info */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <p className="text-xs uppercase font-mono text-slate-400">Team Name</p>
                <p className="text-2xl font-bold text-white font-display mt-0.5">{team.teamName}</p>
                <p className="text-sm text-[#F5A623] font-medium">{team.university}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-xs uppercase font-mono text-slate-400">Segment</p>
                  <p className="text-sm font-semibold text-white mt-0.5">{team.segment}</p>
                </div>
                <div>
                  <p className="text-xs uppercase font-mono text-slate-400">Venue / Seat</p>
                  <p className="text-sm font-semibold text-[#38BDF8] mt-0.5 font-mono">
                    {team.hallRoom}
                  </p>
                </div>
              </div>

              {/* Members */}
              <div className="pt-2">
                <p className="text-xs uppercase font-mono text-slate-400 mb-2">Registered Members</p>
                <div className="space-y-1.5">
                  {team.contestants.map((c, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#0D0F1A] border border-slate-800"
                    >
                      <span className="text-slate-200 font-medium">
                        {c.name} <span className="text-slate-500 font-mono">({c.id})</span>
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-mono text-slate-400">
                          Size: <strong className="text-white">{c.tshirt}</strong>
                        </span>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-[#F5A623]">
                          {c.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: SVG QR Code Display */}
            <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white border-4 border-[#F5A623] shadow-lg text-center">
              {/* Scalable Mock QR Code Vector */}
              <div className="w-36 h-36 relative">
                <svg viewBox="0 0 100 100" className="w-full h-full" fill="#0D0F1A">
                  {/* Outer corner squares */}
                  <rect x="5" y="5" width="25" height="25" rx="3" fill="#0D0F1A" />
                  <rect x="9" y="9" width="17" height="17" rx="2" fill="#FFFFFF" />
                  <rect x="13" y="13" width="9" height="9" fill="#0D0F1A" />

                  <rect x="70" y="5" width="25" height="25" rx="3" fill="#0D0F1A" />
                  <rect x="74" y="9" width="17" height="17" rx="2" fill="#FFFFFF" />
                  <rect x="78" y="13" width="9" height="9" fill="#0D0F1A" />

                  <rect x="5" y="70" width="25" height="25" rx="3" fill="#0D0F1A" />
                  <rect x="9" y="74" width="17" height="17" rx="2" fill="#FFFFFF" />
                  <rect x="13" y="78" width="9" height="9" fill="#0D0F1A" />

                  {/* Dense pattern dots */}
                  <rect x="35" y="10" width="6" height="6" />
                  <rect x="45" y="10" width="8" height="4" />
                  <rect x="58" y="8" width="6" height="8" />
                  <rect x="35" y="22" width="12" height="6" />
                  <rect x="52" y="20" width="12" height="8" />

                  <rect x="10" y="38" width="15" height="8" />
                  <rect x="30" y="35" width="8" height="14" />
                  <rect x="42" y="36" width="16" height="10" />
                  <rect x="65" y="38" width="10" height="8" />
                  <rect x="80" y="35" width="12" height="12" />

                  <rect x="12" y="52" width="14" height="10" />
                  <rect x="32" y="55" width="10" height="8" />
                  <rect x="48" y="52" width="16" height="12" />
                  <rect x="70" y="52" width="12" height="10" />
                  <rect x="86" y="55" width="8" height="8" />

                  <rect x="36" y="72" width="10" height="10" />
                  <rect x="50" y="70" width="12" height="8" />
                  <rect x="68" y="72" width="8" height="14" />
                  <rect x="82" y="70" width="12" height="10" />
                  <rect x="40" y="86" width="18" height="8" />
                  <rect x="64" y="88" width="16" height="6" />
                </svg>
              </div>

              <p className="mt-3 text-[11px] font-mono font-bold text-slate-800">
                PASS: {team.id}
              </p>
              <p className="text-[10px] text-slate-500 font-mono">Present at LU Registration Desk</p>
            </div>
          </div>

          {/* Kit & Attendance Checklist */}
          <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-4">
              <span
                className={`flex items-center gap-1.5 font-mono ${
                  checkedIn ? 'text-emerald-400 font-semibold' : 'text-slate-400'
                }`}
              >
                <CheckCircle2 size={14} className={checkedIn ? 'text-emerald-400' : 'text-slate-600'} />
                Campus Check-in: {checkedIn ? 'Verified' : 'Pending'}
              </span>
              <span
                className={`flex items-center gap-1.5 font-mono ${
                  tshirtIssued ? 'text-emerald-400 font-semibold' : 'text-slate-400'
                }`}
              >
                <Shirt size={14} className={tshirtIssued ? 'text-emerald-400' : 'text-slate-600'} />
                T-Shirts: {tshirtIssued ? 'Claimed' : 'Unclaimed'}
              </span>
              <span
                className={`flex items-center gap-1.5 font-mono ${
                  foodIssued ? 'text-emerald-400 font-semibold' : 'text-slate-400'
                }`}
              >
                <Utensils size={14} className={foodIssued ? 'text-emerald-400' : 'text-slate-600'} />
                Food Token: {foodIssued ? 'Redeemed' : 'Valid'}
              </span>
            </div>

            <span className="text-[11px] font-mono text-slate-500">
              Department of CSE · Leading University, Sylhet
            </span>
          </div>
        </div>

        {/* ── VOLUNTEER DESK SIMULATOR (Live Demo Feature) ── */}
        <div className="rounded-2xl p-6 bg-[#111827] border border-dashed border-[#38BDF8]/40">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#38BDF8] font-bold">
                Desk Scanner Simulator (Staff / Volunteer View)
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Simulate what happens when campus volunteers scan this QR pass at the registration desk.
              </p>
            </div>
            <span className="text-[10px] font-mono px-2 py-1 rounded bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/30">
              Interactive Test Mode
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setCheckedIn(!checkedIn)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all ${
                checkedIn
                  ? 'bg-emerald-500 text-[#0D0F1A]'
                  : 'border border-slate-700 text-slate-300 hover:border-[#38BDF8]'
              }`}
            >
              {checkedIn ? '✓ Attendance Checked In' : 'Scan & Verify Attendance'}
            </button>

            <button
              onClick={() => setTshirtIssued(!tshirtIssued)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all ${
                tshirtIssued
                  ? 'bg-emerald-500 text-[#0D0F1A]'
                  : 'border border-slate-700 text-slate-300 hover:border-[#38BDF8]'
              }`}
            >
              {tshirtIssued ? '✓ T-Shirts Handed Out (3)' : 'Issue Event T-Shirts'}
            </button>

            <button
              onClick={() => setFoodIssued(!foodIssued)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all ${
                foodIssued
                  ? 'bg-emerald-500 text-[#0D0F1A]'
                  : 'border border-slate-700 text-slate-300 hover:border-[#38BDF8]'
              }`}
            >
              {foodIssued ? '✓ Lunch Token Redeemed' : 'Issue Lunch Token'}
            </button>
          </div>
        </div>

        {/* ── Post-Event E-Certificate Section ── */}
        <div className="rounded-2xl p-6 bg-[#111827] border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#F5A623]/10 border border-[#F5A623]/30 flex items-center justify-center text-[#F5A623] shrink-0">
              <Award size={24} />
            </div>
            <div>
              <h3 className="text-white font-bold text-base font-display">
                Verifiable Digital E-Certificate
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Certificates of Participation & Excellence will automatically unlock for confirmed participants following the Grand Award Ceremony on January 30.
              </p>
            </div>
          </div>
          <button
            disabled
            className="px-5 py-2.5 rounded-xl text-xs font-mono font-bold bg-slate-800 text-slate-500 cursor-not-allowed shrink-0"
          >
            Unlocks Post-Contest
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen py-32 text-center text-slate-400 font-mono">
          Loading team dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}