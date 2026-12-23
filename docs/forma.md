# From JustRight to Forma Studio

JustRight owns the strategy, voice, identity and campaign. [Forma Studio](https://github.com/nyfeblade/forma-studio) owns detailed interface composition, layers, components and prototype interaction. Both apps run independently.

Open **Forma handoff → Download handoff** after composing the prototype group. Extract the archive into a fresh folder. It contains only the following design files. Review their visible customer copy before sharing.

| File | Contents |
| --- | --- |
| brand.forma.json | A native editable board with two linked mobile frames |
| brand.forma-library.json | A light and dark theme with a logo, button and tile components |
| brand.tokens.json | Typed colour, typography, spacing and radius tokens |
| brand.play.json | A test that opens the second screen, returns and checks each destination |

## Try the board

Use an isolated copy of the board. Forma saves edits to the project file. Choose a free port and keep the workspace separate from any running instance. The following shell example assumes a working Forma Studio checkout and a newly extracted handoff outside that checkout.

```sh
cd /path/to/forma-studio
export HANDOFF=/absolute/path/to/extracted-handoff
export FORMA_DATA_DIR="$HANDOFF/workspace"
export FORMA_PROJECT="$HANDOFF/brand.forma.json"
export FORMA_PORT=4569
node studio.cjs serve
```

Open [the board](http://127.0.0.1:4569). Import the component library from the Library panel if desired. For the prototype check, run the following from the same checkout in another terminal with the same environment variables.

```sh
node studio.cjs play "$HANDOFF/brand.play.json" "$HANDOFF/preview.png"
```

The included JustRight example was checked against Forma Studio 1.11.0. The board and library passed native validation and the prototype passed all four steps. The handoff is an export. Edits in Forma and later changes in JustRight are independent. Export into a new folder for the next iteration.
