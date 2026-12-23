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

Use an input like [examples/brief.json](../examples/brief.json). All brief values are strings. The only required field is product. Optional fields include description, audience, evidence, fixedName, destination and constraints. Use a full HTTPS destination to connect the landing page and email. Without one, the page links to its own details section and the email omits the button.

Use BRAND_STUDIO_KEY from your secret manager or environment when calling an API from the CLI. The CLI does not load a .env file. Never paste a secret into the brief.

```sh
node cli.mjs build examples/brief.json output-one --provider OpenAI --model "$MODEL_ID"
node cli.mjs build output-one/checkpoint.json output-two --provider "Claude Code"
node cli.mjs render output-two/project.json output-three
```

A full build normally takes 19 calls and allows up to 28 by default. Use `--compact` for a 12-call build with a default limit of 16. Set `--limit` to change the budget. Choose a new directory per invocation. The CLI refuses to overwrite an existing directory. A run that fails before the first successful save has no checkpoint. Resume from the brief in that case. A render has no model cost. A build from a finished project still runs the finishing director and release editor. Exit code 0 indicates completion, 1 indicates a failed run and 2 indicates a completed build flagged for attention.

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
| brand_studio_inspect | Read checks, delivery status and filenames |
| brand_studio_file | Retrieve one asset using id and filename |
| brand_studio_assets | Get all source files for a small project |

Specialist roles are `market`, `form`, `story`, `culture`, `jury`, `packaging`, `web` and `cycle`. Use `assignment` then `deliver` for each. Fetch the latest revision between submissions. For a full creative competition, collect the three proposals after Naming and have the panel score them. Use the panel and boards to fill the standard Directions stage via `submit`. A specialist delivery alone does not advance the ten-stage workflow. The automatic app and CLI handle this mapping for you.

For example, ask the host to “Create a project from this brief. Complete all ten assignments, choose the strongest direction, inspect the kit and return the brand book.” The connected agent can complete each assignment itself. MCP never starts billed provider calls in the server. Automatic repairs are available via Build my brand or the build command.

The [skill](../brand-studio/SKILL.md) and its scripts folder work together for skill-aware hosts. The shell bridge uses the same local API. Refresh the app after an agent writes to a project.

## Visual review with Codex

The automatic director in the web app and CLI detects Chrome, Edge or Chromium at common installation paths. For other installations set `BRAND_STUDIO_BROWSER` to the absolute path of a trusted Chromium-based executable before starting the studio. Use `BRAND_STUDIO_BROWSER=off` to disable proof rendering. The signed-in Codex CLI and selected hosted model must support `--image` attachments.

During selection the panel receives a PNG sheet showing the three actual proposals and positive and reversed marks at 16, 24 and 48 pixels. The critic and finishing director see selected production artwork, including desktop and phone website previews when available. The release editor gets a fresh render after revisions. Compact builds skip the panel. Each sheet is generated locally in a temporary browser profile. The renderer loads embedded artwork and fonts and sends the resulting image to Codex with the assignment.

Inspect `delivery.log` in project.json. A true `visualProof` indicates an attached image. False indicates a text-only review, including when rendering fails, the browser is disabled or the role uses another adapter. Unrelated assignments omit the field. A provider error while accepting an image stops the run. Resume from the saved checkpoint with a compatible model or disable the renderer.
