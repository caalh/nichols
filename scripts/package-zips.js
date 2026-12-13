#!/usr/bin/env node
// Builds the three distributable zips into dist/ using PowerShell Compress-Archive
// (no extra npm deps). Run from nichols/:  npm run package
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const version = require(path.join(root, 'package.json')).version;
const dist = path.join(root, 'dist');
const stage = path.join(dist, '_stage');
fs.rmSync(dist, { recursive: true, force: true });

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

function zip(stageDir, zipName) {
  const zipPath = path.join(dist, zipName);
  execFileSync('powershell', [
    '-NoProfile', '-Command',
    `Compress-Archive -Path "${stageDir}\\*" -DestinationPath "${zipPath}" -Force`,
  ]);
  console.log('wrote', zipPath, `(${fs.statSync(zipPath).size} bytes)`);
}

// --- Sublime zip: NICHOLS/ package folder + README + samples + LICENSE ---
const subStage = path.join(stage, 'sublime');
copyDir(path.join(root, 'sublime', 'NICHOLS'), path.join(subStage, 'NICHOLS'));
fs.copyFileSync(path.join(root, 'sublime', 'README.md'), path.join(subStage, 'README.md'));
copyDir(path.join(root, 'samples'), path.join(subStage, 'samples'));
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(subStage, 'LICENSE'));
zip(subStage, `nichols-sublime-v${version}.zip`);

// --- Notepad++ zip: udl/ + autoCompletion/ + pythonscript/ + README + samples ---
const nppStage = path.join(stage, 'notepadpp');
copyDir(path.join(root, 'notepadpp', 'udl'), path.join(nppStage, 'udl'));
copyDir(path.join(root, 'notepadpp', 'autoCompletion'), path.join(nppStage, 'autoCompletion'));
copyDir(path.join(root, 'notepadpp', 'pythonscript'), path.join(nppStage, 'pythonscript'));
fs.copyFileSync(path.join(root, 'notepadpp', 'README.md'), path.join(nppStage, 'README.md'));
copyDir(path.join(root, 'samples'), path.join(nppStage, 'samples'));
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(nppStage, 'LICENSE'));
zip(nppStage, `nichols-notepadpp-v${version}.zip`);

// --- TextPad zip: .syn + .tcl files + README + samples ---
const tpStage = path.join(stage, 'textpad');
fs.mkdirSync(tpStage, { recursive: true });
for (const f of fs.readdirSync(path.join(root, 'textpad'))) {
  if (/\.(syn|tcl)$/.test(f)) fs.copyFileSync(path.join(root, 'textpad', f), path.join(tpStage, f));
}
fs.copyFileSync(path.join(root, 'textpad', 'README.md'), path.join(tpStage, 'README.md'));
fs.copyFileSync(path.join(root, 'textpad', 'install-textpad.ps1'), path.join(tpStage, 'install-textpad.ps1'));
copyDir(path.join(root, 'samples'), path.join(tpStage, 'samples'));
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(tpStage, 'LICENSE'));
zip(tpStage, `nichols-textpad-v${version}.zip`);

fs.rmSync(stage, { recursive: true, force: true });
