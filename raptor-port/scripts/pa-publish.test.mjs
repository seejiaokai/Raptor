/* THE PUBLISHING SCRIPT'S TESTS ([M365-HOSTING-TRIAL], the plan's T4; his D3366). Every refusal the script makes, and
 * a fake run of every step with Microsoft's tool stood in for, so it is shown that nothing is sent when a check fails,
 * that the checks run immediately before each send, and that each send aims at the test environment and account.
 * All ids and names here are made up.
 *
 * Run alone: node --test raptor-port/scripts/pa-publish.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { checkAuth, checkConfig, childEnv, newlyListed, parsePrivate } from './pa-publish-lib.mjs'
import { main } from './pa-publish.mjs'

const T = '11111111-2222-4333-8444-555555555555' // test tenant
const E = '66666666-7777-4888-8999-aaaaaaaaaaaa' // test environment
const A = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff' // admin object id
const M = '12345678-1234-4123-8123-123456789abc' // member object id
const WORK_T = '99999999-9999-4999-8999-999999999999' // another (work) tenant
const WORK_E = '88888888-8888-4888-8888-888888888888'
const SIGNIN = 'trial-admin@talontrial.onmicrosoft.com'
const PRIV = { PA_TENANT_ID: T, PA_ENVIRONMENT_ID: E, PA_ADMIN_OBJECT_ID: A, PA_MEMBER_OBJECT_ID: M, PA_ADMIN_SIGNIN: SIGNIN }
const privText = (o = PRIV) => Object.entries(o).map(([k, v]) => `${k}=${v}`).join('\n') + '\n'

// ---------- the private file ----------
test('the private file: all five present and real → read', () => {
  const r = parsePrivate('# a comment\n' + privText())
  assert.deepEqual(r.values, PRIV)
})

test('the private file: a missing name, a bad id, a bad sign-in name → refused', () => {
  const { PA_ADMIN_SIGNIN, ...noSignin } = PRIV
  assert.match(parsePrivate(privText(noSignin)).error, /no PA_ADMIN_SIGNIN/)
  assert.match(parsePrivate(privText({ ...PRIV, PA_ENVIRONMENT_ID: 'not-an-id' })).error, /PA_ENVIRONMENT_ID .* not an id/)
  assert.match(parsePrivate(privText({ ...PRIV, PA_ADMIN_SIGNIN: 'admin' })).error, /not a sign-in name/)
  assert.match(parsePrivate('just words\n').error, /not NAME=value/)
})

test('the private file: the example’s made-up values never pass for real ones', () => {
  assert.match(parsePrivate(privText({ ...PRIV, PA_TENANT_ID: '00000000-0000-4000-8000-000000000001' })).error, /example's made-up value/)
  assert.match(parsePrivate(privText({ ...PRIV, PA_ADMIN_SIGNIN: 'test-admin@example.invalid' })).error, /example's made-up value/)
})

// ---------- the account check ----------
test('the account: his test admin alone → passes, in any shape the tool may answer', () => {
  for (const shape of [
    { accounts: [{ username: SIGNIN, tenantId: T, active: true }] },
    { signedInAs: SIGNIN },
    { account: { email: SIGNIN.toUpperCase(), homeAccountId: `${A}.${T}` }, tenantDisplayName: 'Talon trial' },
    [{ user: `Signed in as ${SIGNIN}` }],
  ]) assert.deepEqual(checkAuth(JSON.stringify(shape), PRIV), { ok: true }, JSON.stringify(shape))
})

test('the account: not JSON, nobody signed in, or another account → refused', () => {
  assert.equal(checkAuth(`Signed in as ${SIGNIN}`, PRIV).ok, false) // the plain-words answer: --json is required
  assert.match(checkAuth('{}', PRIV).why, /no account is signed in/)
  assert.match(checkAuth(JSON.stringify({ username: 'me@work.example.gov' }), PRIV).why, /other than his test admin/)
  // his test admin AND his work account: refused, though one of them is right
  assert.match(checkAuth(JSON.stringify({ accounts: [{ username: SIGNIN }, { username: 'me@work.example.gov' }] }), PRIV).why, /other than his test admin/)
})

test('the account: two entries in a list → refused, even if neither names another address', () => {
  const r = checkAuth(JSON.stringify({ accounts: [{ username: SIGNIN, tenantId: T }, { id: WORK_T, tenantId: WORK_T }] }), PRIV)
  assert.equal(r.ok, false)
})

test('the account: the right name but another tenant → refused', () => {
  const r = checkAuth(JSON.stringify({ accounts: [{ username: SIGNIN, tenantId: WORK_T }] }), PRIV)
  assert.match(r.why, /tenant other than his test tenant/)
})

// ---------- the environment check ----------
test('the environment: the test one → passes; a display name beside it is no reason to refuse', () => {
  assert.deepEqual(checkConfig(JSON.stringify({ environmentId: E.toUpperCase(), environmentName: 'Talon trial', region: 'prod' }), PRIV), { ok: true })
})

test('the environment: none named, another one, or the tenant’s default → refused', () => {
  assert.match(checkConfig(JSON.stringify({ region: 'prod' }), PRIV).why, /names no environment/)
  assert.match(checkConfig(JSON.stringify({ environmentId: WORK_E }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig(JSON.stringify({ environmentId: `Default-${T}` }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig(JSON.stringify({ environmentId: E, other: { environment: WORK_E } }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig('not json', PRIV).why, /cannot be read/)
})

test('the environment: a hidden header (Microsoft’s sign-out) → refused', () => {
  assert.match(checkConfig(JSON.stringify({ environmentId: E, appSettings: { showHeader: false } }), PRIV).why, /hides the header/)
  assert.deepEqual(checkConfig(JSON.stringify({ environmentId: E, appSettings: { showHeader: true } }), PRIV), { ok: true })
})

// ---------- git and the child's settings ----------
test('git: only lines the step added are reported', () => {
  assert.deepEqual(newlyListed(' M a.txt\n', ' M a.txt\n?? power.config.json\n'), ['?? power.config.json'])
  assert.deepEqual(newlyListed('', ''), [])
})

test('the tool’s settings: nothing that picks another account or a service sign-in; the test environment set', () => {
  const env = childEnv({ PATH: 'x', PA_CLI_ACCOUNT: 'me@work.example.gov', PA_CLI_USE_SP_AUTH: 'true', CI: 'true',
    PA_CLI_SP_CLIENT_SECRET: 's', pa_cli_sp_tenant_id: WORK_T, PA_CLI_ENVIRONMENT_ID: WORK_E }, PRIV)
  assert.equal(env.PATH, 'x')
  for (const k of ['PA_CLI_ACCOUNT', 'PA_CLI_USE_SP_AUTH', 'CI', 'PA_CLI_SP_CLIENT_SECRET', 'pa_cli_sp_tenant_id']) assert.equal(k in env, false, k)
  assert.equal(env.PA_CLI_ENVIRONMENT_ID, E)
  assert.equal(env.PA_CLI_CLOUD, 'public')
})

// ---------- a fake run of each step ----------
function world({ auth = { accounts: [{ username: SIGNIN, tenantId: T }] }, config = { environmentId: E }, configAfterInit,
  priv = privText(), gitAfterSend = '', failBuild = false, noTool = false } = {}) {
  const files = new Map()
  if (priv !== null) files.set('PRIV', priv)
  if (config !== null) files.set('CONFIG', JSON.stringify(config))
  const calls = []
  let sent = false
  const deps = {
    root: '/r/raptor-port',
    env: { PATH: 'x', PA_CLI_ACCOUNT: 'me@work.example.gov' },
    log: () => {},
    exists: p => files.has(p.endsWith('.env.powerapps.local') ? 'PRIV' : 'CONFIG'),
    readFile: p => files.get(p.endsWith('.env.powerapps.local') ? 'PRIV' : 'CONFIG'),
    run(cmd, args, opts = {}) {
      calls.push({ cmd, args, env: opts.env })
      if (cmd === 'git') return { status: 0, stdout: sent ? gitAfterSend : '', stderr: '' }
      if (cmd === 'npm') return { status: failBuild ? 1 : 0, stdout: '', stderr: failBuild ? 'boom' : '' }
      if (noTool) return { status: 1, stdout: '', stderr: 'not found' }
      if (args[0] === '--version') return { status: 0, stdout: '1.4.2\n', stderr: '' }
      if (args[0] === 'auth') return { status: 0, stdout: JSON.stringify(auth), stderr: '' }
      sent = true
      if (args[1] === 'init') files.set('CONFIG', JSON.stringify(configAfterInit ?? { environmentId: E }))
      return { status: 0, stdout: 'done\n', stderr: '' }
    },
  }
  const sends = () => calls.filter(c => c.cmd === 'pa' && c.args[0] === 'app')
  return { deps, calls, sends }
}

test('push, all well: a fresh build, then the account check, then the push — aimed at the test environment', () => {
  const w = world()
  assert.equal(main(['push'], w.deps), 0)
  const order = w.calls.map(c => c.cmd === 'pa' ? `pa ${c.args.slice(0, 2).join(' ')}` : c.cmd)
  const iBuild = order.indexOf('npm'), iAuth = order.indexOf('pa auth status'), iPush = order.indexOf('pa app push')
  assert.ok(iBuild >= 0 && iBuild < iAuth && iAuth < iPush, order.join(' → '))
  const push = w.sends()[0]
  assert.deepEqual(push.args, ['app', 'push', '--non-interactive'])
  assert.equal(push.env.PA_CLI_ENVIRONMENT_ID, E)
  assert.equal('PA_CLI_ACCOUNT' in push.env, false)
})

test('push: another account signed in → nothing sent', () => {
  const w = world({ auth: { accounts: [{ username: 'me@work.example.gov', tenantId: WORK_T }] } })
  assert.equal(main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
})

test('push: the config points at another environment → no build, nothing sent', () => {
  const w = world({ config: { environmentId: WORK_E } })
  assert.equal(main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.equal(w.calls.some(c => c.cmd === 'npm'), false)
})

test('push: no config yet, or a failed build → nothing sent', () => {
  let w = world({ config: null })
  assert.equal(main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  w = world({ failBuild: true })
  assert.equal(main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
})

test('every step: no private file, or no tool → nothing sent, not even a question to the tool', () => {
  for (const step of ['check', 'init', 'push', 'share']) {
    const w = world({ priv: null })
    assert.equal(main([step], w.deps), 1)
    assert.deepEqual(w.calls, [], step)
    const v = world({ noTool: true })
    assert.equal(main([step], v.deps), 1)
    assert.deepEqual(v.sends(), [], step)
  }
})

test('init: set up against the private file’s environment; refused once set up; its file checked straight after', () => {
  let w = world({ config: null })
  assert.equal(main(['init'], w.deps), 0)
  const init = w.sends()[0]
  assert.deepEqual(init.args, ['app', 'init', '--display-name', 'Raptor', '--environment-id', E, '--build-path', './dist-powerapps'])
  w = world()
  assert.equal(main(['init'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  w = world({ config: null, configAfterInit: { environmentId: WORK_E } })
  assert.equal(main(['init'], w.deps), 1)
  w = world({ config: null, auth: {} })
  assert.equal(main(['init'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
})

test('share: the member test account, play access only, after the checks', () => {
  const w = world()
  assert.equal(main(['share'], w.deps), 0)
  assert.deepEqual(w.sends()[0].args, ['app', 'share', '--principal', M, '--access', 'play'])
  const bad = world({ config: { environmentId: WORK_E } })
  assert.equal(main(['share'], bad.deps), 1)
  assert.deepEqual(bad.sends(), [])
})

test('check: sends nothing', () => {
  const w = world()
  assert.equal(main(['check'], w.deps), 0)
  assert.deepEqual(w.sends(), [])
})

test('a send that leaves a file git would commit → reported as a failure', () => {
  const w = world({ gitAfterSend: '?? raptor-port/.pa-cache/token.json\n' })
  assert.equal(main(['push'], w.deps), 1)
})

test('an unknown step → refused, nothing run', () => {
  const w = world()
  assert.equal(main(['publish-everything'], w.deps), 1)
  assert.deepEqual(w.calls, [])
})
