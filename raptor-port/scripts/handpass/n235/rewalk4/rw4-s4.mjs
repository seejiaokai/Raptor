// rw4-s4 v3 - U6 re-walk 4, step 4 (R4-1: the first save of sign-ins on a store that never saved them read as a change of
// every man's access). His PC (Chromium 1.25, 1536x730). A FRESH BROWSER, NO WORLD LAID IN: the seeded demo as it first
// opens, its sign-ins never saved (checked: no sign-in row in the store before). Saber (142's admin in the demo) opens
// Hunter's row, types a new sign-in name, opens "+ Add a person" and adds Bandit with a sign-in. Expected (round 4):
// Hunter's row stays open with his typed name, no note; its Save goes - his new name saved, no note. Old build: the row
// closes with the note. Every press at the part's own place; every word typed by the keys.
import { open, signIn, users, say, J, sleep, settle, closeAll, done, row, dump, shot, pressAt, bringAndPress, rowSel, openRowInfo, noteNow, boxOf } from '../d/d-lib.mjs'
const TAG = (process.env.RW_TAG || 'new') + '-S4-pc'
say('rw4-s4 v3', TAG)
const s = await open(null); const P = s.page
const store = () => P.evaluate(() => { const k = Object.keys(localStorage); return { keys: k.length, signInRows: k.filter(x => /(^|[^a-z])account:/.test(x)).length } })
const notes = []
const watchNotes = () => P.evaluate(() => { window.__notes = []; const t = document.getElementById('toastEl'); if (!t) return false; new MutationObserver(() => { const x = t.textContent.replace(/\s+/g, ' ').trim(); if (x && window.__notes.at(-1) !== x) window.__notes.push(x) }).observe(t, { childList: true, subtree: true, characterData: true, attributes: true }); return true })
/* v2: a box below the screen is brought into view by the wheel first (v1 pressed Hunter's name box at y 756 on a 730
   screen, so nothing was typed); a note counts against the road only if it names Hunter (the add's own "Bandit added —
   … can sign in now" is the add's, expected) */
const typeInto = async (sel, text) => { await bringAndPress(s, sel, 120); await P.keyboard.press('Control+A'); await P.keyboard.type(text, { delay: 25 }) }
const aboutHunter = arr => arr.filter(n => /Hunter/.test(n))
const fieldKind = sel => P.evaluate(sel => { const e = document.querySelector(sel); return e ? e.tagName.toLowerCase() + (e.tagName === 'SELECT' ? ':' + [...e.options].map(o => o.value).join('|') : '') : null }, sel)
try {
  await signIn(s, 'ad'); await users(s)
  const st0 = await store()
  say('  store before', J(st0))
  const watching = await watchNotes()
  // Hunter's row
  const sel = await rowSel(s, 'Hunter')
  if (!sel) throw new Error('no Hunter row in the seeded demo')
  await bringAndPress(s, sel, 600)
  let info = await openRowInfo(s)
  say('  opened', J(info))
  if (!(await boxOf(s, '#accEdName'))) throw new Error('Hunter row has no sign-in name box: ' + J(info))
  const nameBefore = await P.evaluate(() => document.getElementById('accEdName').value)
  await typeInto('#accEdName', 'hunter.new@mail')
  await shot(s, `${TAG}-1-hunter-row-name-typed`)
  // "+ Add a person"
  await pressAt(s, '#accAddOpen', 700)
  const stillOpen1 = await P.evaluate(() => document.getElementById('accEdName')?.value ?? null)
  const kinds = { cs: await fieldKind('#accAddCs'), seat: await fieldKind('#accAddSeat'), cat: await fieldKind('#accAddCat') }
  say('  add form', J(kinds), 'Hunter row still open with', stillOpen1)
  await typeInto('#accAddCs', 'Bandit')
  for (const [f, want] of [['#accAddSeat', 'FCP'], ['#accAddCat', 'B']]) {
    const k = await fieldKind(f)
    if (k?.startsWith('select')) { const opts = k.split(':')[1].split('|').filter(Boolean); const v = opts.includes(want) ? want : opts[0]; await pressAt(s, f, 100); await P.selectOption(f, v); await P.keyboard.press('Escape').catch(() => {}) }
    else if (k) await typeInto(f, want)
  }
  await typeInto('#accAddName', 'bandit@mail')
  await shot(s, `${TAG}-2-add-form-filled`)
  const addLabel = await P.evaluate(() => document.getElementById('accAdd')?.textContent.trim())
  await P.evaluate(() => { window.__notes = [] })
  await pressAt(s, '#accAdd', 300)
  const seen = []
  for (let i = 0; i < 8; i++) { const n = await noteNow(s); if (n && seen.at(-1) !== n) seen.push(n); await sleep(150) }
  const notesAfterAdd = await P.evaluate(() => window.__notes || [])
  const st1 = await store()
  info = await openRowInfo(s)
  const typedStill = await P.evaluate(() => document.getElementById('accEdName')?.value ?? null)
  const bandit = await rowSel(s, 'Bandit')
  await shot(s, `${TAG}-3-after-add`)
  /* v3: Hunter's row itself after the add (it stands below the screen once the form opens): the wheel brings his name box
     into view, nothing pressed; on a build that closed it, his row is shown instead */
  {
    const tgt = (await boxOf(s, '#accEdName')) ? '#accEdName' : await rowSel(s, 'Hunter')
    for (let i = 0; i < 40 && tgt; i++) { const b = await boxOf(s, tgt); if (!b) break; if (b.y > 140 && b.y + b.h < 700) break; await P.mouse.move(1100, 450); await P.mouse.wheel(0, b.y < 140 ? -300 : Math.min(400, b.y - 400)); await settle(s) }
    await shot(s, `${TAG}-3b-hunter-row-after-add`)
  }
  say('  after add', J({ addLabel, seen, notesAfterAdd, st1, info, typedStill, bandit: !!bandit }))
  const okAdd = !!info && info.name === 'Hunter' && typedStill === 'hunter.new@mail' && aboutHunter(notesAfterAdd.concat(seen)).length === 0
  row(`${TAG} after the add: Hunter's row still open with his typed name, no note`, okAdd ? 'PASS' : 'FAIL', { storeBefore: st0, storeAfter: st1, firstSave: st0.signInRows === 0 && st1.signInRows > 0, nameBefore, addLabel, banditListed: !!bandit, notesAfterAdd, notesSeen: seen, hunterRow: info, typedStill, watching }, [`${TAG}-1-hunter-row-name-typed.png`, `${TAG}-2-add-form-filled.png`, `${TAG}-3-after-add.png`, `${TAG}-3b-hunter-row-after-add.png`])
  // its Save
  if (await P.evaluate(() => !!document.getElementById('accEdSave'))) {
    await P.evaluate(() => { window.__notes = [] })
    await bringAndPress(s, '#accEdSave', 600)
    const seen2 = []
    for (let i = 0; i < 6; i++) { const n = await noteNow(s); if (n && seen2.at(-1) !== n) seen2.push(n); await sleep(150) }
    const notes2 = await P.evaluate(() => window.__notes || [])
    await settle(s)
    const hs = await rowSel(s, 'Hunter')
    const hText = hs ? await P.evaluate(sel => document.querySelector(sel)?.closest('.acc-row')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 160), hs) : null
    const open2 = await openRowInfo(s)
    if (hs) { const b = await boxOf(s, hs); if (b) await shot(s, `${TAG}-4-after-save`) } else await shot(s, `${TAG}-4-after-save`)
    const okSave = !!hText && hText.includes('hunter.new@mail') && aboutHunter(notes2.concat(seen2)).length === 0
    row(`${TAG} its Save: Hunter's new sign-in saved, no note`, okSave ? 'PASS' : 'FAIL', { hunterRowText: hText, rowStillOpen: open2, notes: notes2, notesSeen: seen2 }, [`${TAG}-4-after-save.png`])
  } else row(`${TAG} its Save`, 'FAIL', 'no Save to press: the row closed', [`${TAG}-3-after-add.png`])
} catch (e) { say('ERROR', String(e.stack || e).slice(0, 500)); row(`${TAG} road`, 'NOT REACHED', String(e).slice(0, 300)) }
say('errs', J(s.errs)); row(`${TAG} console`, s.errs.length ? 'FAIL' : 'PASS', s.errs)
dump(`rw4-${TAG}.json`); await done(s); await closeAll()
