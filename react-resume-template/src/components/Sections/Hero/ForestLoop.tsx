import {type FC, useEffect, useRef, useState} from 'react';

interface ForestLoopProps {
  readonly playing: boolean;
  readonly onBlocked: (blocked: true) => void;
  readonly onFailure: (failed: true) => void;
}

const ForestLoop: FC<ForestLoopProps> = ({playing, onBlocked, onFailure}) => {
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
      className={
        started ? 'absolute inset-0 size-full object-cover' : 'absolute inset-0 size-full object-cover opacity-0'
      }
      loop
      muted
      onError={() => onFailure(true)}
      onPlaying={() => setStarted(true)}
      playsInline
      preload="none"
      ref={video}
      src="/images/hero-forest.mp4"
      tabIndex={-1}
    />
  );
};

export default ForestLoop;
