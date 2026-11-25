/* @layer tooling-scripts @kind logic */
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, normalize } from 'node:path';
import { automationFlags } from './automation-flags.mjs';
import { DIST_MAIN, distProblem } from './dist-problem.mjs';
import { ensureElectronBinary } from './electron-binary.mjs';
import { notReadyWith, targetDirs } from './launch-readiness.mjs';
import { reviewDataDir } from './review-data.mjs';
import { checkStateWith, stateFlags } from './state-hooks.mjs';

const requireFrom = (dir) => createRequire(join(dir, 'package.json'));

const electronViteBin = (appDir) => {
  const manifest = requireFrom(appDir).resolve('electron-vite/package.json');
  const { bin } = JSON.parse(readFileSync(manifest, 'utf8'));
  return join(dirname(manifest), typeof bin === 'string' ? bin : bin['electron-vite']);
};

const appArgs = ({ worktree, state, visible, sound, passthrough }, userDataDir, states) => [
  `--user-data=${userDataDir}`,
  ...automationFlags({ visible, sound }),
  ...(worktree.path === worktree.main ? [] : [`--instance=${worktree.name}`]),
  ...stateFlags(states, worktree, state),
  ...passthrough,
];

const startDev = (appDir, args, log, ensureBinary) => {
  ensureBinary(appDir, log);
  log(`${appDir}> electron-vite dev --watch -- ${args.join(' ')}`);
  return spawn(process.execPath, [electronViteBin(appDir), 'dev', '--watch', '--', ...args], { windowsHide: true, cwd: appDir, stdio: 'inherit' });
};

const mainEntryOf = (appDir) => {
  try {
    const { main } = JSON.parse(readFileSync(join(appDir, 'package.json'), 'utf8'));
    return typeof main === 'string' ? normalize(main) : null;
  } catch {
    return null;
  }
};

const startProd = (appDir, args, log, ensureBinary) => {
  const electron = ensureBinary(appDir, log);
  const env = { ...process.env };
  delete env.ELECTRON_RUN_AS_NODE;
  const entry = mainEntryOf(appDir) === DIST_MAIN ? '.' : DIST_MAIN;
  log(`${appDir}> electron ${entry} ${args.join(' ')}`);
  return spawn(electron, [entry, ...args], { windowsHide: false, cwd: appDir, stdio: 'inherit', env });
};

/**
 * @typedef {object} BeforeLaunchRequest
 * @property {string} appDir
 * @property {import('../workspace/workspace.type.mjs').WorktreeContext} worktree
 * @property {boolean} prod
 */

/**
 * @typedef {(request: BeforeLaunchRequest) => Promise<(start: () => import('node:child_process').ChildProcess) => Promise<import('node:child_process').ChildProcess> | import('node:child_process').ChildProcess>} BeforeLaunch
 * Runs before the app starts and returns the function that starts it, so a layer can sync, wait or restore around the spawn.
 */

/**
 * @param {{ app?: string, userData?: string, states?: import('./state-hooks.mjs').StatesHook | null, beforeLaunch?: BeforeLaunch | null, buildIfStale?: ((appDir: string) => string | null) | null, ensureBinary?: ((appDir: string, log: (message: string) => void) => string) | null }} [options]
 * ensureBinary returns the path of the electron binary and may restore or store it around the plain lookup; none means the app's own node_modules.
 * @returns {import('../workspace/workspace.type.mjs').LaunchTarget}
 */
const electronTarget = ({ app = '.', userData = '.user-data', states = null, beforeLaunch = null, buildIfStale = null, ensureBinary = null } = {}) => {
  const binary = ensureBinary ?? ensureElectronBinary;
  const dirs = targetDirs(app, userData);
  const productionProblem = (appDir) => buildIfStale?.(appDir) ?? distProblem(appDir);
  const launch = async (request) => {
    const { worktree, prod } = request;
    const args = appArgs(request, reviewDataDir(request.passthrough, dirs.userData(worktree)), states);
    const appDir = dirs.app(worktree);
    const around = beforeLaunch ? await beforeLaunch({ appDir, worktree, prod }) : (start) => start();
    return around(() => (prod ? startProd(appDir, args, worktree.log, binary) : startDev(appDir, args, worktree.log, binary)));
  };
  return { kind: 'electron', launch, appDir: dirs.app, notReady: notReadyWith(dirs, userData, productionProblem), checkState: checkStateWith(states) };
};

export { electronTarget };
