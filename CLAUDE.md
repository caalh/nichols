@AGENTS.md

# Project rules

The rules live in `.cursor/rules/*.mdc` and are shared with Cursor and other collaborators. Edit them there, not in `.claude/rules/`.

Claude Code does not expand `@` imports of `.mdc` files, so the always-on rules (`alwaysApply: true`) are copied to `.claude/rules/<name>.md` by `npm run sync:claude-rules`. Run it after editing any always-on `.mdc`; `npm run verify:claude-rules` fails if a copy is stale, missing, or orphaned, or if this file imports a `.mdc`. The file-scoped rules have hand-written pointers in `.claude/rules/` with matching `paths:` globs.
