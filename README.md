# JustRight

**An open-source brand studio that takes a product brief from positioning to production.**

Give JustRight a product, a buyer and a few constraints. It develops three directions, picks one, builds the identity, applies it to real touchpoints and runs a critique and revision pass. You can let it finish or direct any stage yourself.

[Quick start](#quick-start) · [Agent setup](docs/agents.md) · [How it works](docs/studio.md) · [Contributing](CONTRIBUTING.md) · [MIT](LICENSE)

![JustRight studio with its own identity and a walking-card project](docs/studio.png)

## Quick start

Use **Node.js 22 or newer**. There are no npm runtime dependencies. You can explore both sample projects and export their files without an account.

```sh
git clone https://github.com/nyfeblade/JustRight.git
cd JustRight
npm start
```

Open [the studio](http://127.0.0.1:4187). Choose **JustRight** to see how the studio branded itself, or **Rove** for a fictional deck of walking cards. The samples are curated examples. They show the file formats and creative range you can work toward.

### Build a brand

1. Open **Agents**. Choose a signed-in Codex or Claude Code CLI, a hosted API or your own hosted agent adapter. [Connection instructions](docs/agents.md)
2. Click **New project**. Describe the product in plain language. Supply the audience, evidence, fixed name and constraints you already know.
3. Choose **Build my brand**. Check the providers and call limit, then start. A fresh run normally makes 12 calls, with up to four additional validation retries by default. Provider charges may apply.
4. Open **Production** for the visual system and live proofs. **Review** shows checks, the final critique and revisions. **Assets** exports a ZIP with editable sources.

The studio can take all the creative decisions without waiting for a designer. Its review combines model judgment and programmatic checks. The model sees a sampled symbol and structured data, not screenshots of every surface. It cannot establish customer demand, real-world print quality, originality, trademark clearance or factual accuracy. No campaign is sent or published.

![The three brand routes and their tradeoffs](docs/directions.png)

## What comes out

A complete project using the current field set exports **38 files**. Older projects may have fewer. Click a vector asset for an individual PNG export.

| Area | Deliverables |
| --- | --- |
| Strategy | Positioning, buying situations, audience hypotheses, naming options, brand architecture and voice |
| Identity | SVG marks, lockups, wordmark, app icon, avatar, patterns, illustration, motion study, CSS and JSON tokens |
| Digital | Responsive landing page, component sheet, onboarding flow and HTML presentation |
| Campaign | Three ad layouts, square, wide and vertical artwork, banner, email, copy and launch calendar |
| Handoff | Card faces, letterhead, printable brand book, directions, quality report and portable project JSON |

![Studio production view with the wordmark, custom illustration and repeat pattern](docs/production.png)

## Use in a pipeline

Render a saved example with no agent or network calls.

```sh
node cli.mjs render examples/studio.json exports
```

To start a new run using your hosted account, specify a provider and a fresh output directory.

```sh
node cli.mjs build examples/brief.json exports/rove --provider Codex --limit 16
```

The CLI checkpoints each stage. A final HOLD still writes the kit and returns exit code 2. See [the agent guide](docs/agents.md) for API keys, resuming, MCP, manual chats and custom adapters.

## Mac app

On Apple silicon, run `npm run build:mac` with a Swift compiler and the macOS SDK installed. Open the resulting JustRight.app **inside the repository folder**. The wrapper starts the same server and uses a native WebKit window. It is locally signed and requires Node. You can also double-click **Launch Brand Studio.command** for the browser version.

## Privacy and development

Projects stay in the ignored projects folder until you export them or run an assignment. A run sends the brief and completed stages to your chosen provider. Connect trusted clients only. The loopback server is intended for one user on a trusted computer. [Security notes](SECURITY.md)

`npm test` exercises the pipeline, adapters, MCP and exports without using a model or credentials. The browser app, command line, agent skill and Mac wrapper are all included under the [MIT License](LICENSE).
