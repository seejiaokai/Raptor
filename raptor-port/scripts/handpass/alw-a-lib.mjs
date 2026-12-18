/* [AL-LOOK] walker A — small helpers over the shared driver (alw-lib.mjs). Every write still through the app's controls. */
import * as L from './alw-lib.mjs'

/* change a wave's Traffic: its button on the week opens the window; the first booking's box is retyped; Done pressed */
export async function traffic(p, di, wi, text, root = '#eWeek') {
  await p.locator(`${root} [data-air="${di}|${wi}"]`).filter({ visible: true }).first().click(); await L.wait(p, 600)
  let box = p.locator('#airpop input').filter({ visible: true })
  if (!(await box.count())) { await p.locator('#airpop button').filter({ hasText: /Add row/ }).first().click(); await L.wait(p, 400); box = p.locator('#airpop input').filter({ visible: true }) }
  if (!(await box.count())) { await p.getByRole('button', { name: /^Done$/ }).filter({ visible: true }).first().click().catch(() => {}); return 'FAILED no Traffic box' }
  const el = box.first(); const old = await el.inputValue()
  await el.click(); await p.keyboard.press('Control+A'); await p.keyboard.type(text, { delay: 5 }); await L.wait(p, 200)
  const done = p.getByRole('button', { name: /^Done$/ }).filter({ visible: true }).first()
  await done.click(); await L.wait(p, 600)
  return { old, now: text }
}

/* file a request as whoever is signed in, on the Inputs page: the day's own box, + Input, the type, Add */
export async function fileRequest(p, iso, type = 'OL') {
  await L.go(p, 'inputs')
  const d = new Date(iso + 'T00:00:00'); const dayNum = String(d.getDate())
  const cell = await p.evaluate(n => { const all = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && e.textContent.trim() === n && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().y > 150); const r = all[0] && all[0].getBoundingClientRect(); return r ? { x: r.x, y: r.y } : null }, dayNum)
  if (!cell) return 'FAILED no day cell ' + iso
  await p.mouse.click(cell.x + 100, cell.y + 115); await L.wait(p, 800)
  await p.click('#icPopAdd'); await L.wait(p, 800)
  await p.selectOption('#inpEditType', type); await L.wait(p, 300)
  await p.click('#inpEditSave'); await L.wait(p, 1000)
  /* the leave asks for its approval document: answer "No document" (file it and attach later) */
  const nd = p.getByRole('button', { name: /^No document$/ }).filter({ visible: true }).first()
  if (await nd.count()) { await nd.click(); await L.wait(p, 1000) }
  /* an OIL question or another confirm: answer by pressing a visible Yes / Save if present */
  const t = await L.note(p)
  return 'filed: ' + t
}

/* switch the signed-in person through the app's Logout and sign-in boxes */
export async function as(p, u, pw) { await L.signOut(p); await L.signIn(p, u, pw) }

/* the day's version and pending state, plus what the key line says (seen words) */
export async function dayRead(p, di, page = 'e') {
  const st = await L.dayState(p, di)
  const kl = await L.keyLine(p, L.daySel(di, page))
  return { als: st.als, orig: st.orig, pend: st.pend, key: kl ? kl.text : null, entries: kl ? kl.entries.map(e => e.t + '|' + e.color + '|' + e.deco) : null }
}

/* compact mark list: key → state, colour, line */
export function compact(ms) { return ms.map(m => `${m.kind}:${m.key}:${m.st}:${m.color}:${m.deco}${m.after ? ':after=' + m.after.c + '/' + m.after.w + 'x' + m.after.h + '/' + m.after.bg + '/' + m.after.bd : ''}`) }

/* every DRAWN amendment mark under root, named by what it marks (a box's key, a seat, an emptied place by its row, a Traffic
   button by its wave, a request by its id, else a puck's man or the words) — read by computed style (painted, not present) */
export const rd = (p, root) => p.evaluate(root => {
  const R = document.querySelector(root); if (!R) return { _none: root }
  const out = {}
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  for (const e of R.querySelectorAll('[data-alc],[data-aln]')) {
    if (!vis(e) || e.closest('.alkey') || e.matches('.verchip,.alk')) continue
    const gone = e.classList.contains('algone') || (e.classList.contains('seat') && !e.querySelector('[data-person]')) || e.classList.contains('empty-slot')
    const seat = e.classList.contains('seat') || gone
    const par = e.closest('[data-fill]')
    let id = e.getAttribute('data-txt') || e.getAttribute('data-bfld') || (e.hasAttribute('data-air') ? 'air:' + e.getAttribute('data-air') : '') || (e.hasAttribute('data-inpedit') ? 'inp' : '')
    if (!id && gone) id = 'gone:' + (e.getAttribute('data-slot') || (par ? par.getAttribute('data-fill') : '?'))
    if (!id && e.getAttribute('data-slot')) id = e.getAttribute('data-slot')
    if (!id && e.querySelector('[data-person]')) id = 'man:' + e.querySelector('[data-person]').getAttribute('data-person')
    if (!id) id = 'w:' + (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim().slice(0, 24)
    while (out[id]) id += "'"
    const cs = getComputedStyle(e), af = getComputedStyle(e, '::after'), r = e.getBoundingClientRect()
    out[id] = {
      st: e.hasAttribute('data-aln') ? 'wait' + e.getAttribute('data-aln') : (e.hasAttribute('data-alo') ? 'old' : 'new') + e.getAttribute('data-alc'),
      seat, gone, color: cs.color, deco: cs.textDecorationLine + ' ' + cs.textDecorationStyle,
      after: af.content && af.content !== 'none' && af.content !== 'normal' ? { c: af.content.replace(/"/g, ''), w: Math.round(parseFloat(af.width) || 0), h: Math.round(parseFloat(af.height) || 0), bg: af.backgroundColor, bd: af.borderTopStyle, bdc: af.borderTopColor, disp: af.display } : null,
      text: (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim().slice(0, 30), title: e.getAttribute('title') || '',
      box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
    }
  }
  return out
}, root)

/* judge one drawn mark against the ruled look of a state ('new3' solid line in colour / 'old1' colour no line / 'wait4' dotted;
   on a puck or an emptied place: a solid number / the 5px dot / a hollow dotted number) */
export function judge(m, want) {
  if (want === '-') return m ? { ok: false, why: 'marked ' + m.st } : { ok: true, why: 'no mark' }
  if (!m) return { ok: false, why: 'no mark drawn (want ' + want + ')' }
  const kind = want.replace(/\d+$/, ''), n = +want.replace(/^\D+/, ''), c = COL[Math.min(n, 7)]
  const why = []
  if (m.st !== want) why.push('state ' + m.st)
  if (m.seat) {
    const a = m.after
    if (!a) why.push('no corner mark')
    else if (kind === 'old') { if (!(a.c === '' && a.w === 5 && a.h === 5 && a.bg === c)) why.push('dot ' + JSON.stringify(a)) }
    else if (kind === 'new') { if (!(a.c === String(n) && a.bg === c)) why.push('number ' + JSON.stringify(a)) }
    else if (kind === 'wait') { if (!(a.c === String(n) && a.bd === 'dotted' && a.bdc === c)) why.push('hollow ' + JSON.stringify(a)) }
  } else {
    if (m.color !== c && !(m.text === '' && m.after)) why.push('colour ' + m.color)
    const line = kind === 'new' ? 'underline solid' : kind === 'wait' ? 'underline dotted' : 'none'
    if (kind === 'old' ? /underline/.test(m.deco) : m.deco !== line) why.push('line ' + m.deco)
  }
  return { ok: why.length === 0, why: why.length ? why.join('; ') : `${m.st} ${m.seat ? JSON.stringify(m.after) : m.color + ' ' + m.deco}` }
}
/* judge a whole face: exp = { id: want }; also every drawn mark not named must be absent unless allowExtra */
export function judgeAll(ms, exp, allowExtra = false) {
  const bad = [], good = []
  for (const [id, want] of Object.entries(exp)) { const j = judge(ms[id], want); (j.ok ? good : bad).push(id + ' ' + want + ': ' + j.why) }
  if (!allowExtra) for (const id of Object.keys(ms)) if (!(id in exp)) bad.push(id + ' EXTRA ' + ms[id].st + ' ' + (ms[id].text || ''))
  return { ok: bad.length === 0, bad, good }
}
/* the key line judged: [['AL1','old'],['AL3','new'],['AL4 waiting','wait']] in order, or null for "no key line" */
export function judgeKey(kl, want) {
  if (want === null) return { ok: !kl, why: kl ? 'key shown: ' + kl.text : 'no key line' }
  if (!kl) return { ok: false, why: 'no key line' }
  const got = kl.entries.map(e => [e.t.toLowerCase(), e.color, e.deco])
  const why = []
  if (got.length !== want.length) why.push('entries ' + got.length + ' want ' + want.length)
  want.forEach(([t, k], i) => { const g = got[i]; if (!g) return; const n = +t.replace(/^AL(\d+).*/, '$1'); if (g[0] !== t.toLowerCase()) why.push(`#${i} "${g[0]}"`); if (g[1] !== COL[Math.min(n, 7)]) why.push(`#${i} colour ${g[1]}`); const line = k === 'new' ? 'underline solid' : k === 'wait' ? 'underline dotted' : 'none solid'; if (g[2] !== line) why.push(`#${i} line ${g[2]}`) })
  if (!/^changed in/i.test(kl.text)) why.push('words ' + kl.text)
  return { ok: why.length === 0, why: why.length ? why.join('; ') + ' :: ' + kl.text : kl.text }
}

export const COL = { 1: 'rgb(248, 243, 55)', 2: 'rgb(255, 149, 72)', 3: 'rgb(79, 235, 200)', 4: 'rgb(217, 179, 255)', 5: 'rgb(61, 232, 107)', 6: 'rgb(25, 175, 254)', 7: 'rgb(255, 127, 196)' }
