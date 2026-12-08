/**
 * Minimal RFC 9309 robots.txt evaluator for the production SEO tests.
 *
 * Supports user-agent groups, Allow/Disallow prefix rules (longest match wins,
 * Allow wins a tie) and Sitemap lines. Wildcards (`*`, `$`) inside paths are not
 * supported; the generated robots.txt does not use them.
 */

interface RobotsRule {
  readonly isAllow: boolean;
  readonly path: string;
}

interface RobotsGroup {
  readonly userAgents: ReadonlyArray<string>;
  readonly rules: ReadonlyArray<RobotsRule>;
}

export interface RobotsTxt {
  readonly groups: ReadonlyArray<RobotsGroup>;
  readonly sitemaps: ReadonlyArray<string>;
}

interface MutableGroup {
  userAgents: string[];
  rules: RobotsRule[];
}

/**
 * Parses robots.txt into groups and sitemap URLs.
 *
 * @param text - robots.txt contents.
 * @returns The parsed groups and sitemap URLs; unknown records (e.g. `Host`) are ignored.
 */
export const parseRobotsTxt = (text: string): RobotsTxt => {
  const groups: MutableGroup[] = [];
  const sitemaps: string[] = [];
  let current: MutableGroup | undefined;

  const records = text
    .split(/\r?\n/)
    .map(line => line.replace(/#.*$/, '').trim())
    .filter(line => line.includes(':'));

  for (const record of records) {
    const separator = record.indexOf(':');
    const field = record.slice(0, separator).trim().toLowerCase();
    const value = record.slice(separator + 1).trim();

    if (field === 'user-agent') {
      // Consecutive user-agent lines share a group; one after rules starts a new group.
      const startsNewGroup = current === undefined || current.rules.length > 0;
      if (startsNewGroup) {
        current = {userAgents: [], rules: []};
        groups.push(current);
      }
      current?.userAgents.push(value);
    } else if (field === 'allow' || field === 'disallow') {
      current?.rules.push({isAllow: field === 'allow', path: value});
    } else if (field === 'sitemap') {
      sitemaps.push(value);
    }
  }

  return {groups, sitemaps};
};

/**
 * Decides whether a crawler may fetch a path.
 *
 * @param robots - Parsed robots.txt.
 * @param productToken - The crawler's product token, e.g. `OAI-SearchBot`.
 * @param path - URL path, e.g. `/`.
 * @returns `true` when the most specific group allows the path.
 */
export const isPathAllowed = (robots: RobotsTxt, productToken: string, path: string): boolean => {
  const token = productToken.toLowerCase();
  const namedGroups = robots.groups.filter(group => group.userAgents.some(agent => agent.toLowerCase() === token));
  const applicableGroups =
    namedGroups.length > 0 ? namedGroups : robots.groups.filter(group => group.userAgents.includes('*'));
  const matchingRules = applicableGroups
    .flatMap(group => group.rules)
    .filter(rule => rule.path !== '' && path.startsWith(rule.path));

  if (matchingRules.length === 0) {
    return true;
  }

  const longestMatch = Math.max(...matchingRules.map(rule => rule.path.length));

  return matchingRules.some(rule => rule.path.length === longestMatch && rule.isAllow);
};
