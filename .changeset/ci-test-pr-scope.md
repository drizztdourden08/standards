---
'@drizztdourden08/standards': patch
---

A local check run now limits the `test:pr` step to the files changed since the merge base, and runs it after lint, the same as `test`.
