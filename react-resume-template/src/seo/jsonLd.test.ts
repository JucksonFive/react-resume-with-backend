import {describe, expect, it} from 'vitest';

import {type JsonLdGraph, serializeJsonLd} from './jsonLd';

const graphWith = (name: string): JsonLdGraph => ({
  '@context': 'https://schema.org',
  '@graph': [{'@type': 'CreativeWork', name}],
});

describe('serializeJsonLd', () => {
  it('cannot be terminated early by a CMS value containing a closing script tag', () => {
    const serialized = serializeJsonLd(graphWith('</script><script>alert(1)</script>'));

    expect(serialized).not.toContain('</script');
    expect(serialized).not.toContain('<');
    expect(serialized).not.toContain('>');
  });

  it.each([
    ['angle brackets', '<b>bold</b>'],
    ['ampersands', 'Tom & Jerry'],
    ['line and paragraph separators', 'line\u2028paragraph\u2029end'],
    ['non-ASCII names', 'Jyväskylä – Nurmijärvi'],
  ])('round-trips %s back to the original value', (_label, name) => {
    const graph = graphWith(name);

    expect(JSON.parse(serializeJsonLd(graph))).toEqual(graph);
  });

  it('escapes line and paragraph separators', () => {
    const serialized = serializeJsonLd(graphWith('a\u2028b\u2029c'));

    expect(serialized).toContain('a\\u2028b\\u2029c');
  });
});
