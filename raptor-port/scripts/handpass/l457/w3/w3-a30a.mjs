// w3-a30a v1: A30 phase A - Saber posts Kestrel (149's last admin) and Osprey out ahead, then Kestrel's own date today
import { mk, done, closeAll, signIn, signOut, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, waitNote, curPage, save, lw, openPost, setDate, sheetText, closeSheet, rowsText, bell, map, compact, adminCat, bellOpen, bellClose } from './w3-h.mjs'
say('w3-a30a v1')
const s = await mk({})
try {
  await signIn(s, 'ad'); await pick(s, '149')
  await users(s); await sleep(900)
  say('USERS-149 before:', compact(await map(s)))
  await shot(s, 'a30-01-users149-before')
  await go(s, 'quals'); await sleep(900)
  say('QUALS-149 before:', J((await rowsText(s, '#page-quals tr, #page-quals .qrow, #page-quals [data-person]')).slice(0, 14)))
  await shot(s, 'a30-02-quals149-before')
  // 1. future posting of the last admin
  await lw(s)
  await openPost(s, 'kes9', '2026-12-21')
  await shot(s, 'a30-03-kes-sheet-new')
  say('sheet:', J(await sheetText(s)))
  await hit(s, '[data-testid="po-confirm"]', 1200)
  say('note after Post out (Kestrel 21 Dec):', await noteNow(s))
  await shot(s, 'a30-04-kes-after-confirm')
  say('sheet after:', J(await sheetText(s)))
  await closeSheet(s); await sleep(600)
  await shot(s, 'a30-05-lw-after-kes-ahead')
  // reopen
  await openPost(s, 'kes9', '2026-12-21').catch(e => say('reopen err', e.message.split('\n')[0]))
  say('reopen sheet:', J(await sheetText(s)))
  await shot(s, 'a30-06-kes-sheet-reopened')
  await closeSheet(s)
  // 2. Osprey (a plain member) ahead
  await openPost(s, 'osp9', '2026-12-23')
  await hit(s, '[data-testid="po-confirm"]', 1200)
  say('note after Post out (Osprey 23 Dec):', await noteNow(s))
  await shot(s, 'a30-07-osp-after')
  say('sheet:', J(await sheetText(s)))
  await closeSheet(s)
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 'a30a-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
