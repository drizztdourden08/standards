/* @layer tooling-scripts @kind logic */
import { statfsSync } from 'node:fs';
import { flag } from '../../cli/thread-args.mjs';
import { modulesStoreRoot } from '../clone/store-dir.mjs';
import { applyPrune } from './apply-prune.mjs';
import { planPrune } from './plan-prune.mjs';

const USAGE = [
  '  brock store prune [--apply] [--size]',
  '                               list the shared node_modules store entries no live worktree uses;',
  '                               it removes nothing without --apply; --size adds sizes and is slow',
].join('\n');

const sizeOf = (bytes) => (bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : `${(bytes / 1e6).toFixed(1)} MB`);

const lineOf = ({ dir, builtAt, bytes }) => [dir, `built ${builtAt?.slice(0, 10) ?? 'unknown'}`, ...(bytes === undefined ? [] : [sizeOf(bytes)])].join('  ');

const freeBytes = (root) => {
  const { bavail, bsize } = statfsSync(root);
  return bavail * bsize;
};

const applyAndReport = async ({ root, plan, ctx }) => {
  const before = freeBytes(root);
  const failed = await applyPrune({ root, plan, mains: [ctx.rootDir], log: ctx.log });
  ctx.log(`Freed ${sizeOf(Math.max(0, freeBytes(root) - before))}.`);
  return failed > 0 ? 1 : 0;
};

const prune = async (options, ctx) => {
  const root = modulesStoreRoot(ctx.rootDir);
  const plan = planPrune({ root, repo: ctx.rootDir, sized: flag(options, 'size') });
  const apply = flag(options, 'apply');
  for (const item of plan.drop) ctx.log(`${apply ? 'Removing' : 'Would remove'} ${lineOf(item)}`);
  ctx.log(`${plan.drop.length} unused entry(s), ${plan.kept} kept, ${plan.stale.length} stale user record(s).`);
  if (!apply) {
    ctx.log('Dry run: nothing was removed. Add --apply to remove.');
    return 0;
  }
  return applyAndReport({ root, plan, ctx });
};

/** @type {import('../../workspace/workspace.type.mjs').Verb} */
const storeVerb = {
  usage: USAGE,
  run: (positional, options, ctx) => {
    if (positional[0] !== 'prune') throw new Error(`Unknown store verb "${positional[0] ?? ''}".\n\n${USAGE}`);
    return prune(options, ctx);
  },
};

export { storeVerb };
