/* @layer tooling-scripts @kind logic */
import { readdirSync, readlinkSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const GONE = new Set(['ENOENT', 'ENOTDIR']);

const listOf = (dir) => {
  try {
    return readdirSync(dir, { withFileTypes: true });
  } catch (error) {
    if (GONE.has(error?.code)) return [];
    throw error;
  }
};

const targetOf = (path) => {
  try {
    return realpathSync.native(path);
  } catch {
    return resolve(dirname(path), readlinkSync(path));
  }
};

const addPackageLinks = (dir, found, scoped) => {
  for (const entry of listOf(dir)) {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) found.push(targetOf(path));
    else if (scoped && entry.isDirectory() && entry.name.startsWith('@')) addPackageLinks(path, found, false);
  }
};

const walk = (dir, others, found) => {
  for (const entry of listOf(dir)) {
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink() && entry.name === 'node_modules') found.push(targetOf(path));
    else if (!entry.isDirectory() || entry.name === '.git') continue;
    else if (entry.name === 'node_modules') addPackageLinks(path, found, true);
    else if (!others.has(path)) walk(path, others, found);
  }
  return found;
};

/**
 * @param {string} checkout its real path
 * @param {Set<string>} others checkouts to leave out, by real path
 * @returns {string[]} where the checkout's package links lead
 */
const checkoutLinks = (checkout, others) => walk(checkout, others, []);

export { checkoutLinks };
