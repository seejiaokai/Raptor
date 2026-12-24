// [COPY-CLEANUP-STEPS], D3373. Nothing here makes a folder on D: the guard is handed a pretend drive, and the runs of the
// real hook only read. The shapes are the ones that left 75 loose project folders at the top of D by 25 Dec 26.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { refusal, looseNote } from './copy-place-guard.mjs';
import { parse } from '../../raptor-port/scripts/pc-door.mjs';

const hook = fileURLToPath(new URL('./copy-place-guard.mjs', import.meta.url));
const NOW = Date.parse('2026-12-28T12:00:00Z'), MIN = 60e3;
/** A pretend D: `tops` is { name: { age in minutes, children: { name: [names inside] } } }. */
function drive(tops = {}) {
  const all = { 'raptor-work': { age: 9e5, children: {} }, Files: { age: 9e5, children: {} }, 'Davinci Videos': { age: 9e5, children: {} }, ...tops };
  const at = (p) => {
    const [, top, child, inner] = p.replace(/\\/g, '/').split('/');
    if (!top) return Object.keys(all);
    const t = all[Object.keys(all).find((n) => n.toLowerCase() === top.toLowerCase())];
    if (!t || !child) return t && Object.keys(t.children);
    const c = t.children[child];
    return !c || !inner ? c : c.includes(inner) ? [] : undefined;
  };
  return {
    now: () => NOW,
    exists: (p) => at(p) !== undefined,
    list: (p) => at(p) ?? [],
    born: (p) => NOW - all[p.replace(/\\/g, '/').split('/')[1]].age * MIN,
  };
}
const ask = (command, tool_name = 'Bash', d = drive(), cwd = 'D:/raptor-work/chats/Raptor/x') => refusal({ tool_name, cwd, tool_input: { command } }, d, parse);
const refused = (...a) => { const why = ask(...a); assert.ok(why, 'let through: ' + a[0]); assert.match(why, /COPY PLACE GUARD \(D3373\)/); return why; };
const passes = (...a) => assert.equal(ask(...a), null, 'refused: ' + a[0]);

test('D3373: a typed command that makes a new folder at the top of D is refused, and told where it goes', () => {
  const why = refused('mkdir -p D:/r530-a1 && git archive abc -- . | tar -x -C D:/r530-a1');
  assert.match(why, /D:\/r530-a1/);
  assert.match(why, /D:\/raptor-work\/<chat>\//);
  for (const c of [
    'mkdir -p /d/r441c/raptor-port',
    'git -C C:/Users/User/projects/Raptor worktree add D:/wt/a278-batch fece2be44c',
    'git clone --depth 1 . D:/r600',
    'cp -r D:/raptor-work/500/copy D:/r500-old-ours',
    'mv D:/raptor-work/500/copy D:/r500-old-ours',
    'robocopy "D:/Files" "D:/My Copy" //E',
    'node D:/raptor-work/500/mk-copy.mjs C:/Users/User/projects/Raptor abc D:/r499-a1',
    'cd raptor-port && npm run x; mkdir D:/r600',
  ]) refused(c);
});

test('PowerShell makes one too', () => {
  for (const c of [
    "New-Item -ItemType Directory -Force -Path 'D:\\r602' | Out-Null",
    'mkdir D:\\r602\\copy',
    "Copy-Item -Recurse 'C:\\x' -Destination 'D:\\r602'",
  ]) refused(c, 'PowerShell');
});

test('a name set earlier in the same command is followed', () => {
  refused('C=D:/r600; mkdir -p "$C/copy"');
  refused('R=D:/r600 && C=$R/copy && mkdir -p ${C}');
  refused("$c = 'D:\\r602'; New-Item -ItemType Directory -Path $c", 'PowerShell');
});

test('a folder change to the top of D, and a command handed to a shell, are followed', () => {
  refused('cd /d && mkdir r600');
  refused('mkdir r600', 'Bash', drive(), 'D:\\');
  refused("bash -c 'mkdir D:/r600'");
  refused('out=$(mkdir -v D:/r600)');
  passes('cd /d/raptor-work/586 && mkdir r600');
  passes('(cd /d && ls) && mkdir r600');
});

test('the right place, his own folders and commands that make nothing go through', () => {
  for (const c of [
    'mkdir -p D:/raptor-work/586/read-a',
    'mkdir -p "D:/raptor-work/586/read a" D:/Files/new',
    'cp report.md "D:/Davinci Videos/report.md"',
    'mkdir -p D:/raptor-work/../raptor-work/1',
    'ls D:/r530-a1',
    'rm -rf D:/r530-a1',
    'grep -rn "mkdir D:/r600" raptor-port/docs',
    'git commit -m "Never mkdir D:/r600 again"',
    "cat <<'EOF' > note.md\nmkdir D:/r600\nEOF",
    'mkdir -p C:/temp/r600 build',
    'mkdir -p "$OUT/copy"',
  ]) passes(c);
});

test('a folder that is there already is no new one', () => {
  passes('mkdir -p D:/r517-d2/more', 'Bash', drive({ 'r517-d2': { age: 9e4, children: {} } }));
});

test('his own word for a folder there is the way through', () => {
  passes('mkdir D:/Photos # he asked for this folder at the top of D');
  assert.match(refused('mkdir D:/Photos'), /# he asked for this folder at the top of D/);
  refused('mkdir D:/Photos; echo "he asked"');
});

test('the Write tool cannot make one either', () => {
  const write = (file_path) => refusal({ tool_name: 'Write', tool_input: { file_path, content: 'mkdir D:/zz' } }, drive());
  assert.match(write('D:\\r600\\notes.md'), /D:\/r600/);
  assert.equal(write('D:\\raptor-work\\586\\notes.md'), null);
  assert.equal(write('C:\\x\\notes.md'), null);
});

test('one a script made is told once it is there: a new project folder, for 15 minutes, blocking nothing', () => {
  const made = (age, children) => looseNote(drive({ 'r500-old-r3': { age, children } }));
  assert.match(made(2, { 'raptor-port': [] }), /D:\/r500-old-r3/);
  assert.match(made(2, { copy: ['raptor-port'], before: [] }), /D:\/raptor-work\/<chat>\//);
  assert.match(made(2, { '.git': [] }), /r500-old-r3/);
  assert.equal(made(16, { 'raptor-port': [] }), null, 'an old one is the clean-up list’s');
  assert.equal(made(2, { 'Day 1.mp4': [] }), null, 'his own new folder is his');
  assert.equal(looseNote(drive()), null);
});

test('no D drive, and input it cannot read, go through', () => {
  const none = { now: () => NOW, exists: () => false, list: () => { throw new Error('no drive'); }, born: () => 0 };
  assert.equal(refusal({ tool_name: 'Bash', tool_input: { command: 'mkdir D:/r600' } }, none, parse), null);
  assert.equal(looseNote(none), null);
  assert.equal(refusal({}, drive()), null);
  assert.equal(refusal({ tool_name: 'Bash', tool_input: { command: 7 } }, drive()), null);
});

test('the hook itself: exit 2 for a refusal, 0 for the rest, and the settings start it', () => {
  const run = (input) => spawnSync(process.execPath, [hook], { input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8' });
  assert.equal(run('not json').status, 0);
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'git status' } }).status, 0);
  if (process.platform === 'win32' && existsSync('D:/')) {
    const r = run({ tool_name: 'Bash', tool_input: { command: 'mkdir D:/zz-copy-place-guard-test' } });
    assert.equal(r.status, 2); assert.match(r.stderr, /COPY PLACE GUARD/);
    assert.ok(!existsSync('D:/zz-copy-place-guard-test'));
  }
  const settings = JSON.parse(readFileSync(new URL('../settings.json', import.meta.url), 'utf8'));
  const entry = settings.hooks.PreToolUse.find((e) => e.hooks.some((h) => h.command.includes('copy-place-guard.mjs')));
  assert.deepEqual(entry?.matcher.split('|').sort(), ['Bash', 'PowerShell', 'Write']);
});
