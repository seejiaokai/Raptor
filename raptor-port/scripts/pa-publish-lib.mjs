/* THE PUBLISHING SCRIPT'S CHECKS — pure functions, no file or process touched ([M365-HOSTING-TRIAL], the plan's T4;
   his D3366, D3364, D3076). The script itself is scripts/pa-publish.mjs; these are split out so every refusal has a
   test (scripts/pa-publish.test.mjs) without Microsoft's tool installed.

   The rule they keep (D3366): before every send to Microsoft — `pa app init`, `pa app push`, `pa app share` — the
   signed-in account must be his TEST admin, alone, and the environment the TEST one, both read against his private file
   (raptor-port/.env.powerapps.local), never memory; otherwise the script stops and says why. His work account and work
   environment are never a target.

   WHY THE CHECKS READ THE TOOL'S ANSWER SO WARILY: Microsoft documents `pa auth status --json` but not one field of its
   answer, and documents `power.config.json` without naming the field that holds the environment (the CLI reference,
   read 7 Dec 26, updated 25 Nov 26). So nothing here assumes a shape. It refuses whenever it cannot positively confirm:
     - the account: every e-mail-shaped value anywhere in the answer must be his test admin's sign-in name (at least
       one must be there); any list holding more than one entry is refused (a second account signed in); any id under
       a key naming a tenant must be the test tenant's. His test admin's sign-in name ends in the test tenant's own
       domain, which no work account shares — so a match on it is a match on the test tenant even where the answer
       carries no tenant id;
     - the environment: every id under a key naming an environment must be the test environment's, and there must be
       at least one.
   The first real answer, read on his PC at the first publish, is to be pinned by a test with its values made up. */

export const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EMAIL = /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/
const EMAIL_IN_TEXT = /[^\s@"'<>,;:()[\]{}]+@[^\s@"'<>,;:()[\]{}]+\.[A-Za-z]{2,}/g

// the private file's names (raptor-port/.env.powerapps.example); the four ids are GUIDs, the sign-in name an e-mail
export const PRIVATE_NAMES = ['PA_TENANT_ID', 'PA_ENVIRONMENT_ID', 'PA_ADMIN_OBJECT_ID', 'PA_MEMBER_OBJECT_ID', 'PA_ADMIN_SIGNIN']

/** Reads the private file's text: KEY=VALUE lines, # comments. Returns { values } or { error }. Every name must be
 *  there, each id GUID-shaped, the sign-in name e-mail-shaped — and none may be the example's made-up value, so a copy
 *  of the example never passes for his real ids. */
export function parsePrivate(text) {
  const values = {}
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const m = /^([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line)
    if (!m) return { error: `the private file has a line that is not NAME=value: "${line.slice(0, 40)}"` }
    values[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2').trim()
  }
  for (const n of PRIVATE_NAMES) {
    const v = values[n]
    if (!v) return { error: `the private file has no ${n}` }
    if (n === 'PA_ADMIN_SIGNIN') {
      if (!EMAIL.test(v)) return { error: `${n} in the private file is not a sign-in name (name@domain)` }
      if (/@example\.invalid$/i.test(v)) return { error: `${n} is still the example's made-up value — fill in his test admin's sign-in name` }
    } else {
      if (!GUID.test(v)) return { error: `${n} in the private file is not an id of the form 00000000-0000-0000-0000-000000000000` }
      if (/^00000000-0000-4000-8000-00000000000\d$/.test(v)) return { error: `${n} is still the example's made-up value — fill in his test tenant's` }
    }
  }
  return { values }
}

// every [key, value] pair in a parsed JSON value, at any depth; arrays report under their parent's key
function* walk(node, key = '') {
  if (Array.isArray(node)) {
    for (const item of node) yield* walk(item, key)
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      yield [k, v]
      yield* walk(v, k)
    }
  } else {
    yield [key, node]
  }
}

const guidsIn = s => (String(s).match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi) || []).map(g => g.toLowerCase())

function* arrays(node) {
  if (Array.isArray(node)) {
    yield node
    for (const item of node) yield* arrays(item)
  } else if (node && typeof node === 'object') {
    for (const v of Object.values(node)) yield* arrays(v)
  }
}

/** The account check on `pa auth status --json`'s raw text. Returns { ok: true } or { ok: false, why }. */
export function checkAuth(rawText, priv) {
  let json
  try {
    json = JSON.parse(String(rawText).trim())
  } catch {
    return { ok: false, why: 'the publishing tool did not answer "who is signed in" in a form the script can read — nothing sent' }
  }
  const want = priv.PA_ADMIN_SIGNIN.toLowerCase()
  const emails = new Set()
  for (const [, v] of walk(json)) {
    if (typeof v !== 'string') continue
    for (const e of v.match(EMAIL_IN_TEXT) || []) emails.add(e.toLowerCase())
  }
  if (emails.size === 0) return { ok: false, why: 'no account is signed in to the publishing tool (or its answer names none) — he signs in once, in a private window, as his test admin' }
  const others = [...emails].filter(e => e !== want)
  if (others.length) return { ok: false, why: `an account other than his test admin is signed in to the publishing tool (${others.length} other) — sign all out (pa auth logout) and sign in again as the test admin only` }
  for (const list of arrays(json)) {
    if (list.filter(x => x && typeof x === 'object').length > 1) {
      return { ok: false, why: 'the publishing tool lists more than one account — sign all out (pa auth logout) and sign in again as the test admin only' }
    }
  }
  for (const [k, v] of walk(json)) {
    if (!/tenant/i.test(k) || typeof v !== 'string') continue
    // only ids count: a tenant's display name beside its id is no reason to refuse
    if (guidsIn(v).some(id => id !== priv.PA_TENANT_ID.toLowerCase())) {
      return { ok: false, why: 'the signed-in account belongs to a tenant other than his test tenant — nothing sent' }
    }
  }
  return { ok: true }
}

/** The environment check on power.config.json's raw text (written by `pa app init`). Also refuses a hidden header:
 *  the header carries Microsoft's own sign-out, and the trial keeps it (the plan's T4). */
export function checkConfig(rawText, priv) {
  let json
  try {
    json = JSON.parse(String(rawText).trim())
  } catch {
    return { ok: false, why: 'power.config.json cannot be read — nothing sent' }
  }
  // every id under a key naming an environment — a display name beside it does not count; "Default-<tenant id>", the
  // tenant's default environment, carries an id that is not the test environment's and is refused
  const envs = []
  for (const [k, v] of walk(json)) {
    if (/environment/i.test(k) && typeof v === 'string') envs.push(...guidsIn(v))
  }
  if (!envs.length) return { ok: false, why: 'power.config.json names no environment — nothing sent' }
  if (envs.some(e => e !== priv.PA_ENVIRONMENT_ID.toLowerCase())) {
    return { ok: false, why: 'power.config.json points at an environment other than his test environment — nothing sent' }
  }
  for (const [k, v] of walk(json)) {
    if (/^showHeader$/i.test(k) && (v === false || v === 'false')) {
      return { ok: false, why: 'power.config.json hides the header, which carries Microsoft\'s sign-out — the trial keeps it shown' }
    }
  }
  return { ok: true }
}

/** The paths `git status --porcelain` lists after a step that it did not list before: anything the tool wrote that
 *  git would offer to commit. Ignored files are not listed by --porcelain, so power.config.json and the build are not. */
export function newlyListed(before, after) {
  const seen = new Set(String(before).split(/\r?\n/).filter(Boolean))
  return String(after).split(/\r?\n/).filter(l => l && !seen.has(l))
}

/** The child process's settings: the inherited ones, minus every one that could pick another account or sign in as a
 *  service (PA_CLI_ACCOUNT, PA_CLI_USE_SP_AUTH, CI, PA_CLI_SP_*), with the test environment set by the tool's own
 *  documented name, so even a push that ignored power.config.json would aim at it. */
export function childEnv(base, priv) {
  const env = {}
  for (const [k, v] of Object.entries(base)) {
    if (/^PA_CLI_/i.test(k) || /^CI$/i.test(k)) continue
    env[k] = v
  }
  env.PA_CLI_ENVIRONMENT_ID = priv.PA_ENVIRONMENT_ID
  env.PA_CLI_CLOUD = 'public'
  env.PA_CLI_TELEMETRY = 'off'
  env.NO_COLOR = '1'
  return env
}
