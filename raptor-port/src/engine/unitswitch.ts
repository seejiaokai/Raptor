/* WHICH UNIT "N PENDING" COUNTS IN ([DRAFT-COUNT-HANDOVER] step 2; D4207: the new units are built and checked now, and
   switched on together with the new "new"). OFF but in a build made with `vite build --mode units-v2`, which no shipped
   build is, so the app counts as it did. The mode is a word of the build command: no setting of a hosting site or of the
   machine that builds can turn it on. Off in every other mode, in the dev server and in tests as they are run (neither is a production
   build: a dev server started by hand with that mode AND NODE_ENV=production is on), and where there is no `import.meta.env` (a script run by Node alone). Read once. The counting body and the
   amendment's stamp (publish.ts) are its only readers. */
/** what the build's own words say. For tests alone but for the line below */
export const builtWithUnits = (env?: { MODE?: unknown, PROD?: unknown }): boolean => env?.MODE === 'units-v2' && env.PROD === true
const BUILT = builtWithUnits((import.meta as { env?: Record<string, unknown> }).env)
let on = BUILT
export const unitsV2 = (): boolean => on
/* for tests alone: null goes back to how the build was made */
export function setUnitsV2ForTest(v: boolean | null): void { on = v ?? BUILT }
