/* @layer tooling-scripts @kind logic */
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const sizeOf = (path, entry) => {
  if (entry.isDirectory()) return entrySize(path);
  return entry.isFile() ? lstatSync(path).size : 0;
};

/**
 * @param {string} dir a store entry
 * @returns {number} the file bytes, links not followed
 */
const entrySize = (dir) => readdirSync(dir, { withFileTypes: true })
  .reduce((sum, entry) => sum + sizeOf(join(dir, entry.name), entry), 0);

export { entrySize };
