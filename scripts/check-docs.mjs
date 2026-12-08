#!/usr/bin/env node
/**
 * Fails when repository documentation drifts from the implementation.
 *
 * Checks every tracked Markdown file for:
 * - relative Markdown links that point to missing files;
 * - inline-code repository paths (`react-resume-template/…`, `src/…`, …) that do not exist;
 * - inline-code `pnpm <script>` commands that no package.json defines.
 *
 * Also checks that every `.github/instructions/*.instructions.md` file has a
 * `description` and an `applyTo` whose globs match at least one tracked file,
 * and that every package.json pins the same `packageManager`.
 *
 * Uses only Node built-ins so it runs before dependencies are installed.
 */
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join, matchesGlob, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PACKAGE_DIRS = ['.', 'react-resume-template', 'backend'];
// Inline-code paths are written relative to the repository root or to one of the packages.
const PATH_BASES = ['', 'react-resume-template/', 'backend/'];
const REPO_PATH = /^(?:\.github|backend|react-resume-template|scripts|src|public|schemas)\/[\w./[\]-]*$/;
const PNPM_COMMANDS = new Set(['add', 'audit', 'dlx', 'exec', 'install', 'outdated', 'remove', 'update', 'why']);

const trackedFiles = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
  cwd: root,
  encoding: 'utf8',
})
  .split('\n')
  .filter(file => file !== '' && existsSync(join(root, file)));

const readPackage = dir => JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8'));
const packages = PACKAGE_DIRS.map(dir => ({dir, manifest: readPackage(dir)}));
const scriptNames = new Set(packages.flatMap(({manifest}) => Object.keys(manifest.scripts ?? {})));

const isMarkdown = file => file.endsWith('.md');
const isInstructionFile = file => /^\.github\/instructions\/[^/]+\.instructions\.md$/.test(file);
const isExternalLink = target => /^(?:[a-z]+:|#)/i.test(target);

/** Removes fenced code blocks so examples are not treated as references. */
const stripFencedCode = text => text.replace(/^```[\s\S]*?^```/gm, '');

const existsInRepo = path => PATH_BASES.some(base => existsSync(join(root, base, path)));

/** Returns the script or command name of an inline `pnpm …` snippet, skipping flags and their values. */
const pnpmCommandOf = snippet => {
  const words = snippet.trim().split(/\s+/).slice(1);
  const optionsWithValue = new Set(['--dir', '-C', '--filter', '-F']);
  const index = words.findIndex((word, i) => !word.startsWith('-') && !optionsWithValue.has(words[i - 1]));

  return index === -1 ? undefined : words[index];
};

const checkMarkdown = file => {
  const text = stripFencedCode(readFileSync(join(root, file), 'utf8'));
  const links = [...text.matchAll(/\]\(([^)\s]+)\)/g)].map(match => match[1]);
  const brokenLinks = links
    .filter(target => !isExternalLink(target))
    .filter(target => !existsSync(resolve(root, dirname(file), decodeURI(target.split('#')[0]))))
    .map(target => `${file}: broken link "${target}"`);

  const codeSpans = [...text.matchAll(/`([^`\n]+)`/g)].map(match => match[1].trim());
  const missingPaths = codeSpans
    .map(span => span.replace(/:\d+$/, ''))
    .filter(span => REPO_PATH.test(span) && !existsInRepo(span))
    .map(span => `${file}: path "${span}" does not exist`);

  const missingScripts = codeSpans
    .filter(span => span.startsWith('pnpm '))
    .map(pnpmCommandOf)
    .filter(command => command !== undefined && !PNPM_COMMANDS.has(command) && !scriptNames.has(command))
    .map(command => `${file}: "pnpm ${command}" is not a script in any package.json`);

  return [...brokenLinks, ...missingPaths, ...missingScripts];
};

const frontmatterValue = (frontmatter, key) =>
  frontmatter.match(new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1] ?? '';

const checkInstructionFrontmatter = file => {
  const frontmatter = readFileSync(join(root, file), 'utf8').match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (frontmatter === undefined) {
    return [`${file}: missing frontmatter`];
  }

  const description = frontmatterValue(frontmatter, 'description');
  const globs = frontmatterValue(frontmatter, 'applyTo')
    .split(',')
    .map(glob => glob.trim())
    .filter(glob => glob !== '');
  const unmatchedGlobs = globs
    .filter(glob => !trackedFiles.some(tracked => matchesGlob(tracked, glob)))
    .map(glob => `${file}: applyTo glob "${glob}" matches no file`);

  return [
    ...(description === '' ? [`${file}: missing description`] : []),
    ...(globs.length === 0 ? [`${file}: missing applyTo`] : []),
    ...unmatchedGlobs,
  ];
};

const checkPackageManagers = () => {
  const pins = new Set(packages.map(({manifest}) => manifest.packageManager));

  return pins.size === 1 && !pins.has(undefined)
    ? []
    : [`package.json files pin different packageManager values: ${packages.map(({dir, manifest}) => `${dir}=${manifest.packageManager}`).join(', ')}`];
};

const errors = [
  ...trackedFiles.filter(isMarkdown).flatMap(checkMarkdown),
  ...trackedFiles.filter(isInstructionFile).flatMap(checkInstructionFrontmatter),
  ...checkPackageManagers(),
];

if (errors.length > 0) {
  console.error(`Documentation drift detected (${errors.length}):\n${errors.map(error => `  - ${error}`).join('\n')}`);
  process.exit(1);
}

console.log('Documentation references are consistent with the repository.');
