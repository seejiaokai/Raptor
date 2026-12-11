/* MICROSOFT'S CLIENT LIBRARY, IN THE POWER APPS BUILD ONLY ([M365-HOSTING-TRIAL], the plan's T1; D3076, D1532).

   The hosting trial puts today's app inside the Power Apps player as a code app. The player answers who is signed in
   through Microsoft's own library, `@microsoft/power-apps` (pinned to one exact version in package.json, no
   dependencies of its own). Only the second build, `npm run build:powerapps` (`vite build --mode powerapps --outDir
   dist-powerapps`), may carry it: the normal build — the one the gates, the walks, GitHub's preview and Vercel use —
   must stay byte for byte what it was.

   How that holds: Vite writes the build's mode into `import.meta.env.MODE` as a fixed word before bundling, so in the
   normal build the test below reads `'production' === 'powerapps'`, always false, and the bundler drops the dynamic
   import and the library with it — no file, no chunk, no name. Proved by fingerprinting every file of the normal
   build before and after the change (identical) and by `scripts/powerapps-build-check.mjs`.

   Never import the library anywhere else, and never statically: one plain `import … from '@microsoft/power-apps…'`
   would pull it into the normal build. The sign-in that uses it is the plan's T2. */

export type PowerAppsApp = typeof import('@microsoft/power-apps/app')

/** Microsoft's app library in the Power Apps build; `null` in every other build and in tests. */
export function loadPowerAppsApp(): Promise<PowerAppsApp | null> {
  if (import.meta.env.MODE === 'powerapps') return import('@microsoft/power-apps/app')
  return Promise.resolve(null)
}
