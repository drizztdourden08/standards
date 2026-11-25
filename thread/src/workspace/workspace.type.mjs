/* @layer tooling-scripts @kind types */
/**
 * @typedef {import('../launch/state-hooks.mjs').StatesHook} StatesHook
 */

/**
 * @typedef {object} WorktreeContext
 * @property {string} name
 * @property {string} path the worktree directory
 * @property {string} main the main checkout
 * @property {string} userData `<path>/.user-data`
 * @property {Workspace} workspace
 * @property {(message: string) => void} log
 * @property {Record<string, string | boolean>} [options] the verb's options
 */

/**
 * @typedef {object} LaunchRequest
 * @property {WorktreeContext} worktree
 * @property {string} state the launch positional: `none`, a name, a number
 * @property {boolean} visible
 * @property {boolean} sound
 * @property {boolean} prod
 * @property {string[]} passthrough flags the app receives untouched
 */

/**
 * @typedef {object} LaunchTarget
 * @property {'electron' | 'serve' | 'server'} kind
 * @property {(request: LaunchRequest) => Promise<import('node:child_process').ChildProcess>} launch
 * @property {(worktree: WorktreeContext, prod: boolean) => string | null} [notReady] a message when a launch cannot start
 * @property {(worktree: WorktreeContext, state: string) => string | null} [checkState] a message when the state does not exist
 */

/**
 * @typedef {object} ProvisionStep
 * @property {string} name
 * @property {(worktree: WorktreeContext) => Promise<void> | void} run
 * @property {(worktree: WorktreeContext) => Promise<void> | void} [afterLaunch] runs when a launched app quits
 */

/**
 * @typedef {object} AfterCreateStep
 * @property {string} name
 * @property {(worktree: WorktreeContext, created: { ctx: ThreadContext, warm: boolean }) => Promise<void> | void} run runs after provision; warm: build records came over
 */

/**
 * @typedef {object} BuildStep
 * @property {string} name
 * @property {(worktree: WorktreeContext) => boolean} isStale
 * @property {(worktree: WorktreeContext) => Promise<void> | void} run
 */

/**
 * @typedef {object} Verb
 * @property {(positional: string[], options: Record<string, string | boolean>, ctx: ThreadContext) => Promise<number | void>} run
 * @property {string} usage one line per sub-verb
 * @property {boolean} [asks] publishes or destroys; stays behind a permission prompt
 */

/**
 * @typedef {object} GuardRule
 * @property {string} name
 * @property {(command: string, ctx: ThreadContext) => { verdict: 'deny' | 'ask' | 'pass', reason?: string }} check
 */

/**
 * @typedef {object} Plugin
 * @property {string} name
 * @property {Record<string, Verb>} verbs
 * @property {Record<string, LaunchTarget>} targets
 * @property {{ provision: ProvisionStep[], build: BuildStep[], afterCreate: AfterCreateStep[] }} steps
 * @property {GuardRule[]} guards
 * @property {{ ci?: Record<string, object[]>, release?: Record<string, object[]> }} [workflows] steps for the managed workflows
 */

/**
 * @typedef {object} WorkspaceGit
 * @property {string} base `master` or `main`
 * @property {string} branchPrefix `agent/`
 * @property {string[]} protectedBranches
 * @property {string} worktreesDir relative to the main checkout, `.worktrees`
 * @property {{ prefix?: string }} worktrees `prefix` for worktree names, `web-`
 * @property {{ prStyle: 'house' | 'none', requiredChecks?: string[] }} publish
 */

/**
 * @typedef {object} WorkspaceSlots
 * @property {string} name the alias and the instance prefix
 * @property {Record<string, LaunchTarget>} targets the first is the default
 * @property {(rootDir: string) => LaunchTarget | null} [defaultTarget] the target of a workspace that declares none
 * @property {{ webBuild?: string[], packageBuild?: string[], gate?: string[] }} [commands] build and gate argv lists
 * @property {ProvisionStep[]} provision
 * @property {{ staleDirs: string[], steps: BuildStep[] }} build
 * @property {(string | Plugin)[]} plugins
 * @property {{ ci?: 'managed' | 'own', release?: 'managed' | 'own' }} [workflows] the shared ci.yml
 * @property {{ scripts?: string[], cargo?: { enabled?: boolean, path?: string, clippyArgs?: string[] } }} [gate] the gate of a repo with no Brock app
 */

/** @typedef {WorkspaceGit & WorkspaceSlots} Workspace */

/**
 * @typedef {object} ThreadLayer what the app family on top of the core brings
 * @property {Record<string, Verb>} verbs
 * @property {{ webBuild?: readonly string[], packageBuild?: readonly string[], gate?: readonly string[] }} commands defaults for workspace.commands
 * @property {string | null} [globalPackage] the global package the launcher may install
 * @property {ProvisionStep[]} provision runs before the workspace steps
 * @property {AfterCreateStep[]} afterCreate
 * @property {((rootDir: string) => LaunchTarget | null) | null} defaultTarget the target of a workspace file that is missing
 */

/**
 * @typedef {object} ThreadRegistry
 * @property {Record<string, Verb>} verbs every plugin verb
 * @property {Record<string, LaunchTarget>} targets
 * @property {ProvisionStep[]} provision
 * @property {AfterCreateStep[]} afterCreate
 * @property {BuildStep[]} build
 * @property {GuardRule[]} guards
 */

/**
 * @typedef {ThreadRegistry & { rootDir: string, workspace: Workspace, plugins: Plugin[], log: (message: string) => void }} ThreadContext
 */

export {};
