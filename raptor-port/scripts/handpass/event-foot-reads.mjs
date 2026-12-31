/* The event window's foot: what the blind reads claim, pressed ([EVENT-WINDOW-SAVE-FOOT], chat 678, 31 Dec 26), on this build and on the live one before it.
   Run: PORT=4604 TAG=new OUT=D:/raptor-work/678/reads node --import ./scripts/pc-browser.mjs scripts/handpass/event-foot-reads.mjs [done presets slip title] */
import { mkdirSync } from 'node:fs'
import { chromium, webkit, devices } from '@playwright/test'

const OUT = process.env.OUT || 'D:/raptor-work/678/reads', BASE = `http://localhost:${process.env.PORT || 4604}`, TAG = process.env.TAG || 'new'
mkdirSync(OUT, { recursive: true })
const cr = await chromium.launch(), wk = await webkit.launch()
const WIN = 'event-sheet', PH = 'event-quick-0'
async function open(name, width, height, touch, engine = cr) {
  const ctx = await engine.newContext({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: touch, ...(touch ? { userAgent: devices['iPhone 13'].userAgent, isMobile: true } : {}) })
  const p = await ctx.newPage(); p.setDefaultTimeout(8000)
  p.on('pageerror', e => console.log(TAG, name, 'PAGE ERROR', String(e).slice(0, 160)))
  await p.goto(`${BASE}/?fresh=1`); await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { timeout: 30000 })
  const T = id => p.locator(`[data-testid="${id}"]`)
  await p.evaluate(() => window.setPage?.('leavewar')); await p.waitForTimeout(300)
  if (!(await T('month-strip').count())) await p.evaluate(() => document.querySelector('[data-p="leavewar"],[data-page="leavewar"]')?.click())
  await T('month-strip').waitFor({ timeout: 20000 })
  await T('month-strip').locator('button').nth(6).click(); await p.waitForTimeout(900)
  const press = async id => { await (touch ? T(id).tap() : T(id).click()); await p.waitForTimeout(700) }
  const rect = id => p.evaluate(i => { const r = document.querySelector(`[data-testid="${i}"]`)?.getBoundingClientRect(); return r ? [r.left, r.top, r.right, r.bottom].map(Math.round) : null }, id)
  return { p, T, press, rect, ctx, pic: tag => p.screenshot({ path: `${OUT}/${TAG}-${name}-${tag}.png` }), say: (tag, o) => console.log(TAG, name, tag, JSON.stringify(o)) }
}
const meet = (a, b) => { if (!a || !b) return null; const x = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]; return x[2] - x[0] > 3 && x[3] - x[1] > 3 ? x : null }
const all = async (list, f) => { for (let i = 0; i < list.length; i += 4) await Promise.all(list.slice(i, i + 4).map(a => f(...a).catch(e => console.log(TAG, a[0], 'STOPPED', String(e).replace(/\s+/g, ' ').slice(0, 300))))) }

const JOBS = {
  /* Astra 1: "Done" of Edit presets pressed twice falls on Save or Delete of the event's own view; and "Edit presets" twice on what comes in its place */
  done: () => all([['p320-568', 320, 568], ['p320-700', 320, 700], ['p360-640', 360, 640], ['p375-667', 375, 667], ['p390-664', 390, 664], ['p402-700', 402, 700], ['p402-874', 402, 874], ['s874-340', 874, 340]], async (n, x, y) => {
    const w = await open(n, x, y, true)
    await w.press('event-0-2026-07-14'); await w.press('event-other'); await w.T('event-text').fill('Exercise'); await w.press('event-scope-range')
    await w.press('event-day-2026-07-14'); await w.press('event-day-2026-07-16'); await w.press('event-apply')
    const bar = async () => { await w.p.locator('[data-testid^="event-band-0-2026-07-14"]').first().tap(); await w.p.waitForTimeout(900); if (await w.T('event-box-edit').count()) await w.press('event-box-edit') }
    await bar()
    if (!(await w.T(WIN).count())) { const e = w.p.getByRole('button', { name: /^Edit$/ }); if (await e.count()) { await e.first().tap(); await w.p.waitForTimeout(700) } }
    if (!(await w.T('event-delete').count())) { await w.pic('noopen'); return w.say('did not open', await w.p.evaluate(() => [...document.querySelectorAll('[data-testid]')].map(e => e.dataset.testid).filter(t => /band|bar|event-0-2026-07-1/.test(t)).slice(0, 12))) }
    for (const long of [true, false]) {
      await w.press(long ? 'event-scope-range' : 'event-scope-day')
      const was = { save: await w.rect('event-apply'), del: await w.rect('event-delete'), move: await w.rect('event-move') }
      const ep = await w.rect('event-edit-types')
      await w.press('event-edit-types')
      const under = await w.p.evaluate(r => [[r[0] + 3, r[1] + 3], [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], [r[2] - 3, r[3] - 3]].map(([x, y]) => { const e = document.elementFromPoint(x, y); return e?.closest('button,input')?.dataset?.testid || e?.className || null }), ep)
      await w.T('types-done').scrollIntoViewIfNeeded(); await w.p.waitForTimeout(200)
      const d = await w.rect('types-done'); if (long) await w.pic('done')
      await w.press('types-done')
      const back = { save: await w.rect('event-apply'), del: await w.rect('event-delete'), move: await w.rect('event-move') }
      const at = await w.p.evaluate(r => { const s = {}; for (let x = r[0] + 2; x < r[2]; x += 4) for (let y = r[1] + 2; y < r[3]; y += 4) { const t = document.elementFromPoint(x, y)?.closest('button,input')?.dataset?.testid; if (t) s[t] = (s[t] || 0) + 1 } return s }, d)
      w.say(long ? 'calendar up' : 'calendar down', { done: d, back, onDone: at, meetsDelete: meet(d, back.del), meetsSave: meet(d, back.save), editPresetsTwiceMeets: under, moved: JSON.stringify(was) !== JSON.stringify(back) })
      if (at['event-delete'] || at['event-apply']) {
        const m = meet(d, at['event-delete'] ? back.del : back.save), px = (m[0] + m[2]) / 2, py = (m[1] + m[3]) / 2
        await w.press('event-edit-types'); await w.T('types-done').scrollIntoViewIfNeeded(); await w.p.waitForTimeout(650)
        await w.p.touchscreen.tap(px, py); await w.p.waitForTimeout(120); await w.p.touchscreen.tap(px, py); await w.p.waitForTimeout(900)
        await w.pic('twice'); w.say('DONE TWICE', { windowStillOpen: await w.T(WIN).count(), undo: await w.p.evaluate(() => [...document.querySelectorAll('button')].map(b => b.title || '').filter(t => /^Undo/.test(t)).slice(0, 2)) }); break
      }
    }
    await w.ctx.close()
  }),
  /* round 2: the picked preset as the list of presets changes under the window; what is lit, what is said, what the grid holds after Save */
  presets: () => all([['presets-p', 402, 700, true], ['presets-d', 1440, 860, false]], async (n, x, y, t) => {
    const w = await open(n, x, y, t), D = d => `event-0-2026-07-${d}`
    const now = () => w.p.evaluate(() => ({ lit: [...document.querySelectorAll('[data-testid="event-quickpicks"] .on, [data-testid="event-kindrow"] .on')].map(e => e.textContent), says: document.querySelector('[data-testid="event-readout"]')?.textContent, refused: document.querySelector('[data-testid="event-problem"]')?.textContent }))
    const cell = d => w.p.evaluate(i => { const e = document.querySelector(`[data-testid="${i}"]`); return e ? [e.textContent, e.className] : null }, D(d))
    const done = () => w.press('types-done'), edit = () => w.press('event-edit-types')
    await w.press(D(21)); await w.press('event-quick-1'); await edit(); await w.press('evtype-del-0'); await done(); w.say('Off day picked, PH removed', await now()); await w.press('event-apply'); w.say('saved', await cell(21))
    await w.press(D(22)); await edit(); await w.T('evtype-add-name').fill('National Day'); await w.press('evtype-add-btn'); await done(); await w.press('event-quick-3'); w.say('National Day picked', await now())
    await edit(); await w.press('types-reset'); await done(); await w.press('event-apply'); w.say('Reset, then Save', await now()); await w.pic('reset')
    await w.press(PH); await w.T('event-text').fill('Polling Day'); await edit(); await w.press('evtype-del-0'); await done(); w.say('Polling Day under PH, PH removed', await now()); await w.pic('kind'); await w.press('event-apply'); w.say('saved', await cell(22))
    await w.ctx.close()
  }),
  /* round 2: "Edit presets" pressed near its right edge, the second tap slipped on to "‹" */
  slip: () => all([['slip', 320, 270, true]], async (n, x, y) => {
    const w = await open(n, x, y, true); await w.press('event-0-2026-07-15'); await w.press('event-scope-range')
    const a = await w.rect('event-edit-types'); await w.press('event-edit-types'); const b = await w.rect('types-back'); await w.press('types-back')
    const from = [a[2] - 3, (a[1] + a[3]) / 2], to = [Math.max(b[0] + 2, Math.min(from[0], b[2] - 2)), Math.max(b[1] + 2, Math.min(from[1], b[3] - 2))]
    await w.p.touchscreen.tap(...from); await w.p.waitForTimeout(120); await w.p.touchscreen.tap(...to); await w.p.waitForTimeout(500)
    w.say('apart, presets still up', [Math.round(Math.hypot(to[0] - from[0], to[1] - from[1])), await w.T('event-types-sheet').count()]); await w.press('types-back'); w.say('then ‹ for itself: the event back', await w.T(WIN).count()); await w.ctx.close()
  }),
  /* Astra, title: is "28 Nov 26 – 28 Nov 26" the widest pair of dates the title can print? */
  title: () => all([['title-c', 402, 700, true, cr], ['title-w', 402, 700, true, wk]], async (n, x, y, t, engine) => {
    const w = await open(n, x, y, t, engine); await w.press('event-0-2026-07-15'); await w.press('event-scope-range')
    w.say('widest', await w.p.evaluate(() => {
      const dt = document.querySelector('.bidsheet-hd .evdt'), own = getComputedStyle(dt), s = document.createElement('span'); s.style.cssText = `position:fixed;left:0;top:0;white-space:nowrap;font:${own.font};letter-spacing:${own.letterSpacing}`; document.body.append(s)
      const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], out = { font: own.font }
      for (const f of ['', 'Arial', 'Verdana', 'DejaVu Sans', 'Segoe UI', 'Helvetica Neue']) { if (f) s.style.fontFamily = f; const W = {}; for (const m of M) { s.textContent = `28 ${m} 26 – 28 ${m} 26`; W[m] = +s.getBoundingClientRect().width.toFixed(1) } out[f || 'own'] = W }
      return out
    })); await w.ctx.close()
  }),
}
for (const j of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(JOBS)) await JOBS[j]()
await cr.close(); await wk.close()
