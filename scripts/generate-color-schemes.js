#!/usr/bin/env node
// Generates the four NICHOLS .sublime-color-scheme files from OWEN's palette
// definitions (owen/src/highlight/palettes.ts). Run from nichols/:
//   node scripts/generate-color-schemes.js
const fs = require('fs');
const path = require('path');

const PALETTES = {
  Classic: {
    bg: '#1E1E1E', fg: '#D4D4D4', accent: '#569CD6',
    comment: { foreground: '#6A9955', font_style: 'italic' },
    keyword: { foreground: '#569CD6' },
    type: { foreground: '#4EC9B0' },
    entity: { foreground: '#DCDCAA' },
    func: { foreground: '#C586C0' },
    number: { foreground: '#B5CEA8' },
    string: { foreground: '#CE9178' },
    special: { foreground: '#D7BA7D' },
  },
  Solarized: {
    bg: '#002B36', fg: '#93A1A1', accent: '#268BD2',
    comment: { foreground: '#657B83', font_style: 'italic' },
    keyword: { foreground: '#859900' },
    type: { foreground: '#B58900' },
    entity: { foreground: '#268BD2' },
    func: { foreground: '#6C71C4' },
    number: { foreground: '#2AA198' },
    string: { foreground: '#CB4B16' },
    special: { foreground: '#D33682' },
  },
  'High Contrast': {
    bg: '#0D0D0D', fg: '#FFFFFF', accent: '#00B0FF',
    comment: { foreground: '#7CA668', font_style: 'italic' },
    keyword: { foreground: '#00B0FF' },
    type: { foreground: '#00E5C0' },
    entity: { foreground: '#FFD700' },
    func: { foreground: '#FF6EC7' },
    number: { foreground: '#B5FF6B' },
    string: { foreground: '#FF9E64' },
    special: { foreground: '#FFE65C' },
  },
  Pastel: {
    bg: '#24272E', fg: '#D8DEE9', accent: '#8AB4D8',
    comment: { foreground: '#A8B7AB', font_style: 'italic' },
    keyword: { foreground: '#8AB4D8' },
    type: { foreground: '#9DD6C4' },
    entity: { foreground: '#E6D6A8' },
    func: { foreground: '#D2A8D8' },
    number: { foreground: '#BFD9A8' },
    string: { foreground: '#E0B0A0' },
    special: { foreground: '#D8C49A' },
  },
};

// Role -> scopes emitted by the NICHOLS syntaxes (mirroring OWEN's grammars),
// plus generic fallbacks so Python / other files look sane under the scheme.
const ROLE_SCOPES = {
  comment: ['comment', 'punctuation.definition.comment'],
  keyword: [
    'keyword', 'keyword.control',
    'variable.language.openmc',
    'storage.modifier', 'keyword.operator.logical.python',
  ],
  type: [
    'storage.type', 'storage.type.surface.mcnp',
    'entity.name.type.serpent', 'entity.name.section.scone',
    'support.class.openmc', 'support.type.scone',
    'entity.name.class', 'entity.name.type',
  ],
  entity: [
    'entity.name.material.mcnp', 'entity.name.material.serpent',
    'support.type.openmc',
    'entity.name.function', 'entity.name.section',
  ],
  func: [
    'support.function.tally.mcnp', 'support.function.openmc',
    'support.function', 'variable.function',
  ],
  number: ['constant.numeric'],
  string: ['string', 'string.quoted'],
  special: [
    'constant.other.zaid.mcnp', 'constant.other.zaid.serpent',
    'constant.other.zaid.scone', 'constant.language', 'constant.other',
  ],
};

const outDir = path.join(__dirname, '..', 'sublime', 'NICHOLS');
for (const [name, p] of Object.entries(PALETTES)) {
  const scheme = {
    name: `NICHOLS ${name}`,
    author: 'BelvoirDynamics',
    globals: {
      background: p.bg,
      foreground: p.fg,
      caret: p.accent,
      line_highlight: p.fg + '10',
      selection: p.accent + '40',
      selection_border: p.accent,
      misspelling: '#FF5555',
      gutter_foreground: p.fg + '60',
    },
    rules: [],
  };
  for (const [role, scopes] of Object.entries(ROLE_SCOPES)) {
    const style = p[role];
    const rule = {
      name: `NICHOLS ${role}`,
      scope: scopes.join(', '),
      foreground: style.foreground,
    };
    if (style.font_style) rule.font_style = style.font_style;
    scheme.rules.push(rule);
  }
  const file = path.join(outDir, `NICHOLS ${name}.sublime-color-scheme`);
  fs.writeFileSync(file, JSON.stringify(scheme, null, 2) + '\n');
  console.log('wrote', file);
}
