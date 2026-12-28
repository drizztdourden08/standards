/* @layer tooling-scripts @kind logic */
import { flag } from '../../cli/thread-args.mjs';
import { modulesStoreRoot } from '../clone/store-dir.mjs';
import { applyPrune } from './apply-prune.mjs';
import { planPrune } from './plan-prune.mjs';

const USAGE = [
  '  brock store prune [--apply]  list the shared node_modules store entries no live worktree uses;',
  '                               it removes nothing without --apply',
].join('\n');

const sizeOf = (bytes) => (bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : `${(bytes / 1e6).toFixed(1)} MB`);

const lineOf = ({ dir, bytes, written }) => `${dir}  ${sizeOf(bytes)}  last write ${new Date(written).toISOString().slice(0, 10)}`;

const prune = async (options, ctx) => {
  const root = modulesStoreRoot(ctx.rootDir);
  const plan = planPrune({ root, repo: ctx.rootDir });
  const apply = flag(options, 'apply');
  for (const item of plan.drop) ctx.log(`${apply ? 'Removing' : 'Would remove'} ${lineOf(item)}`);
  const total = plan.drop.reduce((sum, item) => sum + item.bytes, 0);
  ctx.log(`${plan.drop.length} unused entry(s), ${sizeOf(total)} in total, ${plan.kept} kept, ${plan.stale.length} stale user record(s).`);
  if (!apply) {
    ctx.log('Dry run: nothing was removed. Add --apply to remove.');
    return 0;
  }
  return (await applyPrune({ root, plan, mains: [ctx.rootDir], log: ctx.log })) > 0 ? 1 : 0;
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
