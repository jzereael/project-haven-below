# Working on Haven Below

The version 8 migration baseline was published, verified in CI and accepted by the owner for continued development on 13 December 2026. Subsequent gameplay releases may proceed on reviewed branches; outstanding physical-device and rollback checks remain follow-up work. See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for evidence and limitations.

## Boundaries

- Work only in this project. The owner has explicitly made the canonical GitHub repository public to enable Pages hosting. Do not change repository visibility without owner authorization. Do not import Deepvault sources, tooling, credentials, names or workflows.
- Preserve the original import at `df7832d` and its distribution checksums. Make reviewable commits on topic branches after the import. Avoid force pushes, rewrites of released tags and checked-in build output.
- Keep Three.js and Lucide local through npm. Use Node 24, `npm ci` and a committed lockfile. Keep runtime code free of external assets, analytics and remote imports.
- Never commit access tokens, host identity files, browser profiles, private saves, traces or screenshots that contain user data. All distribution files must be safe to serve.
- Avoid canvas fallbacks that hide a failed WebGL startup. Preserve the existing controls, palette, dimensions, model identifiers and save names.

## Changes

1. Read [ARCHITECTURE.md](ARCHITECTURE.md) and the tests for the affected module. Reproduce the problem before editing. For a regression, add a test that fails on the problem.
2. Keep rules in the domain modules. Builders, ghost previews and walking must use the same footprints. Keep view state and DOM references out of serialized item data.
3. Preserve the `haven` database and legacy migration paths. Introduce a new schema only with versioned migration, a legacy fixture, round-trip coverage and a recovery plan. Never overwrite unreadable data.
4. Run `npm run verify` on the production bundle. For migration comparisons, run `npm run compare -- <original-dist-directory>` as documented in [TESTING.md](TESTING.md). Inspect portrait, landscape, furnished and first-person captures for any visual change.
5. Document changed behavior and evidence. State platform, viewports, browser, failed checks and any release dependency. Keep screenshots from actual gameplay distinct from mockups. A skipped deployment or a green local run is insufficient evidence of production delivery.

## Release review

Require the verification job before merging. Keep write permissions limited to the deployment job. Check the returned HTTPS URL, commit in the release manifest, asset checksums and live Playwright job. Keep the prior successful build and private origin available for rollback. Publish only from the canonical repository and verified main revision, using the owner-approved Pages configuration. Stop publication if the intended audience changes or a regression is detected.
