# The studio

## From a brief to a release

Choose **New project** and describe who needs the product and why. Keep the working name if it is fixed. Save a draft for later, or choose a workflow, instructions and a call limit. The provider receives project content when you start. Reopen an active project to return to the live run. The server must stay running.

| Phase | Assignments | What changes |
| --- | ---: | --- |
| Strategy | 4 | Market analysis, research, positioning and naming |
| Competition | 5 | Three separate proposals, pitch artwork and weighted jury. The studio records the winning direction. |
| Identity and applications | 5 | Voice, identity, illustration, applications and launch |
| Production briefs | 3 | Packaging, website and campaign copy |
| Design system | 1 | Layout rules, type scale, spacing, motion, accessibility and component specifications |
| Compositions | 12 | Original vector and responsive work, including an editable phone prototype |
| Review | 4 | Critique, editorial corrections, layout corrections and release verdict |

A fresh full run uses 34 assignments. Independent layout work can run up to three calls at a time. Budgets count calls including retries. A fresh compact run uses 23 calls, with one creative director for three directions and fewer production formats. To start a new design round with the same strategy and name, use **Creative pitches → New pitch round**.

## Evidence and controls

Choose **Save as draft** if you want to collect notes before starting. **Research → Add source** accepts up to 40 named sources with notes and optional links. URLs are references. The app does not fetch them. The market analyst can use live public search when explicitly enabled for Codex. It is asked to use public category terms in queries. Review what goes to the provider before enabling it. A hypothesis still needs evidence.

The app saves completed assignments. Invalid stage results get one correction attempt. Layouts can receive two. The app defaults to 47 calls for a full run and 32 for compact. The maximum is 56. The final three passes commit together. To resume a paused run, reopen the project and choose **Build my brand**. Each run has its own budget. Stopping a run cannot reverse charges already incurred.

A complete project keeps the approved strategy and design. Running again fills missing production assignments and requests another finishing pass. For a new direction use **New pitch round** or **Develop version**. To redo the strategy, regenerate the earlier Workflow stage. Regenerating a stage with later work creates a new project. Manual edits keep later work in place, so check it for consistency.

## Studio controls

- Press **⌘ K** or **Ctrl K** to find projects and workspaces. Each workspace has its own browser address.
- In **Project**, edit the brief, change a workspace title, archive a project, duplicate it or open an older revision as a copy. Undo switches between the two most recent revisions. Archived projects stay on disk and can be restored.
- **Identity lab** previews changes before saving. Drag a node or focus it and use the arrow keys. Shift moves five units. The editor keeps 70 local undo steps. Save using **Apply to brand** before leaving the view.
- **Brand book → Apply to studio** uses the current brand in the browser interface. Reset in **Agents**. This preference is local to that browser.
- **Brand board** collects campaign artwork, real web previews, design decisions and review status.
- **Canvas** puts the sheets on a movable board. Pan, zoom and rearrange the collection. Positions are saved in this browser. Choose a sheet to edit its contents in Layouts.
- **Layouts** opens the system and every composition. In the system overview, click any colour to copy it. Edit type weights, scale, spacing, radii and breakpoints under **Tokens**. Open **Components** to edit each specification. Choose **Guidelines** to review or revise the design rules. Drag a layer or use its position and type fields. With the artwork focused, arrow keys move one unit, or ten with Shift. Edit a document element and its mobile overrides. Ask the connected agent to recompose just this file. Inspect the preview, undo, or save a revision. Use the assignment and source panels for another harness. Work from older releases can be reopened. Run the studio to fill missing layouts before exporting a full kit.
- **Website** previews the current authored page. Set the primary HTTPS link in the brief to connect it. Without a link, calls to action point to the document.
- **Campaigns** tracks each week's status and results. Save the progress before starting another campaign. A new campaign archives the previous plan and saved results and passes that context into the next assignment. Restoring an earlier campaign swaps it with the current one.
- **Agent handoff** generates instructions for an MCP host and exports the complete design context. For a file-based workflow, choose an assignment, download its brief, paste or import the agent response, validate and save the revision. The exchange itself makes no provider call.
- **Asset library** filters and previews individual files. Choose SVG or PNG on vector previews. **Export** includes the source brief. Share individual files when inputs are private. Import a saved project.json from the home page.

![Campaign workspace showing the studio’s four-week launch sequence](campaigns.png)

## Quality review

Each team works from the same strategy with a different visual assignment. On a fresh full run, the director requests a correction if two teams deliver close variants or use the product name for a concept title.

A complete full-studio kit has thirteen automatic checks.

- **Directions** compares motifs, distinctive accents, display families and mark silhouettes. Each pair needs an accent distance of at least 0.105 in OKLab. The studio samples even-odd fills on a 32 × 32 grid and flags a pair if its intersection covers more than 81% of the union. Compact runs skip this last test because they have no competing vector marks.
- **Identity** checks ink contrast, occupancy at 16 px, accent visibility, preservation of the chosen colours and display face, and signature length.
- **Applications** checks headline length and looks for common draft placeholders.

- **Layouts** checks coverage, content bindings, vector bounds, selected overlaps, text contrast against known backgrounds and repeated compositions.

The finishing pass rejects changes that introduce a new failure. A failed check or HOLD marks a kit for attention. These checks catch common regressions. They cannot establish originality, legibility in every context or buyer preference.

On supported machines the automatic Codex workflow also sends [rendered sheets](agents.md#visual-review-with-codex) to five reviewers. Open **Review → Run log & changes** to see which assignments received artwork. The sheets cover a selection of assets. Inspect individual files on the Brand board.

Standalone vectors, HTML and CSS embed the selected bundled Latin typefaces with their licences. Older projects can still use system fonts. Some vector editors ignore embedded web fonts. Install the corresponding family before editing type in those tools. Each composition is authored in a constrained SVG or HTML vocabulary. Inserts and sleeve copy wrap into extra panels when required. Confirm dimensions, bleed, colour and materials with a printer. Photography briefs describe shots and do not include photographs.

![Arrange the sample work on the studio canvas](board.png)
