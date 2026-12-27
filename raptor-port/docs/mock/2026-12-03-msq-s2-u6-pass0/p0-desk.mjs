// p0-desk - U6 Pass 0's desktop measures, on the build of claude/msq-s2-u6-232 served on 4756, the questions kit's
// staged world jump142 (Hunter, 142's admin, on his own 142: People 59, Outgoing 1, Incoming 1, From other squadrons 1).
//   size desk = his PC (Chromium STARTED at 1.25, 1536x730); side = his phone on its side (WebKit 874x402, the desktop
//   layout - also the WebKit check of the desktop shapes).
//   C  the left column: four entries, with the list under "Users", with a fifth entry - on Users, Squadrons, Squadron
//      config and Data (the list kept, answer C, D3104), against the room; UsersPanel mounted under the other pages; the
//      member view switched and back; Admin left and re-entered.
//   A  answer A (D3102): #accTop stuck under the bar - with the card's clipping as today (hidden) and lifted (clip);
//      the band; its parent; mid-page and the page's end; "+ Add a person" pressed from halfway; an opened row's box
//      reached by Tab and by focus() with the row under the band - with and without the root's pad (R5).
// node docs/mock/2026-12-03-msq-s2-u6-pass0/p0-desk.mjs [desk|side] [C,A]   (from raptor-port/, the build on 4756)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, adminCat, go, tap, sleep, say, FACT, close, closeAll, DRAWTMP, OUT, shot } from './p0-lib.mjs'
import * as I from './p0-inject.mjs'
const SIZE = process.argv[2] || 'desk'
const DO = (process.argv[3] || 'C,A').split(',')
const st = n => JSON.parse(readFileSync(resolve(DRAWTMP, n + '.json'), 'utf8'))
const ev = (w, f, a) => w.page.evaluate(f, a)
const S = SIZE === 'desk' ? 'd' : 's'
const clipOf = async (w, sel) => { const b = await w.page.evaluate(s => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }, sel); return { x: b.x, y: Math.max(0, b.y), w: b.w, h: Math.min(b.h, 2000) } }

async function fresh() {
  const w = await world({ size: SIZE, state: st('jump142') })
  await signIn(w, 'ad2'); await users(w)
  return w
}

if (DO.includes('C')) {
  const w = await fresh()
  try {
    const groups = await ev(w, I.readGroups)
    FACT(`${S}.groups`, groups)
    const four = await ev(w, I.railBox)
    const listH = await ev(w, I.addList, groups)
    const withList = await ev(w, I.railBox)
    await shot(w, `c-${S}-users-list`, await clipOf(w, '#page-admin .adm-rail'))
    await ev(w, I.addFifth)
    const withFifth = await ev(w, I.railBox)
    FACT(`${S}.column.users`, { four, listH, withList, withFifth })
    await w.page.evaluate(() => document.getElementById('p0Fifth')?.remove())
    for (const cat of ['Squadrons', 'Squadron config', 'Data']) {
      /* a real press on the entry; the list put back under "Users" as answer C keeps it */
      await adminCat(w, cat)
      await ev(w, I.addList, groups)
      const box = await ev(w, I.railBox)
      const mounted = await w.page.evaluate(() => ({ usersSection: !!document.querySelector('#admUsers'), display: getComputedStyle(document.querySelector('#admUsers')).display, accTop: !!document.querySelector('#admUsers #accTop'), rows: document.querySelectorAll('#admUsers .acc-row').length, on: document.querySelector('#page-admin section.adm-panel.on')?.id }))
      await ev(w, I.addFifth)
      const fifth = await ev(w, I.railBox)
      await w.page.evaluate(() => document.getElementById('p0Fifth')?.remove())
      FACT(`${S}.column.${cat}`, { box, fifth, mounted })
      await shot(w, `c-${S}-${cat.replace(/ /g, '')}-list`)
    }
    /* the column held under the bar, on the longest of them, scrolled to the foot: does it scroll inside itself? */
    await adminCat(w, 'Users'); await ev(w, I.addList, groups); await ev(w, I.addFifth)
    const gap = await ev(w, I.railSticky)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await sleep(300)
    FACT(`${S}.column.stuck`, { gap, at: await ev(w, I.railBox), railTop: await w.page.evaluate(() => Math.round(document.querySelector('#page-admin .adm-rail').getBoundingClientRect().top)) })
    await shot(w, `c-${S}-stuck-foot`)
    /* the member view switched and back; Admin left and re-entered: what stands of the Admin page and its Users */
    const roleBtn = w.page.locator('#roleBadge.tgl:visible')
    if (await roleBtn.count()) {
      await roleBtn.first().click(); await sleep(1200)
      const m1 = await w.page.evaluate(() => ({ cur: window.CURPAGE, admin: !!document.querySelector('#page-admin'), users: !!document.querySelector('#admUsers'), deny: !!document.querySelector('#admDeny') }))
      await w.page.locator('#roleBadge.tgl:visible').first().click().catch(() => {}); await sleep(1200)
      const m2 = await w.page.evaluate(() => ({ cur: window.CURPAGE, admin: !!document.querySelector('#page-admin'), users: !!document.querySelector('#admUsers'), on: document.querySelector('#page-admin section.adm-panel.on')?.id ?? null }))
      FACT(`${S}.memberView`, { m1, m2 })
    } else FACT(`${S}.memberView`, 'no switch on the bar at this size')
    await go(w, 'viewsched'); const left = await w.page.evaluate(() => ({ admin: !!document.querySelector('#page-admin'), users: !!document.querySelector('#admUsers') }))
    await go(w, 'admin'); const back = await w.page.evaluate(() => ({ on: document.querySelector('#page-admin section.adm-panel.on')?.id ?? null, list: !!document.getElementById('p0Jumps') }))
    FACT(`${S}.leftAndBack`, { left, back })
  } finally { await close(w) }
}

if (DO.includes('A')) {
  for (const clip of ['hidden', 'clip']) {
    const w = await fresh()
    try {
      const ov = await ev(w, I.clipCard, clip)
      const shape = await ev(w, I.stickTopDesk, 'drawn')
      const rest = await ev(w, I.stand)
      const max = rest.max
      await w.page.evaluate(y => window.scrollTo(0, y), Math.round(max / 2)); await sleep(250)
      const mid = await ev(w, I.stand)
      const midLeak = await ev(w, I.leakProbe)
      await shot(w, `a-${S}-${clip}-mid`)
      await w.page.evaluate(y => window.scrollTo(0, y), max); await sleep(250)
      const end = await ev(w, I.stand)
      const parent = await w.page.evaluate(() => { const p = document.getElementById('admUsers').getBoundingClientRect(); return { top: Math.round(p.top + scrollY), bottom: Math.round(p.bottom + scrollY), docH: document.documentElement.scrollHeight } })
      const corner = await w.page.evaluate(() => getComputedStyle(document.querySelector('#page-admin .adm-pane')).borderTopLeftRadius)
      FACT(`${S}.A.${clip}`, { ov, shape, rest: rest.top, mid: { y: mid.y, bar: mid.bar, top: mid.top }, midLeak, end: { y: end.y, top: end.top }, parent, corner })
      if (clip === 'clip') {
        /* the at-rest place: today (no shape), as drawn on card A, and kept */
        await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
        const drawnRest = (await ev(w, I.stand)).top
        await ev(w, I.stickTopDesk, 'off'); const todayRest = (await ev(w, I.stand)).top
        await ev(w, I.stickTopDesk, 'kept'); const keptRest = (await ev(w, I.stand)).top
        await w.page.evaluate(y => window.scrollTo(0, y), Math.round(max / 2)); await sleep(200)
        const keptMid = (await ev(w, I.stand)).top
        FACT(`${S}.A.rest`, { todayRest, drawnRest, keptRest, keptMid })
        await ev(w, I.stickTopDesk, 'drawn')
        /* "+ Add a person" pressed from halfway, without and with the root's pad (R5) */
        for (const padded of [false, true]) {
          await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(150)
          if (await w.page.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
          const bandFoot = await w.page.evaluate(() => Math.round(document.getElementById('accTop').getBoundingClientRect().bottom))
          await ev(w, I.pad, padded ? bandFoot + 8 : null)
          await w.page.evaluate(y => window.scrollTo(0, y), Math.round(max / 2)); await sleep(250)
          await w.page.locator('#accAddOpen').click(); await sleep(700)
          const at = await ev(w, I.stand, '#accAddBlock')
          const cs = await ev(w, I.stand, '#accAddCs')
          FACT(`${S}.A.add.${padded ? 'pad' : 'nopad'}`, { y: at.y, band: at.top, form: at.target, cs: cs.target, active: at.active })
          await shot(w, `a-${S}-add-${padded ? 'pad' : 'nopad'}`)
          await tap(w, '#accAddCancel', 400)
        }
        /* an opened row, then its first box brought under the band and reached by Tab, and by focus() */
        for (const padded of [false, true]) {
          await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(150)
          const bandFoot = await w.page.evaluate(() => Math.round(document.getElementById('accTop').getBoundingClientRect().bottom))
          await ev(w, I.pad, padded ? bandFoot + 8 : null)
          const pid = await w.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')]; return r[Math.floor(r.length / 2)].dataset.person })
          const tapSel = `#page-admin [data-testid="acc-groups"] .acc-row[data-person="${pid}"] .acc-tap`
          await w.page.locator(tapSel).scrollIntoViewIfNeeded(); await w.page.locator(tapSel).click(); await sleep(500)
          const box = '#page-admin .acc-edit input:not([type=hidden]), #page-admin .acc-edit select'
          /* the row's tap button just under the band's foot, then Tab to its first box */
          await w.page.evaluate(([t, b]) => { const e = document.querySelector(b); const band = document.getElementById('accTop').getBoundingClientRect().bottom; window.scrollBy(0, e.getBoundingClientRect().top - band + 45) }, [tapSel, box])
          await sleep(200)
          const before = await ev(w, I.stand, box)
          await w.page.evaluate(t => document.querySelector(t).focus({ preventScroll: true }), tapSel)
          await w.page.keyboard.press('Tab'); await sleep(300)
          const afterTab = await ev(w, I.stand, ':focus')
          /* again by focus(): scrolled back under the band first */
          await w.page.evaluate(b => { const e = document.querySelector(b); const band = document.getElementById('accTop').getBoundingClientRect().bottom; window.scrollBy(0, e.getBoundingClientRect().top - band + 45); document.activeElement?.blur() }, box)
          await sleep(200)
          await w.page.evaluate(b => document.querySelector(b).focus(), box); await sleep(300)
          const afterFocus = await ev(w, I.stand, box)
          FACT(`${S}.A.row.${padded ? 'pad' : 'nopad'}`, { band: before.top, before: before.target, afterTab: { y: afterTab.y, box: afterTab.target, active: afterTab.active }, afterFocus: { y: afterFocus.y, box: afterFocus.target } })
          await shot(w, `a-${S}-row-${padded ? 'pad' : 'nopad'}`)
          if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 300)
        }
      }
    } finally { await close(w) }
  }
}
await closeAll()
say('done', JSON.stringify({ SIZE, DO }))
