# Mirroring nichols/ to the public repo caalh/nichols

The public distribution repo is a plain copy of this folder (no shared git
history with the monorepo, same as `caalh/owen`). To publish an update:

```pwsh
# from the monorepo root
$pub = Join-Path $env:USERPROFILE "GitHub\nichols"          # local clone of caalh/nichols (renamed from nichols-public 2026-12-13)
git -C $pub pull
robocopy nichols $pub /MIR /XD node_modules dist .git /XF .gitignore
git -C $pub add -A
git -C $pub commit -m "Sync from BelvoirDynamics monorepo (vX.Y.Z)"
git -C $pub push
gh release create vX.Y.Z nichols\dist\*.zip --repo caalh/nichols --title "NICHOLS vX.Y.Z" --notes "..."
```

Note: robocopy exit codes 0–7 are success; 8+ is failure.
