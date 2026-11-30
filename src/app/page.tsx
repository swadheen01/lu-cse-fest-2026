import HeroSection from '@/components/HeroSection';
import MarqueeTicker from '@/components/MarqueeTicker';
import StatsSection from '@/components/StatsSection';
import FlagshipSpotlight from '@/components/FlagshipSpotlight';
import SegmentsGrid from '@/components/SegmentsGrid';
import TimelineSection from '@/components/TimelineSection';
import PreviousEventsSection from '@/components/PreviousEventsSection';
import SponsorsSection from '@/components/SponsorsSection';
import VenueSection from '@/components/VenueSection';

export default function HomePage() {
  return (
    <div className="w-full">
      <HeroSection />
      <MarqueeTicker />
      <StatsSection />
      <FlagshipSpotlight />
      <SegmentsGrid />
      <TimelineSection />
      <PreviousEventsSection />
      <SponsorsSection />
      <VenueSection />
    </div>
  );
}