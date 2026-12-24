// [COPY-CLEANUP-STEPS], D3373. Nothing here makes a folder on D: the guard is handed a pretend drive, and the runs of the
// real hook only read. The shapes are the ones that left 75 loose project folders at the top of D by 25 Dec 26.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { refusal, looseNote, noteOutput } from './copy-place-guard.mjs';
import * as reader from '../../raptor-port/scripts/pc-door.mjs';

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
const ask = (command, tool_name = 'Bash', d = drive(), cwd = 'D:/raptor-work/chats/Raptor/x') => refusal({ tool_name, cwd, tool_input: { command } }, d, reader);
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
  passes('cd /d/raptor-work/586 && mkdir r600', 'Bash', drive(), 'D:\\');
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
  ]) { passes(c); if (!c.includes('build')) passes(c, 'Bash', drive(), 'D:\\'); }
});

// The blind Opus read of 25 Dec 26: each of these was refused, or let through, by the guard as first written.
test('a folder change away from D is followed: nothing there is taken for the top of D', () => {
  for (const c of [
    'cd /c/Users/User/projects/Raptor && cp D:/Files/a.txt scratch/a.txt',
    "cd /c/Users/User/x && sed -i '/d/p' f.txt && mkdir -p out",
    'cd /tmp && mkdir -p out && ls D:/Files',
    'cd /tmp/x && mv a b; ls /d/',
    'cd D:/; cd "$X" && mkdir a',
    'cd D:/; cd ~ && mkdir a',
    'cmd //c "cd /d D:/raptor-work/586 && mkdir build"',
  ]) passes(c);
  passes('cmd /c "cd /d C:\\x && copy a.txt b.txt"; dir D:\\', 'PowerShell');
});

test('only what a command makes is asked about: not an option’s value, an address or a source', () => {
  for (const c of [
    'cd D:/ && git clone https://github.com/a/b D:/raptor-work/586/b',
    'cd /d && git clone --depth 1 C:/r raptor-work/586/b',
    'cd /d && git -C C:/Users/User/projects/Raptor worktree add D:/raptor-work/586/wt origin/main',
    'cd /d && git -C C:/x worktree add -b new-name D:/raptor-work/586/wt',
    'mv D:/r500-gone D:/raptor-work/586/r500',
    'robocopy D:/raptor-work/1 D:/raptor-work/2 //E //XD D:/r1/node_modules',
    'node scripts/note.mjs "D:/r600 was deleted on 25 Dec"',
  ]) passes(c);
  for (const c of [
    'cd D:\\; New-Item -ItemType Directory -Path raptor-work\\586\\a',
    'cd D:\\; Copy-Item raptor-work\\a raptor-work\\b -Exclude node_modules',
  ]) passes(c, 'PowerShell');
});

test('the other usual ways of making one are refused too', () => {
  for (const c of [
    'cp -r D:/raptor-work/500/copy D:/',
    'mv D:/raptor-work/500/copy /d/',
    'cp -r -t D:/ D:/raptor-work/500/copy',
    'for s in a o; do mkdir -p D:/r600/$s; done',
    'git worktree move D:/raptor-work/5/a D:/r600',
    'export C=D:/r600; mkdir -p $C',
    'cd /d && git clone https://github.com/a/b.git',
    'timeout 60 mkdir D:/r600',
    'if true; then mkdir D:/r600; fi',
  ]) refused(c);
  for (const c of [
    'Copy-Item -Recurse C:\\copy D:\\',
    'Move-Item C:\\copy -Destination D:\\',
    'New-Item -ItemType Directory -Path D:\\ -Name r600',
    `$n='r600'; New-Item -ItemType Directory "D:\\$n"`,
  ]) refused(c, 'PowerShell');
  passes('cp D:/Files/a.txt D:/Files/b.txt');
  passes('cp -r C:/x/Files D:/'); // into a folder of his that is there already
});

// The blind Fable read of 25 Dec 26, on the version after the Opus read.
test('where a command sends its output is no word of it', () => {
  for (const c of [
    'cp -r /c/x/copy /d/r600 2>&1 | tail -3',
    'mv /c/x/copy /d/r600 2>/dev/null',
    'cp -r /c/x/copy /d/r600 > log.txt',
    'cp -r /c/x/copy /d/ 2>&1',
    'cd /d 2>/dev/null && mkdir r600',
  ]) refused(c);
  refused('Copy-Item C:\\x D:\\r600 -Recurse 2>&1 | Out-Null', 'PowerShell');
  refused('Copy-Item C:\\x D:\\r600 -Recurse > $null', 'PowerShell');
  passes('cp r517-d2/a.txt /c/x/ 2>/dev/null', 'Bash', drive(), 'D:\\');
  passes('node D:/raptor-work/586/x.mjs > D:/raptor-work/586/x.txt 2>&1', 'Bash', drive(), 'D:\\');
});

test('popd gives the folder back, and a bare D: is no known folder', () => {
  passes('pushd /d; ls; popd; mkdir -p build');
  passes('pushd /d > /dev/null; ls; popd > /dev/null; mkdir -p build');
  passes('Push-Location D:\\; Get-ChildItem; Pop-Location; New-Item -ItemType Directory out', 'PowerShell');
  passes('cd C:\\Users\\User; git status; cd D:; mkdir out', 'PowerShell');
  refused('pushd /d; mkdir r600; popd');
});

test('a top name with a worked-out part is refused when no folder there can be meant', () => {
  for (const c of [
    'for r in a1 a2 o; do mkdir -p D:/r600-$r; done',
    'for r in a o; do C=D:/r600-$r; mkdir -p "$C" && git archive abc -- . | tar -x -C "$C"; done',
    'mkdir D:/r600-$(date +%s)',
  ]) refused(c);
  refused("foreach ($r in 'a','o') { New-Item -ItemType Directory \"D:\\r600-$r\" }", 'PowerShell');
  passes('mkdir -p D:/$X');
  passes('mkdir -p D:/Fi$X/a');
  passes('mkdir -p D:/raptor-$X/a');
});

test('a way up to the top by .., and a command after -exec, are followed', () => {
  refused('mkdir ../../../../r600');
  refused('mkdir -p D:/raptor-work/../r600');
  refused('cd /d/raptor-work/.. && mkdir r600');
  refused('powershell -exec bypass -c "mkdir D:/r600"');
  passes('mkdir ../r600');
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

test('one a script made is told once it is there: a new project folder, for 5 minutes, blocking nothing', () => {
  const made = (age, children) => looseNote(drive({ 'r500-old-r3': { age, children } }));
  assert.match(made(2, { 'raptor-port': [] }), /D:\/r500-old-r3/);
  assert.match(made(2, { copy: ['raptor-port'], before: [] }), /D:\/raptor-work\/<chat>\//);
  assert.match(made(2, { '.git': [] }), /r500-old-r3/);
  assert.match(made(2, { 'raptor-port': [] }), /he did not ask for it there/);
  assert.equal(made(6, { 'raptor-port': [] }), null, 'an old one is the clean-up list’s');
  const told = JSON.parse(noteOutput('words')).hookSpecificOutput;
  assert.deepEqual(told, { hookEventName: 'PreToolUse', additionalContext: 'words' });
  assert.equal(made(2, { 'Day 1.mp4': [] }), null, 'his own new folder is his');
  assert.equal(looseNote(drive()), null);
});

test('no D drive, and input it cannot read, go through', () => {
  const none = { now: () => NOW, exists: () => false, list: () => { throw new Error('no drive'); }, born: () => 0 };
  assert.equal(refusal({ tool_name: 'Bash', tool_input: { command: 'mkdir D:/r600' } }, none, reader), null);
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
