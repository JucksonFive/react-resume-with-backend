'use client';

import {useInView} from 'framer-motion';
import {FC, memo, useMemo, useRef} from 'react';

import {urlFor} from '../../client';
import {aboutData, SectionId} from '../../data/data';
import type {SanityImage} from '../../data/dataDef';
import {profile} from '../../data/profile';
import useProfileImage from '../../hooks/useProfileImage';
import Reveal from '../motion/Reveal';
import {CrtTv} from './About/CrtTv';
import {ProfileSticker} from './About/ProfileSticker';
import {type TerminalLine, TypingTerminal} from './About/TypingTerminal';

const HEADING_ID = 'about-heading';
const PROFILE_ALT = `${profile.name}, ${profile.jobTitle.toLowerCase()}`;
const AVAILABILITY_STATUS = 'Available for freelance & consulting';

const splitDescription = (description: string): {lead: string; rest: string} => {
  const trimmed = description.trim();
  const firstBreak = trimmed.indexOf('\n');
  if (firstBreak === -1) return {lead: trimmed, rest: ''};
  return {
    lead: trimmed.slice(0, firstBreak).trim(),
    rest: trimmed.slice(firstBreak).trim(),
  };
};

type Item = {label: string; text: string | number};

// Map aboutItems labels to terminal prefixes. Order here = render order.
const LABEL_TO_PREFIX: Array<{label: string; prefix: string}> = [
  {label: 'Location', prefix: 'location: '},
  {label: 'Age', prefix: 'age:      '},
  {label: 'Study', prefix: 'study:    '},
  {label: 'Employment', prefix: 'role:     '},
];

const buildTerminalLines = (items: Item[], name: string): TerminalLine[] => {
  const byLabel = (label: string): string | undefined => {
    const hit = items.find(i => i.label.toLowerCase() === label.toLowerCase());
    return hit ? String(hit.text) : undefined;
  };

  const lines: TerminalLine[] = [
    {prefix: '> ', text: 'booting phosphor display...'},
    {prefix: '> ', text: 'loading profile...'},
    {prefix: 'name:     ', text: name},
    {prefix: 'alias:    ', text: 'Jukkis'},
  ];

  for (const {label, prefix} of LABEL_TO_PREFIX) {
    const value = byLabel(label);
    if (value) lines.push({prefix, text: value});
  }

  lines.push({prefix: '> ', text: 'status: open to freelance & consulting.'});
  return lines;
};

const buildDescriptionLines = (lead: string, rest: string): TerminalLine[] => {
  const normalizeParagraph = (p: string): string => p.replace(/\s+/g, ' ').trim();
  const paragraphs: string[] = [];
  const leadClean = normalizeParagraph(lead);
  if (leadClean) paragraphs.push(leadClean);
  if (rest) {
    rest
      .split(/\n{2,}/)
      .map(normalizeParagraph)
      .filter(Boolean)
      .forEach(p => paragraphs.push(p));
  }
  // Insert a blank line between paragraphs for visual breathing room.
  const lines: TerminalLine[] = [];
  paragraphs.forEach((p, i) => {
    if (i > 0) lines.push({text: ''});
    lines.push({text: p});
  });
  return lines;
};

type AboutProps = Readonly<{
  /** Profile photo prerendered by `getStaticProps`; `undefined` makes the browser fetch it. */
  initialProfileImage?: SanityImage | null;
}>;

/**
 * About section: the heading beside a static, citable introduction and the
 * availability status, followed by the CRT terminal that types out the full
 * biography (also present as screen-reader text in the HTML).
 *
 * @param props - Optional prerendered profile photo.
 * @returns The About section.
 */
const About: FC<AboutProps> = memo(({initialProfileImage}) => {
  const {description, aboutItems} = aboutData;
  const {lead, rest} = splitDescription(description);
  const tvWrapperRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(tvWrapperRef, {margin: '-10% 0px -10% 0px'});
  const unifiedLines = useMemo<TerminalLine[]>(() => {
    const info = buildTerminalLines(aboutItems, profile.name);
    const body = buildDescriptionLines(lead, rest);
    // Blank separator gives visual breathing room between the info block and
    // the prose. It renders as an empty row (zero-width-space in TypingTerminal
    // keeps its height).
    return [...info, {text: ''}, ...body];
  }, [aboutItems, lead, rest]);

  const {image: profileImage, isLoading: profileLoading, error: profileError} = useProfileImage(initialProfileImage);
  const profileImageUrl = profileImage
    ? urlFor(profileImage.imgUrl).width(280).height(280).fit('crop').auto('format').url()
    : null;

  return (
    <section
      aria-labelledby={HEADING_ID}
      className="relative overflow-hidden bg-background pt-24 pb-8 sm:pt-32 sm:pb-12 lg:pt-40"
      id={SectionId.About}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">About</p>
          <div className="mt-3 grid gap-5 md:grid-cols-2 md:gap-x-12 lg:gap-x-16">
            <h2
              className="text-balance text-3xl leading-tight sm:text-4xl lg:text-5xl font-semibold tracking-tight text-foreground"
              id={HEADING_ID}>
              A developer who ships, listens, and iterates.
            </h2>
            <div>
              <p className="text-base text-muted-foreground lg:text-lg">{profile.summary}</p>
              <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-emerald-500/70" />
                {AVAILABILITY_STATUS}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10" ref={tvWrapperRef}>
          <Reveal direction="scale" fromScale={0.94}>
            <CrtTv
              sticker={
                <ProfileSticker
                  alt={PROFILE_ALT}
                  error={profileError}
                  imageUrl={profileImageUrl}
                  isLoading={profileLoading}
                />
              }>
              <div className="h-full w-full overflow-hidden text-left">
                <TypingTerminal
                  autoScroll
                  charsPerSecond={45}
                  className="h-full w-full"
                  lineDelay={0.5}
                  lines={unifiedLines}
                  start={inView}
                />
              </div>
            </CrtTv>
          </Reveal>
        </div>
      </div>
    </section>
  );
});

About.displayName = 'About';
export default About;
