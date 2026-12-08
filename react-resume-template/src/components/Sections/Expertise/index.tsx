import Image from 'next/image';
import type {FC} from 'react';

import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';

import Skills from './Skills';

const Expertise: FC = () => (
  <div className="bg-background text-foreground" id="expertise">
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <section aria-labelledby="kalma-title">
        <Card className="gap-4 p-5 shadow-none sm:p-7">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
            Currently building
          </p>
          <div className="grid items-center gap-5 md:grid-cols-[3fr_2fr] md:gap-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" id="kalma-title">
                KALMA
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">Perttula Game Studio</p>
              <p className="mt-3 max-w-md text-base leading-relaxed">
                A psychological horror game built with Unreal Engine, set in a snowbound northern town.
              </p>
              <ul aria-label="Project tags" className="mt-3 flex flex-wrap gap-2">
                {['Unreal Engine', 'Game Development', 'Indie Game'].map(tag => (
                  <li key={tag}>
                    <Badge className="rounded-md py-1" variant="outline">
                      {tag}
                    </Badge>
                  </li>
                ))}
              </ul>
              <a
                className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
                href="https://perttulagamestudio.com">
                Visit the studio <span aria-hidden>↗</span>
              </a>
            </div>
            <Image
              alt="A snow-covered street at night in KALMA"
              className="aspect-4/3 w-full rounded-lg object-cover"
              height={562}
              src="/images/kalma-street.webp"
              width={1040}
            />
          </div>
        </Card>
      </section>
      <Skills />
    </div>
  </div>
);

export default Expertise;
