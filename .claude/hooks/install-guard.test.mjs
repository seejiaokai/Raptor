// D4121. Only the hook runs. The install commands are text on its input.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
  for (const text of [target, 'cmd /c rmdir "' + link + '"', 'cmd //c rmdir "' + link.replaceAll('/', '\\') + '"',
    '(Get-Item "' + link + '").Delete()']) assert.ok(reason.includes(text), reason);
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
