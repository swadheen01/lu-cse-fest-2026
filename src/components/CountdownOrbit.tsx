'use client';

import { useId } from 'react';

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const R = 30;
const C = 2 * Math.PI * R;

const pad = (n: number) => String(n).padStart(2, '0');
const round = (n: number) => Math.round(n * 100) / 100;

/**
 * "Orbit" countdown: each unit is a gauge ring whose gradient arc shrinks as
 * time runs out, with a glowing comet tip. Styles: `.cd-*` in globals.css.
 */
export default function CountdownOrbit({ time, variant = 'capsule' }: { time: TimeLeft; variant?: 'capsule' | 'panel' | 'strip' }) {
  const panel = variant !== 'capsule';
  const uid = useId().replace(/:/g, '');
  const units = [
    { label: 'Days', value: time.days, frac: Math.min(time.days, 365) / 365, from: '#F5A623', to: '#E8431A' },
    { label: 'Hours', value: time.hours, frac: time.hours / 24, from: '#E8431A', to: '#F5A623' },
    { label: 'Minutes', value: time.minutes, frac: time.minutes / 60, from: '#38BDF8', to: '#2D63D4' },
    { label: 'Seconds', value: time.seconds, frac: time.seconds / 60, from: '#38BDF8', to: '#F5A623' },
  ];

  return (
    <div className={`cd-orbit ${variant === 'panel' ? 'cd-panel' : variant === 'strip' ? 'cd-strip' : ''}`} role="timer" aria-label={`${time.days} days ${time.hours} hours ${time.minutes} minutes ${time.seconds} seconds left`}>
      {units.map((u, i) => {
        const angle = u.frac * 2 * Math.PI - Math.PI / 2;
        // Rounded so server and client render identical attributes (no hydration mismatch)
        const tipX = round(36 + R * Math.cos(angle));
        const tipY = round(36 + R * Math.sin(angle));
        const offset = round(C * (1 - u.frac));
        const gid = `cd-${uid}-${i}`;
        return (
          <div key={u.label} className="contents">
            {i > 0 && !panel && <span className="cd-colon" aria-hidden="true">:</span>}
            <div className="cd-unit" aria-hidden="true">
              <svg viewBox="0 0 72 72" className="cd-ring">
                <defs>
                  <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={u.from} />
                    <stop offset="100%" stopColor={u.to} />
                  </linearGradient>
                </defs>
                {/* tick dial */}
                <circle cx="36" cy="36" r="34.5" className="cd-ticks" />
                {/* track */}
                <circle cx="36" cy="36" r={R} className="cd-track" />
                {/* remaining arc */}
                <circle
                  cx="36"
                  cy="36"
                  r={R}
                  fill="none"
                  stroke={`url(#${gid})`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={round(C)}
                  strokeDashoffset={offset}
                  transform="rotate(-90 36 36)"
                  className="cd-arc"
                />
                {u.frac > 0.002 && <circle cx={tipX} cy={tipY} r="3.2" fill={u.to} className="cd-tip" style={{ color: u.to }} />}
              </svg>
              <span className="cd-value">{pad(u.value)}</span>
              <span className="cd-label">{u.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
