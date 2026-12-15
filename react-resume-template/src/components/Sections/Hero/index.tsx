import {useInView} from 'framer-motion';
import {Pause, Play} from 'lucide-react';
import {type FC, memo, useRef, useState, useSyncExternalStore} from 'react';

import {SectionId} from '../../../data/data';
import AnimatedGradientBg from './AnimatedGradientBg';
import ForestLoop from './ForestLoop';
import HeroCTA from './HeroCTA';
import HeroHeadline from './HeroHeadline';

// Layered entrance: headline, then CTA (0.15s delay + 0.12s stagger, matching
// STAGGER.loose). CSS keyframes rather than framer-motion, so the headline is
// visible as soon as the HTML and CSS arrive. The headline (LCP element) only
// settles into place; the CTA fades in. `motion-safe` skips both for users who
// prefer reduced motion.
const HEADLINE_ENTRANCE = 'motion-safe:animate-hero-settle motion-safe:[animation-delay:150ms]';
const CTA_ENTRANCE = 'motion-safe:animate-hero-rise motion-safe:[animation-delay:270ms]';

const motionQuery = (): MediaQueryList => window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = (): boolean => motionQuery().matches;
const subscribeToMotion = (notify: () => void): (() => void) => {
  const query = motionQuery();
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};

/**
 * Full-viewport hero with the identity headline and primary calls to action.
 *
 * @returns The hero section.
 */
const Hero: FC = memo(() => {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section);
  const reduceMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => true);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const motionDisabled = reduceMotion || paused;
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] w-full max-w-none items-center justify-center overflow-hidden bg-background"
      id={SectionId.Hero}
      ref={section}>
      <AnimatedGradientBg paused={motionDisabled}>
        {!reduceMotion && !failed && (
          <ForestLoop playing={visible && !paused} onBlocked={setPaused} onFailure={setFailed} />
        )}
      </AnimatedGradientBg>
      {!reduceMotion && !failed && (
        <button
          type="button"
          className="absolute bottom-6 left-6 z-10 grid size-11 cursor-pointer place-items-center rounded-full border border-white/40 bg-black/50 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:bottom-8 sm:left-8"
          aria-label={paused ? 'Play hero animation' : 'Pause hero animation'}
          onClick={() => setPaused(value => !value)}>
          {paused ? <Play aria-hidden className="size-5" /> : <Pause aria-hidden className="size-5" />}
        </button>
      )}
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 text-center">
        <div className={HEADLINE_ENTRANCE} id="hero-heading">
          <HeroHeadline paused={motionDisabled} />
        </div>
        <div className={CTA_ENTRANCE}>
          <HeroCTA />
        </div>
      </div>
    </section>
  );
});

Hero.displayName = 'Hero';

export default Hero;
