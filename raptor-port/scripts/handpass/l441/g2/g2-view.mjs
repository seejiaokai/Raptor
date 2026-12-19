// g2-view v1 (chat 441 G2): F2, F10, A4 (and the reading for F11/S3/S11): View holders on 149. Vandal = admin with View
// of 149 ("Viper"), Ace = member with View of 149. Desktop and phone.
//   SC_ORIGIN SC_DIST SC_OUT SC_RUN=view [PHONE=1] node scripts/handpass/l441/g2/g2-view.mjs
import { mk, done, closeAll, signIn, signOut, go, pick, hit, vis, sleep, say, J, shot, W, row, pf, curPage, badge, barSq, openPicker, offered, openBurger, closeBurger, press, noteNow, bellLines } from './g2-lib.mjs'
import { pagesOf, fp, fpDiff, toast, reload } from './g2-common.mjs'
say('g2-view v1')
const PHONE = process.env.PHONE === '1'
const T = PHONE ? 'p' : 'd'
const P0 = 'g2-view-' + T
for (const who of ['vandal', 'ace']) {
  const s = await mk({ state: W('g2'), phone: PHONE })
  const id = `${who === 'vandal' ? 'VA Vandal' : 'VM Ace'} ${T}`
  try {
    await signIn(s, who)
    const home = { page: await curPage(s), badge: await badge(s), pages: await pagesOf(s), bar: await barSq(s) }
    say(id, 'home', J(home)); await shot(s, `${P0}-${who}-142-home`)
    const picker = await openPicker(s); say(id, 'picker', picker, J(await offered(s))); await shot(s, `${P0}-${who}-picker`)
    await s.page.keyboard.press('Escape').catch(() => {}); if (PHONE) await closeBurger(s)
    const before = await fp(s)
    const ok = await pick(s, 149, { name: `${P0}-${who}-pick149` }); await sleep(800)
    const on149 = { picked: ok, page: await curPage(s), badge: await badge(s), pages: await pagesOf(s), bar: await barSq(s) }
    say(id, 'on 149', J(on149)); await shot(s, `${P0}-${who}-149-view`)
    // what is on screen: week, pucks
    const dom = await s.page.evaluate(() => ({ days: document.querySelectorAll('#vWeek .day').length, pucks: document.querySelectorAll('#vWeek .puck').length, editables: document.querySelectorAll('#vWeek [contenteditable=true], #vWeek input, #vWeek textarea').length, text: document.querySelector('#page-viewsched')?.innerText.replace(/\s+/g, ' ').slice(0, 300) }))
    say(id, 'dom', J(dom))
    await s.page.evaluate(() => window.__g2days = [...document.querySelectorAll('#vWeek .puck')].length)
    // try every gesture on the first pucks
    const pk = s.page.locator('#vWeek .puck').filter({ visible: true })
    const n = await pk.count(); say(id, 'visible pucks', n)
    for (let i = 0; i < Math.min(n, 3); i++) {
      const b = await pk.nth(i).boundingBox(); if (!b) continue
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2
      if (PHONE) { await s.page.touchscreen.tap(cx, cy); await sleep(300); await shot(s, `${P0}-${who}-tap${i}`) }
      else {
        await s.page.mouse.click(cx, cy); await sleep(300)
        await s.page.mouse.dblclick(cx, cy); await sleep(300)
        await s.page.mouse.move(cx, cy); await s.page.mouse.down(); await s.page.mouse.move(cx + 80, cy + 60, { steps: 8 }); await s.page.mouse.move(cx + 200, cy + 120, { steps: 8 }); await s.page.mouse.up(); await sleep(400)
        await s.page.mouse.move(cx, cy); await s.page.mouse.down(); await sleep(900); await s.page.mouse.up(); await sleep(300)
        await shot(s, `${P0}-${who}-gesture${i}`)
      }
    }
    await s.page.keyboard.press('Escape')
    say(id, 'toast after gestures', J(await toast(s)), 'undoBtn', J(await s.page.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { disabled: b.disabled, cls: b.className } : null })))
    // changes window (change history) — read what is offered
    const ch = await s.page.evaluate(() => [...document.querySelectorAll('button, a')].filter(e => e.getBoundingClientRect().width > 1 && /change|history|pending|version/i.test((e.textContent || '') + (e.id || '') + (e.getAttribute('aria-label') || ''))).map(e => (e.id || '') + '|' + e.textContent.trim().slice(0, 30)))
    say(id, 'history-ish controls', J(ch))
    // Back after being on 142's Edit Schedule (admin only)
    const after = await fp(s); say(id, 'saved keys changed by looking+gestures:', J(fpDiff(before, after)))
    // pick 142 again
    await pick(s, 142, { name: `${P0}-${who}-pick142` }); await sleep(800)
    const back = { page: await curPage(s), badge: await badge(s), pages: await pagesOf(s), bar: await barSq(s) }
    say(id, 'back on 142', J(back)); await shot(s, `${P0}-${who}-142-back`)
    const fin = await fp(s); say(id, 'saved keys changed at the end:', J(fpDiff(before, fin)))
    say(id, 'errs', J(s.errs))
  } catch (e) { say('ERROR', id, e.message.split('\n')[0]); await shot(s, `${P0}-${who}-error`).catch(() => {}) }
  await done(s)
}
await closeAll()
