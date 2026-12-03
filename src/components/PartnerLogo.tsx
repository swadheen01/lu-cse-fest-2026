/* eslint-disable @next/next/no-img-element */
/**
 * Official partner logos (theme-aware). Falls back to the plain name when we
 * have no logo file for it, so an admin can change `iupc.poweredBy` freely.
 * Files live in /public/partners (Phitron's are its official SVG from phitron.io).
 */
const LOGOS: Record<string, { light: string; dark: string; ratio: number }> = {
  phitron: { light: '/partners/phitron.svg', dark: '/partners/phitron-white.svg', ratio: 847 / 183 },
  lucc: { light: '/partners/lucc-dark.png', dark: '/partners/lucc-white.png', ratio: 916 / 392 },
};

export function partnerLogo(name: string) {
  return LOGOS[name.trim().toLowerCase()];
}

interface Props {
  name: string;
  /** Rendered height in px; width follows the logo's aspect ratio. */
  height?: number;
  className?: string;
  /** Classes for the text fallback. */
  textClassName?: string;
}

export default function PartnerLogo({ name, height = 32, className = '', textClassName = 'font-bold text-white' }: Props) {
  const logo = partnerLogo(name);
  if (!logo) return <span className={textClassName}>{name}</span>;
  const width = Math.round(height * logo.ratio);
  return (
    <span className={`inline-flex items-center ${className}`} style={{ height }}>
      <img src={logo.dark} alt={name} width={width} height={height} className="logo-dark-theme h-full w-auto" />
      <img src={logo.light} alt={name} width={width} height={height} className="logo-light-theme h-full w-auto" />
    </span>
  );
}
