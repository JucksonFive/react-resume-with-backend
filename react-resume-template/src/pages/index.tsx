import type {GetStaticProps} from 'next';
import dynamic from 'next/dynamic';
import {memo, type ReactElement} from 'react';

import {client, urlFor} from '../client';
import Page from '../components/Layout/Page';
import About from '../components/Sections/About';
import Expertise from '../components/Sections/Expertise';
import Skills from '../components/Sections/Expertise/Skills';
import Footer from '../components/Sections/Footer';
import Hero from '../components/Sections/Hero';
import Projects from '../components/Sections/Projects';
import Testimonials from '../components/Sections/Testimonials';
import {type HomeContent, loadHomeStaticProps} from '../lib/homeContent';
import {homePageMeta} from '../seo/metadata';
import {buildHomeStructuredData, toProjectSummary} from '../seo/structuredData';

const Header = dynamic(() => import('../components/Sections/Header'), {ssr: false});

type HomeProps = Readonly<{
  /** Prerendered CMS content; `null` when Sanity was unreachable at build time. */
  content: HomeContent | null;
}>;

/**
 * Builds the home page JSON-LD from the prerendered CMS content.
 *
 * @param content - Prerendered content, or `null` when only static facts are available.
 * @returns The JSON-LD graph for the page.
 */
const buildStructuredData = (content: HomeContent | null): ReturnType<typeof buildHomeStructuredData> => {
  const profileImage = content?.profileImage;
  const profileImageUrl = profileImage
    ? urlFor(profileImage.imgUrl).width(512).height(512).fit('crop').auto('format').url()
    : undefined;
  const projects = (content?.portfolioItems ?? []).map(item =>
    toProjectSummary(
      item,
      typeof item.imgUrl === 'string' ? item.imgUrl : urlFor(item.imgUrl).width(800).height(500).url(),
    ),
  );

  return buildHomeStructuredData({profileImageUrl, projects});
};

/**
 * Home page: a single-page portfolio rendered from static data plus prerendered CMS content.
 *
 * @param props - Prerendered CMS content.
 * @returns The home page.
 */
const Home = memo(({content}: HomeProps): ReactElement => (
  <Page meta={homePageMeta} structuredData={buildStructuredData(content)}>
    <Header />
    <main className="bg-background text-foreground">
      <Hero />
      <Expertise />
      <About initialProfileImage={content === null ? undefined : content.profileImage} />
      <Skills />
      <Projects initialItems={content?.portfolioItems} />
      <Testimonials quoteBackgroundImage={content?.quoteBackgroundImage} />
    </main>
    <Footer />
  </Page>
));

Home.displayName = 'Home';

/**
 * Prerenders the home page with Sanity content and regenerates it in the background (ISR).
 *
 * @param context - Next.js static-props context; only `revalidateReason` is used.
 * @returns Props and revalidation interval.
 */
export const getStaticProps: GetStaticProps<HomeProps> = ({revalidateReason}) =>
  loadHomeStaticProps(
    (query, signal) => client.fetch(query, {}, {signal}),
    revalidateReason,
    (message, error) => console.warn(message, error),
  );

export default Home;
