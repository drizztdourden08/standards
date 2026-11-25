/* @layer tooling-scripts @kind logic */
import { createThreadContext } from './thread-context.mjs';
import { parseThreadArgs } from './thread-args.mjs';
import { CORE_VERBS } from './core-verbs.mjs';
import { EMPTY_LAYER } from './empty-layer.mjs';
import { usageFor } from './usage-for.mjs';
import { fail } from '../log.mjs';

const usageOf = (verbs, workspace) => usageFor(Object.values(verbs).map((verb) => verb.usage).join('\n'), workspace);

/**
 * @param {string[]} argv the words after the program name
 * @param {import('../workspace/workspace.type.mjs').ThreadLayer} [layer]
 * @returns {Promise<number>}
 */
const runThread = async (argv, layer = EMPTY_LAYER) => {
  const [verbName, ...rest] = argv;
  let ctx;
  try {
    ctx = await createThreadContext(process.cwd(), layer);
  } catch (error) {
    return fail('thread', error.message);
  }
  const { verbs } = ctx;
  const verb = verbs[verbName];
  if (!verb) {
    console.error(`Unknown verb "${verbName ?? ''}".\n\n${usageOf(verbs, ctx.workspace)}`);
    return 1;
  }
  const { positional, options } = parseThreadArgs(rest);
  try {
    return (await verb.run(positional, options, ctx)) ?? 0;
  } catch (error) {
    return fail(ctx.workspace.name, usageFor(error.message, ctx.workspace));
  }
};

const threadVerbNames = (layer = EMPTY_LAYER) => Object.keys({ ...CORE_VERBS, ...layer.verbs });

export { runThread, threadVerbNames };
