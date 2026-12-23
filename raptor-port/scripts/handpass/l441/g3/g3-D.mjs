// g3-D v1 - F17 / A40 (member on the Tracker) and F18 (bug reports on Help) (PHONE=1 for the phone)
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, curPage, J, vis, hit, row, pf, press, noteNow, waitNote, users, openBurger, closeBurger } from './g3-lib.mjs'
import { P, PHONE, ctl, bodyText, bell } from './g3-h.mjs'
say('g3-D v1 ' + P)
const s = await mk({ phone: PHONE })
// ---- Ranger on the Tracker
await signIn(s, 'us'); await go(s, 'tracker'); await sleep(1500)
await shot(s, `${P}-F17-tracker`)
say('flex btn', await s.page.evaluate(() => { const b = document.querySelector('#flexBtn'); return b ? { vis: b.getBoundingClientRect().width > 1, text: b.textContent, title: b.title, dis: b.disabled } : null }))
if (await vis(s, '#flexBtn').count()) { await press(s, '#flexBtn', `${P}-F17-flex`, 900); say('after flex press', (await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog],.modal,.flexpanel,#flexPanel')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.innerText.replace(/\s+/g, ' ').slice(0, 300)).join(' || '))) || '(nothing opened)', 'note', await noteNow(s)); await s.page.keyboard.press('Escape'); await sleep(400); const fx = vis(s, '#trkFlexWin button').filter({ hasText: '✕' }).first(); if (await vis(s, '#trkFlexWin').count() && await fx.count()) { await hit(s, fx, 600) } }
await press(s, '#fileMenuBtn', `${P}-F17-file`, 800)
const fileItems = await s.page.evaluate(() => [...document.querySelectorAll('button,a,[role=menuitem],label,div')].filter(e => e.children.length < 3 && e.getBoundingClientRect().width > 1 && /import|export|print|download|save as|load/i.test(e.textContent) && e.textContent.length < 60).map(e => e.tagName + '#' + e.id + '|' + e.textContent.trim().replace(/\s+/g, ' ')))
say('FILE MENU', J(fileItems))
// Export, then Import the same file (a fresh practice export)
const OUTD = process.env.SC_OUT
let dl = null
try {
  await s.page.click('#exportBtn'); await sleep(700); await shot(s, `${P}-F17-export-dialog`)
  const [d] = await Promise.all([s.page.waitForEvent('download', { timeout: 8000 }), s.page.click('#copyOk')])
  dl = OUTD + '/practice-export.json'; await d.saveAs(dl); say('EXPORT saved', d.suggestedFilename())
} catch (e) { say('export: no direct download (', e.message.split('\n')[0], ') dialog:', (await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog],.modal')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 300)).join(' || '))), 'note', await noteNow(s)) }
await shot(s, `${P}-F17-after-export`)
if (!dl) {
  // an export dialog: press the first plain button in it
  const dlg = await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog] button,.modal button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 30)))
  say('export dialog buttons', J(dlg))
}
await s.page.keyboard.press('Escape'); await sleep(300)
if (dl) {
  await press(s, '#fileMenuBtn', `${P}-F17-file2`, 600)
  const [fc] = await Promise.all([s.page.waitForEvent('filechooser', { timeout: 8000 }), s.page.click('#importFileBtn')])
  await fc.setFiles(dl); await sleep(1200)
  say('IMPORT: dialog/notes', (await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog],.modal,#toastEl')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 400)).join(' || '))))
  await shot(s, `${P}-F17-import-dialog`)
  say('import dialog buttons', J(await s.page.evaluate(() => [...document.querySelectorAll('[role=dialog] button,.modal button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.textContent.trim().slice(0, 30)))))
}
await s.page.keyboard.press('Escape'); await sleep(300)
// the settings under the gear / details: read-only or editable
say('details btn', await s.page.evaluate(() => { const b = document.querySelector('#detailsBtn'); return b ? { vis: b.getBoundingClientRect().width > 1, title: b.title } : null }))
const flexInputs = await s.page.evaluate(() => [...document.querySelectorAll('#epwIn, #lastSyll, #lastCurr, #courseStart, #targetIn, #targetIn2, #setLullBtn, #copyLullBtn')].map(e => e.id + ':' + (e.getBoundingClientRect().width > 1 ? 'shown' : 'hidden') + (e.disabled ? '(off)' : '')))
say('flex-like controls', J(flexInputs))
await signOut(s)
await done(s); await closeAll()
