import {Globe} from 'lucide-react';
import type {FC} from 'react';

import {SectionId} from '../../../data/data';
import KalmaGallery from './KalmaGallery';

const Expertise: FC = () => (
  <div className="mx-auto mt-8 w-[87%] max-w-[73rem] scroll-mt-24 md:mt-14" id={SectionId.Expertise}>
    <section
      aria-labelledby="kalma-title"
      className="grid overflow-hidden rounded-3xl bg-kalma-surface text-kalma-foreground shadow-lg md:grid-cols-[45%_55%]">
      <div className="self-center px-6 pt-7 md:py-10 md:pr-4 md:pl-9 lg:pl-13">
        <p className="flex items-center gap-3 text-xs font-semibold tracking-[.15em] uppercase">
          <span aria-hidden className="size-2 rounded-full bg-emerald-300 ring-4 ring-emerald-300/10" />
          Currently building
        </p>
        <h2 className="mt-5 text-4xl font-semibold tracking-wide lg:text-5xl" id="kalma-title">
          KALMA
        </h2>
        <p className="mt-1 text-kalma-muted">Perttula Game Studio</p>
        <p className="mt-4 max-w-sm text-base leading-relaxed text-pretty lg:text-lg">
          A psychological horror game built with Unreal Engine, set in a snowbound northern town.
        </p>
        <p className="mt-3 text-sm text-kalma-muted">Unreal Engine · Game Development</p>
        <a
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-kalma-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          href="https://perttulagamestudio.com">
          <Globe aria-hidden className="size-4" /> Visit the studio
        </a>
      </div>
      <KalmaGallery />
    </section>
  </div>
);

export default Expertise;
