/* node tests/code-check.js            checks index.html against tests/code-budget.json
   node tests/code-check.js --lower    writes the new numbers after a clean-up; it never raises one
   Needs once:  npm i -g typescript eslint
   Strict sections must have no type error and no lint finding at all. The rest of the file has a budget that may only shrink. */
const fs = require('fs'), os = require('os'), path = require('path'), { execSync, spawnSync } = require('child_process');
const root = path.join(__dirname, '..'), globals = execSync('npm root -g').toString().trim();
const STRICT = [['buttons', 'Version 1 compatibility']];   /* from this section heading up to that one */
/* no type error from the line holding the first text up to the line holding the second; still too long for the strict list */
const TYPED = [['const KIT={size', 'the live field\'s animated players'], ['a tackle he does not make: he goes for the runner', 'the ball is dead or somebody else\'s: everybody eases up'], ['@typedef {{len?:number,near?:number,body', ' const FY=FV_TILT,UZ=.84;'], ['a flag: thrown at the man who did it', ' const can=p=>'], ['one picture of the field', 'function fvNetDraw'],
  ['the four strips round the field', 'function fvMountEdge('], ['const ROUTES=', " const ELI=['X'"], ['One man. bodyParts() lists', 'the arm that has the ball, drawn over it'], ['he waits for the snap: the way he lines up', 'a hand fight: which grip he has'], ['Each kind of catch', 'a hand up at the ball. Any'],
  ['--- eyes. Whoever plays the ball', ' function braced('], ['what the weather does to the turf', 'each falling flake or drop keeps'], ['===== the field: its grass', 'the people, painted on; once more'], ['the card over the scoreboard between plays', 'beat two: the play is acted out'], ['const BOARD_STEPS=', 'function pogTrim('], ['function paintLiveTabs(', 'function renderLive(isNew)']];
const MAX = { complexity: 15, depth: 3 };

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const open = [...html.matchAll(/<script(?![^>]*src=)[^>]*>/g)].map(m => m.index + m[0].length);
const [start, end] = open.map(s => [s, html.indexOf('</script>', s)]).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
/* same line numbers as index.html, without the pictures and sounds */
const code = '\n'.repeat(html.slice(0, start).split('\n').length - 1) + html.slice(start, end).replace(/(data:[a-z]+\/[a-z0-9.+-]+;base64,)[A-Za-z0-9+/=]{200,}/g, '$1');
const lines = code.split('\n'), heading = name => lines.findIndex(l => /^\/\* =+ /.test(l) && l.includes(' ' + name)) + 1;
const sections = STRICT.map(([from, to]) => ({ name: from, a: heading(from), b: heading(to) }));
for (const s of sections) if (!s.a || !s.b) throw new Error('No section heading for ' + s.name);
const typed = TYPED.map(t => t.map(text => lines.findIndex(l => l.includes(text)) + 1));
if (typed.flat().includes(0)) throw new Error('A typed part is missing: ' + TYPED[typed.findIndex(t => t.includes(0))]);
const strictAt = line => sections.find(s => line >= s.a && line < s.b);

function typeErrors() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'types-'));
  fs.writeFileSync(path.join(dir, 'game.js'), code);
  fs.copyFileSync(path.join(root, 'types/game.d.ts'), path.join(dir, 'game.d.ts'));
  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify({ files: ['game.d.ts', 'game.js'], compilerOptions: { allowJs: true, checkJs: true, noEmit: true, strict: true, noFallthroughCasesInSwitch: true, target: 'esnext', lib: ['esnext', 'dom', 'dom.iterable'], types: [], moduleDetection: 'legacy', module: 'preserve', skipLibCheck: true } }));
  const run = spawnSync(process.execPath, ['--max-old-space-size=7000', path.join(globals, 'typescript/bin/tsc'), '-p', dir], { encoding: 'utf8', maxBuffer: 1e9 });
  const found = [...run.stdout.matchAll(/^.*game\.js\((\d+),\d+\): error (TS\d+: .*)$/gm)].map(m => ({ line: +m[1], text: m[2] }));
  if (!found.length && run.status) throw new Error(run.stdout.slice(0, 500) + run.stderr);
  return found;
}

function lintFindings() {
  const { Linter } = require(path.join(globals, 'eslint')), linter = new Linter();
  const rules = { complexity: ['error', MAX.complexity], 'max-depth': ['error', MAX.depth], eqeqeq: ['error', 'always', { null: 'ignore' }], 'no-empty': 'error', 'no-fallthrough': 'error', 'default-case-last': 'error', 'no-dupe-else-if': 'error', 'no-unneeded-ternary': 'error', 'no-useless-return': 'error', 'no-self-compare': 'error', 'no-constant-condition': 'error' };
  const found = linter.verify(code, { languageOptions: { sourceType: 'script', ecmaVersion: 'latest' }, linterOptions: { reportUnusedDisableDirectives: 'off' }, rules }, { allowInlineConfig: false });
  const source = linter.getSourceCode(), notes = source.getAllComments().reduce((n, c) => n + Buffer.byteLength(c.value) + 4, 0);
  return { found, branches: branches(source.ast), codeKB: Math.round((Buffer.byteLength(code) - notes) / 1024) };
}

const BRANCH = new Set(['IfStatement', 'ConditionalExpression', 'LogicalExpression', 'SwitchCase', 'ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement', 'CatchClause']);
const branches = x => (BRANCH.has(x.type) ? 1 : 0) + Object.entries(x).reduce((n, [k, v]) => n + (k !== 'parent' && k !== 'tokens' && k !== 'comments' && v && typeof v === 'object' ? branches(v) : 0), 0);

/* how far functions are over the limit, all added up: splitting a big one lowers it, moving branches around does not */
const excess = found => found.reduce((n, e) => n + (e.ruleId === 'complexity' ? +e.message.match(/complexity of (\d+)/)[1] - MAX.complexity : 0), 0);
const types = typeErrors(), { found: lint, branches: count, codeKB } = lintFindings(), file = path.join(__dirname, 'code-budget.json'), was = JSON.parse(fs.readFileSync(file, 'utf8'));
const now = { typeErrors: types.length, excess: excess(lint), branches: count, codeKB };
const bad = [...types.map(e => [e.line, e.text]), ...lint.map(e => [e.line, e.message])].filter(([line]) => strictAt(line)).map(([line, text]) => 'index.html:' + line + ' (' + strictAt(line).name + ') ' + text);
for (const e of types) if (typed.some(([a, b]) => e.line >= a && e.line < b)) bad.push('index.html:' + e.line + ' (typed part) ' + e.text);
for (const k in now) { if (now[k] > was[k]) bad.push(k + ' went up: ' + was[k] + ' to ' + now[k]); console.log(k.padEnd(12), was[k], '->', now[k]); }
if (process.argv.includes('--lower')) fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.keys(now).map(k => [k, Math.min(now[k], was[k])])), null, 1) + '\n');
console.log(bad.length ? bad.join('\n') : 'clean');
process.exit(bad.length ? 1 : 0);
