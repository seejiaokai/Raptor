// g1-f v1: F36/A31 the clear itself (edit history, 149 in view) and both squadrons' history after; View holder Ghost on 149
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, map, compact, W, row, barSq, badge, waitNote, adminCat, curPage } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
say('g1-f v1')
const s = await mk({ state: W('g1') })
const obs = (id, what, pics = []) => row(id, 'OBS', what, pics)
const hist = async () => { await hit(s, '#histBtn', 900); const t = await s.page.evaluate(() => { const w = [...document.querySelectorAll('[role=dialog], .modal, .hist, #histPanel, .histwin')].filter(e => e.getBoundingClientRect().height > 1); return w.length ? w.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 400)).join(' || ') : 'no window found' }); return t }
const closeWin = async () => { await s.page.keyboard.press('Escape'); await sleep(400) }
try {
  await signIn(s, 'hunter'); await pick(s, 149); await adminCat(s, 'Data'); await sleep(600)
  await hit(s, '#admLogDate', 600)
  const tomorrow = await s.page.evaluate(() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); sg.setDate(sg.getDate() + 1); return sg.getFullYear() + '-' + String(sg.getMonth() + 1).padStart(2, '0') + '-' + String(sg.getDate()).padStart(2, '0') })
  await hit(s, vis(s, `.dcal button[data-iso="${tomorrow}"]`).first(), 600)
  await hit(s, '#admLog', 700); obs('F36.press1', J(await s.page.evaluate(() => document.querySelector('#admLog')?.parentElement?.innerText.replace(/\s+/g, ' ').slice(0, 200))))
  await hit(s, '#admLog', 900); await shot(s, 'f-h-clear-2')
  obs('F36.press2', J({ note: await waitNote(s, 2500), all: await s.page.evaluate(() => document.querySelector('#page-admin').innerText.replace(/\s+/g, ' ').slice(-450)) }))
  await go(s, 'editsched'); await sleep(1200); const h149 = await hist(); obs('F36.post.hist-149', h149); await shot(s, 'f-h-hist149-after'); await closeWin()
  await pick(s, 142); await go(s, 'editsched'); await sleep(1200); const h142 = await hist(); obs('F36.post.hist-142', h142); await shot(s, 'f-h-hist142-after'); await closeWin()
  await go(s, 'editsched'); obs('F36.notes-still', J(await s.page.evaluate(() => [...document.querySelectorAll('#eWeek [data-txt="pn:0"]')].map(e => e.textContent))))
  // View holder: Hunter gives Ghost View of 149 (via 142's Users, own squadron)
  await users(s); await sleep(500); await openRowCtl(s, 'Ghost'); const pv = await pressLine(s, 149, 'view'); const sv = await press1(s, 'accEdSave'); obs('A31.H.give-view', J({ pv, sv })); await cancelRow(s)
  await as(s, 'gh1', 'x'); obs('A31.ghost.home', J({ pages: await topPages(s), badge: await badge(s) }))
  await pick(s, 149); await sleep(900); obs('A31.ghost.on149', J({ pages: await topPages(s), badge: await badge(s), page: await curPage(s), bar: await barSq(s) })); await shot(s, 'f-ghost-149')
  await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'f-error').catch(() => {}) } finally { await done(s); await closeAll() }
