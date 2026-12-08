/* THE POWER APPS BUILD LEAVES THE NORMAL BUILD UNTOUCHED, AND NEITHER CARRIES THE TEST TENANT'S IDS
   ([M365-HOSTING-TRIAL], the plan's T1; D3076, D3364). `npm run check:powerapps-build`.

   The hosting trial adds a second build (`npm run build:powerapps` → dist-powerapps/) that carries Microsoft's client
   library. The normal build — the one the gates, the walks, GitHub's preview and Vercel use — must not change, and no
   private value (the test tenant, environment and account ids in `.env.powerapps.local`, ignored by git) may reach
   either bundle: the bundle is public.

   What it does, every build into a temporary folder (dist/ and dist-powerapps/ are never touched), and in both orders
   so nothing one build leaves behind can colour the next:
     1. the Power Apps build, then the normal build, each with SENTINEL values — in a throwaway env folder holding
        `.env`, `.env.local`, `.env.powerapps` and `.env.powerapps.local` (the private file's own name), and in the
        shell — under every name the private file uses;
     2. the normal build again with no sentinel and the project's own env folder;
     3. checks: the two normal builds are identical file for file (so no private value changes a byte of it); no output
        of any build contains a sentinel; the normal build contains nothing of Microsoft's library and the Power Apps
        build does; with `--baseline <file.json>` (a {path: sha256} list of a normal build made before the change) the
        normal build is also identical to it;
     4. (T2, the sign-in) the planted values are GUID-shaped, so the Power Apps build makes its two account digests from
        them: both digests are in the Power Apps build and in neither normal build; the sign-in card's script is not in
        the Power Apps build; and one more Power Apps build, with an empty env folder, carries neither digest.
   It never reads or writes his real private file. Exit 0 = all held; 1 = a check failed, each failure named. */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build as viteBuild, runnerImport } from 'vite'

const ROOT = resolve(fileURLToPath(import.meta.url), '../..')
// the private file's names (raptor-port/.env.powerapps.example). Never a VITE_ name: Vite copies EVERY VITE_ setting
// into the bundle by design — the app hands the whole settings object to its boot policy (main.tsx bootPolicyFrom), so
// one VITE_ name in the private file would publish its value (measured 6 Dec 26: a VITE_ twin of each reached both
// builds). src/powerapps/private-files.test.ts refuses a VITE_ name in the example for that reason.
// PA_ADMIN_SIGNIN (T4, the publishing script's account check — D3366) is planted too, so its value is shown never to
// reach either bundle; its sentinel is id-shaped like the rest, which only the search needs
const NAMES = ['PA_TENANT_ID', 'PA_ENVIRONMENT_ID', 'PA_ADMIN_OBJECT_ID', 'PA_MEMBER_OBJECT_ID', 'PA_ADMIN_SIGNIN']
// GUID-shaped since T2, so the Power Apps build turns the planted tenant and account ids into its two digests; each is
// still searched for, raw, in every output
const SENTINEL = n => `7f3a9c${String(NAMES.indexOf(n) + 1).padStart(2, '0')}-5e17-4a11-8b0d-${'0'.repeat(11)}${NAMES.indexOf(n) + 1}`
// one string of Microsoft's library that survives minifying: the name of the player call getContext() makes
const LIBRARY_MARK = 'AppLifecycle'

const args = process.argv.slice(2)
const baselineAt = args.includes('--baseline') ? args[args.indexOf('--baseline') + 1] : null

const tmp = mkdtempSync(join(tmpdir(), 'pa-build-check-'))
const envDir = join(tmp, 'env')
const emptyEnvDir = join(tmp, 'env-empty')
const failures = []

// T2: the digests the planted ids must give, by the build's own one function (src/powerapps/vite-plugin.ts
// trialDigestsFrom — identityKey and SHA-256), loaded through Vite's own module runner, so the canonical string is never
// written a second time
async function plantedDigests() {
  const { module } = await runnerImport(resolve(ROOT, 'src/powerapps/vite-plugin.ts'))
  return module.trialDigestsFrom(Object.fromEntries(NAMES.map(n => [n, SENTINEL(n)])))
}

function writeSentinelEnv() {
  const lines = NAMES.map(n => `${n}=${SENTINEL(n)}`).join('\n') + '\n'
  mkdirSync(envDir, { recursive: true })
  for (const f of ['.env', '.env.local', '.env.powerapps', '.env.powerapps.local', '.env.production', '.env.production.local'])
    writeFileSync(join(envDir, f), lines)
}

// Vite's own build call with the project's own config, so only the output folder, the mode and (for the sentinel
// builds) the env folder differ from `npm run build` / `npm run build:powerapps`; the command line has no env-folder flag
async function build(label, { mode, sentinel, empty }) {
  const out = join(tmp, label)
  for (const n of NAMES) {
    if (sentinel) process.env[n] = SENTINEL(n)
    else delete process.env[n]
  }
  try {
    await viteBuild({
      root: ROOT,
      configFile: resolve(ROOT, 'vite.config.ts'),
      logLevel: 'error',
      ...(mode ? { mode } : {}),
      ...(sentinel ? { envDir } : empty ? { envDir: emptyEnvDir } : {}),
      build: { outDir: out, emptyOutDir: true },
    })
    return out
  } catch (e) {
    failures.push(`${label}: the build failed — ${e && e.message}`)
    return null
  }
}

function fingerprint(dir) {
  const res = {}
  const walk = d => {
    for (const n of readdirSync(d)) {
      const p = join(d, n)
      if (statSync(p).isDirectory()) walk(p)
      else res[relative(dir, p).replace(/\\/g, '/')] = createHash('sha256').update(readFileSync(p)).digest('hex')
    }
  }
  walk(dir)
  return Object.fromEntries(Object.entries(res).sort(([a], [b]) => a.localeCompare(b)))
}

function anyFileHas(dir, needle) {
  const hits = []
  const walk = d => {
    for (const n of readdirSync(d)) {
      const p = join(d, n)
      if (statSync(p).isDirectory()) walk(p)
      else if (readFileSync(p).includes(needle)) hits.push(relative(dir, p).replace(/\\/g, '/'))
    }
  }
  walk(dir)
  return hits
}

function sameFiles(what, a, b) {
  const names = new Set([...Object.keys(a), ...Object.keys(b)])
  const diff = [...names].filter(n => a[n] !== b[n])
  if (diff.length) failures.push(`${what}: ${diff.length} file(s) differ — ${diff.slice(0, 10).join(', ')}`)
  return diff.length === 0
}

try {
  writeSentinelEnv()
  // both orders: the Power Apps build first, then the normal one with sentinels, then the normal one plain
  const pa = await build('powerapps-sentinel', { mode: 'powerapps', sentinel: true })
  const defS = await build('default-sentinel', { sentinel: true })
  const def = await build('default-plain', { sentinel: false })
  if (pa && defS && def) {
    const fDef = fingerprint(def), fDefS = fingerprint(defS)
    sameFiles('the normal build with and without the private values', fDef, fDefS)
    for (const [label, dir] of [['powerapps', pa], ['default-sentinel', defS], ['default-plain', def]])
      for (const n of NAMES) {
        const hits = anyFileHas(dir, SENTINEL(n))
        if (hits.length) failures.push(`${label}: ${n}'s value reached ${hits.join(', ')}`)
      }
    const libInDefault = anyFileHas(def, LIBRARY_MARK)
    if (libInDefault.length) failures.push(`the normal build carries Microsoft's library: ${libInDefault.join(', ')}`)
    const libInPa = anyFileHas(pa, LIBRARY_MARK)
    if (!libInPa.length) failures.push(`the Power Apps build does not carry Microsoft's library`)
    /* T3 (b): the player refuses a script written inside the page — the Power Apps page has none, and loads the phone-size
       script (the only one, index.html) from a file of its own */
    const paPage = readFileSync(join(pa, 'index.html'), 'utf8')
    if (/<script>/.test(paPage)) failures.push('the Power Apps page still carries an inline script')
    const head = [...paPage.matchAll(/<script src="\.\/(assets\/head-[0-9a-f]{8}\.js)"><\/script>/g)].map(m => m[1])
    if (head.length !== 1 || !readFileSync(join(pa, head[0]), 'utf8').includes("meta[name=viewport]"))
      failures.push('the Power Apps page does not load the phone-size script from its own file')
    /* the early refusal count (9 Dec 26, a fresh Fable read 4a): the page's FIRST script, from its own file in the build,
       counting by rule and kind */
    const first = paPage.match(/<script[^>]*src="\.\/([^"]+)"/)
    if (!first || !/^assets\/head-refusals-[0-9a-f]{8}\.js$/.test(first[1]))
      failures.push('the Power Apps page does not load the early refusal count as its first script')
    else if (!existsSync(join(pa, first[1])) || !readFileSync(join(pa, first[1]), 'utf8').includes('talonRefusalsEarly'))
      failures.push('the early refusal count is not in the Power Apps build')
    if (anyFileHas(def, 'talonRefusalsEarly').length) failures.push('the normal build carries the early refusal count')
    /* T2: the planted ids' digests are in the Power Apps build and in neither normal one; the sign-in card is not in the
       Power Apps build at all (its gate is the only thing drawn with nobody signed in); and a Power Apps build made with
       no private file carries two empty digests, so it lets nobody in */
    const dg = await plantedDigests()
    if (!dg.admin || !dg.member) failures.push('the planted ids gave no digests — the sentinels are not GUID-shaped')
    for (const [who, hex] of Object.entries(dg)) {
      if (!anyFileHas(pa, hex).length) failures.push(`the Power Apps build does not carry the planted ${who} digest`)
      for (const [label, dir] of [['default-sentinel', defS], ['default-plain', def]])
        if (anyFileHas(dir, hex).length) failures.push(`${label} carries the planted ${who} digest`)
    }
    // (its script only: the shared stylesheet may still name the card's id, styling nothing in this build)
    const card = anyFileHas(pa, 'loginForm').filter(f => f.endsWith('.js'))
    if (card.length) failures.push(`the Power Apps build carries the sign-in card: ${card.join(', ')}`)
    /* nor the probe bridge, which can set who is signed in — its globals' names survive the minifier (T2's code read,
       7 Dec 26: the security reader's LOW-1, Fable F4) */
    for (const name of ['raptorRole', 'raptorMe', 'lwSetViewer']) {
      const hits = anyFileHas(pa, name).filter(f => f.endsWith('.js'))
      if (hits.length) failures.push(`the Power Apps build carries the probe bridge (${name}): ${hits.join(', ')}`)
      /* and the name is still the bridge's — present in the normal build — or this guard has gone blind (the fix read, F3) */
      if (!anyFileHas(def, name).some(f => f.endsWith('.js'))) failures.push(`the probe-bridge marker ${name} is not in the normal build — the guard has gone blind`)
    }
    mkdirSync(emptyEnvDir, { recursive: true })
    const paBare = await build('powerapps-no-private-file', { mode: 'powerapps', empty: true })
    if (paBare) {
      /* (its two digests are empty strings, which the bundler folds away with the match that reads them — measured
         7 Dec 26 — so the proof is that neither planted digest is there; that an empty digest matches nobody is
         identity.test.ts's) */
      for (const [who, hex] of Object.entries(dg)) if (anyFileHas(paBare, hex).length) failures.push(`a Power Apps build with no private file carries the ${who} digest`)
      /* and no digest at all — not only not the planted two: any 64-hex value in its scripts is one that should not be
         there (T2's code read, 7 Dec 26: Astra's A2) */
      const digestLike = /(?<![0-9a-f])[0-9a-f]{64}(?![0-9a-f])/
      const stray = []
      const walk = d => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.js') && digestLike.test(readFileSync(p, 'utf8'))) stray.push(relative(paBare, p).replace(/\\/g, '/')) } }
      walk(paBare)
      if (stray.length) failures.push(`a Power Apps build with no private file carries a digest-shaped value: ${stray.join(', ')}`)
    }
    if (baselineAt) sameFiles('the normal build against the baseline', JSON.parse(readFileSync(baselineAt, 'utf8')), fDef)
    console.log(`normal build: ${Object.keys(fDef).length} files; Power Apps build: ${Object.keys(fingerprint(pa)).length} files, the library in ${libInPa.join(', ') || 'none'}`)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

if (failures.length) {
  console.error('POWER APPS BUILD CHECK FAILED:\n- ' + failures.join('\n- '))
  process.exit(1)
}
console.log(`POWER APPS BUILD CHECK OK${baselineAt ? ' (normal build identical to the baseline)' : ''}`)
