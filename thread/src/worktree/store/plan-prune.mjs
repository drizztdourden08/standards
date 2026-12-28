/* @layer tooling-scripts @kind logic */
import { existsSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { CLONE_LOCK_REASON, lockReasonOf } from '../clone-lock.mjs';
import { CLONE_RECORD } from '../clone/clone.constants.mjs';
import { isInside } from '../clone/path-map.mjs';
import { registeredWorktrees } from '../paths.mjs';
import { checkoutLinks } from './checkout-links.mjs';
import { entrySize } from './entry-size.mjs';
import { readCloneStore } from './read-clone-store.mjs';
import { readEntries } from './read-entries.mjs';
import { RECENT_MS } from './store.constants.mjs';

const knownCheckouts = (entries, repo) => {
  const users = entries.flatMap((entry) => entry.users ?? []);
  const repos = new Set([repo, ...users.map((user) => user.repo), ...entries.map((entry) => entry.record?.source)].filter((dir) => dir && existsSync(dir)));
  const all = [...repos, ...[...repos].flatMap(registeredWorktrees), ...users.map((user) => user.worktree).filter(Boolean)];
  return new Set(all.filter((dir) => existsSync(dir)).map((dir) => realpathSync.native(dir)));
};

const holdersOf = (checkouts) => new Map([...checkouts].map((dir) => [dir, checkoutLinks(dir, checkouts)]));

const isLocked = (user, repo) => lockReasonOf(user.worktree, user.repo ?? repo) === CLONE_LOCK_REASON
  && isInside(user.entry, readCloneStore(join(user.worktree, 'node_modules', CLONE_RECORD)) ?? user.entry);

const isRecent = (time, now) => now - Date.parse(time ?? '') < RECENT_MS;

const userHolds = (user, { links, repo, now }) => {
  if (!user.worktree || !existsSync(user.worktree)) return false;
  const linked = (links.get(realpathSync.native(user.worktree)) ?? []).some((target) => isInside(user.entry, target));
  return linked || isRecent(user.createdAt, now) || isLocked(user, repo);
};

const cannotTell = (entry) => {
  if (!entry.record) return true;
  if (entry.users) return entry.users.some((user) => !user.worktree);
  return !entry.record.source || !existsSync(entry.record.source);
};

const judge = (entry, context) => {
  const dir = realpathSync.native(entry.dir);
  const users = (entry.users ?? []).map((user) => ({ ...user, entry: dir }));
  const holding = users.filter((user) => userHolds(user, context));
  const linked = [...context.links.values()].some((targets) => targets.some((target) => isInside(dir, target)));
  const used = holding.length > 0 || linked || cannotTell(entry) || isRecent(entry.record?.builtAt, context.now);
  const stale = used ? users.filter((user) => user.worktree && !holding.some((held) => held.file === user.file)) : [];
  return { dir: entry.dir, builtAt: entry.record?.builtAt, used, stale: stale.map((user) => user.file) };
};

/**
 * @param {{ root: string, repo: string, now?: number, sized?: boolean }} input sized reads every file, minutes on a big store
 * @returns {{ drop: { dir: string, builtAt?: string, bytes?: number }[], kept: number, stale: string[] }} what a prune would do
 */
const planPrune = ({ root, repo, now = Date.now(), sized = false }) => {
  const entries = readEntries(root);
  const context = { links: holdersOf(knownCheckouts(entries, repo)), repo, now };
  const judged = entries.map((entry) => judge(entry, context));
  const drop = judged.filter((item) => !item.used).map(({ dir, builtAt }) => ({ dir, builtAt, ...(sized ? { bytes: entrySize(dir) } : {}) }));
  return { drop, kept: judged.length - drop.length, stale: judged.flatMap((item) => item.stale) };
};

export { planPrune };
