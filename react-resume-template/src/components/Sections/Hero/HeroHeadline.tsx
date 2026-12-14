import type {FC} from 'react';

import {profile} from '../../../data/profile';

const HeroHeadline: FC = () => (
  <>
    <h1 className="text-white">
      <span className="flex items-center justify-center gap-4 text-xs font-semibold tracking-[.18em] text-violet-100 uppercase before:h-px before:w-8 before:bg-violet-200/60 after:h-px after:w-8 after:bg-violet-200/60 sm:text-sm">
        {profile.name}
      </span>
      <span className="sr-only">
        {' '}
        {profile.jobTitle} · {profile.location.locality}, {profile.location.countryName}.{' '}
      </span>
      <span className="mt-4 block text-[clamp(2.5rem,12vw,4.6rem)] leading-[1.08] font-semibold tracking-[-.05em] lg:text-[clamp(4.6rem,7.45vw,7rem)]">
        Hi, I’m <span className="text-violet-300">{profile.alternateName}.</span>
      </span>
    </h1>
    <p className="mx-auto mt-4 max-w-sm text-lg text-balance text-white drop-shadow-md sm:max-w-3xl lg:text-xl">
      Full-stack developer building web apps and indie games.
    </p>
  </>
);

export default HeroHeadline;
