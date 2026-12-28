/* @layer tooling-scripts @kind logic */
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const add = (path, total) => {
  const stat = lstatSync(path);
  total.written = Math.max(total.written, stat.mtimeMs);
  if (stat.isFile()) total.bytes += stat.size;
  if (!stat.isDirectory()) return total;
  for (const name of readdirSync(path)) add(join(path, name), total);
  return total;
};

/**
 * @param {string} dir a store entry
 * @returns {{ bytes: number, written: number }} the file bytes and the last write time, links not followed
 */
const entrySize = (dir) => add(dir, { bytes: 0, written: 0 });

export { entrySize };
