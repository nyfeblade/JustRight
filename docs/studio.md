# Working in JustRight

## From a brief to a release

The full studio runs 19 assignments in sequence. Each assignment can use the same hosted connection, or you can route individual stages and specialists through **Agents**. An assignment is a role with its own prompt and output contract. A studio run can finish without human intervention.

| Order | Who does the work | What changes |
| --- | --- | --- |
| 1 | Market analyst | Compares alternatives and buyer segments, flags claim gaps and proposes interviews |
| 2–4 | Research lead, strategist, naming director | Defines the buying occasion, position, proof and name |
| 5–7 | Product design, editorial and challenger teams | Each receives the same strategy and market evidence, without seeing the other proposals. Each returns a mark, visual board, rationale, copy, risk and trial. |
| 8 | Selection panel | Compares the proposals using evidence 30%, originality 30%, legibility 20% and usefulness 20%. The highest weighted score wins. Ties go to the first highest score. |
| 9–13 | Voice, identity, art direction, applications and launch leads | Develop the chosen proposal into writing rules, vector geometry, typography, imagery, customer copy and launch plan |
| 14–16 | Packaging, digital product and campaign designers | Apply the identity to a box, web page and four weeks of creative |
| 17 | Independent critic | Reviews the brief, execution, source data, production checks and sampled symbol |
| 18 | Finishing director | Suggests up to 12 field changes across strategy, design, applications, packaging, web and campaign copy. The name, selection and tracked campaigns are protected. |
| 19 | Release editor | Reviews the revised work and returns PASS or HOLD |

The compact workflow runs the ten Workflow stages plus the finishing and release passes. It uses one creative director for the three directions and skips specialist work. **Creative pitches → New pitch round** keeps the strategy and name in a separate project while restarting creative development.

## Evidence and controls

Choose **Create project** if you want to collect notes before starting. **Research → Add source** accepts up to 40 named sources with notes and optional links. URLs are references. The app does not fetch them. The market analyst can use live public search when explicitly enabled for Codex. It is asked to use public category terms in queries. Review what goes to the provider before enabling it. A hypothesis still needs evidence.

The app saves completed assignments. Invalid results can receive one correction request each within the call limit. The browser defaults to 25 calls for a fresh full run and 16 for compact. The hard maximum is 28. The two final passes commit together. To resume a paused run, reopen the project and choose **Build my brand**. Each run has its own budget. Stopping a run cannot reverse charges already incurred.

A complete project keeps the approved strategy and design. Running again fills missing production assignments and requests another finishing pass. For a new direction use **New pitch round** or **Develop version**. To redo the strategy, regenerate the earlier Workflow stage. Regenerating a stage with later work creates a new project. Manual edits keep later work in place, so check it for consistency.

## Studio controls

- Press **⌘ K** or **Ctrl K** to find projects and workspaces. Each workspace has its own browser address.
- In **Project**, edit the brief, change a workspace title, archive a project, duplicate it or open an older revision as a copy. Undo switches between the two most recent revisions. Archived projects stay on disk and can be restored.
- **Identity lab** previews changes before saving. Drag a node or focus it and use the arrow keys. Shift moves five units. The editor keeps 70 local undo steps. Save using **Apply to brand** before leaving the view.
- **Brand book → Apply to studio** uses the current brand in the browser interface. Reset in **Agents**. This preference is local to that browser.
- **Website** switches between editorial, split and poster layouts. Set the primary HTTPS link in the brief. Without a destination, the website points to its About section.
- **Campaigns** tracks each week's status and results. Save the progress before starting another campaign. A new campaign archives the previous plan and saved results and passes that context into the next assignment. Restoring an earlier campaign swaps it with the current one.
- **Asset library** filters and previews individual files. Choose SVG or PNG on vector previews. **Export** includes the source brief. Share individual files when inputs are private. Import a saved project.json from the home page.

![Campaign workspace showing the studio’s four-week launch sequence](campaigns.png)

## Quality review

Each team works from the same strategy with a different visual assignment. One explores geometric construction, one explores an editorial metaphor and one tries a bold silhouette on dark paper. On a fresh full run, the director requests a correction if two teams deliver close variants or use the product name for a concept title.

A complete full-studio kit has eleven automatic checks.

- **Directions** compares motifs, distinctive accents, display families and mark silhouettes. Each pair needs an accent distance of at least 0.105 in OKLab. The studio samples even-odd fills on a 32 × 32 grid and flags a pair if its intersection covers more than 81% of the union. Compact runs skip this last test because they have no competing vector marks.
- **Identity** checks ink contrast, occupancy at 16 px, accent visibility, preservation of the chosen colours and display face, and signature length.
- **Applications** checks headline length and looks for common draft placeholders.

The finishing pass rejects changes that introduce a new failure. A failed check or HOLD marks a kit for attention. These checks catch common regressions. They cannot establish originality, legibility in every context or buyer preference.

On supported machines the automatic Codex workflow also sends [rendered sheets](agents.md#visual-review-with-codex) to four reviewers. Open **Review → Run log & changes** to see which assignments received artwork. The sheets cover a selection of assets. Inspect individual files in Production.

Standalone vectors, HTML and CSS embed the selected bundled Latin typefaces with their licences. Older projects can still use system fonts. Some vector editors ignore embedded web fonts. Install the corresponding family before editing type in those tools. Artwork uses a constrained SVG vocabulary and campaign, website and print layouts use templates. Inserts and sleeve copy wrap into extra panels when required. Confirm dimensions, bleed, colour and materials with a printer. Photography briefs describe shots and do not include photographs.
