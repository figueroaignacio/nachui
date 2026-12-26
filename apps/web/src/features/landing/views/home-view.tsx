import { LandingCatalog } from '@/features/landing/components/landing-catalog';
import { LandingHero } from '@/features/landing/components/landing-hero';

export function HomeView() {
  return (
    <div className="landing-stage bg-island flex flex-col rounded-lg px-5 shadow-xs sm:rounded-xl md:px-8">
      <div aria-hidden="true" className="landing-veil">
        <div />
      </div>
      <LandingHero />
      <LandingCatalog />
    </div>
  );
}
