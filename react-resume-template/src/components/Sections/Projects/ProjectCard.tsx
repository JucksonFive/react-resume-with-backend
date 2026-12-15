import {Plus} from 'lucide-react';
import Image from 'next/image';
import {type FC, memo} from 'react';

import {Badge} from '@/components/ui/badge';
import {Card, CardContent} from '@/components/ui/card';

import {urlFor} from '../../../client';
import type {PortfolioItem} from '../../../data/dataDef';
import HoverLift from '../../motion/HoverLift';

interface ProjectCardProps {
  item: PortfolioItem;
  onSelect: (item: PortfolioItem) => void;
}

const extractTags = (description: string | undefined): string[] => {
  if (!description) return [];
  return description
    .split(/[\n,|]/)
    .map(t => t.trim())
    .filter(Boolean)
    .slice(0, 4);
};

const ProjectCard: FC<ProjectCardProps> = memo(({item, onSelect}) => {
  const {title, description, imgUrl, modalDescription} = item;
  const tags = extractTags(description);
  const src = typeof imgUrl === 'string' ? imgUrl : urlFor(imgUrl).width(800).height(500).url();

  return (
    <HoverLift className="h-full">
      <Card className="group relative h-full gap-0 overflow-hidden rounded-2xl border-border bg-card p-0 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <Image
            alt=""
            className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.035]"
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            src={src}
          />
        </div>
        <CardContent className="flex flex-1 flex-col gap-3 p-5 lg:p-6">
          <h3>
            <button
              type="button"
              aria-label={'Open details for ' + title}
              aria-haspopup="dialog"
              className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-xl font-semibold tracking-tight text-foreground outline-none after:absolute after:inset-0"
              onClick={() => onSelect(item)}>
              {title}
              <Plus aria-hidden className="size-5 shrink-0 text-primary" />
            </button>
          </h3>
          {modalDescription && <p className="line-clamp-3 text-base text-muted-foreground">{modalDescription}</p>}
          {tags.length > 0 && (
            <ul className="mt-auto flex flex-wrap gap-2 pt-2">
              {tags.map(tag => (
                <li key={tag}>
                  <Badge
                    className="rounded-lg bg-muted px-2.5 py-1 text-[.8125rem] whitespace-normal text-foreground"
                    variant="secondary">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </HoverLift>
  );
});

ProjectCard.displayName = 'ProjectCard';

export default ProjectCard;
