// g1-e v1: F30 again with a schedule change (day note on 142); F36/A31 edit-history clear with 149 in view; View holder (Ghost) on 149
import { mk, done, closeAll, signIn, signOut, as, vis, sleep, say, J, shot, users, pick, go, hit, map, compact, W, row, barSq, badge, waitNote, adminCat, curPage } from './g1-lib.mjs'
import { ctl, openRowCtl, cancelRow, pressLine, press1, toastAll, undoState, saveWorld, topPages } from './g1-util.mjs'
say('g1-e v1')
const s = await mk({ state: W('g1') })
const obs = (id, what, pics = []) => row(id, 'OBS', what, pics)
const sq = async n => { await pick(s, n); await users(s); await sleep(500) }
const note = async txt => { const box = vis(s, '#eWeek .day [data-txt="pn:0"]').first(); await box.scrollIntoViewIfNeeded(); await box.click(); await s.page.keyboard.type(txt, { delay: 20 }); await s.page.mouse.click(5, 300); await sleep(900) }
const hist = async () => { await hit(s, '#histBtn', 900); const t = await s.page.evaluate(() => { const w = [...document.querySelectorAll('[role=dialog], .modal, .hist, #histPanel, .histwin')].filter(e => e.getBoundingClientRect().height > 1); return w.length ? w.map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 700)).join(' || ') : 'no window found' }); return t }
const closeWin = async () => { await s.page.keyboard.press('Escape'); await sleep(400) }
try {
  await signIn(s, 'hunter'); await go(s, 'editsched'); await sleep(1500)
  await note('g1-142-note'); obs('F30b.H.142-note-undo', J(await undoState(s))); await shot(s, 'e-h-142-note')
  await pick(s, 149); await sleep(900); obs('F30b.H.on149-undo', J(await undoState(s))); await shot(s, 'e-h-149-undo-state')
  // on 149: a note of its own
  await go(s, 'editsched'); await sleep(1200); await note('g1-149-note'); obs('F30b.H.149-note-undo', J(await undoState(s)))
  const h149 = await hist(); obs('F36.pre.hist-149', h149); await shot(s, 'e-h-hist-149'); await closeWin()
  await pick(s, 142); await go(s, 'editsched'); await sleep(1000); const h142 = await hist(); obs('F36.pre.hist-142', h142); await shot(s, 'e-h-hist-142'); await closeWin()
  // Undo now on 142: which step first?
  obs('F30b.H.on142-undo', J(await undoState(s)))
  // Clear edit history with 149 in view
  await pick(s, 149); await adminCat(s, 'Data'); await sleep(600)
  await hit(s, '#admLogDate', 600); await shot(s, 'e-h-logdate-open')
  const tomorrow = await s.page.evaluate(() => { const sg = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Singapore' })); sg.setDate(sg.getDate() + 1); return sg.getFullYear() + '-' + String(sg.getMonth() + 1).padStart(2, '0') + '-' + String(sg.getDate()).padStart(2, '0') })
  const day = vis(s, `.dcal button[data-iso="${tomorrow}"], [data-testid="dcal-day-${tomorrow}"]`).first()
  obs('F36.date-btn', J({ tomorrow, found: await day.count() }))
  if (await day.count()) await hit(s, day, 600)
  obs('F36.date-after', await s.page.evaluate(() => document.querySelector('#admLogDate')?.textContent.trim()))
  await hit(s, '#admLog', 900); await shot(s, 'e-h-clear-1')
  obs('F36.clear-press1', J({ note: await waitNote(s, 1500), win: await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog], .modal, .confirm, #page-admin')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(-600)).join(' || ')) }))
  await s.page.keyboard.press('Escape'); await sleep(300); await signOut(s); await saveWorld(s)
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.stack.split('\n').slice(0, 4).join(' / ')); await shot(s, 'e-error').catch(() => {}) } finally { await done(s); await closeAll() }
