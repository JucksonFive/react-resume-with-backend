import {describe, expect, it} from 'vitest';

import {yearsSince} from './yearsSince';

const from = new Date('2022-05-01T00:00:00Z');

describe('yearsSince', () => {
  it.each([
    ['2022-05-01T00:00:00Z', 0],
    ['2023-04-30T00:00:00Z', 0],
    ['2023-05-02T00:00:00Z', 1],
    ['2026-12-08T00:00:00Z', 4],
  ])('on %s reports %i completed years', (now, expected) => {
    expect(yearsSince(from, new Date(now))).toBe(expected);
  });

  it('never reports a negative number for a future start date', () => {
    expect(yearsSince(from, new Date('2020-01-01T00:00:00Z'))).toBe(0);
  });
});
