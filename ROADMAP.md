# Release roadmap

The migration is the only active milestone. New gameplay remains on hold. The checkpoints below define evidence for leaving each step.

| Order | Milestone | Exit condition |
| --- | --- | --- |
| 1 | Preserve the working implementation | Capture the complete version 8 source and outputs, reproduce the original bundle, record its SHA and retain an independent history. |
| 2 | Establish repeatable delivery | Clean install, lint, domain tests, production build, WebGL, real saves, touch gestures and visual parity pass. Save the source bundle, screenshots and results. |
| 3 | Validate private hosting | Serve the tested build at the existing owner-only HTTPS origin. Preserve the old version, audience and storage key. Confirm remote rendering. |
| 4 | Complete the GitHub rollout | Confirm private ownership and main, publish the history and workflow, run Actions, and validate versioned artifacts. Confirm Pages eligibility and intended site audience. Use the private host as the fallback if Pages cannot run. |
| 5 | Sign off on migration | Confirm the selected live release, exercise a real saved shelter, verify rollback and record remaining device-specific limitations. Run the touch checklist on physical iOS and Android devices. |

## After acceptance

1. Profile scene rebuilding, shadow refresh and first-person frame pacing on representative phones, including fully furnished floors and power outages. Record timings before recommending optimization.
2. Evaluate a user-controlled save export and import path for moving between origins. Define validation, conflict handling and backwards compatibility before implementation.
3. Split the remaining session-level menu, picking and movement bindings incrementally. Keep the behavioral and visual checks in the review loop.

These are proposals. No new mechanics, art direction, balancing changes or schema changes ship in this migration.
