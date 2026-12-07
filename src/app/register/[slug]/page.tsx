import SegmentRegistrationForm from '@/components/SegmentRegistrationForm';
import { getSiteContent } from '@/lib/content/store';

interface Props {
  params: Promise<{ slug: string }>;
}

/**
 * Dedicated registration page for any segment without a hand-built form
 * (e.g. FIFA Open Challenge, Festival Arena, or segments added from the Admin panel).
 * Static folders under /register (iupc, poster-presentation, …) take precedence.
 * Unannounced segments show "announced soon" (handled inside SegmentRegistrationForm).
 */
const DEDICATED = new Set(['iupc', 'poster-presentation', 'pubg-mobile', 'fifa', 'efootball', 'outdoor-games']);

export async function generateStaticParams() {
  const content = await getSiteContent();
  return content.segments.filter((s) => !DEDICATED.has(s.slug)).map((s) => ({ slug: s.slug }));
}

export default async function SegmentRegisterPage({ params }: Props) {
  const { slug } = await params;
  return <SegmentRegistrationForm slug={slug} />;
}
