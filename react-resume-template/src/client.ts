import {createClient} from '@sanity/client';
import {createImageUrlBuilder} from '@sanity/image-url';
import {SanityImageSource} from '@sanity/image-url';

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: 'production',
  apiVersion: '2022-02-01',
  useCdn: true,
  ignoreBrowserTokenWarning: true,
  token: process.env.NEXT_PUBLIC_SANITY_TOKEN,
});
const builder = createImageUrlBuilder(client);

export const urlFor = (source: SanityImageSource): ReturnType<typeof builder.image> => builder.image(source);
