# Contributing

Use Node 22 or later. Clone the repository, create a branch, run `npm test` and start the app with `npm start`. Use fictional briefs when filing issues, sharing screenshots or writing fixtures.

- Stage contracts, validation and prompts live in app/core.mjs.
- director.mjs coordinates the build. jobs.mjs runs it for a browser session. providers.mjs handles network and CLI adapters.
- app/design.mjs and app/production.mjs generate the kit. app/quality.mjs contains deterministic checks. app/workspace.mjs renders proofs.
- server.mjs owns project persistence. mcp.mjs and the skill bridge share its agent interface.

Include tests for new behavior. Keep v1 example imports usable and test special characters in customer copy. For UI changes, check narrow and wide browser widths, keyboard navigation and at least one exported proof. For a new provider, include a mocked response and document its authentication and limits. Never add live secrets to CI.

The test suite uses an isolated temporary data directory and loopback port 4289. On Unix, run a complete deterministic build with the command below. It invokes a test double and makes no external calls.

```sh
BRAND_STUDIO_AGENT="$PWD/tests/fixture.mjs" node cli.mjs build examples/brief.json exports --provider "Agent bridge"
```

Open a pull request explaining the user-facing change, the tests run and any remaining tradeoffs. Contributions follow the repository's MIT license.
