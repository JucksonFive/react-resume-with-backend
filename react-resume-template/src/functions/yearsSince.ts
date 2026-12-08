const MILLISECONDS_PER_YEAR = 1000 * 60 * 60 * 24 * 365.25;

/** Start of professional software delivery, shown as "years shipping software". */
export const SHIPPING_SINCE = new Date('2022-05-01T00:00:00Z');

/**
 * Counts whole years elapsed since a date.
 *
 * Rounds down, so a claim like "4 years of shipping software" is never overstated.
 *
 * @param from - Start date.
 * @param now - Reference date; defaults to the current time.
 * @returns Completed years, never negative.
 */
export const yearsSince = (from: Date, now: Date = new Date()): number =>
  Math.max(0, Math.floor((now.getTime() - from.getTime()) / MILLISECONDS_PER_YEAR));
