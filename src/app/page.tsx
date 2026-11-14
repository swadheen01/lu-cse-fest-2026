import HeroSection from '@/components/HeroSection';
import MarqueeTicker from '@/components/MarqueeTicker';
import StatsSection from '@/components/StatsSection';
import FlagshipSpotlight from '@/components/FlagshipSpotlight';
import FeaturedArenas from '@/components/FeaturedArenas';
import TimelineSection from '@/components/TimelineSection';
import SponsorsSection from '@/components/SponsorsSection';
import VenueSection from '@/components/VenueSection';

export default function HomePage() {
  return (
    <div className="w-full">
      <HeroSection />
      <MarqueeTicker />
      <StatsSection />
      <FlagshipSpotlight />
      <FeaturedArenas />
      <TimelineSection />
      <SponsorsSection />
      <VenueSection />
    </div>
  );
}