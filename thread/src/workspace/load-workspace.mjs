/* @layer tooling-scripts @kind logic */
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineWorkspace } from './define-workspace.mjs';
import { WORKSPACE_FILE } from './define-workspace.constants.mjs';

const fallbackName = (rootDir) => {
  try {
    const pkg = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'));
    return String(pkg.name ?? basename(rootDir)).replace(/^@[^/]+\//, '').replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  } catch {
    return basename(rootDir).toLowerCase();
  }
};

const implicitWorkspace = (rootDir, layer) => {
  const target = layer?.defaultTarget?.(rootDir) ?? null;
  return defineWorkspace({ name: fallbackName(rootDir), targets: target ? { app: target } : {} });
};

const withDefaultTarget = (workspace, rootDir) => {
  if (typeof workspace.defaultTarget !== 'function' || Object.keys(workspace.targets ?? {}).length > 0) return workspace;
  const target = workspace.defaultTarget(rootDir);
  return target ? Object.freeze({ ...workspace, targets: { app: target } }) : workspace;
};

/**
 * @param {string} rootDir the main checkout
 * @param {import('./workspace.type.mjs').ThreadLayer} [layer] the implicit workspace takes its default target from here
 * @returns {Promise<import('./workspace.type.mjs').Workspace>}
 */
const loadWorkspace = async (rootDir, layer) => {
  const file = join(rootDir, WORKSPACE_FILE);
  if (!existsSync(file)) return implicitWorkspace(rootDir, layer);
  const loaded = (await import(pathToFileURL(file).href)).default;
  if (!loaded || typeof loaded !== 'object' || !loaded.name) throw new Error(`${WORKSPACE_FILE}: export default defineWorkspace({ ... }) is missing.`);
  return withDefaultTarget(loaded, rootDir);
};

export { loadWorkspace };
