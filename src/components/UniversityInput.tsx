'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, PenLine, Search } from 'lucide-react';
import { INSTITUTIONS, searchInstitutions } from '@/lib/universities';

interface Props {
  id: string;
  value: string;
  onChange: (v: string) => void;
  /** Same classes the form uses for its other inputs. */
  className: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
}

/**
 * Text input with Bangladeshi university suggestions while typing.
 * The last option is always "Not in the list — use what I typed", so any
 * institution can still be entered manually.
 */
export default function UniversityInput({ id, value, onChange, className, placeholder = 'Start typing, e.g. Leading University', required, maxLength = 160 }: Props) {
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const suggestions = useMemo(() => searchInstitutions(value, 8), [value]);
  const typed = value.trim();
  const exact = INSTITUTIONS.some((n) => n.toLowerCase() === typed.toLowerCase());
  // Options: suggestions + (manual entry, when something is typed that isn't an exact match)
  const showManual = typed.length > 0 && !exact;
  const total = suggestions.length + (showManual ? 1 : 0);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!wrapRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const choose = (i: number) => {
    if (i < suggestions.length) onChange(suggestions[i]);
    // manual option keeps the typed text as-is
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { setOpen(true); return; }
    if (!open || total === 0) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % total); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + total) % total); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape' || e.key === 'Tab') setOpen(false);
  };

  const opt = (i: number) =>
    `w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
      i === active ? 'bg-[#F5A623]/12 text-[#B86E05] dark:text-[#F5A623]' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
    }`;

  return (
    <div ref={wrapRef} className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-expanded={open && total > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && total > 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        required={required}
        maxLength={maxLength}
        value={value}
        placeholder={placeholder}
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => { setOpen(true); setActive(0); }}
        onKeyDown={onKeyDown}
        className={className}
      />

      {open && total > 0 && (
        <div
          id={listId}
          role="listbox"
          className="absolute z-30 left-0 right-0 mt-1.5 p-1.5 rounded-xl border bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-700 shadow-[0_18px_40px_rgba(0,0,0,0.45)] max-h-72 overflow-y-auto"
        >
          {!typed && (
            <p className="px-3 pt-1 pb-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">Suggestions</p>
          )}
          {suggestions.map((name, i) => (
            <button
              key={name}
              id={`${listId}-${i}`}
              type="button"
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={opt(i)}
            >
              {name === value ? <Check size={14} className="shrink-0 text-emerald-500" /> : <Search size={13} className="shrink-0 opacity-40" />}
              <span className="leading-snug">{name}</span>
            </button>
          ))}
          {showManual && (
            <button
              id={`${listId}-${suggestions.length}`}
              type="button"
              role="option"
              aria-selected={active === suggestions.length}
              onMouseEnter={() => setActive(suggestions.length)}
              onClick={() => choose(suggestions.length)}
              className={`${opt(suggestions.length)} ${suggestions.length ? 'mt-1 border-t border-slate-200 dark:border-white/[0.06] rounded-t-none pt-2.5' : ''}`}
            >
              <PenLine size={14} className="shrink-0 text-[#38BDF8]" />
              <span className="min-w-0">
                <span className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">Not in the list? Enter manually</span>
                <span className="block truncate">Use “{typed}”</span>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
