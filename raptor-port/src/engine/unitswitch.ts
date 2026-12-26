/* WHICH UNIT "N PENDING" COUNTS IN ([DRAFT-COUNT-HANDOVER] step 2). ON since 27 Dec 26: the owner's rulings' own units
   (units.ts, count.ts, penditems.ts), switched on alone when "new" went out (D4207, D4585). An amendment issued before keeps the
   number it went out with (`uv`, publish.ts; D4163). The count of before stands behind `false`, for the tests that hold the
   two side by side; no build and no setting can choose it. The counting body and the amendment's stamp (publish.ts) are its
   only readers. */
let on = true
export const unitsV2 = (): boolean => on
/* for tests alone: null goes back to how the app counts */
export function setUnitsV2ForTest(v: boolean | null): void { on = v ?? true }
