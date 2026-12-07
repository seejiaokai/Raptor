/* THE PUBLISHING SCRIPT'S TESTS ([M365-HOSTING-TRIAL], the plan's T4; his D3366). Every refusal the script makes, and
 * a fake run of every step with Microsoft's tool, git, the build and Microsoft's sign-in discovery stood in for, so it
 * is shown that nothing is sent when a check fails, in what ORDER each step asks and sends (the whole order, not first
 * positions), and that each send aims at the test environment and is checked again after it.
 *
 * Each test's name ends with the fix it holds — "(fix 3)" is point 3 of the fix list written after the script's four
 * reads, raptor-port/docs/superpowers/briefs/2026-12-08-hosting-trial-t4-fix-spec.md.
 *
 * All ids and names here are made up; the sign-in domain is contoso.onmicrosoft.com, Microsoft's own documentation
 * name, never one that could be his. The shapes of `pa auth status --json` and power.config.json are NOT Microsoft's
 * — it documents neither — and the first real ones, read on his PC, are to be pinned here with their values made up.
 *
 * Run alone: node --test raptor-port/scripts/pa-publish.test.mjs */
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as lib from './pa-publish-lib.mjs'
import * as script from './pa-publish.mjs'

const { buildEnv, checkAuth, checkAuthWords, checkConfig, checkDiscovery, childEnv, isInside, mask, newlyListed, parsePrivate, pickTool, privateValuesIn } = lib
const { main, runCommand } = script

const T = '11111111-2222-4333-8444-555555555555' // test tenant
const E = '66666666-7777-4888-8999-aaaaaaaaaaaa' // test environment
const A = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff' // admin object id
const M = '12345678-1234-4123-8123-123456789abc' // member object id
const M2 = '12345678-1234-4123-8123-cba987654321' // another member id, for a private file edited mid-run
const WORK_T = '99999999-9999-4999-8999-999999999999' // another (work) tenant
const WORK_O = '77777777-7777-4777-8777-777777777777' // another (work) account's id
const WORK_E = '88888888-8888-4888-8888-888888888888'
const SIGNIN = 'trial-admin@contoso.onmicrosoft.com'
const WORK = 'me@work.example.gov'
const PRIV = { PA_TENANT_ID: T, PA_ENVIRONMENT_ID: E, PA_ADMIN_OBJECT_ID: A, PA_MEMBER_OBJECT_ID: M, PA_ADMIN_SIGNIN: SIGNIN }
const privText = (o = PRIV) => Object.entries(o).map(([k, v]) => `${k}=${v}`).join('\n') + '\n'
const J = JSON.stringify
const CONFIG = { environmentId: E, buildPath: './dist-powerapps', appSettings: { showHeader: true } }
const GOOD = { accounts: [{ username: SIGNIN, tenantId: T, active: true }] }
const WORDS = `Signed in as ${SIGNIN}\n`
const ISSUER = t => J({ issuer: `https://login.microsoftonline.com/${t}/v2.0` })

// ---------- the private file ----------
test('the private file: all five present and real → read; a byte-order mark and Windows line ends too', () => {
  assert.deepEqual(parsePrivate('# a comment\n' + privText()).values, PRIV)
  assert.deepEqual(parsePrivate('\uFEFF' + privText().replace(/\n/g, '\r\n')).values, PRIV)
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

test('the private file: a sign-in name not on a test tenant’s own onmicrosoft.com domain → refused (fix 2)', () => {
  assert.match(parsePrivate(privText({ ...PRIV, PA_ADMIN_SIGNIN: WORK })).error, /onmicrosoft\.com/)
  assert.match(parsePrivate(privText({ ...PRIV, PA_ADMIN_SIGNIN: 'me@onmicrosoft.com.example.gov' })).error, /onmicrosoft\.com/)
  // the domain reaches an address asked of Microsoft: nothing but a plain domain may be in it
  assert.ok(parsePrivate(privText({ ...PRIV, PA_ADMIN_SIGNIN: 'a@evil.example/x?.onmicrosoft.com' })).error)
})

test('the private file: a name given twice → refused (fix 2)', () => {
  assert.match(parsePrivate(privText() + `PA_ENVIRONMENT_ID=${WORK_E}\n`).error, /PA_ENVIRONMENT_ID twice/)
})

test('the private file: a malformed line is named by its number, never its text (fix 2)', () => {
  const r = parsePrivate(`# note\nPA_TENANT_ID: ${T}\nPA_ADMIN_SIGNIN ${SIGNIN}\n`)
  assert.match(r.error, /line 2/)
  assert.doesNotMatch(r.error, /1111|contoso|PA_TENANT_ID/)
})

// ---------- Microsoft's sign-in discovery: the private file must not vouch for itself ----------
test('discovery: the domain’s tenant is the private file’s → passes; another, none, or no answer → refused (fix 2)', () => {
  assert.deepEqual(checkDiscovery(ISSUER(T.toUpperCase()), PRIV), { ok: true })
  assert.match(checkDiscovery(ISSUER(WORK_T), PRIV).why, /tenant other than the private file's/)
  assert.match(checkDiscovery(null, PRIV).why, /did not answer/)
  assert.match(checkDiscovery('<html>sign in</html>', PRIV).why, /did not answer/)
  assert.match(checkDiscovery(J({ issuer: 'https://login.microsoftonline.com/{tenantid}/v2.0' }), PRIV).why, /did not answer/)
  assert.match(checkDiscovery(J({ issuer: `https://elsewhere.example/${T}/v2.0` }), PRIV).why, /did not answer/)
})

// ---------- the account check, as JSON ----------
test('the account: his test admin alone → passes, in each made-up shape tried here (fix 1, fix 12)', () => {
  for (const shape of [
    GOOD,
    { signedInAs: SIGNIN },
    { account: { email: SIGNIN.toUpperCase(), homeAccountId: `${A}.${T}` }, tenantDisplayName: 'Contoso trial' },
    [{ user: `Signed in as ${SIGNIN}` }],
    { account: { username: SIGNIN, localAccountId: A, environment: 'login.windows.net', scopes: ['https://api.powerplatform.com/.default'] } },
    { account: { username: SIGNIN, authority: `https://login.microsoftonline.com/${T}`, tenant: { id: T } }, signedIn: true },
  ]) assert.deepEqual(checkAuth(J(shape), PRIV), { ok: true }, J(shape))
})

test('the account: a notice line before the JSON is read past; anything else unreadable → refused (fix 1a)', () => {
  assert.deepEqual(checkAuth(`A new version of pa is available.\n${J(GOOD)}`, PRIV), { ok: true })
  assert.equal(checkAuth(`${J(GOOD)}\nand a line after`, PRIV).ok, false)
  assert.equal(checkAuth(`Signed in as ${SIGNIN}`, PRIV).ok, false) // the plain-words answer is not this check's
})

test('the account: nobody signed in, or another account → refused', () => {
  assert.match(checkAuth('{}', PRIV).why, /no account is signed in/)
  assert.match(checkAuth(J({ username: WORK }), PRIV).why, /other than his test admin/)
  // his test admin AND his work account: refused, though one of them is right
  assert.match(checkAuth(J({ accounts: [{ username: SIGNIN }, { username: WORK }] }), PRIV).why, /other than his test admin/)
})

test('the account: a second account named only by a KEY → refused (fix 1b)', () => {
  assert.match(checkAuth(J({ active: SIGNIN, accounts: { [SIGNIN]: { name: 'Trial admin' }, [WORK]: { name: 'Me', active: true } } }), PRIV).why, /other than his test admin/)
  assert.match(checkAuth(J({ accounts: { [SIGNIN]: {}, [WORK]: {} }, note: SIGNIN }), PRIV).why, /other than his test admin/)
})

test('the account: an id that is not the test tenant’s or the test admin’s, wherever it sits → refused (fix 1c)', () => {
  const refused = shape => assert.match(checkAuth(J(shape), PRIV).why || 'PASSED', /names an account or tenant the private file does not/, J(shape))
  // the right name, another tenant: directly, one level down, inside "<object id>.<tenant id>", inside an address
  refused({ accounts: [{ username: SIGNIN, tenantId: WORK_T }] })
  refused({ account: { username: SIGNIN }, tenant: { id: WORK_T, displayName: 'Work' } })
  for (const [k, v] of [['tid', WORK_T], ['realm', WORK_T], ['homeAccountId', `${A}.${WORK_T}`],
    ['authority', `https://login.microsoftonline.com/${WORK_T}`], ['issuer', `https://sts.windows.net/${WORK_T}/`], ['environment', `Default-${WORK_T}`]]) {
    refused({ account: { username: SIGNIN, [k]: v } })
  }
  // a second account that has no e-mail at all, named by an id in a KEY, or in a value beside the right account
  refused({ account: { username: SIGNIN }, [`${WORK_O}.${T}`]: 'cached' })
  refused({ account: { username: SIGNIN }, activeAccount: { objectId: WORK_O } })
  // an id of nobody's the private file knows — the member's, the environment's, Microsoft's own: refused until pinned
  refused({ account: { username: SIGNIN }, appId: M })
})

test('the account: his test admin named, but said not to be active, or nobody signed in → refused (fix 1d)', () => {
  const refused = shape => assert.match(checkAuth(J(shape), PRIV).why || 'PASSED', /not the active one, or that nobody is signed in/, J(shape))
  refused({ signedIn: false, accounts: [], hint: `run pa auth login --account ${SIGNIN}` })
  refused({ accounts: [{ username: SIGNIN, active: false }] })
  refused({ account: { username: SIGNIN, isCurrent: 'False' } })
  refused({ account: { username: SIGNIN }, logged_in: false })
  // a false that says nothing about who is signed in is no reason to refuse
  assert.deepEqual(checkAuth(J({ account: { username: SIGNIN, guest: false } }), PRIV), { ok: true })
})

test('the account: more than one of anything that could be an account → refused, on cases only this rule refuses (fix 1e, fix 12)', () => {
  const refused = shape => assert.match(checkAuth(J(shape), PRIV).why || 'PASSED', /more than one account/, J(shape))
  // neither entry names another address, tenant or id
  refused({ accounts: [{ username: SIGNIN }, { id: 'x' }] })
  refused({ accounts: [SIGNIN, 'WORK/me'] })
  // accounts kept as a map, not a list
  refused({ accounts: { first: { username: SIGNIN }, second: { name: 'Me' } } })
  refused({ users: { 0: { username: SIGNIN }, 1: { name: 'Me' } } })
  // it fails closed on a list of two of anything: until the first real answer is pinned, two tokens read as two accounts
  refused({ account: { username: SIGNIN }, tokens: [{ resource: 'a' }, { resource: 'b' }] })
  // two objects that sit under no account, user or identity are not two accounts
  assert.deepEqual(checkAuth(J({ account: { username: SIGNIN }, tool: { name: 'pa' } }), PRIV), { ok: true })
})

// ---------- the account check, in words ----------
test('the account in words: "Signed in as <his test admin>", once, nobody else, no starred list (fix 1f)', () => {
  assert.deepEqual(checkAuthWords(WORDS, PRIV), { ok: true })
  assert.deepEqual(checkAuthWords(`A new version of pa is available.\r\n  Signed in as ${SIGNIN.toUpperCase()}.\r\n`, PRIV), { ok: true })
  // several accounts: Microsoft's documented list, the active one starred — refused even when the star is his admin's
  assert.match(checkAuthWords(`  ${WORK}\n* ${SIGNIN}\n`, PRIV).why, /other than his test admin/)
  assert.match(checkAuthWords(`* ${SIGNIN}\n  Work Me\n`, PRIV).why, /lists accounts/)
  assert.match(checkAuthWords(`Signed in as ${WORK}\n`, PRIV).why, /other than his test admin/)
  // none active, nobody signed in, the name only a hint, the JSON answer, the name said twice
  for (const text of ['Multiple accounts found. Run pa auth switch to choose one.\n', '', 'Not signed in.\n',
    `Not signed in. Run pa auth login --account ${SIGNIN}\n`, J(GOOD), `Signed in as ${SIGNIN}\nSigned in as ${SIGNIN}\n`]) {
    assert.match(checkAuthWords(text, PRIV).why || 'PASSED', /did not say "Signed in as"/, text)
  }
})

// ---------- the config check ----------
test('the config: the test environment, the Power Apps build, the header shown → passes; a display name or an address beside the id is no reason to refuse', () => {
  assert.deepEqual(checkConfig(J(CONFIG), PRIV), { ok: true })
  assert.deepEqual(checkConfig(J({ environmentId: E.toUpperCase(), environmentName: 'Contoso trial', environmentUrl: 'https://org.crm5.dynamics.com', region: 'prod', buildPath: 'dist-powerapps' }), PRIV), { ok: true })
})

test('the environment: none named, another one, or the tenant’s default → refused', () => {
  const c = o => J({ buildPath: './dist-powerapps', ...o })
  assert.match(checkConfig(c({ region: 'prod' }), PRIV).why, /names no environment/)
  assert.match(checkConfig(c({ environmentId: WORK_E }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig(c({ environmentId: `Default-${T}` }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig(c({ environmentId: E, other: { environment: WORK_E } }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig('not json', PRIV).why, /cannot be read/)
})

test('the environment is read by its whole key path: nested right → passes, nested wrong → refused (fix 4)', () => {
  const c = o => J({ buildPath: './dist-powerapps', ...o })
  assert.deepEqual(checkConfig(c({ environment: { id: E, name: 'Contoso trial' } }), PRIV), { ok: true })
  assert.match(checkConfig(c({ environmentId: E, target: { environment: { id: WORK_E } } }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig(c({ environmentId: E, environment: { id: WORK_E } }), PRIV).why, /other than his test environment/)
  assert.match(checkConfig(c({ environments: { [E]: { name: 'trial' }, [WORK_E]: { name: 'work' } } }), PRIV).why, /other than his test environment/)
  // an id that sits under no environment is not one
  assert.match(checkConfig(c({ appId: E }), PRIV).why, /names no environment/)
})

test('the build folder: must be named, and be the Power Apps build (fix 3)', () => {
  const c = o => J({ environmentId: E, ...o })
  for (const ok of ['./dist-powerapps', 'dist-powerapps', 'dist-powerapps/', '.\\dist-powerapps\\']) assert.deepEqual(checkConfig(c({ buildPath: ok }), PRIV), { ok: true }, ok)
  assert.deepEqual(checkConfig(c({ build: { path: './dist-powerapps' } }), PRIV), { ok: true })
  assert.match(checkConfig(c({}), PRIV).why, /names no build folder/)
  for (const bad of ['./dist', 'dist', '../dist-powerapps', 'C:/x/dist-powerapps', './dist-powerapps/old', '', null, 7]) {
    assert.match(checkConfig(c({ buildPath: bad }), PRIV).why, /build folder other than the Power Apps build/, String(bad))
  }
  assert.match(checkConfig(c({ buildPath: './dist-powerapps', app: { build_path: './dist' } }), PRIV).why, /build folder other than/)
})

test('the header (Microsoft’s sign-out) hidden under either name, as a value or as text → refused (fix 5, fix 12)', () => {
  const c = appSettings => J({ ...CONFIG, appSettings })
  for (const hidden of [{ showHeader: false }, { showHeader: 'false' }, { showHeader: 'False' }, { showHeader: 0 }, { showHeader: null },
    { hideHeader: true }, { hideHeader: 'TRUE' }, { hideHeader: 1 }, { header: { hideHeader: 'yes' } }, { show: { header: false } }]) {
    assert.match(checkConfig(c(hidden), PRIV).why || 'PASSED', /hides the header/, J(hidden))
  }
  for (const shown of [{ showHeader: true }, { showHeader: 'True' }, { hideHeader: false }, { hideHeader: 'false' }, {}]) {
    assert.deepEqual(checkConfig(c(shown), PRIV), { ok: true }, J(shown))
  }
})

// ---------- the settings, the mask, the tool's path ----------
test('git: only the lines a step added are reported', () => {
  assert.deepEqual(newlyListed('!! a/\n', '!! a/\n!! raptor-port/power.config.json\n'), ['!! raptor-port/power.config.json'])
  assert.deepEqual(newlyListed('', ''), [])
})

test('the tool’s settings: no inherited setting of the tool’s, no service sign-in; the test environment and the build folder set (fix 3)', () => {
  const env = childEnv({ PATH: 'x', PA_CLI_ACCOUNT: WORK, PA_CLI_USE_SP_AUTH: 'true', CI: 'true',
    PA_CLI_SP_CLIENT_SECRET: 's', pa_cli_sp_tenant_id: WORK_T, PA_CLI_ENVIRONMENT_ID: WORK_E, PA_CLI_APP_BUILD_PATH: './dist' }, PRIV)
  assert.equal(env.PATH, 'x')
  for (const k of ['PA_CLI_ACCOUNT', 'PA_CLI_USE_SP_AUTH', 'CI', 'PA_CLI_SP_CLIENT_SECRET', 'pa_cli_sp_tenant_id']) assert.equal(k in env, false, k)
  assert.equal(env.PA_CLI_ENVIRONMENT_ID, E)
  assert.equal(env.PA_CLI_APP_BUILD_PATH, './dist-powerapps')
  assert.equal(env.PA_CLI_CLOUD, 'public')
  assert.equal(env.PA_CLI_TELEMETRY, 'off')
})

test('the build’s settings: no private name and no VITE_ name from his shell (fix 3)', () => {
  const env = buildEnv({ PATH: 'x', PA_TENANT_ID: WORK_T, pa_admin_object_id: WORK_O, PA_MEMBER_OBJECT_ID: M2, PA_ENVIRONMENT_ID: WORK_E,
    PA_ADMIN_SIGNIN: WORK, VITE_SECRET: 's', vite_other: 'o', NODE_ENV: 'production' })
  assert.deepEqual(env, { PATH: 'x', NODE_ENV: 'production' })
})

test('the mask: every private value becomes a word for it, in any letter case (fix 11)', () => {
  const out = mask(`Published as ${SIGNIN.toUpperCase()} (${A}) for ${M}: https://apps.powerapps.com/play/e/${E.toUpperCase()}/a/app1?tenantId=${T}&hint=${SIGNIN.replace('@', '%40')}`, PRIV)
  assert.equal(out, 'Published as <test admin> (<test admin id>) for <member id>: https://apps.powerapps.com/play/e/<test environment>/a/app1?tenantId=<test tenant>&hint=<test admin>')
  assert.equal(mask('nothing private', PRIV), 'nothing private')
})

test('the build search: the NAMES of the private values a text holds, never the values (fix 3)', () => {
  assert.deepEqual(privateValuesIn(`var t="${T.toUpperCase()}",u="${SIGNIN}"`, PRIV), ['PA_TENANT_ID', 'PA_ADMIN_SIGNIN'])
  assert.deepEqual(privateValuesIn('a one-way digest: 9f86d081884c7d65', PRIV), [])
})

test('which pa: the program’s full path from the shell’s answer; a bare name or a shell character → refused (fix 9)', () => {
  const npm = 'C:\\Users\\x\\AppData\\Roaming\\npm'
  assert.deepEqual(pickTool(`${npm}\\pa\r\n${npm}\\pa.cmd\r\n`, 'win32'), { path: `${npm}\\pa.cmd` })
  assert.deepEqual(pickTool('/usr/local/bin/pa\n', 'linux'), { path: '/usr/local/bin/pa' })
  assert.match(pickTool('', 'win32').error, /not installed/)
  assert.match(pickTool(`${npm}\\pa\r\n`, 'win32').error, /not installed/) // no program's ending: not what the shell would run
  assert.match(pickTool('pa\n', 'linux').error, /full path/) // an alias or a shell function
  for (const ch of ['"', '%', '!', '^', '&', '|', '<', '>']) assert.match(pickTool(`C:\\tools${ch}x\\pa.cmd`, 'win32').error, /character the shell acts on/, ch)
  assert.equal(isInside('C:\\Repo\\raptor-port\\node_modules\\.bin\\pa.cmd', 'c:/repo/'), true)
  assert.equal(isInside('C:\\Repository\\pa.cmd', 'C:\\Repo'), false)
})

// ---------- a fake run of each step ----------
// Microsoft's tool, git, the build and the discovery are stood in for. `events` is the whole run in order — every
// read of the private file and the config, every question and the send — so a test can hold a step's exact position.
const TOOL = 'C:\\Users\\x\\AppData\\Roaming\\npm\\pa.cmd'
function world({ auth = GOOD, authAfter = auth, words = WORDS, wordsAfter = words, config = CONFIG, configAfterInit = CONFIG, configAfterBuild,
  priv = privText(), privLater, gitBefore = '', gitAfterSend = '', gitUnreadable = () => false, ignoredAfterSend = '', failBuild = false,
  where = `C:\\Users\\x\\AppData\\Roaming\\npm\\pa\r\n${TOOL}\r\n`, noVersion = false, sendResult = { status: 0, stdout: 'done\n', stderr: '' },
  discovery = ISSUER(T), build = { 'index.html': '<html></html>', 'assets/app.js': 'digest:9f86d081884c7d65' }, env = { PATH: 'x', PA_CLI_ACCOUNT: WORK } } = {}) {
  const files = new Map()
  if (priv !== null) files.set('PRIV', priv)
  if (config !== null) files.set('CONFIG', J(config))
  const calls = []
  const events = []
  const logs = []
  let sent = false
  let privReads = 0
  const which = p => (p.endsWith('.env.powerapps.local') ? 'PRIV' : p.endsWith('power.config.json') ? 'CONFIG' : null)
  const deps = {
    root: '/r/raptor-port',
    env,
    platform: 'win32',
    log: s => logs.push(String(s)),
    exists: p => files.has(which(p)),
    readFile(p) {
      const w = which(p)
      if (w === 'PRIV') {
        events.push('private file')
        return ++privReads > 1 && privLater ? privLater : files.get('PRIV')
      }
      if (w === 'CONFIG') {
        events.push('config')
        return files.get('CONFIG')
      }
      const name = Object.keys(build).find(f => p.replace(/\\/g, '/').endsWith(`dist-powerapps/${f}`))
      return build[name]
    },
    listFiles() {
      events.push('build search')
      return Object.keys(build)
    },
    realpath: p => p,
    discover(domain) {
      events.push(`discovery ${domain}`)
      if (discovery instanceof Error) throw discovery
      return discovery
    },
    run(cmd, args, opts = {}) {
      const call = { cmd, args, env: opts.env }
      calls.push(call)
      if (cmd === 'git') {
        const ignored = args.includes('--ignored')
        events.push(ignored ? 'git ignored' : 'git tree')
        if (gitUnreadable({ sent, ignored })) return { status: 128, stdout: '', stderr: 'fatal' }
        if (ignored) return { status: 0, stdout: `!! raptor-port/node_modules/\n${sent ? ignoredAfterSend : ''}`, stderr: '' }
        return { status: 0, stdout: sent ? gitAfterSend : gitBefore, stderr: '' }
      }
      if (cmd === 'npm') {
        events.push('build')
        if (configAfterBuild) files.set('CONFIG', J(configAfterBuild))
        return { status: failBuild ? 1 : 0, stdout: '', stderr: failBuild ? 'boom' : '' }
      }
      if (cmd === 'where' || cmd === 'command') {
        events.push('where')
        return { status: where ? 0 : 1, stdout: where, stderr: '' }
      }
      // anything else is Microsoft's tool, by whatever name the script runs it
      call.tool = true
      if (args[0] === '--version') {
        events.push('version')
        return noVersion ? { status: 1, stdout: '', stderr: 'not found' } : { status: 0, stdout: '1.4.2\n', stderr: '' }
      }
      if (args[0] === 'auth') {
        const json = args.includes('--json')
        events.push(json ? 'account json' : 'account words')
        return { status: 0, stdout: json ? J(sent ? authAfter : auth) : (sent ? wordsAfter : words), stderr: '' }
      }
      events.push(`SEND ${args[1]}`)
      sent = true
      if (args[1] === 'init') files.set('CONFIG', J(configAfterInit))
      return sendResult
    },
  }
  const sends = () => calls.filter(c => c.tool && c.args[0] === 'app')
  const last = () => logs[logs.length - 1] || ''
  return { deps, calls, events, logs, sends, last }
}

const BEFORE_ANY = ['private file', 'where', 'version']
const CHECKS = ['discovery contoso.onmicrosoft.com', 'account json', 'account words']
const AFTER_SEND = ['account json', 'account words', 'git tree']

test('push, all well: the whole order — build, then every check, the push straight after the account check, the account and git again (fix 7, fix 12)', async () => {
  const w = world()
  assert.equal(await main(['push'], w.deps), 0)
  assert.deepEqual(w.events, [...BEFORE_ANY, 'git tree', 'config', 'build',
    'private file', 'git tree', 'config', 'build search', ...CHECKS, 'SEND push', ...AFTER_SEND])
  const push = w.sends()[0]
  assert.deepEqual(push.args, ['app', 'push', '--non-interactive'])
  assert.equal(push.env.PA_CLI_ENVIRONMENT_ID, E)
  assert.equal(push.env.PA_CLI_APP_BUILD_PATH, './dist-powerapps')
  assert.equal('PA_CLI_ACCOUNT' in push.env, false)
  assert.match(w.last(), /^DONE — published/)
})

test('init, all well: the whole order; set up against the private file’s environment; its file checked straight after (fix 7, fix 12)', async () => {
  const w = world({ config: null })
  assert.equal(await main(['init'], w.deps), 0)
  assert.deepEqual(w.events, [...BEFORE_ANY, 'private file', 'git tree', 'git ignored', ...CHECKS, 'SEND init', ...AFTER_SEND, 'git ignored', 'config'])
  assert.deepEqual(w.sends()[0].args, ['app', 'init', '--display-name', 'Raptor', '--environment-id', E, '--build-path', './dist-powerapps'])
  assert.match(w.last(), /^DONE — set up/)
})

test('share, all well: the whole order; the member test account, play access only (fix 7, fix 12)', async () => {
  const w = world()
  assert.equal(await main(['share'], w.deps), 0)
  assert.deepEqual(w.events, [...BEFORE_ANY, 'private file', 'git tree', 'config', ...CHECKS, 'SEND share', ...AFTER_SEND])
  assert.deepEqual(w.sends()[0].args, ['app', 'share', '--principal', M, '--access', 'play'])
  assert.match(w.last(), /^DONE — shared/)
})

test('check: every check a send would make, and nothing sent (fix 7)', async () => {
  const w = world()
  assert.equal(await main(['check'], w.deps), 0)
  assert.deepEqual(w.events, [...BEFORE_ANY, 'git tree', 'config', ...CHECKS])
  assert.deepEqual(w.sends(), [])
  assert.match(w.last(), /^DONE — every check held and nothing was sent/)
})

test('every question to the tool — who is signed in, both ways, and the version — runs with the cleaned settings (fix 12)', async () => {
  const w = world()
  await main(['push'], w.deps)
  const tool = w.calls.filter(c => c.tool)
  assert.equal(tool.filter(c => c.args[0] === 'auth').length, 4)
  for (const c of tool) {
    assert.equal('PA_CLI_ACCOUNT' in c.env, false, c.args.join(' '))
    assert.equal(c.env.PA_CLI_ENVIRONMENT_ID, E, c.args.join(' '))
  }
})

test('every step: the wrong account, in either answer → STOPPED, nothing sent (fix 1f, fix 12)', async () => {
  for (const step of ['init', 'push', 'share']) {
    for (const bad of [{ auth: { accounts: [{ username: WORK, tenantId: WORK_T }] } }, { auth: {} }, { words: `  ${WORK}\n* ${SIGNIN}\n` }, { words: 'Run pa auth switch\n' }]) {
      const w = world({ config: step === 'init' ? null : CONFIG, ...bad })
      assert.equal(await main([step], w.deps), 1, step)
      assert.deepEqual(w.sends(), [], `${step} ${J(bad)}`)
      assert.match(w.last(), /^STOPPED — nothing sent/)
    }
  }
})

test('every step: Microsoft’s discovery names another tenant, or does not answer → STOPPED, nothing sent, the tool not even asked who is signed in (fix 2, fix 12)', async () => {
  for (const step of ['check', 'init', 'push', 'share']) {
    for (const discovery of [ISSUER(WORK_T), null, new Error('timed out')]) {
      const w = world({ config: step === 'init' ? null : CONFIG, discovery })
      assert.equal(await main([step], w.deps), 1, step)
      assert.deepEqual(w.sends(), [], step)
      assert.equal(w.events.includes('account json'), false, step)
      assert.match(w.last(), /^STOPPED — nothing sent\. .*(sign-in discovery|sign-in domain)/)
    }
  }
})

test('push: the config points at another environment → no build, nothing sent', async () => {
  const w = world({ config: { ...CONFIG, environmentId: WORK_E } })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.equal(w.events.includes('build'), false)
})

test('push: the config changed while the build ran → nothing sent: it is checked again after the build (fix 12)', async () => {
  for (const configAfterBuild of [{ ...CONFIG, environmentId: WORK_E }, { ...CONFIG, buildPath: './dist' }, { ...CONFIG, appSettings: { showHeader: 'false' } }]) {
    const w = world({ configAfterBuild })
    assert.equal(await main(['push'], w.deps), 1)
    assert.ok(w.events.includes('build'))
    assert.deepEqual(w.sends(), [])
    assert.match(w.last(), /^STOPPED — nothing sent/)
  }
})

test('push: no config yet, or a failed build → nothing sent', async () => {
  let w = world({ config: null })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  w = world({ failBuild: true })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.match(w.last(), /^STOPPED — nothing sent\. the Power Apps build failed/)
})

test('push: the build runs without the private names or any VITE_ name from his shell (fix 3)', async () => {
  const w = world({ env: { PATH: 'x', PA_TENANT_ID: WORK_T, PA_ADMIN_OBJECT_ID: WORK_O, VITE_X: 'y' } })
  assert.equal(await main(['push'], w.deps), 0)
  assert.deepEqual(w.calls.find(c => c.cmd === 'npm').env, { PATH: 'x' })
})

test('push: a private value raw in the fresh build, or no fresh build → nothing sent; the value is named, never printed (fix 3)', async () => {
  let w = world({ build: { 'index.html': '<html></html>', 'assets/app.js': `const tenant="${T}"` } })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.match(w.last(), /^STOPPED — nothing sent\. the fresh build holds a private value .*PA_TENANT_ID, in dist-powerapps\/assets\/app\.js/)
  assert.doesNotMatch(w.logs.join('\n'), new RegExp(T))
  w = world({ build: { 'assets/app.js': 'x' } })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.match(w.last(), /fresh Power Apps build is not in dist-powerapps/)
})

test('every step: no private file → nothing run at all; no tool → nothing sent', async () => {
  for (const step of ['check', 'init', 'push', 'share']) {
    const w = world({ priv: null })
    assert.equal(await main([step], w.deps), 1)
    assert.deepEqual(w.calls, [], step)
    assert.match(w.last(), /^STOPPED — nothing sent/)
    for (const none of [{ where: '' }, { noVersion: true }]) {
      const v = world(none)
      assert.equal(await main([step], v.deps), 1)
      assert.deepEqual(v.sends(), [], step)
      assert.match(v.last(), /^STOPPED — nothing sent\. Microsoft's publishing tool/)
    }
  }
})

test('init: refused once set up; a wrong file written by it → FAILED, the words saying the set-up did run', async () => {
  let w = world()
  assert.equal(await main(['init'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.match(w.last(), /^STOPPED — nothing sent\. power\.config\.json is already there/)
  for (const configAfterInit of [{ ...CONFIG, environmentId: WORK_E }, { environmentId: E, buildPath: './dist' }]) {
    w = world({ config: null, configAfterInit })
    assert.equal(await main(['init'], w.deps), 1)
    assert.equal(w.sends().length, 1)
    assert.match(w.last(), /^FAILED — the set-up ran, but power\.config\.json/)
  }
})

test('share: a wrong config → nothing sent', async () => {
  const w = world({ config: { ...CONFIG, environmentId: WORK_E } })
  assert.equal(await main(['share'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
})

test('the private file is read afresh for each send, and the send’s own words are built from that read (fix 7, fix 12)', async () => {
  // the member id changed in the file after the run began: the share uses the file as it is at the send
  let w = world({ privLater: privText({ ...PRIV, PA_MEMBER_OBJECT_ID: M2 }) })
  assert.equal(await main(['share'], w.deps), 0)
  assert.deepEqual(w.sends()[0].args, ['app', 'share', '--principal', M2, '--access', 'play'])
  // …and a file that has gone wrong by then stops it
  w = world({ privLater: 'PA_TENANT_ID=broken\n' })
  assert.equal(await main(['share'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  // init’s environment comes from the same fresh read (it then fails its own check of the file it wrote, as it must)
  w = world({ config: null, privLater: privText({ ...PRIV, PA_ENVIRONMENT_ID: WORK_E }), discovery: ISSUER(T) })
  await main(['init'], w.deps)
  assert.equal(w.sends()[0].args[5], WORK_E)
  assert.equal(w.sends()[0].env.PA_CLI_ENVIRONMENT_ID, WORK_E)
})

test('git: work not committed → STOPPED before anything is asked or built — "commit first" (fix 6)', async () => {
  for (const step of ['check', 'init', 'push', 'share']) {
    const w = world({ config: step === 'init' ? null : CONFIG, gitBefore: ' M raptor-port/package.json\n?? notes.txt\n' })
    assert.equal(await main([step], w.deps), 1, step)
    assert.deepEqual(w.sends(), [], step)
    assert.match(w.last(), /^STOPPED — nothing sent\. commit first: only committed work is published/)
    assert.match(w.last(), /raptor-port\/package\.json[\s\S]*notes\.txt/)
    for (const e of ['build', 'account json', 'discovery contoso.onmicrosoft.com']) assert.equal(w.events.includes(e), false, `${step} ${e}`)
  }
})

test('git: unreadable before a send → STOPPED, nothing sent; unreadable after → FAILED (fix 6, fix 12)', async () => {
  let w = world({ gitUnreadable: () => true })
  assert.equal(await main(['share'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.match(w.last(), /^STOPPED — nothing sent\. git status could not be read/)
  w = world({ gitUnreadable: ({ sent }) => sent })
  assert.equal(await main(['share'], w.deps), 1)
  assert.equal(w.sends().length, 1)
  assert.match(w.last(), /^FAILED — git status could not be read after the send — check it by hand before any commit/)
})

test('git: a send that leaves a file git would commit → FAILED, naming it, "do not commit" — every step (fix 6, fix 12)', async () => {
  for (const step of ['init', 'push', 'share']) {
    const w = world({ config: step === 'init' ? null : CONFIG, gitAfterSend: '?? raptor-port/.pa-cache/token.json\n M raptor-port/package.json\n' })
    assert.equal(await main([step], w.deps), 1, step)
    assert.equal(w.sends().length, 1, step)
    assert.match(w.last(), /^FAILED — the tool wrote files git would commit — do not commit them; tell him:\n {2}\?\? raptor-port\/\.pa-cache\/token\.json\n {2} M raptor-port\/package\.json/)
  }
})

test('git: a send that FAILS is still checked for what it wrote, and for who is signed in (fix 6, fix 7, fix 12)', async () => {
  const w = world({ sendResult: { status: 1, stdout: '', stderr: 'upload failed' }, gitAfterSend: '?? raptor-port/.power/session.json\n' })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.events.slice(w.events.indexOf('SEND push')), ['SEND push', ...AFTER_SEND])
  assert.match(w.last(), /^FAILED — the new version \(pa app push\) failed \(the tool's own words: upload failed\)/)
  assert.match(w.last(), /ALSO: the tool wrote files git would commit — do not commit them; tell him:\n {2}\?\? raptor-port\/\.power\/session\.json/)
})

test('init: the ignored files the tool wrote are listed, names only (fix 6)', async () => {
  const w = world({ config: null, ignoredAfterSend: '!! raptor-port/power.config.json\n!! raptor-port/.power/\n' })
  assert.equal(await main(['init'], w.deps), 0)
  assert.ok(w.logs.includes('ignored files the tool wrote (names only; git will not commit them):\n  raptor-port/power.config.json\n  raptor-port/.power/'), w.logs.join('\n'))
  const git = w.calls.filter(c => c.cmd === 'git' && c.args.includes('--ignored'))
  assert.deepEqual(git.map(c => c.args), [['status', '--porcelain', '--ignored', '--', 'raptor-port'], ['status', '--porcelain', '--ignored', '--', 'raptor-port']])
  assert.deepEqual(w.calls.find(c => c.cmd === 'git').args, ['status', '--porcelain', '--untracked-files=all'])
})

test('the account is asked again after every send: changed, in either answer → FAILED, told to tell him (fix 7)', async () => {
  for (const step of ['init', 'push', 'share']) {
    for (const after of [{ authAfter: { accounts: [{ username: WORK, tenantId: WORK_T }] } }, { wordsAfter: `  ${WORK}\n* ${SIGNIN}\n` }]) {
      const w = world({ config: step === 'init' ? null : CONFIG, ...after })
      assert.equal(await main([step], w.deps), 1, step)
      assert.equal(w.sends().length, 1, step)
      assert.match(w.last(), /^FAILED — sent, but the signed-in account changed during the send — tell him; check the tool with `pa auth status`/)
    }
  }
  // a send that failed AND left another account signed in says both
  const w = world({ sendResult: { status: 1, stdout: '', stderr: 'refused' }, authAfter: { username: WORK } })
  assert.equal(await main(['push'], w.deps), 1)
  assert.match(w.last(), /^FAILED — .*failed[\s\S]*ALSO: the send did not finish, and the signed-in account changed during the send — tell him/)
})

test('a send stopped at its time limit → FAILED, "it may have sent part", and the checks after it still run (fix 8)', async () => {
  const w = world({ sendResult: { status: 1, stdout: '', stderr: '', timedOut: true } })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.events.slice(w.events.indexOf('SEND push')), ['SEND push', ...AFTER_SEND])
  assert.match(w.last(), /^FAILED — the new version \(pa app push\): the tool was stopped after 10 minutes — it may have sent part; check before running again/)
})

test('the real run: at its time limit the program ITSELF is stopped, not only the shell that started it; standard input is closed (fix 8)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pa-publish-run-'))
  try {
    const marker = join(dir, 'still-running.txt')
    writeFileSync(join(dir, 'slow.cjs'), 'setTimeout(() => require("node:fs").writeFileSync(process.argv[2], "x"), 1500)\n')
    writeFileSync(join(dir, 'stdin.cjs'), 'process.stdin.resume()\nprocess.stdin.on("end", () => console.log("stdin closed"))\n')
    const node = `"${process.execPath}"`
    const slow = await runCommand(node, [`"${join(dir, 'slow.cjs')}"`, `"${marker}"`], { cwd: dir, timeout: 300 })
    assert.equal(slow.timedOut, true)
    assert.notEqual(slow.status, 0)
    await new Promise(r => setTimeout(r, 2500))
    assert.equal(existsSync(marker), false, 'the program went on running after the script had given up on it')
    const quick = await runCommand(node, [`"${join(dir, 'stdin.cjs')}"`], { cwd: dir, timeout: 20000 })
    assert.deepEqual({ status: quick.status, out: quick.stdout.trim(), timedOut: quick.timedOut }, { status: 0, out: 'stdin closed', timedOut: false })
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('which pa: found once, run by its full quoted path every time, its path and version printed (fix 9)', async () => {
  const w = world()
  assert.equal(await main(['push'], w.deps), 0)
  assert.deepEqual(w.calls.filter(c => c.cmd === 'where').map(c => c.args), [['pa']])
  const tool = w.calls.filter(c => c.tool)
  assert.equal(tool.length, 6)
  for (const c of tool) assert.equal(c.cmd, `"${TOOL}"`)
  assert.ok(w.logs.includes(`publishing tool: ${TOOL} — version 1.4.2 (to be recorded)`), w.logs.join('\n'))
})

test('which pa: one inside the project (the current folder, the project’s own tools) → STOPPED, it is never run (fix 9)', async () => {
  const inside = resolve('/r/raptor-port', 'node_modules/.bin/pa.cmd')
  for (const where of [`${inside}\r\n${TOOL}\r\n`, `${TOOL}\r\n${resolve('/r', 'pa.cmd')}\r\n`]) {
    const w = world({ where })
    assert.equal(await main(['push'], w.deps), 1)
    assert.deepEqual(w.calls.filter(c => c.tool), [])
    assert.match(w.last(), /^STOPPED — nothing sent\. a program named pa sits inside the project folder/)
  }
  const w = world({ where: 'C:\\odd & path\\pa.cmd\r\n' })
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.calls.filter(c => c.tool), [])
})

test('started through a linked folder with no private file, the real script says STOPPED and exits 1 — never silence and 0 (fix 10)', () => {
  const here = dirname(fileURLToPath(import.meta.url))
  const dir = mkdtempSync(join(tmpdir(), 'pa-publish-link-'))
  try {
    mkdirSync(join(dir, 'real', 'raptor-port', 'scripts'), { recursive: true })
    for (const f of ['pa-publish.mjs', 'pa-publish-lib.mjs']) copyFileSync(join(here, f), join(dir, 'real', 'raptor-port', 'scripts', f))
    symlinkSync(join(dir, 'real'), join(dir, 'link'), 'junction') // a junction on Windows, a link elsewhere
    const r = spawnSync(process.execPath, [join(dir, 'link', 'raptor-port', 'scripts', 'pa-publish.mjs'), 'check'], { encoding: 'utf8' })
    assert.match(r.stdout, /^STOPPED — nothing sent\. the private file \.env\.powerapps\.local is not there/)
    assert.equal(r.status, 1)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('every run ends with one loud line — DONE, STOPPED or FAILED — even when the script itself breaks (fix 10)', async () => {
  let w = world()
  assert.equal(await main(['publish-everything'], w.deps), 1)
  assert.deepEqual(w.calls, [])
  assert.match(w.last(), /^STOPPED — nothing sent\. say which step/)
  // broken before a send: STOPPED; broken once a send has started: FAILED, and it says something may have gone
  w = world()
  const read = w.deps.readFile
  w.deps.readFile = p => {
    if (p.endsWith('power.config.json') && w.events.includes('build')) throw new Error(`cannot read near ${E}`)
    return read(p)
  }
  assert.equal(await main(['push'], w.deps), 1)
  assert.deepEqual(w.sends(), [])
  assert.match(w.last(), /^STOPPED — nothing sent\. the script itself broke before any send \(cannot read near <test environment>\)/)
  w = world()
  const run = w.deps.run
  w.deps.run = (cmd, args, opts) => {
    if (cmd === 'git' && w.sends().length) throw new Error('git is gone')
    return run(cmd, args, opts)
  }
  assert.equal(await main(['share'], w.deps), 1)
  assert.match(w.last(), /^FAILED — the script itself broke after a send had started \(git is gone\) — it may have been sent/)
})

test('nothing private is printed: the tool’s own lines and its error words are masked; the address is for the chat only (fix 11)', async () => {
  const told = `Published as ${SIGNIN}: https://apps.powerapps.com/play/e/${E}/a/app1?tenantId=${T}\n`
  let w = world({ sendResult: { status: 0, stdout: told, stderr: '' } })
  assert.equal(await main(['push'], w.deps), 0)
  assert.ok(w.logs.includes('Published as <test admin>: https://apps.powerapps.com/play/e/<test environment>/a/app1?tenantId=<test tenant>'), w.logs.join('\n'))
  assert.match(w.last(), /given to him in the chat only — never written into a record, a commit or a document/)
  w = world({ sendResult: { status: 1, stdout: '', stderr: `${SIGNIN} (${A}) may not share with ${M} in ${T}` } })
  assert.equal(await main(['share'], w.deps), 1)
  assert.match(w.last(), /the tool's own words: <test admin> \(<test admin id>\) may not share with <member id> in <test tenant>/)
  // and across every kind of run, not one private value in anything printed
  for (const [step, o] of [['check', {}], ['init', { config: null }], ['push', { failBuild: true }], ['share', { authAfter: { username: WORK } }],
    ['push', { sendResult: { status: 1, stdout: told, stderr: told } }], ['push', { build: { 'index.html': SIGNIN } }]]) {
    const v = world(o)
    await main([step], v.deps)
    assert.doesNotMatch(v.logs.join('\n'), new RegExp([T, E, A, M, SIGNIN].join('|'), 'i'), step)
  }
})


// ---------- the fix read's eight cases (a fresh, blind Opus, 8 Dec 26 — 2026-12-08-hosting-trial-t4-fixread-opus.md) ----------
test('fix read 1: a second account named in a notice line before the JSON is read, not thrown away', () => {
  assert.equal(lib.checkAuth(`Note: ${WORK} is also signed in\n${J(GOOD)}`, PRIV).ok, false)
  assert.equal(lib.checkAuth(`Note: ${WORK_O} is also signed in\n${J(GOOD)}`, PRIV).ok, false)
  assert.equal(lib.checkAuth(`A new version is available.\n${J(GOOD)}`, PRIV).ok, true)
})

test('fix read 2: the test environment’s own id in the account answer is no reason to refuse', () => {
  assert.equal(lib.checkAuth(J({ account: { username: SIGNIN, tenantId: T }, environmentId: E }), PRIV).ok, true)
})

test('fix read 3: the test tenant’s sign-in domain alone is masked — one public look-up turns it into the tenant id', () => {
  assert.doesNotMatch(lib.mask('Tenant: contoso.onmicrosoft.com', PRIV), /contoso\.onmicrosoft\.com/i)
  assert.doesNotMatch(lib.mask(`Signed in as ${SIGNIN}`, PRIV), /contoso/i)
})

test('fix read 4: an environment id under a key that only starts "env" is checked too', () => {
  assert.equal(lib.checkConfig(J({ ...CONFIG, envId: WORK_E }), PRIV).ok, false)
  assert.equal(lib.checkConfig(J({ ...CONFIG, envId: E }), PRIV).ok, true)
})

test('fix read 5: a header setting that is not the header itself is no reason to refuse; the header itself still is', () => {
  assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { showHeader: true, showHeaderLogo: false } }), PRIV).ok, true)
  assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { show_header: 'false' } }), PRIV).ok, false)
  assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { hideHeader: true } }), PRIV).ok, false)
})

test('fix read 6: two account objects kept as a map under "profiles" → refused by the JSON check itself', () => {
  assert.equal(lib.checkAuth(J({ profiles: { a: { username: SIGNIN }, b: { name: 'Someone' } } }), PRIV).ok, false)
})

test('fix read 7: the documented line with a mark before it (a tick) is read; a starred list still is not', () => {
  assert.equal(lib.checkAuthWords(`✓ Signed in as ${SIGNIN}\n`, PRIV).ok, true)
  assert.equal(lib.checkAuthWords(`* Signed in as ${SIGNIN}\n`, PRIV).ok, false)
})

test('fix read 8: git is asked about THIS project — an inherited GIT_DIR or GIT_WORK_TREE never reaches it', async () => {
  const calls = []
  const files = new Map([['PRIV', privText()], ['CONFIG', J(CONFIG)]])
  const which = p => (p.endsWith('.env.powerapps.local') ? 'PRIV' : p.endsWith('power.config.json') ? 'CONFIG' : null)
  const deps = {
    root: '/r/raptor-port', env: { PATH: 'x', GIT_DIR: 'C:/elsewhere/.git', GIT_WORK_TREE: 'C:/elsewhere', git_index_file: 'x' },
    platform: 'win32', log: () => {}, exists: p => files.has(which(p)), readFile: p => files.get(which(p)),
    listFiles: () => ['index.html'], realpath: p => p, discover: () => ISSUER(T),
    run(cmd, args, opts) {
      calls.push({ cmd, args, env: opts.env })
      if (cmd === 'git') return { status: 0, stdout: '', stderr: '' }
      if (cmd === 'where') return { status: 0, stdout: 'C:\\npm\\pa.cmd\r\n', stderr: '' }
      if (args[0] === '--version') return { status: 0, stdout: '1\n', stderr: '' }
      if (args[0] === 'auth') return { status: 0, stdout: args.includes('--json') ? J(GOOD) : WORDS, stderr: '' }
      return { status: 0, stdout: '', stderr: '' }
    },
  }
  await main(['share'], deps)
  const gits = calls.filter(c => c.cmd === 'git')
  assert.ok(gits.length > 0)
  for (const c of gits) for (const k of Object.keys(c.env)) assert.doesNotMatch(k, /^GIT_/i, c.args.join(' '))
})


// ---------- the second fix read (a fresh, blind Opus, 8 Dec 26 — 2026-12-08-hosting-trial-t4-fixread2-opus.md) ----------
test('second read W1: the test environment id passes in the account answer only under a key naming an environment', () => {
  assert.equal(lib.checkAuth(J({ account: { username: SIGNIN, tenantId: E } }), PRIV).ok, false)
  assert.equal(lib.checkAuth(J({ account: { username: SIGNIN, tenantId: T }, environmentId: E }), PRIV).ok, true)
})

test('second read W1: a private file whose ids are not all different → refused', () => {
  assert.match(parsePrivate(privText({ ...PRIV, PA_ENVIRONMENT_ID: T })).error, /different/)
  assert.match(parsePrivate(privText({ ...PRIV, PA_MEMBER_OBJECT_ID: A })).error, /different/)
})

test('second read W1: a tenant’s default environment ("Default-<id>") is refused even when its id matches', () => {
  assert.equal(lib.checkConfig(J({ ...CONFIG, environmentId: `Default-${E}` }), PRIV).ok, false)
})

test('second read W2: only a tick may stand before "Signed in as"; any other mark → refused', () => {
  for (const m of ['✓', '✔', '☑']) assert.equal(lib.checkAuthWords(`${m} Signed in as ${SIGNIN}\n`, PRIV).ok, true, m)
  for (const m of ['>', '!', '✗', '-']) assert.equal(lib.checkAuthWords(`${m} Signed in as ${SIGNIN}\n`, PRIV).ok, false, m)
})

test('second read W3: any show…header must be true and any hide…header false; a header logo is not the header', () => {
  for (const s of [{ hideAppHeader: true }, { showAppHeader: false }, { 'show.header': false }])
    assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { showHeader: true, ...s } }), PRIV).ok, false, J(s))
  assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { showHeader: true, showHeaderLogo: false } }), PRIV).ok, true)
})

test('second read: an environment under any key holding "env" ("targetEnv") is checked too', () => {
  assert.equal(lib.checkConfig(J({ ...CONFIG, targetEnv: WORK_E }), PRIV).ok, false)
})

test('second read: the tenant’s short name is masked wherever it appears', () => {
  assert.doesNotMatch(lib.mask('see https://contoso.sharepoint.com and CONTOSO', PRIV), /contoso/i)
})

test('second read W3: the header switched off under any near name → refused; a part of it (its logo) is not the header', () => {
  for (const s of [{ displayHeader: false }, { header: { visible: false } }, { showHeaderBar: false }, { header: { hide: true } }])
    assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { showHeader: true, ...s } }), PRIV).ok, false, J(s))
  assert.equal(lib.checkConfig(J({ ...CONFIG, appSettings: { showHeader: true, header: { logo: false } } }), PRIV).ok, true)
})

// deliberately NOT refused (the second read's Q4b, the host's call): an environment named only under "envId" — its id
// must still be the test environment's, so accepting the name cannot aim a send anywhere else
test('second read Q4b, kept: an environment named only under "envId", holding the test one → passes', () => {
  assert.equal(lib.checkConfig(J({ envId: E, buildPath: './dist-powerapps', appSettings: { showHeader: true } }), PRIV).ok, true)
})
