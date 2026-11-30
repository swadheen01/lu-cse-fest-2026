interface Props {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  align?: 'center' | 'left';
  className?: string;
}

/** Consistent premium section header: eyebrow rule → display title → optional one-line subtitle. */
export default function SectionHeading({ eyebrow, title, subtitle, align = 'center', className = '' }: Props) {
  const center = align === 'center';
  return (
    <div className={`${center ? 'text-center mx-auto' : ''} max-w-2xl ${className}`}>
      <span className={`lux-eyebrow ${center ? 'lux-center' : ''}`}>{eyebrow}</span>
      <h2 className="mt-4 text-4xl sm:text-5xl font-black text-white font-display leading-[1.05]">{title}</h2>
      {subtitle && <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">{subtitle}</p>}
    </div>
  );
}
