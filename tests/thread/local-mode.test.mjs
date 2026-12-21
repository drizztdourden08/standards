/* @layer tooling-scripts @kind test */
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const spawned = vi.hoisted(() => ({ calls: [] }));

vi.mock('node:child_process', async (importOriginal) => ({
  ...(await importOriginal()),
  execFileSync: (file, args) => {
    spawned.calls.push([file, ...args]);
    return '';
  },
}));

const { ghLoud, tryGh } = await import('../../thread/src/gh.mjs');
const { git, gitLoud, tryGit } = await import('../../thread/src/git.mjs');
const { isLocalMode, remoteMode } = await import('../../thread/src/local/remote-mode.mjs');

let home = '';
let saved;

const setMode = (mode) => writeFileSync(join(home, 'remote.json'), JSON.stringify({ schema: 1, mode }));

beforeEach(() => {
  saved = process.env.COORD_HOME;
  home = mkdtempSync(join(tmpdir(), 'brock-mode-'));
  process.env.COORD_HOME = home;
  spawned.calls.length = 0;
});

afterEach(() => {
  if (saved === undefined) delete process.env.COORD_HOME;
  else process.env.COORD_HOME = saved;
  rmSync(home, { recursive: true, force: true });
});

describe('K1 the mode switch', { tags: ['standard'] }, () => {
  it('is local when the file is missing, unreadable or odd', () => {
    expect(remoteMode()).toBe('local');
    writeFileSync(join(home, 'remote.json'), 'not json');
    expect(remoteMode()).toBe('local');
    setMode('sideways');
    expect(remoteMode()).toBe('local');
  });

  it('is remote only when the file says so', () => {
    setMode('remote');
    expect(remoteMode()).toBe('remote');
    expect(isLocalMode()).toBe(false);
  });

  it('is remote while the project has an open sync window, and local again after it', () => {
    const now = Date.parse('2026-12-21T10:00:00Z');
    const open = { at: '2026-12-21T09:50:00Z', until: '2026-12-21T10:20:00Z' };
    writeFileSync(join(home, 'remote.json'), JSON.stringify({ schema: 1, mode: 'local', syncs: { abc1234: { open } } }));
    expect(remoteMode(home, 'abc1234', now)).toBe('remote');
    expect(remoteMode(home, 'other99', now)).toBe('local');
    expect(remoteMode(home, undefined, now)).toBe('local');
    expect(remoteMode(home, 'abc1234', Date.parse('2026-12-21T10:30:00Z'))).toBe('local');
  });

  it('keeps gh, fetch and push unused in local mode', () => {
    expect(tryGh(['pr', 'list'], '.')).toBeNull();
    expect(() => ghLoud(['pr', 'create'], '.')).toThrow(/local mode/);
    expect(tryGit(['fetch', 'origin'], '.')).toBeNull();
    expect(tryGit(['-c', 'core.longpaths=true', 'push', 'origin', 'x'], '.')).toBeNull();
    expect(() => git(['ls-remote', 'origin'], '.')).toThrow(/local mode/);
    gitLoud(['push', '--set-upstream', 'origin', 'x'], '.');
    expect(spawned.calls).toEqual([]);
  });

});

const SRC = join(import.meta.dirname, '..', '..', 'thread', 'src');
const STARTS_GH = /\b(?:execFileSync|execFile|spawnSync|spawn|exec)\(\s*['"]gh['"]/;
const GH_WRAPPER = 'gh.mjs';
const REPLAY = /^replay[\\/]/;

describe('K4 gh starts only through the guarded wrapper', { tags: ['critical'] }, () => {
  it('finds no other source file that starts gh itself', () => {
    const files = readdirSync(SRC, { recursive: true }).filter((file) => file.endsWith('.mjs'));
    const starters = files.filter((file) => file !== GH_WRAPPER && !REPLAY.test(file) && STARTS_GH.test(readFileSync(join(SRC, file), 'utf8')));
    expect(starters).toEqual([]);
  });
});
