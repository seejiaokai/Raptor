/* WHICH UNIT "N PENDING" COUNTS IN ([DRAFT-COUNT-HANDOVER] step 2; D4207: the new units are built and checked now, and
   switched on together with the new "new"). OFF unless the build was made with VITE_UNITS_V2=1, and no shipped build names
   it, so the app counts as it did. Read once. The counting body and the amendment's stamp (publish.ts) are its only readers.
   Where there is no `import.meta.env` (a script run by Node alone) it is off. */
const BUILT = (import.meta as { env?: Record<string, unknown> }).env?.VITE_UNITS_V2 === '1'
let on = BUILT
export const unitsV2 = (): boolean => on
/* for tests alone: null goes back to how the build was made */
export function setUnitsV2ForTest(v: boolean | null): void { on = v ?? BUILT }
