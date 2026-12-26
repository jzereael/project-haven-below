# Haven Below

Haven Below is a Three.js shelter builder. Dig out a basement, lay out rooms and utilities, furnish them, then walk through the same shelter at eye level. The game runs in the browser and saves to that browser.

## Play 0.9.0

Choose **New Game**, select a mode and press **Start Game**. Existing saves and the default Sandbox keep free construction. **Furnish → Rooms** opens room filters and search. Pick an item, then place it with the usual builder controls.

- **Survival** lasts seven days. Prepare extra food for days 3, 5 and 7. Protect the gate on attack nights.
- **Siege** lasts five nights. Reinforce early and save traps for the biggest waves. A closed B1 entry door provides two defense.
- Start in a dormitory for three beds or a lounge for a pool table. The lounge has only two sleeping places. Add another bed to avoid a morale penalty.

Tap the **Day** button to assign Mira, Sol and Ren. The market improves foraging, the rail yard improves salvage and the ridge protects the gate. Food and scrap arrive when you end the day. You can trade once per day. Buy armor, repairs and single-use traps with current scrap. Gate and morale must both stay above zero. Use darts or billiards in Explore for a daily morale boost. Jobs set the figures' stations when the bunker redraws.

Campaign time is turn-based. Attacks resolve from the forecast when you press **End day**. Utilities still run on their own clock when the crew panel is closed. Building remains free. Construction undo cannot reverse purchases or a completed day. Make a named save before committing to a risky plan.

The optional project field `run` travels with existing version 2 checkpoints. Legacy saves require no conversion. Keep a separate named checkpoint before opening a campaign with an older build. Use 0.9.0 or later to resume campaign decisions.

## Migration history

**Migration build 0.8.0-migration.1** preserves the game from the eighth hosted version. This release number tracks packaging. It introduces no gameplay changes. [Development status](DEVELOPMENT_STATUS.md) separates local validation, private hosting and GitHub rollout.

[Play the private build](https://haven-below-jz26.amusingboat8.chatgpt.site) · [Builds and test reports](https://github.com/jzereael/project-haven-below/actions/workflows/release.yml) · [Original working game](https://github.com/jzereael/project-haven-below/tree/df7832d4bea90d7df1de5c27122a4958f523af11)

## Play or develop locally

Use Node 24 and npm. From the directory containing the lockfile, run the following commands.

```sh
npm ci
npm run dev
```

Open the URL Vite prints, including the trailing `/project-haven-below/`. A WebGL 2 browser is required. Choose **New Game**, name the shelter and drag **Dig** over the gold entrance markers. Clear both entrance tiles, then choose **Wall → Fit entrance**. **Explore** switches to first person. **B** returns to building.

To exercise the shipped files, stop any process occupying port 4173 and run the following commands.

```sh
npx playwright install chromium
npm run verify
npm run preview
```

The default preview is [the production build on localhost](http://localhost:4173/project-haven-below/). Linux machines missing browser libraries can use `npx playwright install --with-deps chromium`. The production site reads local hashed JS and CSS. It needs no CDN, game backend or API key. Serve the folder over HTTP or HTTPS. Opening the module entry as a file will not reproduce a web deployment.

## Saves

The localStorage key is `haven`. The original autosaves, named checkpoints and settings remain compatible at the same browser origin. A different hostname, browser profile, port or protocol has its own storage. GitHub Pages cannot read saves from the private host. Preserve the old origin and never clear browser storage to troubleshoot a failed load. The repository contains only a test shelter created during verification.

## Source and deployment

The public repository [jzereael/project-haven-below](https://github.com/jzereael/project-haven-below) uses `main` and has no Deepvault dependency. Commit [df7832d](https://github.com/jzereael/project-haven-below/commit/df7832d4bea90d7df1de5c27122a4958f523af11) retains the original source, tests and exact built files. Host account configuration is excluded. A separate v0.5.1 prototype and unfinished local changes stay outside this release.

GitHub Actions tests pull requests and pushes to main. It packages the tested output and publishes on eligible main runs when Pages uses **GitHub Actions** as its source. See [Testing and deployment](TESTING.md) for the setup, private-host fallback and failure recovery. The owner has made the repository public to enable free GitHub Pages hosting. Pages is a public deployment; the existing owner-only host remains separate. Treat all files in `dist/` as distributable.

## Project references

| Guide | Use it for |
| --- | --- |
| [Agent instructions](AGENTS.md) | Scope, invariants and change review |
| [Architecture](ARCHITECTURE.md) | Ownership, data flow, rendering and persistence |
| [Game design](GAME_DESIGN.md) | Implemented rules, progression and controls |
| [Art bible](ART_BIBLE.md) | Geometry, materials, palette and UI conventions |
| [Roadmap](ROADMAP.md) | Validation gates and future milestones |
| [Development status](DEVELOPMENT_STATUS.md) | Provenance, evidence, limitations and outstanding steps |
| [Testing](TESTING.md) | Commands, coverage, production checks and release operations |

Three.js and Lucide license notices ship in [public/licenses.txt](public/licenses.txt).
