/* Draws the "no list" drag window on the running app (23 Dec 26). A real drag opens the real window. Its rows are then put in the order he
   approved on 29 Nov 26 (copied, as the last page did, from docs/mock/2026-11-29-war-window-fresh/draw-final.mjs), and the new parts are laid in:
   the count line, the numbers, the held cyan days, the questions. Every leave a frame names is first found on the grid in that state; every number
   is worked out from those leaves. Run: go.sh draw.mjs [phone|desktop|both] [only,these] */
import { start, stop, finishWalk, world, S, T, OUT, STATES } from './lib.mjs'
import { L20, SIX, lv, CUT, DASH, FABLE, GHOST, HEX } from './data.mjs'
const only = process.argv[3]?.split(',')
const sizes = ['phone', 'desktop'].filter(s => !process.argv[2] || process.argv[2] === 'both' || process.argv[2] === s)

const after = L20.map(l => l.st === 'w' ? { ...l, st: 'r' } : l)
const G3 = [lv(GHOST, 14, 15, 'LL', 'a'), lv(GHOST, 16, 16, 'CCL', 'a', { half: 'AM' }), lv(GHOST, 16, 16, 'LL', 'w', { half: 'PM' })]
const ALL = [CUT, 7, 18, HEX]
const COUNT = '.cl', ACTS = T('sel-actions'), REF = T('sel-refuse'), RMK = T('sel-rmk-row'), ASK = '.cl-ask'
const FRAMES = [
  { id: 's1-drag', from: 'w20', drag: ALL, who: SIX, leaves: L20, marks: [COUNT, ACTS], sizes: 'pd' },
  { id: 's1-delete', from: 'w20', drag: ALL, who: SIX, leaves: L20, ask: 'delete', marks: ['ASKROW'], sizes: 'p', crop: 'ACTS' },
  { id: 's3-ask', from: 'w20r', drag: ALL, who: SIX, leaves: after, ask: 'refuse', marks: ['ASKROW'], sizes: 'pd' },
  { id: 'q2-b', from: 'w20r', drag: ALL, who: SIX, leaves: after, unfold: true, marks: [T('sel-placed'), T('sel-refnote-row')], sizes: 'p' },
  { id: 'q2-a', from: 'w20r', drag: ALL, who: SIX, leaves: after, marks: [COUNT, T('sel-refnote-row')], sizes: 'p' },
  { id: 's4-three', from: 'w4', drag: [GHOST, 14, 18], leaves: G3, marks: [COUNT, ACTS], sizes: 'pd' },
  { id: 's5-one', from: 'world-old', drag: [FABLE, 14, 18], leaves: [lv(FABLE, 15, 16, 'LL', 'w')], marks: [ACTS], sizes: 'p' },
  { id: 's5-one-ok', from: 'world-old', drag: [DASH, 7, 11], leaves: [lv(DASH, 7, 11, 'LL', 'a')], marks: [ACTS], sizes: 'p' },
  { id: 's6-longer', from: 'world-old', drag: [DASH, 9, 14], leaves: [lv(DASH, 9, 11, 'LL', 'a', { run: '7–11 Dec' }), lv(DASH, 14, 14, 'OL', 'w')], marks: [COUNT, ACTS], sizes: 'p' },
  { id: 's6-only', from: 'world-old', drag: [FABLE, 16, 18], leaves: [lv(FABLE, 16, 16, 'LL', 'w', { run: '15–16 Dec' })], marks: [COUNT, ACTS], sizes: 'p' },
  { id: 's7-mixed', from: 'w7', drag: [GHOST, 7, 11], leaves: [lv(GHOST, 8, 9, 'LL', 'w'), lv(GHOST, 11, 11, 'OL', 'r')], awards: 1, stays: 'OML', marks: [COUNT, ACTS], sizes: 'p' },
  { id: 's7-delete', from: 'w7', drag: [GHOST, 7, 11], leaves: [lv(GHOST, 8, 9, 'LL', 'w'), lv(GHOST, 11, 11, 'OL', 'r')], awards: 1, stays: 'OML', ask: 'delete', marks: ['ASKROW'], sizes: 'p', crop: 'ACTS' },
  { id: 'q1-type', from: 'w4', drag: [GHOST, 14, 18], leaves: G3, typed: 'Exercise week', marks: [RMK, REF], sizes: 'p' },
  /* exactly three refused leaves, of three people: their lines and names stay (question 2, A) */
  { id: 'q2-three', from: 'w20r', drag: [GHOST, 7, 11, HEX], who: [GHOST, 'sufa', HEX], leaves: [lv(GHOST, 8, 9, 'LL', 'r'), lv('sufa', 10, 11, 'LL', 'r'), lv(HEX, 7, 7, 'LL', 'r'), lv(HEX, 9, 9, 'LL', 'a', { half: 'AM' })], marks: [T('sel-placed'), T('sel-refnote-row')], sizes: 'p' },
  /* question 3: the asking button. rest = before the press, a and b = the choices, old = the two-line one */
  ...['rest', 'a', 'b', 'old'].flatMap(look => [
    { id: 'q3-' + look + '-refuse', from: 'w20r', drag: ALL, who: SIX, leaves: after, ask: 'refuse', look, marks: [], sizes: 'pd', crop: 'ROW' },
    { id: 'q3-' + look + '-delete', from: 'w20', drag: ALL, who: SIX, leaves: L20, ask: 'delete', look, marks: [], sizes: 'pd', crop: 'ROW' }]),
]

const CSS = `
.rd .bidsheet-hd{border-bottom:0 !important;margin-bottom:0 !important;padding-bottom:2px !important}
.rd .bidsheet-dayline{border-bottom:1px solid var(--edge) !important;padding:0 2px 8px !important;margin:0 0 8px !important}
.rd .fr-acts{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch}
.rd .fr-acts > *{margin:0 !important;min-width:0;width:auto !important;white-space:nowrap}
.rd-durgrid{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;flex-wrap:nowrap !important}
.rd-durgrid > *{margin:0 !important;min-width:0;width:auto !important}
.rd-durgrid > button{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.rd-durgrid .rd-ampm{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.rd-durgrid .rd-ampm > button{margin:0 !important;min-width:0;width:100%;padding-left:0 !important;padding-right:0 !important;display:inline-flex;align-items:center;justify-content:center}
/* NEW: the count line. The manning line's own size and left edge; the counts in the app's white, the rest in the window's grey */
.rd .cl{padding:3px 2px 5px;margin:2px 0 3px;font-size:13px;line-height:18px;color:var(--ink-3)}
.rd .cl i{font-style:normal;display:inline-block}
.rd .cl b{color:var(--ink);font-weight:600;font-variant-numeric:tabular-nums}
.rd .cl span{display:block}
.rd .bp-placed{padding:0 2px 3px;align-items:flex-start !important}
.rd .sel-rmks{align-items:flex-start !important;padding:0 2px}
/* NEW: the numbers */
.rd .fr-acts .dd-n{margin-left:.32em;font-variant-numeric:tabular-nums}
/* a phone's four columns: the letters stand a little closer, and where they still do not fit the tick goes before the number does */
.rd.ph .fr-acts > .dchip{letter-spacing:.01em}.rd.ph .fr-acts .dd-n{margin-left:.24em}.rd.ph .fr-acts .dec-ic{margin-right:2px !important}.rd.no-tick .fr-acts .dec-ic{display:none}
/* ASKING (question 3). A: the button fills amber where it stands, the other three step back; the question's own line dips over it */
.rd .cl-ask{margin-top:8px;padding-bottom:0 !important;row-gap:0 !important}
.rd .cl-ask .cl-dip{display:block;flex:0 0 100%;width:100%;height:8px;margin:4px 0 -3px;overflow:visible}
.rd .fr-acts > .cl-now{background:var(--adv) !important;border:1px solid var(--adv) !important;color:#1d1405 !important;transition:background-color .15s ease-out,color .15s ease-out}
.rd .fr-acts.asking > :not(.cl-now):not(:disabled){opacity:.75}
@media (prefers-reduced-motion:reduce){.rd .fr-acts > .cl-now{transition:none}}
/* B: the four give their place to two */
.rd .fr-acts.two > :not(.cl-b){display:none !important}.rd .fr-acts > .cl-b{grid-column:span 2}
/* the two-line one, as drawn before */
.rd .fr-acts.asking-old{align-items:end}.rd .fr-acts.asking-old > *{align-self:end !important}
.rd .fr-acts > :disabled{opacity:.42;cursor:default}
.rd .fr-acts .cl-armed{line-height:1.15;white-space:normal}.rd .fr-acts .cl-armed .del-l{display:block}
/* the app's own selection wash and ring (matrix.css .selcell), held; a leave of several days stays one bar under it */
#page-leavewar .mx td.cl-held{background:rgba(59,198,232,.22) !important;box-shadow:inset 0 0 0 1px rgba(59,198,232,.6) !important}
.cl-still .mx-wrap{pointer-events:none}
.rd.wide-letters,.rd.wide-letters *{letter-spacing:.07em !important}
.dd-look{position:fixed;z-index:2147483647;pointer-events:none;outline:2.5px solid #ffd400;outline-offset:2px;border-radius:7px}`

/* runs in the page */
function lay(f) {
  const q = s => document.querySelector(s), sheet = q('[data-testid="select-sheet"]'); sheet.classList.add('rd'); if (f.phone) sheet.classList.add('ph')
  const vis = e => e && e.getBoundingClientRect().width > 0, tid = s => sheet.querySelector(`[data-testid="${s}"]`)
  /* 1. the order he approved */
  const acts = tid('sel-actions'), extra = tid('sel-extra-row'); if (!acts || !extra) return { err: 'no actions row' }
  document.documentElement.classList.add('cl-still'); extra.before(acts); acts.classList.add('fr-acts')
  const ex = [...extra.children].filter(vis), gap = ex[1].getBoundingClientRect().left - ex[0].getBoundingClientRect().right
  acts.style.columnGap = gap + 'px'
  const dr = sheet.querySelector('.bp-dur'), by = t => [...dr.querySelectorAll('button')].find(b => b.textContent.trim() === t)
  const pair = document.createElement('span'); pair.className = 'rd-ampm'; const whole = by('Whole day'), am = by('AM'), pm = by('PM'); pair.append(am, pm)
  dr.replaceChildren(whole, pair); dr.classList.add('rd-durgrid'); dr.style.columnGap = gap + 'px'
  /* 2. every leave named is on the grid as named, and the grid holds no other leave in the drag */
  const wrong = [], cls = { w: 's-w', a: 's-a', r: 's-r' }, cellOf = (id, d) => q(`[data-testid="cell-${id}-2026-12-${String(d).padStart(2, '0')}"]`)
  let named = 0
  for (const l of f.leaves) for (let d = l.from; d <= l.to; d++) {
    named++
    if (![...cellOf(l.who, d).querySelectorAll('.c')].some(c => c.textContent.trim() === l.t && c.classList.contains(cls[l.st]) && c.classList.contains(l.half === 'AM' ? 'top' : l.half === 'PM' ? 'bot' : 'whole'))) wrong.push(l.who + ' ' + l.t + ' ' + d)
  }
  let boxes = 0; for (const id of f.who) for (let d = f.drag[1]; d <= f.drag[2]; d++) boxes += cellOf(id, d).querySelectorAll('.c').length
  if (boxes !== named + (f.awards ? 1 : 0) + (f.stays ? 1 : 0)) wrong.push(`grid holds ${boxes} boxes, ${named} named`)
  /* 3. the counts */
  const n = s => f.leaves.filter(l => l.st === s).length, w = n('w'), a = n('a'), r = n('r'), all = f.leaves.length, run = f.leaves.filter(l => l.run)
  const word = { w: 'pending', a: 'approved', r: 'refused' }, plural = (k, t) => `${k} ${t}${k === 1 ? '' : 's'}`
  const dropped = {}
  let line = null
  if (all > 1 || run.length || f.awards || f.stays) {
    const kinds = [[w, 'w'], [a, 'a'], [r, 'r']].filter(k => k[0])
    const head = kinds.length === 1 ? (all === 1 ? `1 leave, ${word[kinds[0][1]]}.` : `${all} leaves, all ${word[kinds[0][1]]}.`) : `${all} leaves: ${kinds.map(k => k[0] + ' ' + word[k[1]]).join(', ')}.`
    const skip = w && a && r ? 'Approve and Refuse take pending only.' : w && a ? 'Refuse skips approved leave.' : w && r ? 'Approve skips refused leave.' : ''
    const more = []
    if (run.length === 1) { const l = run[0]; more.push(`${f.who.length > 1 ? l.name + '’s ' : 'The '}${l.t} runs ${l.run}. Only ${l.from === l.to ? l.from : l.from + '–' + l.to} Dec changes.`) }
    if (run.length > 1) more.push(`${run.length} leaves run longer. Only the days picked change.`)
    if (f.awards) more.push('Only Delete takes the OIL award.' + (f.stays ? ` The ${f.stays} stays.` : ''))
    line = document.createElement('div'); line.className = 'cl'
    line.innerHTML = `<b>${head}</b>${skip ? ' <i>' + skip + '</i>' : ''}${more.map(m => `<span>${m}</span>`).join('')}`
    sheet.querySelector('.bidsheet-hd').after(line)
  }
  /* the wording he chose on 28 Nov for the new day window: Placed by Saber, Refused by Saber */
  for (const l of sheet.querySelectorAll('[data-testid="bid-placed-line"]')) for (const b of l.querySelectorAll('b:not(.bp-placedwho)')) b.before('by ')
  /* 4. many refused requests: past three, the lines and the long amber note give way to the number (question 2, A) */
  const placed = tid('sel-placed'), long = tid('sel-refused-note')
  dropped.lines = placed ? placed.querySelectorAll('[data-testid="bid-placed-line"]').length : 0
  if (placed && dropped.lines > 3 && !f.unfold) { placed.style.display = 'none'; if (long) long.textContent = `Placing leave replaces ${r} refused leaves and their remarks.` }
  /* 5. the number on each button: pending ones only; with none pending, Refuse means the approved and Approve the refused, and each asks */
  const num = { 'sel-approve': w || r, 'sel-refuse': w || a, 'sel-move': all, 'sel-delete': all + (f.awards ?? 0) }
  const count = all + (f.awards ?? 0) > 1
  for (const [id, k] of Object.entries(num)) {
    const b = tid(id); if (!b) { num[id] = 'absent'; continue }
    if (!k) { b.disabled = true; continue }
    if (count) { const s = document.createElement('span'); s.className = 'dd-n'; s.textContent = k; b.append(s) }
  }
  /* 6. a question above the four buttons, in the app's own amber note; its button asks as Delete's does today */
  let said = null, held = null
  if (f.ask) {
    const id = 'sel-' + f.ask, b = tid(id), row = document.createElement('div'); row.className = 'bidsheet-row cl-ask'
    said = f.ask === 'refuse' ? `Refuse ${a === 1 && all === 1 ? 'this approved leave' : plural(a, 'approved leave')}? Tap Refuse again.`
      : `Delete ${plural(all, 'leave')}${f.awards ? ` and 1 OIL award (${f.name} 1 day)` : ''}${f.who.length > 1 ? ` for ${f.who.length} people` : ''}${a ? `, ${a} of them approved` : ''}? Tap Delete again.`
    const look = f.look ?? 'a', W = f.ask === 'refuse' ? 'Refuse' : 'Delete', k = num[id]
    const foot = sheet.getBoundingClientRect().bottom, four = ['sel-approve', 'sel-refuse', 'sel-move', 'sel-delete'].map(tid)
    const rects = () => four.map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 100) / 100) })
    const before = rects()
    let over = null
    if (look === 'rest') said = null
    else {
      row.innerHTML = '<span class="note warn">' + said + '</span>'; acts.before(row)
      if (look === 'old') { acts.classList.add('asking-old'); b.classList.add('cl-armed'); if (f.ask === 'delete') b.classList.add('armed'); b.innerHTML = '<span><span class="del-l">' + W + ' —</span> <span class="del-l">sure?</span></span>' }
      if (look === 'a') {
        acts.classList.add('asking'); b.classList.add('cl-now'); const n = b.querySelector('.dd-n'); if (n) n.textContent += '?'; else b.append('?')
        const R = row.getBoundingClientRect(), B = b.getBoundingClientRect(), cs = getComputedStyle(row), x0 = R.left + parseFloat(cs.paddingLeft), w = R.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), c = B.left + B.width / 2 - x0
        row.insertAdjacentHTML('beforeend', '<svg class="cl-dip" viewBox="0 0 ' + w + ' 8" preserveAspectRatio="none"><path d="M0 1H' + (c - 7) + 'L' + c + ' 7.5L' + (c + 7) + ' 1H' + w + '" fill="none" stroke="var(--adv)" stroke-opacity=".6" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/></svg>')
      }
      if (look === 'b') {
        row.querySelector('.note').textContent = said.split(' Tap ')[0]
        const mk = (t, c) => { const e = document.createElement('button'); e.className = 'dchip cl-b ' + c; e.textContent = t; e.style.height = before[0][3] + 'px'; return e }
        const yes = mk('Yes, ' + W.toLowerCase() + ' ' + k, 'cl-now'), keep = mk('Keep', 'move'); acts.classList.add('two')
        if (f.ask === 'refuse') acts.append(yes, keep); else acts.append(keep, yes)
        const y = yes.getBoundingClientRect(), z = before[f.ask === 'refuse' ? 1 : 3]; over = { covers: y.left <= z[0] + .5 && y.right >= z[0] + z[2] - .5, topMoved: y.top - z[1], heightChanged: y.height - z[3], wide: y.width }
      }
    }
    held = { look, before, after: over ?? rects(), footMoved: sheet.getBoundingClientRect().bottom - foot }
  }
  if (f.typed) tid('sel-remarks').value = f.typed
  /* 7. the dragged days stay marked */
  for (const id of f.who) for (let d = f.drag[1]; d <= f.drag[2]; d++) cellOf(id, d).classList.add('cl-held')
  return { held, wrong, num, line: line?.innerText, said, dropped, manning: tid('bid-dayline')?.innerText.replace(/\n/g, ' / ') }
}
/* the dragged block stands just above the window */
function lift(a) {
  const c = document.querySelector(a), sc = c.closest('.mx-wrap'), edge = innerWidth < 600 ? 107 : 0, gap = c.getBoundingClientRect().left - edge; if (gap < 6 || (innerWidth < 600 && gap > 12)) sc.scrollLeft += gap - 6
  const sheet = document.querySelector('[data-testid="select-sheet"]'); let fr = sheet.getBoundingClientRect()
  for (let e = sheet.parentElement, i = 0; e && i < 5; e = e.parentElement, i++) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.top < fr.top && r.height < innerHeight - 20) fr = r }
  const delta = Math.round(c.getBoundingClientRect().bottom - (fr.top - 14))
  if (!document.getElementById('ddSpace')) { const s = document.createElement('div'); s.id = 'ddSpace'; s.style.height = '900px'; document.body.append(s) }
  scrollBy(0, delta); return delta
}
const fit = () => {
  const sheet = document.querySelector('[data-testid="select-sheet"]'), sr = sheet.getBoundingClientRect(), vis = e => e.getBoundingClientRect().width > 0
  const bad = [...sheet.querySelectorAll('button,.cl,.cl-ask .note')].filter(e => vis(e) && (e.getBoundingClientRect().right > sr.right - 1 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline')).map(e => e.textContent.trim().slice(0, 22))
  const left = e => { if (!e) return null; const r = document.createRange(), t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT).nextNode(); r.setStart(t, 0); r.setEnd(t, 1); return Math.round(r.getBoundingClientRect().left * 10) / 10 }
  const acts = [...sheet.querySelectorAll('.fr-acts > *')].filter(vis).map(b => { const r = document.createRange(); r.selectNodeContents(b); const t = r.getBoundingClientRect(), o = b.getBoundingClientRect(); return Math.round(Math.min(t.left - o.left, o.right - t.right) * 10) / 10 })
  const cl = sheet.querySelector('.cl')
  /* the letters exactly a seventh wider, icon and gaps as they are: what is left each side */
  const seventh = [...sheet.querySelectorAll('.fr-acts > *')].filter(vis).map(b => { const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let t = 0, n; while ((n = w.nextNode())) { const r = document.createRange(); r.selectNodeContents(n); t += r.getBoundingClientRect().width } const r = document.createRange(); r.selectNodeContents(b); return Math.round((b.getBoundingClientRect().width - r.getBoundingClientRect().width - t / 7) / 2 * 10) / 10 })
  return { seventh, top: Math.round(sr.top), height: Math.round(sr.height), hid: sheet.scrollHeight - sheet.clientHeight, side: sheet.scrollWidth - sheet.clientWidth, bad, roomInButtons: acts, actsBottomFromFoot: Math.round(sr.bottom - sheet.querySelector('.fr-acts').getBoundingClientRect().bottom), lineHigh: cl ? Math.round(cl.getBoundingClientRect().height) : 0, lefts: [left(cl), left(sheet.querySelector('.dl-row'))] }
}
await start(); let bad = 0
try {
  if (!only || only.includes('w7')) { /* the refused request for the mixed case is placed and refused on the app itself */
    const w = await world({ from: 'world-old' })
    await w.drag(GHOST, 11, 11); if (await w.L(T('sel-approve-tick')).getAttribute('aria-checked') === 'true') await w.press(T('sel-approve-tick'))
    await w.press(T('sel-OL')); await w.nap(500); await w.close(); await w.drag(GHOST, 11, 11); await w.press(T('sel-refuse')); await w.nap(500); await w.close()
    await w.drag(GHOST, 24, 24); if (await w.L(T('sel-approve-tick')).getAttribute('aria-checked') !== 'true') await w.press(T('sel-approve-tick')); await w.close()
    await w.nap(1200); await w.ctx.storageState({ path: STATES + 'w7.json', indexedDB: true }); await w.ctx.close()
  }
  for (const size of sizes) for (const f of FRAMES.filter(f => f.sizes.includes(size[0]) && (!only || only.includes(f.id)))) {
    const phone = size === 'phone', w = await world({ phone, from: f.from }), { p } = w, [who, a, b, who2 = who] = f.drag
    await p.addStyleTag({ content: CSS })
    let said = ''
    for (let i = 0; i < 25; i++) { /* a finger let go a day too far is dragged again */
      await w.drag(who, a, b, who2); said = await w.L(T('sel-span')).innerText()
      if (said.startsWith(`${a}–${b} Dec`)) break
      if (i < 24) await w.close()
    }
    if (!phone) await p.mouse.move(3, 3)
    if (!said.startsWith(`${a}–${b} Dec`)) { bad = 1; console.log('WRONG DAYS', f.id, said); await w.ctx.close(); continue }
    const names = Object.fromEntries(await p.evaluate(() => [...document.querySelectorAll('[data-testid^="person-"]')].map(e => [e.dataset.testid.slice(7), e.innerText.trim().split(/\s/)[0]])))
    const r = await p.evaluate(lay, { ...f, phone, who: f.who ?? [who], name: names[who], leaves: f.leaves.map(l => ({ ...l, name: names[l.who] })) })
    if (r.err || r.wrong.length) { bad = 1; console.log('NOT DRAWN', f.id, r); await w.ctx.close(); continue }
    if (phone) await p.evaluate(() => document.activeElement?.blur())
    await w.nap(150); await p.evaluate(lift, w.cell(who2, a)); await w.nap(250)
    const m = await p.evaluate(fit)
    await p.evaluate(() => document.querySelector('[data-testid="select-sheet"]').classList.add('wide-letters')); let wm = await p.evaluate(fit), tick = 'kept'; if (wm.bad.length || Math.min(...wm.roomInButtons) < 3) { tick = 'gone'; await p.evaluate(() => document.querySelector('[data-testid="select-sheet"]').classList.add('no-tick')); wm = await p.evaluate(fit); await p.evaluate(() => document.querySelector('[data-testid="select-sheet"]').classList.remove('no-tick')) } await p.evaluate(() => document.querySelector('[data-testid="select-sheet"]').classList.remove('wide-letters'))
    console.log(size, f.id, JSON.stringify(r), JSON.stringify(m), '| WIDER LETTERS', JSON.stringify({ tick, bad: wm.bad, room: wm.roomInButtons, line: wm.lineHigh, height: wm.height }))
    if (m.bad.length || m.side > 0) bad = 1
    for (const marked of f.crop === 'ROW' ? [false] : [false, true]) {
      const clip = await p.evaluate(({ marks, crop, cell, last, marked, phone }) => {
        const R = e => e.getBoundingClientRect(), vis = e => e && R(e).width > 0, sheet = document.querySelector('[data-testid="select-sheet"]')
        if (marked) for (const s of marks) { const row = s === 'ASKROW' ? [R(sheet.querySelector('.cl-ask')), R(sheet.querySelector('.fr-acts'))] : null, e = row ? sheet : sheet.querySelector(s); if (!vis(e)) throw Error('no ' + s); const r = row ? { left: row[1].left - 3, top: row[0].top - 1, width: row[1].width + 6, height: row[1].bottom - row[0].top + 1 } : R(e), d = document.createElement('div'); d.className = 'dd-look'; Object.assign(d.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(d) }
        const s = R(sheet), c = R(document.querySelector(cell)), pad = phone ? 12 : 16
        const x = Math.max(0, s.left - pad), right = Math.min(innerWidth, Math.max(s.right, phone ? 0 : R(document.querySelector(last)).right + 24) + pad)
        if (crop === 'ACTS') { const t = R(sheet.querySelector('.cl-ask')).top - 84; return { x, y: t, width: right - x, height: Math.min(innerHeight, s.bottom + pad) - t } }
        if (crop === 'ROW') { const t = R([...sheet.querySelectorAll('button')].find(b => b.textContent.trim() === 'FCL')).top - 6, z = R(sheet.querySelector('[data-testid="sel-extra-row"]')).bottom; return { x: s.left + 1, y: t, width: s.width - 2, height: Math.min(s.bottom - 2, z + 4) - t } }
        const left = phone ? x : 14, top = Math.max(0, Math.min(s.top, c.top) - (phone ? 30 : 44))
        return { x: left, y: top, width: right - left, height: Math.min(innerHeight, s.bottom + pad) - top }
      }, { marks: f.marks, crop: f.crop, cell: w.cell(who, a), last: w.cell(who2, b), marked, phone })
      await p.screenshot({ path: `${OUT}img/${f.id}${marked || f.crop === 'ROW' ? '' : '-clean'}-${size}.png`, clip, caret: 'hide' })
    }
    if (w.errors.length) { bad = 1; console.log('page errors', w.errors) }
    await w.ctx.close()
  }
} catch (e) { bad = 1; console.log(String(e.stack).slice(0, 1200)) }
await stop(); await finishWalk(bad)
