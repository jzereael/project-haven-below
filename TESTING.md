# Verification and deployment

## Local gate

Use Node 24 and run the following from the repository root. Linux CI installs Chromium with its OS dependencies.

```sh
npm ci
npx playwright install --with-deps chromium
npm run verify
```

The verify script runs lint, Node tests, the Vite production build, the release manifest check and Playwright in order. Browser tests start a strict-port preview at `http://127.0.0.1:4173/project-haven-below/`. They never reuse an existing server. Unset `HAVEN_URL` for local runs. A lab with a compatible preinstalled Chromium can set `CHROMIUM_PATH` to its executable. The CI default uses the Playwright install. SwiftShader is explicitly enabled for these trusted test builds on headless machines.

| Suite | Checked behavior |
| --- | --- |
| `tests/baseline.test.js` | Collision, placement, threshold, all 99 flights in both directions, 96,000 cells, legacy plots, saved viewpoints and independent checkpoints |
| `tests/geometry.test.js` | Actual Three.js world bounds and visible ray hits, opening widths and axes, glass properties, corner protection, model catalog, joystick, pinch math and camera projection |
| `tests/utilities.test.js` | Weather, priority, power, air, water, batteries, tanks, food, crop bonus, outages, recovery and cross-floor supply |
| `e2e/game.spec.js` | New game, edits, collision, history, entrance design, B2, reload, version 8 shelter, movement and interaction, checkpoints, surface view and malformed storage protection |
| `e2e/mobile.spec.js` | Portrait and landscape in one session, hit targets, real browser touch events, simultaneous stick and look, pan, zoom, twist, cancellation and single tap |

Each browser scenario uses an isolated context. Saved-game tests load a synthetic shelter created through the original game. No real player records are needed. The tests watch uncaught errors, console errors, failed requests, HTTP failures and off-base HTTP requests. They check initialization, decoded catalog images and the release version. A resize forces the normal rendering path, then the test reads RGBA samples from the WebGL 2 buffer in the same animation frame. It requires an intact context, no GL error, a full viewport, over 2.5% visible pixels and more than 80 distinct colors.

The Playwright HTML report is in `playwright-report/`. Machine results, PNGs and failure traces are under `test-results/`. Open them with `npx playwright show-report` or `npx playwright show-trace <trace.zip>`. Do not include private data in traces; artifacts in the public repository may be publicly downloadable.

## Visual parity with the imported game

The release archive includes the exact baseline distribution as a sibling directory. From the source folder, run the following after building.

```sh
npm run compare -- ../original/dist
```

For a full clone of the repository, extract the original build into an empty temporary directory first.

```sh
original=$(mktemp -d)
git archive df7832d4bea90d7df1de5c27122a4958f523af11 dist | tar -x -C "$original"
npm run compare -- "$original/dist"
```

The comparison validates the four original file digests. It opens both versions with the same fixture and a fixed animation timestamp, then compares PNG hashes of canvas renders and the names and rounded bounds of displayed controls, dialogs, the hint area and canvas. Repeated or empty captures fail. This migration-specific check uses the same Chromium process for both sides. During the 0.8.0 migration series, CI checks out the pinned original distribution and runs this comparison after the real-time suite. Later versions retain the command for manual investigation. It runs four desktop comparisons and three for each phone orientation. Do not compare raw image hashes between GPU drivers.

## GitHub Actions

1. Confirm the release target is `jzereael/project-haven-below` and the default branch is `main`. The owner has made the repository public for free Pages hosting. Enable GitHub Actions. The workflow needs no long-lived deployment secret.
2. Review the distribution audience. For a personal repository, a private source can still produce a publicly accessible site. If Pages is eligible and that audience is intended, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. Keep production deployments restricted to main in the `github-pages` environment. Use the existing private origin if access must stay owner-only.
3. Push main or run **Verify and publish Haven Below** on main. Pull requests run verification without deployment. Consider requiring the verification job for merges. The workflow uses pinned action commits, an npm lockfile, read-only verification and a separate deployment job with Pages and OIDC permissions.
4. Check the versioned bundle and screenshots. Only the checked distribution enters the Pages package. A preflight checks the current main SHA and Pages configuration. The workflow is restricted to the canonical repository. An unavailable or unconfigured Pages API produces a warning and a skipped deployment. A skipped deployment leaves build artifacts and does not count as a live release.
5. Check the deployment job and the independent live job. The latter checks HTTPS, project path, version, commit and each file digest, then repeats the browser suite on the returned URL. Inspect failure traces before accepting a release. Artifact retention is 30 days for the distribution and 14 days for browser evidence, subject to account policy.

For independent verification, supply the URL returned by GitHub and the deployed full commit hash from that build.

```sh
export HAVEN_URL='https://jzereael.github.io/project-haven-below/'
export GITHUB_SHA="$(git rev-parse HEAD)"
node scripts/check-live.js
npm run test:e2e
```

This is the expected default project URL. It is not evidence of an existing deployment. The script expects a distribution at the project path and rejects redirects, wrong revisions and mismatched assets. The private origin requires an authorized session. Never embed an access token in scripts, artifacts or URLs.

## Physical phone checks

- On Safari and Chrome, create a disposable shelter. Dig at the gold markers, fit the entrance, edit an opening, furnish a room, rotate the device and resume. Check safe areas, readable hints, scrolling and hit targets.
- Pinch, twist, release each finger first, cancel a gesture and tap. Verify no unwanted placements. Walk and look together, jump, use the lift, inspect a device and return to the builder.
- Save a checkpoint, background the app, reload, open the checkpoint, edit the copy and confirm the snapshot survives. Inspect render quality and thermal behavior on a large floor.

## Rollback

For Pages, revert the problematic commit on a branch, verify the resulting main build and confirm the live job. For urgent recovery, retain the last known good distribution and its manifest. On the private host, select the prior successful version and verify the same origin, audience, title scene and a disposable save. Preserve localStorage. Do not use a rollback to downgrade a newer save schema without an explicit compatibility test.

See GitHub's [Pages eligibility](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [Actions deployment guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
