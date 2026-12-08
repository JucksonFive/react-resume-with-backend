import Image from 'next/image';
import type {FC} from 'react';

import Skills from './Skills';

const Expertise: FC = () => (
  <div className="scroll-mt-16 bg-background text-foreground" id="expertise">
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-16 sm:gap-12 sm:px-6 sm:pb-24 lg:px-8">
      <section
        aria-labelledby="kalma-title"
        className="grid items-center gap-5 rounded-xl bg-kalma-surface p-5 text-kalma-foreground sm:p-6 md:grid-cols-[3fr_2fr] md:gap-8">
        <div>
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-kalma-muted">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
            Currently building
          </p>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl" id="kalma-title">
            KALMA
          </h2>
          <p className="mt-1 text-sm text-kalma-muted">Perttula Game Studio</p>
          <p className="mt-3 max-w-md text-base leading-relaxed">
            A psychological horror game built with Unreal Engine, set in a snowbound northern town.
          </p>
          <p className="mt-3 text-sm text-kalma-muted">Unreal Engine · Game Development</p>
          <a
            className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-kalma-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            href="https://perttulagamestudio.com">
            Visit the studio <span aria-hidden>↗</span>
          </a>
        </div>
        <Image
          alt="A snow-covered street at night in KALMA"
          className="aspect-video w-full rounded-md object-cover md:aspect-[3/2]"
          height={562}
          src="/images/kalma-street.webp"
          width={1040}
        />
      </section>
      <Skills />
    </div>
  </div>
);

export default Expertise;
