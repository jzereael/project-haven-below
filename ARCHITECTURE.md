# Architecture

## Runtime

The Vite entry is `index.html`. It loads the existing DOM shell, desktop and mobile styles and `src/game.js`. Three.js 0.180.0 and Lucide 1.91.0 are bundled locally. The renderer, camera, simulation clock and menus share one browser session. There is no server state, remote asset pipeline or multiplayer service.

| Responsibility | Owning files | Contract |
| --- | --- | --- |
| Session and interaction | `src/game.js` | Coordinates project selection, modal flows, history, frame scheduling, picking, surface and terrain assembly, walking, sound and save calls. |
| Ground and growth | `src/excavation.js` | Owns bit rows, bounds, coverage, unlocking, expansion and legacy floor conversion. |
| Construction and collision | `src/construction.js` | Projects the current tool onto a footprint. Checks overlap, enclosure edges, opening spans and walking clearance. A valid opening records history before mutating the floor. |
| Landings | `src/access.js` | Shares stair dimensions, alternating direction and height transitions between the mesh builder and first-person controller. |
| Utilities | `src/systems.js` | Owns catalogs, extra dimensions, shared resource accounting, priorities, device state, weather, crops and the last five visitor events. |
| Models | `src/render/primitives.js`, `src/render/models.js`, `src/render/kitchen.js`, `src/render/home.js`, `src/render/living.js`, `src/render/wall-joints.js` | Cache basic geometries and materials. Build the same item group for the world, ghosts and thumbnails. Render state enters through the utility report and animated rotor list. |
| Camera and input | `src/camera.js`, `src/touch.js` | Fit the orthographic frustum, map movement to a normalized stick and compute pair midpoint, span and shortest twist. The session binds browser events. |
| Storage | `src/saves.js` | Reads and migrates slots, creates independent snapshots and maintains selection on deletion. The session performs browser writes and protection on failure. |
| Interface | `index.html`, `src/ui.js`, `src/style.css`, `src/mobile.css` | Stable containers, icon and button factories, text escaping, desktop layout, compact controls and safe areas. |

The original session still coordinates several concerns. Moving each event or dialog behind an interface during an import would complicate state ordering. Extract them only with focused behavior checks. New rules should have one owner and dependencies should flow from the session toward the modules.

## Coordinates and rendering

One unit represents one metre. The floor starts at x in [−6, 6) and z in [−5, 5). A row index is floor(z) + 5. Bit floor(x) + 16 records excavation. Expansion preserves that origin, including bit 31. The view labels index zero B1 and uses a separate surface flag. Each stair flight drops three units.

A pointer is unprojected onto the construction plane. The tool chooses a footprint or raycast target. A valid edit records undo, changes the active project, recalculates the network, rebuilds meshes and saves. Item group metadata retains the source item identity for selection and device status. A separate disposable title diorama protects saved games.

The builder uses an orthographic camera. Exploration uses a 72-degree perspective camera, substeps, collision tests and landing heights. A dirty frame updates nearby lights and renders the selected camera. Shadow updates are explicit. Device pixel ratio is capped at 1.65 and the nearest eight dynamic item lights can be visible. Terrain batches use instanced geometry. Labels use generated canvas textures. Thumbnails render once in an isolated scene. Web Audio synthesizes ambience and cues.

## Simulation and persistence

`connectFloors` initializes missing service flags while respecting disconnected floors. `simulate` derives a report with object-keyed statuses. `cycle` commits charge, water, quality, growth and harvest. Live mode advances in one-second steps with rates expressed per ten seconds. Hidden documents, pauses and ordinary dialogs suspend progress. The systems panel remains live. The simulation never attempts to catch up an entire absence.

The `haven` JSON database has version 2, an active slot, projects, manual saves and settings. Projects hold named levels, entrance, network, spawn, view and timestamp. Levels store integer bit rows, growth, finishes, items, connections and air quality. Camera state includes the build view and, in exploration, position, heading, flight and return level. Device reports, meshes, DOM nodes and undo stacks are transient. JSON serializes skipped row indices as null. Both representations mean untouched earth.

Named saves deep-copy the active project. Opening a manual save creates a separately named project. Legacy slot migration removes unused plots and full-floor migration retains built content. Save errors leave the in-memory game available and warn the player. The project has no cloud sync or cross-origin transfer facility.

## Build boundary

`scripts/settings.js` owns the version lookup and project base. Vite emits hashed chunks, CSS, the entry and license notices. `scripts/release.js` rejects unexpected files and off-base references before writing release metadata with SHA-256 checksums. GitHub publishes only the tested distribution. `scripts/check-live.js` checks the served revision and bytes before browser tests repeat at the deployment URL.
