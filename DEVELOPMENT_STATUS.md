# Migration record

**13 December 2026 • 0.8.0-migration.1 • GitHub Pages deployment accepted**

The private compatibility build is [playable here](https://haven-below-jz26.amusingboat8.chatgpt.site) for its owner. The now-public repository holds both the original game and the Vite release. The game and all assets run on the existing origin, preserving access to browser-local saves.

## Source identity

| Record | Evidence |
| --- | --- |
| Working origin | Hosted version 8, revision `c09c9a5de1715551c20c9f741d591025c3d42c13` |
| Imported baseline | [df7832d](https://github.com/jzereael/project-haven-below/commit/df7832d4bea90d7df1de5c27122a4958f523af11) follows a license-only bootstrap. Its full tree `780b2fd6c0c5b24c4d4fb6ca7afdbe51204d08b2` matches the local import `477d73e`. |
| Tested game and workflow | [e91589a](https://github.com/jzereael/project-haven-below/commit/e91589aa0150a39967c3c2391adac6b43c5bbb4f) has the same source tree as the privately hosted build input `ebb1a6ee4f8bce8116965db6775c804315c7c8fa`. The follow-up adds documentation and the CI comparison with the original. |
| Private publication | Hosted version 9, source mirror `6219cafadd847d12ec07ccff867487f86ba8be88`. The release manifest identifies the tested game revision. |
| GitHub target | Public (owner-approved) [jzereael/project-haven-below](https://github.com/jzereael/project-haven-below), branch `main`. See [workflow runs](https://github.com/jzereael/project-haven-below/actions/workflows/release.yml) for verification, production packages and deployment status. |

The imported release contains all 13 original program, configuration, test and output files. Only the host-specific identity was excluded. A fresh install rebuilt all original distribution files byte for byte. Furniture, geometry, terrain, textures, thumbnails, signage, audio and utility devices originate in the original game code. No external art pack was required.

The separate archive labeled v0.5.1 contains an alternate three-level implementation using a different world and save model plus a 2D preview. It does not contain the working game's full furnishing and customization system. It is preserved separately in the handoff. Unpublished changes to drafting, utility mapping and lighting also stay separate. They were absent from the live baseline.

## Verified results

| Area | Result |
| --- | --- |
| Clean installation | Node 24.24.0, npm 11.21.3, locked dependencies and Vite 8.4.2. ESLint completed without warnings. |
| Domain and geometry | 24 checks passed, including actual Three.js meshes, openings and ray tests, movement across 100 levels, services, crops, old data and independent checkpoints. |
| Production browser suite | 5 scenarios passed in Chromium 158 with software WebGL 2. No reported JS exceptions, console errors, failed assets or off-base HTTP requests. |
| In-game evidence | An original 105-object shelter and manual checkpoint created through the old UI were loaded, inspected and played. Fresh-game checks cover construction, recoloring, undo, floor unlock and reload. |
| Visual comparison | 10 of 10 canvas and control-layout comparisons matched in the same browser. Desktop 1440 × 900, portrait 390 × 844 and landscape 844 × 390. |
| Packaging | Local Three.js split chunk, correct project-relative assets, distributed licenses, revision and SHA-256 manifest. Workflow passed static actionlint validation. |
| Private HTTPS | Host reported publication success, retained owner-only access and captured the rendered title scene. Signed-out GET requests returned HTTP 401 as expected. Gameplay automation ran on the same production files locally. |
| GitHub Actions | All 24 unit checks and 5 browser scenarios passed in [the first migration run](https://github.com/jzereael/project-haven-below/actions/runs/49098446852) and GitHub stored the [versioned production package](https://github.com/jzereael/project-haven-below/actions/runs/49098446852/artifacts/16669319575) and [browser report](https://github.com/jzereael/project-haven-below/actions/runs/49098446852/artifacts/16669279762). These links expire under the repository retention policy. |
| GitHub Pages | The first run reported HTTP 404 for Pages. GitHub reported Pages disabled and skipped both deployment jobs. This result alone does not establish the owner’s plan eligibility. The private HTTPS deployment stays available independently. No Pages URL is accepted until the deployment and live smoke jobs both pass. |

## Known limitations

- Saves are local to the origin and browser profile. A new Pages host starts with separate storage. No save transfer or cloud synchronization was added.
- Chromium touch emulation does not establish real Safari support, physical device performance, battery usage or background lifecycle behavior. Headless pointer lock can introduce an initial cursor delta. The desktop test aims via the normal look handler before checking interaction.
- A water deficit can make first-person shortage and recovery notices alternate as a small cistern buffer drains and refills. The original behavior remains intact. The tests cover both starvation and recovery.
- A malformed JSON save is protected. Exhaustive validation of every possible manually edited save structure is outside the migration.
- The 96,000-cell and 100-floor checks exercise game rules. Sustained rendering of a maximally furnished shelter on a phone remains unmeasured.

## GitHub Pages acceptance — 13 December 2026

- The owner enabled GitHub Actions as the Pages source and explicitly reported that the published game works before requesting the furniture expansion.
- Baseline main revision [`2c1fe3c`](https://github.com/jzereael/project-haven-below/commit/2c1fe3c1f37ba29abc2b0f7ab03b4d0dfdf631e4) passed [release run #5](https://github.com/jzereael/project-haven-below/actions/runs/49129793655): lint, domain tests, production browser tests, all migration pixel/control comparisons, Pages preflight, publication and the independent live HTTPS/revision/asset checks and browser suite.
- Accepted baseline: [public game](https://jzereael.github.io/project-haven-below/). The original imported revision and separate owner-only deployment remain available for comparison and recovery. The new origin has separate browser-local storage.
- Owner acceptance is limited to the working site and authorization to continue gameplay development. Physical iOS/Android test checklists, real-device performance, user-save transfer and a rehearsed production rollback have not been established; they remain explicit follow-up work, not claimed passes.

The migration-specific content freeze is lifted by the owner for the subsequent 0.8.1 furniture release. The accepted 0.8.0 baseline is unchanged; all later changes still require review, CI and live verification. See [Testing and release procedures](TESTING.md).
