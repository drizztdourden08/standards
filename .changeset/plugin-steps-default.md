---
'@drizztdourden08/standards': patch
---

A plugin written for an older standards (no `afterCreate`, `targets` or `guards`) loads with empty lists for them, so creating a worktree no longer fails on a missing after-create step.
