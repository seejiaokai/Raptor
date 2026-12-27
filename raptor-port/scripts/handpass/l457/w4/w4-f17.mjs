// w4-f17 v1 - F17 on the PHONE: Ranger (member) on the Tracker: what is offered, the gear, File menu, Export (download listened for from before the press, 30 s)
import { readFileSync } from 'node:fs'
import { mk, done, closeAll, say, shot, signIn, signOut, go, sleep, J, vis, hit, press, noteNow, openBurger, closeBurger, curPage } from './w4-lib.mjs'
say('w4-f17 v1')
const world = JSON.parse(readFileSync('D:/raptor-work/457/walks/w4/world.json', 'utf8'))
const s = await mk({ phone: true, state: world })
const OUTD = process.env.SC_OUT
const events = []
s.ctx.on('download', d => { events.push('download:' + d.suggestedFilename()); say('  EVENT download', d.suggestedFilename()); d.saveAs(OUTD + '/' + d.suggestedFilename()).then(() => say('  saved', d.suggestedFilename())).catch(e => say('  save fail', e.message)) })
s.ctx.on('page', p => { events.push('newpage:' + p.url()); say('  EVENT new page', p.url()) })
s.page.on('popup', p => say('  EVENT popup', p.url()))
const dlgs = () => s.page.evaluate(() => [...document.querySelectorAll('[role=dialog],.modal,[class*=modal],[class*=sheet],[class*=popover]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.className) + ' :: ' + e.innerText.replace(/\s+/g, ' ').slice(0, 500)))
const btns = () => s.page.evaluate(() => [...document.querySelectorAll('button,a[href],[role=menuitem],label')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1).map(e => (e.id || '') + '|' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)).slice(0, 80))
await signIn(s, 'us')
await openBurger(s); say('DRAWER pages', J(await s.page.evaluate(() => [...document.querySelectorAll('#drawerNav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page + ':' + a.textContent.trim().replace(/\s+/g, ' ')))))
await shot(s, 'f17-0-drawer'); await closeBurger(s)
await go(s, 'tracker'); await sleep(2000)
say('curpage', await curPage(s)); await shot(s, 'f17-1-tracker')
say('TRACKER BUTTONS', J(await btns()))
say('TRACKER TEXT', (await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 900))))
// the gear
const gear = await s.page.evaluate(() => { const b = document.querySelector('#flexBtn'); return b ? { vis: b.getBoundingClientRect().width > 1, text: b.textContent.trim(), title: b.title, dis: b.disabled } : null }); say('FLEX BTN', J(gear))
if (await vis(s, '#flexBtn').count()) { await press(s, '#flexBtn', 'f17-2-gear', 900); say('AFTER GEAR dialogs', J(await dlgs())); say('buttons', J(await btns())); say('flex controls', J(await s.page.evaluate(() => [...document.querySelectorAll('input,select,textarea')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.id || e.name || e.type) + (e.disabled || e.readOnly ? '(ro)' : '') + '=' + e.value).slice(0, 30))))
  // try closing by each way: Escape, then reopen and tap scrim corner
  await s.page.keyboard.press('Escape'); await sleep(600); await shot(s, 'f17-3-gear-esc'); say('after esc dialogs', J(await dlgs()))
  await press(s, '#flexBtn', 'f17-4-gear-again', 900)
  const cb = vis(s, 'button').filter({ hasText: /^(Close|Done|OK|✕|×)$/ }).first(); say('close btn', await cb.count())
  if (await cb.count()) await press(s, cb, 'f17-5-gear-close', 700); else { await s.page.touchscreen.tap(6, 6); await sleep(600); await shot(s, 'f17-5-gear-scrim') }
  say('after close dialogs', J(await dlgs()))
}
// File menu
await press(s, '#fileMenuBtn', 'f17-6-file', 900)
say('FILE MENU buttons', J(await btns()))
say('FILE items', J(await s.page.evaluate(() => [...document.querySelectorAll('#exportBtn,#importFileBtn,[id*=import],[id*=export],[id*=Import],[id*=Export]')].map(e => e.id + ':' + (e.getBoundingClientRect().width > 1) + ':' + e.textContent.trim().slice(0, 30)))))
// Export: listen from before the press
const t0 = Date.now()
if (await vis(s, '#exportBtn').count()) {
  await press(s, '#exportBtn', 'f17-7-export-press', 1000)
  say('EXPORT dialogs', J(await dlgs())); say('buttons', J(await btns()))
  const ok = s.page.locator('#copyOk:visible')
  say('copyOk visible', await ok.count())
  if (await ok.count()) { await press(s, '#copyOk', 'f17-8-copyok', 500) }
  // wait up to 30s for a download
  for (let i = 0; i < 30 && !events.some(e => e.startsWith('download')); i++) await sleep(1000)
  say('events after wait', J(events), 'waited', Math.round((Date.now() - t0) / 1000), 's')
  say('toast', await noteNow(s)); await shot(s, 'f17-9-after-export')
  say('AFTER EXPORT dialogs', J(await dlgs())); say('buttons', J(await btns()))
  say('page save route: anchors/blob', J(await s.page.evaluate(() => [...document.querySelectorAll('a[download],a[href^="blob:"],textarea')].map(e => e.tagName + ':' + (e.download || e.href || '') + ':' + (e.value || '').slice(0, 80)))))
}
await s.page.keyboard.press('Escape'); await sleep(500)
// Import offered
await press(s, '#fileMenuBtn', 'f17-10-file2', 700)
const imp = await vis(s, '#importFileBtn').count(); say('Import offered', imp)
if (imp) {
  // import a chart file only if one was exported; else just read the chooser opens
  const fcP = s.page.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null)
  await s.page.locator('#importFileBtn:visible').first().tap(); const fc = await fcP; say('filechooser opened', !!fc)
  await sleep(600); await shot(s, 'f17-11-import-pressed'); say('dialogs', J(await dlgs()))
}
await s.page.keyboard.press('Escape'); await sleep(500)
await shot(s, 'f17-12-end')
say('errs', J(s.errs))
await signOut(s).catch(e => say('signout', e.message.split('\n')[0])); await done(s); await closeAll()
