import type {ReactElement} from 'react';

import Page from '../../components/Layout/Page';
import {audioPlayerPageMeta} from '../../seo/metadata';

/**
 * Placeholder audio player page. Reachable, but `noindex` and excluded from the
 * sitemap until it has real content.
 *
 * @returns The placeholder page.
 */
const AudioPlayer = (): ReactElement => (
  <Page meta={audioPlayerPageMeta}>
    <div>index</div>
  </Page>
);

export default AudioPlayer;
