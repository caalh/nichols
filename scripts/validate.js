#!/usr/bin/env node
// NICHOLS validation:
//  - every .sublime-syntax parses as YAML and declares name/scope/contexts
//  - every regex in the syntaxes compiles (JS approximation of Oniguruma)
//  - every .sublime-completions / .sublime-color-scheme / .sublime-build /
//    .sublime-settings parses as JSON (after stripping // comments)
//  - every Notepad++ XML (udl/, autoCompletion/) is well-formed
// Run from nichols/:  npm run validate
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const root = path.join(__dirname, '..');
let failures = 0;

function ok(msg) {
  console.log('  OK   ' + msg);
}
function fail(msg, err) {
  failures++;
  console.error('  FAIL ' + msg + (err ? ' — ' + err.message : ''));
}

function walk(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name), ext) : [path.join(dir, e.name)],
    )
    .filter((f) => f.endsWith(ext));
}

function collectRegexes(node, out) {
  if (Array.isArray(node)) {
    node.forEach((n) => collectRegexes(n, out));
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (['match', 'begin', 'end', 'while', 'first_line_match'].includes(k) && typeof v === 'string') {
        out.push(v);
      } else {
        collectRegexes(v, out);
      }
    }
  }
}

console.log('Sublime syntaxes:');
for (const f of walk(path.join(root, 'sublime'), '.sublime-syntax')) {
  const rel = path.relative(root, f);
  try {
    const doc = yaml.load(fs.readFileSync(f, 'utf8'));
    if (!doc.name || !doc.scope || !doc.contexts) {
      throw new Error('missing name/scope/contexts');
    }
    const regexes = [];
    collectRegexes(doc.contexts, regexes);
    for (const r of regexes) {
      // JS RegExp approximates Oniguruma closely enough to catch typos
      // (unbalanced parens/brackets). Oniguruma-only constructs would need
      // relaxing here if ever used.
      new RegExp(r);
    }
    ok(`${rel} (YAML + ${regexes.length} regexes)`);
  } catch (err) {
    fail(rel, err);
  }
}

console.log('Sublime JSON files:');
const jsonExts = ['.sublime-completions', '.sublime-color-scheme', '.sublime-build', '.sublime-settings'];
for (const ext of jsonExts) {
  for (const f of walk(path.join(root, 'sublime'), ext)) {
    const rel = path.relative(root, f);
    try {
      // Sublime allows // comments in these files; strip before parsing.
      const text = fs
        .readFileSync(f, 'utf8')
        .split('\n')
        .filter((l) => !/^\s*\/\//.test(l))
        .join('\n');
      JSON.parse(text);
      ok(rel);
    } catch (err) {
      fail(rel, err);
    }
  }
}

console.log('Notepad++ XML files:');
// Minimal well-formedness check: tag balance + entity syntax. Full XML DTD
// validation is not needed for UDL/autoCompletion imports.
function checkXml(text) {
  // strip comments, CDATA, prolog
  const stripped = text
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '')
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/<!DOCTYPE[^>]*>/g, '');
  // bare & not part of an entity is malformed
  const badAmp = stripped.match(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/);
  if (badAmp) throw new Error('unescaped & found');
  const stack = [];
  const tagRe = /<\/?([A-Za-z_][\w.-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/g;
  let m;
  while ((m = tagRe.exec(stripped))) {
    const [full, name, attrs] = m;
    if (full.startsWith('</')) {
      const top = stack.pop();
      if (top !== name) throw new Error(`mismatched </${name}> (expected </${top}>)`);
    } else if (!attrs.trimEnd().endsWith('/')) {
      stack.push(name);
    }
  }
  if (stack.length) throw new Error(`unclosed <${stack[stack.length - 1]}>`);
}
for (const f of [
  ...walk(path.join(root, 'notepadpp'), '.xml'),
  ...walk(path.join(root, 'sublime'), '.tmPreferences'),
]) {
  const rel = path.relative(root, f);
  try {
    checkXml(fs.readFileSync(f, 'utf8'));
    ok(rel);
  } catch (err) {
    fail(rel, err);
  }
}

console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
