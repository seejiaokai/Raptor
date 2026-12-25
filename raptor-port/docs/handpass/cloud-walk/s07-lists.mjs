// v3 — brief step 7: a warning pressed in the day's warning list, and a line pressed in the pending list ("To go out"); where the week and the page rest
// WB_BASE names the build, so the same presses can be made on the build of main
import { open, saber, nav, pic, say, SCR, BASE } from './lib.mjs'
import { press } from './land.mjs'
const [on = 'editsched', dev = 'desk', name = 'new', state = 'state4'] = process.argv.slice(2), phone = dev === 'phone', id = on === 'viewsched' ? '#vWeek' : '#eWeek'
const { browser, page } = await open({ state: SCR + '/' + state + '.json', phone, engine: phone ? 'webkit' : 'chrome' }); page.setDefaultTimeout(6000)
const go = l => phone ? l.tap() : l.click()
const settle = () => page.evaluate(async id => { await new Promise(r => setTimeout(r, 900)); const w = document.querySelector(id), a = () => [...document.querySelectorAll('*')].filter(e => e.scrollTop || e.scrollLeft).map(e => (e.id || e.className) + ':' + Math.round(e.scrollLeft) + '/' + Math.round(e.scrollTop)).join(' '); let l = ''; for (let i = 0; i < 40; i++) { const n = a(); if (n === l) break; l = n; await new Promise(r => setTimeout(r, 120)) } return [Math.round(w?.scrollLeft || 0), Math.round(scrollY)] }, id)
const lit = () => page.evaluate(() => [...document.querySelectorAll('.puck')].filter(e => e.closest('.day,#sbBoard') && e.offsetParent && /warn|wf|lit|flag|hl/i.test(e.className) && /on|lit|focus|wfoc/i.test(e.className)).slice(0, 6).map(e => { const r = e.getBoundingClientRect(); return e.innerText.split(String.fromCharCode(10))[0] + (r.top > 60 && r.bottom < innerHeight && r.left >= 0 && r.right <= innerWidth ? ' in sight' : ' out of sight') }))
try {
  say(name, BASE, on, dev); await saber(page); await nav(page, on === 'viewsched' ? on : 'editsched')
  if (on === 'board') { await go(page.locator('#eWeek [data-sbday="0"]').first()); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(400)
    const row = page.locator('#schedBoard .wln'); if (!await row.first().isVisible()) await go(page.locator('#schedBoard .sb-warn, #schedBoard [data-sbwtoggle]').first()); say('board warnings', await row.count())
    for (const n of [0, 5, 12]) if (await row.nth(n).count()) { await row.nth(n).scrollIntoViewIfNeeded(); await go(row.nth(n)); say('warning', n, (await row.nth(n).innerText()).slice(0, 60).replaceAll('\n', ' '), await settle(), await lit()); await page.screenshot({ path: pic(`07-${name}-${on}-${dev}-w${n}`) }) }
  } else for (const di of [0, 1, 3]) {
    const d = page.locator(`${id} .day[data-day="${di}"]:not(.peek)`), bar = d.locator('.dw-bar, .dwarn-h, [data-dwopen], [data-dw]').first()
    await page.evaluate(([id, di]) => { const w = document.querySelector(id), e = w.querySelector(`.day[data-day="${di}"]:not(.peek)`); scrollTo(0, 0); w.scrollTo({ left: w.scrollLeft + e.getBoundingClientRect().left - w.getBoundingClientRect().left - (innerWidth < 620 ? 0 : 20), behavior: 'instant' }) }, [id, di]); await page.waitForTimeout(400)
    if (!await d.locator('.witem').count()) await go(d.locator('button, div, [role=button]').filter({ hasText: /^\s*⚠?\s*\d+ issues?/ }).last()); await page.waitForTimeout(250)
    const w = d.locator('.witem[data-wix]'); say('day', di, 'warnings', await w.count())
    for (const n of [0, 3]) if (await w.nth(n).count()) { await w.nth(n).scrollIntoViewIfNeeded(); const t = (await w.nth(n).innerText()).slice(0, 60).replaceAll('\n', ' '); await go(w.nth(n)); say('  warning', n, t, 'rests', await settle(), await lit()); await page.screenshot({ path: pic(`07-${name}-${on}-${dev}-d${di}w${n}`) }) }
  }
  // the pending list: Friday's own count, then its lines
  if (on !== 'board') {
    await page.evaluate(([id]) => { const w = document.querySelector(id), e = w.querySelector('.day[data-day="4"]:not(.peek)'); scrollTo(0, 0); w.scrollTo({ left: w.scrollLeft + e.getBoundingClientRect().left - w.getBoundingClientRect().left - (innerWidth < 620 ? 0 : 20), behavior: 'instant' }) }, [id]); await page.waitForTimeout(500)
    const head = page.locator(`${id} .day[data-day="4"]:not(.peek) .day-head`); say('Friday reads', (await head.innerText()).split('\n').join(' | '))
    const c = head.locator('[data-pendlist]:visible, .dpend:visible, .dhist:visible').first(); if (await c.count()) await go(c); else await go(page.locator('#histBtn'))
    await go(page.locator('.chgwin .win-tab', { hasText: 'To go out' })); await page.waitForTimeout(200)
    if (await page.locator('.chgwin .cw-outday').count()) { await go(page.locator('.chgwin .cw-outday').first()); await page.waitForTimeout(200) }
    const p = page.locator('.chgwin button.pl-item'); say('to go out', await p.count())
    await page.evaluate(() => document.addEventListener('animationstart', e => { if (e.animationName === 'chgflash') window.__lit = e.target }, true))
    for (let n = 0; n < Math.min(5, await p.count()); n++) {
      const s = page.locator('.chgwin.bar .cw-barbtn'); if (await s.count()) { await go(s); await page.waitForTimeout(200) }
      const t = (await p.nth(n).innerText()).slice(0, 60).replaceAll('\n', ' '); await p.nth(n).scrollIntoViewIfNeeded(); await page.evaluate(() => { window.__lit = null }); await go(p.nth(n)); const at = await settle()
      const r = await page.evaluate(() => { const e = window.__lit; if (!e) return document.getElementById('toastEl')?.innerText || 'nothing lit'; const q = e.getBoundingClientRect(), h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return { box: [q.left, q.top, q.width, q.height].map(Math.round), onTop: !!h && (e.contains(h) || h.contains(e)), text: (e.value || e.innerText).slice(0, 24) } })
      say('  pending', t, 'rests', at, r); await page.screenshot({ path: pic(`07-${name}-${on}-${dev}-p${n}`) }); await page.waitForTimeout(150)
    }
  }
  say('errors', page.errs.slice(0, 3))
} catch (e) { say('STOPPED', String(e).slice(0, 400)); await page.screenshot({ path: SCR + '/stop7.png' }) } finally { await browser.close() }
