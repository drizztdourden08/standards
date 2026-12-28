/* @layer tooling-scripts @kind logic */
const BOOLEAN_FLAGS = new Set(['apply', 'here', 'localpkg', 'no-cache', 'size']);

/**
 * @param {string[]} argv
 * @returns {{ positional: string[], options: Record<string, string | boolean> }}
 */
const parseThreadArgs = (argv) => {
  const positional = [];
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const body = arg.slice(2);
    const eq = body.indexOf('=');
    if (eq !== -1) {
      options[body.slice(0, eq)] = body.slice(eq + 1);
      continue;
    }
    const next = argv[i + 1];
    if (!BOOLEAN_FLAGS.has(body) && next !== undefined && !next.startsWith('--')) {
      options[body] = next;
      i += 1;
    } else {
      options[body] = true;
    }
  }
  return { positional, options };
};

const flag = (options, name) => options[name] === true || options[name] === 'true';

export { parseThreadArgs, flag };
