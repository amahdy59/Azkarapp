# Local release-readiness repairs

The owner explicitly requests fixing browser crashes and bundle-size failures, completing remaining tests and preparing the app for release without releasing. Preserve the working validation link and independent pending work.

Plan before changes:

1. Reproduce the browser failure with a minimal health case, distinguish installed engine/environment failures from application defects, and repair the smallest verified cause without weakening browser assertions or reducing coverage.
2. Inventory actual output and trace growth to its source. Reduce generated code/assets and duplicate CSS while preserving authored content, approved visuals, offline URLs and all existing bundle ceilings/baselines.
3. Verify feature suites for reader pills, reminder/quiz and learning modals plus core smoke, app/browser types and complete non-browser quality/coverage gate; build Pages and audit production dependencies. Use exact current-source results and avoid repeating unaffected successful checks.
4. Record visual/test evidence and remaining human/native/CI acceptance clearly. Keep the local preview live. Prepare documentation and release-note review without committing, pushing, uploading, deploying or triggering workflows.

No new runtime dependency, source interpretation, state migration or test/budget relaxation is authorized. Tests that expose a concrete application defect may be repaired within this release-readiness phase with focused regressions.
