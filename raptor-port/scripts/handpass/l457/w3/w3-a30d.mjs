// w3-a30d v1: A30 phase D - Merlin given a sign-in as Admin (the replacement); the held posting then runs once
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, waitNote, curPage, save, load, lw, rowsText, bell, map, compact, bellOpen, bellClose, barSq, badge, rowTap, openRow, offered, foldTap, folds } from './w3-h.mjs'
say('w3-a30d v1')
const s = await mk({ state: load() })
const rows = async () => J((await rowsText(s, '#page-admin .acc-row[data-person]')).filter(t => /^(Kestrel|Merlin|Osprey)/.test(t)))
try {
  await signIn(s, 'ad'); await pick(s, '149'); await users(s); await sleep(800)
  await rowTap(s, 'Merlin'); await sleep(400)
  await s.page.locator('#page-admin .acc-edit input[placeholder="name@mail"]').first().fill('merlin')
  await s.page.locator('#accGiveRole').selectOption({ label: 'Admin' })
  await sleep(300); await shot(s, 'a30-30-merlin-form')
  await hit(s, '#accGive', 1200)
  say('note after Give sign-in:', await noteNow(s))
  await shot(s, 'a30-31-after-give')
  say('rows right after:', await rows())
  say('USERS now:', compact(await map(s)), J(await folds(s)))
  await go(s, 'leavewar'); await sleep(1200); await shot(s, 'a30-32-lw-right-after')
  await save(s)
  // reopen the app
  await s.page.reload(); await sleep(2500)
  await signIn(s, 'ad'); await pick(s, '149'); await users(s); await sleep(900)
  say('after reload USERS:', compact(await map(s)), J(await folds(s)))
  say('rows after reload:', await rows())
  await shot(s, 'a30-33-users-after-reload')
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 'a30d-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
