---
"@drizztdourden08/standards": minor
---

`standards lint` runs knip in changed mode too. A small change could leave an unused export on the default branch, and the next full run failed on it.
