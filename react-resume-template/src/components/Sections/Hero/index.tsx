import {MapPin, Mouse} from 'lucide-react';
import {type FC, memo} from 'react';

import {SectionId} from '../../../data/data';
import {profile} from '../../../data/profile';
import Socials from '../../Socials';
import AnimatedGradientBg from './AnimatedGradientBg';
import HeroCTA from './HeroCTA';
import HeroHeadline from './HeroHeadline';

// Layered entrance: headline, then CTA (0.15s delay + 0.12s stagger, matching
// STAGGER.loose). CSS keyframes rather than framer-motion, so the headline is
// visible as soon as the HTML and CSS arrive. The headline (LCP element) only
// settles into place; the CTA fades in. `motion-safe` skips both for users who
// prefer reduced motion.
const HEADLINE_ENTRANCE = 'motion-safe:animate-hero-settle motion-safe:[animation-delay:150ms]';
const CTA_ENTRANCE = 'motion-safe:animate-hero-rise motion-safe:[animation-delay:270ms]';

/**
 * Forest hero with the identity headline and primary calls to action.
 *
 * @returns The hero section.
 */
const Hero: FC = memo(() => (
  <section
    aria-labelledby="hero-heading"
    className="relative flex min-h-[clamp(36rem,78svh,46rem)] pt-28 pb-44 lg:min-h-[clamp(40rem,max(47vw,78svh),62rem)] lg:pb-[max(13.5rem,19.5vw)] w-full max-w-none items-center justify-center overflow-hidden bg-background"
    id={SectionId.Hero}>
    <AnimatedGradientBg />
    <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 text-center">
      <div className={HEADLINE_ENTRANCE} id="hero-heading">
        <HeroHeadline />
      </div>
      <div className={CTA_ENTRANCE}>
        <HeroCTA />
      </div>
    </div>
    <div className="absolute inset-x-0 bottom-6 mx-auto flex w-[89%] max-w-[93rem] items-center justify-between text-white">
      <div className="flex items-center gap-6">
        <Socials />
      </div>
      <a
        aria-label="Scroll to Currently Building"
        className="absolute left-1/2 hidden size-11 -translate-x-1/2 place-items-center rounded-full focus-visible:ring-2 md:grid"
        href="#expertise">
        <Mouse aria-hidden className="size-6" />
      </a>
      <span className="mr-16 flex items-center gap-1 text-sm font-medium sm:mr-20 xl:mr-12">
        <MapPin aria-hidden className="size-4 text-violet-200" />
        {profile.location.locality}, {profile.location.countryName}
      </span>
    </div>
  </section>
));

Hero.displayName = 'Hero';

export default Hero;
