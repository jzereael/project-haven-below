# Release roadmap

The migration baseline is accepted for continued development. The following checkpoints describe the original migration, including outstanding device-specific verification. The owner has authorized v0.8.1 furniture expansion.

| Order | Milestone | Exit condition |
| --- | --- | --- |
| 1 | Preserve the working implementation | Capture the complete version 8 source and outputs, reproduce the original bundle, record its SHA and retain an independent history. |
| 2 | Establish repeatable delivery | Clean install, lint, domain tests, production build, WebGL, real saves, touch gestures and visual parity pass. Save the source bundle, screenshots and results. |
| 3 | Validate private hosting | Serve the tested build at the existing owner-only HTTPS origin. Preserve the old version, audience and storage key. Confirm remote rendering. |
| 4 | Complete the GitHub rollout | Confirm canonical ownership and main, publish the history and workflow, run Actions, and validate versioned artifacts. Confirm Pages eligibility and intended site audience. Use the private host as the fallback if Pages cannot run. |
| 5 | Sign off on migration | Confirm the selected live release, exercise a real saved shelter, verify rollback and record remaining device-specific limitations. Run the touch checklist on physical iOS and Android devices. |

## Current milestone: 0.8.3 living-room expansion
Entertainment, modular kitchen/bar furniture, appliances, Smart Rotation, wall junction repairs and household bathroom/bedroom/recreation furniture have shipped through v0.8.2. Complete the sectional seating and living-room furniture release, preserving these systems and existing saves. Validate each release through CI, review and the live Pages workflow.

## Product direction: relaxed creative sandbox

- Keep building, decorating and exploring available without mandatory survival pressure or grinding. Existing utility simulation remains available; future life simulation is optional and pausable.
- Organize furniture by room function and add furnished-room presets, then expand bedroom, bathroom and laundry sets; improve precision placement, materials, lighting and mobile ergonomics.
- Establish user-controlled save export/import and performance baselines before introducing persistent residents.
- Introduce one small Sims-inspired activity at a time: sitting, sleeping, reading, cooking, showering and entertainment; then room recognition, a simple resident, pathfinding and queued actions.
- Add optional comfort, needs, routines and household relationships only after the basic interaction loop is reliable. Never require punitive timers, combat, disasters or death in creative mode.
- Preserve Three.js and existing saves, ship small reviewed changes, and report remaining real-device limitations. Prioritize regressions over additional content.

## Follow-up work

1. Profile scene rebuilding, shadow refresh and first-person frame pacing on representative phones, including fully furnished floors and power outages. Record timings before recommending optimization.
2. Evaluate a user-controlled save export and import path for moving between origins. Define validation, conflict handling and backwards compatibility before implementation.
3. Split the remaining session-level menu, picking and movement bindings incrementally. Keep the behavioral and visual checks in the review loop.

The original migration remains frozen at its accepted baseline. Later gameplay releases are separately versioned and reviewed.
