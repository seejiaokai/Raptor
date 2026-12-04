/* [PLAN-BANNER-IN-USE] D3175 (chat 249, 4 Dec 26) — the fresh Opus code read's F1: on Edit Schedule's desktop week a
   look banner now takes three rows (Back / words / Load), taller than before his "should the vertical space be smaller".
   Two ways back, drawn on the real build for him beside today's: OPT=now (as built), OPT=B (the reader's fix: the eye
   and the first sentence one piece, each later sentence its own piece of the bar, so a sentence can share a row with a
   button), OPT=C (the eye and the words stay one piece, hung under the first sentence as his approved drawing, flexing
   from 26em so it sits beside Back on a desktop and Load moves below). A mock-up's transform on the page; nothing
   saved. SIZE=D|P, PW=375 for the small phone, OUT. */
process.env.ALW_URL ||= 'http://localhost:4197/'
const OUT = process.env.OUT || 'docs/mock/2026-12-04-banner-desktop-rows/img'
process.env.ALW_OUT = OUT
const SCR = 'C:/Users/User/AppData/Local/Temp/claude/s/698995723786/scratchpad'
process.env.TFB_LOG = SCR + '/br-opts.log'; process.env.TFB_RES = SCR + '/br-opts.jsonl'
const { mkdirSync } = await import('node:fs'); mkdirSync(OUT, { recursive: true })
const T = await import('./tf-walk-B-lib.mjs'); const { L, log } = T
console.log('br-opts v2')
const SIZE = process.env.SIZE || 'D'
if (process.env.PW) L.SIZES.P.opts.viewport = { width: +process.env.PW, height: 812 }
const TAGSZ = SIZE + (process.env.PW || '')
const { b, p } = await L.world(SIZE); p._scen = 'opts'; p.size = SIZE
if (process.env.WB) await p.addInitScript(() => { window.__brWB = true })
/* B rearranges the banner's pieces and nothing puts them back until the page redraws, so it is drawn LAST each time
   (v1 drew C after B, on B's pieces — its C pictures were wrong) */
/* OPTS=now,D (chat 249, his D3224 "q2 b"): D = the 8 Nov drawing's compact rows with D3175's one sentence — Back, the
   eye and the first words on one row, the words running on under Back as ordinary text, the action button its own row
   at the right (the reading put to him with these pictures) */
const OPTS = process.env.OPTS ? process.env.OPTS.split(',') : ['now', 'C', 'B']
const CSS = {
  B: `.dprev-bar{column-gap:.3em}
.dprev-bar>.dprev-s{display:block;flex:0 1 auto;min-width:0;max-width:100%;line-height:1.4}
.dprev-first{display:flex;align-items:flex-start;gap:6px;flex:0 1 auto;min-width:0;line-height:1.4}
.dprev-first>.pveye{margin-top:2px}
.dprev-bar .dprev-back{margin-right:calc(9px - .3em)}
.dprev-bar>.dprev-restore,.dprev-bar>.dprev-switch,.dprev-bar>.dprev-acts{margin-left:auto}`,
  C: `.dprev-say{flex:1 1 26em}`,
  D: `.dprev-bar{display:block}
.dprev-bar>.dprev-back{display:inline-block;vertical-align:baseline;margin:0 8px 4px 0}
.dprev-say{display:inline}.dprev-txt{display:inline}.dprev-s{display:inline}
.dprev-say>.pveye{display:inline-block;vertical-align:-2px;margin:0 5px 0 0}
.dprev-bar>.dprev-restore,.dprev-bar>.dprev-switch{display:block;width:max-content;margin:6px 0 0 auto}
.dprev-bar>.dprev-acts{display:flex;width:max-content;margin:6px 0 0 auto}`,
  /* E (his "why desktop it becomes taller?"): as D, but the action button floats right, so where the last line of words
     leaves room it sits at that line's end — on a PC no row of its own; on a phone, no room, it drops below as in D */
  E: `.dprev-bar{display:block}
.dprev-bar::after{content:'';display:table;clear:both}
.dprev-bar>.dprev-back{display:inline-block;vertical-align:baseline;margin:0 8px 4px 0}
.dprev-say{display:inline}.dprev-txt{display:inline}.dprev-s{display:inline}
.dprev-say>.pveye{display:inline-block;vertical-align:-2px;margin:0 5px 0 0}
.dprev-bar>.dprev-restore,.dprev-bar>.dprev-switch{float:right;margin:2px 0 0 12px}
.dprev-bar>.dprev-acts{float:right;display:flex;gap:6px;margin:2px 0 0 12px}`,
}
async function apply(opt) {
  await p.evaluate(([opt, css]) => {
    document.getElementById('br-opt-css')?.remove()
    if (opt === 'now') return
    const st = document.createElement('style'); st.id = 'br-opt-css'; st.textContent = css; document.head.appendChild(st)
    /* WB=1 (his D3228, wording B): the issued look reads "Viewing the issued AL1: read-only. It never changes." */
    if (window.__brWB) for (const bar of document.querySelectorAll('.dprev-bar')) {
      const ss = bar.querySelectorAll('.dprev-s'); if (!ss.length || !/issued/.test(ss[0].textContent)) continue
      const nw = ss[0].querySelector('.dprev-nw'); if (nw) nw.textContent = ': read-only.'
      if (ss[1]) ss[1].textContent = 'It never changes.'
    }
    if (opt !== 'B') return
    for (const bar of document.querySelectorAll('.dprev-bar')) {
      const say = bar.querySelector(':scope > .dprev-say'); if (!say) continue
      const eye = say.querySelector(':scope > .pveye'); const ss = [...say.querySelectorAll('.dprev-txt > .dprev-s')]
      const first = document.createElement('span'); first.className = 'dprev-first'
      if (eye) first.appendChild(eye); first.appendChild(ss[0])
      const frag = [first, ...ss.slice(1)]
      for (const n of frag.reverse()) say.after(n)
      say.remove()
    }
  }, [opt, CSS[opt] || ''])
  await p.waitForTimeout(250)
}
async function shot(name, sel, headSel) {
  const loc = p.locator(sel).filter({ visible: true }).first()
  await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(200)
  const bb = await loc.boundingBox(); const hb = headSel ? await p.locator(headSel).filter({ visible: true }).first().boundingBox() : null
  const vw = p.viewportSize(); const top = hb ? Math.min(hb.y, bb.y) : bb.y
  const x = Math.max(0, bb.x - 14), y = Math.max(0, top - 10)
  await p.screenshot({ path: `${OUT}/${name}-${TAGSZ}.png`, clip: { x, y, width: Math.min(vw.width - x, bb.width + 28), height: Math.min(vw.height - y, bb.y + bb.height - y + 14) } })
  return Math.round(bb.height)
}
const PUB = 0, UNP = 6
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, PUB))
const heights = {}
/* the edit week's issued look, plain and armed */
log('look', await T.lookAt(p, PUB, 'AL1'))
const wbar = `#eWeek section.day[data-day="${PUB}"] .dprev-bar`
for (const o of OPTS) { await apply(o); heights['week-' + o] = await shot(`week-${o}`, wbar) }
await apply('now')
await p.locator(`${wbar} [data-restore]`).first().click(); await L.wait(p, 500)
for (const o of OPTS) { await apply(o); heights['week-armed-' + o] = await shot(`week-armed-${o}`, wbar) }
await apply('now')
await p.locator(`${wbar} [data-restcancel]`).first().click(); await L.wait(p, 400)
await T.backLive(p, PUB)
/* the board's issued look */
await L.openBoard(p, PUB); await T.lookAt(p, PUB, 'AL1')
for (const o of OPTS) { await apply(o); heights['board-' + o] = await shot(`board-${o}`, '#schedBoard .dprev-bar') }
await apply('now'); await T.backLive(p, PUB); await L.closeBoard(p)
/* View-only's saved plan (his approved drawing's own case) */
await L.openBoard(p, UNP); const g1 = await T.addWave(p, UNP); await T.setTraffic(p, UNP, g1, ['PLAN A ONE']); await L.closeBoard(p)
await T.planMenu(p, UNP); await p.locator('.wavemenu [data-plandup]').filter({ visible: true }).first().click(); await L.wait(p, 700)
await L.go(p, 'viewsched')
const dv = p.locator(`#vWeek select[data-dver="${UNP}"]`).first()
const opts = await dv.evaluate(s => [...s.options].map(o => [o.value, o.textContent]))
await dv.selectOption(opts.find(o => o[0].startsWith('d:'))[0]); await L.wait(p, 600)
const vbar = `#vWeek section.day[data-day="${UNP}"] .dprev-bar`
for (const o of OPTS) { await apply(o); heights['view-' + o] = await shot(`view-${o}`, vbar) }
log('heights', TAGSZ, heights)
await b.close()
