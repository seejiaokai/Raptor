/* The Holidays form's answers held in its foot: the drawing. From raptor-port:
   WALK_PORT=auto node --import ./scripts/pc-browser.mjs D:/raptor-work/639/draw/foot.mjs phone|desk
   Each size is opened twice at once: "now" (nothing injected) and "new" (the CSS below, and the window's height held as it opened). */
import { pathToFileURL } from 'node:url'
import { writeFileSync } from 'node:fs'
const R = pathToFileURL(process.cwd().replaceAll('\\', '/') + '/').href
const { chromium, webkit } = await import(R + 'node_modules/@playwright/test/index.mjs')
const { launchWalk, walkAddress, finishWalk, walkPreview } = await import(R + 'scripts/handpass/walk-late.mjs')
const H = await import(R + 'scripts/handpass/lib.mjs')
const part = process.argv[4] || 'both', what = process.argv[2], OUT = 'D:/raptor-work/639/draw/raw/'
const phone = what !== 'd864', SIZES = [{ p700: ['p700', 402, 700], p874: ['p874', 402, 874], d864: ['d864', 1536, 864] }[what]]
/* THE PROPOSAL: the row sticks to the top of the buttons; only what is said has a ground, so an empty row hides no date and takes no press */
const CSS = `
.holwin .hol-room{position:sticky;bottom:var(--holfoot);z-index:1;display:flex;flex-direction:column;justify-content:flex-end;min-height:52px;pointer-events:none}
.holwin .hol-room>p,.holwin .hol-room>p.kept{margin:0;min-height:0;padding:9px 0 0;background:var(--panel);pointer-events:auto}
.holwin .hol-room>p:empty{padding:0}
.holwin .hol-room>p:first-child:not(:empty){border-top:1px solid var(--edge)}
.holwin .hol-room>.hol-wait{margin:0;border-radius:10px;pointer-events:auto;box-shadow:0 0 0 8px var(--panel);background:linear-gradient(rgba(229,168,59,.08),rgba(229,168,59,.08)),var(--panel)}
.holwin .hol-room>p:has(+.hol-wait){padding-bottom:8px}
.holwin .hol-acts{margin-top:0}
.holwin .hol-room.said + .hol-acts{border-top-color:transparent}
`
let code = 0
const browser = await launchWalk(walkPreview(), phone ? webkit : chromium, { headless: true }), BASE = walkAddress(browser)
const all = {}
async function world(size, w, h, mode) {
  const ctx = await browser.newContext(phone
    ? { timezoneId: 'Etc/GMT-8', viewport: { width: w, height: h }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }
    : { timezoneId: 'Etc/GMT-8', viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  const p = await ctx.newPage(); p.setDefaultTimeout(8000)
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()))
  const T = id => p.locator(`[data-testid="${id}"]:visible`).first()
  const press = async (id, ms = 300) => { await T(id).click(); await p.waitForTimeout(ms) }
  const key = `${size}-${mode}`, rec = all[key] = {}
  /* the drawing, put on afresh before each picture: the one thing it needs from script is whether anything is said */
  const draw = () => mode === 'new' ? p.evaluate(css => {
    const win = document.querySelector('[data-testid="win-holiday"]'); if (!win) throw new Error('no form')
    if (!document.getElementById('draw638')) { const s = document.createElement('style'); s.id = 'draw638'; s.textContent = css; document.head.append(s) }
    const acts = win.querySelector('.hol-acts'), room = win.querySelector('.hol-room')
    const st = document.getElementById('draw638')
    if (!win.dataset.held) { win.dataset.held = '1'; st.textContent = css + `.holwin{--holfoot:${acts.offsetHeight}px}`; st.textContent += `.floatwin.holwin{height:${win.offsetHeight}px!important}` }
    room.classList.toggle('said', [...room.children].some(c => c.textContent.trim()))
  }, CSS) : null
  const shot = async (n, dateId) => {
    await draw(); await p.waitForTimeout(200)
    rec[n] = await p.evaluate(d => {
      const box = s => { const e = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width); if (!e) return null; const b = e.getBoundingClientRect(); return [b.top, b.bottom].map(v => Math.round(v * 10) / 10) }
      const win = document.querySelector('[data-testid="win-holiday"]'), body = win.querySelector('.win-body')
      const say = [...win.querySelectorAll('.hol-room p,.hol-room button')].filter(e => e.textContent.trim()).map(e => {
        const b = e.getBoundingClientRect(), hit = y => { const t = document.elementFromPoint(b.left + 20, y); return !!t && (t === e || e.contains(t)) }
        return { t: e.textContent, at: [Math.round(b.top), Math.round(b.bottom)], seen: hit(b.top + 12) && hit(b.bottom - 4) }
      })
      return { win: box('[data-testid="win-holiday"]'), date: d && box(`[data-testid="${d}"]`), save: box('[data-testid="hol-save"]'), room: box('.hol-room'), scroll: [body.scrollTop, body.scrollHeight, body.clientHeight], say }
    }, dateId)
    await p.screenshot({ path: `${OUT}${key}-${n}.png` })
  }
  const goto = async id => { for (let i = 0; i < 40 && !(await p.locator(`[data-testid="${id}"]`).count()); i++) await press('holcal-next', 40) }
  try {
    await p.clock.install({ time: new Date('2026-07-15T10:00:00+08:00') })
    await p.goto(BASE + '/'); await H.login(p, 'a')
    if (part !== 'kept') {
    await p.evaluate(() => window.go('editsched')); await p.waitForTimeout(500); await H.board(p, 2); const pub = await H.publish(p, 2); if (mode === 'now') console.log('Wed 15 published', JSON.stringify(pub).slice(0, 120))
    const done = p.locator('#schedBoard:visible').getByRole('button', { name: /Done/ }).first(); if (await done.count()) { await done.click(); await p.waitForTimeout(400) }
    }
    await p.evaluate(() => window.go('leavewar')); await p.locator('[data-testid="month-JUL"]:visible').first().waitFor(); await p.waitForTimeout(600)
    await press('settings-open'); await press('settings-days', 500)
    if (await p.locator('[data-testid="days-tab-holidays"]:visible').count()) await press('days-tab-holidays')
    await press('hol-add', 500)
    await shot('1-nothing', 'holcal-day-2026-07-22')
    if (part !== 'kept') {
    await press('holcal-day-2026-07-15'); await shot('2-green', 'holcal-day-2026-07-22')
    await press('holcal-day-2026-07-16'); await shot('2b-green-two', 'holcal-day-2026-07-22')
    await press('hol-kind-off'); await shot('2c-off-day', 'holcal-day-2026-07-22')
    await press('hol-cancel', 400); await press('hol-add', 500); if (mode === 'new') await draw()
    }
    if (part !== 'green') {
    await press('hol-save'); await shot('3-refused', 'holcal-day-2026-07-22')
    await goto('holcal-day-2028-01-04'); await press('holcal-day-2028-01-04'); await shot('4-before-save', 'holcal-day-2028-01-12')
    const b = await T('hol-save').boundingBox(), at = [b.x + b.width / 2, b.y + 12], tap = () => phone ? p.touchscreen.tap(...at) : p.mouse.click(...at)
    await tap(); if (mode === 'new') await draw(); await p.waitForTimeout(400); await shot('4-kept', 'holcal-day-2028-01-12')
    await tap(); await p.waitForTimeout(500)
    console.log(key, 'after a second tap at the same place, the form is', await T('win-holiday').count() ? 'still open, holding it' : 'GONE: the tap made a leave period and saved')
    }
  } catch (e) { code = 1; console.log(key, 'STOPPED', String(e).split('\n').slice(0, 4).join(' | ')); await p.screenshot({ path: `${OUT}${key}-stopped.png` }) }
  console.log(key, 'errors', JSON.stringify(errs).slice(0, 300)); await ctx.close()
}
await Promise.all(SIZES.flatMap(([s, w, h]) => [...(process.argv[3] ? [process.argv[3]] : ['now', 'new']).map(m => world(s, w, h, m))]))
writeFileSync(`${OUT}${what}${process.argv[3] ? '-' + process.argv[3] : ''}-${part}.json`, JSON.stringify(all, null, 1))
for (const [k, r] of Object.entries(all)) for (const [n, v] of Object.entries(r)) console.log(k.padEnd(9), n.padEnd(14), 'win', v.win.join('-'), '| date', v.date?.join('-'), '| save', v.save.join('-'), '| scroll', v.scroll.join('/'), '|', v.say.map(s => `${s.seen ? 'SEEN' : 'HIDDEN'} ${s.at.join('-')} "${s.t.slice(0, 44)}"`).join(' ; '))
await finishWalk(code)
