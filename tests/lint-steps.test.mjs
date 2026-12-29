/* @layer tooling-scripts @kind test */
import { describe, expect, it } from 'vitest';
import { lintSteps } from '../cli/lint-steps.mjs';
import { tempTree } from './temp-tree.mjs';

const idsOf = (plan, lint = {}) => lintSteps({ rootDir: tempTree({ 'src/a.ts': '' }), lint, plan }).map((step) => step.id);

describe('lint steps', { tags: ['critical'] }, () => {
  it('runs knip in changed mode, even when no code file is left to lint', () => {
    expect(idsOf({ mode: 'changed', files: ['src/a.ts'] })).toEqual(['eslint', 'prose', 'knip', 'jscpd']);
    expect(idsOf({ mode: 'changed', files: [] })).toEqual(['prose', 'knip']);
  });

  it('leaves out a step the repo skips', () => {
    expect(idsOf({ mode: 'changed', files: [] }, { skip: ['knip'] })).toEqual(['prose']);
  });
});
