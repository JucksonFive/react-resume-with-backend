import {useInView} from 'framer-motion';
import {Pause, Play} from 'lucide-react';
import {type FC, memo, useRef, useState} from 'react';

import {urlFor} from '../../client';
import {SectionId, testimonial} from '../../data/data';
import type {SanityQuoteBackground} from '../../data/dataDef';
import useInterval from '../../hooks/useInterval';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion';
import QuoteIcon from '../Icon/QuoteIcon';
import ForestLoop from '../motion/ForestLoop';

const {testimonials} = testimonial;

const Testimonials: FC<{quoteBackgroundImage?: SanityQuoteBackground | null}> = memo(({quoteBackgroundImage}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const active = testimonials[activeIndex];
  const section = useRef<HTMLElement>(null);
  const nearby = useInView(section, {margin: '240px 0px', once: true});
  const visible = useInView(section);
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  const showVideo = nearby && !reducedMotion && !failed;

  const landscapePlaying = visible && !paused;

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
      ref={section}
      id={SectionId.Testimonials}
      style={{backgroundImage: `url("${background}")`}}>
      {showVideo && (
        <>
          <ForestLoop
            className="-z-20 object-bottom"
            src="/images/thoughts-forest.mp4"
            preload="auto"
            playing={landscapePlaying}
            onBlocked={setPaused}
            onFailure={setFailed}
          />
          <div
            aria-hidden
            className="thoughts-mist pointer-events-none absolute inset-0 -z-15 overflow-hidden"
            style={{animationPlayState: landscapePlaying ? 'running' : 'paused'}}
          />
          <button
            type="button"
            aria-label={paused ? 'Play landscape animation' : 'Pause landscape animation'}
            className="absolute bottom-6 left-6 grid size-11 cursor-pointer place-items-center rounded-full border border-white/40 bg-black/50 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:bottom-8 sm:left-8"
            onClick={() => setPaused(value => !value)}>
            {paused ? <Play aria-hidden className="size-5" /> : <Pause aria-hidden className="size-5" />}
          </button>
        </>
      )}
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
