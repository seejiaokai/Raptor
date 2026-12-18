/* THE PUBLISHING SCRIPT'S CHECKS — pure functions, no file or process touched ([M365-HOSTING-TRIAL], the plan's T4;
   his D3366, D3364, D3076). The script itself is scripts/pa-publish.mjs; these are split out so every refusal has a
   test (scripts/pa-publish.test.mjs) without Microsoft's tool installed.

   The rule they keep (D3366): before every send to Microsoft — `pa app init`, `pa app push`, `pa app share` — the
   signed-in account must be his TEST admin, alone, and the environment the TEST one, both read against his private file
   (raptor-port/.env.powerapps.local), never memory; otherwise the script stops and says why. His work account and work
   environment are never a target.

   WHY THE CHECKS READ THE TOOL'S ANSWERS SO WARILY: Microsoft documents `pa auth status --json` but not one field of
   its answer, and documents `power.config.json` without naming the field that holds the environment or the build
   folder (its CLI reference, read 7 and 8 Dec 26, updated 25 Nov 26). So nothing here trusts a field's NAME to find an
   account or a tenant — the first version did, and four readers each built an answer that passed with a second account
   or another tenant in it (a tenant one level down, inside "<object id>.<tenant id>", in an address; accounts kept as
   a map; a second account named only by a key). Each check now refuses whenever it cannot positively confirm:

     - the private file must not vouch for itself (parsePrivate, checkDiscovery): the sign-in name, the tenant id and
       the environment id all come from that one file, so a work address typed there by habit would be "confirmed" by
       every other check. The sign-in name must end in `.onmicrosoft.com` — a test tenant's own first domain, which a
       work address never is — and Microsoft's own public sign-in discovery for that domain must name the file's tenant;
     - the account, as JSON (checkAuth): every e-mail-shaped text in the answer, in KEYS and values at every depth,
       must be his test admin's sign-in name, and at least one must be there; every id in the answer, in keys and
       values, bare or inside a longer text, must be the test tenant's or the test admin's own — so a second account or
       another tenant is refused wherever it sits, whatever its field is called; a `false` under a key that says
       active / current / selected / signed in is refused; any list of more than one entry, and any object under a key
       path naming an account, user or identity that holds more than one object, is refused (a second account);
     - the account, in words (checkAuthWords): `pa auth status` without `--json` is the ONE answer Microsoft documents
       — one account reads "Signed in as <e-mail>", several read as a list with the active one marked `*`, none active
       reads as a prompt to run `pa auth switch`. It must read "Signed in as <his test admin>", name nobody else, and
       carry no `*`. Both answers must pass;
     - the environment (checkConfig): every id under a key PATH naming an environment must be the test environment's,
       and there must be at least one; every value under a key path naming a build path must be the Power Apps build's
       folder, and there must be at least one (the tool sends the folder the file names, not the one the script built);
       the header, which carries Microsoft's own sign-out, must not be hidden under either name.

   THESE FAIL CLOSED ON PURPOSE. An id of Microsoft's own in the status answer (the tool's app id, say), a list of two
   tokens under one account, or a config file that calls its build folder something else, refuses every send. That is
   the intended first result: the first real answer and the first real power.config.json, read on his PC at the first
   publish, are then pinned by a test with their values made up, and only what they show is let through by name.

   `PA_CLI_ACCOUNT` is no part of this: Microsoft documents it as filling in `pa auth login` and `pa auth switch`
   only, so it neither picks nor pins the account a send uses. It is removed with the rest of the inherited settings and
   never set. */

export const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const GUID_IN_TEXT = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi
const EMAIL = /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/
const EMAIL_IN_TEXT = /[^\s@"'<>,;:()[\]{}]+@[^\s@"'<>,;:()[\]{}]+\.[A-Za-z]{2,}/g
// the sign-in name's domain reaches an address asked of Microsoft, so it is letters, digits, hyphens and dots only
const TEST_DOMAIN = /@[a-z0-9-]+(\.[a-z0-9-]+)*\.onmicrosoft\.com$/i

// the private file's names (raptor-port/.env.powerapps.example); the four ids are GUIDs, the sign-in name an e-mail
export const PRIVATE_NAMES = ['PA_TENANT_ID', 'PA_ENVIRONMENT_ID', 'PA_ADMIN_OBJECT_ID', 'PA_MEMBER_OBJECT_ID', 'PA_ADMIN_SIGNIN']

// what each private value is printed as (mask): the project is public, and what the script prints lands in a chat
const MASKS = {
  PA_TENANT_ID: '<test tenant>',
  PA_ENVIRONMENT_ID: '<test environment>',
  PA_ADMIN_OBJECT_ID: '<test admin id>',
  PA_MEMBER_OBJECT_ID: '<member id>',
  PA_ADMIN_SIGNIN: '<test admin>',
}

// the folder `npm run build:powerapps` writes, and the only one a push may send
export const BUILD_DIR = 'dist-powerapps'

const guidsIn = s => (String(s).match(GUID_IN_TEXT) || []).map(g => g.toLowerCase())
const escapeRe = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, m => '\\' + m)
const isMap = node => Boolean(node) && typeof node === 'object' && !Array.isArray(node)
const stripBom = s => String(s).replace(/^﻿/, '')

/** Reads the private file's text: KEY=VALUE lines, # comments. Returns { values } or { error }. Every name must be
 *  there, once, each id GUID-shaped, the sign-in name on a test tenant's own `.onmicrosoft.com` domain — and none may
 *  be the example's made-up value, so a copy of the example never passes for his real ids. An error names a line by
 *  its number, never its text: a mistyped line holds most of an id or the sign-in name. */
export function parsePrivate(text) {
  const values = {}
  const lines = stripBom(text).split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line || line.startsWith('#')) continue
    const m = /^([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line)
    if (!m) return { error: `the private file's line ${i + 1} is not NAME=value` }
    // a name given twice: the last would win silently, and the reader of the file would believe the first
    if (m[1] in values) return { error: `the private file gives ${m[1]} twice (again on line ${i + 1}) — each name once` }
    values[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2').trim()
  }
  for (const n of PRIVATE_NAMES) {
    const v = values[n]
    if (!v) return { error: `the private file has no ${n}` }
    if (n === 'PA_ADMIN_SIGNIN') {
      if (!EMAIL.test(v)) return { error: `${n} in the private file is not a sign-in name (name@domain)` }
      if (/@example\.invalid$/i.test(v)) return { error: `${n} is still the example's made-up value — fill in his test admin's sign-in name` }
      if (!TEST_DOMAIN.test(v)) return { error: `${n} in the private file does not end in .onmicrosoft.com — his test admin signs in on the test tenant's own domain; a work address is never used` }
    } else {
      if (!GUID.test(v)) return { error: `${n} in the private file is not an id of the form 00000000-0000-0000-0000-000000000000` }
      if (/^00000000-0000-4000-8000-00000000000\d$/.test(v)) return { error: `${n} is still the example's made-up value — fill in his test tenant's` }
    }
  }
  // four different ids, or the checks below could take one for another — a work tenant's id typed on the environment
  // line would pass as "the test environment" wherever the account answer names its tenant (the second fix read)
  const ids = PRIVATE_NAMES.filter(n => n !== 'PA_ADMIN_SIGNIN').map(n => values[n].toLowerCase())
  if (new Set(ids).size !== ids.length) return { error: 'the private file gives the same id on two lines — the tenant, the environment and the two accounts each have different ids' }
  return { values }
}

/** The test admin's sign-in domain — the one thing asked of Microsoft's public sign-in discovery. */
export const signinDomain = priv => priv.PA_ADMIN_SIGNIN.slice(priv.PA_ADMIN_SIGNIN.lastIndexOf('@') + 1).toLowerCase()

/** Microsoft's public sign-in discovery address for a domain: it needs no sign-in and answers with the tenant that
 *  owns the domain, inside `issuer`. */
export const discoveryUrl = domain => `https://login.microsoftonline.com/${domain}/v2.0/.well-known/openid-configuration`

/** The discovery answer's raw text (or null when there was none) against the private file: the tenant that owns the
 *  sign-in name's domain, by Microsoft's own record, must be the file's tenant. This is what stops the file vouching
 *  for itself — no answer, or another tenant, and nothing is sent. */
export function checkDiscovery(rawText, priv) {
  let issuer
  try {
    issuer = JSON.parse(stripBom(rawText).trim()).issuer
  } catch {
    issuer = null
  }
  if (typeof issuer !== 'string' || !/^https:\/\/login\.microsoftonline\.com\//i.test(issuer) || !guidsIn(issuer).length) {
    return { ok: false, why: 'Microsoft\'s public sign-in discovery did not answer for the test admin\'s domain, so the private file could not be confirmed against it — nothing sent' }
  }
  if (guidsIn(issuer).some(id => id !== priv.PA_TENANT_ID.toLowerCase())) {
    return { ok: false, why: 'the test admin\'s sign-in domain belongs, by Microsoft\'s own record, to a tenant other than the private file\'s PA_TENANT_ID — the private file is wrong; nothing sent' }
  }
  return { ok: true }
}

// every node of a parsed JSON value with its key PATH (the keys from the top down to it); a list is transparent — its
// entries report under the list's own path. The path, not the nearest key, is what a rule about "a tenant" or "an
// environment" must read: `environment: { id }` and `target: { environment: { id } }` both sit under an environment.
function* walk(node, path = []) {
  yield [path, node]
  if (Array.isArray(node)) {
    for (const item of node) yield* walk(item, path)
  } else if (isMap(node)) {
    for (const [k, v] of Object.entries(node)) yield* walk(v, [...path, k])
  }
}

// every text in a parsed JSON value: each KEY and each text value. A second account may be named only by a key (a map
// of accounts keyed by sign-in name or by "<object id>.<tenant id>"), so keys are read exactly as values are.
function* texts(json) {
  for (const [, node] of walk(json)) {
    if (typeof node === 'string') yield node
    else if (isMap(node)) yield* Object.keys(node)
  }
}

// the tool's answer as JSON. If the whole text is not JSON, a notice line may sit before it (an "update available"
// line): then it is read from the first { or [ to the end, once. Anything else is refused, never guessed at. The text
// before it is handed back too, and swept like the rest: a notice may name a second account (the fix read, 8 Dec 26).
function parseAnswer(rawText) {
  const text = stripBom(rawText).trim()
  try {
    return { json: JSON.parse(text), prefix: '' }
  } catch {
    const at = text.search(/[{[]/)
    if (at < 0) return null
    try {
      return { json: JSON.parse(text.slice(at)), prefix: text.slice(0, at) }
    } catch {
      return null
    }
  }
}

const STATE_KEY = /^(is)?(active|current|selected|default|signedin|loggedin|authenticated)$/i
// "profiles", "principals", "logins", "sessions", "credentials" too: a map of accounts under a name that does not say
// "account" (the fix read, 8 Dec 26)
const ACCOUNT_PATH = /account|user|identit|profile|principal|login|session|credential/i
// a key naming an environment: "environmentId", "envId", "targetEnv" (the two fix reads). Wide on purpose — only ids
// under it are read, and each must be the test environment's, so a key it catches by chance can only refuse
const ENV_KEY = /env/i
const isFalse = v => v === false || (typeof v === 'string' && v.trim().toLowerCase() === 'false')
const isTrue = v => v === true || (typeof v === 'string' && v.trim().toLowerCase() === 'true')

/** The account check on `pa auth status --json`'s raw text. Returns { ok: true } or { ok: false, why }. No field name
 *  is trusted to find an account or a tenant (the head of this file): names and ids are swept from every key and value. */
export function checkAuth(rawText, priv) {
  const parsed = parseAnswer(rawText)
  if (!parsed) return { ok: false, why: 'the publishing tool did not answer "who is signed in" in a form the script can read — nothing sent' }
  const json = parsed.json
  const all = [parsed.prefix, ...texts(json)]
  const want = priv.PA_ADMIN_SIGNIN.toLowerCase()
  const emails = new Set()
  for (const t of all) for (const e of t.match(EMAIL_IN_TEXT) || []) emails.add(e.toLowerCase())
  if (emails.size === 0) return { ok: false, why: 'no account is signed in to the publishing tool (or its answer names none) — he signs in once, in a private window, as his test admin' }
  const others = [...emails].filter(e => e !== want)
  if (others.length) return { ok: false, why: `an account other than his test admin is signed in to the publishing tool (${others.length} other) — sign all out (pa auth logout) and sign in again as the test admin only` }
  // his test admin named, but said NOT to be the one in use (or nobody signed in, the name only a hint)
  for (const [path, node] of walk(json)) {
    const key = String(path[path.length - 1] ?? '').replace(/[\s_-]/g, '')
    if (STATE_KEY.test(key) && isFalse(node)) {
      return { ok: false, why: 'the publishing tool\'s answer says an account is not the active one, or that nobody is signed in — sign all out (pa auth logout) and sign in again as the test admin only' }
    }
  }
  // more than one of anything that could be an account: a list of two entries of any kind, or — accounts kept as a
  // map — two objects under a key path naming an account, user or identity
  for (const [path, node] of walk(json)) {
    const many = Array.isArray(node)
      ? node.length > 1
      : isMap(node) && path.some(k => ACCOUNT_PATH.test(k)) && Object.values(node).filter(isMap).length > 1
    if (many) return { ok: false, why: 'the publishing tool lists more than one account (or more than one of something the script cannot tell from an account) — sign all out (pa auth logout) and sign in again as the test admin only' }
  }
  // every id, wherever it sits: a second account carries its own, and so does another tenant. The test environment's
  // own id is let through only under a key naming an environment: the script sets it on the tool itself, so the tool
  // may say it back there (the fix read) — but under "tenantId" it would be a tenant (the second fix read)
  const known = new Set([priv.PA_TENANT_ID, priv.PA_ADMIN_OBJECT_ID].map(v => v.toLowerCase()))
  const env = priv.PA_ENVIRONMENT_ID.toLowerCase()
  const bad = (t, envPath) => guidsIn(t).some(id => !known.has(id) && !(envPath && id === env))
  const refuse = { ok: false, why: 'the answer names an account or tenant the private file does not — nothing sent' }
  if (bad(parsed.prefix, false)) return refuse
  for (const [path, node] of walk(json)) {
    const envPath = path.some(k => ENV_KEY.test(String(k)))
    if (typeof node === 'string' && bad(node, envPath)) return refuse
    if (isMap(node)) for (const k of Object.keys(node)) if (bad(k, envPath || ENV_KEY.test(k))) return refuse
  }
  return { ok: true }
}

/** The account check on `pa auth status` in WORDS — the one answer Microsoft documents: a line reading "Signed in as
 *  <his test admin>", nobody else named anywhere, and no `*` (several accounts are listed with the active one starred;
 *  none active is a prompt to run `pa auth switch`, which has no such line). */
export function checkAuthWords(rawText, priv) {
  const text = stripBom(rawText)
  const want = priv.PA_ADMIN_SIGNIN.toLowerCase()
  const emails = (text.match(EMAIL_IN_TEXT) || []).map(e => e.toLowerCase())
  if (emails.some(e => e !== want)) return { ok: false, why: 'the publishing tool, asked in words, names an account other than his test admin — sign all out (pa auth logout) and sign in again as the test admin only' }
  if (text.includes('*')) return { ok: false, why: 'the publishing tool, asked in words, lists accounts (the active one starred) — more than one is signed in; sign all out (pa auth logout) and sign in again as the test admin only' }
  // a tick before the words is allowed, nothing else: ">" or "-" may mark one entry of a list (the second fix read)
  const line = new RegExp(`^(?:[✓✔☑]\\s*)?signed in as\\s+${escapeRe(want)}\\.?$`, 'i')
  const said = text.split(/\r?\n/).map(l => l.trim()).filter(l => line.test(l))
  if (said.length !== 1 || emails.length !== 1) return { ok: false, why: 'the publishing tool, asked in words, did not say "Signed in as" his test admin, once — nothing sent' }
  return { ok: true }
}

/** The check on power.config.json's raw text (written by `pa app init`): the test environment, the Power Apps build's
 *  folder, the header shown — the header carries Microsoft's own sign-out, and the trial keeps it (the plan's T4). */
export function checkConfig(rawText, priv) {
  let json
  try {
    json = JSON.parse(stripBom(rawText).trim())
  } catch {
    return { ok: false, why: 'power.config.json cannot be read — nothing sent' }
  }
  // every id under a key path naming an environment, in a value or in a key below it — a display name or an address
  // beside it does not count; "Default-<tenant id>", the tenant's default environment, carries an id that is not the
  // test environment's and is refused
  const envs = []
  const builds = []
  for (const [path, node] of walk(json)) {
    if (!path.length) continue
    const leaf = !node || typeof node !== 'object'
    // "environmentId", "environment": { "id" }, "envId", "targetEnv" (the two fix reads)
    if (path.some(k => ENV_KEY.test(String(k)))) {
      envs.push(...guidsIn(path[path.length - 1]))
      if (typeof node === 'string') {
        // a tenant's default environment is "Default-<tenant id>" — never the trial's sandbox, whatever id it carries
        if (/default-/i.test(node)) return { ok: false, why: 'power.config.json points at a tenant\'s default environment — an environment other than his test environment; nothing sent' }
        envs.push(...guidsIn(node))
      }
    }
    // "buildPath", "build_path", "build": { "path" }
    if (leaf && /build.?path/i.test(path.join('.'))) builds.push(node)
    // the header: `appSettings.showHeader` is Microsoft's documented field; a hide… twin is refused too, in case. The
    // key itself must END in "header" ("show_header", "showAppHeader", "show.header" count; "showHeaderLogo" does not —
    // the two fix reads), and "show": { "header" } counts as its last two keys together
    const own = String(path[path.length - 1]).replace(/[^a-z0-9]/gi, '')
    const two = path.slice(-2).join('').replace(/[^a-z0-9]/gi, '')
    const shows = /^show\w*header$/i.test(own) || (leaf && /^show\w*header$/i.test(two))
    const hides = /^hide\w*header$/i.test(own) || (leaf && /^hide\w*header$/i.test(two))
    // and any other switch under a path naming the header ("displayHeader", "header": { "visible" }, "showHeaderBar"):
    // off refuses, on under a "hide…" name refuses — save a PART of the header (its logo, icon, title, colour, text,
    // image), which is not the header and its sign-out (the second fix read)
    const headerPath = path.join('.')
    if (leaf && /header/i.test(headerPath) && !/logo|icon|title|colou?r|text|image/i.test(headerPath) && (isTrue(node) || isFalse(node))) {
      const hiding = /hide/i.test(headerPath)
      if ((!hiding && isFalse(node)) || (hiding && isTrue(node))) {
        return { ok: false, why: 'power.config.json hides the header, which carries Microsoft\'s sign-out — the trial keeps it shown' }
      }
    }
    if ((shows && !isTrue(node)) || (hides && !isFalse(node))) {
      return { ok: false, why: 'power.config.json hides the header, which carries Microsoft\'s sign-out — the trial keeps it shown' }
    }
  }
  if (!envs.length) return { ok: false, why: 'power.config.json names no environment — nothing sent' }
  if (envs.some(e => e !== priv.PA_ENVIRONMENT_ID.toLowerCase())) {
    return { ok: false, why: 'power.config.json points at an environment other than his test environment — nothing sent' }
  }
  // the tool sends the folder this file names. Were it ./dist — the tool's own default — the normal build would go
  // out: the demo sign-in card and the probe bridge, with no Microsoft-account gate
  if (!builds.length) return { ok: false, why: 'power.config.json names no build folder, so what the tool would send could not be confirmed — nothing sent' }
  const isBuildDir = v => typeof v === 'string' && v.trim().replace(/^\.[\\/]/, '').replace(/[\\/]$/, '') === BUILD_DIR
  if (!builds.every(isBuildDir)) {
    return { ok: false, why: `power.config.json names a build folder other than the Power Apps build (${BUILD_DIR}) — nothing sent` }
  }
  return { ok: true }
}

/** The lines of `git status --porcelain` after a step that were not there before it. The send itself needs none of
 *  this — it starts from a clean tree, so any line after it is the tool's — but the look at IGNORED files after `init`
 *  does: those are many, and only the new ones say where the tool put things on disk. */
export function newlyListed(before, after) {
  const seen = new Set(String(before).split(/\r?\n/).filter(Boolean))
  return String(after).split(/\r?\n/).filter(l => l && !seen.has(l))
}

/** The tool's settings: the inherited ones minus every `PA_CLI_*` and `CI` (any letter case) — the two ways Microsoft
 *  documents to switch on a service sign-in, and every other setting of the tool an old shell might carry — then the
 *  test environment and the Power Apps build's folder set by the tool's own documented names, so even a push that
 *  ignored power.config.json would aim at the test environment and send the fresh build. */
export function childEnv(base, priv) {
  const env = {}
  for (const [k, v] of Object.entries(base)) {
    if (/^PA_CLI_/i.test(k) || /^CI$/i.test(k)) continue
    env[k] = v
  }
  env.PA_CLI_ENVIRONMENT_ID = priv.PA_ENVIRONMENT_ID
  env.PA_CLI_APP_BUILD_PATH = `./${BUILD_DIR}`
  env.PA_CLI_CLOUD = 'public'
  env.PA_CLI_TELEMETRY = 'off'
  env.NO_COLOR = '1'
  return env
}

/** The build's settings: the inherited ones minus the private names and every `VITE_` name. Vite lets a setting in
 *  the shell beat the file, so an id left in his shell would decide who the published app lets in while every check
 *  here read the private file; and a `VITE_` name is copied into the public bundle. */
export function buildEnv(base) {
  const env = {}
  const priv = new Set(PRIVATE_NAMES)
  for (const [k, v] of Object.entries(base)) {
    if (priv.has(k.toUpperCase()) || /^VITE_/i.test(k)) continue
    env[k] = v
  }
  return env
}

/** A text with every private value replaced by a word for it. Everything the script prints — the tool's own lines and
 *  error words above all: its "Signed in as …" and its published address carry the sign-in name and the ids — goes
 *  through this, so none of them lands in a chat one copy away from a record of a public project. */
export function mask(text, priv) {
  let out = String(text)
  for (const n of PRIVATE_NAMES) {
    const v = priv?.[n]
    if (!v) continue
    const forms = n === 'PA_ADMIN_SIGNIN' ? [v, v.replace('@', '%40')] : [v]
    for (const f of forms) out = out.replace(new RegExp(escapeRe(f), 'gi'), () => MASKS[n])
  }
  // the sign-in name's domain alone, too: one public look-up turns it into the tenant id (the fix read); and the
  // tenant's short name, its first part, which other Microsoft addresses carry (<name>.sharepoint.com — the second)
  const domain = priv?.PA_ADMIN_SIGNIN?.split('@')[1]
  if (domain) out = out.replace(new RegExp(escapeRe(domain), 'gi'), () => '<test tenant domain>')
  const short = domain?.split('.')[0]
  if (short) out = out.replace(new RegExp(`(?<![a-z0-9])${escapeRe(short)}(?![a-z0-9])`, 'gi'), () => '<test tenant>')
  return out
}

/** The NAMES of the private values a text holds raw (never the values): the search of the fresh build before a push.
 *  The app is served from a public address, and the build reads the two account ids only as one-way digests. */
export function privateValuesIn(text, priv) {
  const hay = String(text).toLowerCase()
  return PRIVATE_NAMES.filter(n => priv[n] && hay.includes(priv[n].toLowerCase()))
}

// a path as a comparable text: one kind of slash, no trailing one, case ignored (Windows paths are)
const flat = p => String(p).trim().replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()

/** Whether a path is a folder or anything inside it. */
export const isInside = (path, folder) => flat(path) === flat(folder) || flat(path).startsWith(flat(folder) + '/')

/** Picks the program to run from the answer of `where pa` (Windows) or `command -v pa`. Returns { path } or { error }.
 *  The script runs that FULL path, never the bare name: the Windows shell looks in the current folder before the
 *  search path, and `npm run` puts the project's own tools first. The path is quoted on a shell line, so one holding
 *  a character the Windows shell acts on inside quotes or after them is refused. Whether a path lies inside the
 *  project is the script's to ask (isInside), with links resolved. */
export function pickTool(answer, platform) {
  const found = String(answer).split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const win = platform === 'win32'
  // Windows lists every file of that name; the shell runs the first with a program's ending (npm's own `pa` beside
  // its pa.cmd is a script for another shell)
  const path = win ? found.find(p => /\.(cmd|exe|bat)$/i.test(p)) : found[0]
  if (!path) return { error: 'Microsoft\'s publishing tool (pa) is not installed or cannot be found — he installs it first (the plan\'s §0.5)' }
  if (!(win ? /^([a-z]:[\\/]|\\\\)/i.test(path) : path.startsWith('/'))) return { error: 'the publishing tool was not found as a full path — nothing run' }
  if (/["%!^&|<>]/.test(path)) return { error: 'the publishing tool sits at a path holding a character the shell acts on — nothing run' }
  return { path }
}
