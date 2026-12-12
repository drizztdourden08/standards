/* @layer tooling-scripts @kind test */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { launcherSource } from '../../thread/src/index.mjs';

const folders = [];
const PRINT = (word) => `process.stdout.write('${word}');\n`;

const put = (root, path, content) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
};

const checkout = (globalPackage) => {
  const root = mkdtempSync(join(tmpdir(), 'launcher-runner-'));
  folders.push(root);
  put(root, 'repo/bin/app.mjs', launcherSource('app', { globalPackage }));
  put(root, 'repo/node_modules/@drizztdourden08/standards/bin/thread.mjs', PRINT('local'));
  const modules = process.platform === 'win32' ? 'prefix/node_modules' : 'prefix/lib/node_modules';
  put(root, `${modules}/@drizztdourden08/brock/bin/brock.mjs`, PRINT('global'));
  return root;
};

const run = (root) => spawnSync(process.execPath, [join(root, 'repo', 'bin', 'app.mjs')], {
  cwd: join(root, 'repo'),
  encoding: 'utf8',
  windowsHide: true,
  env: { ...process.env, BROCK_GLOBAL_PREFIX: join(root, 'prefix'), THREAD_GLOBAL_PREFIX: join(root, 'prefix') },
}).stdout;

afterEach(() => {
  folders.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

describe('K2 the launcher picks its runner', { tags: ['critical'] }, () => {
  it('runs the global package when the layer names one, even with the thread tool installed', () => {
    expect(run(checkout('@drizztdourden08/brock'))).toBe('global');
  });

  it('runs the local thread tool when the layer names no global package', () => {
    expect(run(checkout(null))).toBe('local');
  });
});
