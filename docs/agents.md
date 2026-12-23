# Connect your agents

Run `npm start` and open [the studio](http://localhost:3000). Keep the studio server running for the app and MCP. The standalone CLI runs independently. No local model runtime is needed. Provider choice is saved in browser storage. Keys, model ID and role overrides last for the current page session. The server receives the key for live requests. An active background run retains its connection until the run finishes. Restarting the server stops the job but keeps completed stages.

| Connection | Configuration |
| --- | --- |
| Codex | Install and sign in to the Codex CLI. The adapter uses ephemeral read-only execution, ignores user configuration and disables subagents. Live public search is opt-in for market analysis. Use a version supporting the flags in providers.mjs. |
| Claude Code | Sign in to the Claude CLI. Runs use print mode without built-in tools, persistent sessions or external MCP configuration. |
| OpenAI, Gemini, OpenRouter | Enter a model ID that supports the chat-completions request format and a provider key. |
| Anthropic | Enter a Messages model ID and provider key. |
| Custom | Set BRAND_STUDIO_ENDPOINT to a full HTTPS chat-completions URL before starting the server. Use a bearer key and a compatible model ID. |
| Agent bridge | Set BRAND_STUDIO_AGENT to the absolute path of a trusted executable. It receives one UTF-8 assignment on stdin, an optional BRAND_STUDIO_MODEL environment value and the server process environment. It must call your hosted agent and print just the resulting JSON object on stdout. Exit nonzero for errors. |
| Manual | Copy an assignment into a chat, then paste the response into the stage. This option works one stage at a time. |

Pick a default connection and optionally override individual roles with Codex or Claude Code. The finishing pass follows Identity. Final review follows Review. Each call is independent and receives project context as text. Choose a model with enough context for the full project and reliable JSON output.

## Non-interactive builds

Use an input like [examples/brief.json](../examples/brief.json). All brief values are strings. The only required field is product. Optional fields include description, audience, evidence, fixedName, destination and constraints. Use a full HTTPS destination to connect the landing page and email. Without one, links point back to the document.

Use BRAND_STUDIO_KEY from your secret manager or environment when calling an API from the CLI. The CLI does not load a .env file. Never paste a secret into the brief.

```sh
node cli.mjs build examples/brief.json output-one --provider OpenAI --model "$MODEL_ID"
node cli.mjs build output-one/checkpoint.json output-two --provider "Claude Code"
node cli.mjs render output-two/project.json output-three
```

A full build normally takes 34 calls and allows up to 48 by default. Use `--compact` for a 23-call build with a default limit of 32. Set `--limit` to change the budget. Choose a new directory per invocation. The CLI refuses to overwrite an existing directory. A run that fails before the first successful save has no checkpoint. Resume from the brief in that case. A render has no model cost. A build from a finished project still runs the finishing director, layout critic and release editor. Exit code 0 indicates completion, 1 indicates a failed run and 2 indicates a completed build flagged for attention.

## Connect an MCP host

Open Agents → Copy MCP config. Merge the generated entry with the host’s MCP settings. For other formats, register Node with the absolute path to mcp.mjs as its argument over stdio. Use the same BRAND_STUDIO_PORT as the running studio. Reopen the workspace after adding the server if your client requires it.

| Tool | Use |
| --- | --- |
| brand_studio_list | Locate a project and current revision |
| brand_studio_create | Create a new project from a brief object |
| brand_studio_read | Get the current steps and next assignment |
| brand_studio_submit | Append a result using id, rev, zero-based index and result. Stale writes are rejected. |
| brand_studio_assignment | Get the contract and relevant context for a specialist by id and role |
| brand_studio_deliver | Save the specialist result with id, role, rev and result |
| brand_studio_context | Read strategy, current artwork, system, contracts, checks and pending groups |
| brand_studio_design | Request a group or one canvas with the brief, available content and design rules |
| brand_studio_compose | Validate with preview set to true, or save using the latest rev |
| brand_studio_proof | Get an image for jury, review or an individual canvas name |
| brand_studio_inspect | Read checks, delivery status and filenames |
| brand_studio_file | Retrieve one asset using id and filename |
| brand_studio_assets | Get all source files for a small project |

Specialist roles are `market`, `form`, `story`, `culture`, `jury`, `packaging`, `web` and `cycle`. Use `assignment` then `deliver` for each. Fetch the latest revision between submissions. For a full creative competition, collect the three proposals after Naming, compose the pitches group and send the jury proof to the panel. Use the panel and boards to fill the standard Directions stage via `submit`. A specialist delivery alone does not advance the ten-stage workflow. The automatic app and CLI handle this mapping for you.

For example, ask the host to “Create a project from this brief. Complete the strategy, competitive pitches, direction selection and specialist assignments. Compose every pending design group. Inspect rendered proofs, revise weak work, finish the review and return the brand book.” The connected agent can complete each assignment itself. MCP never starts billed provider calls in the server. Automatic repairs are available via Build my brand or the build command.

The [skill](../brand-studio/SKILL.md) and its scripts folder work together for skill-aware hosts. The shell bridge uses the same local API. Refresh the app after an agent writes to a project.

## Compose a single file

The app and CLI orchestrate full runs. With a separate host, call `context` first. After the three competing proposals, build `pitches` before judging. After Applications and Launch, finish the web, cycle and packaging briefs. Design `system` before drawing identity, print, posters, social, weekly, package and prototype. Design the site, experience, handbook, interface and storybook last so they can use the completed vectors. Use `inspect` and proofs before the final critique. Check the pending groups and correct missing or invalid work. Use the current revision before every write.

For example, with a project open, run these commands in the brand-studio folder. Replace ID and REV with the real values. The agent writes its answer to result.json.

```sh
node scripts/bridge.mjs context ID
node scripts/bridge.mjs design ID posters campaign-01
node scripts/bridge.mjs validate ID REV posters result.json campaign-01
node scripts/bridge.mjs compose ID REV posters result.json campaign-01
node scripts/bridge.mjs proof ID campaign-01 proof.png
```

Submit the named canvas wrapped in an object keyed by its file stem. Omit the canvas argument to submit every file in a group. The system result is a direct object. Validation checks the submitted work without writing it. Review the returned file list and checks. Render after saving and iterate using the new revision.

Every file has an intent. Vectors use a background token and an ordered list of text, paths, marks, shapes and illustrations. Documents use nested semantic nodes with separate desktop, narrow, hover and motion styles. Bind approved copy with whole @keys. Get the exact vocabulary, bounds, content and constraints from `design`. Arbitrary scripts, external embeds and raw HTML are unsupported. An uploaded project and prompt may contain confidential information. Inspect them before sharing.

## Visual review with Codex

The automatic director in the web app and CLI detects Chrome, Edge or Chromium at common installation paths. For other installations set `BRAND_STUDIO_BROWSER` to the absolute path of a trusted Chromium-based executable before starting the studio. Use `BRAND_STUDIO_BROWSER=off` to disable proof rendering. The signed-in Codex CLI and selected hosted model must support `--image` attachments.

The jury receives a PNG of the pitches and marks at 16, 24 and 48 pixels. The independent critic, finishing director, layout critic and release editor can receive the campaign, print work and 390 and 1360 px web previews. Use a vision-capable model with Codex, OpenAI, Anthropic, Gemini or OpenRouter for these reviews. A trusted Agent bridge executable can read the PNG path in BRAND_STUDIO_PROOF during the call. It must forward the image itself. Claude Code and Custom receive text. Set BRAND_STUDIO_BROWSER=off for a text-only model.

Inspect delivery.log in project.json. The visualProof field records whether the adapter received artwork. A false value indicates text-only review, including a failed render. An attachment cannot confirm the model inspected every detail. Use the proof tool for a specific file or inspect the actual delivery in the browser.
