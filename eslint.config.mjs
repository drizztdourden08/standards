/* @layer root-config @kind config */
import { standardsEslint } from './eslint/index.mjs';

const WRITING_OFF = { 'local/no-em-dash': 'off', 'local/no-smart-punctuation': 'off', 'local/no-slop-prose': 'off', 'local/no-tool-brand-words': 'off', 'local/no-ambiguous-brand-words': 'off' };

export default standardsEslint({
  presets: ['library'],
  ignores: ['tests/fixtures/**'],
  consoleGlobs: ['bin/**', 'cli/**', 'thread/**', 'structure/index.mjs', 'prose/index.mjs', 'sync/index.mjs', 'release-notes/index.mjs', 'tests/**', 'lock/acquire-lock.mjs', 'lock/run-locked.mjs'],
  defaultExportGlobs: ['cli/knip-hints.mjs', 'presets/*.mjs', 'extensions/*/index.mjs', 'markdownlint/rules.mjs', 'stylelint/rules/no-token-*.mjs'],
  verbatimText: [{ files: ['thread/src/worktree/generated-files.constants.mjs'], why: 'the file names the worktree setup writes into a fresh worktree' }],
  extra: [{ files: ['writing/**', 'markdownlint/rules.mjs', 'tests/**'], rules: WRITING_OFF }],
});
