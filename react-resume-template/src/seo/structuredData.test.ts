import {describe, expect, it} from 'vitest';

import {aboutData} from '../data/data';
import type {PortfolioItem} from '../data/dataDef';
import {profile} from '../data/profile';
import type {JsonLdNode, JsonLdValue} from './jsonLd';
import {
  buildHomeStructuredData,
  KNOWS_ABOUT_TOPICS,
  type ProjectSummary,
  toHttpUrl,
  toProjectSummary,
} from './structuredData';

const portfolioItem = (overrides: Partial<PortfolioItem> = {}): PortfolioItem => ({
  title: 'LLM Chat',
  description: 'React, Express, Electron',
  imgUrl: 'https://cdn.sanity.io/images/p/production/a.png',
  modalTitle: 'LLM Chat',
  _updatedAt: '2026-05-18T06:31:41Z',
  ...overrides,
});

const nodesOfType = (type: string, projects: ReadonlyArray<ProjectSummary> = []): ReadonlyArray<JsonLdNode> =>
  buildHomeStructuredData({projects})['@graph'].filter(node => node['@type'] === type);

const firstNodeOfType = (type: string, projects?: ReadonlyArray<ProjectSummary>): JsonLdNode => {
  const node = nodesOfType(type, projects)[0];
  if (node === undefined) {
    throw new Error(`No ${type} node in the graph`);
  }

  return node;
};

/** Collects every `{"@id": …}` reference object anywhere in a value. */
const collectReferences = (value: JsonLdValue): ReadonlyArray<string> => {
  if (Array.isArray(value)) {
    return value.flatMap(collectReferences);
  }
  if (value === null || typeof value !== 'object') {
    return [];
  }

  const node = value as JsonLdNode;
  const ownReference = Object.keys(node).length === 1 && typeof node['@id'] === 'string' ? [node['@id']] : [];

  return [...ownReference, ...Object.values(node).flatMap(collectReferences)];
};

describe('buildHomeStructuredData', () => {
  const projects = [
    toProjectSummary(portfolioItem({gitUrl: 'https://github.com/JucksonFive/llm-chat'})),
    toProjectSummary(portfolioItem({title: 'Kalma', url: 'https://example.com/kalma'})),
  ];
  const graph = buildHomeStructuredData({profileImageUrl: 'https://cdn.sanity.io/images/p/me.jpg', projects});

  it('gives every node a unique @id', () => {
    const ids = graph['@graph'].map(node => node['@id']);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only references @ids that exist in the graph', () => {
    const ids = new Set(graph['@graph'].map(node => node['@id']));
    const references = graph['@graph'].flatMap(node =>
      Object.entries(node)
        .filter(([key]) => key !== '@id')
        .flatMap(([, value]) => collectReferences(value)),
    );

    expect(references.length).toBeGreaterThan(0);
    references.forEach(reference => expect(ids).toContain(reference));
  });

  it('declares the Person as the main entity of the ProfilePage', () => {
    const person = firstNodeOfType('Person');
    const profilePage = firstNodeOfType('ProfilePage');

    expect(profilePage.mainEntity).toEqual({'@id': person['@id']});
  });

  it('describes the person with the verified profile facts', () => {
    const person = firstNodeOfType('Person');

    expect(person).toMatchObject({
      name: 'Jukka-Pekka Lappalainen',
      alternateName: 'Jukkis',
      jobTitle: 'Full-Stack Developer',
      url: 'https://www.jukkis.eu/',
      email: 'mailto:jukka-pekka.lappalainen@outlook.com',
      sameAs: ['https://github.com/JucksonFive', 'https://www.linkedin.com/in/jukka-pekka-lappalainen-0365001a7/'],
    });
    expect(person.worksFor).toBeUndefined();
  });

  it('includes the profile photo only when one is available', () => {
    expect(firstNodeOfType('Person', []).image).toBeUndefined();
    expect(graph['@graph'][0]?.image).toBe('https://cdn.sanity.io/images/p/me.jpg');
  });

  it('marks projects with a repository as SoftwareSourceCode and the rest as CreativeWork', () => {
    const [code] = nodesOfType('SoftwareSourceCode', projects);
    const [work] = nodesOfType('CreativeWork', projects);

    expect(code).toMatchObject({name: 'LLM Chat', codeRepository: 'https://github.com/JucksonFive/llm-chat'});
    expect(work).toMatchObject({name: 'Kalma', url: 'https://example.com/kalma'});
    expect(work?.codeRepository).toBeUndefined();
  });

  it('keeps @ids unique when two projects share a title', () => {
    const duplicates = [toProjectSummary(portfolioItem()), toProjectSummary(portfolioItem())];
    const ids = nodesOfType('CreativeWork', duplicates).map(node => node['@id']);

    expect(ids).toEqual(['https://www.jukkis.eu/#project-llm-chat', 'https://www.jukkis.eu/#project-llm-chat-2']);
  });

  it('produces an ASCII @id for a title with diacritics or no letters', () => {
    const ids = nodesOfType('CreativeWork', [
      toProjectSummary(portfolioItem({title: 'Äänimaisema – Jyväskylä'})),
      toProjectSummary(portfolioItem({title: '!!!'})),
    ]).map(node => node['@id']);

    expect(ids).toEqual([
      'https://www.jukkis.eu/#project-aanimaisema-jyvaskyla',
      'https://www.jukkis.eu/#project-project',
    ]);
  });
});

describe('structured data matches visible content', () => {
  const visibleAboutText = aboutData.description.toLowerCase();

  it.each(KNOWS_ABOUT_TOPICS)('mentions the knowsAbout topic "%s" in the About text', topic => {
    expect(visibleAboutText).toContain(topic.toLowerCase());
  });

  it.each(profile.services)('mentions the offered service "%s" in the About text', service => {
    expect(visibleAboutText).toContain(service.toLowerCase());
  });
});

describe('toProjectSummary', () => {
  it('prefers the modal description and collapses CMS whitespace', () => {
    const summary = toProjectSummary(
      portfolioItem({modalDescription: '  A desktop   chat app\n   built with Electron. '}),
    );

    expect(summary.description).toBe('A desktop chat app built with Electron.');
  });

  it('falls back to the card description, and omits an empty one', () => {
    expect(toProjectSummary(portfolioItem({modalDescription: ''})).description).toBe('React, Express, Electron');
    expect(toProjectSummary(portfolioItem({modalDescription: '', description: '   '})).description).toBeUndefined();
  });

  it('drops links that are not absolute http(s) URLs', () => {
    const summary = toProjectSummary(portfolioItem({url: 'javascript:alert(1)', gitUrl: 'github.com/x'}));

    expect(summary.liveUrl).toBeUndefined();
    expect(summary.repositoryUrl).toBeUndefined();
  });
});

describe('toHttpUrl', () => {
  it.each([
    ['https://example.com/a', 'https://example.com/a'],
    ['http://example.com', 'http://example.com/'],
  ])('accepts %s', (input, expected) => {
    expect(toHttpUrl(input)).toBe(expected);
  });

  it.each([undefined, '', 'mailto:a@b.c', 'javascript:alert(1)', '/relative', 'not a url'])('rejects %s', input => {
    expect(toHttpUrl(input)).toBeUndefined();
  });
});
