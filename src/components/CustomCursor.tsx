'use client';

import { useEffect, useState } from 'react';

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(true);

  useEffect(() => {
    // Only activate on devices with fine pointer (mouse / trackpad)
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!hasFinePointer) {
      setIsTouchDevice(true);
      return;
    }
    setIsTouchDevice(false);

    const handlePointerMove = (e: PointerEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setIsVisible(true);

      const target = e.target as HTMLElement | null;
      if (target) {
        const interactive = target.closest(
          'a, button, [role="button"], input, select, textarea, label, [data-interactive="true"]'
        );
        setIsHovered(!!interactive);
      }
    };

    const handlePointerDown = () => setIsPressed(true);
    const handlePointerUp = () => setIsPressed(false);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, []);

  if (isTouchDevice || !isVisible) return null;

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 z-[999999] transition-transform duration-75 ease-out select-none will-change-transform"
      style={{
        // Align active click tip (left button corner) precisely with real pointer (x, y)
        transform: `translate3d(${pos.x - 7}px, ${pos.y - 2}px, 0) scale(${
          isPressed ? 0.85 : isHovered ? 1.25 : 1
        })`,
        transformOrigin: '7px 2px',
      }}
    >
      <div
        className={`relative transition-all duration-200 ${
          isHovered
            ? 'filter drop-shadow-[0_0_12px_rgba(245,166,35,0.85)]'
            : 'filter drop-shadow-[0_3px_8px_rgba(0,0,0,0.45)]'
        }`}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Sleek Modern Ergonomic Wireless Computer Mouse (No Cable) */}
          <g transform="rotate(-22 16 16)">
            {/* Outer Silhouette & Drop Contour */}
            <path
              d="M10.8 5.5 C10.8 3.5, 13 2, 16 2 C19 2, 21.2 3.5, 21.2 5.5 L21.5 18.5 C21.5 24, 19 28, 16 28 C13 28, 10.5 24, 10.5 18.5 Z"
              fill="#0A0D14"
            />

            {/* Mouse Chassis Shell */}
            <path
              d="M11 5.5 C11 3.8, 13.2 2.4, 16 2.4 C18.8 2.4, 21 3.8, 21 5.5 L21.2 18.5 C21.2 23.6, 18.8 27.2, 16 27.2 C13.2 27.2, 10.8 23.6, 10.8 18.5 Z"
              fill={isHovered ? '#1E293B' : '#1E2330'}
              stroke={isHovered ? '#F5A623' : '#64748B'}
              strokeWidth={isHovered ? 1.3 : 0.9}
            />

            {/* Active Left Click Subplate */}
            <path
              d="M11.2 6 C11.2 4.2, 13.2 2.8, 15.5 2.8 L15.5 12.5 L11.2 12.5 Z"
              fill={isHovered ? '#3B82F6' : '#334155'}
              opacity={isHovered ? 0.8 : 0.6}
            />

            {/* Button Seam Lines */}
            <line x1="16" y1="2.4" x2="16" y2="13.2" stroke="#0F121A" strokeWidth="0.9" />
            <line x1="11" y1="13.2" x2="21" y2="13.2" stroke="#0F121A" strokeWidth="0.7" opacity="0.7" />

            {/* Palm Rest Sleek Gloss Reflection */}
            <path
              d="M19.6 15 C20 18, 18.8 23.5, 16 25.5"
              stroke="#FFFFFF"
              strokeWidth="0.85"
              strokeLinecap="round"
              opacity={isHovered ? 0.6 : 0.3}
            />

            {/* Scroll Wheel Well */}
            <rect
              x="14.4"
              y="5.2"
              width="3.2"
              height="7"
              rx="1.6"
              fill="#0F121A"
              stroke={isHovered ? '#F5A623' : '#1E2430'}
              strokeWidth="0.6"
            />

            {/* Glowing Amber Scroll Wheel Roller */}
            <rect
              x="15"
              y="6.2"
              width="2"
              height="5"
              rx="1"
              fill={isHovered ? '#FDE047' : '#F5A623'}
            />
            <line x1="15" y1="8" x2="17" y2="8" stroke="#78350F" strokeWidth="0.5" />
            <line x1="15" y1="9.5" x2="17" y2="9.5" stroke="#78350F" strokeWidth="0.5" />

            {/* Status Cyber LED Dot */}
            <circle
              cx="16"
              cy="16.5"
              r="0.85"
              fill={isHovered ? '#F5A623' : '#38BDF8'}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
