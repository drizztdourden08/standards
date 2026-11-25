/* @layer tooling-scripts @kind constants */
/** @type {import('../workspace/workspace.type.mjs').ThreadLayer} */
const EMPTY_LAYER = Object.freeze({ verbs: {}, commands: {}, provision: [], afterCreate: [], defaultTarget: null });

export { EMPTY_LAYER };
