---
'@drizztdourden08/standards': patch
---

The jscpd base skips import and re-export blocks with an `ignorePattern`. Two test files that import the same seven modules no longer count as a clone. A repo picks it up by adding the same `ignorePattern` to its own `.jscpd.json`, and `standards sync --check` names the missing key.
