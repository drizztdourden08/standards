/* @layer tooling-scripts @kind constants */
import { worktreeVerb } from '../worktree/worktree-verb.mjs';
import { launchVerb } from '../launch/launch-verb.mjs';
import { prVerb } from '../pr/pr-verb.mjs';
import { releaseVerb } from '../release/release-verb.mjs';
import { ciVerb } from '../ci/ci-verb.mjs';
import { replayVerb } from '../replay/replay-verb.mjs';
import { storeVerb } from '../worktree/store/store-verb.mjs';

const CORE_VERBS = Object.freeze({
  worktree: worktreeVerb,
  launch: launchVerb,
  pr: prVerb,
  release: releaseVerb,
  ci: ciVerb,
  replay: replayVerb,
  store: storeVerb,
});

export { CORE_VERBS };
