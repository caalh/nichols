# NICHOLS — Maintainer / AI Agent Notes

## What this is

Sublime Text + Notepad++ + TextPad support for MCNP, OpenMC, Serpent, SCONE. Static
config files only — no compiled code, no runtime. Content is **ported from
OWEN** (`../owen/syntaxes/`, `../owen/snippets/`, `../owen/src/highlight/palettes.ts`);
when OWEN's grammars or snippets change materially, re-port here.

## Invariants

- **Scope names must mirror OWEN's grammars** (`keyword.control.mcnp`,
  `entity.name.material.serpent`, `constant.other.zaid.*`, `support.class.openmc`, …).
  The four `.sublime-color-scheme` files key off those scopes.
- Generated files — never hand-edit:
  - `sublime/NICHOLS/NICHOLS *.sublime-color-scheme` ← `scripts/generate-color-schemes.js`
  - `notepadpp/autoCompletion/*.xml` ← `scripts/generate-npp-autocompletion.js`
  - `textpad/*.syn`, `textpad/*.tcl` ← `scripts/generate-textpad.js` (keywords from
    the UDLs + `scripts/keyword-data.js`; clips from the `.sublime-completions` snippets)
  - Keyword lists shared by both generators live in `scripts/keyword-data.js`.
  - Palette hexes in `generate-color-schemes.js` are copied from OWEN's
    `palettes.ts` (Classic/Solarized/HighContrast/Pastel).
- `samples/sample_assembly_*.{i,py,sss}` are copies from `owen/prebuilt-models/`
  (do not edit owen/; re-copy if upstream changes). `sample_pin_scone.scone`
  is derived from OWEN's `scone-tutorial-fuel-pin` snippet.
- Nuclear-physics rule that applies to snippet content: S(α,β) thermal scattering
  (`mt`, `lwtr`, `moder`, `add_s_alpha_beta`) only on hydrogen-bearing
  materials, never on fuel.

## Workflow

```bash
npm install && npm run generate && npm run validate && npm run package
```

`npm run package` writes `dist/nichols-sublime-vX.Y.Z.zip`,
`dist/nichols-notepadpp-vX.Y.Z.zip`, and `dist/nichols-textpad-vX.Y.Z.zip`
(version from `package.json`). `dist/` is
gitignored in the monorepo; assets are uploaded to GitHub releases at
`caalh/nichols`.

## Release checklist

1. Bump `version` in `package.json`.
2. `npm run generate && npm run validate && npm run package`.
3. Mirror this folder to the public repo `caalh/nichols`
   (`scripts/mirror-to-public.md` documents the copy — no git history is shared).
4. `gh release create vX.Y.Z dist/*.zip --repo caalh/nichols`.
5. Update reactormc.net BelvoirDynamics page version strings, monorepo
   `AI_CHANGELOG.md`, `.cursor/rules/belvoirdynamics.mdc` product table.

## Platform limitations (documented, not bugs)

- Sublime: no injection grammars → OpenMC highlighting is an opt-in syntax
  that `extends` Python; no column-position rules in `sublime-syntax` (fine —
  MCNP comment regex handles cols 1–5 via `^\s{0,4}`).
- Notepad++ UDL: keyword-list based only — no regex tokens, no per-context
  coloring, no column rules. Line-start `cut`/`ctme` mis-color as comments
  (prefix `c` comment opener); ZAIDs colored via number-suffix trick.
  UDL has one style set — no palette switching (users can duplicate the UDL
  XML and recolor).
- TextPad `.syn`: word lists only — no regex (no ZAID/`m1`/`f4` coloring), no
  context, one fixed comment column (`SingleCommentCol`), so MCNP `c` comments
  are recognized in column 1 only. Clips have no tab-stop fields. Format
  sources and open questions are in `textpad/README.md`.
