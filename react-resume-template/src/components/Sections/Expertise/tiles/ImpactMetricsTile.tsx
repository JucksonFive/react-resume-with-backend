import {animate, motion, useInView, useMotionValue, useReducedMotion, useTransform} from 'framer-motion';
import {FC, useEffect, useRef} from 'react';

import {SHIPPING_SINCE, yearsSince} from '../../../../functions/yearsSince';
import ExpertiseTile from '../ExpertiseTile';

interface Metric {
  value: number;
  suffix: string;
  label: string;
}

const METRICS: readonly Metric[] = [
  {value: yearsSince(SHIPPING_SINCE), suffix: '', label: 'Years shipping software'},
  {value: 3, suffix: '', label: 'Features in production'},
  {value: 10000, suffix: '+', label: 'Users reached monthly'},
] as const;

interface CountProps {
  target: number;
  suffix: string;
}

/**
 * Animated count-up for a metric.
 *
 * The real value is rendered on the server and stays put if the observer never
 * fires, so crawlers and no-JS visitors read the actual number; the count-up
 * from 0 plays only once the tile scrolls into view.
 *
 * @param props - Target value and suffix.
 * @returns The animated number.
 */
const Count: FC<CountProps> = ({target, suffix}) => {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, {once: true, amount: 0.2});
  const mv = useMotionValue(target);
  const rounded = useTransform(mv, latest => Math.round(latest).toString());

  useEffect(() => {
    if (shouldReduceMotion || !inView) {
      return;
    }
    const controls = animate(mv, target, {from: 0, duration: 1.4, ease: [0.22, 1, 0.36, 1]});

    return () => controls.stop();
  }, [inView, mv, shouldReduceMotion, target]);

  return (
    <span className="inline-flex items-baseline tabular-nums">
      <motion.span ref={ref}>{rounded}</motion.span>
      <span>{suffix}</span>
    </span>
  );
};

const ImpactMetricsTile: FC = () => {
  return (
    <ExpertiseTile eyebrow="Impact" title="Numbers that matter.">
      <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {METRICS.map(m => (
          <div className="flex flex-col" key={m.label}>
            <dd className="text-4xl font-semibold tabular-nums text-violet-600 bg-gradient-to-br from-violet-600 via-violet-500 to-violet-400 bg-clip-text text-transparent sm:text-5xl">
              <Count suffix={m.suffix} target={m.value} />
            </dd>
            <dt className="mt-1 text-sm text-muted-foreground">{m.label}</dt>
          </div>
        ))}
      </dl>
    </ExpertiseTile>
  );
};

ImpactMetricsTile.displayName = 'ImpactMetricsTile';

export default ImpactMetricsTile;
