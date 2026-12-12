/* @layer tooling-scripts @kind test */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const BASE = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'jscpd', 'base.json'), 'utf8'));
const skipped = (code) => BASE.ignorePattern.some((pattern) => new RegExp(pattern).test(code));

describe('the clone detector skips import blocks', { tags: ['critical'] }, () => {
  it('skips single and multi-line imports, type imports, re-exports and bare imports', () => {
    expect(skipped("import { a } from './a';")).toBe(true);
    expect(skipped("import type {\n  A,\n  B,\n} from '@x/y';")).toBe(true);
    expect(skipped("export { a, b } from './c';")).toBe(true);
    expect(skipped("import './side-effect.css';")).toBe(true);
  });

  it('keeps code that calls from or imports at run time', () => {
    expect(skipped("const list = Array.from('abc');")).toBe(false);
    expect(skipped("const mod = await import('./lazy');")).toBe(false);
    expect(skipped('export const total = sum(values);')).toBe(false);
  });
});
