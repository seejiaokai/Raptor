// w3-a30b v1: A30 phase B - look before the date, then Kestrel's date moved to today
import { mk, done, closeAll, signIn, signOut, as, go, pick, vis, sleep, say, J, shot, hit, users, noteNow, waitNote, curPage, save, load, lw, openPost, closeSheet, rowsText, bell, map, compact, bellOpen, bellClose, offered, openPicker, barSq, badge } from './w3-h.mjs'
say('w3-a30b v1')
const s = await mk({ state: load() })
const sh = async () => J(await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="postout"], [data-testid^="po-"]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.testid + '|' + b.textContent.trim().slice(0, 110))))
try {
  await signIn(s, 'ad'); await pick(s, '149')
  await users(s); await sleep(900)
  say('USERS-149 with posting ahead:', compact(await map(s)))
  say('rows Kestrel/Osprey:', J((await rowsText(s, '#page-admin .acc-row[data-person]')).filter(t => /^(Kestrel|Osprey)/.test(t))))
  await shot(s, 'a30-10-users149-posting-ahead')
  await go(s, 'quals'); await sleep(900)
  await shot(s, 'a30-11-quals149-posting-ahead')
  say('Quals has Kestrel/Osprey:', J((await rowsText(s, '#page-quals tr')).filter(t => /^(Kestrel|Osprey)/.test(t)).map(t => t.slice(0, 60))))
  // Kestrel signs in before his date
  await as(s, 'ad9')
  say('Kestrel signed in: page', await curPage(s), 'badge', await badge(s), 'bar', await barSq(s))
  await shot(s, 'a30-12-kestrel-before-date')
  await bellOpen(s); say('Kestrel bell:', J(await bell(s))); await shot(s, 'a30-13-kestrel-bell'); await bellClose(s)
  await as(s, 'ad'); await pick(s, '149'); await lw(s)
  // move Kestrel's date to today
  say('open:', await openPost(s, 'kes9', '2026-12-21'))
  say('sheet now:', await sh())
  await hit(s, '[data-testid="postout-date"]', 600)
  await hit(s, '[data-testid="dcal-day-2026-12-17"]', 900)
  say('sheet after date->today:', await sh()); say('note', await noteNow(s))
  await shot(s, 'a30-14-kes-date-today')
  await save(s)
} catch (e) { say('ERROR', e.message.split('\n')[0]); await shot(s, 'a30b-error').catch(() => {}); await save(s).catch(() => {}) }
say('errs', J(s.errs))
await done(s); await closeAll()
