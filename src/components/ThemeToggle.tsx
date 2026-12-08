'use client';

import { useTheme } from './ThemeProvider';
import { Sun, Moon } from 'lucide-react';
import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  // false during server render / hydration, true in the browser afterwards (no setState-in-effect)
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  if (!mounted) {
    return (
      <div
        className={`w-10 h-10 rounded-xl border border-slate-700/60 bg-[#161D2E]/80 ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`relative p-2.5 rounded-xl border transition-all duration-300 flex items-center justify-center group ${
        isDark
          ? 'border-slate-700/80 bg-[#161D2E]/90 text-[#F5A623] hover:border-[#F5A623] hover:bg-[#1A2236] hover:shadow-[0_0_15px_rgba(245,166,35,0.3)]'
          : 'border-slate-300/80 bg-white/95 text-[#1E4BAE] hover:border-[#1E4BAE] hover:bg-slate-50 hover:shadow-[0_0_15px_rgba(30,75,174,0.25)] shadow-sm'
      } ${className}`}
    >
      {isDark ? (
        <Sun
          size={18}
          className="transform transition-transform duration-500 group-hover:rotate-90 text-[#F5A623]"
        />
      ) : (
        <Moon
          size={18}
          className="transform transition-transform duration-500 group-hover:-rotate-12 text-[#1E4BAE]"
        />
      )}
    </button>
  );
}
