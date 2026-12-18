/* [AL-LOOK] answers' walk, walker A — S2 (F2): the busy Wednesday reached by the Tab key. On View-only Sched (working
   draft) and on Edit Schedule, Tab is pressed from the day's head; every stop is logged; at each stop on a puck whose seat
   wears a mark, what the browser gives for the FOCUSED thing is read: Chromium's own accessibility node (name,
   description, role) and, both engines, Playwright's aria snapshot of the focused element.
   ALW_ENGINE=D|DW (DW = WebKit at desktop size) node scripts/handpass/alw-r2a-s2.mjs */
import { L } from './alw-r2a-lib.mjs'
import { chromium, webkit } from '@playwright/test'
const SCR = process.env.ALW_SCR, ENG = process.env.ALW_ENGINE || 'D'
if (ENG === 'DW') L.SIZES.DW = { eng: webkit, opts: { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1 } }
const DI = 2
const { b, p } = await L.world(ENG, `${SCR}/r2a-busy.json`)
await L.signIn(p)
const cdp = ENG === 'D' ? await p.context().newCDPSession(p) : null
if (cdp) { await cdp.send('Accessibility.enable') }
const focusInfo = () => p.evaluate(() => {
  const e = document.activeElement; if (!e || e === document.body) return { tag: 'body' }
  const seat = e.closest('.seat')
  return { tag: e.tagName.toLowerCase(), cls: String(e.className).split(' ').slice(0, 2).join('.'), person: e.getAttribute('data-person'), title: e.getAttribute('title'), text: (e.textContent || '').trim().slice(0, 30),
    seat: seat ? { slot: seat.getAttribute('data-slot'), mark: seat.getAttribute('data-aln') ? 'wait' + seat.getAttribute('data-aln') : seat.getAttribute('data-alc') ? (seat.hasAttribute('data-alo') ? 'old' : 'new') + seat.getAttribute('data-alc') : '', words: (seat.querySelector(':scope > .alsr') || {}).textContent || '' } : null,
    describedby: e.getAttribute('aria-describedby'), label: e.getAttribute('aria-label') }
})
const axFocused = async () => {
  if (!cdp) return null
  await p.evaluate(() => document.activeElement.setAttribute('data-r2afoc', '1'))
  await cdp.send('DOM.enable')
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 })
  const q = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-r2afoc="1"]' })
  const d = await cdp.send('DOM.describeNode', { nodeId: q.nodeId })
  await p.evaluate(() => document.activeElement.removeAttribute('data-r2afoc'))
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { backendNodeId: d.node.backendNodeId, fetchRelatives: false })
  const f = nodes[0]
  return f ? { role: f.role && f.role.value, name: f.name && f.name.value, desc: f.description && f.description.value, ignored: f.ignored } : 'no node'
}
async function tabRun(page, startSel, n, label) {
  const start = p.locator(startSel).filter({ visible: true }).first()
  await start.scrollIntoViewIfNeeded(); await start.focus().catch(async () => { await start.click() })
  const stops = []
  for (let i = 0; i < n; i++) {
    await p.keyboard.press('Tab'); await L.wait(p, 60)
    const f = await focusInfo()
    const inDay = await p.evaluate(di => { const e = document.activeElement; const d = e && e.closest('section.day'); return d ? +d.getAttribute('data-day') : -1 }, DI)
    if (inDay !== DI) { stops.push({ i, left: true, f }); break }
    if (f.person && f.seat) {
      const ax = await axFocused()
      const pw = await p.locator(':focus').ariaSnapshot().catch(e => 'ERR ' + e.message)
      stops.push({ i, f, ax, pw })
    } else stops.push({ i, f: { tag: f.tag, cls: f.cls, text: f.text } })
  }
  return stops
}
/* View-only, working draft: browser Tab order */
await L.weekDay(p, DI, 'viewsched')
await p.selectOption(`#vWeek select[data-vwork="${DI}"]`, 'working'); await L.wait(p, 600)
const v = await tabRun(p, `#vWeek select[data-vwork="${DI}"]`, 160, 'view')
const vp = v.filter(s => s.f && s.f.person)
L.log(`VIEW ${ENG}: ${v.length} stops, ${vp.length} on pucks; left the day: ${JSON.stringify(v.find(s => s.left) || null)}`)
for (const s of vp) L.log(`  stop ${s.i}: ${s.f.person} seat ${s.f.seat.slot} mark=${s.f.seat.mark || '-'} words="${s.f.seat.words}" | AX ${JSON.stringify(s.ax)} | PW ${JSON.stringify(s.pw)}`)
const marked = vp.filter(s => s.f.seat.mark)
L.check(`S2-view-${ENG}`, marked.length ? marked.every(s => /changed/.test(JSON.stringify(s.ax || s.pw))) : 'NOT WALKED', 'a marked puck reached by Tab announces its amendment words', marked.map(s => ({ who: s.f.person, mark: s.f.seat.mark, ax: s.ax, pw: s.pw })))
if (marked[0]) { await p.locator(`#vWeek [data-person="${marked[0].f.person}"]`).first().focus(); await L.pic(p, `S2-${ENG}-view-focused-marked`, ':focus', 60) }
/* Edit Schedule: the app's own Tab route, from the first flying line's mission box */
await L.go(p, 'editsched'); await L.weekDay(p, DI)
const e = await tabRun(p, `${L.daySel(DI)} [data-txt="ff:2.0.0.0.msn"], ${L.daySel(DI)} [data-txt$=".msn"]`, 60, 'edit')
const ep = e.filter(s => s.f && s.f.person)
L.log(`EDIT ${ENG}: ${e.length} stops, ${ep.length} on pucks; stops: ${e.slice(0, 25).map(s => s.f.cls || s.f.tag).join(' > ')}`)
for (const s of ep) L.log(`  stop ${s.i}: ${s.f.person} seat ${s.f.seat.slot} mark=${s.f.seat.mark || '-'} | AX ${JSON.stringify(s.ax)} | PW ${JSON.stringify(s.pw)}`)
L.check(`S2-edit-${ENG}`, 'READING', 'Edit Schedule: does the Tab route stop on pucks at all', { pucks: ep.length, sample: e.slice(0, 12).map(s => s.f) })
L.log('errors', JSON.stringify(p.errs))
await b.close()
