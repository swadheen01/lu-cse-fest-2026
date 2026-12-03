import HeroSection from '@/components/HeroSection';
import MarqueeTicker from '@/components/MarqueeTicker';
import SegmentsGrid from '@/components/SegmentsGrid';
import TimelineSection from '@/components/TimelineSection';
import PreviousEventsSection from '@/components/PreviousEventsSection';
import SponsorsSection from '@/components/SponsorsSection';
import VenueSection from '@/components/VenueSection';

// Homepage stays an overview: segment names + basics. Full details live on each segment page.
export default function HomePage() {
  return (
    <div className="w-full">
      <HeroSection />
      <MarqueeTicker />
      <SegmentsGrid />
      <TimelineSection />
      <PreviousEventsSection />
      <SponsorsSection />
      <VenueSection />
    </div>
  );
}
