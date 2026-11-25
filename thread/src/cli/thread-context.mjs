/* @layer tooling-scripts @kind logic */
import { mainCheckout } from '../worktree/paths.mjs';
import { loadWorkspace } from '../workspace/load-workspace.mjs';
import { loadPlugins } from '../plugins/load-plugins.mjs';
import { createLog } from '../log.mjs';
import { CORE_VERBS } from './core-verbs.mjs';
import { EMPTY_LAYER } from './empty-layer.mjs';

const withCommands = (workspace, layer) => Object.freeze({ ...workspace, commands: { ...layer.commands, ...(workspace.commands ?? {}) } });

/**
 * @param {string} [cwd]
 * @param {import('../workspace/workspace.type.mjs').ThreadLayer} [layer] what the app family on top brings: verbs, steps, commands
 * @returns {Promise<import('../workspace/workspace.type.mjs').ThreadContext>}
 */
const createThreadContext = async (cwd = process.cwd(), layer = EMPTY_LAYER) => {
  const rootDir = mainCheckout(cwd);
  const workspace = withCommands(await loadWorkspace(rootDir, layer), layer);
  const { plugins, verbs } = await loadPlugins(rootDir, workspace);
  return {
    rootDir,
    workspace,
    plugins,
    verbs: { ...CORE_VERBS, ...layer.verbs, ...verbs },
    targets: Object.assign({}, ...plugins.map((p) => p.targets), workspace.targets),
    provision: [...layer.provision, ...workspace.provision, ...plugins.flatMap((p) => p.steps.provision)],
    afterCreate: [...layer.afterCreate, ...plugins.flatMap((p) => p.steps.afterCreate)],
    build: [...workspace.build.steps, ...plugins.flatMap((p) => p.steps.build)],
    guards: plugins.flatMap((p) => p.guards),
    log: createLog(workspace.name),
  };
};

export { createThreadContext };
