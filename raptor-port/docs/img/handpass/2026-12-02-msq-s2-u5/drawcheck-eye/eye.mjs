// U5's drawing check, the by-eye half (D1494, D1495; the U5 brief's decision 9 and C6): the earlier drawings that have no
// replayable script (s2-23, s2-08, s2-09, s2-13, s2-14, s2-37, s2-06, s2-34-lands, j6-*), each beside the frozen build at
// the same screen, by the build's own presses (the spec's reachWith: the worlds made by the kit's presses on this build).
// Both sides at 2x (the drawings' own density: 1536 × 864 and 402 × 874 at 2). Run from raptor-port/:
//   node docs/img/handpass/2026-12-02-msq-s2-u5/drawcheck-eye/eye.mjs --dist D:/wt/u5-dist-8aa2f12be [names]
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { chromium, webkit, serveDist } from '../../../../../scripts/drawcheck/lib.mjs'
import { reachWith, tap, setVal } from '../../../../../scripts/drawcheck/specs/msq-s2-u5.mjs'

const ORIGIN = 'http://localhost:4771'
const DIST = resolve(process.argv[process.argv.indexOf('--dist') + 1])
const OUT = resolve('docs/img/handpass/2026-12-02-msq-s2-u5/drawcheck-eye')
const SCR = resolve('.tmp/u5-dc/eye')
mkdirSync(OUT, { recursive: true }); mkdirSync(SCR, { recursive: true })
const ONLY = process.argv.slice(2).filter(a => !a.startsWith('--') && a !== process.argv[process.argv.indexOf('--dist') + 1])
const sleep = ms => new Promise(r => setTimeout(r, ms))

/* the region the drawing's crop shows, in the build: [top selector, 'first'|'last'], [bottom selector, …], and pad */
const WHOLE = { top: ['#page-admin', 'first'], bottom: ['#page-admin', 'last'] }
const LASTFOLD = ['#admUsers [data-testid="acc-folds"] > .od-arch', 'last']
const STATES = {
  's2-23': { world: 'out3', steps: async () => {}, ...WHOLE },
  's2-08': { world: 'base2', who: 'ad', sq: 142, steps: async () => {}, top: ['#admUsers [data-testid="acc-groups"] .acc-row', 'last', 120], bottom: LASTFOLD },
  's2-09': { world: 'out2', steps: async () => {}, ...WHOLE },
  's2-13': { world: 'out3', steps: async w => { await tap(w, '#accViewToggle', 700) }, top: ['#accIncoming', 'first', 10], bottom: LASTFOLD },
  's2-14': { world: 'out3', steps: async w => { await tap(w, '#accOtherList .acc-row[data-person="prowler"] .acc-tap', 800) }, top: ['#accIncoming', 'first', 10], bottom: LASTFOLD },
  's2-37': { world: 'out3', who: 'ad2', sq: 149, steps: async () => {}, ...WHOLE },
  's2-06': { world: 'out3', steps: async w => { await setVal(w.page, '#accFind', 'Ran') }, ...WHOLE },
  'j6-142': { world: 'out3', who: 'ad', sq: 142, steps: async () => {}, ...WHOLE },
  'j6-fold': { world: 'out3', steps: async w => { await tap(w, '#accOtherHead .od-fold', 700) }, top: ['#accOutgoing', 'first', 20], bottom: LASTFOLD },
  's2-34-lands': { world: 'out3', steps: async w => {
    const p = w.page
    const b = p.locator('#notifyBell:visible, .bellbtn:visible').first()
    if (await b.count()) { if (w.phone) await b.tap(); else await b.click() } else return 'no bell button'
    await sleep(900)
    const lines = await p.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(e => e.innerText.replace(/\s+/g, ' ').trim()))
    writeFileSync(join(SCR, `bell-${w.phone ? 'p' : 'd'}.json`), JSON.stringify(lines, null, 1))
    const line = p.locator('[data-testid="bell-list"] .bl-line').filter({ hasText: /Hunter/ }).filter({ hasText: /Plan of 149/ }).first()
    if (!(await line.count())) return 'no bell line about Hunter\'s Plan of 149: ' + lines.slice(0, 8).join(' | ')
    if (w.phone) await line.tap(); else await line.click()
    await sleep(1500)
    // the landing ring, read as the app drew it
    const r = await p.evaluate(() => { const e = document.querySelector('#page-admin .acc-row[data-person="prowler"]'); if (!e) return null; const c = getComputedStyle(e); const b = e.getBoundingClientRect(); return { cls: e.className, shadow: c.boxShadow, outline: c.outline, top: b.top, inOthers: !!e.closest('#accOthers'), bar: [...document.querySelectorAll('.topbar .mark, .drawer-sqn .mark')].map(x => x.textContent.trim()).join(' ') } })
    writeFileSync(join(SCR, `bell-landed-${w.phone ? 'p' : 'd'}.json`), JSON.stringify(r, null, 1))
  }, landed: true, top: ['#page-admin .acc-row[data-person="prowler"]', 'first', 240], bottom: ['#page-admin .acc-row[data-person="prowler"]', 'last', -230] },
}

const region = (page, st) => page.evaluate(([t, b]) => {
  const vis = s => [...document.querySelectorAll(s)].filter(e => { const r = e.getBoundingClientRect(); if (r.height <= 0) return false; for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).display === 'none') return false; return true })
  const pick = ([s, which]) => { const all = vis(s); return which === 'last' ? all.pop() : all[0] }
  const T = pick(t), B = pick(b), A = document.querySelector('#page-admin')
  if (!T || !B) return { err: 'no ' + (!T ? t[0] : b[0]) }
  const a = A.getBoundingClientRect()
  const y0 = T.getBoundingClientRect().top + scrollY - (t[2] || 0), y1 = B.getBoundingClientRect().bottom + scrollY - (b[2] || 0) + (b[2] < 0 ? 0 : 8)
  return { x: Math.max(0, a.left + scrollX - 8), y: Math.max(0, y0 - 8), w: Math.min(innerWidth, a.width + 16), h: y1 - y0 + 16 }
}, [st.top, st.bottom])

const browsers = {}
for (const [name, st] of Object.entries(STATES)) {
  if (ONLY.length && !ONLY.includes(name)) continue
  for (const d of ['d', 'p']) {
    const phone = d === 'p'
    const eng = phone ? webkit : chromium
    const br = browsers[d] ||= await eng.launch()
    const ctx = await br.newContext({ timezoneId: 'Asia/Singapore', locale: 'en-GB', ...(phone ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 2 }) })
    await serveDist(ctx, ORIGIN, DIST)
    const page = await ctx.newPage()
    const errs = []
    page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)) })
    let why
    try { why = await reachWith(st.world, st.steps, null, { who: st.who, sq: st.sq })(page, { origin: ORIGIN, phone }) } catch (e) { why = e.message.split('\n')[0] }
    if (typeof why === 'string') { console.log(`${name}-${d}: NOT REACHED — ${why}`); await ctx.close(); continue }
    if (!phone) await page.mouse.move(4, 860)
    await page.evaluate(() => document.activeElement?.blur?.()); await sleep(300)
    const reg = await region(page, st)
    if (reg.err) { console.log(`${name}-${d}: NO REGION — ${reg.err}`); await ctx.close(); continue }
    // the region as one piece (a full-page clip); the top bar is pinned, so the page is at its top for it
    if (!st.landed) { await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300) }
    const file = join(OUT, `${name}-${d}-build.png`)
    await page.screenshot({ path: file, fullPage: true, clip: { x: reg.x, y: reg.y, width: reg.w, height: reg.h } })
    // the page top to bottom, for the report: each heading, row and line with its top and height (CSS px)
    const lst = await page.evaluate(() => {
      const shown = e => { const r = e.getBoundingClientRect(); if (r.height <= 0) return false; for (let x = e; x; x = x.parentElement) if (getComputedStyle(x).display === 'none') return false; return true }
      const t = e => (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90)
      return [...document.querySelectorAll('#admUsers .od-top, #admUsers h4, #admUsers p, #admUsers hr, #admUsers .acc-row, #admUsers .od-arch > button, #admUsers .od-cols')].filter(shown).filter(e => !e.closest('.acc-row') || e.matches('.acc-row'))
        .map(e => { const r = e.getBoundingClientRect(); return `${Math.round((r.top + scrollY) * 10) / 10} h${Math.round(r.height * 10) / 10} ${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} ${t(e)}` })
    })
    writeFileSync(join(SCR, `${name}-${d}.txt`), lst.join('\n') + (errs.length ? '\nERRORS\n' + errs.join('\n') : '') + '\n')
    console.log(`${name}-${d}: ${file} ${JSON.stringify(reg)}${errs.length ? ' ERRORS ' + errs.length : ''}`)
    await ctx.close()
  }
}
for (const b of Object.values(browsers)) await b.close()
