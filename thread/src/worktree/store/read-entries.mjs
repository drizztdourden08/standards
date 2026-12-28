/* @layer tooling-scripts @kind logic */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STORE_USERS } from '../clone/clone.constants.mjs';
import { readStoreRecord } from '../clone/store-entry.mjs';
import { PARTIAL_FOLDER } from './store.constants.mjs';

const readUser = (file) => {
  try {
    const record = JSON.parse(readFileSync(file, 'utf8'));
    return typeof record?.worktree === 'string' ? { file, ...record } : { file, worktree: null };
  } catch {
    return { file, worktree: null };
  }
};

const readUsers = (dir) => {
  const folder = join(dir, STORE_USERS);
  try {
    return readdirSync(folder).filter((name) => name.endsWith('.json')).map((name) => readUser(join(folder, name)));
  } catch (error) {
    if (error?.code === 'ENOENT') return null;
    throw error;
  }
};

const foldersOf = (root) => {
  try {
    return readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== PARTIAL_FOLDER);
  } catch (error) {
    if (error?.code === 'ENOENT') return [];
    throw error;
  }
};

/**
 * @typedef {object} StoreUser
 * @property {string} file the record itself
 * @property {string | null} worktree the user, null when the record cannot be read
 * @property {string} [repo]
 * @property {string} [createdAt]
 */

/**
 * @typedef {object} StoreEntry
 * @property {string} dir
 * @property {Record<string, any> | null} record the record written when the entry was built
 * @property {StoreUser[] | null} users null for the older layout with no users folder
 */

/**
 * @param {string} root the store root
 * @returns {StoreEntry[]} every entry of the store
 */
const readEntries = (root) => foldersOf(root).map(({ name }) => {
  const dir = join(root, name);
  return { dir, record: readStoreRecord(dir), users: readUsers(dir) };
});

export { readEntries };
