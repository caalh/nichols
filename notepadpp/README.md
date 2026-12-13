# NICHOLS for Notepad++

Nuclear Monte Carlo input-deck support — **MCNP, Serpent 2, SCONE** UDLs plus an
**OpenMC** Python auto-completion add-on — for Notepad++ 8.x. A
[BelvoirDynamics](https://reactormc.net/belvoirdynamics) product, sibling of the
[OWEN](https://reactormc.net/owen) VS Code extension.

## What you get

| Feature | MCNP | OpenMC (Python) | Serpent | SCONE |
|---|---|---|---|---|
| Highlighting | UDL (`.i` `.mcnp` `.inp`) | built-in Python lexer | UDL (`.serp` `.sss`) | UDL (`.scone`) |
| Auto-completion | `MCNP.xml` | `python_openmc_addon.xml` (merge) | `Serpent.xml` | `SCONE.xml` |
| Comments | `c` line, `$` inline | `#` (built-in) | `%` line, `/* */` block | `//` line |
| Code folding | — (UDL limit) | built-in | comment folding | `{ }` folding |
| Extras | 80-col PythonScript check | API parameter hints | — | — |

## Install — highlighting (UDL)

Unzip `nichols-notepadpp-vX.Y.Z.zip` first.

1. `Language > User Defined Language > Define your language...`
2. Click **Import...** and pick `udl/MCNP_udl.xml` (repeat for `Serpent_udl.xml`,
   `SCONE_udl.xml`).
3. Restart Notepad++. Files with the registered extensions pick up the language
   automatically; anything else can be set via the `Language` menu (bottom section).

To update, open `Define your language...`, pick the language in the dropdown,
click **Remove**, and import the new XML. Removing first avoids a duplicate
language with the same name.

OpenMC scripts are plain Python — Notepad++ highlights them out of the box.

## Install — auto-completion

1. Copy `autoCompletion/MCNP.xml`, `Serpent.xml`, `SCONE.xml` into the
   `autoCompletion\` folder inside your Notepad++ **install** directory
   (typically `C:\Program Files\Notepad++\autoCompletion\`). That folder is
   under Program Files, so Windows asks for administrator rights when you paste.
   The file name must match the UDL name, which these do.
2. Enable `Settings > Preferences > Auto-Completion > Enable auto-completion on each input`.
3. For OpenMC: Notepad++ loads exactly one `python.xml`. Either
   - back up the stock `python.xml` and append the `<KeyWord ...>` entries from
     `python_openmc_addon.xml` into it (inside `<AutoComplete>`), or
   - if you don't use generic Python completion, replace `python.xml` with a
     renamed copy of `python_openmc_addon.xml`.
   Function entries include parameter hints (shown when you type `(` ).

## Optional — MCNP 80-column check (PythonScript)

MCNP silently truncates lines past column 80. If you install the **PythonScript**
plugin (`Plugins > Plugins Admin`), copy
`pythonscript/mcnp_line_length_check.py` to
`%AppData%\Notepad++\plugins\config\PythonScript\scripts\` and run it from
`Plugins > Python Script > Scripts` — it lists all over-length lines and jumps
to the first one.

## Expected token colors (sample decks)

Open `samples/sample_assembly_mcnp.i` after importing the MCNP UDL:

- `c` full-line comments and `$ ...` inline comments → green italic
- `kcode`, `imp`, `fill`, `lat`, `mode`, `sdef` → blue bold (keywords)
- `cz`, `px`, `rpp`, `so` → teal (surface types)
- `m` / `mt` / `f` / `e` card prefixes → violet (prefix-matched, so `m1`, `mt4`, `f4` color)
- numbers and ZAIDs (`92235.70c`) → olive

Serpent: `%` and `/* */` comments green, `set`/`mat`/`surf`/`cell` blue bold,
surface types teal, `set`-option words amber, quoted strings orange.
SCONE: `//` comments green, dictionary keys blue bold, type values teal,
`{ }` fold in the margin.

## Known UDL limitations (Notepad++, not fixable in a UDL)

- **MCNP:** a line-start `c` opens a comment by prefix, so the rare `cut`/`ctme`
  cards at column 1 mis-color as comments (indent them one space if it bothers you).
  Column-position rules (e.g. "columns 1–5") and regex tokens (ZAID patterns) are
  not expressible; ZAIDs are colored via number suffixes instead.
- **No per-context keywords:** a keyword colors everywhere it appears, not only
  in its card block.
- **Folding** is delimiter-based only; MCNP's blank-line-delimited blocks can't fold.

## License

MIT — see LICENSE at the repo root.
