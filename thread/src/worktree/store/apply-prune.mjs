/* @layer tooling-scripts @kind logic */
import { rmSync } from 'node:fs';
import { deleteTree } from '../delete-tree.mjs';

const dropEntry = async ({ root, dir, mains, log }) => {
  try {
    const failure = await deleteTree({ owner: root, target: dir, mains });
    if (!failure) return true;
    log(`Kept ${failure.path}: it could not be removed (${failure.code}).`);
  } catch (error) {
    log(`Kept ${dir}: ${error?.message ?? error}`);
  }
  return false;
};

/**
 * @param {{ root: string, plan: ReturnType<typeof import('./plan-prune.mjs').planPrune>, mains: string[], log: (message: string) => void }} input
 * @returns {Promise<number>} how many entries could not be removed
 */
const applyPrune = async ({ root, plan, mains, log }) => {
  let failed = 0;
  for (const { dir } of plan.drop) {
    if (!(await dropEntry({ root, dir, mains, log }))) failed += 1;
  }
  for (const file of plan.stale) rmSync(file, { force: true });
  return failed;
};

export { applyPrune };
