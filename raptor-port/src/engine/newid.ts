// src/engine/newid.ts
/* ONE opaque-id minter (13 Sep 26, ARCH-STACK step 1A). Reused for schedule rows
   (`rid`, rowids.ts), personal inputs (`iid`, inputs.ts) and day-note lines. The
   value is collision-resistant across sessions AND devices (random, not a
   per-device counter alone), parsed only for when it was made (madeAt), and NEVER printed — so it rides history
   snapshots and persists like `rid` without touching byte-parity.

   This is the primitive the write/command layer, global undo and the Dataverse
   adapter (ARCH-STACK steps 2+) will all address records by. Its own zero-import
   module so any engine file can mint an id without an import cycle. The
   module-local `newId`s still in daytpl/drafts/dutytpl/wavetpl are template and
   draft ids — a later slice folds them onto this one; they are out of 1A. */
/* …AND TWO IDS STAND IN THE ORDER THEY WERE MADE (D4880: typed items of one start as typed, inputs as filed): the moment first, then a count,
   for several made in one moment on one device; the random tail tells two devices apart. */
let MADE = 0
export function newId(prefix: string): string {
  MADE = (MADE + 1) % 36 ** 4
  return prefix + Date.now().toString(36) + MADE.toString(36).padStart(4, '0') + Math.random().toString(36).slice(2, 8).padEnd(6, '0')
}
/** when an id was made, as words that stand in that order; '' for one that does not say (a seed's) */
export const madeAt = (id: unknown): string => {
  const m = /^[a-z]([0-9a-z]{8})([0-9a-z]{4})?([0-9a-z]{6})$/.exec(String(id ?? ''))
  return m ? m[1]! + (m[2] ?? '0000') + m[3]! : ''
}
