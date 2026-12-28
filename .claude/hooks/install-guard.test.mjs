// D4121. Installs are only text. Only the two unlink examples run, on disposable junctions.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import { refusal } from './install-guard.mjs';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('./install-guard.mjs', import.meta.url));
const root = mkdtempSync(join(tmpdir(), 'install-guard-'));
after(() => rmSync(root, { recursive: true, force: true }));
const copy = join(root, 'copy (one)');
const app = join(copy, 'raptor-port');
const real = join(copy, 'real');
const target = join(root, 'shared packages');
const link = join(app, 'node_modules');
const top = join(root, 'repo');
for (const dir of [app, real, target, top]) mkdirSync(dir, { recursive: true });
for (const dir of [app, real]) writeFileSync(join(dir, 'package.json'), '{}');
mkdirSync(join(real, 'node_modules'));
mkdirSync(join(app, 'scripts'));
symlinkSync(target, link, 'junction');
symlinkSync(target, join(top, 'node_modules'), 'junction');

function run(input, project = real) {
  const result = spawnSync(process.execPath, [hook], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: project },
  });
  assert.ifError(result.error);
  return result;
}

function check(cwd, command, expected, tool_name = 'Bash', project) {
  const { status, stderr, stdout } = run({ cwd, tool_name, tool_input: { command } }, project);
  assert.equal(status, expected, command + '\n' + stderr);
  assert.equal(stdout, '');
  if (expected === 2) assert.match(stderr, /INSTALL GUARD \(D4121\)/);
  else assert.equal(stderr, '');
  return stderr;
}

test('D4121: npm ci through a Windows junction exits 2 and names the link, destination and safe fixes', () => {
  assert.ok(lstatSync(link).isSymbolicLink());
  const reason = check(app, 'npm ci', 2);
  for (const text of [target, "unlink '" + link.replaceAll("'", "'\\''") + "'",
    "(Get-Item -LiteralPath '" + link.replaceAll("'", "''") + "').Delete()"]) assert.ok(reason.includes(text), reason);
  assert.doesNotMatch(reason, /Windows:|cmd \/\/?c rmdir/);
  assert.match(reason, /on its own.*install again.*separate command/i);
  assert.match(reason, /Never .*rm -rf.*Remove-Item -Recurse.*empties the other folder too/);
  assert.match(reason, /empty.*packages/i);
  assert.match(reason, /install again/i);
});

test('real and absent packages folders pass, even beside a linked copy', () => {
  check(real, 'npm ci', 0);
  check(copy, 'npm install', 0);
  check(app, 'cd .. && cd real && npm ci', 0);
  check(app, 'cd .. && npm ci', 0);
});

test('a repo root with just node_modules is protected, and a child finds its nearest package', () => {
  check(top, 'npm ci', 2);
  check(join(app, 'scripts'), 'npm ci', 2);
});

test('Bash follows absolute and relative moves in order, including Git Bash drive paths', () => {
  check(real, 'cd "' + app + '" && npm ci', 2);
  check(real, 'cd ..; pushd raptor-port && npm ci', 2);
  check(app, 'pushd ../real; npm ci; popd; npm ci', 2);
  check(real, 'pushd ../raptor-port; popd; npm ci', 0);
  const bashPath = app.replaceAll('\\', '/').replace(/^([A-Z]):/i, '/$1');
  check(real, 'cd "' + bashPath + '" && npm.cmd ci', 2);
});

test('PowerShell follows its location commands, including backslashes and -LiteralPath', () => {
  for (const move of ['Set-Location', 'Push-Location -LiteralPath', 'sl -Path', 'chdir'])
    check(real, move + ' "' + app + '"; npm ci', 2, 'PowerShell');
  check(copy, 'Set-Location raptor-port; & npm.cmd ci', 2, 'PowerShell');
  check(real, 'Push-Location ../raptor-port; Pop-Location; npm ci', 0, 'PowerShell');
});

test('nested groups end their moves, in either direction', () => {
  check(real, '(cd ../raptor-port && npm ci)', 2);
  check(real, '(cd ../raptor-port; npm test); npm ci', 0);
  check(app, '(cd ../real && (npm test)); npm ci', 2);
  check(app, '(cd ../real && npm ci); npm test', 0);
});

test('prefix and directory options apply only to their own step, before or after the verb', () => {
  check(real, 'npm --prefix "' + app + '" ci', 2);
  check(copy, 'npm ci --prefix=raptor-port', 2);
  check(copy, 'pnpm -C raptor-port install', 2);
  check(copy, 'pnpm install --dir=raptor-port', 2);
  check(copy, 'yarn --cwd raptor-port add x', 2);
  check(app, 'npm --prefix ../real ci', 0);
  check(app, 'npm ci --prefix ../real; npm ci', 2);
});

test('npm writes, including short names, accepted misspellings and clean installs', () => {
  for (const verb of ['install', 'i', 'add', 'in', 'ins', 'inst', 'insta', 'instal', 'isnt', 'isnta', 'isntal',
    'isntall', 'clean-install', 'install-clean', 'ic', 'uninstall', 'rm', 'remove', 'un', 'update', 'up',
    'prune', 'dedupe', 'rebuild', 'rb', 'ddp']) check(app, 'npm ' + verb, 2);
  check(app, 'CI=true npm.cmd --silent --omit dev ci', 2);
  check(app, 'npm ci --dry-run=false', 2);
  check(app, 'npm ci --dry-run; npm install', 2);
});

test('explicit false and a later override turn a dry run back into a write', () => {
  check(app, 'npm ci --dry-run false', 2);
  check(app, 'npm --dry-run=true ci --no-dry-run', 2);
  check(app, 'npm --global false install', 2);
  check(app, 'npm ci -- --dry-run', 2);
  check(app, 'npm --dry-run true ci', 0);
  check(app, 'npm ci --dry-run=false --dry-run', 0);
});

test('pnpm and yarn writes, including bare yarn', () => {
  for (const verb of ['install', 'i', 'add', 'remove', 'update']) check(app, 'pnpm ' + verb, 2);
  for (const cmd of ['yarn', 'yarn install', 'yarn add x', 'yarn remove x']) check(app, cmd, 2);
});

test('read-only commands, scripts, dry runs, comments and quoted examples pass', () => {
  for (const cmd of ['npm run build', 'npm run install', 'npm test', 'npx vite', 'npm ls', 'npm ci --dry-run',
    'npm --dry-run ci', 'pnpm run install', 'yarn build', 'yarn --version', 'npm install -g x',
    'echo npm ci', 'echo "npm ci; (npm install)"', 'git status # npm ci', "cat <<'EOF'\nnpm ci\nEOF"])
    check(app, cmd, 0);
  check(app, 'Write-Output "npm ci"', 0, 'PowerShell');
});

test('commands run inside a substitution or the project lock wrapper still count', () => {
  check(app, 'out=$(npm ci)', 2);
  check(app, 'node scripts/gatelock.mjs exec "install" -- npm ci', 2);
  check(app, 'node scripts/gatelock.mjs exec "install" -- "npm ci"', 2);
  check(app, 'bash -c "npm ci"', 2);
  check(app, 'node scripts/gatelock.mjs exec "npm ci" -- npm test', 0);
});

test('unknown destinations check only plausible links and cwd falls back to the project', () => {
  check(undefined, 'npm ci', 2, 'Bash', app);
  check(copy, 'cd "$dir"; npm ci', 2);
  check(app, 'cd -; npm install', 2);
  check(top, 'npm --prefix "$dir" ci', 2);
  check(copy, 'cd missing; npm ci', 2);
  check(real, 'cd "$dir"; npm ci', 0);
  check(join(app, 'scripts'), 'cd -; npm ci', 2);
  check(copy, 'cd "$dir"; npm test', 0);
  check(app, 'cd "$dir"; npm --prefix "' + real + '" ci', 0);
});

test('unreadable input passes silently', () => {
  for (const input of ['not JSON', null, {}, { tool_input: { command: 123 } }]) {
    const { status, stderr } = run(input, app);
    assert.equal(status, 0);
    assert.equal(stderr, '');
  }
});

test('Bash and PowerShell run the guard synchronously with the background guard’s fail-open wrapper', () => {
  const { hooks } = JSON.parse(readFileSync(new URL('../settings.json', import.meta.url), 'utf8'));
  const entries = hooks.PreToolUse.find(h => h.matcher === 'Bash|PowerShell').hooks;
  const model = entries.find(h => h.command.includes('/bg-cwd-guard.mjs'));
  const installed = entries.filter(h => h.command.includes('/install-guard.mjs'));
  assert.deepEqual(installed, [{ ...model, command: model.command.replaceAll('bg-cwd-guard', 'install-guard') }]);
});

// One result per spelling, without starting another node process for each.
function reason(cwd, command, tool_name = 'Bash', env = {}) {
  return refusal({ cwd, tool_name, tool_input: { command } }, env);
}

function cases(cwd, commands, block, tool = 'Bash', env) {
  for (const command of commands) test(tool + (block ? ' refuses ' : ' allows ') + command, () => {
    const message = reason(cwd, command, tool, env);
    if (block) assert.match(message, /INSTALL GUARD \(D4121\)/);
    else assert.equal(message, null);
  });
}

cases(copy, [
  'cd raptor-port; if ($?) { npm ci }',
  'Push-Location raptor-port; try { npm ci } finally { Pop-Location }',
  "foreach ($d in @('raptor-port')) { Push-Location $d; npm ci; Pop-Location }",
  'if ($ok) { Set-Location raptor-port; npm ci }',
], true, 'PowerShell');
cases(app, [
  'if (Test-Path p) { npm ci } else { npm install }',
  'if (-not (Test-Path node_modules\\vite)) { npm ci }',
  'if ($a) { npm test } elseif (($b)) { npm ci }',
  'if ($a) { npm test } else { npm install }',
  'while ($retry) { npm ci }', 'for ($i=0; $i -lt 2; $i++) { npm ci }',
  'switch ($x) { default { npm ci } }', 'try { npm ci } catch { exit 1 }',
  'try { npm test } catch { npm ci }', '$r = npm ci 2>&1', '$r=npm ci',
  'Invoke-Expression "npm ci"', 'Start-Process npm.cmd -ArgumentList ci -Wait',
  'Start-Process -FilePath npm.cmd -ArgumentList "install foo" -Wait',
], true, 'PowerShell');
cases(app, [
  'if (Test-Path p) { npm run build }', 'Write-Host "{ npm ci }"',
  "git commit -m @'\n{ npm ci }\n'@", '$r = "npm ci"',
  'Start-Process echo -ArgumentList "npm ci"', 'bash -c "npm test" "npm ci"',
], false, 'PowerShell');
cases(real, ['Start-Process npm.cmd -ArgumentList ci -WorkingDirectory ../raptor-port'], true, 'PowerShell');
cases(app, ['Start-Process npm.cmd -ArgumentList ci -WorkingDirectory ../real'], false, 'PowerShell');
cases(app, [
  'if (npm ci) { exit }', 'if ((npm ci) -and $?) { exit }',
  'foreach ($l in (npm ci 2>&1)) { Write-Host $l }', 'while (-not (npm ci)) { break }',
  '[void](npm ci)', 'if (! (npm ci)) { exit }', 'if ($ok -and (npm ci)) { exit }',
  'if (npm ci --dry-run) {} elseif (npm ci) {}', 'saps npm.cmd ci',
  "Start-Process -FilePath npm.cmd -ArgumentList @('ci') -Wait",
  "if (Start-Process npm.cmd -ArgumentList @('ci') -Wait) { exit }",
  'if (npm ci 2>&1 | Out-String) { exit }',
], true, 'PowerShell');
cases(real, ['if (npm ci --prefix ../raptor-port) { exit }',
  'saps npm.cmd ci -WorkingDirectory ../raptor-port'], true, 'PowerShell');
cases(app, [
  'if (npm ci --prefix ../real) { exit }', 'if ((npm run build) -and $?) { exit }',
  'Write-Output "if (npm ci) { exit }"', "if ('yarn') { Write-Host 'npm ci' }",
  'if (Test-Path (Join-Path $HOME yarn)) { npm test }', 'saps npm.cmd ci -WorkingDirectory ../real',
  "Start-Process npm.cmd -ArgumentList @('run','build')", "Write-Output @('yarn')",
], false, 'PowerShell');
cases(app, [
  ...['-o pipefail', '-e -o pipefail', '-O extglob', '+o pipefail', '+O extglob', '--rcfile f', '--init-file f']
    .map(flags => 'bash ' + flags + " -c 'npm ci'"),
  'command yarn', 'command -p yarn', 'command -- npm ci', 'command npm ci -V',
  "echo 'npm ci' | bash", "bash <<< 'npm ci'", "cat <<'EOF' | bash\nnpm ci\nEOF",
], true);
cases(app, [
  'command -v yarn', 'command -V yarn', 'command -p -v yarn', 'command -pv yarn',
  "bash --rcfile f script -c 'npm ci'", "bash -o pipefail -c true 'npm ci'",
  "echo 'npm ci' | cat", "echo 'npm ci' | bash -c 'cat'", "bash <<< 'npm test'",
  "echo 'npm ci' | cat | bash -c 'true'", "echo 'bash <<< npm ci'",
  "cat <<'EOF' | git commit -F -\nnpm ci\nEOF", "echo 'cd ../real && npm ci' | bash",
], false);

// Bash finishes reading options and their values before choosing the -c script.
cases(app, [
  ...['-euo pipefail -c', '-eo pipefail -c', '-xo pipefail -c', '-oe pipefail -c',
    '-co pipefail', '-c -o pipefail', '-eO extglob -c', '-coO pipefail extglob', '-c -e', '-c --']
    .map(flags => 'bash ' + flags + " 'npm ci'"),
  "bash <<<'npm ci'", "bash<<<'npm ci'",
], true);
cases(app, [
  'bash script.sh npm ci', 'bash -x script.sh', 'bash -o pipefail script.sh',
  "bash -o pipefail -c 'npm run build'", "bash -c -e 'npm test' 'npm ci'",
  "bash<<<'npm test'", "bash -c cat <<<'npm ci'", "echo \"bash<<<'npm ci'\"",
], false);

cases(copy, [
  'for d in raptor-port; do (cd $d && npm ci); done',
  'if true; then (cd raptor-port && npm ci); fi', '! (cd raptor-port && npm ci)',
  'npm -C raptor-port ci', 'npm ci -C raptor-port', 'env -C raptor-port npm ci',
], true);
// npm 11.19 loadLocalPrefix reads the CLI prefix only. Verified with npm root.
cases(copy, ['NPM_CONFIG_PREFIX=raptor-port npm ci'], false);
cases(app, ['NPM_CONFIG_PREFIX=../real npm ci', 'npm ci > --dry-run', 'npm i > --package-lock-only'], true);
cases(app, ['npm link 2>&1', 'npm audit > fix', 'npm exec -- echo "x; npm ci"'], false);
for (const tail of ['> log', '2>&1 | tail -3']) {
  cases(app, ['(cd ../real && npm test) ' + tail + '; npm ci'], true);
  cases(real, ['(cd ../raptor-port && npm test) ' + tail + '; npm ci'], false);
}
cases(app, [
  'timeout 600 npm ci', 'timeout -k 5 1m npm ci', 'while ! npm ci; do sleep 1; done',
  'until npm ci; do sleep 1; done', 'if false; then :; elif npm ci; then :; fi',
  'nice npm ci', 'nice -n 5 npm ci', 'winpty npm ci', 'xargs npm ci', 'xargs -n 1 npm ci',
  'stdbuf -oL npm ci', 'eval npm ci', 'eval "npm ci"', 'bash -ec "npm ci"',
  'powershell "npm ci"', 'powershell.exe -NoProfile "if ($?) { npm ci }"',
  "bash <<'EOF'\nnpm ci\nEOF", 'npx npm ci', 'npm exec -- npm ci',
  'npm audit fix', 'npm link foo', 'npm ln foo', 'npm --fetch-timeout 600000 ci',
  'npm --prefer-offline true ci', 'npm i>out.txt', 'npm install --package-lock-only=false',
  'npm ci --package-lock-only', 'npm audit --fix=false fix', 'npm link -- foo',
  'npm --package-lock-only=false install', 'npm i --package-lock-only false',
  'powershell.exe -NoProfile "cd .; npm ci"',
  "bash <<-END\n\tnpm ci\n\tEND", "bash <<EOF\nnpm ci\nEOF",
  'npm install --package-lock-only --no-package-lock-only', 'pnpm -w add x',
  ...'rm uninstall un up upgrade prune rebuild rb dedupe link install-test it ci'.split(' ').map(v => 'pnpm ' + v + ' x'),
  ...'upgrade up dedupe link rebuild'.split(' ').map(v => 'yarn ' + v + ' x'),
], true);
cases(app, [
  'npm install --package-lock-only', 'npm --package-lock-only true install',
  'npm i --package-lock-only', 'npm install --package-lock-only=false --package-lock-only',
  'npm run ci', 'npm run-script install', 'npm test -- npm ci', 'npm config get prefix',
  'echo "bash <<EOF\nnpm ci\nEOF"', 'bash -c "echo ok" "x; npm ci"',
  'npm audit', 'npm link', 'npm ln', 'npm help install', 'npm view ci', 'npm explain i',
  'npm exec -- echo npm ci', 'npx echo npm ci', 'powershell -File build.ps1 npm ci',
  'npm -C ../real ci', 'env -C ../real npm ci',
  "bash -c true; cat <<'EOF'\nnpm ci\nEOF", "bash <<'EOF'\necho 'npm ci'\nEOF",
], false);
cases(real, ["cd ../raptor-port; bash <<'EOF'\nnpm ci\nEOF"], true);
cases(app, ["bash <<'EOF'\ncd ../real && npm ci\nEOF"], false);

const home = { HOME: copy, TEMP: copy, TMP: copy, USERPROFILE: copy, CLAUDE_PROJECT_DIR: copy };
cases(app, ['cd ~/real && npm i', ...['HOME', 'TEMP', 'TMP', 'USERPROFILE'].map(k => 'cd "$' + k + '/real" && npm ci')], false, 'Bash', home);
// The project path is supplied to the hook, never assumed to be set in the tool.
cases(app, ['cd "$CLAUDE_PROJECT_DIR/real" && npm ci', 'cd "$CLAUDE_PROJECT_DIR"; npm ci',
  'cd $env:TEMP; npm ci', 'cd $temp; npm ci', 'cd $home; npm ci', 'env -C $temp npm ci',
  'npm --prefix "$CLAUDE_PROJECT_DIR" ci'], true, 'Bash', home);
cases(app, ['cd $env:CLAUDE_PROJECT_DIR; npm ci', 'Set-Location $env:HOME; npm ci',
  'cd $TEMP; npm ci', 'cd $USERPROFILE; npm ci', 'Set-Location $CLAUDE_PROJECT_DIR; npm ci',
  'cd $TMP; npm ci', 'Start-Process npm.cmd ci -WorkingDirectory $TEMP', 'npm ci --prefix $TEMP'],
  true, 'PowerShell', home);
cases(app, ['cd ~; npm ci', 'cd $HOME; npm ci', 'cd $env:tmp; npm ci', 'cd $Env:Temp; npm ci'],
  false, 'PowerShell', { ...home, HOME: app, USERPROFILE: real });
/* a backslash parts folders on Windows alone: on GitHub's Linux machines `copy\real` is one odd name, so these two are the PC's */
if (process.platform === 'win32') cases(app, ['cd $env:TEMP\\real; npm ci', 'cd "$env:USERPROFILE\\real"; npm ci'], false, 'PowerShell', home);
else test('PowerShell allows a folder written with a backslash', { skip: 'Windows alone parts folders with a backslash' }, () => {});
cases(real, ['cd ../raptor-port; cd $TEMP; npm ci'], true, 'PowerShell', { TEMP: real });
cases(real, ['cd ../raptor-port; cd $temp; npm ci', 'cd ../raptor-port; cd $temp; bash -c "npm ci"'],
  true, 'Bash', { TEMP: real });
cases(real, ['(cd ../raptor-port; npm test); cd $temp; npm ci'], false, 'Bash', { TEMP: real });
cases(real, ['cd "$HOME/raptor-port" && npm ci'], true, 'Bash', { HOME: copy });

// Keep these checks local and deterministic even on a PC with no network.
function failRead(t, method, path) {
  const read = fs[method];
  t.mock.method(fs, method, (p, ...args) => {
    if (p === path) throw new Error('unreachable');
    return read(p, ...args);
  });
  syncBuiltinESMExports();
  t.after(() => { t.mock.restoreAll(); syncBuiltinESMExports(); });
}
test('a throwing cd still checks nearby links', t => {
  failRead(t, 'statSync', resolve('//nohost/share'));
  assert.match(reason(app, 'cd //nohost/share; npm ci'), /INSTALL GUARD/);
});
test('one unreadable package marker does not hide the link beside it', t => {
  failRead(t, 'statSync', join(app, 'package.json'));
  assert.match(reason(app, 'npm ci'), /INSTALL GUARD/);
});
test('one unreadable candidate does not hide a later link', t => {
  failRead(t, 'lstatSync', join(copy, 'node_modules'));
  assert.match(reason(copy, 'cd "$unknown"; npm ci'), /INSTALL GUARD/);
});
test('a confirmed link is refused even without its destination', t => {
  failRead(t, 'readlinkSync', link);
  assert.match(reason(app, 'npm ci'), /links to another folder/);
});

cases(copy, ['cmd /c "cd raptor-port && npm ci"', 'cmd //c "cd /d raptor-port && npm ci"',
  'powershell -Command "cd raptor-port; npm ci"', 'pwsh -c "cd raptor-port; npm ci"'], true);
cases(app, ['bash -c "npm ci"'], true, 'PowerShell');
cases(app, ['npm ci 2>&1 | tail -20', 'npm ci > log 2>&1', 'echo y | npm install', 'npm ci &',
  'cmd //c rmdir "' + link + '" && npm ci'], true);
test('both drive spellings work without CLAUDE_PROJECT_DIR, including an explicit prefix', () => {
  const slash = app.replaceAll('\\', '/');
  const bash = slash.replace(/^([a-z]):/i, '/$1');
  for (const cwd of [slash, bash]) {
    assert.match(reason(cwd, 'npm ci'), /INSTALL GUARD/);
    assert.match(reason(real, 'npm --prefix "' + cwd + '" ci'), /INSTALL GUARD/);
  }
});
for (const name of ['$cash', '%name%']) test('literal working and project paths containing ' + name, () => {
  const dir = mkdtempSync(join(root, name));
  symlinkSync(target, join(dir, 'node_modules'), 'junction');
  assert.match(reason(dir, 'npm ci'), /INSTALL GUARD/);
  assert.match(reason(undefined, 'npm ci', 'PowerShell', { CLAUDE_PROJECT_DIR: dir }), /INSTALL GUARD/);
  assert.match(reason(real, 'cd $unknown; npm ci', 'Bash', { CLAUDE_PROJECT_DIR: dir }), /INSTALL GUARD/);
  assert.equal(reason(dir, 'cd ../repo/..; npm ci'), null);
});
test('a dangling junction is still a link and a plain file is not', () => {
  const dir = mkdtempSync(join(root, 'dangling-'));
  const path = join(dir, 'node_modules');
  symlinkSync(join(root, 'never created'), path, 'junction');
  check(dir, 'npm ci', 2);
  const plain = mkdtempSync(join(root, 'file-'));
  writeFileSync(join(plain, 'node_modules'), '');
  check(plain, 'npm ci', 0);
});
test('a large command reaches its final install well inside the five second timeout', () => {
  const command = 'echo "' + 'npm ci '.repeat(100000) + '"; npm ci';
  const start = performance.now();
  assert.match(reason(app, command), /INSTALL GUARD/);
  assert.ok(performance.now() - start < 2000);
});

for (const [shell, prefix] of [
  ...['Bash', 'PowerShell'].flatMap(shell => ['copy [one] (two)-', "sp & amp; it's [one]-"].map(name => [shell, name])),
  ['Bash', 'x&y;z,a=b^c-'], ['Bash', '\x60tick-'],
]) test(shell + ' advice removes only the junction on Windows: ' + prefix,
  { skip: process.platform !== 'win32' }, () => {
    const dir = mkdtempSync(join(root, prefix));
    const path = join(dir, 'node_modules');
    const marker = join(target, 'keep.txt');
    writeFileSync(marker, 'keep');
    symlinkSync(target, path, 'junction');
    const message = check(dir, 'npm ci', 2, shell);
    const command = message.split('\n').find(s => s.trimStart().startsWith(shell + ':')).split(/:\s+/, 2)[1];
    const quoted = path.replaceAll("'", shell === 'Bash' ? "'\\''" : "''");
    assert.equal(command, shell === 'Bash' ? "unlink '" + quoted + "'" : "(Get-Item -LiteralPath '" + quoted + "').Delete()");
    const result = shell === 'Bash'
      ? spawnSync('bash', ['-c', command], { encoding: 'utf8' })
      : spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], { encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(lstatSync(path, { throwIfNoEntry: false }), undefined);
    assert.equal(readFileSync(marker, 'utf8'), 'keep');
    check(dir, 'npm ci', 0, shell);
  });

test('settings describe the guard and its ruling', () => {
  const { description } = JSON.parse(readFileSync(new URL('../settings.json', import.meta.url), 'utf8'));
  assert.match(description, /install guard .*?D4121/);
});
