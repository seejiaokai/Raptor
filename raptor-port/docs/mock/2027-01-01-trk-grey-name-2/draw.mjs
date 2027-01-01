// Questions 5 and 6 (chat 713, 1 Jan 27), after his D4960: a gone student's name where every name is grey already (Copy to…, the marking
// window's title), and where it stands at the top of a small ball (looked at, 1 Jan 27: raised it reads better at every size, level it sits on the
// ring and from 8 students on its neighbours: left as built, no question put). The running app, the change drawn on it. Run as the 31 Dec drawings' lib.mjs says:
//   WALK_PORT=auto WALK_BROWSERS=1 TRK_OUT=<folder> node --import ./scripts/pc-browser.mjs docs/mock/2027-01-01-trk-grey-name-2/draw.mjs <copy|ball>
import { world, vis, hit, go, sleep, OUT, finishWalk } from '../2026-12-31-trk-roster-only/lib.mjs'

const card = s => vis(s, '.c-students').first()
const info = async s => { const v = vis(s, '[data-view="info"]'); if (await v.count()) await hit(s, v.first(), 350) }

async function setUp(s, men, GONE) {
  const { page } = s
  await go(s, 'tracker'); await page.waitForSelector('#flowSvg .ball', { timeout: 20000, state: 'attached' }); await sleep(500)
  await hit(s, '#courseMenuBtn', 250); await hit(s, '#addCourse', 400); await page.fill('#dlgInput', '27ABSG'); await hit(s, '#dlgOk', 700)
  await info(s)
  for (const m of men) {
    await hit(s, '#addStu', 250); await page.fill('#dlgFilter', m); await sleep(200)
    const rows = vis(s, '#dlgList .dlg-item'), first = await rows.evaluateAll(l => l.map(e => e.innerText.split('\n')[0].trim().toUpperCase())), i = first.indexOf(m.toUpperCase())
    if (i < 0) throw new Error(m + ' is not offered: ' + first); await hit(s, rows.nth(i), 350)
  }
  await go(s, 'admin'); if (!(await vis(s, '#accFind').count())) await hit(s, '.adm-cat:has-text("Users")', 500)
  for (const g of GONE) {
    await page.fill('#accFind', g); await sleep(350); await hit(s, vis(s, '#accList .acc-row .acc-tap').filter({ hasText: g }).first(), 400)
    await hit(s, '#accEdArchive', 800); if (await vis(s, '#accEdArchive').count()) await hit(s, '#accEdArchive', 700)
  }
  await go(s, 'tracker'); await sleep(500); await info(s)
  await page.evaluate(() => { document.querySelectorAll('.toast,.toasts,#toast,#toastEl').forEach(e => { e.style.display = 'none' }) })
  if (await card(s).locator('.chip.gone').count() !== GONE.length) throw new Error('not faded')
}


const MARK = "outline:1.6px dashed #c084fc;outline-offset:0px;border-radius:3px"
const what = process.argv[2] || 'copy', s = await world('p'), { page } = s
try {
  if (what === 'copy') {
    await setUp(s, ['Ace', 'Recon', 'Talisman', 'Cobra'], ['Recon'])
    /* the new man who was given the callsign Recon: Talisman renamed in the app's own list */
    await page.evaluate(() => { const w = window, k = Object.keys(w.PEOPLE).find(k => w.PEOPLE[k].cs === 'Talisman'); w.PEOPLE[k].cs = 'Recon'; w.disarmSlot() }); await sleep(300)
    const pick = async n => { const id = await page.locator('#activeSel option').evaluateAll((l, n) => l[n].value, n); await page.locator('#activeSel').selectOption(id); await sleep(400) }
    await pick(0); await page.locator('#setLullBtn').scrollIntoViewIfNeeded(); await hit(s, '#setLullBtn', 400)
    const days = await page.evaluate(() => [...document.querySelectorAll('#lullCal .day:not(.out)')].slice(14, 16).map(x => x.dataset.iso)); for (const d of days) await hit(s, `#lullCal .day[data-iso="${d}"]`, 300)
    const copy = vis(s, 'button:has-text("Copy to…")').first(); await copy.scrollIntoViewIfNeeded(); await hit(s, copy, 500)
    const box = page.locator('#lullCopy'), rows = await box.locator('label.lullpick').allTextContents(); console.log('rows', JSON.stringify(rows))
    const shot = n => box.screenshot({ path: `${OUT}/copy-${n}.png` })
    await shot('now')
    const paint = way => page.evaluate(([way, MARK]) => {
      for (const l of document.querySelectorAll('#lullCopy label.lullpick:not(.lullall)')) {
        const gone = l.querySelector('.gonenm'); l.querySelectorAll('.wd').forEach(x => x.remove()); l.style.color = ''; if (gone) gone.style.cssText = ''
        if (way === 'A') { l.style.color = 'var(--ink)'; const t = [...l.childNodes].at(-1); if (!gone) { const x = document.createElement('span'); x.className = 'liv'; x.textContent = t.textContent.trim(); x.style.cssText = MARK + ';outline-offset:3px'; t.replaceWith(' ', x) } }
        else l.querySelectorAll('.liv').forEach(x => { x.style.cssText = '' })
        if (way === 'B' && gone) { const w = document.createElement('span'); w.className = 'wd'; w.textContent = ' · archived'; w.style.color = 'var(--muted)'; gone.after(w) }
        if (gone && way === 'B') { const w = l.querySelector('.wd'); w.textContent = 'archived'; w.style.cssText += ';' + MARK + ';outline-offset:3px'; w.before(' · ') }
      }
    }, [way, MARK])
    await paint('A'); await sleep(100); await shot('A'); await paint('B'); await sleep(100); await shot('B')
    await page.keyboard.press('Escape'); await sleep(300)
    /* the marking window: the archived Recon, then the new one */
    await hit(s, vis(s, '[data-view="flow"]').first(), 500)
    for (const [n, who] of [[1, 'gone'], [2, 'here']]) {
      await pick(n); await hit(s, vis(s, '#flowSvg .ball').first(), 600); const pop = page.locator('#pop'); if (!(await pop.isVisible())) throw new Error('no marking window')
      console.log(who, await page.locator('#popTitle').textContent()); await pop.screenshot({ path: `${OUT}/pop-now-${who}.png` })
      await page.evaluate(([who, MARK]) => { const t = document.querySelector('#popTitle'), g = t.querySelector('.gonenm'), last = g || [...t.childNodes].at(-1), x = document.createElement('span'); x.textContent = last.textContent; x.style.cssText = 'color:var(' + (who === 'gone' ? '--muted' : '--ink') + ');' + (who === 'gone' ? '' : MARK + ';outline-offset:1px'); last.replaceWith(x) }, [who, MARK]); await sleep(100)
      await pop.screenshot({ path: `${OUT}/pop-A-${who}.png` })
      if (who === 'gone') { await page.evaluate(MARK => { const x = document.querySelector('#popTitle span:last-child'); x.style.cssText = 'color:var(--muted)'; const w = document.createElement('span'); w.textContent = 'archived'; w.style.cssText = 'color:var(--muted);' + MARK + ';outline-offset:2px'; x.after(' · ', w) }, MARK); await sleep(100); await pop.screenshot({ path: `${OUT}/pop-B-gone.png` }) }
      await page.keyboard.press('Escape'); await sleep(300)
    }
  } else {
    const MEN = ['Recon', 'Talisman', 'Wildcard', 'Zulu', 'Tally', 'Ace', 'Anvil', 'Blade', 'Bolt', 'Cinch', 'Comet', 'Cobra']
    await setUp(s, MEN, ['Recon']); const zulu = await page.locator('#activeSel option').evaluateAll(l => l.find(o => o.text === 'ZULU').value); await page.locator('#activeSel').selectOption(zulu); await sleep(400); await card(s).scrollIntoViewIfNeeded()
    /* level: 13 lower, where a live man's name stands. Do the letters then meet a neighbour's? */
    const lvl = on => page.evaluate(on => { const svg = [...document.querySelectorAll('.keyball svg')].find(x => x.getBoundingClientRect().width), t = [...svg.querySelectorAll('text')].find(x => x.textContent === 'RECON'); if (!t.dataset.y) t.dataset.y = t.getAttribute('y'); t.setAttribute('y', +t.dataset.y + (on ? 13 : 0)); const B = x => { const b = x.getBBox(); return { l: b.x, r: b.x + b.width, t: b.y + b.height * .22, b: b.y + b.height * .8 } }, m = B(t); return { y: t.getAttribute('y'), meets: [...svg.querySelectorAll('text')].filter(x => x !== t).map(x => [x.textContent, B(x)]).filter(([, o]) => o.l < m.r && o.r > m.l && o.t < m.b && o.b > m.t).map(([n]) => n) } }, on)
    for (let n = 12; n >= 6; n--) {
      const now = await lvl(false), level = await lvl(true); console.log(n, 'students: raised', JSON.stringify(now), 'level', JSON.stringify(level)); await lvl(false)
      if (n === 6 || n === 9 || n === 12) { await card(s).screenshot({ path: `${OUT}/ball-${n}-now.png` }); await lvl(true); await card(s).screenshot({ path: `${OUT}/ball-${n}-level.png` }); await lvl(false) }
      if (n > 6) { await hit(s, card(s).locator('.chip .x').last(), 300); await hit(s, '#dlgOk', 500) }
    }
  }
  console.log('errors', s.errs.length)
} finally { await s.ctx.close(); await s.browser.close() }
await finishWalk?.()
