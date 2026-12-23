# JustRight

**An open-source, self-hosted web app for building a brand with your agents.**

Give the studio a product brief. Three creative teams propose a direction and draw a mark. A panel compares their work, then the selected identity goes into a website, packaging and a four-week campaign. You can run the whole process in one go or direct each assignment.

[Start locally](#start-locally) · [Agent connections](docs/agents.md) · [Studio guide](docs/studio.md) · [Forma handoff](docs/forma.md) · [Contribute](CONTRIBUTING.md) · [MIT](LICENSE)

![The JustRight project library with three original pitches and two example projects](docs/studio.png)

## Start locally

Install **Node.js 22 or newer**. The app has no npm runtime dependencies.

```sh
git clone https://github.com/nyfeblade/JustRight.git
cd JustRight
npm start
```

Open [localhost:3000](http://localhost:3000). Keep the terminal running. Use `PORT=3001 npm start` if the port is taken. The server binds to the loopback interface for a single user. No desktop wrapper or local model installation is required.

Explore **JustRight** to see the studio's own identity or **Rove** for a fictional walking-card product. Both examples are curated, editable and available without credentials. In **Identity lab**, select a mark study, edit the colours, drag a vector point and preview the result on a package. **Apply to brand** saves the new design across the project.

![Logo studies, colour and type controls, and live identity previews](docs/identity.png)

## Run the studio

1. Open **Agents** and choose a signed-in Codex or Claude Code CLI, a hosted API or a hosted-agent adapter. You can also connect via [MCP or a manual chat](docs/agents.md).
2. Choose **New project**. Describe the product, buyer and constraints. Set a fixed name if needed. Include evidence in the brief or create the project first and add sources in **Research**.
3. Select **Choose workflow**. Check the provider, proposed call count, optional search setting and budget. A fresh full run uses 34 calls before retries. A compact run uses 23. Provider charges may apply.
4. Open **Creative pitches** to inspect the alternatives. Choosing another direction creates a copy once later work exists. **Review** lists checks, the critique and outstanding work.
5. Open **Brand board** for the finished visuals and live proofs. Arrange your artwork in **Canvas**. Use **Layouts** to edit layers or direct an agent on one file. Use **Asset library** for individual files or **Export** for the full ZIP, including the brief and research notes.

Automatic Codex builds can review rendered artwork, including 16 px marks, using an installed Chromium browser. [Configure visual review or turn it off](docs/agents.md#visual-review-with-codex). Review shows which assignments received images.

![Three original marks, typography studies and weighted scorecards](docs/directions.png)

## From a blank canvas

Each run starts with a brief and a set of output formats. Agents choose the concept, grid, geometry, hierarchy, rhythm and responsive behavior. They draw the work using [a constrained vector and document vocabulary](docs/agents.md#compose-a-single-file). The two sample projects contain saved designs. They are never fed to the director as layout examples.

Use **Agent handoff** to generate project instructions for an MCP host or to exchange a single assignment as a file. A host can take over one deliverable or the whole project. The exported `harness.json` includes the design contract, approved copy, identity, system, layout sources, checks and pending work. The [MCP tools](docs/agents.md) let an agent request an assignment, validate a proposed change, submit a revision, then inspect a rendered PNG.

![The editable design system](docs/layouts.png)

## What you get

The included JustRight project generates **74 files**. The count varies by completed assignments and archived campaigns.

| Workspace | Outputs |
| --- | --- |
| Research and strategy | Source notes, competitor and buyer tables, positioning, naming, voice, claim checks and interview guide |
| Creative pitches | Three vector proposals with distinct silhouettes, palettes and type, weighted scoring and a reasoned selection |
| Identity lab | Editable SVG paths, type, five semantic colours, a signature line, application previews and undo/redo |
| Brand board | Lockups, wordmark, icon, avatar, pattern, illustration, motion study, cards, letterhead and presentation |
| Packaging | Box proof, sleeve artwork, insert, materials and print notes |
| Website | Authored responsive HTML, editable structure and styles, FAQ, component sheet and onboarding |
| Campaigns | Four weeks of editable creative, posts, emails, a CSV calendar, experiments, status, results and previous campaigns |
| Layouts | An editable design system, 32 vector compositions, nine document trees, individual assignments and a portable agent brief |
| Delivery | Printable brand book, quality report, project JSON, SVG and PNG downloads, design tokens and [editable Forma files](docs/forma.md) |

![Studio production gallery for JustRight](docs/production.png)

## Run from a terminal

Render the supplied example without a network connection or model call.

```sh
node cli.mjs render examples/studio.json exports
```

To build a new brand, explicitly choose a hosted provider and a new output directory.

```sh
node cli.mjs build examples/brief.json rove-kit --provider Codex --limit 48
```

The CLI checkpoints progress. Use `--compact` for the shorter workflow. A completed build marked HOLD writes the kit and exits with code 2. See the [agent guide](docs/agents.md) for resuming, custom adapters, API keys and the 13 MCP tools.

## Scope and privacy

The studio can make the creative decisions, revise the work and prepare the kit without an approval stop. Automated checks and structured critique cannot verify demand, rights clearance, factual claims or physical print quality. The app creates editable layouts and proofs. It does not post campaigns, buy domains, send emails or deploy websites.

Projects and revisions live in the ignored `projects/` folder. Running an agent sends relevant project content to that provider. Only connect trusted clients. Keep the server on a trusted computer. Read the [security notes](SECURITY.md) before using confidential briefs.

Run `npm test` for offline tests, or follow the [browser test instructions](CONTRIBUTING.md). Code is available under the [MIT license](LICENSE). The bundled [DM Sans](docs/DM-Sans-LICENSE.txt) and [Instrument Serif](docs/Instrument-Serif-LICENSE.txt) interface fonts and [nine Latin variable fonts for brand work](app/type-data.mjs) retain their SIL Open Font Licenses.
