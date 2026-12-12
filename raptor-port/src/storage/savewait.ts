/* IS A SAVE STILL WAITING? (the fresh code read of 4 Nov 26, on Retry for a failed page download — ui/pageload.tsx).
   A reload with a save not yet landed asks the browser's own "Leave site?" (storage/boot.ts guardUnload) — and Safari on an
   iPhone never asks, so there the save would be lost unasked. Retry therefore does not reload while one waits; the save
   band already tells him why. The postman is handed over once, at the app's start (main.tsx), beside the unload guard.
   A DOCUMENT'S WRITE IS A SAVE TOO (the last blind reads of the document fix, 10 Dec 26): a photo or PDF goes to its own
   drawer, not through the postman (state/docs.ts), so sign-out and Retry reloaded over one still on its way and, on an
   iPhone, lost it untold. It counts here from the upload until it lands, is refused, or the person has been warned
   about it (three seconds at most — docs.ts DOC_PUT_LIMIT_MS), so a write that hangs never holds a reload for ever. */
import type { Postman } from './postman'
import { docWritesWaiting, onDocWritesLanded } from '../state/docs'

type Watched = Pick<Postman, 'status'> & Partial<Pick<Postman, 'flush' | 'onStatus'>>
let postman: Watched | null = null
export function watchSaves(p: Watched | null): void { postman = p }
/** call `fn` once, the first time nothing waits any more (a Retry landed, or the saver got through by itself) — the
    sign-out's owed reload (ui/logout.ts). Returns the way to stop listening; with no saver to listen to, never fires. */
export function onSavesLanded(fn: () => void): () => void {
  const p = postman
  if (!p?.onStatus) return () => {}
  let off: (() => void) | null = null
  /* asked again when the saver's state moves AND when the last document write lands: where only a document write
     held the reload, no text save ever comes to ask */
  const ask = () => {
    if (saveWaiting() || p.status === 'saving') return
    off?.(); off = null
    fn()
  }
  const offSaver = p.onStatus(ask), offDocs = onDocWritesLanded(ask)
  off = () => { offSaver(); offDocs() }
  return () => { off?.(); off = null }
}
/** send every save still queued now — sign-out's last step before it reloads the page (ui/logout.ts, multi-squadron
    step 2); a refused save stays waiting, which saveWaiting then says */
export async function flushSaves(): Promise<void> {
  try { await postman?.flush?.() } catch { /* a refused save stays waiting: saveWaiting reads it */ }
}
/** A save failed, or written and not yet sent — or a document write not yet confirmed. A save in flight ('saving') is
    on its way, as the unload guard reads it. */
export function saveWaiting(): boolean {
  const s = postman?.status
  return s === 'failed' || s === 'unsaved' || docWritesWaiting() > 0
}
/** A save is being sent right now ('saving') — on its way, so not "waiting" above; sign-out still never reloads over
    it, nor lets a sign-in through beside it (ui/logout.ts — U3 of chat 352's fourth read, Astra's finding 1). */
export function saveSending(): boolean { return postman?.status === 'saving' }
/** A SAVE A RELOAD WOULD LOSE — one waiting (above) OR one being sent. The one question every road to sign-out's reload
    asks (ui/logout.ts — V1 of chat 353's fifth read, all four readers): `saveWaiting()` alone reads a save on its way
    as nothing waiting, and three roads that asked only it reloaded over one. `saveWaiting()` keeps its name and its
    meaning for its other callers (the failed-page Retry, the Power Apps sign-in's fresh page, and the owed listener
    above, which asks for 'saving' beside it). */
export function saveWaitingOrSending(): boolean { return saveWaiting() || saveSending() }
/** Only a document write is waiting — no text save failed or unsent. That wait has an end (three seconds at most, above),
    which a failed text save's has not: sign-out's gate on the sign-in form reads the difference (ui/logout.ts
    signInWaitsForReload — N3 of chat 351's fix read). */
export function onlyDocWritesWaiting(): boolean {
  const s = postman?.status
  return s !== 'failed' && s !== 'unsaved' && docWritesWaiting() > 0
}
/* THE SIGN-IN'S HOLD (batch 1's second half §8 — step G, his D2205 M2, D2322; ui/Login.tsx): a sign-in is held while the
   last change on this page has not landed — waiting, or still on its way — so it is saved under the last person's name,
   never the next one's; and its line says "not saved yet" once a save was refused */
/** a change on this page has not landed yet: waiting (above) or in flight */
export function saveSettling(): boolean { return saveWaiting() || postman?.status === 'saving' }
/** the last save was refused (the sign-in's line turns to "not saved yet — check the connection") */
export function saveRefused(): boolean { return postman?.status === 'failed' }
/** call `fn` on every change of the saver's state; returns the way to stop. No saver to listen to: never fires. */
export function onSaveStatus(fn: () => void): () => void {
  const p = postman
  return p?.onStatus ? p.onStatus(fn) : () => {}
}
