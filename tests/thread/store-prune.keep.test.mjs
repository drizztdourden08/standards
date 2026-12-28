/* @layer tooling-scripts @kind test */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cloneInstall } from '../../thread/src/worktree/clone/clone-install.mjs';
import { deleteTree } from '../../thread/src/worktree/delete-tree.mjs';
import { applyPrune } from '../../thread/src/worktree/store/apply-prune.mjs';
import { planPrune } from '../../thread/src/worktree/store/plan-prune.mjs';
import { freshCheckout, installedCheckout, useCloneFixture } from './clone-fixture.mjs';

const storeRootOf = useCloneFixture();

const TOMORROW = 24 * 60 * 60 * 1000;

const cloned = async () => {
  const source = installedCheckout();
  const target = freshCheckout();
  const { store } = await cloneInstall({ target, main: source, log: () => {}, worktrees: [] });
  return { source, target, entry: join(store, '..', '..') };
};

const planFor = (source) => planPrune({ root: storeRootOf(), repo: source, now: Date.now() + TOMORROW, sized: true });

const apply = (source, plan) => applyPrune({ root: storeRootOf(), plan, mains: [source], log: () => {} });

const remove = (owner, path) => deleteTree({ owner, target: join(owner, path), mains: [] });

describe('K3 store prune removes only what no worktree uses', { tags: ['critical'] }, () => {
  it('keeps an entry a worktree links into', async () => {
    const { source, entry } = await cloned();
    const plan = planFor(source);
    expect(plan).toMatchObject({ drop: [], kept: 1, stale: [] });
    await apply(source, plan);
    expect(existsSync(entry)).toBe(true);
  });

  it('drops an entry whose worktree no longer links into it', async () => {
    const { source, target, entry } = await cloned();
    await remove(target, 'node_modules');
    await remove(target, 'packages/pkg/node_modules');
    const plan = planFor(source);
    expect(plan.drop).toHaveLength(1);
    expect(plan.drop[0].bytes).toBeGreaterThan(0);
    expect(await apply(source, plan)).toBe(0);
    expect(existsSync(entry)).toBe(false);
  });

  it('does not keep an entry for a dead user record', async () => {
    const { source, target, entry } = await cloned();
    await deleteTree({ owner: join(target, '..'), target, mains: [] });
    await apply(source, planFor(source));
    expect(existsSync(entry)).toBe(false);
  });

  it('keeps an entry that has no user records, whose users nobody listed', async () => {
    const { source, target, entry } = await cloned();
    await remove(target, 'node_modules');
    await remove(target, 'packages/pkg/node_modules');
    await deleteTree({ owner: entry, target: join(entry, 'users'), mains: [] });
    expect(planFor(source)).toMatchObject({ drop: [], kept: 1 });
  });

  it('removes nothing on a dry run', async () => {
    const { source, target, entry } = await cloned();
    await remove(target, 'node_modules');
    expect(planFor(source).drop).toHaveLength(1);
    expect(existsSync(join(entry, 'users'))).toBe(true);
  });
});
