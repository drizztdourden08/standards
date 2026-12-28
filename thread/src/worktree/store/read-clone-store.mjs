/* @layer tooling-scripts @kind logic */
import { readFileSync } from 'node:fs';

/**
 * @param {string} file the clone record of a worktree
 * @returns {string | null} the package folder it was cloned against
 */
const readCloneStore = (file) => {
  try {
    const { store } = JSON.parse(readFileSync(file, 'utf8'));
    return typeof store === 'string' ? store : null;
  } catch {
    return null;
  }
};

export { readCloneStore };
