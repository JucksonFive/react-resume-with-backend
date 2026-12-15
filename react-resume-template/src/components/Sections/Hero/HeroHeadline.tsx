import {AnimatePresence, motion, useReducedMotion} from 'framer-motion';
import {FC, useEffect, useState} from 'react';

import {profile} from '../../../data/profile';

const ROLES: readonly string[] = ['ships products', 'writes clean TS', 'obsesses over UX'] as const;

/**
 * Hero headline: an h1 naming the person, role and location, plus a rotating tagline.
 *
 * The first tagline role is rendered without an entrance animation so it is
 * visible in the server HTML; later rotations animate unless reduced motion is preferred.
 *
 * @returns The headline and tagline.
 */
const HeroHeadline: FC = () => {
  const shouldReduceMotion = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const id = globalThis.setInterval(() => {
      setRoleIndex(i => (i + 1) % ROLES.length);
    }, 2800);
    return () => globalThis.clearInterval(id);
  }, [shouldReduceMotion]);

  const currentRole = ROLES[roleIndex];

  return (
    <>
      {/* The eyebrow is part of the h1 so the page's main heading states who,
          what and where; it keeps the original eyebrow styling. */}
      <h1>
        <span className="block text-balance text-xs font-medium uppercase tracking-[0.18em] text-violet-300 drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)]">
          {profile.name} · {profile.jobTitle} · {profile.location.locality}, {profile.location.countryName}
        </span>{' '}
        <span className="mt-4 block text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
          <span className="text-zinc-200">Hi, I&apos;m</span>{' '}
          <span className="text-violet-300 bg-gradient-to-br from-violet-300 via-violet-200 to-white bg-clip-text text-transparent">
            {profile.alternateName}
          </span>
          .
        </span>
      </h1>
      <p className="mt-6 text-lg text-zinc-200/90 max-w-xl mx-auto drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)]">
        A full-stack engineer who{' '}
        {shouldReduceMotion ? (
          <span className="font-medium text-white">{ROLES[0]}</span>
        ) : (
          <span className="inline-block min-w-[10ch] text-left align-baseline">
            <AnimatePresence initial={false} mode="wait">
              <motion.span
                animate={{opacity: 1, y: 0}}
                className="inline-block font-medium text-white"
                exit={{opacity: 0, y: -8}}
                initial={{opacity: 0, y: 8}}
                key={currentRole}
                transition={{duration: 0.35, ease: [0.22, 1, 0.36, 1]}}>
                {currentRole}
              </motion.span>
            </AnimatePresence>
          </span>
        )}
        .
      </p>
    </>
  );
};

HeroHeadline.displayName = 'HeroHeadline';

export default HeroHeadline;
