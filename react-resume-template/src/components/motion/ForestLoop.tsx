import {type FC, useEffect, useRef, useState} from 'react';

import {cn} from '@/lib/utils';

interface ForestLoopProps {
  readonly src: string;
  readonly preload?: 'none' | 'auto';
  readonly className?: string;
  readonly playing: boolean;
  readonly onBlocked: (blocked: true) => void;
  readonly onFailure: (failed: true) => void;
}

const ForestLoop: FC<ForestLoopProps> = ({src, preload = 'none', className, playing, onBlocked, onFailure}) => {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const element = video.current;
    if (!element || !playing) return;
    let cancelled = false;
    element.play().catch((error: unknown) => {
      if (cancelled) return;
      if (error instanceof DOMException && error.name === 'NotAllowedError') onBlocked(true);
      else onFailure(true);
    });
    return () => {
      cancelled = true;
      element.pause();
    };
  }, [playing, onBlocked, onFailure]);

  return (
    <video
      aria-hidden="true"
      className={cn(
        'forest-loop pointer-events-none absolute inset-0 size-full select-none object-cover',
        !started && 'opacity-0',
        className,
      )}
      controls={false}
      disablePictureInPicture
      disableRemotePlayback
      inert
      loop
      muted
      onError={() => onFailure(true)}
      onPlaying={() => setStarted(true)}
      playsInline
      preload={preload}
      ref={video}
      src={src}
      tabIndex={-1}
    />
  );
};

export default ForestLoop;
