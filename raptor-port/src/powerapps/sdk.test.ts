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
})
