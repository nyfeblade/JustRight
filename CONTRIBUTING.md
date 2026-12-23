# Contributing

Use Node 22 or later. Clone the repository, create a branch, run `npm test` and start the app with `npm start`. Use fictional briefs when filing issues, sharing screenshots or writing fixtures.

- Stage contracts, validation and prompts live in app/core.mjs and app/agency.mjs.
- director.mjs coordinates the build. jobs.mjs runs it for a browser session. providers.mjs handles network and CLI adapters.
- app/briefs.mjs defines content and format contracts. app/canvas.mjs validates and renders agent compositions. app/layouts.mjs contains the project library, live run and layout editor. Sample art lives in examples/studio.json and app/rove.mjs. Keep it out of production prompts.
- app/design.mjs, app/production.mjs, app/packaging.mjs, app/editions.mjs and app/forma.mjs generate the kit. app/quality.mjs contains deterministic checks. app/workspace.mjs displays proofs in the studio. proof.mjs assembles isolated contact sheets for Codex.
- server.mjs owns project persistence. mcp.mjs and the skill bridge share its agent interface.

Include tests for new behavior. Keep v1 example imports usable and test special characters in customer copy. For UI changes, check narrow and wide browser widths, keyboard navigation and at least one exported proof. For a new provider, include a mocked response and document its authentication and limits. Never add live secrets to CI.

The test suite uses an isolated temporary data directory and loopback port 4289. On Unix, run a complete deterministic build with the command below. It invokes a test double and makes no external calls.

```sh
BRAND_STUDIO_AGENT="$PWD/tests/fixture.mjs" node cli.mjs build examples/brief.json exports --provider "Agent bridge"
```

## Browser tests

The optional browser suite uses Playwright Core and an installed Chromium browser. On a Unix system, run the following from the checkout using the absolute path to your browser executable.

```sh
npm install --no-save --package-lock=false playwright-core
BROWSER_PATH=/path/to/chromium npm run test:browser
```

It starts a separate server with a temporary project store and a deterministic agent adapter. It uses port 4293 unless TEST_PORT is set. The test covers four viewport sizes, role settings, a full run, website layout changes, campaign history, node editing, asset filters, downloads, branching and archiving.

Open a pull request explaining the user-facing change, the tests run and any remaining tradeoffs. Contributions follow the repository's MIT license.

## Regenerating type assets

The studio ships the Fontsource Latin weight subsets with original OFL notices in `app/type-data.mjs`. Regeneration is optional. Execute the following at the project root to reinstall the pinned font packages and measure their upright 400 and 700 advances in Chromium. Review any metric differences before committing.

```sh
npm install --no-save --package-lock=false playwright-core $(node --input-type=module -e "import {faces} from './app/type-data.mjs'; console.log(Object.values(faces).map(x=>x.source).join(' '))")
BROWSER_PATH=/path/to/chromium node scripts/build-type.mjs
npm test
```
