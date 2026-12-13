#!/usr/bin/env node
// NICHOLS validation:
//  - every .sublime-syntax parses as YAML and declares name/scope/contexts
//  - every regex in the syntaxes compiles (JS approximation of Oniguruma)
//  - every .sublime-completions / .sublime-color-scheme / .sublime-build /
//    .sublime-settings parses as JSON (after stripping // comments)
//  - every Notepad++ XML (udl/, autoCompletion/) is well-formed
//  - every TextPad .syn has C=1, [Syntax] with known keys, ordered [Keywords N]
//    (max 6), no duplicate keywords, ASCII only; every .tcl clip library is
//    ASCII with !TCL/!TITLE headers and every !TEXT= clip closed by "!"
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

console.log('TextPad syntax files:');
// Keys seen in published TextPad .syn files (see textpad/README.md for sources).
const SYN_KEYS = new Set([
  'Namespace1', 'IgnoreCase', 'InitKeyWordChars', 'KeyWordChars', 'KeyWordLength',
  'BracketChars', 'OperatorChars', 'PreprocStart', 'SyntaxStart', 'SyntaxEnd',
  'HexPrefix', 'CommentStart', 'CommentEnd', 'CommentStartAlt', 'CommentEndAlt',
  'SingleComment', 'SingleCommentCol', 'SingleCommentAlt', 'SingleCommentColAlt',
  'SingleCommentEsc', 'StringsSpanLines', 'StringStart', 'StringEnd', 'StringAlt',
  'StringEsc', 'CharStart', 'CharEnd', 'CharEsc',
]);
function checkAscii(text) {
  const i = text.search(/[^\x00-\x7F]/);
  if (i >= 0) {
    const line = text.slice(0, i).split('\n').length;
    throw new Error(`non-ASCII character on line ${line}`);
  }
}
function checkSyn(text) {
  checkAscii(text);
  const lines = text.split(/\r?\n/);
  if (!lines.some((l) => l.trim() === 'C=1')) throw new Error('missing "C=1" line');
  let section = null;
  const syntax = {};
  const keywordSections = [];
  const seen = new Map();
  for (const raw of lines) {
    const l = raw.trim();
    if (!l || l.startsWith(';')) continue;
    const sec = l.match(/^\[(.+)\]$/);
    if (sec) {
      section = sec[1];
      if (section !== 'Syntax') {
        const k = section.match(/^Keywords (\d)$/);
        if (!k) throw new Error(`unknown section [${section}]`);
        keywordSections.push(Number(k[1]));
      }
      continue;
    }
    if (section === 'Syntax') {
      const kv = raw.match(/^\s*(\w+)\s*=\s?(.*)$/);
      if (!kv) throw new Error(`bad [Syntax] line: ${raw}`);
      if (!SYN_KEYS.has(kv[1])) throw new Error(`unknown [Syntax] key ${kv[1]}`);
      if (kv[1] in syntax) throw new Error(`duplicate [Syntax] key ${kv[1]}`);
      syntax[kv[1]] = kv[2].trim();
    } else if (section && section.startsWith('Keywords')) {
      if (/\s/.test(l)) throw new Error(`keyword with whitespace: "${l}"`);
      const ic = /^yes$/i.test(syntax.IgnoreCase || '');
      const key = ic ? l.toLowerCase() : l;
      if (seen.has(key)) throw new Error(`duplicate keyword "${l}" ([${seen.get(key)}] and [${section}])`);
      seen.set(key, section);
    } else if (l !== 'C=1') {
      throw new Error(`line outside any section: ${raw}`);
    }
  }
  if (!('Namespace1' in syntax)) throw new Error('missing [Syntax] section or Namespace1');
  if (!keywordSections.length) throw new Error('no [Keywords N] sections');
  keywordSections.forEach((n, i) => {
    if (n !== i + 1) throw new Error(`keyword sections out of order (expected [Keywords ${i + 1}], got ${n})`);
  });
  if (keywordSections.length > 6) throw new Error('more than 6 keyword sections');
  return `${keywordSections.length} keyword sections, ${seen.size} keywords`;
}
function checkTcl(text) {
  checkAscii(text);
  const lines = text.split(/\r?\n/);
  if (!/^!TCL=\d+/.test(lines[0])) throw new Error('first line must be !TCL=<n>, ...');
  if (!lines.some((l) => l.startsWith('!TITLE='))) throw new Error('missing !TITLE=');
  let open = null;
  let clips = 0;
  for (const l of lines) {
    if (l.startsWith('!TEXT=')) {
      if (open) throw new Error(`clip "${open}" not closed with "!"`);
      open = l.slice(6);
      if (!open) throw new Error('empty clip name');
      clips++;
    } else if (l === '!') {
      if (!open) throw new Error('stray "!" line');
      open = null;
    }
  }
  if (open) throw new Error(`clip "${open}" not closed with "!"`);
  if (!clips) throw new Error('no clips');
  return `${clips} clips`;
}
const synFiles = walk(path.join(root, 'textpad'), '.syn');
if (!synFiles.length) fail('textpad/*.syn — none found');
for (const f of synFiles) {
  const rel = path.relative(root, f);
  try {
    ok(`${rel} (${checkSyn(fs.readFileSync(f, 'utf8'))})`);
  } catch (err) {
    fail(rel, err);
  }
}
console.log('TextPad clip libraries:');
for (const f of walk(path.join(root, 'textpad'), '.tcl')) {
  const rel = path.relative(root, f);
  try {
    ok(`${rel} (${checkTcl(fs.readFileSync(f, 'utf8'))})`);
  } catch (err) {
    fail(rel, err);
  }
}

console.log(failures ? `\n${failures} failure(s)` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
