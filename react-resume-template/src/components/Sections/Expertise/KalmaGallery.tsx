import {Maximize} from 'lucide-react';
import Image from 'next/image';
import {type FC, useEffect, useState} from 'react';

import Modal from '../../Modal/Modal';

const SCENES = [
  {file: 'street', name: 'Frozen Main Street', alt: 'A snow-covered street at night in KALMA'},
  {file: 'night', name: 'Neon in the Snow', alt: 'Street lights above a snow-covered hydrant'},
  {file: 'hall', name: 'The Last Ride', alt: 'An empty aisle between rows of seats in dim light'},
  {file: 'alley', name: 'Silent Back Alley', alt: 'A snowy courtyard between brick buildings'},
] as const;

const KalmaGallery: FC = () => {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const scene = SCENES[index];
  const src = '/images/kalma-' + scene.file + '.webp';

  useEffect(() => {
    if (!expanded) return;
    const move = (event: KeyboardEvent): void => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      setIndex(current => (current + direction + SCENES.length) % SCENES.length);
    };
    document.addEventListener('keydown', move);
    return () => document.removeEventListener('keydown', move);
  }, [expanded]);

  const controls = (
    <div role="group" aria-label="KALMA screenshots" className="flex w-fit rounded-full bg-black/70 px-2 text-white">
      {SCENES.map(({file, name}, position) => (
        <button
          key={file}
          type="button"
          aria-label={'Show ' + name}
          aria-pressed={position === index}
          className="group grid h-11 w-8 cursor-pointer place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-white"
          onClick={() => setIndex(position)}>
          <span
            aria-hidden
            className="h-2 w-2 rounded-full bg-white/70 group-hover:bg-white group-aria-pressed:w-6 group-aria-pressed:bg-white"
          />
        </button>
      ))}
    </div>
  );

  return (
    <div className="relative w-full min-h-44 max-md:aspect-video">
      <button
        type="button"
        className="absolute inset-0 cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        aria-label="Enlarge KALMA screenshot"
        aria-haspopup="dialog"
        onClick={() => setExpanded(true)}>
        <Image alt={scene.alt} className="object-cover" fill sizes="(max-width: 768px) 87vw, 630px" src={src} />
        <span
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-kalma-surface to-transparent to-30% md:bg-linear-to-r md:to-40%"
        />
        <span className="absolute bottom-3 left-3 grid size-11 place-items-center rounded-full border border-white/40 bg-black/60 text-white md:top-5 md:right-5 md:left-auto">
          <Maximize aria-hidden className="size-5" />
        </span>
      </button>
      <div className="absolute right-3 bottom-3 md:right-5 md:bottom-5">{controls}</div>
      <Modal isOpen={expanded} handleClose={() => setExpanded(false)} ariaLabel="KALMA gallery">
        <Image width={1040} height={562} alt={scene.alt} className="max-h-[65svh] w-full object-contain" src={src} />
        <div className="flex flex-wrap items-center justify-between gap-2 bg-kalma-surface px-5 py-3 text-kalma-foreground">
          <p aria-live="polite">{scene.name}</p>
          {controls}
        </div>
      </Modal>
    </div>
  );
};

export default KalmaGallery;
