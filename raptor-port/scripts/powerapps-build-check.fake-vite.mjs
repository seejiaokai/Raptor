/* A STAND-IN FOR VITE, FOR THE BUILD CHECK'S OWN TEST ONLY (powerapps-build-check.test.mjs; [M365-HOSTING-TRIAL], T2).
 *
 * Loaded before the check script (`node --import`), it answers the script's `import … from 'vite'` with this file, so
 * the script's every check runs for real against four small made-up "builds" written in a moment, with no bundler.
 * Each build holds only the marks the check looks for. What the Power Apps build made with NO private file holds is
 * chosen by PA_CHECK_FAKE_EMPTY: `clean` (no digest, as the real one) or `stray` (a digest that is neither planted
 * one — the case Astra's read of T2 named, 9 Dec 26). Nothing here is used by the app or by any real build. */
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { basename, join } from 'node:path'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'vite') return { url: import.meta.url, shortCircuit: true }
    return nextResolve(specifier, context)
  },
})

const sha = s => createHash('sha256').update(s).digest('hex')
/* the stand-in for the build's own digest function: any one-way mix of the same three settings will do here */
const trialDigestsFrom = env => {
  const dig = o => (env.PA_TENANT_ID && o ? sha(`fake|${env.PA_TENANT_ID}|${o}`) : '')
  return { admin: dig(env.PA_ADMIN_OBJECT_ID), member: dig(env.PA_MEMBER_OBJECT_ID) }
}

export async function runnerImport() {
  return { module: { trialDigestsFrom } }
}

/* a digest that belongs to nobody the check planted */
export const STRAY_DIGEST = sha('an account nobody planted')

export async function build(config) {
  const out = config.build.outDir
  const label = basename(out)
  mkdirSync(join(out, 'assets'), { recursive: true })
  if (config.mode !== 'powerapps') {
    /* the normal build: the probe bridge's names, nothing of Microsoft's, the same bytes every time */
    writeFileSync(join(out, 'index.html'), '<!doctype html><meta charset="UTF-8" /><script type="module" src="./assets/index-00000000.js"></script>\n')
    writeFileSync(join(out, 'assets', 'index-00000000.js'), 'window.raptorRole=1;window.raptorMe=1;window.lwSetViewer=1\n')
    return
  }
  /* the Power Apps build: no inline script, the early refusal count first, the phone-size script from its own file,
     Microsoft's library, and the two digests of whatever ids the shell holds (the check plants them there) */
  writeFileSync(join(out, 'index.html'), '<!doctype html><meta charset="UTF-8" />\n<script src="./assets/head-refusals-0a1b2c3d.js"></script>\n<script src="./assets/head-1a2b3c4d.js"></script>\n<script type="module" src="./assets/index-11111111.js"></script>\n')
  writeFileSync(join(out, 'assets', 'head-refusals-0a1b2c3d.js'), 'window.talonRefusalsEarly={}\n')
  writeFileSync(join(out, 'assets', 'head-1a2b3c4d.js'), 'document.querySelector("meta[name=viewport]")\n')
  let d = trialDigestsFrom(process.env)
  if (label === 'powerapps-no-private-file' && process.env.PA_CHECK_FAKE_EMPTY === 'stray') d = { admin: STRAY_DIGEST, member: '' }
  writeFileSync(join(out, 'assets', 'index-11111111.js'), `const AppLifecycle=1;const trial=${JSON.stringify(d)}\n`)
}
