'use client';

import {useReducedMotion} from 'framer-motion';
import {FC, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState} from 'react';

export type TerminalLine = string | {prefix?: string; text: string};

interface TypingTerminalProps {
  lines: TerminalLine[];
  /** Typing speed (characters per second). Default ~55. */
  charsPerSecond?: number;
  /** Delay before the first character is typed, in seconds. */
  startDelay?: number;
  /** Pause between lines, in seconds. */
  lineDelay?: number;
  /** Gate start until parent decides (e.g. in-view). */
  start?: boolean;
  /** When true, renders the output inside a bounded, overflow-hidden container
   * and pins the scroll position to the bottom as text is typed so the current
   * line stays in view. Parent must give the terminal a bounded height. */
  autoScroll?: boolean;
  onComplete?: () => void;
  className?: string;
}

const PHOSPHOR_FG = '#c4b5fd';
const PHOSPHOR_DIM = '#a78bfa';

const normalize = (line: TerminalLine): {prefix: string; text: string} =>
  typeof line === 'string' ? {prefix: '', text: line} : {prefix: line.prefix ?? '', text: line.text};

const TypingTerminal: FC<TypingTerminalProps> = ({
  lines,
  charsPerSecond = 55,
  startDelay = 0.2,
  lineDelay = 0.25,
  start = true,
  autoScroll = false,
  onComplete,
  className,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const normalized = useMemo(() => lines.map(normalize), [lines]);

  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [done, setDone] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifyComplete = useEffectEvent((): void => onComplete?.());

  const instant = shouldReduceMotion;
  const typing = start && !instant;

  // Reset typing state to the start whenever `start` is off (or lines change)
  // so that a false→true flip begins from an empty terminal rather than
  // resuming mid-way.
  useEffect(() => {
    if (!typing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets the typing state machine when the parent stops it; the reset must follow the prop change, not run during render
      setLineIndex(0);
      setCharIndex(0);
      setDone(false);
    }
  }, [typing, normalized]);

  useEffect(() => {
    if (!typing) return;

    const perChar = 1000 / charsPerSecond;
    const current = normalized[lineIndex];
    if (!current) return;

    if (charIndex === 0 && lineIndex === 0) {
      timeoutRef.current = setTimeout(() => setCharIndex(1), startDelay * 1000);
      return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    }

    if (charIndex < current.text.length) {
      timeoutRef.current = setTimeout(() => setCharIndex(c => c + 1), perChar);
      return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    }

    if (lineIndex < normalized.length - 1) {
      timeoutRef.current = setTimeout(() => {
        setLineIndex(i => i + 1);
        setCharIndex(0);
      }, lineDelay * 1000);
    } else if (!done) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- final step of the timer-driven state machine; every other step is scheduled from this same effect
      setDone(true);
      notifyComplete();
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [charIndex, lineIndex, normalized, charsPerSecond, lineDelay, startDelay, typing, done]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const screenReaderText = normalized.map(({prefix, text}) => (prefix ? `${prefix} ${text}` : text)).join('\n');

  type VisibleLine = {prefix: string; text: string; typed: string; isCurrent: boolean};
  const visibleLines: VisibleLine[] = instant
    ? normalized.map((line, i) => ({...line, typed: line.text, isCurrent: i === normalized.length - 1}))
    : typing
      ? normalized.slice(0, lineIndex + 1).map((line, i) => ({
          ...line,
          typed: i === lineIndex ? line.text.slice(0, charIndex) : line.text,
          isCurrent: i === lineIndex,
        }))
      : [];

  const showPlaceholderCursor = !instant && !typing;

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  // Pin-to-bottom as lines are typed. Runs when autoScroll is on and content
  // overflows; no-ops otherwise. Skipped in reduced-motion mode so users can
  // read at their own pace (outer container becomes scrollable instead).
  useLayoutEffect(() => {
    if (!autoScroll) return;
    if (instant) return;
    const container = scrollContainerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;
    if (content.scrollHeight <= container.clientHeight) return;
    container.scrollTop = content.scrollHeight - container.clientHeight;
  }, [autoScroll, instant, charIndex, lineIndex, typing, normalized]);

  // When typing is off (e.g. component scrolled out), reset to the top so the
  // re-entry on next in-view begins from the start.
  useEffect(() => {
    if (!autoScroll) return;
    if (typing) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTop = 0;
  }, [autoScroll, typing]);

  const body = (
    <>
      <span className="sr-only">{screenReaderText}</span>
      <div aria-hidden="true" className="whitespace-pre-wrap break-words" ref={contentRef}>
        {visibleLines.map((line, i) => {
          const showCursor = instant
            ? i === visibleLines.length - 1
            : line.isCurrent || (done && i === visibleLines.length - 1);
          const isBlank = !line.prefix && line.text === '';
          return (
            <div className="flex" key={i}>
              {line.prefix ? (
                <span className="shrink-0 whitespace-pre" style={{color: PHOSPHOR_DIM, opacity: 0.6}}>
                  {line.prefix}
                </span>
              ) : null}
              <span style={{color: PHOSPHOR_FG, textShadow: '0 0 6px rgba(168, 85, 247, 0.55)'}}>
                {line.typed}
                {/* Zero-width space keeps blank lines from collapsing to 0 height. */}
                {isBlank && !showCursor ? '​' : null}
                {showCursor ? <span className="terminal-cursor">▌</span> : null}
              </span>
            </div>
          );
        })}
        {showPlaceholderCursor ? (
          <div className="flex">
            <span style={{color: PHOSPHOR_FG, textShadow: '0 0 6px rgba(168, 85, 247, 0.55)'}}>
              <span className="terminal-cursor">▌</span>
            </span>
          </div>
        ) : null}
      </div>
    </>
  );

  const baseClasses = 'font-mono text-sm sm:text-base md:text-lg leading-relaxed';

  return (
    <div className={[baseClasses, className].filter(Boolean).join(' ')}>
      {autoScroll ? (
        <div
          className={['h-full w-full', instant ? 'overflow-y-auto' : 'overflow-hidden'].join(' ')}
          ref={scrollContainerRef}>
          {body}
        </div>
      ) : (
        body
      )}
      <style jsx>{`
        .terminal-cursor {
          display: inline-block;
          margin-left: 1px;
          animation: terminal-blink 1s steps(2, start) infinite;
        }
        @keyframes terminal-blink {
          to {
            visibility: hidden;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .terminal-cursor {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

TypingTerminal.displayName = 'TypingTerminal';

export {TypingTerminal};
