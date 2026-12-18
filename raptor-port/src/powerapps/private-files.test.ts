/* THE POWER APPS HOSTING TRIAL'S PRIVATE FILES NEVER ENTER THE PUBLIC PROJECT ([M365-HOSTING-TRIAL], the plan's T0;
   D3076, D3364). The project is public (D106): his test tenant's and environment's ids, the publishing tool's own
   config (power.config.json, which holds the environment id) and the Power Apps build live only on his PC. Two
   guards: nothing of those kinds is tracked by git today, and the ignore list keeps refusing them — so a careless
   `git add -A` after `pa app init` cannot publish them. The one committed example holds made-up values only. */
import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = resolve(__dirname, '../../..')
// the project tracks tens of thousands of walk pictures: the file list is several MB, past spawnSync's 1 MB default
const git = (...args: string[]) => spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })

const PRIVATE = [
  /(^|\/)[^/]*\.local$/,
  /(^|\/)\.env[^/]*$/,
  /(^|\/)power\.config\.json$/,
  /(^|\/)dist-powerapps\//,
]
const EXAMPLE = 'raptor-port/.env.powerapps.example'

describe('the hosting trial’s private files', () => {
  it('git tracks none of them — the one made-up example aside', () => {
    const r = git('ls-files')
    expect(r.status).toBe(0)
    const tracked = r.stdout.split('\n').filter(Boolean)
    const leaked = tracked.filter(f => f !== EXAMPLE && PRIVATE.some(p => p.test(f)))
    expect(leaked).toEqual([])
  })

  it('the ignore list refuses each kind, wherever it lands', () => {
    for (const f of [
      'raptor-port/.env.powerapps.local',
      'raptor-port/.env',
      '.env.production',
      'raptor-port/power.config.json',
      'power.config.json',
      'raptor-port/dist-powerapps/index.html',
      'raptor-port/notes.local',
    ]) {
      const r = git('check-ignore', '-q', '--no-index', f)
      expect(r.status, `${f} must be ignored`).toBe(0)
    }
  })

  it('the committed example holds made-up ids and nothing a build would copy into the bundle', () => {
    expect(git('check-ignore', '-q', '--no-index', EXAMPLE).status, 'the example stays committable').toBe(1)
    const text = readFileSync(resolve(ROOT, EXAMPLE), 'utf8')
    const values = [...text.matchAll(/^([A-Z_]+)=(.*)$/gm)]
    expect(values.length).toBeGreaterThan(0)
    for (const [, name, value] of values) {
      // Vite copies only VITE_ names into the bundle; none of these may ever be one.
      expect(name.startsWith('VITE_'), name).toBe(false)
      // every value is obviously made up: an id all zeros but its last digit, or — the one sign-in name, read by the
      // publishing script (the plan's T4, D3366) — an address on the reserved example.invalid domain
      if (name === 'PA_ADMIN_SIGNIN') expect(value, name).toMatch(/^[a-z-]+@example\.invalid$/)
      else expect(value, name).toMatch(/^00000000-0000-4000-8000-00000000000\d$/)
    }
  })
})
