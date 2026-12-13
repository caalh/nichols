# NICHOLS for Sublime Text

Nuclear Monte Carlo input-deck support — **MCNP, OpenMC, Serpent 2, SCONE** — for
Sublime Text 4. A [BelvoirDynamics](https://reactormc.net/belvoirdynamics) product,
sibling of the [OWEN](https://reactormc.net/owen) VS Code extension.

## What you get

| Feature | MCNP | OpenMC (Python) | Serpent | SCONE |
|---|---|---|---|---|
| Syntax highlighting | `.i` `.mcnp` `.inp` | opt-in `Python (OpenMC)` syntax | `.serp` `.sss` | `.scone` |
| Completions & snippets | 16 snippets + cards | 7 snippets + 36 API completions | 8 snippets + keywords | 6 snippets + keywords |
| Toggle-comment (`Ctrl+/`) | `c ` | Python `#` (built-in) | `%`, `/* */` | `//` |
| Build system (`Ctrl+B`) | `mcnp6` | `python` | `sss2` | `scone.out` |
| Color schemes | 4 (Classic, Solarized, High Contrast, Pastel — ported from OWEN's palettes) | same | same | same |
| 80-column ruler | automatic | — | — | — |

## Install (manual — 30 seconds)

1. Unzip `nichols-sublime-vX.Y.Z.zip`.
2. In Sublime Text: `Preferences > Browse Packages...` — a folder opens.
3. Copy the whole `NICHOLS/` folder from the zip into that `Packages/` folder
   (so you end up with `Packages/NICHOLS/MCNP.sublime-syntax`, not
   `Packages/NICHOLS/NICHOLS/...`).
4. No restart needed. Open a `.i` / `.inp` / `.sss` / `.serp` / `.scone` file;
   highlighting is live. If a file opens as plain text, pick the syntax once from
   the status-bar language menu, or `View > Syntax > Open all with current
   extension as... > MCNP`.

To update, delete `Packages/NICHOLS/` and copy the new one in. To uninstall,
delete it.

To use a NICHOLS color scheme: `Preferences > Select Color Scheme... > NICHOLS Classic`
(or Solarized / High Contrast / Pastel).

For OpenMC scripts: open a `.py` file, then `View > Syntax > Python (OpenMC)`
(or `Open all with current extension as...` to make it the default for `.py`).
OpenMC completions work under plain Python syntax too.

## Build systems

`Tools > Build System > Automatic`, then `Ctrl+B` runs the deck with the code's
conventional executable name (`mcnp6`, `sss2`, `scone.out`, `python`). If your
binary lives elsewhere, copy the relevant `.sublime-build` file into `Packages/User/`
and edit the `shell_cmd`.

## Package Control

NICHOLS is not (yet) on Package Control. Submitting it requires a PR adding the
GitHub repo to [packagecontrol/channel](https://github.com/packagecontrol/channel)
(see their [docs](https://packagecontrol.io/docs/submitting_a_package)). Until then,
manual install as above — updates are a re-copy.

## Expected token colors (sample decks)

Open `samples/sample_assembly_mcnp.i` with the **NICHOLS Classic** scheme:

- `c ---- Cell Cards ----`, `$ UO2 fuel` → green italic (comment)
- `kcode`, `imp`, `fill`, `lat`, `mode` → blue (keyword)
- `cz`, `px`, `rpp` → teal (surface type)
- `m1`, `mt4` at line start → yellow (material entity)
- `f4`, `e4`, `fm4` at line start → purple (tally function)
- `92235.70c`, `lwtr.10t` → gold (ZAID / library special)
- bare numbers → soft green

Serpent: `%`-comments green, `set`/`mat`/`surf` blue, `cylz`/`sqc` teal, material
names after `mat` yellow, ZAIDs gold. SCONE: `//`-comments green, dictionary
keywords blue, block names before `{` and known `type` values teal, ZAIDs gold.

## License

MIT — see LICENSE at the repo root.
