// Tests for push-guard.mjs ([PUSH-LOCK-GUARD], D976). Run: node --test .claude/hooks/push-guard.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verdict, lockNeed, realDeps } from './push-guard.mjs';
import { realPlace } from '../../raptor-port/scripts/pc-door.mjs';
import { createRequire } from 'node:module';
const require_ = createRequire(import.meta.url);

const HERE = dirname(fileURLToPath(import.meta.url));
const call = (command, cwd = '/repo') => ({ tool_name: 'Bash', cwd, tool_input: { command } });
/* a stand-in for git, GitHub and the lock folder: every test says what the world looks like */
function world({ branch = 'claude/job', cfg = {}, sha = { 'origin/claude/job': 'abc' }, runs = [], lock = null } = {}) {
  return {
    branch: () => branch,
    config: (_c, k) => (k in cfg ? cfg[k] : null),
    remoteSha: (_c, r, b) => sha[`${r}/${b}`] || null,
    runs: () => runs,
    lock: () => lock,
  };
}
const refused = (v) => !!(v && v.refuse);
const PORT = join(HERE, '../../raptor-port');
/* how several whole test file names are refused (D4854) */
const SEVERAL = /^PC DOOR — NOT RUN HERE \(D4430, D4854\): /

test('refuses a push that names main, however it is written', () => {
  for (const c of [
    'git push origin main', 'git push origin HEAD:main', 'git push origin HEAD:refs/heads/main', 'git push -f origin +main',
    'git push origin :main', 'git push origin master', 'git push --all origin', 'git push --mirror',
    'cd /c/x && git push origin claude/a:main', 'git -C ../other push origin main', 'git push origin main 2>&1 | tail -3',
  ]) assert.ok(refused(verdict(call(c), world())), c);
});

test('refuses a bare push that git would send to main (the 17 Oct 26 slip)', () => {
  const slip = world({ cfg: { 'push.default': 'upstream', 'branch.claude/job.merge': 'refs/heads/main' } });
  for (const c of ['git push', 'git push origin', 'git push -u origin']) assert.ok(refused(verdict(call(c), slip)), c);
  assert.ok(refused(verdict(call('git push'), world({ branch: 'main' }))), 'on main itself');
  assert.ok(refused(verdict(call('git push'), world({ cfg: { 'push.default': 'matching' } }))), 'matching');
  // the same bare push is fine once the branch tracks itself
  const fixed = world({ cfg: { 'push.default': 'upstream', 'branch.claude/job.merge': 'refs/heads/claude/job' } });
  assert.equal(verdict(call('git push'), fixed), null);
});

test('lets an ordinary branch push through', () => {
  for (const c of [
    'git push origin HEAD:refs/heads/claude/job', 'git push -u origin claude/job', 'git push', 'git push --dry-run origin main',
    'git push origin claude/maintenance', 'git status && git push origin claude/job',
  ]) assert.equal(verdict(call(c), world()), null, c);
});

test('refuses a push while a run of the last pushed commit is queued or running (D151)', () => {
  const busy = world({ runs: [{ headSha: 'abc', status: 'in_progress', workflowName: 'Deploy' }, { headSha: 'old', status: 'in_progress' }] });
  const v = verdict(call('git push origin HEAD:refs/heads/claude/job'), busy);
  assert.ok(refused(v)); assert.match(v.refuse, /Deploy \(in_progress\)/);
  assert.ok(refused(verdict(call('git push'), world({ runs: [{ headSha: 'abc', status: 'queued' }] }))));
  // a run of an OLDER commit, or a finished one, does not stop it
  assert.equal(verdict(call('git push'), world({ runs: [{ headSha: 'old', status: 'in_progress' }, { headSha: 'abc', status: 'completed' }] })), null);
  // a branch not yet on GitHub has no runs to ask about
  assert.equal(verdict(call('git push -u origin claude/new'), world({ runs: null })), null);
});

test('when GitHub cannot be asked, the push goes through with a note', () => {
  const v = verdict(call('git push origin claude/job'), world({ runs: null }));
  assert.ok(v && !v.refuse && /could not ask GitHub/.test(v.note));
});

test('the lock: what each check command needs', () => {
  const need = (c) => lockNeed(c.split(' '));
  for (const c of ['npm test', 'npm run test', 'npx vitest run', 'npx vitest run --reporter dot', 'npx vitest run > out.log',
    'npm run test:e2e', 'npx playwright test', 'npx playwright test a.spec.ts b.spec.ts', 'npx playwright test --project raptor',
    'npm run smoke:tracker', 'node scripts/tracker/smoke.mjs', 'npm run e2e:board']) assert.equal(need(c), 'held', c);
  for (const c of ['npm run perf','npm run probes:adapted','node probes/run.cjs all port']) assert.equal(need(c), 'held', c);
  for (const c of ['npx playwright test e2e/geometry.spec.ts', 'npm run test:e2e -- e2e/geometry.spec.ts', 'npm run build',
    'npx vitest run src/a.test.ts', 'npm test -- src/a.test.ts', 'npm run e2e:leave']) assert.equal(need(c), 'free', c);
  assert.equal(need('npm ci'), 'install');
  for (const c of ['npm run docsize', 'npx tsc -b',
    'node raptor-port/scripts/gatelock.mjs exec "x — y" -- npx vitest run', 'git status']) assert.equal(need(c), null, c);
});

test('a walk holds no lock: light jobs and single files go through, never a full run', () => {
  const walking = world()
  const other = world({ lock: { owner: 'claude/other — full', ageMs: 0 } });
  for (const c of ['npm run build','npm test -- a.test.ts','npx playwright test e2e/geometry.spec.ts']) {
    assert.equal(verdict(call(c), walking), null);
    assert.ok(refused(verdict(call(c), other)));
  }
  for (const c of ['npm run perf','npm run probes:adapted','npm test','npm run smoke:tracker']) {
    assert.match(verdict(call(c), walking).refuse, /gatelock.mjs" exec/);
  }
  assert.match(verdict(call('npm ci','/repo/raptor-port'), { ...walking,top:()=>'/repo',hasPC:()=>true }).refuse, /npm run pc -- ci/);
});

function heavyCommand(t) {
  const prior=process.env.RAPTOR_GATE_HOLDER
  // inherited from exec: the launcher's own number (ownership plan piece 7, his D4032)
  process.env.RAPTOR_GATE_HOLDER=String(process.pid)
  t.after(()=>{ if (prior===undefined) delete process.env.RAPTOR_GATE_HOLDER
    else process.env.RAPTOR_GATE_HOLDER=prior })
}

test('the lock: a full run needs explicit membership; unrelated builds wait', t => {
  const held = (owner, min = 5) => ({ owner, ageMs: min * 60000 });
  const full = 'cd raptor-port && npx vitest run';
  assert.ok(refused(verdict(call(full), world())), 'nobody holds it');
  assert.ok(refused(verdict(call(full), world({ lock: held('claude/other — unit') }))), 'another chat holds it');
  // A live launcher's number: a dead one would read as gone (ownership plan piece 7; the typed key's refusal is P7 G4).
  const launcher = 'claude/job — unit\nholder-pid: ' + process.pid
  const ours = world({lock:held(launcher)})
  assert.ok(refused(verdict(call(full),ours)), 'the same chat alone cannot join')
  assert.ok(refused(verdict(call('npm run build'),ours)))
  assert.ok(refused(verdict(call('npx vitest run RAPTOR_GATE_HOLDER=' + process.pid),ours)))
  heavyCommand(t)
  assert.equal(verdict(call(full),ours),null,'the named command holds it')
  assert.ok(refused(verdict(call(full), world({ lock: held('claude/job — unit\nholder-pid: 123456789') }))),
    'another automatic command on the same branch is not our booking');
  assert.ok(refused(verdict(call(full), world({ lock: held(launcher, 200) }))), 'its own stale lock is no lock');
  const build = 'cd raptor-port && npm run build';
  assert.equal(verdict(call(build), world()), null, 'free');
  assert.equal(verdict(call(build), world({ lock: held('claude/job — e2e\nholder-pid: ' + process.pid) })), null, 'held by this chat');
  assert.ok(refused(verdict(call(build), world({ lock: held('claude/other — e2e') }))), 'held by another');
  assert.equal(verdict(call(build), world({ lock: held('claude/other — e2e', 200) })), null, 'a stale lock');
  const v = verdict(call(full), world());
  assert.match(v.refuse, /gatelock\.mjs" exec "claude\/job — <what>" -- npx vitest run/);
});

// Chat 538 (23 Dec 26) was told only "Retry this command after the exclusive run" and set itself to wait 30 minutes,
// with D4424 live: at 5 minutes, or sooner if the wait is known to be longer, a short live walk goes elsewhere.
test('D4424 a refusal while another chat holds the PC says where the work goes, never just to wait', () => {
  const lock = { owner: 'claude/other — e2e', ageMs: 0 }
  // D4430: a small job waits its turn by itself, five minutes at most, and its own give-up then says where to go: a unit file
  // to GitHub, a walk a build or an install was for to the cloud (pinned in pc-line.test.mjs, 'W1 every wait ends…').
  for (const cmd of ['cd raptor-port && npm run build', 'cd raptor-port && npx vitest run src/a.test.ts']) {
    const { refuse } = verdict(call(cmd), world({ lock }))
    assert.match(refuse, /in the background.*up to 5 minutes, then says where to go/, cmd)
    assert.doesNotMatch(refuse, /Retry this command after the exclusive run/, cmd)
  }
  // A heavy check GitHub can run is told so whether or not the PC is free (D4430), before the command that runs it here.
  for (const deps of [world({ lock }), world()])
    assert.match(verdict(call('npx vitest run', PORT), deps).refuse, /NOT RUN HERE.*pull request's own run[^]*exec "claude\/job/)
})

// Ownership plan piece 4 (D4030): FULL's code is gone, so its shared lock is held like any other.
test('Fix2 6 a FULL shared lock is held like any other chat\'s',()=>{
  const check=owner=>verdict(call('npm run build'),world({lock:{owner,ageMs:16*60000}}))
  assert.ok(refused(check('PC places — shared browsers\nsession: genuine')))
  assert.ok(refused(check('heavy\nsession: pc-bridge-test')))
  assert.ok(refused(check('PC places — shared browsers\nsession: pc-bridge-test')))
})
// Ownership plan piece 7 (D4030, his D4032): the heavy key is inherited from exec, never typed.
test('P7 G4 a typed heavy key is refused, in either shell', () => {
  const lock = { owner: 'claude/job — unit\nholder-pid: ' + process.pid, ageMs: 60000 }
  const typed = [verdict(call('RAPTOR_GATE_HOLDER=' + process.pid + ' npx vitest run'), world({ lock })),
    verdict({ ...call('$env:RAPTOR_GATE_HOLDER = "' + process.pid + '"; npx vitest run'), tool_name: 'PowerShell' }, world({ lock }))]
  for (const v of typed) {
    assert.ok(refused(v), 'a typed key let a heavy command through')
    assert.match(v.refuse, /exec/)
  }
})
test('Fix2 12 waiting pid cannot admit a heavy command',()=>{
  const lock={owner:'claude/job — unit\nholder-pid: 123\nwaiting: drain',ageMs:1}
  assert.ok(refused(verdict(call('RAPTOR_GATE_HOLDER=123 npx vitest run'),world({lock}))))
})

test('P4 D1 draining holds a build even with the launcher number inherited', t => {
  heavyCommand(t)
  const lock = { owner: 'claude/job — unit\nholder-pid: ' + process.pid + '\nwaiting: drain', ageMs: 1 }
  assert.ok(refused(verdict(call('npm run build'), world({ lock }))))
})
test('P4 D1 a dead launcher caught at starting still holds a build', () => {
  const dead = spawnSync(process.execPath, ['-e', ''])
  assert.equal(dead.status, 0)
  const lock = { owner: 'claude/job — unit\nholder-pid: ' + dead.pid + '\nchild-pid: starting', ageMs: 1 }
  assert.ok(refused(verdict(call('npm run build'), world({ lock }))))
})
test('P4 D1 an old lock with a live command holds a build', () => {
  const lock = { owner: 'claude/job — unit\nchild-pid: ' + process.pid, ageMs: 1 }
  assert.ok(refused(verdict(call('npm run build'), world({ lock }))))
})
test('P4 D1 an unreadable owner with an inherited number admits the command', t => {
  heavyCommand(t)
  const deps = { ...world(), lock: () => { throw Error('unreadable owner') } }
  assert.equal(verdict(call('npm run build'), deps), null)
  // A build alone can continue on a failed read even without inheritance.
  assert.equal(verdict(call('npx vitest run'), deps), null)
})

test('as the hook: refuses with exit 2 and its reason; lets the rest through with exit 0', t => {
  const dir = mkdtempSync(join(tmpdir(),'hook-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const env = { ...process.env, RAPTOR_GATE_LOCK:join(dir,'lock'), RAPTOR_PC_RECORD:join(dir,'record') }
  const run = (command) => spawnSync(process.execPath, [join(HERE, 'push-guard.mjs')], {
    env, input: JSON.stringify(call(command, HERE)), encoding: 'utf8' });
  const r = run('git push origin main');
  assert.equal(r.status, 2); assert.match(r.stderr, /PUSH GUARD/);
  assert.equal(run('echo hello').status, 0);
  assert.equal(spawnSync(process.execPath, [join(HERE, 'push-guard.mjs')], { input: 'not json', encoding: 'utf8' }).status, 0);
});

test('gatelock exec takes the lock, runs the command, releases it and passes its exit code on', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gl-')); const lock = join(dir, 'lock');
  const gl = join(HERE, '..', '..', 'raptor-port', 'scripts', 'gatelock.mjs');
  const env = { ...process.env, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD:lock+'.record',
    NODE_OPTIONS:'--import='+new URL('../../raptor-port/scripts/pc-test-cpu.mjs',import.meta.url).href };
  const seen = join(dir, 'seen');
  const probe = `node -e "require('fs').writeFileSync(process.argv[1], String(require('fs').existsSync(process.argv[2])))" "${seen}" "${lock}"`;
  let r = spawnSync(process.execPath, [gl, 'exec', 'test — exec', '--', probe], { env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(require_('fs').readFileSync(seen, 'utf8'), 'true', 'the lock was held while the command ran');
  assert.equal(existsSync(lock), false, 'released after');
  r = spawnSync(process.execPath, [gl, 'exec', 'test — exec', '--', 'node -e "process.exit(3)"'], { env, encoding: 'utf8' });
  assert.equal(r.status, 3); assert.equal(existsSync(lock), false, 'released after a failure too');
  rmSync(dir, { recursive: true, force: true });
});

// ---- the fresh read's findings of 17 Oct 26, each pinned with its own inputs ----------------------------------------

test('finding 1: a commit message, a pull request body or a heredoc that only NAMES a check or a push is let through', () => {
  const held = { lock: null };
  for (const c of [
    "git commit -m \"$(cat <<'EOF'\nAdd the guard\n\nChecks: npm test\nEOF\n)\"",
    "git commit -m \"$(cat <<'EOF'\nnpm run smoke:tracker — 345/345\nEOF\n)\"",
    "gh pr create --body \"$(cat <<'EOF'\n## Checks\n- npx vitest run\nEOF\n)\"",
    "git commit -m \"git push origin main is now refused\"",
    'git commit -m "docs; git push to main is refused"',
    "git commit -m 'npx vitest run | tail; git push origin main'",
    "cat > notes.md <<'EOF'\nnpx playwright test\ngit push origin main\nEOF",
  ]) assert.equal(verdict(call(c), world(held)), null, c);
});

test('finding 2: a lock whose exec process was killed is broken by the next take, at once', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gl-')); const lock = join(dir, 'lock');
  const gl = join(HERE, '..', '..', 'raptor-port', 'scripts', 'gatelock.mjs');
  // a holder that is gone: the lock folder names a process id that no longer runs
  const dead = spawnSync(process.execPath, ['-e', 'console.log(process.pid)'], { encoding: 'utf8' }).stdout.trim();
  mkdirSync(lock); writeFileSync(join(lock, 'owner.txt'), `claude/other — unit\nstarted: x\npid: 1\nholder-pid: ${dead}\n`);
  const r = spawnSync(process.execPath, [gl, 'exec', 'test — exec', '--', 'node -e "process.exit(0)"'], {
    env: { ...process.env, RAPTOR_GATE_LOCK: lock, RAPTOR_PC_RECORD:lock+'.record',
      NODE_OPTIONS:'--import='+new URL('../../raptor-port/scripts/pc-test-cpu.mjs',import.meta.url).href }, encoding: 'utf8', timeout: 20000 });
  assert.equal(r.status, 0, r.stdout + r.stderr); assert.match(r.stdout, /run ended without releasing it/);
  assert.equal(existsSync(lock), false);
  rmSync(dir, { recursive: true, force: true });
});

test('finding 3: full runs written other ways still need the lock', () => {
  for (const c of [
    'cd raptor-port; if ($?) { npx vitest run }', 'Set-Location raptor-port; if ($?) { npm test }',
    'npm --prefix raptor-port test', 'npm -C raptor-port test', 'npm run --silent test',
    'npx vitest run --bail 1', 'npx vitest run --maxWorkers 2', 'npx vitest run --exclude x',
    'npx vitest run src/', 'npm test -- src/', 'npx playwright test e2e/', 'npx vitest',
  ]) assert.ok(refused(verdict(call(c), world())), c);
});

test('finding 4: pushes to main written other ways are refused', () => {
  for (const c of [
    'git push origin HEAD:heads/main', 'git push origin :', 'git push origin +:', "git push origin 'refs/heads/*:refs/heads/*'",
    'git status & git push origin main', 'git push origin \\\nmain', 'bash -c "git push origin main"',
    "sh -c 'git push origin main'", 'powershell -Command "git push origin main"',
    'git push origin $(git branch --show-current):main',
  ]) assert.ok(refused(verdict(call(c), world())), c);
});

test('finding 5: a lock held by a branch whose name only begins like this one is not this chat\'s', t => {
  heavyCommand(t)
  const w = world({ branch: 'claude/x', sha: {}, lock: { owner: 'claude/x-fix — unit\nholder-pid: ' + process.pid, ageMs: 60000 } });
  assert.ok(refused(verdict(call('npx vitest run'), w)));
  const mine = world({ branch: 'claude/x', sha: {}, lock: { owner: 'claude/x — unit\nholder-pid: ' + process.pid, ageMs: 60000 } });
  assert.equal(verdict(call('npx vitest run'), mine), null);
});

test('finding 6: in the PowerShell tool the way through is written for PowerShell', () => {
  const v = verdict({ tool_name: 'PowerShell', cwd: '/repo', tool_input: { command: 'Set-Location raptor-port; npx vitest run' } }, world());
  assert.match(v.refuse, /^Set-Location -ErrorAction:Stop -LiteralPath "\/repo"; Set-Location raptor-port; node /m); assert.doesNotMatch(v.refuse, /&&/);
});

test('finding 7: asking a test tool for its version, help or list needs no lock', () => {
  for (const c of ['npx vitest --version', 'npx playwright test --list', 'npm run test:e2e -- --list', 'npx playwright --help'])
    assert.equal(verdict(call(c), world()), null, c);
});

test('finding 8: a -c push setting given on the command wins over the checkout\'s own', () => {
  const w = world({ cfg: { 'push.default': 'simple', 'branch.claude/job.merge': 'refs/heads/main' } });
  assert.equal(verdict(call('git push'), w), null, 'simple: git itself refuses a differently named upstream');
  assert.ok(refused(verdict(call('git -c push.default=upstream push'), w)));
});

// ---- the second read's findings of 17 Oct 26 --------------------------------------------------------------------------
const ps = (command) => ({ tool_name: 'PowerShell', cwd: '/repo', tool_input: { command } });
const slip = () => world({ cfg: { 'push.default': 'upstream', 'branch.claude/job.merge': 'refs/heads/main' } });

test('round 2, finding 1: a # comment neither hides a command after it nor counts as one', () => {
  assert.ok(refused(verdict(call("git add -A && git commit -m x\n# push it (it's ready)\ngit push"), slip())));
  assert.ok(refused(verdict(call("cd raptor-port\n# run the whole suite (it's slow)\nnpx vitest run"), world())));
  assert.ok(refused(verdict(ps("Set-Location raptor-port\n# run the whole suite (it's slow)\nnpx vitest run"), world())));
  assert.ok(refused(verdict(ps("<# a note (it's long) #>\nnpx vitest run"), world())));
  assert.equal(verdict(call('# then run npm test\nnode --test .claude/hooks/push-guard.test.mjs'), world()), null);
  assert.equal(verdict(call('git log --format=#%h -1'), world()), null);
});

test('round 2, finding 2: a PowerShell here-string message is text, not commands', () => {
  for (const c of [
    "git commit -m @'\nFix the guard's parser\nChecks: npm test\n'@",
    "git commit -m @'\ngit push origin main is refused\n'@",
    'git commit -m @"\nChecks: npx vitest run; npm run smoke:tracker\n"@',
    "git commit -m @'\n'@",
  ]) assert.equal(verdict(ps(c), world()), null, c);
  assert.ok(refused(verdict(ps("git commit -m @'\nmsg\n'@\nnpx vitest run"), world())), 'a real command after it still counts');
});

test('round 2, finding 3: the suggested command keeps its quotes', () => {
  const v = verdict(call('npx playwright test -g "drag the puck"'), world());
  assert.match(v.refuse, /-- npx playwright test -g "drag the puck"$/);   // as typed (D4430: never written back)
  const t = verdict(ps('Set-Location raptor-port; if ($?) { npx vitest run -t "crew rest" }'), world());
  assert.match(t.refuse, /if \(\$\?\) \{ node .* -- npx vitest run -t "crew rest" \}$/); assert.doesNotMatch(t.refuse, /-- if/);
});

test('round 2, finding 4: commands inside $( … ) and backticks are read too', () => {
  for (const c of ['out=$(cd raptor-port && npx vitest run 2>&1 | tail -5); echo "$out"', 'echo "$(git push origin main 2>&1)"',
    'echo `git push origin main`']) assert.ok(refused(verdict(call(c), world())), c);
  assert.equal(verdict(call('echo "$(git rev-parse HEAD)"'), world()), null);
});

test('round 2, finding 5: PowerShell\'s *> redirect is a redirect', () => {
  assert.ok(refused(verdict(ps('npx vitest run *> out.log'), world())));
  assert.ok(refused(verdict(ps('npx vitest run *>&1 | Out-File x.log'), world())));
  assert.equal(verdict(ps('git push origin claude/job *> $null'), world()), null);
});

test('round 2, finding 6: PowerShell quoting is PowerShell\'s', () => {
  assert.ok(refused(verdict(ps('Get-ChildItem "C:\\temp\\" | Out-Null; npm test'), world())));
  assert.ok(refused(verdict(ps('Write-Output "a`"b"; npm test'), world())));
  assert.equal(verdict(ps('Write-Output "npm test; git push origin main"'), world()), null);
});

test('round 2, findings 7 and 8: npm exec, and ./src, are full runs', () => {
  for (const c of ['npm exec vitest run', 'npm exec -- vitest run', 'npx vitest run ./src', 'npx vitest run raptor-port/src'])
    assert.ok(refused(verdict(call(c), world())), c);
  assert.equal(verdict(call('npx vitest run ./src/engine/medical.test.ts'), world()), null);
});

test('round 2, finding 10: breaking a dead lock never removes a fresh one', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gl-')); const lock = join(dir, 'lock');
  const { breakLock } = await import('../../raptor-port/scripts/gatelock.mjs');
  mkdirSync(lock); writeFileSync(join(lock, 'owner.txt'), 'claude/fresh — unit\nholder-pid: 1');
  assert.equal(breakLock(lock, { owner: 'claude/dead — unit\nholder-pid: 2' }), false, 'not the lock that was judged');
  assert.equal(existsSync(join(lock, 'owner.txt')), true, 'the fresh lock is put back');
  assert.equal(breakLock(lock, { owner: 'claude/fresh — unit\nholder-pid: 1' }), true);
  assert.equal(existsSync(lock), false);
  rmSync(dir, { recursive: true, force: true });
});

// ---- the third read's findings of 17 Oct 26 ---------------------------------------------------------------------------
test('round 3, finding 1: a command that only names a test tool or the smoke script is not a run', () => {
  for (const c of [
    'git add raptor-port/scripts/tracker/smoke.mjs && git commit -m x', 'git diff raptor-port/scripts/tracker/smoke.mjs',
    "sed -n '1,40p' raptor-port/scripts/tracker/smoke.mjs", 'grep -rn "vitest" raptor-port/src', 'git grep -n playwright test',
    'git log --oneline -S vitest', 'which vitest', 'ls raptor-port/node_modules/.bin/vitest', 'echo npm test',
  ]) assert.equal(verdict(call(c), world()), null, c);
  for (const c of ['Get-Content raptor-port\\scripts\\tracker\\smoke.mjs', 'Get-Command vitest', "Select-String -Path package.json -Pattern 'vitest'"])
    assert.equal(verdict(ps(c), world()), null, c);
  // still runs, wherever the launcher words put the tool
  for (const c of ['timeout 600 npx vitest run', 'CI=1 npx vitest run', 'env CI=1 npm test', 'npx -y vitest run',
    'node scripts/tracker/smoke.mjs', 'node_modules/.bin/vitest run']) assert.ok(refused(verdict(call(c), world())), c);
  assert.ok(refused(verdict(ps('cd raptor-port; if ($?) { npx vitest run }'), world())));
});

test('round 3, finding 3: a comment inside $( … ) does not hide the command after it', () => {
  assert.ok(refused(verdict(call("out=$(\n  # it's slow\n  npx vitest run\n)"), world())));
});

test('round 3, finding 6: a heredoc named with a dash is text too', () => {
  assert.equal(verdict(call("git commit -m \"$(cat <<'EOF-MSG'\nChecks: npm test\nEOF-MSG\n)\""), world()), null);
});

test('round 3, finding 7: a computed target from main, --git-dir, and eval', () => {
  assert.ok(refused(verdict(call('git push origin $(git branch --show-current)'), world({ branch: 'main' }))));
  assert.equal(verdict(call('git push origin $(git branch --show-current)'), world({ sha: {} })), null, 'from a branch it is that branch');
  assert.ok(refused(verdict(call('git --git-dir .git push origin main'), world())));
  assert.ok(refused(verdict(call('git --work-tree . push origin main'), world())));
  assert.ok(refused(verdict(call("eval 'git push origin main'"), world())));
});

test('the guard judges the last gate after the holder dies', () => {
  const dir = mkdtempSync(join(tmpdir(), 'gl-'));
  const saved = { ...process.env };
  try {
    process.env.RAPTOR_GATE_LOCK = dir;
    process.env.RAPTOR_GATE_HISTORY = join(dir, 'history');
    const file = join(dir, 'owner.txt');
    const owner = 'b — x\nholder-pid: 999999999\nchild-pid: 999999998\nchild-pid: ' + process.pid;
    writeFileSync(file, owner + '\n');
    assert.equal(realDeps.lock()?.owner, owner);
    writeFileSync(file, owner + '\nchild-pid: 999999997\n');
    assert.equal(realDeps.lock(), null);
  } finally {
    for (const key of ['RAPTOR_GATE_LOCK', 'RAPTOR_GATE_HISTORY']) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
    rmSync(dir, { recursive: true, force: true });
  }
});

test('round 3, finding 8: a lock whose holder died while its checks still run is still held', async () => {
  const { holderGone } = await import('../../raptor-port/scripts/gatelock.mjs');
  const dead = spawnSync(process.execPath, ['-e', 'console.log(process.pid)'], { encoding: 'utf8' }).stdout.trim();
  assert.equal(holderGone({ owner: `a — b\nholder-pid: ${dead}\nchild-pid: ${process.pid}` }), false, 'its child still runs');
  assert.equal(holderGone({ owner: `a — b\nholder-pid: ${dead}\nchild-pid: ${dead}` }), true, 'both gone');
  assert.equal(holderGone({ owner: `a — b\nholder-pid: ${dead}` }), true);
  assert.equal(holderGone({ owner: 'a — b' }), false, 'a lock taken by hand is judged by its age only');
});

// ---- [PUSH-GUARD-LEFTOVERS], 17 Oct 26 --------------------------------------------------------------------------------
const pscall = (command) => ({ tool_name: 'PowerShell', cwd: '/repo', tool_input: { command } });

test('leftover 1: a quoted word that begins with > or < is a word, not a redirect', () => {
  // the suggested command keeps it, and a quoted ">" never ends a push's words
  const v = verdict(call('npx vitest run -t ">8h rest"'), world());
  assert.ok(refused(v)); assert.match(v.refuse, /-- npx vitest run -t ">8h rest"$/);
  assert.ok(refused(verdict(call('git push origin ">x" main'), world())), 'the target after a quoted ">x" is still read');
  // an unquoted redirect still ends the words
  assert.equal(lockNeed(['npx', 'vitest', 'run', '>', 'out.log']), 'held');
  assert.equal(lockNeed(['npx', 'vitest', 'run', '>x.test.ts'], [false, false, false, true]), 'free', 'a quoted file name');
});

test("leftover 2: PowerShell's doubled quote is one quote, and the suggestion never lets $ expand", () => {
  const v = verdict(pscall("npx vitest run -t 'it''s $x'"), world());
  assert.ok(refused(v)); assert.match(v.refuse, /-- npx vitest run -t 'it''s \$x'/);
  const b = verdict(call("npx vitest run -t 'cost $5'"), world());
  assert.match(b.refuse, /-- npx vitest run -t 'cost \$5'/, 'bash: single quotes too');
  assert.ok(refused(verdict(pscall('git push origin "a""b" main'), world())), 'a doubled "" inside "…" does not hide the target');
});

test('leftover 3: pushes to main through a variable, xargs, or after a $\'…\' quote', () => {
  for (const c of ['B=main; git push origin $B', 'B=main && git push origin "${B}"', 'export B=main; git push origin HEAD:$B',
    'echo main | xargs git push origin', "echo $'it\\'s'; git push origin main"]) assert.ok(refused(verdict(call(c), world())), c);
  assert.ok(refused(verdict(pscall("$B = 'main'; git push origin $B"), world())), 'PowerShell variable');
  assert.ok(refused(verdict(pscall("$B='main'; git push origin $B"), world())), 'PowerShell variable, no spaces');
  for (const c of ['B=claude/job; git push origin $B', 'echo claude/job | xargs git push origin', "echo $'a\\'b' && git status"])
    assert.ok(!refused(verdict(call(c), world())), c);
});

test('leftover 4: breaking a lock looks before it moves it — a lock no longer the one judged is never touched', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gl-')); const lock = join(dir, 'lock');
  const { breakLock } = await import('../../raptor-port/scripts/gatelock.mjs');
  mkdirSync(lock); writeFileSync(join(lock, 'owner.txt'), 'claude/fresh — unit\nholder-pid: 1');
  const { readdirSync, statSync } = require_('node:fs');
  // a folder moved aside and back leaves the same names, but a newer time on the folder that holds them
  const before = statSync(dir).mtimeMs; await new Promise((r) => setTimeout(r, 50));
  assert.equal(breakLock(lock, { owner: 'claude/dead — unit\nholder-pid: 2' }), false);
  assert.deepEqual(readdirSync(dir), ['lock']);
  assert.equal(statSync(dir).mtimeMs, before, 'nothing was set aside, not even for an instant');
  rmSync(dir, { recursive: true, force: true });
});

// ---- the fix's own read, 17 Oct 26 ------------------------------------------------------------------------------------
test('fix read 1: a redirect whose file name alone is quoted is still a redirect — the run still needs the lock', () => {
  for (const c of ['npm test 2>"err.log"', 'npx vitest run >"out.log"', 'npx playwright test >"out.log"'])
    assert.ok(refused(verdict(call(c), world())), c);
  assert.ok(refused(verdict(pscall('npx vitest run *>"out.log"'), world())), 'PowerShell *>"…"');
  assert.equal(verdict(call('npx vitest run ">8h.test.ts"'), world()), null, 'a quoted word that starts with > is a file');
});

test('fix read 2: xargs reads only its own pipeline, through variables and xargs.exe too', () => {
  assert.ok(!refused(verdict(call('echo feat | xargs git push origin && gh pr create --body "main: uses xargs"'), world())), 'another step names main');
  for (const c of ['B=main; echo $B | xargs git push origin', 'echo main | xargs.exe git push origin', 'printf main | sort | xargs git push origin'])
    assert.ok(refused(verdict(call(c), world())), c);
});

test('fix read 3: PowerShell variable names ignore case', () => {
  assert.ok(refused(verdict(pscall("$b='main'; git push origin $B"), world())));
});

test('fix read 4: a lock whose owner.txt is not written yet is never set aside', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gl-')); const lock = join(dir, 'lock');
  const { breakLock } = await import('../../raptor-port/scripts/gatelock.mjs');
  mkdirSync(lock);                                                     // made, its name not written yet
  const { statSync } = require_('node:fs');
  const before = statSync(dir).mtimeMs; await new Promise((r) => setTimeout(r, 50));
  assert.equal(breakLock(lock, { owner: 'claude/dead — unit\nholder-pid: 2' }), false);
  assert.equal(existsSync(lock), true);
  assert.equal(statSync(dir).mtimeMs, before, 'not set aside, even for an instant');
  assert.equal(breakLock(join(dir, 'gone'), { owner: 'x' }), false, 'no lock at all');
  rmSync(dir, { recursive: true, force: true });
});

test('fix read 5: a bash backslash-dollar inside "…" comes back as typed', () => {
  const cmd = 'npx vitest run --grep "it\'s \\$HOME"';
  assert.ok(cmd.includes('\\$'), 'the command holds a real backslash');
  const v = verdict(call(cmd), world());
  assert.ok(refused(v)); assert.ok(v.refuse.endsWith(' -- ' + cmd), v.refuse);
});

test('fix read round 2: a pipe split across a line break, and bash |&, still carry the target', () => {
  for (const c of ['echo main |' + String.fromCharCode(10) + '  xargs git push origin', 'echo main |& xargs git push origin'])
    assert.ok(refused(verdict(call(c), world())), JSON.stringify(c));
  assert.ok(!refused(verdict(call('echo feat |& xargs git push origin'), world())), 'a pipe naming no main');
});

test('F M2 install scope and older advice', () => {
  const deps = { ...world(), top: () => '/repo', hasPC: () => true }
  for (const [cmd,where] of [['npm i sharp','/scratch'],['npm install -g tool','/repo/raptor-port'],
    ['npm ci --prefix ../else','/repo/raptor-port'],['npm ci','/repo']])
    assert.equal(verdict(call(cmd,where),deps),null,cmd)
  assert.match(verdict(call('npm --prefix raptor-port ci'),deps).refuse,/npm run pc -- ci/)
  assert.match(verdict(call('npm ci','/repo/raptor-port'),{...deps,hasPC:()=>false}).refuse,/gatelock.mjs.*exec/)
})
test('F M3 A H6 direct walks need admission', () => {
  const cmd = 'node scripts/handpass/sn-cover.mjs'
  assert.ok(refused(verdict(call(cmd,'/repo/raptor-port'),world())), 'direct walk passed')
})

test('R2 H1 send and exclusive arguments are not local walks', () => {
  const deps = { ...world({ lock: {owner:'other — tests',ageMs:1} }), top: () => '/repo', hasPC: () => true }
  const a = 'scripts/handpass/a.mjs'
  for (const tool_name of ['Bash','PowerShell']) {
    const check = command => verdict({ ...call(command), tool_name }, deps)
    for (const scripts of [a, a+' scripts/handpass/b.mjs']) {
      const send = 'node scripts/ci/walk-send.mjs --chat 391 --scripts "'+scripts+'" --pictures docs/img/handpass/example --out D:/raptor-work/391/walks/2026-12-13-test'
      assert.equal(check('cd "/repo/raptor-port" && '+send),null,tool_name+' send blocked')
    }
    assert.equal(check('node scripts/gatelock.mjs exec "job" -- node '+a),null)
    assert.ok(refused(check('node --require preload.cjs --trace-warnings '+a)))
    assert.equal(check('node --import ./scripts/pc-browser.mjs '+a),null)
  }
})

test('R2 H2 guard catches drawing and scratch launches', t => {
  const dir = mkdtempSync(join(tmpdir(),'scratch-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  writeFileSync(join(dir,'try.cjs'),"require('playwright').chromium.launch()")
  for (const file of ['try.cjs','scripts/drawcheck/check.mjs','scripts/handpass/try.cjs']) {
    assert.ok(refused(verdict(call('node '+file,dir),world())),file+' allowed')
    assert.equal(verdict(call('node --import ./scripts/pc-browser.mjs '+file,dir),world()),null)
  }
})

test('R2 H3 guard resolves npm aliases, parent packages and prefix', t => {
  const dir = mkdtempSync(join(tmpdir(),'install-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const port = join(dir,'raptor-port'), src = join(port,'src')
  mkdirSync(src,{recursive:true})
  writeFileSync(join(port,'package.json'),'{}')
  const deps = { ...world(),top:()=>dir,hasPC:()=>true }
  for (const [cwd,cmd] of [[src,'npm ci'],[port,'npm add a'],[port,'npm clean-install'],[dir,'npm --prefix raptor-port ic'],[src,'npm -C .. i']])
    assert.ok(refused(verdict(call(cmd,cwd),deps)),cmd+' allowed')
  writeFileSync(join(src,'package.json'),'{}')
  assert.equal(verdict(call('npm ci',src),deps),null)
})

test('R2 M7 guard lets the booking tests run one file at a time; D4430: together they need the PC',()=>{
  const names=['scripts/pc-fixes.test.mjs','../.claude/hooks/push-guard.test.mjs']
  for (const name of names) assert.equal(verdict(call('node --test '+name,PORT),world()),null,name)
  assert.match(verdict(call('node --test '+names.join(' '),PORT),world())?.refuse ?? 'let through',/gatelock\.mjs" exec "claude\/job — <what>" -- node --test /)
})

test('S5 indirect walk needs inherited counting', () => {
  const cwd=join(HERE,'../../raptor-port')
  const deps={...world(),top:()=>join(HERE,'../..'),hasPC:()=>true}
  const cmd='node scripts/itflow/capture.mjs'
  for (const tool_name of ['Bash','PowerShell']) {
    const check=command=>verdict({...call(command,cwd),tool_name},deps)
    const advice=check(cmd)?.refuse ?? ''
    assert.match(advice,/^WALK GUARD: run node --import=\S+pc-browser\.mjs scripts\/itflow\/capture\.mjs$/m)
    assert.equal(check(advice.replace('WALK GUARD: run ','')),null,tool_name)
  }
  assert.equal(verdict(call('node --import ./scripts/pc-browser.mjs scripts/itflow/capture.mjs',cwd),deps),null)
})
for (const [args,expected] of [
  ['e2e/geometry.spec.ts --trace on','free'],
  ['e2e/geometry.spec.ts --max-failures 1','free'],
  ['leavewar.spec.ts','held'],
  ['-c scripts/tapjump/repro.config.ts repro.spec.ts','held']
]) test('S9 guard and runner agree on '+args,async()=>{
  const {browserRequest}=await import('../../raptor-port/scripts/pc-places.mjs')
  for (const prefix of ['npx playwright test ','npm run test:e2e -- '])
    assert.equal(lockNeed((prefix+args).split(' ')),expected)
  assert.equal(browserRequest(args.split(' '),10).type,expected==='free'?'browser':'exclusive')
})
test('S9 install after separated npm option',()=>{
  assert.equal(lockNeed(['npm','--fetch-retries','3','ci']),'install')
})

const walkDeps = { ...world(), top: () => join(HERE,'../..'), hasPC: () => true }
const capture = 'node scripts/itflow/capture.mjs "my pictures"'
for (const [tool_name, settings] of [
  ['Bash', 'PORT=4838 HP_SHOTS="my pictures" WALK_BROWSERS=3 NODE_OPTIONS=--trace-warnings '],
  ['Bash', 'export PORT=4838; HP_SHOTS="$HOME/my pictures/node" WALK_BROWSERS=3 '],
  ['PowerShell', '$env:PORT=4838; $env:HP_SHOTS="my pictures"; $env:WALK_BROWSERS=3; '],
]) test('Fix3 1 walk advice keeps settings in '+tool_name+' '+settings.split(' ')[0], () => {
  const check = cmd => verdict({...call(cmd,join(HERE,'../../raptor-port')),tool_name},walkDeps)
  const advice = check(settings+capture).refuse.replace('WALK GUARD: run ','')
  assert.ok(advice.includes(settings),advice)
  assert.ok(advice.startsWith(settings+'node --import='),advice)
  assert.match(advice,/--import=.*pc-browser\.mjs/)
  assert.equal(advice.split('\n')[0].replace(/ --import=\S+/,''),settings+capture)
  assert.match(advice,/uncounted.*again with the PC free/i)
  assert.equal(check(advice),null)
})

for (const option of ['--global-timeout 60000','--ignore-snapshots']) {
  test('Fix3 2 guard shares one file with '+option, () => {
    for (const prefix of ['npx playwright test ', 'npm run test:e2e -- ']) {
      const words = (prefix+'e2e/geometry.spec.ts '+option).split(' ')
      assert.equal(lockNeed(words),'free')
      assert.equal(lockNeed([...words,'e2e/medical.spec.ts']),'held')
    }
  })
}

for (const [args,need] of [['--maxsockets 6 ci','install'],['--fetch-retries 3 run perf','held'],
  ['--fetch-retries 3 run build','free'],['run --maxsockets 6 perf','held']])
  test('Fix3 3 guard reads npm '+args, () => {
    assert.equal(lockNeed(['npm',...args.split(' ')]),need)
    if (need==='install') assert.match(verdict(call('npm '+args,join(HERE,'../../raptor-port')),walkDeps).refuse,/npm run pc -- ci/)
  })

test('Fix3 5 warn without refusing an inline import that may open a browser', () => {
  const command = `node --input-type=module -e "import './scripts/itflow/capture.mjs'"`
  const result = verdict(call(command),walkDeps)
  assert.ok(!result?.refuse)
  assert.match(result?.note ?? '',/uncounted.*again with the PC free/i)
  assert.equal(verdict(call(command.replace('node ','node --import ./scripts/pc-browser.mjs ')),walkDeps),null)
  assert.ok(refused(verdict(call(command+' && git push origin main'),walkDeps)))
})

test('Fix3 5 explain unfamiliar options without changing the full-run guard', () => {
  const result = verdict(call('npx playwright test e2e/geometry.spec.ts --new-option'),walkDeps)
  assert.match(result.refuse,/uncounted.*again with the PC free/i)
  assert.match(result.refuse,/full check run/)
})

for(const prefix of ['timeout 60 env PORT=4838 ','p=4838; PORT=$p ','export PORT=4838; unset PORT; ']){
  test('Fix4 10 insert import after original node in '+prefix,()=>{
    const check=cmd=>verdict(call(cmd,join(HERE,'../../raptor-port')),walkDeps)
    const cmd=prefix+'node scripts/itflow/capture.mjs "$HOME/$p"'
    const advice=check(cmd).refuse.split('\n')[0]
    assert.match(advice,/^WALK GUARD: run .*node --import=/)
    const suggested=advice.slice('WALK GUARD: run '.length)
    assert.equal(suggested.replace(/ --import=\S+/,''),cmd)
    assert.equal(check(suggested),null)
  })
}

test('Fix4 10 nested commands get insertion instructions only',()=>{
  const advice=verdict(call('export PORT=4838; bash -c "node scripts/handpass/a.mjs"'),walkDeps).refuse
  assert.doesNotMatch(advice,/WALK GUARD: run /)
  assert.match(advice,/add --import=.*pc-browser\.mjs .*after node/i)
})

test('Blind 3 executable holder assignments are refused', () => {
  const key = 'RAPTOR_GATE_HOLDER=' + process.pid
  for (const input of [
    call('export ' + key + '; npm run build'),
    call('env ' + key + ' npm run build'),
  ]) {
    const v = verdict(input, world())
    assert.ok(refused(v), input.tool_input.command)
    assert.match(v.refuse, /inherited|never typed/i)
  }
  assert.equal(verdict(call('echo "' + key + '"'), world()), null)
  assert.equal(verdict(ps('Write-Output "' + key + '"'), world()), null)
})

test('READ 4 a key set by export or env is refused too', () => {
  const lock = { owner: 'claude/other — unit\nholder-pid: ' + process.pid, ageMs: 60000 }
  for (const c of ['export RAPTOR_GATE_HOLDER=' + process.pid + '; node --import ./scripts/pc-browser.mjs scripts/handpass/x.mjs',
    'env RAPTOR_GATE_HOLDER=' + process.pid + ' node --import ./scripts/pc-browser.mjs scripts/handpass/x.mjs'])
    assert.ok(refused(verdict(call(c), world({ lock }))), c)
})

// ---- [PC-DOOR] step 2 (his D4430, 23 Dec 26): three more shapes need the PC, and the refusals use the door's words -----
const busy = (owner = 'claude/other — e2e\nstarted: ' + new Date(Date.now() - 42 * 60000).toISOString()) => world({ lock: { owner, ageMs: 5000 } })
function scripts(t, texts) {
  const dir = mkdtempSync(join(tmpdir(), 'door-scripts-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const [name, text] of Object.entries(texts)) writeFileSync(join(dir, name), text)
  return dir
}

test('D4430 node --test needs the PC with two files, a folder, a pattern or none; one file never does', () => {
  for (const c of ['node --test a.test.mjs b.test.mjs', 'node --test', 'node --test scripts/', 'node --test scripts/ci', 'node --test "scripts/*.test.mjs"',
    'node --test $F', 'timeout 300 node --import file:///C:/x/hook.mjs --test --test-reporter tap a.test.mjs b.test.mjs > out.tap 2>&1',
    'node --test --test-name-pattern "R5 a" a.test.mjs b.test.mjs'])
    for (const deps of [world(), busy()]) assert.match(verdict(call(c), deps)?.refuse ?? 'let through', /^LOCK GUARD \(D4430\)[^]*exec "claude\/job — <what>" -- (?:timeout 300 )?node /, c)
  for (const c of ['node --test a.test.mjs', 'node --test --test-reporter=tap a.test.mjs > out.tap 2>&1', 'node --test --test-reporter tap a.test.mjs',
    'node --import ./hook.mjs --test --test-name-pattern "R5 a" a.test.mjs', 'node scripts/tool.mjs --test a b', 'node "$P" --test a.test.mjs', 'echo node --test a b'])
    for (const deps of [world(), busy()]) assert.equal(verdict(call(c), deps), null, c)
})

test('D4430 the document self-test is sent to the pull request\'s run, the PC free or not', () => {
  for (const deps of [world(), busy()])
    assert.match(verdict(call('node scripts/docsize-selftest.mjs', PORT), deps)?.refuse ?? 'let through', /^PC DOOR — NOT RUN HERE \(D4430\).*document self-test/)
  assert.equal(verdict(call('git diff scripts/docsize-selftest.mjs', PORT), world()), null)
})

test('D4430 a script file is read one level deep: only one hiding several node tests or the self-test needs the PC', t => {
  const heavy = {
    'two.sh': '#!/bin/bash\ncd x\nnode --test a.test.mjs b.test.mjs\n',
    'side.sh': 'one() {\n  timeout 300 node --test --test-reporter=tap "scripts/$1.test.mjs" > "$out/$1.tap" 2>&1\n}\nfor f in "$@"; do one "$f" & done; wait\n',
    'self.sh': 'npm run build && node scripts/docsize-selftest.mjs\n',
    'joined.sh': 'node --test \\\n  a.test.mjs \\\n  b.test.mjs\n',
    'sub.sh': 'out=$(node --test scripts/)\n',
    'line.sh': 'run() { timeout 150 node --test --test-reporter=tap "${@:2}" > $1.tap 2>&1; }\nrun a a.test.mjs & run b b.test.mjs & wait\n',
    'inner.sh': "timeout 90 bash -c 'node --test scripts/ > x.tap'\n",
    'two.ps1': 'Set-Location x\nnode --test a.test.mjs `\n b.test.mjs\n',
    'two.cmd': '@echo off\r\nnode --test a.test.mjs b.test.mjs\r\n',
  }
  const light = {
    'books.sh': 'npx vitest run src/a.test.ts\nnpx vitest run\nnpm run build\nnpx playwright test e2e/a.spec.ts\n',
    'ordinary.sh': 'grep -E "a|b" notes.txt | head -3\necho "node --test a b"\n',
    'one.sh': '# node --test a.test.mjs b.test.mjs\nnode --test --test-name-pattern="R5|R6; x" scripts/a.test.mjs > a.tap 2>&1 &\nnode --test b.test.mjs & wait\n',
    'doc.sh': "cat > n.txt <<'EOF'\nnode --test a b\nEOF\n",
    'line1.sh': "run() { node --test a.test.mjs; }\nbash -c 'node --test a.test.mjs'\n",
    'held.sh': 'node scripts/gatelock.mjs exec "x — y" -- node --test a.test.mjs b.test.mjs\n',
  }
  const dir = scripts(t, { ...heavy, ...light }), at = c => verdict(call(c, dir), world())
  for (const name of Object.keys(heavy)) {
    for (const c of name.endsWith('.sh') ? ['bash ' + name + ' label', './' + name, 'bash -x ' + name, 'sh "' + dir.replace(/\\/g, '/') + '/' + name + '"'] : ['./' + name])
      assert.match(at(c)?.refuse ?? 'let through', name === 'self.sh' ? /^(?:PC DOOR|LOCK GUARD).*D4430/ : /^LOCK GUARD \(D4430\)/, c)
  }
  for (const c of ['& .\\two.ps1', 'powershell -ExecutionPolicy Bypass -File two.ps1 a'])
    assert.ok(refused(verdict({ tool_name: 'PowerShell', cwd: dir, tool_input: { command: c } }, world())), c)
  assert.match(at('bash two.sh label').refuse, /-- bash two\.sh label$/, 'the whole command is handed back')
  for (const name of Object.keys(light)) for (const c of ['bash ' + name, './' + name]) assert.equal(at(c), null, c)
  for (const c of ['bash gone.sh', 'bash $X/two.sh', 'cat two.sh', 'chmod +x two.sh && git add two.sh', 'bash'])
    assert.equal(at(c), null, 'cannot be read, or not run: ' + c)
})

test('D4854 several whole test file names are refused with the PC free or not, in words and with no line of their own; names in part are vitest\'s to count', () => {
  const two = 'npx vitest run src/engine/elogwho.test.ts src/testing/pc-record.test.ts'
  for (const deps of [world(), busy()]) for (const c of [two, 'npm test -- raptor-port/src/engine/elogwho.test.ts src/testing/pc-record.test.ts -t "a b"']) {
    const { refuse } = verdict(call(c, PORT), deps)
    assert.match(refuse, SEVERAL, c); assert.doesNotMatch(refuse, /--files "src|--copy "D:|tests-send\.mjs" --chat/, 'no name and no folder read from what was typed')
    for (const words of [/tests-send\.mjs of your chat's own checkout/, /--copy "<the copy>" --commit/, /whose code it was/, /with no reason[^]*prints the exact line/, /stays public/, /one (?:file )?at a time/, /--why <private\|windows\|timing>/]) assert.match(refuse, words)
    assert.match(refuse, /exec "claude\/job — <what>" -- np[xm] /)
  }
  assert.match(verdict(call(two + ' -t "a b"', PORT), world()).refuse, /test-name filter is not sent/)
  // vitest counts a folder or part of a name itself, and its own setup asks the door
  for (const c of ['npx vitest run src/engine src/ui', 'npx vitest run elogwho pc-record']) {
    assert.equal(verdict(call(c, PORT), world()), null, c)
    assert.match(verdict(call(c, PORT), busy()).refuse, /Run this again in the background/, c)
  }
})

test('D4430 the way through is written for the shell that asked', () => {
  const ask = tool_name => verdict({ tool_name, cwd: PORT, tool_input: { command: 'npx vitest run src/a.test.ts src/b.test.ts' } }, world()).refuse
  assert.doesNotMatch(ask('PowerShell'), /&&/)
  assert.match(ask('PowerShell'), /Set-Location -ErrorAction:Stop -LiteralPath "[^"]+raptor-port"; node "[^"]+gatelock\.mjs" exec/)
  assert.match(ask('Bash'), /cd "[^"]+raptor-port" \|\| exit 1; node "[^"]+gatelock\.mjs" exec/)
})

test('D4430 a small job beside another chat\'s check waits by itself: in the background, or with six minutes to wait', () => {
  const ask = (command, extra) => verdict({ tool_name: 'Bash', cwd: PORT, tool_input: { command, ...extra } }, busy())
  for (const c of ['npm run build', 'npx vitest run src/a.test.ts', 'npx playwright test e2e/geometry.spec.ts', 'npm run pc -- ci']) {
    for (const extra of [{ run_in_background: true }, { timeout: 360000 }, { timeout: 600000 }]) assert.equal(ask(c, extra), null, c + JSON.stringify(extra))
    for (const extra of [{}, { timeout: 359999 }, { run_in_background: false }, { run_in_background: 'true' }]) assert.match(ask(c, extra)?.refuse ?? 'let through',
      /^LOCK GUARD \(D4430\): another chat's check has the PC \(claude\/other — e2e, since \d\d:\d\d, 42 min\)\. Run this again in the background, or with a limit of 6 minutes or more/, c + JSON.stringify(extra))
  }
  assert.ok(refused(ask('npx vitest run', { run_in_background: true })), 'a heavy check never passes this way')
})

test('D4430 how long the PC has been held counts from when the check began, not from its last sign of life', () => {
  const heavy = verdict(call('node --test a.test.mjs b.test.mjs'), busy())?.refuse ?? 'let through'
  assert.match(heavy, /Held now by claude\/other — e2e, since \d\d:\d\d, 42 min/)
  assert.match(verdict(call('npm run build'), busy('claude/other — e2e\nstarted: x')).refuse, /\(claude\/other — e2e, 0 min\)/, 'no start it can read: the last sign of life')
})

test('D4430 a small job that would not count itself is never let through beside another chat\'s check', () => {
  const lock = { owner: 'claude/other — e2e\nstarted: ' + new Date(Date.now() - 60_000).toISOString() + '\nholder-pid: ' + process.ppid, ageMs: 1000 }
  const deps = { ...world({ lock }), top: cwd => /other/.test(cwd) ? 'D:/other' : join(PORT, '..'), hasPC: port => !/other/.test(port) }
  const ask = (command, tool = 'Bash') => verdict({ tool_name: tool, cwd: PORT, tool_input: { command, run_in_background: true } }, deps)
  for (const c of ['CI=1 npm run build', 'CI=1 npx vitest run src/a.test.ts', 'CI= npx vitest run src/a.test.ts', 'export CI=1; npm run build', 'env CI=true npx playwright test e2e/geometry.spec.ts',
    'npx vitest run src/a.test.ts --config D:/x/other.config.ts', 'npx vitest run src/a.test.ts --root=../x', 'cd D:/other && npm run build', 'npm --prefix D:/other run build'])
    assert.match(ask(c)?.refuse ?? 'let through', /^LOCK GUARD \(D4430\).*would not be counted/, c)
  assert.match(ask("$env:CI='1'; npm run build", 'PowerShell')?.refuse ?? 'let through', /would not be counted/)
  for (const c of ['npm run build', 'npx vitest run src/a.test.ts', 'npx vitest run src/a.test.ts -t "CI"', 'npm --prefix ' + PORT.replaceAll('\\', '/') + ' run build', 'npx playwright test e2e/geometry.spec.ts'])
    assert.equal(ask(c)?.refuse, undefined, c)
})

// ---- the last reads (chat 549), each first shown failing -------------------------------------------------------------------
test('final 2.4: several node test files are seen however node is started', t => {
  const dir = scripts(t, { 'x.sh': 'node --test a.test.mjs b.test.mjs\n', 'one.sh': 'node --test a.test.mjs\n', 'list.sh': 'ls scripts/*.test.mjs | xargs node --test\n', 'nice.sh': 'nice -n 5 node --test a.test.mjs b.test.mjs\n' })
  const ask = (command, tool_name = 'Bash') => verdict({ tool_name, cwd: dir, tool_input: { command } }, world())
  for (const c of ['ls scripts/*.test.mjs | xargs node --test', 'ls | xargs -n 4 node --test', "find scripts -name '*.test.mjs' -exec node --test {} +", 'timeout -k 5 600 node --test a.test.mjs b.test.mjs',
    'timeout --signal=KILL 600 node --test a.test.mjs b.test.mjs', 'env -u CI node --test a.test.mjs b.test.mjs', 'nice node --test a.test.mjs b.test.mjs', 'nice -n 10 node --test a.test.mjs b.test.mjs',
    'stdbuf -oL node --test a.test.mjs b.test.mjs', 'cat x.sh | bash', 'bash < x.sh', 'cat "x.sh" | sh', 'bash list.sh', 'bash nice.sh'])
    assert.match(ask(c)?.refuse ?? 'let through', /^LOCK GUARD \(D4430\)/, c)
  for (const c of ["Start-Process node -ArgumentList '--test','a.test.mjs','b.test.mjs'", "Start-Process -FilePath node -ArgumentList '--test a.test.mjs b.test.mjs' -NoNewWindow -Wait"])
    assert.match(ask(c, 'PowerShell')?.refuse ?? 'let through', /^LOCK GUARD \(D4430\)/, c)
  for (const c of ['timeout -k 5 600 node --test a.test.mjs', 'nice node --test a.test.mjs', 'env -u CI node --test a.test.mjs', 'cat one.sh | bash', 'bash < one.sh', 'cat x.sh | grep node', 'ls | xargs node x.mjs',
    'find . -name node', 'cat x.sh | xargs echo', 'timeout', 'nice'])
    assert.equal(ask(c), null, c)
  assert.equal(ask("Start-Process node -ArgumentList '--test','a.test.mjs'", 'PowerShell'), null)
})
test('final 2.11: a script holding the self-test is told the pull request runs it', t => {
  const dir = scripts(t, { 'self.sh': 'node scripts/docsize-selftest.mjs\n' })
  const { refuse } = verdict({ tool_name: 'Bash', cwd: PORT, tool_input: { command: 'bash ' + dir.replace(/\\/g, '/') + '/self.sh' } }, world())
  assert.match(refuse, /^PC DOOR — NOT RUN HERE \(D4430\).*document self-test/)
  assert.doesNotMatch(refuse, /cannot run this one yet/)
})

// ---- the read of the fixes (chat 551), each first shown failing ------------------------------------------------------------
test('last 3.7: a runner started by its own file, and a typed holder after env\'s options, are read like any other', () => {
  const V = 'node node_modules/vitest/vitest.mjs', P = 'node ./node_modules/playwright/cli.js', P2 = 'node node_modules/@playwright/test/cli.js'
  const held = { owner: 'claude/other — all\nstarted: ' + new Date().toISOString() + '\nholder-pid: ' + process.ppid, ageMs: 1000 }
  for (const c of [V + ' run', 'CI=1 ' + V + ' run', P + ' test', 'CI=1 ' + P2 + ' test', V + ' run src/a.test.ts src/b.test.ts'])
    assert.match(verdict(call(c), world())?.refuse ?? 'let through', /D4430/, c)
  assert.match(verdict(call('CI=1 ' + V + ' run src/a.test.ts'), world({ lock: held }))?.refuse ?? 'let through', /would not be counted/)
  for (const c of [V + ' run src/a.test.ts', P + ' test e2e/geometry.spec.ts', P + ' show-report', V + ' --version']) assert.equal(verdict(call(c), world()), null, c)
  for (const c of ['env -u X RAPTOR_GATE_HOLDER=5 npm run build', 'env -i RAPTOR_GATE_HOLDER=5 npm run build', 'timeout 60 env RAPTOR_GATE_HOLDER=5 npm run build'])
    assert.match(verdict(call(c), world())?.refuse ?? 'let through', /never typed/, c)
})
test('last 3.8: node test files handed over one at a time are small jobs, one after another', () => {
  for (const c of ['ls *.test.mjs | xargs -n1 node --test', 'ls *.test.mjs | xargs -n 1 node --test', 'ls *.test.mjs | xargs -0n1 node --test --test-reporter=tap', 'ls *.test.mjs | xargs -I {} node --test {}',
    "find scripts -name '*.test.mjs' -exec node --test {} \\;", "find scripts -name '*.test.mjs' -exec node --test {} ';'"])
    assert.equal(verdict(call(c), world()), null, c)
  for (const c of ['ls | xargs -n1 -P4 node --test', 'ls | xargs -P 4 -n 1 node --test', 'ls | xargs -n1 node --test a.test.mjs', 'ls | xargs -n2 node --test', 'ls | xargs -n 14 node --test',
    "find scripts -name '*.test.mjs' -exec node --test {} +", "find scripts -name '*.test.mjs' -exec node --test a.test.mjs {} \\;"])
    assert.match(verdict(call(c), world())?.refuse ?? 'let through', /^LOCK GUARD \(D4430\)/, c)
})

// ---- the read of the fixes, its second seat (chat 555), each first shown failing --------------------------------------------
test('last 2.3: a folder of unit tests is never let through where vitest would not count it, the PC free or not', () => {
  const ask = (command, tool_name = 'Bash') => verdict({ tool_name, cwd: PORT, tool_input: { command, run_in_background: true } }, world())
  for (const c of ['CI=1 npx vitest run src/ui', 'CI=1 npx vitest run elogwho pc-record', 'export CI=1; npm test -- src/ui', 'env CI=true npx vitest run src/engine/elog', 'npx vitest run src/ui --config D:/x/other.config.ts',
    'npx vitest run src/ui --root=../x', 'CI=1 npx vitest related src/a.ts', 'CI=1 npx vitest run --changed', 'CI=1 node node_modules/vitest/vitest.mjs run src/ui'])
    assert.match(ask(c)?.refuse ?? 'let through', /^LOCK GUARD \(D4430\): .*would not be counted/, c)
  assert.match(ask("$env:CI='1'; npx vitest run src/ui", 'PowerShell')?.refuse ?? 'let through', /would not be counted/)
  // counted by vitest itself, or one small job
  for (const c of ['npx vitest run src/ui', 'npx vitest run elogwho pc-record', 'npx vitest related src/a.ts', 'CI=1 npx vitest run src/a.test.ts', 'CI=1 npm run build', 'npx vitest run src/ui -t "--config"'])
    assert.equal(ask(c), null, c)
})
test('last 2.8: the document self-test is known behind the words that only start it', t => {
  const dir = scripts(t, { 'pre.sh': 'node --import ./pre.mjs scripts/docsize-selftest.mjs\n' })
  for (const [tool_name, command] of [['Bash', 'bash pre.sh'], ['Bash', 'npx node scripts/docsize-selftest.mjs'], ['Bash', 'cmd //c "node scripts/docsize-selftest.mjs"'], ['PowerShell', 'cmd /c "node scripts/docsize-selftest.mjs"'],
    ['PowerShell', "Start-Process node 'scripts/docsize-selftest.mjs'"]])
    assert.match(verdict({ tool_name, cwd: dir, tool_input: { command } }, world())?.refuse ?? 'let through', /D4430/, command)
})
test('last 2.9: several node test files are seen behind the other words that start them', t => {
  const dir = scripts(t, { 'x.sh': 'node --test a.test.mjs b.test.mjs\n', 'one.sh': 'node --test a.test.mjs\n' })
  const ask = (command, tool_name = 'Bash') => verdict({ tool_name, cwd: dir, tool_input: { command } }, world())
  const T = 'node --test a.test.mjs'
  for (const c of ['cat x.sh | bash -s -- a', 'bash -s a < x.sh', 'head -20 x.sh | bash', 'cmd //c "' + T + ' b.test.mjs"', ...['winpty', 'exec', 'setsid', 'setsid -w', 'ionice -c 3', 'ionice -c3'].map(x => `${x} ${T} b.test.mjs`)])
    assert.match(ask(c)?.refuse ?? 'let through', /^LOCK GUARD \(D4430\)/, c)
  for (const c of ["start node '--test a.test.mjs b.test.mjs'", "start node '--test','a.test.mjs','b.test.mjs'", 'cmd /c "' + T + ' b.test.mjs"'])
    assert.match(ask(c, 'PowerShell')?.refuse ?? 'let through', /^LOCK GUARD \(D4430\)/, c)
  for (const c of ['cat one.sh | bash -s -- a', 'bash -s a < one.sh', 'head -20 one.sh | bash', 'head x.sh', 'cmd //c "' + T + '"', 'exec ' + T, 'setsid ' + T, 'ionice -c 3 ' + T, 'exec 3>&1', 'exec', 'bash -s', 'start notes.txt', 'npx node x.mjs'])
    assert.equal(ask(c), null, c)
  assert.equal(ask("start node '--test a.test.mjs'", 'PowerShell'), null)
})
test('last 2.11: --changed alone is counted by vitest, never read as the whole suite', () => {
  for (const c of ['npx vitest run --changed', 'npx vitest run --changed=HEAD~1', 'npm test -- --changed']) assert.equal(verdict(call(c, PORT), world()), null, c)
  for (const c of ['npx vitest run', 'npx vitest run -t "--changed"']) assert.ok(refused(verdict(call(c, PORT), world())), c)
})
test('last 2.12: only what hides a small job is refused beside a check, and a folder GitHub cannot take is named', () => {
  const lock = { owner: 'claude/other — e2e\nstarted: ' + new Date(Date.now() - 60_000).toISOString() + '\nholder-pid: ' + process.ppid, ageMs: 1000 }
  const ask = (command, tool_name = 'Bash') => verdict({ tool_name, cwd: PORT, tool_input: { command, run_in_background: true } }, world({ lock }))
  for (const c of ['ci=5; npm run build', 'npx vitest run src/a.test.ts -t "-c"', 'npm run build -- -c x', 'npx playwright test e2e/geometry.spec.ts -g "-c"']) assert.equal(ask(c)?.refuse, undefined, c)
  assert.equal(ask('$ci = 5; npm run build', 'PowerShell')?.refuse, undefined)
  for (const c of ['CI=1; npm run build', 'npx vitest run src/a.test.ts -c x.ts', 'npx vitest run src/a.test.ts -t x --config x.ts']) assert.match(ask(c)?.refuse ?? 'let through', /would not be counted/, c)
  const away = verdict(call('npm run perf', tmpdir()), world()).refuse
  assert.match(away, /GitHub cannot take this folder/)
  assert.doesNotMatch(away, /cannot run this one yet/)
  assert.match(verdict(call('node --test a.test.mjs b.test.mjs', PORT), world()).refuse, /GitHub cannot run this one yet/)
})

// ---- the line given back: the chat's own text, untouched, the launcher in front of the heavy step (chat 555; the design:
// raptor-port/docs/superpowers/plans/2026-12-23-pc-door-line.md) ----------------------------------------------------------------
const WHOLE = /change nothing else:\n([^]*)$/, FRONT = /node "[^"]+gatelock\.mjs" exec "claude\/job — <what>" (?:--why <private\|windows\|timing> )?-- /
const TWO_FILES = 'node --test a.test.mjs b.test.mjs'
const FILE = /Put the command in a script file: its first line\n(.*)\nthen your whole command exactly as you typed it\.[^\n]*\n([^]*)$/
test('line 1: whatever was typed comes back letter for letter, the launcher\'s words put in once, last in the message', () => {
  const { readFileSync } = require_('node:fs')
  const strings = [...readFileSync(fileURLToPath(import.meta.url), 'utf8').matchAll(/'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"/g)]
    .map(m => (m[1] ?? m[2]).replace(/\\(.)/g, (_, c) => ({ n: '\n', r: '\r' })[c] ?? c)).filter(s => s.length > 4)
  const shapes = ['node --test $(ls *.test.mjs)', 'SHOTS=D:/x PC_WAIT_MS=500 ' + TWO_FILES, 'env RAPTOR_GATE_LOCK=D:/x ' + TWO_FILES, 'sleep 1 & ' + TWO_FILES, 'export SHOTS=pics; ' + TWO_FILES,
    "$env:SHOTS='pics'; " + TWO_FILES, 'npm run build && ' + TWO_FILES + ' 2>&1 | tail -5; echo done', "cat > n.txt <<'EOF'\nnode --test x y\nEOF\n" + TWO_FILES, 'node --test \\\n  a.test.mjs \\\n  b.test.mjs',
    "$n = @'\nnode --test x y\n'@\n" + TWO_FILES, 'node --test `\r\n  a.test.mjs `\r\n  b.test.mjs', 'run() { ' + TWO_FILES + '; }; run', 'cmd /c "' + TWO_FILES + '"', "bash -c 'A=1 " + TWO_FILES + "'", 'if ($?) { ' + TWO_FILES + ' }',
    '# first\n' + TWO_FILES + ' # last', 'cat two.txt | xargs ' + TWO_FILES, TWO_FILES + " --test-name-pattern '50% ^x'"]
  let given = 0
  for (const command of new Set([...shapes, ...strings])) for (const tool_name of ['Bash', 'PowerShell']) {
    const refuse = verdict({ tool_name, cwd: '/repo', tool_input: { command } }, world())?.refuse, text = WHOLE.exec(refuse ?? '')?.[1]
    if (!text) continue
    given++
    const go = tool_name === 'Bash' ? 'cd "/repo" || exit 1; ' : 'Set-Location -ErrorAction:Stop -LiteralPath "/repo"; '
    assert.ok(text.startsWith(go), text)
    assert.equal(text.slice(go.length).replace(FRONT, ''), command, tool_name)
    assert.match(text, FRONT)
    assert.doesNotMatch(text, /(?:^|[\s;:])CI=/, 'never with CI set')
  }
  assert.ok(given > 60, String(given))
  for (const command of shapes) assert.ok(['Bash', 'PowerShell'].some(tool_name => WHOLE.test(verdict({ tool_name, cwd: '/repo', tool_input: { command } }, world())?.refuse ?? '')), command)
  const at = (command, re) => assert.match(WHOLE.exec(verdict(call(command), world()).refuse)[1], re)
  at('SHOTS=D:/x ' + TWO_FILES, /; SHOTS=D:\/x node "[^"]+" exec/)
  at('timeout 60 ' + TWO_FILES, /-- timeout 60 node --test/)
  at('ls | xargs node --test', /; ls \| node "[^"]+" exec .* -- xargs node --test$/)
})
test('line 2: where no whole line can be given the reason is said, with the words to put in front', () => {
  for (const [command, why, tool_name = 'Bash'] of [['CI=1 ' + TWO_FILES, /CI is set in it/], ['export CI=1; ' + TWO_FILES, /CI is set in it/], ["$env:CI='1'; " + TWO_FILES, /CI is set in it/, 'PowerShell'],
    ["bash -c 'CI=1 " + TWO_FILES + "'", /CI is set in it/], ['eval "' + TWO_FILES + '"', /inside eval/], ['out=$(' + TWO_FILES + ')', /inside \$\( … \)/], ['exec ' + TWO_FILES, /"exec" is the shell's own word/],
    ["Start-Process node '" + TWO_FILES.slice(5) + "'", /"Start-Process" is the shell's own word/, 'PowerShell'], [TWO_FILES + ' ' + 'c.test.mjs '.repeat(300), /too long to give back/]]) {
    const { refuse } = verdict({ tool_name, cwd: '/repo', tool_input: { command } }, world())
    assert.match(refuse, why, command)
    assert.match(refuse, /(?:First change the command: .*this guard gives the whole line\.|No whole line can be given: .*Put the command in a script file: [^]*exec "claude\/job — <what>" -- (?:bash "<the file>"|"<the file>\.ps1"))$/, command)
    assert.doesNotMatch(refuse, /change nothing else/)
  }
  const odd = verdict(call(TWO_FILES, '/a$b'), world()).refuse
  assert.match(odd, /the folder's name holds a character a shell reads/)
})
test('line 3: a shell started by the launcher is not asked for the PC again; a push in it still is stopped', () => {
  const L = 'node "D:/x/raptor-port/scripts/gatelock.mjs" exec "claude/job — y" -- '
  for (const c of [L + "bash -c '" + TWO_FILES + "'", L + 'cmd /c "' + TWO_FILES + '"', L + 'timeout 60 bash -c "' + TWO_FILES + '"']) assert.equal(verdict(call(c), world()), null, c)
  for (const c of [L + "bash -c 'git push origin main'", L + "bash -c 'RAPTOR_GATE_HOLDER=5 " + TWO_FILES + "'", L + "bash -c 'echo'; " + TWO_FILES, 'node other.mjs exec "x" -- bash -c \'' + TWO_FILES + "'"])
    assert.ok(refused(verdict(call(c), world())), c)
})
test('line 4: what is given back, pasted in the shell that typed it, runs the same thing', { timeout: 150_000 }, async t => {
  const { spawn } = require_('node:child_process'), fs = require_('node:fs'), win = process.platform === 'win32', T = 'node --test a.test.mjs b.test.mjs'
  const probe = `import { test } from 'node:test'
import { appendFileSync } from 'node:fs'
import { basename } from 'node:path'
for (const name of ['50% ^x', 'other']) test(name, () => appendFileSync(process.env.PROBE_LOG, JSON.stringify([basename(import.meta.filename), name, process.cwd().toLowerCase(), process.env.SHOTS ?? null]) + '\\n'))
`
  // [shell, command, how many times the PC is given]
  const shapes = [
    ['Bash', 'sleep 0 & ' + T + '; wait; echo done'], ['Bash', 'node --test $(ls [ab].test.mjs)'], ['Bash', 'export SHOTS=pics; ' + T],
    ['Bash', 'env RAPTOR_GATE_LOCK="$OTHER/lock" RAPTOR_PC_RECORD="$OTHER/record" ' + T], ['Bash', 'echo before && SHOTS="my pics" ' + T + ' 2>&1 | tail -3 > t.txt; echo after'],
    ['Bash', "cat > n.txt <<'EOF'\nnode --test x.test.mjs y.test.mjs\nEOF\nnode --test \\\n  a.test.mjs \\\n  b.test.mjs"], ['Bash', 'timeout 60 ' + T], ['Bash', './two.sh label'], ['Bash', "bash -c 'SHOTS=in " + T + "'"],
    ['Bash', 'ls a.test.mjs b.test.mjs | xargs node --test'], ['Bash', "cd sub && node --test ../a.test.mjs '../b c.test.mjs' --test-name-pattern '50% \\^x' > out.txt; echo done"], ['Bash', 'cat two.sh | bash -s fed'],
    ...win ? [['Bash', './two.cmd label'], ['PowerShell', "$env:SHOTS='pics'; " + T], ['PowerShell', '.\\two.ps1 label'], ['PowerShell', 'Write-Output before; if ($?) { ' + T + ' }; Write-Output after'],
      ['PowerShell', "node --test a.test.mjs 'b c.test.mjs' --test-name-pattern \"50% \\^x\""], ['PowerShell', 'node --test `\n  a.test.mjs `\n  b.test.mjs'], ['PowerShell', '$r = ' + T + '; Write-Output "done $($r.Count -gt 3)"; exit $LASTEXITCODE'],
      ['PowerShell', '$env:RAPTOR_GATE_LOCK="$env:OTHER/lock"; $env:RAPTOR_PC_RECORD="$env:OTHER/record"; ' + T, 'file'], ['PowerShell', 'foreach ($f in "a", "b") { node --test "$f.test.mjs" c.test.mjs }', 'file']] : [],
    ['Bash', 'S="$PWD"; for f in a b; do node --test "$S/$f.test.mjs"; done; echo done', 'file'], ['Bash', 'cd sub && for f in a "b c"; do node --test "../$f.test.mjs"; done', 'file'],
    ['Bash', 'bash -c \'node --test c.test.mjs; node -e "setTimeout(() => {}, 20000)" & ' + T + '; R=$?; kill %1; exit $R\''],
    ['Bash', 'export RAPTOR_GATE_LOCK="$OTHER/lock" RAPTOR_PC_RECORD="$OTHER/record"; ' + T, 'file'], ['Bash', 'X=$(' + T + '); echo "done ${#X}" | cut -c1-4', 'file'],
  ]
  async function one([tool_name, command, way]) {
    const dir = scripts(t, { 'a.test.mjs': probe, 'b.test.mjs': probe, 'c.test.mjs': probe, 'b c.test.mjs': probe, 'two.sh': '#!/bin/bash\necho ran-sh $1\n' + T + '\nexit 3\n', 'two.ps1': 'Write-Output "ran-ps1 $($args[0])"\n' + T + '\nnode -e "process.exit(3)"\n',
      'two.cmd': '@echo off\r\necho ran-cmd %1\r\n' + T + '\r\nexit /b 3\r\n' }), box = scripts(t, {}), other = scripts(t, {}).replace(/\\/g, '/')
    fs.mkdirSync(join(dir, 'sub'))
    fs.chmodSync(join(dir, 'two.sh'), 0o755)
    const env = { ...process.env, OTHER: other, PROBE_LOG: join(box, 'log'), PC_WAIT_MS: '30000', RAPTOR_GATE_LOCK: join(box, 'lock'), RAPTOR_PC_RECORD: join(box, 'record'), RAPTOR_GATE_HISTORY: join(box, 'history') }
    for (const k of ['CI', 'RAPTOR_GATE_HOLDER', 'NODE_TEST_CONTEXT', 'NODE_OPTIONS', 'SHOTS', 'RAPTOR_LIGHT_TICKET']) delete env[k]
    const run = async (text, cwd) => {
      fs.rmSync(env.PROBE_LOG, { force: true })
      const bash = tool_name === 'Bash', file = join(box, bash ? 'typed.sh' : 'typed.ps1')
      // Windows PowerShell reads a file with no mark in the old code page, where the "—" ends in a quote
      fs.writeFileSync(file, bash ? text + '\n' : '\ufeff' + text + '\nexit $LASTEXITCODE\n')
      const p = spawn(...bash ? ['bash', [file]] : ['powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', file]], { cwd, env, windowsHide: true })
      let out = '', err = ''
      p.stdout.on('data', d => { out += d }); p.stderr.on('data', d => { err += d })
      const code = await new Promise(res => p.on('close', res))
      const log = fs.existsSync(env.PROBE_LOG) ? fs.readFileSync(env.PROBE_LOG, 'utf8').trim().split('\n').sort() : []
      return { code, log, said: out.split(/\r?\n/).filter(l => /^(?:ran-|before|after|done)/.test(l)), err }
    }
    const got = root => fs.existsSync(join(root, 'door.jsonl')) ? fs.readFileSync(join(root, 'door.jsonl'), 'utf8').split('\n').filter(l => l.includes('"event":"got"')).length : 0
    const { refuse } = verdict({ tool_name, cwd: dir, tool_input: { command } }, { ...world(), top: () => null }), put = FILE.exec(refuse)
    assert.equal(!!put, way === 'file', command + '\n' + refuse)
    let text = WHOLE.exec(refuse)?.[1]
    if (put) {
      const bash = tool_name === 'Bash', file = join(box, bash ? 'put.sh' : 'put.ps1').replace(/\\/g, '/')
      fs.writeFileSync(file, (bash ? '' : '\ufeff') + put[1] + '\n' + command + '\n')
      text = put[2].replace(/"<the file>(?:\.ps1)?"/, '"' + file + '"')
      assert.equal(verdict({ tool_name, cwd: dir, tool_input: { command: text } }, { ...world(), top: () => null }), null, text)
    }
    assert.ok(text, command + '\n' + refuse)
    assert.equal(verdict({ tool_name, cwd: dir, tool_input: { command: text } }, { ...world(), top: () => null }), null, 'refused by the guard that gave it: ' + text)
    const { err: _, ...typed } = await run(command, dir), { err, ...pasted } = await run(text.replace('<what>', 'x'), tmpdir())
    assert.ok(typed.log.length >= 2, command + ': the test itself ran nothing')
    assert.deepEqual(pasted, typed, command + '\n' + text + '\n' + err)
    assert.equal(got(join(box, 'record')), 1, command)
    assert.equal(got(join(other, 'record')), 0, command + ': the PC\'s own lock is the one taken')
  }
  // six at a time: his PC is shared
  const left = [...shapes]
  await Promise.all(Array.from({ length: 6 }, async () => { while (left.length) await one(left.shift()) }))
})

// ---- the read of the redesigned line (chat 558): "read <seat>.<finding>", each first shown failing --------------------------
const LAUNCH = 'node "D:/x/raptor-port/scripts/gatelock.mjs" exec "claude/job — y" -- '
const told = (command, tool_name = 'Bash', w = world(), cwd = '/repo') => verdict({ tool_name, cwd, tool_input: { command, run_in_background: true } }, w)?.refuse ?? 'let through'
test('read 3.1: a lock or a record set in front of the step gets no whole line, but the way that holds the PC', () => {
  for (const [command, tool] of [['RAPTOR_GATE_LOCK=D:/x ' + TWO_FILES], ['A=1 RAPTOR_PC_RECORD=D:/x ' + TWO_FILES], ['export RAPTOR_GATE_LOCK=D:/x; ' + TWO_FILES], ['export A=1 RAPTOR_GATE_LOCK=D:/x; cd sub && ' + TWO_FILES],
    ["$env:RAPTOR_GATE_LOCK='D:/x'; " + TWO_FILES, 'PowerShell'], ['${env:RAPTOR_PC_RECORD} = 1; ' + TWO_FILES, 'PowerShell'], ['Set-Item env:RAPTOR_GATE_LOCK D:/x; ' + TWO_FILES, 'PowerShell']]) {
    const said = told(command, tool)
    assert.doesNotMatch(said, /change nothing else/, command)
    assert.match(said, /RAPTOR_(?:GATE_LOCK|PC_RECORD) is set in front of it[^]*Put the command in a script file: [^]*exec "claude\/job — <what>" -- (?:bash "<the file>"|"<the file>\.ps1")$/, command)
  }
  // behind the launcher, or inside the shell it starts, the PC's own lock is the one taken
  assert.equal(told(LAUNCH + 'env RAPTOR_GATE_LOCK=D:/x ' + TWO_FILES), 'let through')
  assert.match(told("bash -c 'RAPTOR_GATE_LOCK=D:/x " + TWO_FILES + "'"), WHOLE)
  // in front of a launcher that is given a shell, it is that launcher's lock
  assert.match(told('RAPTOR_GATE_LOCK=D:/x ' + LAUNCH + "bash -c '" + TWO_FILES + "'"), /The launcher is in front of it already, but RAPTOR_GATE_LOCK is set in front of the launcher/)
})
test('read 3.2: a step left running when its shell ends is never put behind the launcher, nor let through there', t => {
  const dir = scripts(t, { 'left.sh': TWO_FILES + ' > o.txt 2>&1 &\n', 'waits.sh': TWO_FILES + ' &\nwait\n', 'server.sh': 'node server.mjs &\n' + TWO_FILES + '\nkill %1\n' })
  const shells = ["bash -c '" + TWO_FILES + " > o.txt 2>&1 &'", "bash -c 'nohup " + TWO_FILES + " & echo started'", "bash -c '{ " + TWO_FILES + "; } &'", "bash -c 'for f in 1 2; do " + TWO_FILES + "; done &'",
    "bash -ec '(" + TWO_FILES + ") & disown'", 'cmd //c "start /b ' + TWO_FILES + '"', "powershell -Command \"Start-Process node '--test a.test.mjs b.test.mjs'\""]
  for (const c of shells) {
    assert.match(told(c), /First change the command: part of it goes on in the background/, c)
    assert.match(told(LAUNCH + c), /The launcher is in front of it already, but part of it goes on in the background/, c)
  }
  assert.match(told('bash left.sh', 'Bash', world(), dir), /part of it goes on in the background/)
  for (const c of ['bash waits.sh', 'bash server.sh']) assert.match(told(c, 'Bash', world(), dir), WHOLE, c)
  for (const c of ["bash -c '" + TWO_FILES + " & wait'", "bash -c '" + TWO_FILES + " & " + TWO_FILES + " & wait; echo done'", "bash -c 'node server.mjs & " + TWO_FILES + "'", "bash -c '" + TWO_FILES + " > o 2>&1 && echo ok'",
    'cmd //c "' + TWO_FILES + ' & echo done"', 'cmd //c "start /wait /b ' + TWO_FILES + '"']) {
    assert.match(told(c), WHOLE, c)
    assert.equal(told(LAUNCH + c), 'let through', c)
  }
  // sent to the background by the chat's own shell, the launcher itself stays
  assert.equal(told(LAUNCH + "bash -c '" + TWO_FILES + "' &"), 'let through')
})
test('read 3.3: CI typed in a shell behind the launcher never gets a check GitHub can run the PC with no reason', () => {
  const inside = c => told(LAUNCH + "bash -c '" + c + "'", 'Bash', world(), PORT)
  for (const c of ['CI=1 npx vitest run src/a.test.ts src/b.test.ts', 'CI=1 npx vitest run', 'CI=1 npx vitest run src/ui',
    // in two pieces: 'line 1' reads every text of this file as PowerShell too, where these set nothing
    'export CI=1; ' + 'npm run perf', 'export CI=1 A=2; ' + 'npx playwright test', 'declare -x CI=1; ' + 'npx vitest run src/ui'])
    assert.match(inside(c), /D4430[^]*(?:CI is set in it|--why <private\|windows\|timing> before its "--"\.$)/, c)
  for (const c of ['npx vitest run', 'CI=1 npx vitest run src/a.test.ts', 'CI=1 ' + TWO_FILES, 'CI=1 npm run build', 'CI=1 npm ci']) assert.equal(inside(c), 'let through', c)
  assert.equal(told(LAUNCH.replace('exec', 'exec --why windows') + "bash -c 'CI=1 npx vitest run'"), 'let through', 'a reason was given')
  assert.match(told('export A=1 RAPTOR_GATE_HOLDER=5; npm run build'), /never typed/)
})
test('read 3.4: the folder step ends it all where the folder is gone, and passes the background-folder guard', async () => {
  const { refusal } = await import('./bg-cwd-guard.mjs'), command = 'sleep 1 & npm run perf'
  for (const [tool, start] of [['Bash', /^cd "[^"]+raptor-port" \|\| exit 1; sleep/], ['PowerShell', /^Set-Location -ErrorAction:Stop -LiteralPath "[^"]+raptor-port"; npm/]]) {
    const text = WHOLE.exec(told(tool === 'Bash' ? command : 'npm run perf; npm run build', tool, world(), PORT))[1].replace(/node "[^"]+" exec "[^"]+" (?:--why \S+ )?-- /, '')
    assert.match(text, start)
    assert.equal(refusal({ tool_input: { run_in_background: true, command: text } }, { CLAUDE_PROJECT_DIR: 'D:/x' }), null, tool)
    // and this guard reads the folder in it
    assert.match(told(text, tool, world(), '/elsewhere'), RegExp(tool === 'Bash' ? 'cd "/elsewhere"' : 'Stop -LiteralPath "/elsewhere"'))
  }
})
test('read 3.5: a step in a loop is told to put the whole command in a script file', () => {
  for (const c of ['for f in a.test.mjs b.test.mjs; do node --test "$f"; done', 'while read f; do A=1 node --test $f; done < list.txt', 'ls | while read f; do if true; then node --test $f; fi; done', 'until ' + TWO_FILES + '; do sleep 1; done']) {
    assert.match(told(c), /it stands in a loop[^]*Put the command in a script file: [^]*exec "claude\/job — <what>" -- bash "<the file>"$/, c)
    assert.match(told("bash -c '" + c + "'"), WHOLE, c + ' in one shell')
  }
  for (const c of ['for f in a b; do echo $f; done; ' + TWO_FILES, 'if true; then ' + TWO_FILES + '; fi']) assert.match(told(c), WHOLE, c)
})
// ---- the second read (chat 559): "again <what>", each first shown failing: one picture of all that stands around a step ----
const BY = (words, why = '') => LAUNCH.replace('exec', 'exec' + (why && ' --why ' + why)) + words
const BARE = 'node D:/x/raptor-port/scripts/gatelock.mjs exec y -- '
test('again, a lock of its own: no way of setting one in front of the launcher passes, and every name set is given', () => {
  for (const c of ['RAPTOR_GATE_LOCK=D:/x ' + BY(TWO_FILES), 'RAPTOR_PC_RECORD=D:/x ' + BY(TWO_FILES), 'export RAPTOR_GATE_LOCK=D:/x; ' + BY(TWO_FILES), 'env RAPTOR_GATE_LOCK=D:/x ' + BY(TWO_FILES),
    'export RAPTOR_PC_RECORD=D:/y; ' + BY('env RAPTOR_GATE_LOCK=D:/x ' + TWO_FILES), 'RAPTOR_GATE_LOCK=D:/x ' + BY('npx vitest run src/a.test.ts'), "bash -c 'RAPTOR_GATE_LOCK=D:/x " + BY(TWO_FILES) + "'"])
    assert.match(told(c), /^LOCK GUARD \(D4430\): refused: [^]*The launcher is in front of it already, but RAPTOR_(?:GATE_LOCK|PC_RECORD) is set in front of the launcher, [^]*behind its "--"/, c)
  assert.match(told("$env:RAPTOR_GATE_LOCK='D:/x'; " + BY(TWO_FILES), 'PowerShell'), /RAPTOR_GATE_LOCK is set in front of the launcher/)
  const both = 'export RAPTOR_GATE_LOCK=D:/x RAPTOR_PC_RECORD=D:/y; '
  assert.match(told(both + BY(TWO_FILES)), /RAPTOR_GATE_LOCK and RAPTOR_PC_RECORD are set in front of the launcher/)
  assert.match(told(both + TWO_FILES), /RAPTOR_GATE_LOCK and RAPTOR_PC_RECORD are set in front of it/)
  for (const c of [BY('env RAPTOR_GATE_LOCK=D:/x RAPTOR_PC_RECORD=D:/y ' + TWO_FILES), 'RAPTOR_GATE_LOCK=D:/x ' + BY('node -e 0'), "RAPTOR_GATE_LOCK='C:/Users/User/.raptor-merge-lock' node raptor-port/scripts/gatelock.mjs take \"claude/job — merge 7\"",
    BY(TWO_FILES), BY("bash -c 'export RAPTOR_GATE_LOCK=D:/x; " + TWO_FILES + "'")]) assert.equal(told(c), 'let through', c)
})
test('again, left running: nothing that needs a place may outlive the hold it was started in', () => {
  for (const c of ['npx playwright test e2e/a.spec.ts', 'npx vitest run src/a.test.ts', 'npm run build', 'npm run perf', TWO_FILES]) {
    assert.match(told(BY("bash -c '" + c + " > o.txt 2>&1 &'"), 'Bash', world(), PORT), /The launcher is in front of it already, but part of it goes on in the background/, c)
    for (const ok of [BY("bash -c '" + c + " & wait'"), BY("bash -c 'node server.mjs & " + c + "'"), BY(c + ' > o.txt 2>&1') + ' &', "bash -c '" + BARE + c + " &'"]) assert.equal(told(ok, 'Bash', world(), PORT), 'let through', ok)
  }
  assert.equal(told(BY("bash -c 'npx vite preview --port 4173 & npm run smoke:tracker; kill %1'"), 'Bash', world(), PORT), 'let through')
})
test('again, no dead end: a chat that gave its reason is told what is really wrong', () => {
  for (const [c, why] of [[BY("bash -c 'npm run perf &'", 'timing'), /goes on in the background/], [BY("bash -c 'npx vitest run src/a.test.ts src/b.test.ts &'", 'windows'), /goes on in the background/],
    ['RAPTOR_GATE_LOCK=D:/x ' + BY("bash -c 'npm run perf'", 'timing'), /RAPTOR_GATE_LOCK is set/]]) {
    const said = told(c, 'Bash', world(), PORT)
    assert.match(said, why, c)
    assert.doesNotMatch(said.slice(said.indexOf('The launcher is in front')), /--why/, c)
  }
})
test('again, a setting in front of a shell is read as if it stood inside', () => {
  for (const c of ["CI=1 bash -c 'npx vitest run src/ui'", "env CI=1 bash -c 'npx vitest run src/ui'", BY("env CI=1 bash -c 'npx vitest run'"), "CI=1 " + BY("bash -c 'npx vitest run'"), BY("cmd /c \"set CI=1&& npx vitest run\"")])
    assert.match(told(c, 'Bash', world(), PORT), /CI is set in it/, c)
  assert.equal(told(BY("env CI=1 bash -c 'npx vitest run'", 'windows'), 'Bash', world(), PORT), 'let through')
  for (const c of ["RAPTOR_GATE_HOLDER=1 bash -c '" + TWO_FILES + "'", "RAPTOR_GATE_HOLDER=1 bash -c 'npx vitest run src/ui'", 'RAPTOR_GATE_HOLDER=1 ' + BY("bash -c '" + TWO_FILES + "'"), BY("env RAPTOR_GATE_HOLDER=1 bash -c '" + TWO_FILES + "'"), BY('env RAPTOR_GATE_HOLDER=1 ' + TWO_FILES)]) {
    assert.match(told(c), /RAPTOR_GATE_HOLDER is inherited from gatelock exec, never typed/, c)
    assert.doesNotMatch(told(c), /HOLDER=1/, c)
  }
  for (const c of ["B=main bash -c 'git push origin HEAD:$B'", BY("env B=main bash -c 'git push origin HEAD:$B'"), BY('"git push origin main"'), BY('git push origin main'), 'B=main; B=x git push origin HEAD:$B']) assert.match(told(c), /land on main/, c)
})
// ---- the breaks of that picture (chat 562): each of these was seen to notice one rule of it taken out ----
test('again, the breaks: what is left running is seen however deep it was started', t => {
  const dir = scripts(t, { 'left.sh': TWO_FILES + ' > o.txt 2>&1 &\n' }).replace(/\\/g, '/')
  const left = /^LOCK GUARD \(D4430\): refused: [^]*The launcher is in front of it already, but part of it goes on in the background/
  // a shell in a shell; a launcher left running inside another's hold; a script file in the folder --in names
  for (const c of [BY('bash -c "bash -c \'' + TWO_FILES + '\' &"'), BY('cmd /c "start /b bash -c \'' + TWO_FILES + '\'"'),BY("bash -c '" + BARE + TWO_FILES + " &'"), BY('bash left.sh').replace(' -- ', ' --in "' + dir + '" -- ')]) assert.match(told(c), left, c)
  assert.match(told('start node ' + TWO_FILES.slice(5)), /First change the command: "start" is the shell's own word, and comes back before its program ends/)
  assert.match(told("Start-Process node '" + TWO_FILES.slice(5) + "'", 'PowerShell'), /First change the command: "Start-Process" is the shell's own word, and comes back/)
})
test('again, the breaks: a setting reaches every text the step holds', () => {
  assert.match(told('export RAPTOR_GATE_LOCK=D:/x; X=$(' + BY(TWO_FILES) + ')'), /RAPTOR_GATE_LOCK is set in front of the launcher/)
  assert.match(told('B=main; echo $(git push origin HEAD:$B)'), /land on main/)
  assert.match(told('CI=1 ' + BY('"npx vitest run"'), 'Bash', world(), PORT), /CI is set in it/)
  // on Windows a program reads ci as CI; a shell's own variable named so reaches no program
  assert.match(told('ci=1 npx vitest run src/ui', 'Bash', world(), PORT), /CI is set in it/)
  assert.equal(told('ci=1; npx vitest run src/ui', 'Bash', world(), PORT), 'let through')
  // the reason given to the hold it all stands in is the one that counts
  assert.equal(told(BY(BARE + "env CI=1 npx vitest run", 'windows'), 'Bash', world(), PORT), 'let through')
})
test('again, the breaks: the PC\'s key is refused from PowerShell, and in front of one', () => {
  const never = /RAPTOR_GATE_HOLDER is inherited from gatelock exec, never typed/
  for (const [c, tool] of [["$env:RAPTOR_GATE_HOLDER='1'; npx vitest run src/ui", 'PowerShell'],
    ['RAPTOR_GATE_HOLDER=1 powershell -Command "npx vitest run src/ui"']]) assert.match(told(c, tool), never, c)
})
test('again, the breaks: a refusal behind the launcher goes into the record; taking a lock by hand starts nothing', () => {
  const lines = []
  assert.match(told('RAPTOR_GATE_LOCK=D:/x ' + BY(TWO_FILES), 'Bash', { ...world(), note: l => lines.push(l) }), /is set in front of the launcher/)
  assert.deepEqual(lines.map(l => [l.event, l.by, l.way, l.branch, l.what.join(' ')]), [['refused', 'guard', null, 'claude/job', TWO_FILES]])
  assert.equal(told('RAPTOR_GATE_LOCK=D:/m ' + LAUNCH.replace('exec', 'take') + TWO_FILES), 'let through')
})
test('read 3.6: only files truly handed over one at a time are small jobs', () => {
  for (const c of ['ls | xargs -0P4 -n1 node --test', 'ls | xargs -tP4 -n1 node --test', 'ls | xargs -n1 -0P 4 node --test', 'echo a.test.mjs b.test.mjs | xargs -L1 node --test', 'ls | xargs -L 1 node --test', 'ls | xargs --max-lines=1 node --test', 'ls | xargs -n1 --max-procs=3 node --test'])
    assert.match(told(c), /^LOCK GUARD/, c)
  for (const c of ['ls | xargs -0n1 node --test', 'ls | xargs -0 -n 1 node --test', 'ls | xargs --max-args=1 node --test', 'ls | xargs --max-args 1 node --test', 'ls | xargs -rI{} node --test {}']) assert.equal(told(c), 'let through', c)
})
test('read 2.1: one test file by its whole name is a small job wherever it stands; what is refused says how to run it', () => {
  const at = (c, w) => told(c, 'Bash', w, PORT)
  for (const c of ['npx vitest run --config D:/x/v.config.mjs D:/x/f1-shared.test.tsx', 'npx vitest run --config "$S/v.config.ts" "$S/a2.scratch.test.tsx"', 'npx vitest run --root . scripts/readings.test.mjs',
    'for f in buttons follow; do npx vitest run --config src/zz/r.config.ts src/zz/$f.test.tsx; done', 'CI=1 npx vitest run ${S}/x.test.mts']) assert.equal(at(c), 'let through', c)
  for (const c of ['npx vitest run --config D:/x/v.ts D:/x/*.test.tsx', 'npx vitest run --config D:/x/v.ts D:/x', 'npx vitest run --config D:/x/v.ts D:/x/a.test.ts D:/x/b.test.ts']) {
    assert.match(at(c), /would not be counted/, c)
    assert.match(at(c), /it needs the PC to itself\. In the background, your command[^]*exec "claude\/job — <what>" -- npx vitest run --config/, c)
  }
  assert.match(at('CI=1 npx vitest run src/ui'), /would not be counted[^]*First change the command: CI is set in it/)
  const lock = { owner: 'claude/other — e2e\nstarted: ' + new Date().toISOString() + '\nholder-pid: ' + process.ppid, ageMs: 1000 }
  assert.match(at('npx vitest run --config D:/x/v.ts D:/x/a.test.ts', world({ lock })), /would not be counted beside it[^]*-- npx vitest run/, 'beside another check it still waits')
})
test('again 3.5: a test file named without its folder is part of a name to vitest, and may be many files', () => {
  for (const c of ['CI=1 npx vitest run store.test.ts', 'npx vitest run --config D:/x/v.ts store.test.ts', 'npx vitest run --config D:/x/v.ts .test.ts', 'CI=1 npx vitest run ./store.test.ts', 'CI=1 npx vitest run state/store.test.ts', 'CI=1 npx vitest run "./$f.test.ts"'])
    assert.match(told(c, 'Bash', world(), PORT), /would not be counted/, c)
  for (const c of ['npx vitest run store.test.ts', 'CI=1 npx vitest run ./src/state/store.test.ts', 'CI=1 npx vitest run src/state/store.test.ts', 'for f in a b; do CI=1 npx vitest run "src/state/${f}.test.ts"; done']) assert.equal(told(c, 'Bash', world(), PORT), 'let through', c)
})
// ---- the third design (chat 562, D4340): "third <what>", each first shown failing ----
const TRACKS_MAIN = { ...world(), config: (_c, k) => /merge$/.test(k) ? 'refs/heads/main' : /remote$/.test(k) ? 'origin' : k === 'push.default' ? 'upstream' : null }
test('third 1: nothing is sent out of this guard\'s sight before every step was asked about a push, the key, CI and what it leaves running', t => {
  const LOOPED = 'for f in a b; do node --test "$f.test.mjs" "$f.2.test.mjs"; done'
  for (const first of [LOOPED, 'n=$(' + TWO_FILES + ' | grep -c ok)', 'export RAPTOR_GATE_LOCK=D:/x; ' + TWO_FILES, TWO_FILES]) {
    for (const push of ['git push origin main', 'git push', 'echo x && git push origin HEAD:main']) {
      const said = told(first + '; ' + push, 'Bash', TRACKS_MAIN)
      assert.match(said, /land on main/, first + '; ' + push)
      assert.doesNotMatch(said, /script file/)
    }
    assert.match(told(first + '; RAPTOR_GATE_HOLDER=1 npx vitest run src/ui'), /never typed/, first)
  }
  assert.match(told('$x = $(' + TWO_FILES + '); git push origin main', 'PowerShell'), /land on main/)
  assert.match(told(LOOPED + '; CI=1 npx vitest run'), /First change the command: in "CI=1 npx vitest run": CI is set in it[^]*Take CI out\. Then run it again/)
  assert.match(told(LOOPED + ' > all.txt 2>&1 &'), /First change the command: in "node --test [^"]*[^]*goes on in the background/)
  // a script file in the same command that leaves its tests running; and, for a whole line, another step of the same shell
  const dir = scripts(t, { 'left.sh': TWO_FILES + ' > o.txt 2>&1 &\n' })
  assert.match(told(LOOPED + '; bash left.sh', 'Bash', world(), dir), /First change the command: in "bash left\.sh": part of it goes on in the background/)
  assert.match(told("bash -c 'npx vitest run src/a.test.ts & " + TWO_FILES + "'", 'Bash', world(), PORT), /First change the command: in "npx vitest run src\/a\.test\.ts": part of it goes on in the background/)
  // a push that may go is no reason to refuse, and a loop still gets its script file
  assert.match(told(LOOPED + '; git push origin claude/job'), /Put the command in a script file/)
  assert.match(told(LOOPED + '; echo done'), /Put the command in a script file/)
})
test('third 2: a setting after do, then or else is read as it is without them', () => {
  const lock = 'export RAPTOR_GATE_LOCK=D:/x; '
  for (const [c, why] of [['for i in 1; do ' + lock + BY(TWO_FILES) + '; done', /RAPTOR_GATE_LOCK is set in front of the launcher/], ['if true; then ' + lock + 'fi; ' + BY(TWO_FILES), /RAPTOR_GATE_LOCK is set in front of the launcher/],
    ['if false; then :; else ' + lock + 'fi; ' + BY(TWO_FILES), /RAPTOR_GATE_LOCK is set in front of the launcher/], ['for s in a b; do export CI=1; npx vitest run src/$s; done', /CI is set in it/], ['if true; then export CI=1; fi; ' + BY('npx vitest run'), /CI is set in it/],
    ['for s in a; do export RAPTOR_GATE_HOLDER=1; npx vitest run src/ui; done', /never typed/], ['if true; then B=main; fi; git push origin HEAD:$B', /land on main/], ['for i in 1; do B=main; done; git push origin HEAD:$B', /land on main/],
    ['if true; then eval "git push origin main"; fi', /land on main/]]) assert.match(told(c, 'Bash', world(), PORT), why, c)
})
test('third 3: what is left running is seen where the launcher stands in $( … ) or eval too', () => {
  const left = /The launcher is in front of it already, but part of it goes on in the background/, bg = "bash -c '" + TWO_FILES + " > o.txt 2>&1 &'"
  for (const [c, tool] of [['out=$(' + BY(bg) + ')'], ['echo $(' + BY("bash -c 'npm run perf &'") + ')'], ['eval "' + BARE + bg + '"'], ['$x = $(' + BY('cmd /c "start /b ' + TWO_FILES + '"') + ')', 'PowerShell']]) assert.match(told(c, tool), left, c)
  assert.match(told(BY("bash -c 'x=$(" + TWO_FILES + " > o.txt 2>&1 &)'")), left)
  assert.equal(told('out=$(' + BY(TWO_FILES) + ')'), 'let through')
})
// The guard's advice, word for word. 'third 4' holds the guard to it; 'fifth 5' follows each sentence for real, in both shells, and names
// the sentence beside the lines that follow it: new words here mean new lines there.
const ADVICE = 'Keep each check in the foreground, started by its own name: the tool itself can put the whole command in the background. Several checks go behind one launcher as one quoted command of plain words, joined with &&, so that the first to fail ends it with its code (a command it could not run as typed the launcher refuses, and that one goes in a script file); several test files written for node --test go to one node --test, which runs them side by side. A server a check needs is started in a call of its own, which the tool puts in the background, and stopped when the check has ended.'
test('third 4: only what is really left running is called so: a check may start its own server, and wait for its own parts', () => {
  const at = c => told(c, 'Bash', world(), PORT)
  for (const c of ['npm run build; npx vite preview --port 4173 & npm run smoke:tracker; kill %1', 'npm run build\nnpx vite preview --port 4173 &\nsleep 5\nnpm run perf\nkill %1', 'npx vitest run src/a.test.ts; node server.mjs & sleep 1; kill %1', TWO_FILES + '; node server.mjs & sleep 1; kill %1',
    'for f in a b; do ' + TWO_FILES + ' & P="$P $!"; done; for p in $P; do wait $p || R=1; done; exit $R', TWO_FILES + ' & p=$!; npm run build; if wait $p; then echo ok; fi', TWO_FILES + ' & p=$!; ! wait $p']) {
    assert.equal(at(BY("bash -c '" + c + "'")), 'let through', c)
    // typed without the launcher, the line this guard gives is one it lets through
    const line = WHOLE.exec(at("bash -c '" + c + "'"))?.[1].replace(/<private[^>]*>/, 'windows').replace('<what>', 'x')
    if (/node --test a|smoke|perf/.test(c)) assert.ok(line, c)
    if (line) assert.equal(at(line), 'let through', line)
  }
  for (const c of [TWO_FILES + ' & sleep 5', 'cd x && ' + TWO_FILES + ' & sleep 5', '(cd x; ' + TWO_FILES + ') & sleep 5', '(' + TWO_FILES + '; echo ok) & sleep 5', '{ ' + TWO_FILES + '; echo ok; } > log 2>&1 &', 'for f in a b; do ' + TWO_FILES + '; done > all.txt 2>&1 &', TWO_FILES + ' | tee log &'])
    assert.match(at(BY("bash -c '" + c + "'")), /part of it goes on in the background/, c)
  // the way out it names is words, never code to paste: each wording of a wait lost a result or a check somewhere ('fifth 5' follows them for real)
  const advice = at(BY("bash -c '" + TWO_FILES + " &'")).split('given back while it runs. ')[1]
  assert.equal(advice, ADVICE)
  assert.doesNotMatch(advice, /[$"'`]|wait|exit/)
})
test('fourth 1: a & leaves all it closes running, piped or joined, however deep, and nothing else', async () => {
  const { parse, leftRunning, scriptLeaves } = await import('../../raptor-port/scripts/pc-door.mjs'), at = c => told(c, 'Bash', world(), PORT)
  for (const c of ['(' + TWO_FILES + '; echo ok) 2>&1 | tee log &', '{ ' + TWO_FILES + '; echo ok; } | tee log &', 'for f in a b; do ' + TWO_FILES + '; done | tee log &', '(' + TWO_FILES + '; echo ok) && echo done &', '(' + TWO_FILES + '; wait) &', 'if true; then ' + TWO_FILES + '; fi | tee log &'])
    assert.match(at(BY("bash -c '" + c + "'")), /part of it goes on in the background/, c)
  for (const c of ['for f in a b; do ' + TWO_FILES + '; done 2>&1 | tee all.txt &', 'for f in a b; do bash -c "' + TWO_FILES + '" & done', 'x=$(' + TWO_FILES + ') &', 'eval "' + TWO_FILES + '" &']) assert.match(at(c), /part of it goes on in the background/, c)
  for (const s of ['for f in a b; do bash -c "' + TWO_FILES + '" & done\n', 'x=$(' + TWO_FILES + ') &\n', '(' + TWO_FILES + '; echo) | tee log &\n']) assert.equal(scriptLeaves(s, 'x.sh'), true, s)
  for (const s of [TWO_FILES + ' &\nwait\n', 'node server.mjs &\n' + TWO_FILES + '\n']) assert.equal(scriptLeaves(s, 'x.sh'), false, s)
  const left = c => { const s = parse(c, 'Bash'), l = leftRunning(s); return s.filter((_, i) => l.has(i)).map(x => x.w[0]).join() }
  for (const [c, want] of [['T; { echo; } &', 'echo'], ['T && (echo &)', 'echo'], ['X; if A; then T; fi &', 'A,T,fi'], ['X && { T; }; B &', 'B'], ['X; { T; } && B &', 'T,B'], ['(T; wait) &', 'T,wait'], ['(A; B) | (C; D) &', 'A,B,C,D'], ['X && Y & Z', 'X,Y'], ['U & (T; wait; V) &', 'U,T,wait,V'], ['if A; then echo fi; T; fi &', 'A,echo,T,fi'], ['T & p=$!; wait $p', ''],
    // behind `time` a group is a group still, and a quoted word closes nothing (chat 568)
    ['time for f in a; do T; done &', 'for,T,done'], ['time { T; echo ok; } &', 'T,echo'], ['time if A; then T; fi &', 'A,T,fi'], ['for f in a b; do "done"; T; done &', 'for,done,T,done'], ['if A; then "fi"; T; fi &', 'A,fi,T,fi']]) assert.equal(left(c), want, c)
  for (const c of ['time for f in a b; do ' + TWO_FILES + '; done &', 'time { ' + TWO_FILES + '; echo ok; } &', 'time if ' + TWO_FILES + '; then echo ok; fi &']) assert.match(at(BY("bash -c '" + c + "'")), /part of it goes on in the background/, c)
  assert.equal(scriptLeaves('time for i in 1 2; do ' + TWO_FILES + '; done &\n', 'x.sh'), true)
  // typed, it is told to change that first, never to put it in a script file that would leave it running
  assert.match(at('time for i in 1 2 3; do ' + TWO_FILES + '; done > log 2>&1 &'), /First change the command: in "node --test [^"]*": part of it goes on in the background/)
})
test('fourth 2: a step right after a brace is read, whatever joins it, in both shells', () => {
  // each gets the answer its place calls for: the launcher in front of the step, or for a loop the script file ("not let through" passed on the wrong one)
  const INSIDE = /change nothing else:\n[^\n]*(?:if|!|\{) node "[^"]+" exec "claude\/job — <what>" -- node --test a\.test\.mjs b\.test\.mjs/
  const LOOPED = /it stands in a loop[^]*Put the command in a script file: [^]*exec "claude\/job — <what>" -- (?:bash "<the file>"|"<the file>\.ps1")$/
  for (const [c, want] of [['run() { if ' + TWO_FILES + '; then echo x; fi; }; run', INSIDE], ['{ ! ' + TWO_FILES + '; }', INSIDE], ['f() { while ! ' + TWO_FILES + '; do sleep 1; done; }', LOOPED]]) assert.match(told(c), want, c)
  for (const c of ['if ($?) { echo a } else { ' + TWO_FILES + ' }', 'if ($?) { echo a; } else { ' + TWO_FILES + ' }', 'try { ' + TWO_FILES + ' } catch { }']) assert.match(told(c, 'PowerShell'), INSIDE, c)
  for (const c of ['1..3 | % { ' + TWO_FILES + ' }', 'foreach ($f in 1,2) { ' + TWO_FILES + ' }']) assert.match(told(c, 'PowerShell'), LOOPED, c)
  // braces that are no block stay part of their word
  assert.match(told('$B = "main"; git push origin "HEAD:${B}"', 'PowerShell'), /land on main/)
  for (const c of ['$h = @{a=1}; git stash apply "stash@{0}"', 'Get-ChildItem | ForEach-Object { $_.Name }', 'if ($?) { node --test a.test.mjs } else { echo no }']) assert.equal(told(c, 'PowerShell'), 'let through', c)
})
// ---- the fifth design (chat 568, D4340): "fifth <what>", each first shown failing. What a step stands in is said once, by `parse`, for both
// shells; the folder goes back as the shell takes it back; the advice is words, never code ----
test('fifth 1: a folder step is taken back where the shell takes it back, so a push after it is judged where it runs', () => {
  // the typed folder's branch tracks main (the 17 Oct slip); the other worktrees' do not. The stand-in must ask which folder: one that does not sees nothing.
  const safe = cwd => /other|third/.test(cwd ?? ''), w = { ...TRACKS_MAIN, branch: cwd => safe(cwd) ? 'claude/other' : 'claude/job', config: (cwd, k) => safe(cwd) ? null : TRACKS_MAIN.config(cwd, k) }
  for (const [c, tool] of [['(cd ../other && git log -1); git push'], ['pushd ../other; git log -1; popd; git push'], ['cd ../other && git log -1; cd -; git push'], ['(cd ../other; (cd deeper; ls)); git push'],
    // two hops, two folders kept, a ( … ) in a ( … )
    ['cd ../other; cd ../one; cd ../third; cd -; git push'], ['pushd ../other; pushd ../third; popd; popd; git push'], ['(cd ../other; (cd ../third; ls)); git push'],
    // what a ( … ) did to the folder before it and to the kept ones ends with it (chat 568's last edges)
    ['cd ../other && (cd raptor-port && ls) && cd - && git push'], ['pushd ../other; (pushd ../third; ls); popd; git push'], ['pushd ../other; (popd; ls); popd; git push'],
    ['try { Push-Location ../other; git log -1 } finally { Pop-Location }; git push', 'PowerShell'], ['if (Test-Path ../other) { Push-Location ../other; git log -1; Pop-Location }; git push', 'PowerShell']])
    assert.match(told(c, tool, w, '/repo/one'), /would land on main/, c)
  // a push that really runs in the other folder still goes
  for (const [c, tool] of [['cd ../other && git push'], ['(cd ../other && git push)'], ['pushd ../other; git push; popd'], ['{ cd ../other; }; git push'], ['cd ../other; cd -; cd -; git push'], ['(cd ../other; (cd deeper; ls); git push)'],
    // the folder before the last hop, the newest folder kept, the inner ( … ) giving back the outer one's folder
    ['cd ../other; cd ../third; cd ../one; cd -; git push'], ['pushd ../other; pushd ../one; popd; git push'], ['(cd ../other; (cd ../one; ls); git push)'],
    // popd is a move in Bash: `cd -` comes back from it
    ['pushd ../other; popd; cd -; git push'],
    ['Push-Location ../other; git push', 'PowerShell'], ['if ($x) { Set-Location ../other }; git push', 'PowerShell']]) assert.equal(told(c, tool, w, '/repo/one'), 'let through', c)
  // Windows PowerShell has no `cd -`: it says so and stays, so the push runs where the step before left it
  assert.match(told('cd ../one; git log -1; cd -; git push', 'PowerShell', w, '/repo/other'), /would land on main/)
  assert.equal(told('cd ../third; git log -1; cd -; git push', 'PowerShell', w, '/repo/one'), 'let through')
})
test('sixth 1: a folder is followed for a push only where it is written out in plain letters; from any other folder step on, a push that leans on its folder is told to name its branch', () => {
  const safe = cwd => /other/.test(cwd ?? ''), w = { ...TRACKS_MAIN, branch: cwd => safe(cwd) ? 'claude/other' : 'claude/job', config: (cwd, k) => safe(cwd) ? null : TRACKS_MAIN.config(cwd, k) }
  const LOST = /refused — where this push lands cannot be read\.\nWhy: this guard cannot tell which folder it runs in \("[^\n]*": [^\n]+\), and [^\n]+\.\nName the branch, which is right in any folder:\n {2}git push origin HEAD:refs\/heads\/<this branch>$/
  // plain letters are followed, both ways round, in both shells
  for (const [c, tool] of [['cd /repo/one && git push'], ['git -C /repo/one push'], ['cd ../x; cd /repo/one; git push'], ['Set-Location -ErrorAction Stop /repo/one; git push', 'PowerShell'], ['Push-Location -ea Stop -Path /repo/one; git push', 'PowerShell']])
    assert.match(told(c, tool, w, '/repo/other'), /would land on main/, c)
  for (const [c, tool] of [['cd /repo/other && git push'], ['git -C /repo/other push'], ['Set-Location -ErrorAction Stop /repo/other; git push', 'PowerShell']]) assert.equal(told(c, tool, w, '/repo/one'), 'let through', c)
  // THE FAMILY. Every way a name comes to hold a folder (SET) by every way a push leans on a folder that is not written out (USE), typed
  // in either folder: none is believed, whatever the name held before. The first row of each SET is one the guard could read, on purpose:
  // one rule, and no reading that can fall behind the shell.
  const SET = { Bash: ['W=/repo/other; ', 'W=/repo/one; W=/repo/other; ', 'W=/repo; W+=/other; ', 'W=/repo/other; unset W; ', 'W=/repo/other; read W < f; ', 'W=/repo/other; for W in /repo/one; do :; done; ', 'W=/repo/one; (W=/repo/other; ls); ',
      'W=/repo/one; [ -d none ] && W=/repo/other; ', 'W=/repo/one; if [ -d none ]; then W=/repo/other; fi; ', 'W=$(git rev-parse --show-toplevel); ', 'export W=/repo/other; ', ''],
    PowerShell: ["$w = '/repo/other'; ", "$w = '/repo'; $w = Join-Path $w 'other'; ", "$w = '/repo'; $w += '/other'; ", "$w = '/repo/one'; if (Test-Path none) { $w = '/repo/other' }; ", '$w = (git rev-parse --show-toplevel); ', '$w = Get-Location; ', "[string]$w = '/repo/other'; ", ''] }
  const USE = { Bash: ['cd "$W" && git push', 'cd $W; git push', 'cd ${W} && git push', 'cd "${W%/}" && git push', 'cd "${W:-/repo/other}" && git push', 'git -C "$W" push', 'pushd "$W" && git push origin HEAD', 'cd "$W" && cd .. && git push', 'cd "$W/.." && git push',
      "bash -c 'cd \"$W\" && git push'", "bash -c 'git -C \"$W\" push'", 'cd "$PWD" && git push', 'cd "$HOME/x" && git push', 'cd "$(git rev-parse --git-common-dir)/.." && git push', 'cd `pwd` && git push'],
    PowerShell: ['Set-Location $w; git push', 'git -C $w push', 'Push-Location $w; git push origin HEAD', 'Set-Location $w; Set-Location ..; git push', "Set-Location (Join-Path $w 'x'); git push", 'Set-Location "$w\\.."; git push', 'Set-Location $env:WT; git push', 'Set-Location $PWD; git push',
      'Set-Location (git rev-parse --show-toplevel); git push'] }
  for (const tool of ['Bash', 'PowerShell']) for (const set of SET[tool]) for (const use of USE[tool]) for (const from of ['/repo/one', '/repo/other']) {
    assert.match(told(set + use, tool, w, from), LOST, tool + ' in ' + from + ': ' + set + use)
    // and the way out the answer gives is right in any folder
    assert.equal(told(set + use.replace(/push( origin HEAD)?('?)$/, 'push origin HEAD:refs/heads/claude/x$2'), tool, w, from), 'let through', tool + ' in ' + from + ', the branch named: ' + set + use)
  }
  // A folder this guard cannot see. The step may fail and the shell stay; the command itself may have made it; it may be a name only the
  // shell can read (a *, a {…}, Git Bash's own /tmp). One rule: it is not known, so a push that leans on it names its branch.
  const gone = { ...w, there: cwd => !/gone|[*{?]|^\/tmp/.test(cwd) }
  for (const [c, tool] of [['cd ../gone; git push'], ['cd ../gone 2>/dev/null; git push'], ['cd ../gone || true; git push'], ['pushd ../gone; git push; popd'], ['cd ../gone\ngit push'], ['cd ../gone && git push'], ['cd ../gone && ls; cd ..; git push'], ['git -C ../gone push'],
    ['Set-Location ../gone; git push', 'PowerShell'], ['mkdir ../gone && cd ../gone && git push -u origin HEAD'], ['git worktree add ../gone; cd ../gone; git push'], ['cd ../o*; git push'], ['cd ../{other,x}; git push'], ['Set-Location ../*ther; git push', 'PowerShell'],
    ['cd /tmp/clone; git push'], ['cd /tmp/clone\ngit push origin HEAD'], ['cd /tmp/clone && git push']]) for (const from of ['/repo/one', '/repo/other']) {
    assert.match(told(c, tool, gone, from), LOST, c)
    assert.equal(told(c.replace(/push( -u)?( origin HEAD)?(; popd)?$/, 'push origin HEAD:refs/heads/claude/x$3'), tool, gone, from), 'let through', c)
  }
  // the folder --in gives the launcher is the one its command runs in, quoted or not, and known again where it is written out whole
  const IN = f => 'node "D:/x/raptor-port/scripts/gatelock.mjs" exec "claude/job — y" --in ' + f + ' -- '
  for (const q of ['git push', '"node -v && git push"']) {
    for (const lead of ['', 'cd "$WT"; ']) { assert.match(told(lead + IN('/repo/one') + q, 'Bash', w, '/repo/other'), /would land on main/, q); assert.doesNotMatch(told(lead + IN('/repo/other') + q, 'Bash', w, '/repo/one'), /land/, q) }
    for (const f of ['"$WT"', '"$WT/.."']) assert.match(told(IN(f) + q, 'Bash', w, '/repo/other'), LOST, f + q)
    // …and with no --in it is the one the launcher is typed in
    assert.doesNotMatch(told(IN('x').replace('--in x ', '') + q, 'Bash', w, '/repo/other'), /land/, q); assert.match(told(IN('x').replace('--in x ', '') + q, 'Bash', w, '/repo/one'), /would land on main/, q)
  }
  // known again at a folder written out whole, and where a ( … ) ends; a push that sends nothing is not asked
  for (const c of ['cd "$WT"; cd /repo/other; git push', 'cd "$WT"; git -C /repo/other push', 'cd "$WT" && git push --dry-run', '(cd "$WT" && ls); git push', 'pushd "$WT"; popd; git push']) assert.equal(told(c, 'Bash', w, '/repo/other'), 'let through', c)
  for (const c of ['(cd "$WT" && ls); git push', 'cd "$WT"; cd /repo/one; git push']) assert.match(told(c, 'Bash', w, '/repo/one'), /would land on main/, c)
  // the rows of the test this one replaces that the tables above do not hold word for word: none is lost
  for (const [c, tool] of [['for d in a b; do cd "$d" && git push; done'], ['git -C "$WT" push -u origin HEAD'], ['cd "$(git rev-parse --show-toplevel)" && git push'], ['git -C $env:WT push', 'PowerShell']])
    for (const from of ['/repo/one', '/repo/other']) assert.match(told(c, tool, w, from), LOST, c)
  for (const c of ['cd "$WT" && git push origin HEAD:refs/heads/claude/x', 'git -C "$WT" push origin claude/x']) assert.equal(told(c, 'Bash', w, '/repo/one'), 'let through', c)
  // what it lost goes with the folder: back to an unknown one is unknown still
  // (W holds a value the guard can fill in, so nothing but what was lost speaks here: no $ is left in the folder's own name)
  for (const c of ['cd "$W"; cd /repo/other; cd -; git push', 'pushd "$W"; pushd /repo/other; popd; git push', 'cd "$W"; git -C x push', 'cd "$W"; bash -c "git push"', '(cd "$W"; git push)', 'cd "$W"; (ls); git push']) assert.match(told('W=/repo/other; read W < f; ' + c, 'Bash', w, '/repo/other'), LOST, c)
  for (const c of ['cd "$WT"; cd /repo/other; cd -; git push', 'pushd "$WT"; pushd /repo/other; popd; git push', 'cd "$WT"; bash -c "git push"', 'cd "$WT"; bash -c "cd raptor-port && git push"']) assert.match(told(c, 'Bash', w, '/repo/other'), LOST, c)
  // …into a shell the command starts too, where the guessed folder's own name shows nothing (PowerShell's ( … ) leaves no $ in it)
  assert.match(told("Set-Location (Join-Path $a 'b'); powershell -Command \"git push\"", 'PowerShell', w, '/repo/other'), LOST)
})
test('sixth 2: the real folder reader is what tells a folder that is there from one that is not', t => {
  const dir = mkdtempSync(join(tmpdir(), 'pg-there-')); t.after(() => rmSync(dir, { recursive: true, force: true })); mkdirSync(join(dir, 'in'))
  assert.deepEqual([realDeps.there(dir), realDeps.there(join(dir, 'none'))], [true, false])
  const safe = cwd => /[\\/]in$/.test(cwd ?? ''), w = { ...TRACKS_MAIN, there: realDeps.there, branch: cwd => safe(cwd) ? 'claude/other' : 'claude/job', config: (cwd, k) => safe(cwd) ? null : TRACKS_MAIN.config(cwd, k) }
  assert.equal(told('cd in && git push', 'Bash', w, dir), 'let through')
  for (const c of ['cd none; git push', 'cd none && git push', 'bash -c "cd none; git push"']) for (const from of [dir, join(dir, 'in')])
    assert.match(told(c, 'Bash', w, from), /where this push lands cannot be read\.\nWhy: this guard cannot tell which folder it runs in \("cd none": no such folder can be seen from here now\)/, c)
})
test('sixth 3: an install in a folder the same command has just made is that folder\'s, never sent to the app\'s own packages', () => {
  const w = { ...world(), top: () => '/repo', hasPC: () => true, there: cwd => !/scratch/.test(cwd) }, from = '/repo/raptor-port'
  for (const [c, tool] of [['mkdir -p ../../scratch\ncd ../../scratch\nnpm init -y\nnpm install jsdom'], ['mkdir /scratch; cd /scratch; npm install jsdom'], ['git clone x /scratch; cd /scratch; npm ci'], ['mkdir /scratch && cd /scratch && npm install jsdom'],
    ['mkdir /scratch; Set-Location /scratch; npm install jsdom', 'PowerShell']]) assert.equal(told(c, tool, w, from), 'let through', c)
  for (const c of ['npm ci', 'cd /scratch; cd /repo/raptor-port; npm ci']) assert.match(told(c, 'Bash', w, from), /INSTALL GUARD/, c)
})
test('sixth 4: after a folder step that may have failed, a heavy script is looked for where the shell would still stand too', t => {
  const dir = mkdtempSync(join(tmpdir(), 'pg-stood-')), port = join(dir, 'raptor-port'); t.after(() => rmSync(dir, { recursive: true, force: true }))
  mkdirSync(join(port, 'scripts'), { recursive: true }); mkdirSync(join(port, 'e2e'))
  const heavy = 'node --test a.test.mjs b.test.mjs\n'; for (const f of ['all.sh', 'raptor-port/scripts/all.sh', 'raptor-port/e2e/all.sh']) writeFileSync(join(dir, f), heavy)
  writeFileSync(join(port, 'light.sh'), 'git status -sb\n')
  const w = { ...world(), there: realDeps.there }
  // the chat stands in raptor-port already and types the step again: it fails, the shell stays, the script runs
  for (const [c, tool] of [['cd raptor-port 2>/dev/null; bash scripts/all.sh'], ['cd raptor-port\nbash scripts/all.sh'], ['cd raptor-port || true; ./scripts/all.sh'], ['cd raptor-port; cat scripts/all.sh | bash'], ['cd raptor-port; bash -c "bash scripts/all.sh"'], ['(cd raptor-port; bash scripts/all.sh)'],
    ['cd raptor-port; cd ..; bash all.sh'], ['cd raptor-port; cd e2e; bash all.sh'], ['pushd raptor-port; pushd e2e; popd; bash scripts/all.sh'], ['cd raptor-port; cd e2e; cd -; bash scripts/all.sh'], ['cd raptor-port; (cd "' + dir.replace(/\\/g, '/') + '" && ls); bash scripts/all.sh'], ['Set-Location raptor-port; bash scripts/all.sh', 'PowerShell']])
    assert.match(told(c, tool, w, port), /LOCK GUARD/, c)
  // what the answer says is asked in both folders too: a loop that leaves its checks running is told so, never sent to a file as it is
  for (const lead of ['', 'cd raptor-port; ']) assert.match(told(lead + 'for t in 1 2; do bash scripts/all.sh & done', 'Bash', w, port), /First change the command[^]*goes on in the background/, lead)
  // once a folder written out whole is stood in, the old one is no guess any more; and a light script stays light
  for (const c of ['cd raptor-port; cd "' + dir.replace(/\\/g, '/') + '"; bash scripts/all.sh', 'cd raptor-port; bash light.sh', 'cd raptor-port; bash none.sh']) assert.equal(told(c, 'Bash', w, port), 'let through', c)
})
test('fifth 2: a loop is a loop in PowerShell too, however it is written: the whole of it goes in a script file', () => {
  const LOOPED = /it stands in a loop[^]*Put the command in a script file: [^]*exec "claude\/job — <what>" -- "<the file>\.ps1"$/
  for (const c of ['foreach ($i in 1..4) { ' + TWO_FILES + ' }', '1..4 | ForEach-Object { ' + TWO_FILES + ' }', 'for ($i=0; $i -lt 3; $i++) { ' + TWO_FILES + ' }', 'while ($true) { ' + TWO_FILES + '; if ($LASTEXITCODE) { break } }', 'do { ' + TWO_FILES + ' } while ($LASTEXITCODE)',
    'foreach ($i in 1..4)\n{\n  ' + TWO_FILES + '\n}', '$files.ForEach({ ' + TWO_FILES + ' })', '$r = foreach ($i in 1..4) { ' + TWO_FILES + ' }', "foreach ($f in 'a.test.mjs','b.test.mjs') { node --test $f }", 'Get-ChildItem *.test.mjs | ForEach-Object { node --test $_.FullName }'])
    assert.match(told(c, 'PowerShell'), LOOPED, c)
  // what only follows a loop, or stands in another block, gets its line
  for (const c of ['foreach ($i in 1..2) { echo $i }; ' + TWO_FILES, '1..3 | % { echo $_ }; & { ' + TWO_FILES + ' }', 'Measure-Command { ' + TWO_FILES + ' }', 'switch ($a) { 1 { ' + TWO_FILES + ' } }',
    // a word that only looks like a loop's: the remainder sign, a quoted word, a word inside ( … ), the statement before (chat 568's last edges)
    '$n = 5; if ($n % 2) { ' + TWO_FILES + ' }', 'if ($n % 7 -eq 0) { ' + TWO_FILES + ' }', "if ($name -eq 'do') { " + TWO_FILES + ' }', "if ($mode -match 'for') { " + TWO_FILES + ' }', 'if (Get-Alias foreach) { ' + TWO_FILES + ' }', "switch -Regex ($x) { 'for' { " + TWO_FILES + ' } }',
    'do { echo x } while ($false); try{ ' + TWO_FILES + ' } finally { echo y }', 'do { echo x } while ($false); & { ' + TWO_FILES + ' }', '1..3 | % { }; & { ' + TWO_FILES + ' }']) assert.match(told(c, 'PowerShell'), WHOLE, c)
  // and a loop stays one behind a name, a label, a ( … ) holding a block of its own, and a line end
  for (const c of ['$r = 1..3 | % { ' + TWO_FILES + ' }', ':outer foreach ($i in 1..2) { ' + TWO_FILES + ' }', 'foreach ($x in (Get-ChildItem | Where-Object { $_.Name })) { ' + TWO_FILES + ' }', 'do\n{\n  ' + TWO_FILES + '\n}\nwhile ($x)', 'while ($x) { echo a }\nwhile ($y) { ' + TWO_FILES + ' }'])
    assert.match(told(c, 'PowerShell'), LOOPED, c)
  // THE FAMILY: every loop word by every way of standing in a bracket is a loop still (chat 568's third design)
  for (const loop of ['foreach ($i in 1..3) { T }', '1..3 | ForEach-Object { T }', '1..3 | % { T }', 'for ($i = 0; $i -lt 3; $i++) { T }', 'while ($x) { T }', 'do { T } while ($x)', '$a.ForEach({ T })', 'foreach($i in 1..3){ T }'])
    for (const around of ['$r = @(L)', '$r = (L)', '(L) | Select-String fail', '(Measure-Command { L }).TotalSeconds', 'if ((L) -contains 1) { exit 1 }', '$r = @(@(L))', '$r = @($s = L)', 'L'])
      assert.match(told(around.replace('L', () => loop.replace('T', () => TWO_FILES)), 'PowerShell'), LOOPED, around + ' / ' + loop)
  // and a bracket makes no loop of what is none
  for (const c of ['$r = @(if ($n % 2) { ' + TWO_FILES + ' })', '(Measure-Command { ' + TWO_FILES + ' }).TotalSeconds', '$r = @(1..3 | % { echo $_ }); ' + TWO_FILES, '$r = (Get-Alias foreach); if ($r) { ' + TWO_FILES + ' }',
    'if (@(foreach ($i in 1..2) { $i }).Count) { ' + TWO_FILES + ' }']) assert.match(told(c, 'PowerShell'), WHOLE, c)
  // Bash's other two loops
  for (const c of ['until ' + TWO_FILES + '; do sleep 5; done', 'select f in a b; do ' + TWO_FILES + '; done']) assert.match(told(c), /it stands in a loop[^]*Put the command in a script file: [^]*-- bash "<the file>"$/, c)
  // the script file ends as its last turn did, and the answer says so ('fifth 5' shows it for real)
  for (const [c, tool] of [['for f in a b; do ' + TWO_FILES + '; done'], ['foreach ($i in 1..4) { ' + TWO_FILES + ' }', 'PowerShell']])
    assert.match(told(c, tool), /lost among the others\. Put the command in a script file: its first line\n[^\n]*\nthen your whole command exactly as you typed it\. Typed so, a loop ends as its last turn did: where an earlier turn's failure must count, keep each turn's result in the file and end it as failed\. In the background/, c)
  // an answer that is no loop's says nothing of turns
  assert.doesNotMatch(told("eval '" + TWO_FILES + "'"), /a loop ends as/)
})
test('fifth 3: a PowerShell brace joined to its word opens a block all the same, and @{ and ${ stay part of theirs', () => {
  const LOOPED = /it stands in a loop[^]*Put the command in a script file/
  for (const [c, want] of [['1..3 | %{ ' + TWO_FILES + ' }', LOOPED], ['1..3|%{ ' + TWO_FILES + ' }', LOOPED], ['ForEach-Object{ ' + TWO_FILES + ' }', LOOPED], ['do{ ' + TWO_FILES + ' } while ($x)', LOOPED], ['try{ ' + TWO_FILES + ' }catch{ }', WHOLE],
    ['if ($?) { echo a }else{ ' + TWO_FILES + ' }', WHOLE], ['switch($a){1{' + TWO_FILES + '}}', WHOLE], ['if ($?) { echo a } else{git push origin main}', /would land on main/], ['try{git push origin main}catch{}', /would land on main/],
    ['try{ git push origin main}catch{}', /would land on main/], ['%{git push origin main}', /would land on main/], ["try{ $env:RAPTOR_GATE_HOLDER='x' }catch{}; npx vitest run src/ui", /never typed/]]) assert.match(told(c, 'PowerShell'), want, c)
  assert.match(told('if ($?) { echo x }else{git push}', 'PowerShell', TRACKS_MAIN), /would land on main/)
  for (const c of ['$B = "main"; git push origin HEAD:${B}', 'git push origin HEAD@{1}:main']) assert.match(told(c, 'PowerShell'), /would land on main/, c)
  for (const c of ['git stash apply stash@{0}', 'git diff HEAD@{1} -- x', '${env:CI} = 1; npm run build', "Get-CimInstance Win32_Process | Select-Object ProcessId, @{n='cmd';e={$_.CommandLine.Substring(0,80)}} | Format-Table"]) assert.equal(told(c, 'PowerShell'), 'let through', c)
})
test('fifth 4: a launcher sent to the background stays, in a script file too, unless its shell stands in another hold', () => {
  const LOOPED = 'for f in a b; do node --test "$f.test.mjs" "$f.2.test.mjs"; done'
  // the other step's launcher holds the PC for as long as its check runs: no reason to refuse the script file
  assert.match(told(LOOPED + '; ' + BY(TWO_FILES) + ' &'), /Put the command in a script file/)
  // inside another launcher's hold the same & gives the PC back while the check runs (it is `left` that carries this: a step left running
  // counts as one a script file would leave, so no break of `leaves` alone shows here)
  assert.match(told(LOOPED + '; ' + BY("bash -c '" + BARE + TWO_FILES + " &'")), /First change the command: in "node --test [^"]*": part of it goes on in the background/)
})
test('fifth 5: each sentence of the advice, followed for real in both shells, ends as failed where a check failed, first or last, and leaves nothing running', { timeout: 140_000 }, async t => {
  const { spawn } = require_('node:child_process'), fs = require_('node:fs'), G = join(PORT, 'scripts/gatelock.mjs').replace(/\\/g, '/')
  const L = 'node "' + G + '" exec "claude/job — y" --why windows -- ', B = 'node --test bad.test.mjs ok.test.mjs', S = 'node --test slow.test.mjs ok.test.mjs'
  // The sentences the lines below follow. Where the guard's words change, 'third 4' fails first and this fails here: its lines are then
  // written again from the new words, never left as they were.
  const JOINED = 'Several checks go behind one launcher as one quoted command of plain words, joined with &&, so that the first to fail ends it with its code (a command it could not run as typed the launcher refuses, and that one goes in a script file)', ONE = 'several test files written for node --test go to one node --test, which runs them side by side',
    SERVER = 'A server a check needs is started in a call of its own, which the tool puts in the background, and stopped when the check has ended', LOOP = 'Typed so, a loop ends as its last turn did: where an earlier turn\'s failure must count, keep each turn\'s result in the file and end it as failed'
  for (const said of [JOINED, ONE, SERVER]) assert.ok(ADVICE.includes(said), said)
  for (const [c, tool] of [['for f in a b; do ' + B + '; done', 'Bash'], ['foreach ($f in 1, 2) { ' + B + ' }', 'PowerShell']]) assert.ok(told(c, tool).includes(LOOP), c)
  /* One call as the tool makes it, in a shell of its own. `code`: how it must end; `mark`: whether the slow check ran to its end before the call came back
     (true), or never started (false); `server`: one started first in a call of its own, still up when the check's call ends, then stopped. */
  async function one([shell, line, code, mark, server, says]) {
    const dir = scripts(t, { 'bad.test.mjs': "import { test } from 'node:test'\ntest('bad', () => { throw Error('fails') })\n", 'ok.test.mjs': "import { test } from 'node:test'\ntest('ok', () => {})\n",
      'slow.test.mjs': "import { test } from 'node:test'\nimport fs from 'node:fs'\ntest('slow', async () => { await new Promise(r => setTimeout(r, 3000)); fs.writeFileSync(process.env.MARK, '') })\n", 'server.mjs': 'setInterval(() => {}, 1000)\n',
      // a loop as it is typed, and the same with each turn's result kept
      // a test with a name of two words, and the two script files the launcher's refusal sends such a check to
      'named.test.mjs': "import { test } from 'node:test'\ntest('bad one', () => { throw Error('fails') })\ntest('good one', () => {})\n",
      'named.sh': "node --test --test-name-pattern 'bad one' named.test.mjs ok.test.mjs &&\nnode --test slow.test.mjs ok.test.mjs\n",
      'named.ps1': 'node --test --test-name-pattern "bad one" named.test.mjs ok.test.mjs\nif ($LASTEXITCODE) { exit $LASTEXITCODE }\nnode --test slow.test.mjs ok.test.mjs\n',
      'loop.sh': 'for f in bad slow; do node --test $f.test.mjs ok.test.mjs; done\n', 'kept.sh': 'R=0; for f in bad slow; do node --test $f.test.mjs ok.test.mjs || R=1; done; exit $R\n',
      'loop.ps1': "foreach ($f in 'bad', 'slow') { node --test \"$f.test.mjs\" ok.test.mjs }\n", 'kept.ps1': "$r = 0; foreach ($f in 'bad', 'slow') { node --test \"$f.test.mjs\" ok.test.mjs; if ($LASTEXITCODE) { $r = 1 } }; exit $r\n" }), box = scripts(t, {})
    const env = { ...process.env, MARK: join(box, 'mark'), PC_WAIT_MS: '30000', RAPTOR_GATE_LOCK: join(box, 'lock'), RAPTOR_PC_RECORD: join(box, 'record'), RAPTOR_GATE_HISTORY: join(box, 'history') }
    for (const k of ['CI', 'RAPTOR_GATE_HOLDER', 'NODE_TEST_CONTEXT', 'NODE_OPTIONS', 'RAPTOR_LIGHT_TICKET']) delete env[k]
    assert.equal(told(line, shell, world(), dir), 'let through', line)
    if (server) assert.equal(told('node server.mjs', shell, world(), dir), 'let through')
    const up = server && spawn(process.execPath, ['server.mjs'], { cwd: dir, env, windowsHide: true, stdio: 'ignore' })
    const p = shell === 'Bash' ? spawn('bash', ['-c', line], { cwd: dir, env, windowsHide: true }) : spawn('powershell', ['-NoProfile', '-Command', line + '; exit $LASTEXITCODE'], { cwd: dir, env, windowsHide: true })
    let out = ''
    for (const s of [p.stdout, p.stderr]) s.on('data', d => { out += d })
    const got = await new Promise(res => p.on('close', res)), alive = up && up.exitCode === null && up.signalCode === null
    if (up) { const ended = new Promise(res => up.on('close', res)); up.kill(); await ended }
    assert.deepEqual([got, fs.existsSync(env.MARK), !!alive], [code, mark, !!server], shell + ': ' + line + '\n' + out)
    if (says) assert.match(out, says, shell + ': ' + line)
  }
  const Q = (a, b) => L + '"' + a + ' && ' + b + '"'
  // a check that names a test of two words, in the quotes `q`; what the launcher says to a quoted command it will not run, and to one that arrived in pieces
  const NAMED = q => 'node --test --test-name-pattern ' + q + 'bad one' + q + ' named.test.mjs ok.test.mjs', REFUSED = /gatelock: a quoted command line is run by the system's own shell[^]*Put the command in a script file[^]*Nothing ran\.\r?\ngatelock: NOT RUN/
  const PIECES = /gatelock: the command after "--" arrived as \d+ words, and the first [^]* holds a space and is no program here[^]*Windows PowerShell[^]*Nothing ran\./
  const both = [
    // ONE: several files to one node --test, the failing one first and last
    [L + 'node --test bad.test.mjs slow.test.mjs ok.test.mjs', 1, true], [L + 'node --test slow.test.mjs ok.test.mjs bad.test.mjs', 1, true],
    // JOINED: one launcher, one quoted command, the same words in both shells (the system's own shell reads the &&, so Windows PowerShell, which has none, need not)
    [Q(B, S), 1, false, false, /gatelock: released \(the command exited 1\)/], [Q(S, B), 1, true], [Q(S, 'node --test ok.test.mjs'), 0, true, false, /gatelock: released \(the command exited 0\)/],
    // …and a quoted command the system's own shell would read otherwise than it was typed is refused before anything runs: the name of a
    // test in ' ', a line end, a pipe on a check. None of the three starts the slow check, and all three end as failed.
    [Q(NAMED("'"), S), 2, false, false, REFUSED], [L + '"' + S + '\n&& ' + B + '"', 2, false, false, REFUSED], [Q(B + ' 2>&1 | tail -4', S), 2, false, false, REFUSED],
    // what the refusal says to do with the pipe, done: the check's output to a file
    [Q(B + ' > b.log 2>&1', S), 1, false],
    // SERVER: the check's call ends as the check did while the server is still up, and nothing holds the call open
    [L + B, 1, false, true], [L + S, 0, true, true]]
  // JOINED, as Bash also writes it: a launcher each, and each one's output in a file of its own (the habit that hid the launcher's own line)
  const bash = [[L + B + ' > a.log 2>&1 && ' + L + S + ' > b.log 2>&1', 1, false], [L + S + ' > a.log 2>&1 && ' + L + B + ' > b.log 2>&1', 1, true],
    // LOOP: as typed the file ends as its last turn did, though its first turn failed; with each turn's result kept it ends as failed
    [L + 'bash loop.sh', 0, true], [L + 'bash kept.sh', 1, true],
    // the named test: in a script file, as the refusal says; and in " " inside ' ', which every shell reads alike
    [L + 'bash named.sh', 1, false], [L + "'" + NAMED('"') + ' && ' + S + "'", 1, false]]
  // Windows PowerShell takes the " " out of a quoted command on its way to the launcher: it arrives in pieces, and the launcher says so
  const ps = [[L + './loop.ps1', 0, true], [L + './kept.ps1', 1, true], [L + './named.ps1', 1, false], [L + "'" + NAMED('"') + ' && ' + S + "'", 2, false, false, PIECES]]
  const left = [...both.map(l => ['Bash', ...l]), ...bash.map(l => ['Bash', ...l]), ...(process.platform === 'win32' ? [...both, ...ps].map(l => ['PowerShell', ...l]) : [])]
  await Promise.all(Array.from({ length: 4 }, async () => { while (left.length) await one(left.shift()) }))
})
test('read 2.3: in a folder with no branch the chat is told to fill that in too', () => {
  assert.match(told(TWO_FILES, 'Bash', { ...world(), branch: () => null }), /Fill in <branch> \([^)]+\) and <what>; change nothing else:\n[^]*exec "<branch> — <what>"/)
  assert.match(told(TWO_FILES), /\. Fill in <what>; change nothing else/)
})
test('read 2.5: node tests are seen where PowerShell keeps what they say, and behind a shell\'s joined letters', () => {
  for (const c of ['$r = ' + TWO_FILES, '$null = ' + TWO_FILES, '$r= ' + TWO_FILES, '[void](' + TWO_FILES + ')']) {
    const text = WHOLE.exec(told(c, 'PowerShell'))?.[1]
    assert.ok(text, c)
    assert.equal(text.replace(/^[^;]+; /, '').replace(FRONT, ''), c)
    assert.match(text, /-- node --test/, c)
  }
  for (const c of ['bash -ec "' + TWO_FILES + '"', 'bash -xc "' + TWO_FILES + '"', 'sh -euc "' + TWO_FILES + '"', 'bash -o pipefail -ec "' + TWO_FILES + '"']) assert.match(told(c), WHOLE, c)
  assert.match(told("bash -ec 'git push origin main'"), /land on main/)
  for (const c of ["$b = 'main'; npm run build", '$r = node --test a.test.mjs', "$f = 'x.ps1'"]) assert.equal(told(c, 'PowerShell'), 'let through', c)
  for (const c of ['bash x.sh -c "' + TWO_FILES + '"', 'bash -x x.sh']) assert.equal(told(c), 'let through', c)
})
test('read 2.6: a watch flag, a test\'s name and a file only checked are what they are', () => {
  const lock = { owner: 'claude/other — e2e\nstarted: ' + new Date().toISOString() + '\nholder-pid: ' + process.ppid, ageMs: 1000 }
  for (const w of [world(), world({ lock })]) for (const c of ['npx vitest run src/ui -w', 'npm test -- src/a.test.ts -w', 'npx vitest run src/a.test.ts -t "CI=1 case"', 'node --check scripts/docsize-selftest.mjs', 'node -c scripts/handpass/x-walk.mjs'])
    assert.equal(told(c, 'Bash', w, PORT), 'let through', c)
  assert.match(told('npm -w other run build', 'Bash', world({ lock }), PORT), /would not be counted/)
  assert.equal(told("cd scripts && node gatelock.mjs exec \"x\" -- bash -c '" + TWO_FILES + "'", 'Bash', world(), PORT), 'let through', 'the launcher by its bare name')
})
// ---- the redesign of 31 Dec 26 ([SMALL-TESTS-TO-GITHUB], D4340), shown failing first ----
/* real folders and real git: `mine` a checkout whose settings bring the booking, `old` one of older code */
function checkouts(t) {
  const base = realPlace(mkdtempSync(join(tmpdir(), 'guard-real-'))).replaceAll('\\', '/'); t.after(() => rmSync(base, { recursive: true, force: true, maxRetries: 3 }))
  for (const [name, books] of [['mine', true], ['old', false]]) {
    const port = join(base, name, 'raptor-port'); mkdirSync(join(port, 'src/ui'), { recursive: true }); mkdirSync(join(port, 'scripts')); spawnSync('git', ['init', '-q'], { cwd: join(base, name) })
    writeFileSync(join(port, 'package.json'), '{"scripts":{"pc":"x"}}'); writeFileSync(join(port, 'vite.config.ts'), books ? "export default {\n  globalSetup: ['./scripts/pc-record.mjs'],\n}\n" : 'export default {}\n')
    if (books) writeFileSync(join(port, 'scripts/pc-record.mjs'), ''); for (const f of ['a', 'b']) writeFileSync(join(port, `src/ui/${f}.test.ts`), '')
  }
  const deps = { ...realDeps, lock: () => null, note() {} }, top = base + '/mine', ask = (command, tool_name = 'Bash', cwd = top) => verdict({ tool_name, cwd, tool_input: { command, run_in_background: true } }, deps)?.refuse ?? 'let through'
  return { top, port: top + '/raptor-port', old: base + '/old/raptor-port', deps, ask }
}
const BOTH_WHOLE = 'npx vitest run src/ui/a.test.ts src/ui/b.test.ts', BOTH_PART = 'npx vitest run ui/a ui/b'
/* Every way a chat was seen, or thought, to type its folder: no answer may lean on any of them (D4854). [command, shell, where it is typed] */
function ways({ top, port, old }, T, named) {
  const PS = 'PowerShell'
  return [
    // the folder step may not have moved this shell
    [`[ -d /none ] && cd "${port}"; ${T}`, 'Bash', old], [`if [ -d /none ]; then cd "${port}"; fi; ${T}`, 'Bash', old], [`cd "${old}" || cd "${port}"; ${T}`, 'Bash', old], [`cd "${port}" | cat; ${T}`, 'Bash', old], [`cd "${port}" & ${T}`, 'Bash', old],
    [`f() { cd "${port}"; }; ${T}`, 'Bash', old], [`case x in y) cd "${port}";; esac; ${T}`, 'Bash', old], [`for d in 1; do cd "${port}"; done; ${T}`, 'Bash', old], [`git status && cd "${port}"; ${T}`, 'Bash', old], [`{ cd "${port}" && true; } & ${T}`, 'Bash', old],
    [`if (Test-Path D:/none) { cd "${port}" }; ${T}`, PS, old], [`try { throw 1; cd "${port}" } catch { }; ${T}`, PS, old], [`d="${port}"; cd "$d" && ${T}`, 'Bash', old], [`$d = '${port}'; cd $d; ${T}`, PS, old], [`cd gone; ${T}`],
    // a launcher, or an option of npm's or npx's, that takes them elsewhere
    [`env -C "${old}" ${T}`], [`env -C"${old}" ${T}`], [`env --chdir="${old}" ${T}`], [`env --chd="${old}" ${T}`], [`env -iC "${old}" ${T}`], [`env -C "${old}" bash -c '${T}'`], [`env -C "${old}" node node_modules/vitest/vitest.mjs run ${named}`],
    [`pwsh -WorkingDirectory "${old}" -Command "${T}"`, PS], [`pwsh -wd "${old}" -c "${T}"`, PS], [`cmd /c "cd /d ${old} && ${T}"`, PS], [`npm --prefix "${old}" test ${named}`], [`npm -C "${old}" test -- ${named}`], [`npm test ${named} --prefix="${old}"`],
    [`npm --prefi="${old}" test ${named}`], [`npm_config_local_prefix="${old}" npm test ${named}`], [`npx --prefix "${old}" vitest run ${named}`], [`npx --offline vitest run ${named}`],
    // round 4: npm's exec stays where it was typed; a step that is skipped; PowerShell's own ways
    [`npm exec -- vitest run ${named}`, 'Bash', port + '/src'], [`npm --prefix raptor-port exec -- vitest run ${named}`, 'Bash', top], [`cd . || cd raptor-port && ${T}`, 'Bash', top], [`true || cd raptor-port && ${T}`, 'Bash', top], [`[ -d raptor-port ] || cd raptor-port && ${T}`, 'Bash', top],
    [`cd raptor-port; Push-Location ..; if (Test-Path src) { Pop-Location }; ${T}`, PS, top], [`cd raptor-port; Set-Location -Path:..; ${T}`, PS, top], [`cd raptor-port; $where = Set-Location .. -PassThru; ${T}`, PS, top],
    // settings of their own, after a redirect too, and CI by every spelling
    [`${T} --root "${old}"`], [`${T} > out.txt --root "${old}"`], [`${T} --config x.ts`], [`CI=1 ${T}`], [`cmd /c "set ci=true&& ${T}"`, PS], [`$env:ci = '1'; ${T}`, PS],
    // no checkout, no settings, older ones; and the right folder, reached plainly
    [T, 'Bash', top], [T, 'Bash', port + '/src'], [T, 'Bash', old], [T, PS, old], [`cd "${old}" && ${T}`], [T, 'Bash', resolve(top, '..')], [T, 'Bash', '/elsewhere'], [T], [T, PS], [`cd raptor-port && ${T}`, 'Bash', top], [`cd raptor-port; ${T}`, 'Bash', top], [`cd raptor-port\n${T} 2>&1 | tail -20`, 'Bash', top],
    [`(cd raptor-port && ${T})`, 'Bash', top], [`timeout 600 ${T}`], [`cd "${port}" && ${T}`, 'Bash', old], [`cd ${port} || exit 1; ${T}`, 'Bash', old], [`cd raptor-port && ${T} &`, 'Bash', top], [`bash -c 'cd raptor-port && ${T}'`, 'Bash', top], [`pushd "${port}"; ${T}; popd`, 'Bash', old],
    [`cd raptor-port && ${T} -t "a b" > out.txt`, 'Bash', top], [`cd raptor-port; if ($?) { ${T} }`, PS, top], [`Set-Location "${port}"; ${T} | Select-Object -Last 20`, PS, old], [`npm test ${named}`], [`npm test -- ${named}`, 'Bash', port + '/src'], [`npm --prefix="${port}" test -- ${named}`, 'Bash', old], [`npx -y vitest run ${named}`],
    // round 5: another word beside them, by whatever way it came to read as a name
    ...['ui/c', 'src/engine', '--mode test', '--fileParallelism false', '--silent true', 'src/ui/a.test.ts:12', 'src/ui/c.test.ts'].map(x => [`${T} ${x}`]), [`npx vitest run --mode test ${named}`, PS], [`npx vitest watch ${named}`], [`npx vitest@latest run ${named}`], [`pnpm vitest run ${named}`],
    // his answer C (D4854): two more ways of starting it, and then no more
    [`yarn vitest run ${named}`], [`yarn run vitest run ${named}`], [`npx -c "vitest run ${named}"`], [`npx -c "vitest run ${named}"`, PS], [`npx --call="vitest run ${named}"`],
    ['npx vitest run ui/a.test.ts ui/b.test.ts', 'Bash', port + '/src'], [`cmd /c "SET CI=1&& ${T}"`, PS],
    [`node node_modules/vitest/vitest.mjs run ${named}`], [`for i in 1 2; do ${T}; done`], [`echo "$(${T})"`],
  ].map(([c, tool = 'Bash', from = port]) => [c, tool, from])
}
test('D4854 several whole test file names are refused however and wherever they are typed, with no send worked out', t => {
  const w = checkouts(t), wrong = [], named = 'src/ui/a.test.ts src/ui/b.test.ts'
  for (const T of [BOTH_WHOLE, `npx vitest run "${w.port}/src/ui/a.test.ts" "${w.port}/src/ui/b.test.ts"`]) for (const way of ways(w, T, named)) {
    const text = w.ask(...way); if (!SEVERAL.test(text) || /tests-send\.mjs" --chat|--files "src|--copy "[^<]/.test(text)) wrong.push([...way, text.slice(0, 200)])
  }
  assert.deepEqual(wrong, [])
})
test('D4854 the launcher with a true reason takes them, and with none it is let through to ask', t => {
  const { port, ask } = checkouts(t), L = `node ${PORT.replaceAll('\\', '/')}/scripts/gatelock.mjs exec "x — y" `
  for (const why of ['', '--why windows ']) assert.equal(ask(`${L}${why}-- ${BOTH_WHOLE}`, 'Bash', port), 'let through', why)
  assert.match(ask(`${L}-- env CI=1 ${BOTH_WHOLE}`, 'Bash', port), /^LOCK GUARD[^]*CI is set/)
})
test('D4854 one whole name, and names in part, a folder or --changed, pass from any folder as before', t => {
  const w = checkouts(t), wrong = []
  for (const from of [w.port, w.old, w.port + '/src', w.top]) for (const T of ['npx vitest run src/ui/a.test.ts', BOTH_PART, 'npx vitest run src/ui --project raptor', 'npx vitest run --changed', 'npx --offline vitest run ui/a ui/b', 'npx vitest run src/ui/a.test.ts ui/b', 'npx vitest run src/ui/a.test.ts --exclude src/ui/b.test.ts', 'npx vitest run src/ui/a.test.ts src/ui/a.test.ts:12', 'npx vitest run src/ui/a.test.ts:12 ./src/ui/a.test.ts:21',
    // it runs nothing: vitest's own setup says what to ask for
    'npx vitest list src/ui/a.test.ts src/ui/b.test.ts', 'npx vitest list --filesOnly src/ui/a.test.ts src/ui/b.test.ts', 'yarn install', 'yarn vitest run src/ui/a.test.ts', 'npx -c "vitest run src/ui/a.test.ts"', 'npx -c "echo src/ui/a.test.ts src/ui/b.test.ts"']) for (const tool of ['Bash', 'PowerShell']) {
    const text = w.ask(T, tool, from); if (text !== 'let through') wrong.push([T, tool, from, text.slice(0, 160)])
  }
  assert.deepEqual(wrong, [])
  // settings of their own hide a run from the count: refused with the PC free too, as before
  for (const c of [`${BOTH_PART} --root "${w.old}"`, `${BOTH_PART} --config x.ts`, `CI=1 ${BOTH_PART}`]) assert.match(w.ask(c, 'Bash', w.port), /^LOCK GUARD \(D4430\): /, c)
})
test('round 4: CI is seen by any spelling cmd takes, and where the chat\'s own settings have it', t => {
  const { port, ask, deps } = checkouts(t)
  for (const set of ['set ci=true', 'SET CI=1', 'Set Ci=1']) assert.match(ask(`cmd /c "${set}&& ${BOTH_PART}"`, 'PowerShell', port), /would not be counted/, set)
  assert.equal(ask(`$ci = 'x'; ${BOTH_PART}`, 'PowerShell', port), 'let through', 'a variable of that name reaches no program')
  const inherited = c => verdict({ tool_name: 'Bash', cwd: port, tool_input: { command: c, run_in_background: true } }, { ...deps, ci: () => true })?.refuse ?? 'let through'
  assert.match(inherited(BOTH_PART), /would not be counted/); assert.equal(inherited('npx vitest run src/ui/a.test.ts'), 'let through', 'one file is a small job'); assert.match(inherited(BOTH_WHOLE), SEVERAL)
  for (const c of [`env -u CI ${BOTH_PART}`, `unset CI; ${BOTH_PART}`, `unset CI && ${BOTH_PART}`]) assert.equal(inherited(c), 'let through', c)
  for (const c of [`env -u OTHER ${BOTH_PART}`, `unset CI_X; ${BOTH_PART}`, `echo CI; ${BOTH_PART}`]) assert.match(inherited(c), /would not be counted/, c)
  assert.equal(verdict({ tool_name: 'PowerShell', cwd: port, tool_input: { command: `Remove-Item Env:CI; ${BOTH_PART}`, run_in_background: true } }, { ...deps, ci: () => true }), null)
  const was = { ...process.env }
  try {
    for (const k of ['CI', 'GITHUB_ACTIONS', 'CLAUDE_CODE_REMOTE']) delete process.env[k]
    assert.equal(realDeps.ci(), false); process.env.CI = '1'; assert.equal(realDeps.ci(), true)
    for (const k of ['GITHUB_ACTIONS', 'CLAUDE_CODE_REMOTE']) { process.env[k] = '1'; assert.equal(realDeps.ci(), false, k); delete process.env[k] }
  } finally { for (const k of ['CI', 'GITHUB_ACTIONS', 'CLAUDE_CODE_REMOTE']) if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k] }
})
test('round 7: CI is out only for the step it was taken out of, by every ordinary spelling', t => {
  const { port, deps } = checkouts(t), T = BOTH_PART
  const inherited = (command, tool_name = 'Bash') => verdict({ tool_name, cwd: port, tool_input: { command, run_in_background: true } }, { ...deps, ci: () => true })?.refuse ?? 'let through'
  // CI still reaches the test program, which then asks nobody
  for (const c of [`env -u CI node --version && ${T}`, `${T} && unset CI`, `${T}; unset CI`, `(unset CI); ${T}`, `git commit -m "guard: unset CI is read"; ${T}`, `echo "unset CI"; ${T}`, `bash -c 'unset CI'; ${T}`, `unset -f CI; ${T}`, `unset CI; CI=1 ${T}`])
    assert.match(inherited(c), /would not be counted/, c)
  assert.match(inherited(`${T}; Remove-Item Env:CI`, 'PowerShell'), /would not be counted/); assert.match(inherited(`Write-Output 'Remove-Item Env:CI'; ${T}`, 'PowerShell'), /would not be counted/)
  // taken out for the test program itself
  for (const c of [`env -u FOO -u CI ${T}`, `env --unset=CI ${T}`, `env -uCI ${T}`, `unset FOO CI; ${T}`, `unset -v CI && ${T}`, `(unset CI; ${T})`, `unset CI; (${T})`, `unset CI; bash -c '${T}'`, `bash -c 'unset CI; ${T}'`, `env -u CI bash -c '${T}'`, `unset CI; eval "${T}"`])
    assert.equal(inherited(c), 'let through', c)
  for (const c of [`del env:CI; ${T}`, `Remove-Item env:ci; ${T}`, `Remove-Item -Path Env:\\CI -ErrorAction SilentlyContinue; ${T}`, `Remove-Item Env:CI; if ($?) { ${T} }`]) assert.equal(inherited(c, 'PowerShell'), 'let through', c)
})
test('round 8: CI is out for what a $( … ) runs too, and not where the step that takes it out may not have run', t => {
  const { port, deps } = checkouts(t), T = BOTH_PART
  const inherited = (command, tool_name = 'Bash') => verdict({ tool_name, cwd: port, tool_input: { command, run_in_background: true } }, { ...deps, ci: () => true })?.refuse ?? 'let through'
  for (const c of [`unset CI; out=$(${T})`, `unset CI; echo "$(${T})"`, `cd . && unset CI && ${T}`, `if true; then unset CI; ${T}; fi`]) assert.equal(inherited(c), 'let through', c)
  assert.equal(inherited(`Remove-Item Env:CI; $out = $(${T})`, 'PowerShell'), 'let through')
  for (const c of [`false && unset CI; ${T}`, `true || unset CI; ${T}`, `true || unset CI && ${T}`, `if false; then unset CI; fi; ${T}`, `out=$(${T}); unset CI`, `(unset CI); out=$(${T})`, `env -u CI echo $(${T})`]) assert.match(inherited(c), /would not be counted/, c)
  assert.match(inherited(`if ($false) { Remove-Item Env:CI }; ${T}`, 'PowerShell'), /would not be counted/)
})
test('round 8: a command whose one known word is yarn is read too', t => {
  const { port, ask } = checkouts(t)
  for (const tool of ['Bash', 'PowerShell']) { assert.match(ask('yarn test src/ui/a.test.ts src/ui/b.test.ts', tool, port), SEVERAL); assert.equal(ask('yarn install', tool, port), 'let through') }
})
test('round 7: a listing of test files runs no test and is not held for CI; a plain list still is', t => {
  const { port, deps } = checkouts(t), inherited = command => verdict({ tool_name: 'Bash', cwd: port, tool_input: { command, run_in_background: true } }, { ...deps, ci: () => true })?.refuse ?? 'let through'
  for (const c of ['npx vitest list --filesOnly', 'npx vitest list --filesOnly src/ui', 'CI=1 npx vitest list --filesOnly']) assert.equal(inherited(c), 'let through', c)
  for (const c of ['npx vitest list', 'npx vitest list -- --filesOnly']) assert.match(inherited(c), /would not be counted/, c)
})
test('round 4: an owner of the PC\'s lock that cannot be read lets no several files through uncounted', t => {
  const { port, top, deps } = checkouts(t), bad = { ...deps, lock: () => { throw Error('unreadable') } }, ask = (command, cwd = port) => verdict({ tool_name: 'Bash', cwd, tool_input: { command, run_in_background: true } }, bad)?.refuse ?? 'let through'
  for (const [c, from] of [[BOTH_WHOLE], [BOTH_WHOLE, top], ['CI=true ' + BOTH_WHOLE], ['CI=true ' + BOTH_PART], [BOTH_PART + ' --config x.ts']]) assert.match(ask(c, from), /cannot verify a heavy hold/, c)
  for (const c of [BOTH_PART, 'npx vitest run src/ui/a.test.ts', 'CI=1 npx vitest run src/ui/a.test.ts']) assert.equal(ask(c), 'let through', c)
  const bare = checkouts(t).old; writeFileSync(join(bare, 'package.json'), '{}'); assert.match(ask(BOTH_PART, bare), /cannot verify a heavy hold/, 'a checkout that books nothing')
})
// ---- round 3's cases ([SMALL-TESTS-TO-GITHUB], D4870), each shown failing before the build ----
const PAIR = 'src/engine/elogwho.test.ts src/engine/keys.test.ts', slashed = p => p.replaceAll('\\', '/')
test('trial I: no typed form gets a send of a folder other than the one tested', () => {
  const X = 'D:/other/raptor-port', here = mkdtempSync(join(tmpdir(), 'guard-guess-')), forms = [
    [`env -C ${X} bash -c 'npx vitest run ${PAIR}'`], [`env -C ${X} node node_modules/vitest/vitest.mjs run ${PAIR}`], [`npx vitest run ${PAIR} > out.txt --root ${X}`],
    [`npx vitest run ${X}/src/ui/a.test.ts ${X}/src/ui/b.test.ts`], ['npx vitest run ../../other/raptor-port/src/ui/a.test.ts ../../other/raptor-port/src/ui/b.test.ts'],
    [`d=${slashed(here)}; [ -d "$d" ] || d=${slashed(PORT)}; cd "$d" && npx vitest run ${PAIR}`, 'Bash', '/elsewhere'],
    [`$d='${slashed(here)}'; if (!(Test-Path $d)) { $d='${slashed(PORT)}' }; Set-Location $d; npx vitest run ${PAIR}`, 'PowerShell', '/elsewhere']]
  const wrong = forms.filter(([c, tool = 'Bash', from = PORT]) => /tests-send\.mjs" --chat/.test(told(c, tool, world(), from))).map(f => f[0])
  rmSync(here, { recursive: true, force: true }); assert.deepEqual(wrong, [])
})
test('trial, the checker\'s 1, 2 and 4: a folder change that never runs, a launcher by any spelling, one file of two elsewhere', () => {
  const X = 'D:/other/raptor-port', B = slashed(PORT), T = 'npx vitest run ' + PAIR, away = (c, tool = 'Bash') => [c, tool, '/elsewhere'], forms = [
    away(`[ -d /none ] && cd "${B}"; ${T}`), away(`if [ -d /none ]; then cd "${B}"; fi; ${T}`), away(`cd /elsewhere || cd "${B}"; ${T}`), away(`cd "${B}" | cat; ${T}`), away(`cd "${B}" & ${T}`), away(`f() { cd "${B}"; }; ${T}`),
    away(`if (Test-Path D:/none) { cd "${B}" }; ${T}`, 'PowerShell'), away(`try { throw 1; cd "${B}" } catch { }; ${T}`, 'PowerShell'),
    [`env -C"${X}" ${T}`], [`env --chd="${X}" ${T}`], [`pwsh -WorkingDirectory "${X}" -Command "${T}"`, 'PowerShell'], [`pwsh -wd "${X}" -c "${T}"`, 'PowerShell'],
    [`npx vitest run src/engine/keys.test.ts "${X}/src/ui/b.test.ts"`]]
  assert.deepEqual(forms.filter(([c, tool = 'Bash', from = PORT]) => /tests-send\.mjs" --chat/.test(told(c, tool, world(), from))).map(f => f[0]), [])
})
test('trial III: a break list\'s run typed in a helper\'s copy gets no send, whichever shell sets its mark', () => {
  const copy = mkdtempSync(join(tmpdir(), 'guard-copy-')), port = join(copy, 'raptor-port'), git = (...a) => spawnSync('git', a, { cwd: copy }); mkdirSync(port); git('init', '-q')
  git('config', 'raptor.host', join(PORT, '..')); git('config', 'raptor.commit', 'a'.repeat(40))
  const say = (c, tool) => told(c, tool, world(), port), plain = say('npx vitest run ' + PAIR), marked = [say('PC_BREAK_RUN=1 npx vitest run ' + PAIR), ...["$env:PC_BREAK_RUN='1'; ", "$Env:pc_break_run='1'; "].map(m => say(m + 'npx vitest run ' + PAIR, 'PowerShell')), say('export PC_BREAK_RUN=1; npx vitest run ' + PAIR), say(`cmd /c "set PC_BREAK_RUN=1&& npx vitest run ${PAIR}"`, 'PowerShell')]
  rmSync(copy, { recursive: true, force: true })
  for (const text of marked) assert.doesNotMatch(text, /tests-send\.mjs" --chat/)
  for (const text of [plain, ...marked]) assert.match(text, SEVERAL)
})
