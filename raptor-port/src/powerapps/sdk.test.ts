/* MICROSOFT'S LIBRARY REACHES THE POWER APPS BUILD ONLY ([M365-HOSTING-TRIAL], the plan's T1). The build proof is
   `npm run check:powerapps-build` (it builds); these two guards are the cheap half that runs with every unit run:
   outside the Power Apps build the loader hands back nothing, and no file but powerapps/sdk.ts names the library — one
   plain import anywhere else would pull it into the normal build, the one Vercel serves. */
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { loadPowerAppsApp } from './sdk'

const SRC = resolve(__dirname, '..')

describe('Microsoft’s client library', () => {
  it('is not loaded outside the Power Apps build', async () => {
    expect(import.meta.env.MODE).not.toBe('powerapps')
    expect(await loadPowerAppsApp()).toBeNull()
  })

  it('is named by powerapps/sdk.ts alone', () => {
    const named: string[] = []
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.(ts|tsx|js|jsx|mjs)$/.test(n) && !n.includes('.test.')
          && readFileSync(p, 'utf8').includes('@microsoft/power-apps')) named.push(relative(SRC, p).replace(/\\/g, '/'))
      }
    }
    walk(SRC)
    expect(named).toEqual(['powerapps/sdk.ts'])
  })

  /* THE SIGN-IN'S OWN FILES REACH THE POWER APPS BUILD ONLY (the round-2 security read, 10 Dec 26, finding 1). The real
     builds are compared on his PC alone (`npm run check:powerapps-build`); in GitHub's run nothing else would notice a
     plain import of the gate or the sign-in from the app's shared files, which would carry them into the normal build.
     So: outside src/powerapps no file but a test may import paboot, signin, PaGate or identity (identity-key with it) —
     save main.tsx's one dynamic import of paboot, behind its mode test. Comments may name them; imports may not. */
  it('the sign-in’s files are imported from outside src/powerapps by main.tsx’s one dynamic import alone', () => {
    const IMPORTS = /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"`]([^'"`]*powerapps\/(?:paboot|signin|PaGate|identity)[^'"`]*)['"`]/g
    const found: string[] = []
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n)
        if (statSync(p).isDirectory()) { if (p !== join(SRC, 'powerapps')) walk(p); continue }
        if (!/\.(ts|tsx|js|jsx|mjs)$/.test(n) || n.includes('.test.')) continue
        for (const m of readFileSync(p, 'utf8').matchAll(IMPORTS)) found.push(`${relative(SRC, p).replace(/\\/g, '/')}: ${m[0]}`)
      }
    }
    walk(SRC)
    expect(found).toEqual(["main.tsx: import('./powerapps/paboot'"])
  })
})
