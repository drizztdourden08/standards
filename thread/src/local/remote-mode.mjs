/* @layer tooling-scripts @kind logic */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { coordHome } from './coord-home.mjs';

const SWITCH_FILE = 'remote.json';

const openUntil = (state, project) => {
  const open = project ? state?.syncs?.[project]?.open : undefined;
  const until = Date.parse(open?.until ?? '');
  return Number.isFinite(until) ? until : 0;
};

/**
 * @param {string} [home] the coord home
 * @param {string} [project] the project key; an open sync window of that project counts as remote while it lasts
 * @param {number} [now] the time to judge the window against
 * @returns {'local' | 'remote'}
 */
const remoteMode = (home = coordHome(), project = process.env.COORD_PROJECT, now = Date.now()) => {
  try {
    const state = JSON.parse(readFileSync(join(home, SWITCH_FILE), 'utf8'));
    return state.mode === 'remote' || openUntil(state, project) > now ? 'remote' : 'local';
  } catch {
    return 'local';
  }
};

const isLocalMode = () => remoteMode() === 'local';

/**
 * @param {string} what the thing that would have gone to the remote
 * @returns {string} the plain line a verb prints in local mode
 */
const deferredNote = (what) => `Local mode: ${what} is deferred to replay on the owner's go. Nothing was sent. (${join(coordHome(), SWITCH_FILE)})`;

export { deferredNote, isLocalMode, remoteMode };
