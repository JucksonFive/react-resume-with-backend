import {type ChildProcess, spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createServer} from 'node:net';
import {resolve} from 'node:path';

import type {TestProject} from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

const projectRoot = resolve(__dirname, '../../..');
const READY_TIMEOUT_MS = 30_000;

/**
 * Asks the OS for a free local TCP port.
 *
 * @returns A port number that was free a moment ago.
 */
const findFreePort = (): Promise<number> =>
  new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address !== null ? address.port : 0;
      server.close(() => resolvePort(port));
    });
  });

/**
 * Polls the server until it answers, failing fast if the process exits.
 *
 * @param baseUrl - Server origin.
 * @param server - The `next start` process.
 * @param output - Collected server output, included in the error message.
 * @throws When the server exits or does not answer within the timeout.
 */
const waitUntilReady = async (baseUrl: string, server: ChildProcess, output: () => string): Promise<void> => {
  const deadline = Date.now() + READY_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`next start exited with code ${server.exitCode}:\n${output()}`);
    }
    try {
      const response = await fetch(new URL('/robots.txt', baseUrl));
      if (response.ok) {
        return;
      }
    } catch {
      // Not listening yet.
    }
    await new Promise(resolveDelay => setTimeout(resolveDelay, 250));
  }

  throw new Error(`next start did not become ready within ${READY_TIMEOUT_MS} ms:\n${output()}`);
};

/**
 * Starts the production server (`next start`) on a free local port for the SEO suite.
 *
 * Requires a prior `pnpm build`. Only localhost is contacted by the tests; pages
 * are served from the prerendered build output.
 *
 * @param project - Vitest project, used to provide `baseUrl` to the tests.
 * @returns Teardown that stops the server.
 * @throws When no production build exists or the server fails to start.
 */
const setup = async (project: TestProject): Promise<() => Promise<void>> => {
  if (!existsSync(resolve(projectRoot, '.next/BUILD_ID'))) {
    throw new Error('No production build found. Run `pnpm build` before `pnpm test:seo`.');
  }

  const port = await findFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const nextBin = createRequire(import.meta.url).resolve('next/dist/bin/next');
  const server = spawn(process.execPath, [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    cwd: projectRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const chunks: string[] = [];
  server.stdout?.on('data', (chunk: Buffer) => chunks.push(chunk.toString()));
  server.stderr?.on('data', (chunk: Buffer) => chunks.push(chunk.toString()));
  const output = (): string => chunks.join('').slice(-4_000);

  try {
    await waitUntilReady(baseUrl, server, output);
  } catch (error) {
    server.kill();
    throw error;
  }

  project.provide('baseUrl', baseUrl);

  return async () => {
    if (server.exitCode !== null) {
      return;
    }
    const exited = new Promise(resolveExit => server.once('exit', resolveExit));
    server.kill();
    await exited;
  };
};

export default setup;
