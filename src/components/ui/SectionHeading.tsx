interface Props {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  /** Big outlined section number, e.g. "01". */
  index?: string;
  align?: 'center' | 'left';
  className?: string;
  /** Optional right-side slot (filters, links) shown beside the title on desktop. */
  children?: React.ReactNode;
}

/**
 * LU "index" section header: outlined section number · `// kicker` · title whose
 * accent word (`.lux-gold`) gets a marker stroke · ruler line with ticks.
 * Left-aligned by default (deliberately not the centred two-tone style).
 */
export default function SectionHeading({ eyebrow, title, subtitle, index, align = 'left', className = '', children }: Props) {
  const center = align === 'center';
  return (
    <div className={`sec-head ${center ? 'sec-head-center' : ''} ${className}`}>
      <div className={`flex flex-col gap-4 sm:gap-5 ${center ? 'items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between'}`}>
        <div className={`flex items-end gap-4 sm:gap-6 ${center ? 'justify-center' : ''}`}>
          {index && <span className="sec-index" aria-hidden="true">{index}</span>}
          <div className="min-w-0">
            <span className="sec-kicker">
              <span className="sec-slash">{'//'}</span> {eyebrow}
            </span>
            <h2 className="sec-title mt-2 text-[1.7rem] sm:text-5xl font-black text-white font-display leading-[1.05] tracking-tight">{title}</h2>
          </div>
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
      {subtitle && <p className="mt-4 max-w-2xl hidden sm:block text-sm sm:text-base text-slate-400 leading-relaxed">{subtitle}</p>}
      <div className="sec-rule" aria-hidden="true" />
    </div>
  );
}
