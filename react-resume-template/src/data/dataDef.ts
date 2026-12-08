import {StaticImageData} from 'next/image';
import {ComponentType, FC, ReactNode, SVGProps} from 'react';

import {IconProps} from '../components/Icon/Icon';

export interface HomepageMeta {
  title: string;
  description: string;
  author: string;
  keywords: string;
  ogImageUrl?: string;
  children?: ReactNode;
}
//Portfolio image section
export interface SanityImage {
  _id: string;
  _createdAt: string;
  name: string;
  imgUrl: {
    asset: {
      url: string;
    };
  };
}

/**
 * About section
 */
export interface About {
  profileImageSrc?: string | SanityImage[];
  description: string;
  aboutItems: AboutItem[];
}

interface AboutItem {
  label: string;
  text: string | number;
  Icon?: ComponentType<SVGProps<SVGSVGElement>>;
}

/**
 * Portfolio section
 */
export interface PortfolioItem {
  title: string;
  description: string;
  url?: string;
  gitUrl?: string;
  imgUrl: string | StaticImageData | SanityImage[];
  modalTitle: string;
  modalDescription?: string;
  modalImgUrl?: string | StaticImageData | SanityImage[];
  category?: 'audio' | 'fullstack' | 'game';
  /** ISO 8601 timestamp set by Sanity. */
  _updatedAt: string;
}

/**
 * Testimonial section
 */
export interface TestimonialSection {
  imageSrc?: string | StaticImageData;
  testimonials: Testimonial[];
}

export interface Testimonial {
  name: string;
  text: string;
}

/**
 * Social items
 */
export interface Social {
  label: string;
  Icon: FC<IconProps>;
  href: string;
}
