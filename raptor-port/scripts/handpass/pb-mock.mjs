/* [PLAN-BANNER-IN-USE] the drawing (his D3171, "draw the banner", 3 Dec 26, chat 241): the real frozen build, View-only
   Sched, a member looking at a saved plan (Plan A) of a day not yet published while Plan B is the plan in use.
   Picture "today" = the banner as built; picture "new" = the same banner with one sentence added after it, naming the
   plan in use — a mock-up on the real page: the banner's own nodes kept, the new words cloned from its own bold name and
   outlined in orange to show what is new. WORDS = the sentence's text with {use} for the plan in use. SIZE=D|P */
process.env.ALW_URL = process.env.ALW_URL || 'http://localhost:4197/'
process.env.ALW_OUT = process.env.ALW_OUT || 'docs/mock/2026-12-03-plan-banner/img'
const SCR = process.env.SCR || 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/629cfeff-654d-4e8a-bc1b-559859335328/scratchpad'
process.env.TFB_LOG = SCR + '/pb-mock.log'
process.env.TFB_RES = SCR + '/pb-mock.jsonl'
const { mkdirSync } = await import('node:fs')
mkdirSync(process.env.ALW_OUT, { recursive: true })
const T = await import('./tf-walk-B-lib.mjs')
const { L, log } = T
const SIZE = process.env.SIZE || 'D'
const WORDS = (process.env.WORDS || ' {use} is the plan in use.').split('{use}')
/* PW (chat 244): a narrower phone, its width in px (the smaller iPhones, 375) */
if (process.env.PW) L.SIZES.P.opts.viewport = { width: +process.env.PW, height: 812 }
const { b, p } = await L.world(SIZE)
p._scen = 'pb'
const DI = 6 /* Sunday: never published in this world */
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
await L.openBoard(p, DI); const g1 = await T.addWave(p, DI); await T.setTraffic(p, DI, g1, ['PLAN A ONE']); await L.closeBoard(p)
await T.planMenu(p, DI)
await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await L.wait(p, 700)
log('plans', await p.evaluate(di => window.dayDrafts ? window.dayDrafts(di).map(t => t.name + (t.id === window.curDraftId(di) ? '*' : '')) : null, DI))
await T.setTraffic(p, DI, g1, ['PLAN B ONE'])
/* NAME_A (chat 244): the saved plan renamed, as a scheduler may, to see a long name in the banner (a mock-up's set-up,
   through the page's own rename) */
if (process.env.NAME_A) await p.evaluate(([di, n]) => { const t = window.dayDrafts(di).find(x => x.id !== window.curDraftId(di)); window.draftRename(di, t.id, n) }, [DI, process.env.NAME_A])
await p.evaluate(() => window.raptorRole && window.raptorRole('member')); await L.wait(p, 400)
await L.go(p, 'viewsched')
const dv = p.locator(`#vWeek select[data-dver="${DI}"]`).first()
const opts = await dv.evaluate(s => [...s.options].map(o => [o.value, o.textContent]))
log('picker', opts)
const other = opts.find(o => o[0].startsWith('d:'))
const inUse = (opts.find(o => o[0] === 'live') || ['', ''])[1].replace(/\s*●\s*$/, '')
await dv.selectOption(other[0]); await L.wait(p, 600)
const bar = `#vWeek section.day[data-day="${DI}"] .dprev-bar`
const head = `#vWeek section.day[data-day="${DI}"]`
const before = await p.locator(bar).first().innerText()
log('banner today', before, 'in use', inUse)
if (!/Viewing[\s\S]*read-only/.test(before)) /* his D3174 dropped "plan" from "Viewing plan …" */ throw new Error('the plan look is not on screen')
const shot = async (name, pad = 12) => {
  const loc = p.locator(bar).filter({ visible: true }).first()
  await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250)
  const bb = await loc.boundingBox(), hb = await p.locator(head).first().boundingBox()
  const vw = p.viewportSize()
  /* the day's head and the banner under it: the day's name, its plan picker and the banner */
  const x = Math.max(0, hb.x - pad), y = Math.max(0, hb.y - pad)
  const w = Math.min(vw.width - x, hb.width + 2 * pad), h = Math.min(vw.height - y, bb.y + bb.height - hb.y + 2 * pad)
  await p.screenshot({ path: `${process.env.ALW_OUT}/${name}-${SIZE}.png`, clip: { x, y, width: w, height: h } })
}
/* BUILT=1 (chat 244, the LOOK): the built banner only, saved as TAG (default 'built'), with no mock-up transform */
/* MOCK=flow|tight (chat 244, his "can they fit into 1 row?", 4 Dec 26): the built banner redrawn on the page, saved as
   TAG. flow: everything after the eye in one wrapper, so the words run as one sentence with ordinary word spaces and
   wrap only where the line is full; tight: today's separate pieces, the gap between rows cut to 2px. */
if (process.env.MOCK) {
  await p.evaluate(([sel, mode]) => {
    const bar = document.querySelector(sel)
    /* flow2: flow, and the second sentence kept whole — it shares the row where it fits, else moves down whole */
    if (mode === 'flow2') { const u = bar.querySelector('.dprev-use'); if (u) u.style.display = 'inline-block' }
    if (mode === 'flow' || mode === 'flow2') {
      const eye = bar.querySelector('.pveye'), keep = new Set([eye, ...bar.querySelectorAll(':scope > button')])
      const wrap = document.createElement('span')
      wrap.style.cssText = 'flex:1 1 0;min-width:0;line-height:1.4'
      for (const n of [...bar.childNodes]) if (!keep.has(n)) wrap.appendChild(n)
      eye.after(wrap)
      bar.style.alignItems = 'flex-start'; eye.style.marginTop = '2.5px'
    } else bar.style.rowGap = '2px'
  }, [bar, process.env.MOCK])
  await shot(process.env.TAG || process.env.MOCK); await b.close(); process.exit(0)
}
if (process.env.BUILT) { await shot(process.env.TAG || 'built'); await b.close(); process.exit(0) }
await shot('today')
const geo0 = await p.locator(bar).first().boundingBox()
/* the one transform: after the banner's "— read-only" text, one sentence; the name cloned from the banner's own <b> */
const added = await p.evaluate(([sel, words, use, dot]) => {
  const bar = document.querySelector(sel)
  const bold = bar.querySelector('b')
  let tail = bold.nextSibling
  /* the full stop after "— read-only" (Fable's review: two sentences, each ends with one) */
  if (dot) {
    const tw = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT)
    let n; while ((n = tw.nextNode())) if (n.textContent.includes('read-only')) { n.textContent = n.textContent.replace(/read-only\s*$/, 'read-only.'); tail = n; break }
  }
  const span = document.createElement('span'); span.className = 'pb-new'
  span.style.outline = '2px solid #ff8a00'; span.style.outlineOffset = '1px'
  span.appendChild(document.createTextNode(words[0]))
  const nb = bold.cloneNode(false); nb.textContent = use; span.appendChild(nb)
  span.appendChild(document.createTextNode(words[1] || ''))
  tail.parentNode.insertBefore(span, tail.nextSibling)
  return bar.innerText
}, [bar, WORDS, inUse, !!process.env.DOT])
log('banner new', added)
await shot(process.env.TAG || 'new')
const geo1 = await p.locator(bar).first().boundingBox()
log('banner height', geo0.height, '->', geo1.height)
await b.close()
