# NICHOLS for TextPad

Nuclear Monte Carlo input-deck support for TextPad (Helios Software): syntax
definition files and clip libraries for MCNP, OpenMC (Python), Serpent 2, and
SCONE. A [BelvoirDynamics](https://reactormc.net/belvoirdynamics) product,
sibling of the Sublime Text and Notepad++ packages in this repo.

TextPad has no plugin API. Everything here is plain configuration: one `.syn`
file per code for highlighting, one `.tcl` clip library per code for snippets,
and Tool entries you add yourself to run a deck.

## What you get

| File | Code | Comments it knows | Keyword sections |
|---|---|---|---|
| `mcnp.syn` | MCNP | `c` in column 1, `$` to end of line | control cards, surfaces, S(a,b) names, data cards, particles, other |
| `openmc.syn` | OpenMC (Python) | `#` | Python keywords, `openmc` and submodules, OpenMC classes, OpenMC functions |
| `serpent.syn` | Serpent 2 | `%` to end of line, `/* */` blocks | cards, surfaces, `set` options, material options, detector flags |
| `scone.syn` | SCONE | `//` and `!` to end of line | dictionary keys, type values, enumerated values, other |
| `mcnp.tcl` `openmc.tcl` `serpent.tcl` `scone.tcl` | all four | | the same snippets as the Sublime package |

The keyword lists are generated from the same data as the Notepad++ UDLs and
auto-completion files (`scripts/generate-textpad.js`), so the three editors
color the same words.

## Quick install (recommended)

1. Close every TextPad window. TextPad saves its settings when it exits, so a
   window left open would write its old settings back over the install.
2. Unzip `nichols-textpad-vX.Y.Z.zip`, open PowerShell in that folder, and run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\install-textpad.ps1
   ```

   Windows asks for administrator rights once, to copy the files into
   TextPad's `Samples` folder under Program Files.
3. Start TextPad and open a deck.

The script:

- copies the `.syn` and `.tcl` files into TextPad's `Samples` folder;
- adds MCNP, Serpent, SCONE, and OpenMC document classes with highlighting
  turned on (it backs up TextPad's settings file first);
- for your Windows user only, makes `.i` `.inp` `.mcnp` `.sss` `.serp` `.scone`
  open in TextPad and adds File Explorer `New > MCNP / Serpent / SCONE input deck`.

Options: `-OpenMCPython` puts `*.py` in the OpenMC class (see the OpenMC note
below), `-NoFileAssociations` skips the File Explorer part, and `-Uninstall`
removes everything the script added.

If highlighting ever switches itself off, another TextPad window probably
closed after you changed the settings and saved its older copy. Close all
TextPad windows and run the script again.

The manual steps below do the same thing by hand.

## Manual install

### Syntax files

1. Copy the four `.syn` files into the `Samples` folder of your TextPad
   installation (for example `C:\Program Files\TextPad 9\Samples`). The New
   Document Class wizard lists the `.syn` files it finds there; if your
   version reads a different folder, put them wherever that list comes from.
2. `Configure > New Document Class...`
3. Name the class (`MCNP`, `Serpent`, `SCONE`, `OpenMC`).
4. Class members (file patterns), one class at a time:

   | Class | Patterns |
   |---|---|
   | MCNP | `*.i` `*.mcnp` `*.inp` |
   | Serpent | `*.sss` `*.serp` |
   | SCONE | `*.scone` |
   | OpenMC | see the note below |

5. Enable syntax highlighting and pick the matching `.syn` file.
6. Finish. Colors for each keyword section, comments, and strings are set
   per class in `Configure > Preferences > Document Classes > <class> > Colors`
   (Keywords 1 to Keywords 6 map to the sections listed above).

To change the syntax file later: `Configure > Preferences > Document Classes >
<class> > Syntax`.

A file pattern belongs to one class. MCNP claims `*.inp` here, as in the
Sublime and Notepad++ packages. If your SCONE inputs end in `.inp`, either
rename them `.scone` or give `*.inp` to the SCONE class instead.

OpenMC scripts are ordinary `.py` files. Adding `*.py` to the OpenMC class
takes it away from TextPad's own Python class and colors OpenMC names (such as
`Material`, `temperature`, `run`) in every Python file. Two ways around that:
keep OpenMC models under their own pattern (for example `*_openmc.py` or
`build_model.py`), or leave `*.py` alone and pick the OpenMC class for a file
from the document class menu when you open it.

### New files

TextPad picks a document class when it opens a file. A new document saved as
`deck.i` stays plain text until you close and reopen it (`File > Recent
Files`). To start with highlighting, create the empty file first and open it:
in File Explorer, right-click and choose `New > MCNP input deck` (or Serpent,
SCONE). That menu entry is a per-user Windows file association: register the
extensions under `HKCU\Software\Classes` with a `ShellNew` key holding an empty
`NullFile` value, and point the open command at `TextPad.exe "%1"`.

### Clip libraries

1. Copy the four `.tcl` files into the same `Samples` folder.
2. Open the Clip Library window (`View > Clip Library`) and pick
   `NICHOLS MCNP`, `NICHOLS OpenMC`, `NICHOLS Serpent`, or `NICHOLS SCONE`
   from its list.
3. Double-click a clip to insert it at the cursor.

Each clip is named `<sublime trigger> - <description>` (for example
`kcode - criticality source`). Sublime's tab stops are flattened to their
default text: TextPad clips have no fields to tab through, so edit the
inserted values by hand. The full-deck clips (`mcnp-pin-cell`,
`scone-tutorial-fuel-pin`, `omc_pin_script`, ...) insert the whole deck.

## Run a deck from TextPad (Tools)

`Configure > Preferences > Tools > Add > Program...`, choose the executable,
then select the new tool and fill in:

| Tool | Program | Parameters | Initial folder |
|---|---|---|---|
| MCNP | `mcnp6.exe` (or your build) | `i=$File` | `$FileDir` |
| Serpent | `sss2` | `-omp 4 $File` | `$FileDir` |
| SCONE | `scone.out` (your built binary) | `$File` | `$FileDir` |
| OpenMC | `python.exe` (the environment that has `openmc`) | `$File` | `$FileDir` |

Tick `Capture output` to see the run in TextPad's Tool Output window. Tools
appear under `Tools > External Tools` and get `Ctrl+1` ... `Ctrl+9` in the
order you add them. Save the file before running; the tool reads it from disk.

Notes on the commands:

- MCNP and Serpent are often run on Linux or a cluster. A TextPad tool runs a
  Windows program, so the tool is only useful if the code is installed on
  this machine (or you point it at a wrapper script that submits the job).
- Serpent threading goes on the command line (`-omp N`), not in the deck.
  Drop `-omp 4` for a serial run.
- SCONE also takes `--omp N` on the command line.
- `$File` is the full path of the current file and `$FileDir` its folder.
  These two macros are the ones published TextPad tool setups use; check
  `Help` in your TextPad version for the full list. MCNP limits the length of
  the `i=` file name, so if a long or spaced path fails, run from `$FileDir`
  with the bare file name (if your TextPad offers a macro for it) or move the
  deck to a short path.

## What TextPad cannot do (compared with Sublime)

- No regex highlighting. A `.syn` file is a list of words per section plus a
  few delimiter settings, so there are no patterns for ZAIDs (`92235.80c`),
  material and tally cards with numbers (`m1`, `f4`, `fm4`), or "word before
  `{`" in SCONE. The bare card names (`mt`, `fm`, `sdef`) color; `m1` and
  `f4` do not.
- No context. A keyword colors wherever it appears, not only in its card or
  block.
- Limited column comments. `SingleCommentCol` fixes a comment marker to one
  column. MCNP allows `c` anywhere in columns 1 to 5; this file only
  recognizes `c` in column 1. Indented `c` comment lines are not colored as
  comments. TextPad offers two single-line comment markers, so MCNP uses them
  for column-1 `c` and inline `$`; whether an upper-case `C` comment is
  recognized depends on TextPad applying `IgnoreCase` to comment markers,
  which we have not confirmed. A column-1 `c` may also catch cards that start
  with `c` at column 1 (`cut`, `ctme`); indent them one space if so.
- No completions beyond clips. There is no keyword completion or parameter
  hint list like Sublime's completions or Notepad++'s auto-completion XML.
- No snippet fields. Clips insert fixed text.
- One color set per document class, no palette switching.
- No build-system auto-selection; you pick the Tool yourself.
- Python triple-quoted strings span lines; `StringsSpanLines` is off in
  `openmc.syn`, so long docstrings color line by line at best.

## Sources for the `.syn` and `.tcl` format

TextPad's own documentation (Help, "Syntax Definition Files") was not
reachable for automated reading, so the format was checked against published
syntax and clip files that TextPad users ship, and against quoted help text:

- `.syn` layout (`C=1` line, `[Syntax]`, `[Keywords 1]` to `[Keywords 6]`) and
  every `[Syntax]` key used here: `cfengine/core` `contrib/textpad/cfengine.syn`,
  `LogtalkDotOrg/logtalk3` `coding/textpad/logtalk.syn`,
  `ThomasMertes/seed7` `doc/seed7.syn`, `smallbasic/SmallBASIC` `ide/smallbasic.syn`,
  `fantom-lang/fantom` `adm/tools/textpad/fan.syn`.
- `SingleCommentCol`: help text quoted as "If a single line comment must start
  in a specific column, assign the number here", and a COBOL file using
  `SingleCommentCol = 7`. None of the sample files above sets it, so the MCNP
  column-1 behavior is the least tested part of this package.
- `.tcl` layout (`!TCL=`, `!TITLE=`, `!SORT=`, `!TEXT=` clips closed by `!`):
  `LogtalkDotOrg/logtalk3` `coding/textpad/Logtalk.tcl` and an AutoHotkey
  clip library. The number after `!TCL=` is not documented in those sources;
  ours are arbitrary small integers. The `\^` caret marker seen in one sample
  is not used here.

These files have not been loaded in a running copy of TextPad by this
project. Reports of a key behaving differently are welcome as issues.

## License

MIT, see LICENSE at the repo root.
