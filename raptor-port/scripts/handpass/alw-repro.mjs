/* [AL-LOOK] FULL walk — the lead reproduces the walkers' findings in a fresh world of its own (desktop Chromium; the
   phone where said), every state through the app's own controls.
   F-seat  (A1, B4) a man off a cockpit seat: View-only Sched (issued, working) and a look back on the week
   F-stgone (B1) an emptied store place / a cleared area: solid while waiting?
   F-intimes (B2) one in-time line changed: the whole block underlined?
   F-req (A2, B3) a waiting late request: Edit Schedule's words vs View-only's working copy
   F-corner (C1) a number on a wrapped puck: into the puck above?
   ALW_URL ALW_OUT ALW_TAG=H node scripts/handpass/alw-repro.mjs */
import * as L from './alw-lib.mjs'
L.log('alw-repro v1', L.URL_)
const size = process.env.ALW_SIZE || 'D'
const { b, p } = await L.world(size)
await L.signIn(p)
const WED = 2, TUE = 1
/* every visible element of a day carrying a mark, by what it is, with its painted line */
const look = (root, re) => p.evaluate(([root, re]) => {
  const R = [...document.querySelectorAll(root)].find(x => x.getBoundingClientRect().width > 0); if (!R) return 'no root ' + root
  const rx = new RegExp(re)
  return [...R.querySelectorAll('[data-alc],[data-aln],.algone,.stgone')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && rx.test(e.className + ' ' + (e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.getAttribute('data-area') || e.getAttribute('data-atime') || '') + ' ' + (e.innerText || '').slice(0, 30)) })
    .map(e => { const cs = getComputedStyle(e), a = getComputedStyle(e, '::after'), r = e.getBoundingClientRect()
      return { cls: String(e.className).slice(0, 40), key: e.getAttribute('data-txt') || e.getAttribute('data-slot') || e.getAttribute('data-area') || '', st: e.hasAttribute('data-aln') ? 'wait' : e.hasAttribute('data-alo') ? 'old' : 'new', text: (e.innerText || '').trim().slice(0, 40), color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle,
        after: a.content && a.content !== 'none' ? { c: a.content, bb: a.borderBottomStyle + ' ' + a.borderBottomWidth + ' ' + a.borderBottomColor, bg: a.backgroundColor, w: a.width, h: a.height } : null, box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
        kids: [...e.querySelectorAll('*')].filter(k => k.getBoundingClientRect().width > 0).slice(0, 6).map(k => k.tagName.toLowerCase() + '.' + String(k.className).split(' ')[0] + ' ' + getComputedStyle(k).textDecorationLine + ' ' + getComputedStyle(k).textDecorationStyle + ' ' + getComputedStyle(k).color) } })
}, [root, re])

/* ---- F-req: Tuesday published, the member files OL on the Inputs page ---- */
L.log('Tue publish', await L.publishDay(p, TUE))
await L.signOut(p); await L.signIn(p, 'us', 'us')
await L.go(p, 'inputs')
await p.click('[data-icday="2026-07-14"]'); await L.wait(p, 800)
await p.click('#icPopAdd'); await L.wait(p, 800)
await p.selectOption('#inpEditType', 'OL'); await p.fill('#inpEditRmk', 'HOST TRIP'); await p.click('#inpEditSave'); await L.wait(p, 900)
const nod = p.getByRole('button', { name: /^No document$/ }).filter({ visible: true }).first(); if (await nod.count()) { await nod.click(); await L.wait(p, 900) }
L.log('member filed:', await L.note(p))
await L.signOut(p); await L.signIn(p)
await L.weekDay(p, TUE)
const reqE = await look(L.daySel(TUE), '^OL$|inpedit|ntx')
L.log('F-req Edit Schedule:', JSON.stringify(reqE))
await L.pic(p, `freq-${size}-edit`, `${L.daySel(TUE)} button.inpedit[data-aln]`, 60)
await L.go(p, 'viewsched'); await L.weekDay(p, TUE, 'viewsched')
await p.selectOption(`#vWeek select[data-vwork="${TUE}"]`, 'working'); await L.wait(p, 700)
const reqV = await look(L.daySel(TUE, 'v'), '^OL$|inpedit|ntx')
L.log('F-req View-only working:', JSON.stringify(reqV))
await L.pic(p, `freq-${size}-view-working`, `${L.daySel(TUE, 'v')} [data-aln]`, 60)
await p.selectOption(`#vWeek select[data-vwork="${TUE}"]`, 'issued'); await L.wait(p, 500)

/* ---- Wednesday: four men on a Common Programme row before the Original (for the wrapped row), then published ---- */
await L.go(p, 'editsched'); await L.weekDay(p, WED)
const added = []
/* (the wrapped-row corner case is reproduced in walker C's own saved world: alw-repro-corner.mjs) */
L.log('Common Programme row 1 before the Original:', added.join(' '))
L.log('Wed publish', await L.publishDay(p, WED))
const slots = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .seat[data-slot]`)].map(e => [e.getAttribute('data-slot'), e.querySelector('[data-person]') ? e.querySelector('[data-person]').getAttribute('data-person') : '']), WED)
const rear = slots.find(([s, w]) => /^2\.0\.\d+\.1\.w$/.test(s) && w && slots.find(([t, x]) => t === s.replace(/w$/, 'p') && x))
L.log('rear seat to empty:', rear)
L.log('take off:', await L.takeOff(p, rear[0]))
/* a jet with exactly one store chip: press it off */
const one = await p.evaluate(di => { const by = {}; for (const c of document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .stchip.on[data-store]`)) { const k = c.getAttribute('data-store').split('.').slice(0, -1).join('.'); (by[k] = by[k] || []).push(c.getAttribute('data-store')) } return Object.values(by).find(v => v.length === 1) || null }, WED)
L.log('the one store:', one)
if (one) { await p.locator(`#eWeek .stchip[data-store="${one[0]}"]`).first().click(); await L.wait(p, 600) }
const area = await p.evaluate(di => { const e = document.querySelector(`#eWeek section.day[data-day="${di}"] [data-area]`); return e && e.getAttribute('data-area') }, WED)
await L.typeSel(p, `#eWeek [data-area="${area}"]`, ''); L.log('area cleared', area)
const itl = await p.evaluate(di => { const e = document.querySelector(`#eWeek section.day[data-day="${di}"] [data-itline]`); return e && [e.getAttribute('data-itline'), e.textContent] }, WED)
L.log('in-time line:', itl)
await L.typeSel(p, `#eWeek [data-itline="${itl[0]}"]`, '07:40H: FIRST WAVE VL IN TIME', 'blur')
/* one more man on the row, waiting: his number on the row's second line? */
/* no waiting add here */
L.log('Wed state', await L.dayState(p, WED))
const wE = await look(L.daySel(WED), 'stgone|algone|intimes|data-area|^a:2\\.1')
L.log('F-stgone / F-intimes / F-corner, Edit Schedule waiting:', JSON.stringify(wE))
await L.pic(p, `fst-${size}-edit-wait-stores`, `${L.daySel(WED)} .stgone`, 70)
await L.pic(p, `fit-${size}-edit-wait-intimes`, `${L.daySel(WED)} .intimes[data-aln]`, 40)
await L.pic(p, `far-${size}-edit-wait-area`, `${L.daySel(WED)} [data-area="${area}"]`, 50)
/* the corner: each marked puck's number box (from its seat's box and the ::after's place) against every puck above it */
const corner = () => p.evaluate(di => { const R = document.querySelector(`#eWeek section.day[data-day="${di}"]`), px = v => parseFloat(v) || 0
  const pucks = [...R.querySelectorAll('.puck')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0)
  return [...R.querySelectorAll('.seat[data-alc],.seat[data-aln]')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const r = e.getBoundingClientRect(), a = getComputedStyle(e, '::after')
    const top = r.top + px(a.top), right = r.right - px(a.right), w = px(a.width) + px(a.paddingLeft) + px(a.paddingRight) + px(a.borderLeftWidth) * 2, left = right - w
    const hit = pucks.filter(q => q.bottom > top && q.top < top && q.right > left && q.left < right && Math.abs(q.top - r.top) > 3).map(q => ({ overlapY: +(q.bottom - top).toFixed(1), overlapX: +(Math.min(q.right, right) - Math.max(q.left, left)).toFixed(1) }))
    return { slot: e.getAttribute('data-slot'), n: e.getAttribute('data-aln') || e.getAttribute('data-alc'), mark: [Math.round(left), +top.toFixed(1), Math.round(w)], hit } }) }, WED)
L.log('F-corner waiting:', JSON.stringify(await corner()))
await L.pic(p, `fco-${size}-edit-wait-row`, `${L.daySel(WED)} [data-fill="a:${WED}.0.+"]`, 30)
await L.openBoard(p, WED)
const wB = await look('#schedBoard', 'stgone|algone|intimes|area|atime')
L.log('board waiting:', JSON.stringify(wB))
await L.pic(p, `fst-${size}-board-wait-stores`, '#schedBoard .stgone', 70)
await L.closeBoard(p)
/* publish AL1; the read-only faces of the emptied rear seat */
L.log('AL1', await L.publishAL(p, WED))
await L.go(p, 'viewsched'); await L.weekDay(p, WED, 'viewsched')
const seatV = () => p.evaluate(([di, s]) => { const R = document.querySelector(`#vWeek section.day[data-day="${di}"]`); const front = s.replace(/w$/, 'p')
  const els = [...R.querySelectorAll('[data-alc],[data-aln],.algone')].filter(e => e.getBoundingClientRect().height > 0)
  const near = els.filter(e => /seat|algone/.test(e.className)).map(e => { const r = e.getBoundingClientRect(), a = getComputedStyle(e, '::after'); return { cls: String(e.className), slot: e.getAttribute('data-slot'), text: (e.innerText || '').trim().slice(0, 20), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], after: a.content } })
  return near }, [WED, rear[0]])
L.log('F-seat View-only issued, marked seats / places:', JSON.stringify(await seatV()))
await L.pic(p, `fse-${size}-view-issued`, `#vWeek section.day[data-day="${WED}"] .seat[data-alc]`, 70)
await L.weekDay(p, WED)
await p.locator(`#eWeek [data-planmenu="${WED}"]`).filter({ visible: true }).first().click(); await L.wait(p, 500)
await p.locator('.wavemenu [data-planpv]').filter({ hasText: /AL1/ }).filter({ visible: true }).first().click(); await L.wait(p, 900)
const lk = await p.evaluate(di => { const R = document.querySelector(`#eWeek section.day[data-day="${di}"]`); return [...R.querySelectorAll('.seat[data-alc],.algone,[data-alc].addz')].filter(e => e.getBoundingClientRect().height > 0).map(e => { const r = e.getBoundingClientRect(); return { cls: String(e.className), slot: e.getAttribute('data-slot'), text: (e.innerText || '').trim().slice(0, 20), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] } }) }, WED)
L.log('F-seat look back at AL1 on the week:', JSON.stringify(lk))
await L.pic(p, `fse-${size}-edit-look-al1`, `#eWeek section.day[data-day="${WED}"] .seat[data-alc]`, 70)
const back = p.locator(`#eWeek [data-golive="${WED}"]`).filter({ visible: true }).first(); if (await back.count()) await back.click()
L.log('errors', p.errs)
await b.close()
