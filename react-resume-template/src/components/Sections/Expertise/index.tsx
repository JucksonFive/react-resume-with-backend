import Image from 'next/image';
import {FC} from 'react';

import Skills from './Skills';

const Expertise: FC = () => (
  <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8" id="expertise">
    <section aria-labelledby="kalma-title" className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
      <div>
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
          Currently building
        </p>
        <h2 className="mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl" id="kalma-title">
          KALMA
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">Perttula Game Studio</p>
        <p className="mt-4 max-w-md text-base leading-relaxed text-foreground">
          A psychological horror game built with Unreal Engine, set in a snowbound northern town.
        </p>
        <a
          className="mt-4 inline-flex min-h-11 items-center gap-2 font-medium text-primary underline underline-offset-4"
          href="https://perttulagamestudio.com">
          Visit the studio <span aria-hidden>↗</span>
        </a>
      </div>
      <Image
        alt="A snow-covered street at night in KALMA"
        className="h-auto w-full rounded-xl"
        height={562}
        src="/images/kalma-street.webp"
        width={1040}
      />
    </section>
    <Skills />
  </div>
);

export default Expertise;
