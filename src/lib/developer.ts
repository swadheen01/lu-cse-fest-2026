/** Website developer credit — footer signature card and the /developer page. */
export const DEVELOPER = {
  name: 'Swadheen Islam Robi',
  department: 'Department of Computer Science & Engineering',
  departmentShort: 'CSE',
  university: 'Leading University',
  city: 'Sylhet, Bangladesh',
  photo: '/developer/robi-full.webp', // full photo (scripts/make-developer-photo.mjs)
  photoWidth: 760,
  photoHeight: 794,
  avatar: '/developer/robi.webp',
  links: [
    { key: 'facebook', label: 'Facebook', handle: 'sherlock.sir1', href: 'https://www.facebook.com/sherlock.sir1/', brand: '#1877F2' },
    { key: 'github', label: 'GitHub', handle: 'swadheen01', href: 'https://github.com/swadheen01', brand: '#24292F' },
    { key: 'linkedin', label: 'LinkedIn', handle: 'swadheen01', href: 'https://www.linkedin.com/in/swadheen01/', brand: '#0A66C2' },
  ],
  /** What this site is built with (true facts about this codebase). */
  stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Cloudflare Workers'],
} as const;
