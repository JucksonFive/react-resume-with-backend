import {Pause, Play} from 'lucide-react';
import {type FC, memo, useState} from 'react';

import {urlFor} from '../../client';
import {SectionId, testimonial} from '../../data/data';
import type {SanityQuoteBackground} from '../../data/dataDef';
import useInterval from '../../hooks/useInterval';
import QuoteIcon from '../Icon/QuoteIcon';

const {testimonials} = testimonial;

const Testimonials: FC<{quoteBackgroundImage?: SanityQuoteBackground | null}> = memo(({quoteBackgroundImage}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const active = testimonials[activeIndex];

  const chooseQuote = (index: number): void => {
    setPlaying(false);
    setActiveIndex(index);
  };
  useInterval(() => setActiveIndex(index => (index + 1) % testimonials.length), playing ? 10000 : null);

  if (!active) return null;
  const background = quoteBackgroundImage
    ? urlFor(quoteBackgroundImage.quoteBackground).width(1920).auto('format').url()
    : '/images/thoughts-background.webp';

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="relative isolate mt-20 scroll-mt-16 bg-cover bg-bottom px-5 pt-24 pb-40 text-center text-foreground lg:mt-28 lg:pt-36 lg:pb-52"
      id={SectionId.Testimonials}
      style={{backgroundImage: 'url(' + background + ')'}}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-background via-background/65 to-kalma-surface/40"
      />
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl" id="testimonials-heading">
        Thoughts I Often Steal<span className="text-primary">.</span>
      </h2>
      <QuoteIcon aria-hidden className="mx-auto mt-8 size-7 text-violet-900" />
      <figure
        className="mx-auto mt-4 flex min-h-40 max-w-3xl flex-col justify-center"
        aria-live={playing ? 'off' : 'polite'}
        aria-atomic="true">
        <blockquote className="font-serif text-2xl leading-snug text-balance italic sm:text-3xl">
          {active.text}
        </blockquote>
        <figcaption className="mt-5 font-semibold">{active.name}</figcaption>
      </figure>
      <div className="mt-5 flex items-center justify-center text-violet-950" role="group" aria-label="Quote controls">
        {testimonials.map(({name}, index) => (
          <button
            key={name}
            type="button"
            className="group grid h-11 w-9 cursor-pointer place-items-center rounded-lg focus-visible:outline-2"
            aria-label={'Quote by ' + name}
            aria-pressed={activeIndex === index}
            onClick={() => chooseQuote(index)}>
            <span
              aria-hidden
              className="h-2 w-2 rounded-full bg-current opacity-60 group-hover:opacity-100 group-aria-pressed:w-6 group-aria-pressed:opacity-100"
            />
          </button>
        ))}
        <button
          type="button"
          aria-label={playing ? 'Pause quotes' : 'Play quotes'}
          className="grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2"
          onClick={() => setPlaying(value => !value)}>
          {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
        </button>
      </div>
    </section>
  );
});

Testimonials.displayName = 'Testimonials';
export default Testimonials;
