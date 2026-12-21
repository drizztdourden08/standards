---
'@drizztdourden08/standards': minor
---

The thread tools treat a project's open sync window as remote mode while it lasts. `remoteMode(home, project)` reads `syncs.<project>.open.until` in `remote.json`, so a lead can push and open pull requests during its claimed sync while the global mode stays local. The project comes from `COORD_PROJECT` when it is not passed.
