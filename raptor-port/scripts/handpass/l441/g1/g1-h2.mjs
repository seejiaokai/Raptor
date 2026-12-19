// g1-h2 v1: A12 second pass: state after the first, then typed-in-form + Undo + Save
import { mk, done, closeAll, signIn, signOut, vis, sleep, say, J, shot, users, hit, W, row, waitNote } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, press1, toastAll, undoState, saveWorld } from './g1-util.mjs'
say('g1-h2 v1')
const s = await mk({ state: W('g1') })
const obs = (id, what) => row(id, 'OBS', what, [])
try {
  await signIn(s, 'kestrel'); await users(s); const o = await openRowCtl(s, 'Osprey'); obs('A12b.mail-now', J(o.c?.mail)); await cancelRow(s)
  await openRowCtl(s, 'Osprey'); await s.page.fill('#accEdName', 'us9b'); const a = await press1(s, 'accEdSave'); obs('A12b.step1', J(a)); await cancelRow(s)
  await openRowCtl(s, 'Osprey'); await s.page.fill('#accEdName', 'us9c'); obs('A12b.typed', J({ mail: (await ctl(s))?.mail, undo: await undoState(s) }))
  await hit(s, '#undoBtn', 900); obs('A12b.undo', J({ note: await waitNote(s, 2000), mail: (await ctl(s))?.mail, all: await toastAll(s) })); await shot(s, 'h2-after-undo')
  const b = await press1(s, 'accEdSave', 3000); await shot(s, 'h2-after-save'); obs('A12b.save', J({ b, all: await toastAll(s), form: (await ctl(s))?.mail }))
  await cancelRow(s); await s.page.reload(); await sleep(1500); if (await vis(s, '#luser').count()) await signIn(s, 'kestrel')
  await users(s); const o2 = await openRowCtl(s, 'Osprey'); obs('A12b.after-reload', J(o2.c?.mail)); await cancelRow(s)
  await signOut(s); await saveWorld(s)
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'h2-error').catch(() => {}) } finally { await done(s); await closeAll() }
