/* @layer tooling-scripts @kind logic */
import { EMPTY_LAYER } from './empty-layer.mjs';
import { runLink } from './run-link.mjs';
import { runThread, threadVerbNames } from './run-thread.mjs';

const usageOf = (layer) => `thread link [--force]    install the repo's own command (bin/<name>.mjs), named by brock.workspace.mjs
thread <verb> ...        run a thread verb: ${threadVerbNames(layer).join(', ')}`;

/**
 * @param {string[]} argv the words after the program name
 * @param {string} [cwd]
 * @param {import('../workspace/workspace.type.mjs').ThreadLayer} [layer]
 * @returns {Promise<number | null>} the exit code, null for a foreign word
 */
const runThreadCli = async (argv, cwd = process.cwd(), layer = EMPTY_LAYER) => {
  const [word, ...rest] = argv;
  if (word === 'link') return runLink(rest, cwd, { globalPackage: layer.globalPackage ?? null });
  if (threadVerbNames(layer).includes(word)) return runThread(argv, layer);
  return null;
};

/**
 * @param {string[]} argv
 * @param {import('../workspace/workspace.type.mjs').ThreadLayer} [layer]
 * @returns {Promise<number>} the exit code of the thread bin
 */
const runThreadBin = async (argv, layer = EMPTY_LAYER) => {
  const code = await runThreadCli(argv, process.cwd(), layer);
  if (code !== null) return code;
  console.error(`${argv.length ? `Unknown word "${argv[0]}".\n\n` : ''}${usageOf(layer)}`);
  return 1;
};

export { runThread, runThreadBin, runThreadCli, threadVerbNames };
