import {FC, memo} from 'react';

// NOTE: The previous Hero pulled a `header` image from Sanity via `client.fetch`.
// The new design uses a generated animated gradient background instead, so that
// integration is deprecated here. Keep the Sanity `header` schema in the CMS
// until we decide whether to reuse it elsewhere.
// import {client, urlFor} from '../../../client';
import {SectionId} from '../../../data/data';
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
 * Full-viewport hero with the identity headline and primary calls to action.
 *
 * @returns The hero section.
 */
const Hero: FC = memo(() => (
  <section
    aria-labelledby="hero-heading"
    className="relative flex min-h-[100svh] w-full max-w-none items-center justify-center overflow-hidden bg-background"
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
  </section>
));

Hero.displayName = 'Hero';

export default Hero;
