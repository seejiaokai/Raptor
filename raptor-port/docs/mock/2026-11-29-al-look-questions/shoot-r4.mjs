/* [AL-LOOK] round 4 (chat 223, 30 Nov 26): the pictures for the plan's §1.8 cards, from the stores stage-r4.mjs saved.
   Every "today" frame is the app as it draws itself. Every drawn frame adds ONE transform: the colours try-out's own rules
   (../2026-11-26-al-colours/src/looks.css and looks.js at his pick: look C, puck "mix", his seven colours, underline mode
   3) plus the one small named rule the card asks about (R4_CSS below), on the place the card is about. Nothing here builds.
   Run from raptor-port/ (ONLY=c1,c2,… for some cards):
     GW_URL=http://localhost:4817/ GW_STATE=<the folder stage-r4.mjs wrote> node docs/mock/2026-11-29-al-look-questions/shoot-r4.mjs */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync, mkdirSync } from 'node:fs'
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const HERE = path.dirname(fileURLToPath(import.meta.url))
const IMG = path.join(HERE, 'img'); mkdirSync(IMG, { recursive: true })
const TRY = path.join(HERE, '../2026-11-26-al-colours/src')
const LOOKS_CSS = readFileSync(path.join(TRY, 'looks.css'), 'utf8')
const LOOKS_JS = readFileSync(path.join(TRY, 'looks.js'), 'utf8')
const ST = n => path.join(K.STATE, n + '.json')
const only = (process.env.ONLY || '').split(',').filter(Boolean)
const want = q => !only.length || only.includes(q)

/* THE ROUND-4 RULES (the proposals). Each takes no room: laid over the screen, so no row grows.
   .r4-place  a small empty place where a man was, the size of a small puck, its edge faint (drawn by the script)
   .r4-c      the puck's corner mark (the try-out's "mix"): .w hollow dotted number while waiting, .n the number while
              newest, .o a small dot once older — the same marks as the emptied seat and desk of rounds 2 and 3
   .r4-gone   the short line an emptied remark keeps (round 2): .w dotted, .n solid, .o the dot
   .r4-gap    card 3's B: a thin line between two rows where a deleted row stood */
const R4_CSS = `
.r4-place{display:inline-block;position:relative;vertical-align:middle;box-sizing:border-box;border:1px solid rgba(255,255,255,.22);border-radius:5px;pointer-events:none}
.r4-c{position:absolute;top:-5px;right:-3px;z-index:4;pointer-events:none;font:800 7.5px/1 'Barlow Condensed','Inter Tight',sans-serif;border-radius:4px}
.r4-c.n{padding:1px 3px;background:var(--qc);color:#08131b}
.r4-c.w{padding:0 2.5px;background:var(--panel,#11161c);color:var(--qc);border:1px dotted var(--qc)}
.r4-c.o{top:-1px;right:-1px;width:5px;height:5px;padding:0;border-radius:50%;background:var(--qc);box-shadow:0 0 0 1px #0B0D10}
.r4-gone{display:inline-block;position:relative;width:34px;height:1em;vertical-align:middle;pointer-events:none;margin:0 4px}
.r4-gone.w::after,.r4-gone.n::after{content:'';position:absolute;left:0;right:0;bottom:2px;border-bottom:1.5px solid var(--qc)}
.r4-gone.w::after{border-bottom-style:dotted}
.r4-gone.o{width:9px}
.r4-gone.o::after{content:'';position:absolute;left:2px;top:50%;width:5px;height:5px;margin-top:-2px;border-radius:50%;background:var(--qc);box-shadow:0 0 0 1px #0B0D10}
.r4-gap{position:absolute;left:8px;right:8px;height:0;border-top:1.5px solid var(--qc);pointer-events:none;z-index:4}
`
const DAYSEL = di => `:is(#eWeek,#vWeek) section.day[data-day="${di}"]`

async function box(p, sels, { pad = 10, minW = 0, left = null, right = null, top = null } = {}) {
  return p.evaluate(([sels, pad, minW, left, right, top]) => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
    for (const s of sels) {
      const e = [...document.querySelectorAll(s)].filter(vis)[0]; if (!e) throw new Error('box: nothing visible for ' + s)
      const r = e.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom)
    }
    if (left != null) x0 = Math.min(x0, left)
    if (right != null) x1 = Math.max(x1, right)
    if (top != null) y0 = Math.min(y0, top)
    if (x1 - x0 < minW) x1 = x0 + minW
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(innerWidth, x1 + pad); y1 = Math.min(innerHeight, y1 + pad)
    return { x: Math.round(x0), y: Math.round(y0), width: Math.round(x1 - x0), height: Math.round(y1 - y0) }
  }, [sels, pad, minW, left, right, top])
}
async function snap(p, clip, name) {
  await K.placeTags(p)
  await p.evaluate(() => { const t = document.getElementById('toastEl'); if (t) t.style.visibility = 'hidden' })
  await p.screenshot({ path: path.join(IMG, name + '.png'), clip })
  K.log('picture', name, JSON.stringify(clip))
}
/* a pink box laid over the still screen round an element (the page's mark, not the app's) */
async function ring(p, sel, { pad = 3 } = {}) {
  await p.evaluate(([sel, pad]) => {
    const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)
    if (!e) throw new Error('ring: nothing visible for ' + sel)
    const r = e.getBoundingClientRect(), d = document.createElement('div'); d.className = 'q-ring'
    Object.assign(d.style, { position: 'fixed', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + 2 * pad) + 'px', height: (r.height + 2 * pad) + 'px',
      border: '2px solid #ff2d95', borderRadius: '5px', boxSizing: 'border-box', zIndex: 2147483646, pointerEvents: 'none' })
    document.body.appendChild(d)
  }, [sel, pad])
}
const ringsClear = p => p.evaluate(() => document.querySelectorAll('.q-ring').forEach(e => e.remove()))
let injected = new WeakSet()
async function proposal(p, scope, extra = '') {
  if (!injected.has(p)) { await p.addStyleTag({ content: LOOKS_CSS + '\n' + R4_CSS }); await p.addScriptTag({ content: LOOKS_JS }); injected.add(p) }
  if (extra) await p.addStyleTag({ content: extra })
  await relook(p, scope)
}
/* re-applied before each picture (a repaint wipes the classes); scope: a day's selector, or the board */
const relook = (p, scope) => p.evaluate(sel => {
  const root = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)
  window.ALX.palette(window.ALX.HIS)
  window.ALX.look(document.documentElement, { look: 'c', puck: 'mix' })
  window.ALX.underline(root, '3')
  return !!root
}, scope)
const col = (p, n) => p.evaluate(n => getComputedStyle(document.documentElement).getPropertyValue('--alx' + n).trim() || window.ALX.HIS[n], n)
/* a member's sign-in on a saved store (the kit's own step met "Your access is suspended" on stores, not chased) */
async function enter(key, store, user = 'ad', pw = 'a') {
  const w = await K.world(key, ST(store)); const p = w.p
  await p.goto(K.URL_); await p.waitForSelector('#luser', { timeout: 20000 })
  await p.fill('#luser', user); await p.fill('#lpass', pw); await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day, #eWeek .day', { state: 'attached', timeout: 20000 }).catch(async e => {
    const f = path.join(K.STATE, `enter-fail-${user}.png`); await p.screenshot({ path: f })
    throw new Error(`sign-in as ${user} on ${store} failed: ${f} | ` + (await p.evaluate(() => document.body.innerText.slice(0, 300))))
  }); await K.wait(p, 800)
  await p.addStyleTag({ content: K.MARK_CSS })
  return w
}
const viewDay = async (p, di) => {
  await K.go(p, 'viewsched')
  await p.evaluate(di => { const d = [...document.querySelectorAll(`#vWeek section.day[data-day="${di}"]`)].find(e => e.getBoundingClientRect().width) || document.querySelector(`#vWeek section.day[data-day="${di}"]`); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }, di)
  await K.wait(p, 700)
}
/* a row of the visible day (or the board) whose first name cell reads `label`; tagged data-r4=<tag> */
const tagRow = (p, scope, label, tag, nth = 0) => p.evaluate(([scope, label, tag, nth]) => {
  const root = [...document.querySelectorAll(scope)].find(e => e.getBoundingClientRect().width > 0); if (!root) return null
  const rows = [...root.querySelectorAll('.pl-row,.sbi-row,tr,.sb-row')].filter(r => r.getBoundingClientRect().width > 0)
  const hit = rows.filter(r => { const n = r.querySelector('.nm,td,.sbi-nm,[data-txt$=".label"],[data-txt$=".role"],[data-txt$=".prog"]'); return n && n.textContent.trim().toUpperCase() === label.toUpperCase() })[nth]
  if (!hit) return null
  hit.setAttribute('data-r4', tag)
  return hit.outerHTML.replace(/\s+/g, ' ').slice(0, 900)
}, [scope, label, tag, nth])
/* a small empty place, sized as a small puck on the page, put where the man was: inside the row's people box after the
   people still on it (before "+ add"), or after the row's last time where it has no people box; carries the corner mark */
const place = (p, rowSel, kind, c, { onAdd = false } = {}) => p.evaluate(([rowSel, kind, c, onAdd]) => {
  const row = document.querySelector(rowSel); if (!row) throw new Error('place: no ' + rowSel)
  const vis = e => e.getBoundingClientRect().width > 0
  const pk = [...document.querySelectorAll('.puck.sm')].find(vis) || [...document.querySelectorAll('.puck')].find(vis)
  const pr = pk ? pk.getBoundingClientRect() : { width: 40, height: 16 }
  const mk = () => { const m = document.createElement('span'); m.className = 'r4-c ' + kind; m.style.setProperty('--qc', c); if (kind !== 'o') m.textContent = '1'; return m }
  const ppl = row.querySelector('.ppl,[data-fill]')
  const add = ppl && [...ppl.children].find(e => /\+\s*add/i.test(e.textContent))
  if (onAdd && add) { if (getComputedStyle(add).position === 'static') add.style.position = 'relative'; add.style.overflow = 'visible'; add.appendChild(mk()); return 'on + add' }
  /* the Scheduler Board keeps the emptied seat as a dashed "+" box where the man was: the mark goes on it, as on a desk's
     empty "+ ADD" box (D2980) */
  const empt = ppl && [...ppl.children].find(e => e.textContent.trim() === '+' && !e.querySelector('.puck') && vis(e))
  if (empt) { if (getComputedStyle(empt).position === 'static') empt.style.position = 'relative'; empt.style.overflow = 'visible'; empt.appendChild(mk()); return 'on the board\'s empty + box' }
  const s = document.createElement('span'); s.className = 'r4-place'
  s.style.width = Math.round(Math.min(pr.width, 34)) + 'px'; s.style.height = Math.round(pr.height) + 'px'
  s.appendChild(mk())
  if (ppl) {
    /* laid over the row, just after the last person still on it, so nothing moves or wraps */
    if (getComputedStyle(ppl).position === 'static') ppl.style.position = 'relative'
    const seats = [...ppl.querySelectorAll('.seat')].filter(vis), last = seats[seats.length - 1], b = ppl.getBoundingClientRect()
    const lr = last ? last.getBoundingClientRect() : null
    s.style.position = 'absolute'; s.style.left = Math.round(lr ? lr.right - b.left + 6 : 0) + 'px'; s.style.top = Math.round(lr ? lr.top - b.top : (b.height - pr.height) / 2) + 'px'
    ppl.appendChild(s); return 'in people box'
  }
  const ts = [...row.querySelectorAll('.t,[data-txt$=".end"],[data-txt$=".str"]')]; const last = ts[ts.length - 1]
  if (last) { last.insertAdjacentElement('afterend', s); return 'after the times' }
  row.appendChild(s); return 'end of row'
}, [rowSel, kind, c, onAdd])
/* a Scheduler Board row by one of its fields (data-bfld), tagged data-r4=<tag> */
const bRow = (p, bfld, tag) => p.evaluate(([bfld, tag]) => {
  const f = [...document.querySelectorAll(`#schedBoard [data-bfld="${bfld}"]`)].find(e => e.getBoundingClientRect().width); if (!f) return null
  const r = f.closest('.sb-arow,.sb-row,.sbi-row') || f.parentElement; r.setAttribute('data-r4', tag)
  return r.outerHTML.replace(/\s+/g, ' ').slice(0, 700)
}, [bfld, tag])
const clean = p => p.evaluate(() => document.querySelectorAll('.r4-place,.r4-c,.r4-gone,.r4-gap').forEach(e => e.remove()))

/* ---------- card 1: the emptied SXO desk on pages with no "+ ADD" box ---------- */
if (want('c1')) {
  /* View-only Sched, phone, as Kraken (a member), Tuesday at AL1 */
  let w = await enter('p', 'r4-tue-al1', 'hex', 'x'); let p = w.p
  K.fact('c1', 'phone', 'signed in as', await p.evaluate(() => ({ me: window.raptorMe && window.raptorMe(), page: window.CURPAGE })))
  await viewDay(p, 1)
  const row = await tagRow(p, DAYSEL(1), 'SXO', 'sxo')
  K.fact('c1', 'phone', 'SXO row today', row)
  if (!row) throw new Error('no SXO row on Tuesday, View-only')
  await p.evaluate(() => document.querySelector('[data-r4="sxo"]').scrollIntoView({ block: 'center' })); await K.wait(p, 400)
  const day = await p.evaluate(s => Math.max(0, [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width).getBoundingClientRect().left), DAYSEL(1))
  const clip = await box(p, ['[data-r4="sxo"]'], { pad: 46, left: day, minW: 370 })
  await ring(p, '[data-r4="sxo"]'); await snap(p, clip, 'r4-c1-view-today'); await ringsClear(p)
  await proposal(p, DAYSEL(1))
  K.fact('c1', 'phone', 'the place went', await place(p, '[data-r4="sxo"]', 'n', await col(p, 1)))
  await ring(p, '[data-r4="sxo"]'); await snap(p, clip, 'r4-c1-view-a'); await ringsClear(p)
  if (p.errs.length) K.log('ERRORS c1 phone', p.errs.join(' | '))
  await w.b.close()
  /* the Scheduler Board, desktop, looking back at AL1 while Tuesday is at AL2: the SXO desk and Warden's emptied back seat */
  w = await enter('d', 'r4-tue-al2'); p = w.p
  await K.board(p, w.sz, 1)
  const vers = await p.evaluate(() => (window.dayVersions(1) || []).map(v => ({ v: v && (v.id ?? v.ver ?? v), label: window.verLabel(v && (v.id ?? v.ver ?? v)) })))
  K.fact('c1', 'desktop', 'Tuesday versions', vers)
  const al1 = vers.find(x => x.label === 'AL1'); if (!al1) throw new Error('no AL1 on Tuesday')
  await p.evaluate(v => window.setDayPreview(1, v), al1.v); await K.wait(p, 900)
  K.fact('c1', 'desktop', 'board look-back bar', await p.evaluate(() => { const b = [...document.querySelectorAll('#schedBoard .dprev-bar, #schedBoard [class*="prev"]')].find(e => e.getBoundingClientRect().width); return b ? b.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : null }))
  const brow = await bRow(p, 'dr:1.0.1.role', 'bsxo')
  K.fact('c1', 'desktop', 'board SXO row in look back', brow)
  /* the emptied back seat in the same look back */
  const seat = await p.evaluate(() => {
    const e = [...document.querySelectorAll('#schedBoard *')].find(e => e.children.length === 0 && /RCP empty/i.test(e.textContent) && e.getBoundingClientRect().width)
    if (e) { (e.closest('.sb-ac,.sbac,.sb-jet,tr,.sbi-row') || e.parentElement).setAttribute('data-r4', 'bseat'); e.setAttribute('data-r4e', 'seat') }
    return e ? { text: e.textContent.trim(), cls: e.className, parent: e.parentElement.outerHTML.replace(/\s+/g, ' ').slice(0, 600) } : null
  })
  K.fact('c1', 'desktop', 'emptied seat in look back', seat)
  if (brow) {
    await p.evaluate(() => document.querySelector('[data-r4="bsxo"]').scrollIntoView({ block: 'center' })); await K.wait(p, 400)
    const c2 = await box(p, ['[data-r4="bsxo"] [data-bfld$=".role"]', '[data-r4="bsxo"] .ppl'], { pad: 40, minW: 640 })
    await K.markEl(p, '[data-r4="bsxo"]', 'Looking back at AL1')
    await snap(p, c2, 'r4-c1-board-back-today')
    await proposal(p, '#schedBoard')
    /* AL1 in a look back at AL1 is the newest on that face (D2970): the number */
    await place(p, '[data-r4="bsxo"]', 'n', await col(p, 1))
    await snap(p, c2, 'r4-c1-board-back-a'); await K.unmark(p); await clean(p)
  }
  if (seat) {
    await p.evaluate(() => document.querySelector('[data-r4e="seat"]').scrollIntoView({ block: 'center' })); await K.wait(p, 400)
    const sl = await p.evaluate(() => document.querySelector('[data-r4e="seat"]').getBoundingClientRect().left)
    const c3 = await box(p, ['[data-r4e="seat"]'], { pad: 40, left: sl - 420, minW: 300 })
    await snap(p, c3, 'r4-c1-board-seat-today')
    await proposal(p, '#schedBoard')
    await p.evaluate(c => { const e = document.querySelector('[data-r4e="seat"]'); if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.style.overflow = 'visible'; const m = document.createElement('span'); m.className = 'r4-c n'; m.style.setProperty('--qc', c); m.textContent = '1'; e.appendChild(m) }, await col(p, 1))
    await snap(p, c3, 'r4-c1-board-seat-a'); await clean(p)
  }
  if (p.errs.length) K.log('ERRORS c1 board', p.errs.join(' | '))
  await w.b.close()
}

/* a week row (Edit Schedule or View-only) by one of its typed keys — the week's editing marks it data-txt; View-only draws
   the same row without the key, so there it is found by the row's name in its section, nth match */
const wRow = (p, di, key, name, tag, nth = 0) => p.evaluate(([sel, key, name, tag, nth]) => {
  const day = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); if (!day) return null
  let r = null
  const k = day.querySelector(`[data-txt="${key}"]`); if (k) r = k.closest('.pl-row')
  if (!r) r = [...day.querySelectorAll('.pl-row')].filter(x => { const n = x.querySelector('.nm'); return n && n.textContent.trim() === name })[nth] || null
  if (!r) return null
  r.setAttribute('data-r4', tag); return r.outerHTML.replace(/\s+/g, ' ').slice(0, 600)
}, [DAYSEL(di), key, name, tag, nth])
const scrollTo = async (p, sel) => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), sel); await K.wait(p, 400) }
const dayLeft = (p, di) => p.evaluate(s => Math.max(0, [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width).getBoundingClientRect().left), DAYSEL(di))
/* the "Changed in" line itself, drawn by the try-out under the day's Signed line, for a picture that shows the day's head */
const keyLine = (p, di) => p.evaluate(sel => { const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const k = window.ALX.key(d); window.ALX.underline(d, '3'); return !!k }, DAYSEL(di))

/* ---------- card 2: a man off a row that keeps others (EP-4: Ryder off, Havoc and Scribe stay), and off a sim seat
   (IAT-3: Quill off the back seat, Recon stays) — Wednesday ---------- */
if (want('c2')) {
  const both = async (p, di) => { await wRow(p, di, 'sr:2.oft.0.label', 'EP-4', 'ep4'); await wRow(p, di, 'sr:2.oft.1.label', 'IAT-3', 'iat3') }
  const mark = async (p, kind) => { const c = await col(p, 1); await place(p, '[data-r4="ep4"]', kind, c); await place(p, '[data-r4="iat3"]', kind, c) }
  /* Edit Schedule, desktop: waiting, then AL1 out */
  for (const [store, kind, tag] of [['r4-wed-wait', 'w', 'wait'], ['r4-wed-al1', 'n', 'new']]) {
    const w = await enter('d', store); const p = w.p
    await K.weekDay(p, w.sz, 2); await both(p, 2)
    K.fact('c2', 'desktop ' + tag, 'EP-4 row', await p.evaluate(() => document.querySelector('[data-r4="ep4"]').textContent.replace(/\s+/g, ' ')))
    await scrollTo(p, '[data-r4="ep4"]')
    const clip = await box(p, ['[data-r4="ep4"]', '[data-r4="iat3"]'], { pad: 14, left: await dayLeft(p, 2) })
    if (tag === 'new') await snap(p, clip, 'r4-c2-wk-new-today')
    await proposal(p, DAYSEL(2)); await mark(p, kind)
    await snap(p, clip, `r4-c2-wk-${tag}-a`); await clean(p)
    if (p.errs.length) K.log('ERRORS c2', tag, p.errs.join(' | '))
    await w.b.close()
  }
  /* View-only Sched, phone, as Hex (a member), AL1 out */
  {
    const w = await enter('p', 'r4-wed-al1', 'hex', 'x'); const p = w.p
    await viewDay(p, 2); await both(p, 2)
    K.fact('c2', 'phone', 'rows found', await p.evaluate(() => [...document.querySelectorAll('[data-r4]')].map(e => e.getAttribute('data-r4') + ': ' + e.textContent.replace(/\s+/g, ' ').trim())))
    await scrollTo(p, '[data-r4="ep4"]')
    const clip = await box(p, ['[data-r4="ep4"]', '[data-r4="iat3"]'], { pad: 14, left: await dayLeft(p, 2), minW: 370 })
    await snap(p, clip, 'r4-c2-view-new-today')
    await proposal(p, DAYSEL(2)); await mark(p, 'n')
    await snap(p, clip, 'r4-c2-view-new-a'); await clean(p)
    await w.b.close()
  }
  /* the Scheduler Board, desktop, AL1 out */
  {
    const w = await enter('d', 'r4-wed-al1'); const p = w.p
    await K.board(p, w.sz, 2)
    K.fact('c2', 'board', 'rows', [await bRow(p, 'sr:2.oft.0.label', 'ep4'), await bRow(p, 'sr:2.oft.1.label', 'iat3')])
    await scrollTo(p, '[data-r4="ep4"]')
    const clip = await box(p, ['[data-r4="ep4"] [data-bfld$=".label"]', '[data-r4="iat3"] .ppl'], { pad: 16, minW: 700 })
    await snap(p, clip, 'r4-c2-board-new-today')
    await proposal(p, '#schedBoard'); await mark(p, 'n')
    await snap(p, clip, 'r4-c2-board-new-a'); await clean(p)
    await w.b.close()
  }
}

/* ---------- card 3: the NAV-SYS TRIAL PREP row deleted in AL1 — Wednesday's Ground Programme, as Hex reads it ---------- */
if (want('c3')) {
  const w = await enter('p', 'r4-wed-al1', 'hex', 'x'); const p = w.p
  await viewDay(p, 2)
  const row = await wRow(p, 2, 'gr:2.0.prog', 'MAINT CONF @ ENG WING', 'maint')
  K.fact('c3', 'phone', 'the row left', row)
  if (!row) throw new Error('no MAINT CONF row on Wednesday, View-only')
  await scrollTo(p, '[data-r4="maint"]')
  const clip = await box(p, ['[data-r4="maint"]'], { pad: 60, left: await dayLeft(p, 2), minW: 370 })
  await snap(p, clip, 'r4-c3-view-today')
  await proposal(p, DAYSEL(2))
  await snap(p, clip, 'r4-c3-view-a')
  /* B: a thin line in AL1's colour under the row the deleted one followed */
  await p.evaluate(c => { const r = document.querySelector('[data-r4="maint"]'); if (getComputedStyle(r).position === 'static') r.style.position = 'relative'
    const g = document.createElement('span'); g.className = 'r4-gap'; g.style.setProperty('--qc', c); g.style.bottom = '-1px'; r.appendChild(g) }, await col(p, 1))
  await snap(p, clip, 'r4-c3-view-b'); await clean(p)
  await w.b.close()
}

/* ---------- card 6: Trident's jet's TPOD and 2 TKS taken off, the remark "1B: ACM-4" staying — Wednesday ---------- */
if (want('c6')) {
  /* the mark where the chips were: inside the jet's stores row if it is still drawn, else after the remark */
  const gone = (p, rmkSel, kind, c) => p.evaluate(([rmkSel, kind, c]) => {
    const r = [...document.querySelectorAll(rmkSel)].find(e => e.getBoundingClientRect().width); if (!r) throw new Error('gone: no ' + rmkSel)
    const cell = r.closest('.rmkcell,.sb-rcell,.sb-notes,.sbn,td') || r.parentElement
    /* the cell's own mark is taken off for the drawn frame: today it boxes the whole remark with an "ALn" tag, and the
       try-out (built for chips) would colour the stores button "C" in its place — neither is the card's proposal */
    cell.removeAttribute('data-alc'); cell.removeAttribute('data-aln'); cell.removeAttribute('title')
    /* the waiting state's dotted box sits on the remark box itself: off too (the new look draws no boxes) */
    for (const e of [r, ...cell.querySelectorAll('[data-aln],[data-alc]')]) if (!e.classList.contains('stchip')) { e.removeAttribute('data-aln'); e.removeAttribute('data-alc') }
    window.__r4cell = { cls: cell.className, outline: getComputedStyle(cell).outlineStyle + ' ' + getComputedStyle(cell).outlineColor, border: getComputedStyle(cell).borderStyle }
    cell.style.setProperty('outline', 'none', 'important'); cell.style.setProperty('box-shadow', 'none', 'important')
    const g = document.createElement('span'); g.className = 'r4-gone ' + kind; g.style.setProperty('--qc', c)
    const st = cell.querySelector('.stores')
    if (st) { st.insertBefore(g, st.firstChild); return 'in the stores row: ' + st.outerHTML.replace(/\s+/g, ' ').slice(0, 300) }
    r.insertAdjacentElement('afterend', g); return 'after the remark: ' + cell.outerHTML.replace(/\s+/g, ' ').slice(0, 300)
  }, [rmkSel, kind, c])
  /* the Scheduler Board, desktop: before, waiting, AL1 out, AL2 out (AL1 older) */
  for (const [store, kind, tag] of [['r4-wed-orig', null, 'before'], ['r4-wed-wait', 'w', 'wait'], ['r4-wed-al1', 'n', 'new'], ['r4-wed-al2', 'o', 'old']]) {
    const w = await enter('d', store); const p = w.p
    await K.board(p, w.sz, 2)
    const rm = '#schedBoard [data-bfld="fr:2.0.0.0"]'
    K.fact('c6', 'board ' + tag, 'the remark cell', await p.evaluate(s => { const r = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width); return r ? (r.closest('.sb-slot,div') || r).parentElement.outerHTML.replace(/\s+/g, ' ').slice(0, 700) : null }, rm))
    await p.evaluate(s => { const r = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width); r.setAttribute('data-r4', 'rmk'); r.scrollIntoView({ block: 'center' }) }, rm); await K.wait(p, 400)
    const rl = await p.evaluate(() => document.querySelector('[data-r4="rmk"]').getBoundingClientRect())
    const clip = await box(p, ['[data-r4="rmk"]'], { pad: 34, left: rl.left - 380, right: rl.right + 20 })
    if (tag === 'before' || tag === 'new') await snap(p, clip, `r4-c6-board-${tag}-today`)
    if (kind) {
      await proposal(p, '#schedBoard')
      K.fact('c6', 'board ' + tag, 'the mark went', await gone(p, '[data-r4="rmk"]', kind, await col(p, 1)))
      await snap(p, clip, `r4-c6-board-${tag}-a`); await clean(p)
      if (tag === 'new') await snap(p, clip, 'r4-c6-board-new-b')   // B: the new look with no mark where the chips were
    }
    await w.b.close()
  }
  /* View-only Sched, phone, as Hex: AL1 out */
  {
    const w = await enter('p', 'r4-wed-al1', 'hex', 'x'); const p = w.p
    await viewDay(p, 2)
    const ok = await p.evaluate(sel => { const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width)
      const r = [...d.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === '1B: ACM-4' && e.getBoundingClientRect().width)
      if (r) { r.setAttribute('data-r4', 'rmk'); r.scrollIntoView({ block: 'center' }) } return r ? (r.closest('.rmkcell') || r.parentElement).outerHTML.replace(/\s+/g, ' ').slice(0, 500) : null }, DAYSEL(2))
    K.fact('c6', 'phone', 'the remark cell', ok)
    if (ok) {
      await K.wait(p, 400)
      /* Trident's jet alone: the next jet's own stores label ("2 TKS") under the line read as the tanks still on (Fable) */
      const cr = await p.evaluate(() => { const c = document.querySelector('[data-r4="rmk"]').closest('.rmkcell').getBoundingClientRect(); return { top: c.top, bottom: c.bottom } })
      const dl = await dayLeft(p, 2)
      const clip = { x: Math.round(dl), y: Math.round(cr.top - 46), width: 370, height: Math.round(cr.bottom - cr.top + 52) }
      await snap(p, clip, 'r4-c6-view-new-today')
      await proposal(p, DAYSEL(2)); await gone(p, '[data-r4="rmk"]', 'n', await col(p, 1))
      await snap(p, clip, 'r4-c6-view-new-a'); await clean(p)
      await snap(p, clip, 'r4-c6-view-new-b')
    }
    await w.b.close()
  }
}

/* a changed word drawn as the new look draws any changed word: its amendment's colour, a solid line while newest */
const WORD_CSS = `.r4-w{color:var(--qc) !important;-webkit-text-fill-color:var(--qc) !important;text-decoration:underline solid var(--qc) !important;text-decoration-thickness:1px !important;text-underline-offset:2px !important;text-decoration-skip-ink:none !important}`

/* ---------- card 4: Kraken's overseas leave, filed after Thursday was published, once AL1 is out ---------- */
if (want('c4')) {
  /* View-only Sched, phone, as Hex: the APPOINTMENT row (its start changed in the same AL1) and Kraken's OL row */
  {
    const w = await enter('p', 'r4-thu-al1', 'hex', 'x'); const p = w.p
    await viewDay(p, 3)
    const got = await p.evaluate(sel => {
      const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width)
      const rows = [...d.querySelectorAll('.pl-row')].filter(r => r.getBoundingClientRect().width)
      const ol = rows.find(r => r.querySelector('.puck[title^="Cutter "]') && /^OL$/.test((r.querySelector('.nm') || {}).textContent?.trim() || ''))
      const ap = rows.find(r => (r.querySelector('.nm') || {}).textContent?.trim() === 'APPOINTMENT')
      if (ol) ol.setAttribute('data-r4', 'ol'); if (ap) ap.setAttribute('data-r4', 'appt')
      return { ol: ol && ol.outerHTML.replace(/\s+/g, ' ').slice(0, 600), appt: ap && ap.outerHTML.replace(/\s+/g, ' ').slice(0, 500) }
    }, DAYSEL(3))
    K.fact('c4', 'phone', 'rows', got)
    if (!got.ol || !got.appt) throw new Error('card 4: rows not found on View-only Thursday')
    await scrollTo(p, '[data-r4="ol"]')
    const clip = await box(p, ['[data-r4="appt"]', '[data-r4="ol"]'], { pad: 12, left: await dayLeft(p, 3), minW: 370 })
    await snap(p, clip, 'r4-c4-view-new-today')
    await proposal(p, DAYSEL(3), WORD_CSS)
    await p.evaluate(c => { const n = document.querySelector('[data-r4="ol"] .nm .ntx') || document.querySelector('[data-r4="ol"] .nm'); n.classList.add('r4-w'); n.style.setProperty('--qc', c) }, await col(p, 1))
    await snap(p, clip, 'r4-c4-view-new-a')
    await p.evaluate(() => document.querySelectorAll('.r4-w').forEach(e => e.classList.remove('r4-w')))
    await snap(p, clip, 'r4-c4-view-new-b')
    await w.b.close()
  }
  /* the Scheduler Board, desktop: the Unavailable list, AL1 out */
  {
    const w = await enter('d', 'r4-thu-al1'); const p = w.p
    await K.board(p, w.sz, 3)
    /* the request's row: an input row (.inprow) holding Cutter, its type box (.sbi-ty) reading OL */
    const got = await p.evaluate(() => {
      const row = [...document.querySelectorAll('#schedBoard .sb-arow.inprow')].find(r => r.getBoundingClientRect().width && r.querySelector('.puck[title^="Cutter "]'))
      const ty = row && row.querySelector('.sbi-ty')
      if (row && ty && ty.textContent.trim() === 'OL') { row.setAttribute('data-r4', 'olrow'); ty.setAttribute('data-r4', 'olt'); return row.outerHTML.replace(/\s+/g, ' ').slice(0, 700) }
      return null
    })
    K.fact('c4', 'board', 'Cutter OL row', got)
    if (await p.locator('[data-r4="olrow"]').count()) {
      await scrollTo(p, '[data-r4="olrow"]')
      const r = await p.evaluate(() => { const e = document.querySelector('[data-r4="olrow"]'), pr = e.parentElement.getBoundingClientRect(); return { l: pr.left, r: pr.right } })
      const clip = await box(p, ['[data-r4="olrow"]'], { pad: 40, left: r.l, right: Math.min(r.r, r.l + 900) })
      await K.markEl(p, '[data-r4="olrow"]', 'Cutter\'s request, AL1 out'); await snap(p, clip, 'r4-c4-board-new-today')
      const ink = await p.evaluate(() => getComputedStyle(document.querySelector('[data-r4="olt"]')).color)
      await proposal(p, '#schedBoard', WORD_CSS)
      await p.evaluate(c => { const e = document.querySelector('[data-r4="olt"]'); e.classList.add('r4-w'); e.style.setProperty('--qc', c) }, await col(p, 1))
      /* the box keeps its own letter colour (D2981): only the line under its words takes AL1's */
      await p.addStyleTag({ content: `#schedBoard [data-r4="olt"].r4-w{color:${ink} !important;-webkit-text-fill-color:${ink} !important}` })
      await snap(p, clip, 'r4-c4-board-new-a'); await K.unmark(p)
    }
    await w.b.close()
  }
}

/* ---------- card 5: wave 1's Traffic changed in AL1 — Monday ---------- */
if (want('c5')) {
  /* View-only Sched, phone, as Hex, AL1 out */
  {
    const w = await enter('p', 'r4-mon-al1', 'hex', 'x'); const p = w.p
    await viewDay(p, 0)
    const btn = await p.evaluate(sel => { const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const b = [...d.querySelectorAll('[data-air="0|0"],.airbtn')].find(e => e.getBoundingClientRect().width); if (b) { b.setAttribute('data-r4', 'tr'); b.scrollIntoView({ block: 'center' }) } return b ? b.outerHTML + ' in ' + b.parentElement.outerHTML.replace(/\s+/g, ' ').slice(0, 400) : null }, DAYSEL(0))
    K.fact('c5', 'phone', 'Traffic button on View-only', btn)
    if (btn) {
      await K.wait(p, 400)
      const clip = await box(p, ['[data-r4="tr"]'], { pad: 50, left: await dayLeft(p, 0), minW: 370 })
      await K.markEl(p, '[data-r4="tr"]', 'Traffic changed in AL1'); await snap(p, clip, 'r4-c5-view-today')
      await proposal(p, DAYSEL(0), WORD_CSS)
      await p.evaluate(c => { const e = document.querySelector('[data-r4="tr"]'); e.classList.add('r4-w'); e.style.setProperty('--qc', c) }, await col(p, 1))
      await snap(p, clip, 'r4-c5-view-a'); await K.unmark(p)
    }
    await w.b.close()
  }
  /* the Scheduler Board, desktop, looking back at AL1 while Monday is at AL2: today no button; A the word, marked */
  {
    const w = await enter('d', 'r4-mon-al2'); const p = w.p
    await K.board(p, w.sz, 0)
    const live = await p.evaluate(() => { const b = document.querySelector('#schedBoard [data-air="0|0"]'); if (!b) return null; const par = b.parentElement; const prev = b.previousElementSibling
      return { parent: par.className, prev: prev ? prev.outerHTML.replace(/\s+/g, ' ').slice(0, 200) : null, html: par.outerHTML.replace(/\s+/g, ' ').slice(0, 700) } })
    K.fact('c5', 'board live', 'Traffic button place', live)
    const v = await p.evaluate(() => (window.dayVersions(0) || []).map(v => v && (v.id ?? v.ver ?? v)).find(v => window.verLabel(v) === 'AL1'))
    await p.evaluate(v => window.setDayPreview(0, v), v); await K.wait(p, 900)
    /* the same place in the look back: the wave's own head, found by the class the live button's parent wears */
    const back = await p.evaluate(cls => {
      const sel = '#schedBoard .' + cls.trim().split(/\s+/).join('.')
      const h = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width)
      if (!h) return null
      h.setAttribute('data-r4', 'whead'); return h.outerHTML.replace(/\s+/g, ' ').slice(0, 700)
    }, live ? live.parent : 'sb-wh')
    K.fact('c5', 'board back', 'wave head in look back', back)
    if (back) {
      await scrollTo(p, '[data-r4="whead"]')
      const hl = await p.evaluate(() => document.querySelector('[data-r4="whead"]').getBoundingClientRect().left)
      const clip = await box(p, ['[data-r4="whead"] select'], { pad: 24, left: hl, right: hl + 620 })
      await snap(p, clip, 'r4-c5-board-back-today')
      await proposal(p, '#schedBoard', WORD_CSS + `.r4-trw{font:inherit;font-size:12px;font-weight:600;margin-left:10px;padding:2px 6px}`)
      await p.evaluate(c => { const h = document.querySelector('[data-r4="whead"]'); const s = document.createElement('span'); s.className = 'r4-trw r4-w r4-gone-x'; s.style.setProperty('--qc', c); s.textContent = 'Traffic'; h.appendChild(s) }, await col(p, 1))
      await snap(p, clip, 'r4-c5-board-back-a'); await K.unmark(p)
      await p.evaluate(() => document.querySelectorAll('.r4-trw').forEach(e => e.remove()))
    }
    await w.b.close()
  }
}

/* ---------- card 7: the hover line on Edit Schedule, Friday at AL6 (desktop): the SDO desk's start changed in AL2, the SXO
   desk's start in AL6, the SDO desk's end unchanged ---------- */
if (want('c7')) {
  const w = await enter('d', 'r4-fri'); const p = w.p
  await K.weekDay(p, w.sz, 4)
  const T = { al2: '[data-txt="dr:4.0.0.str"]', al6: '[data-txt="dr:4.0.1.str"]', none: '[data-txt="dr:4.0.0.end"]' }
  K.fact('c7', 'desktop', 'the three times', await p.evaluate(T => Object.fromEntries(Object.entries(T).map(([k, s]) => { const e = document.querySelector(s); return [k, e ? e.textContent.trim() + ' ' + (e.getAttribute('data-alc') || e.getAttribute('data-aln') || '-') : null] })), T))
  await wRow(p, 4, 'dr:4.0.0.role', 'SDO', 'sdo'); await wRow(p, 4, 'dr:4.0.1.role', 'SXO', 'sxo')
  await scrollTo(p, '[data-r4="sdo"]')
  const clip = await box(p, ['[data-r4="sdo"]', '[data-r4="sxo"]'], { pad: 14, left: await dayLeft(p, 4) })
  await proposal(p, DAYSEL(4))
  await snap(p, clip, 'r4-c7-rest-a')
  for (const k of ['al2', 'al6', 'none']) {
    await p.hover(T[k]); await K.wait(p, 300); await relook(p, DAYSEL(4))
    await snap(p, clip, `r4-c7-hover-${k}-a`)
  }
  /* B: on words that wear an amendment's colour, the hover keeps its faint tint and loses its line */
  await p.addStyleTag({ content: `.txed[data-alc]:hover,.txed[data-aln]:hover{box-shadow:none !important}` })
  await p.hover(T.al2); await K.wait(p, 300); await relook(p, DAYSEL(4))
  await snap(p, clip, 'r4-c7-hover-al2-b')
  await p.mouse.move(5, 5)
  await w.b.close()
}

/* ---------- card 8: the "Publish AL7" button — Friday at AL6 with one change waiting ---------- */
if (want('c8')) {
  const w = await enter('d', 'r4-fri'); const p = w.p
  await K.weekDay(p, w.sz, 4)
  const pub = `${DAYSEL(4)} [data-alpub="4"]`
  K.fact('c8', 'desktop', 'the button', await p.evaluate(s => { const b = document.querySelector(s); return b ? { text: b.textContent.trim(), color: getComputedStyle(b).color, bg: getComputedStyle(b).backgroundColor, border: getComputedStyle(b).borderColor, near: b.parentElement.outerHTML.replace(/\s+/g, ' ').slice(0, 600) } : null }, pub))
  await scrollTo(p, pub)
  const head = await p.evaluate(s => { const b = document.querySelector(s); const h = b.closest('.day-head,.dhead,header') || b.parentElement; h.setAttribute('data-r4', 'head'); return h.className }, pub)
  K.fact('c8', 'desktop', 'head', head)
  const clip = await box(p, ['[data-r4="head"]', pub], { pad: 12, left: await dayLeft(p, 4) })
  await proposal(p, DAYSEL(4))
  await snap(p, clip, 'r4-c8-week-a')
  /* B: its words and its edge in AL7's pink */
  await p.addStyleTag({ content: `${pub}{color:var(--alx7) !important;border-color:var(--alx7) !important}` })
  await snap(p, clip, 'r4-c8-week-b')
  /* the Scheduler Board's own Publish button */
  await K.board(p, w.sz, 4)
  const bp = await p.evaluate(() => { const b = [...document.querySelectorAll('#schedBoard button')].find(b => /publish al7/i.test(b.textContent) && b.getBoundingClientRect().width); if (b) { b.setAttribute('data-r4', 'bpub'); b.scrollIntoView({ block: 'center' }) } return b ? b.outerHTML.slice(0, 300) + ' | ' + b.parentElement.className : null })
  K.fact('c8', 'board', 'the button', bp)
  if (bp) {
    await K.wait(p, 400)
    const bl = await p.evaluate(() => document.querySelector('[data-r4="bpub"]').parentElement.getBoundingClientRect())
    const br = await p.evaluate(() => document.querySelector('[data-r4="bpub"]').getBoundingClientRect())
    const c2 = await box(p, ['[data-r4="bpub"]'], { pad: 14, left: Math.max(bl.left, br.left - 420), right: Math.min(bl.right, br.right + 160) })
    await p.addStyleTag({ content: `#schedBoard [data-r4="bpub"].r4-b7{color:var(--alx7) !important;border-color:var(--alx7) !important}` })
    await proposal(p, '#schedBoard')
    await snap(p, c2, 'r4-c8-board-a')
    await p.evaluate(() => document.querySelector('[data-r4="bpub"]').classList.add('r4-b7'))
    await snap(p, c2, 'r4-c8-board-b')
  }
  await w.b.close()
}

/* ---------- the "say if wrong" lines: 4.9 an emptied time on a row with nobody on it (Edit Schedule), 4.10 the board's OIL
   view, 4.11 an emptied remark's grey hint on the board ---------- */
if (want('c9')) {
  const w = await enter('d', 'r4-wed-al1'); const p = w.p
  await K.weekDay(p, w.sz, 2)
  K.fact('c9', 'desktop', 'BRIEF row', await wRow(p, 2, 'sr:2.amt.0.label', 'BRIEF', 'brief'))
  await scrollTo(p, '[data-r4="brief"]')
  const clip = await box(p, ['[data-r4="brief"]'], { pad: 30, left: await dayLeft(p, 2) })
  await snap(p, clip, 'r4-c9-wk-today')
  await proposal(p, DAYSEL(2), `.r4-nodash::before{content:none !important}`)
  await p.evaluate(c => { const e = document.querySelector('[data-r4="brief"] [data-txt="sr:2.amt.0.str"]'); e.classList.add('r4-nodash'); const g = document.createElement('span'); g.className = 'r4-gone n'; g.style.setProperty('--qc', c); g.style.margin = '0'; e.appendChild(g) }, await col(p, 1))
  await snap(p, clip, 'r4-c9-wk-a'); await clean(p)
  await w.b.close()
}
if (want('c10')) {
  /* Saturday at AL1 (the SDO desk's start changed), the board switched to its OIL view by its own "OIL Earn" button */
  const w = await enter('d', 'r4-sat-al1'); const p = w.p
  await K.board(p, w.sz, 5)
  await bRow(p, 'dr:5.0.0.role', 'sdo')
  await scrollTo(p, '[data-r4="sdo"]')
  let clip = await box(p, ['[data-r4="sdo"] [data-bfld$=".role"]', '[data-r4="sdo"] .ppl'], { pad: 30, minW: 700 })
  await snap(p, clip, 'r4-c10-board-edit-today')
  /* the board's "OIL Earn" button sits in its day bar, folded out of sight at this width: pressed by its own click handler */
  const b = p.locator('#schedBoard [data-oilmode="5"]').first()
  K.fact('c10', 'board', 'OIL switch', await b.count() ? await b.evaluate(e => ({ html: e.outerHTML.slice(0, 120), shown: e.getBoundingClientRect().width > 0, bar: (e.closest('[class]') || e).parentElement.className })) : null)
  if (await b.count()) {
    await b.evaluate(e => e.click()); await K.wait(p, 900)
    K.fact('c10', 'board', 'OIL view on', await p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-oilmode="5"]')].map(e => e.textContent.trim())))
    /* the OIL view draws the desk again, without its typing boxes: found by its words */
    K.fact('c10', 'board OIL', 'SDO row', await p.evaluate(() => {
      const e = [...document.querySelectorAll('#schedBoard *')].find(e => e.getBoundingClientRect().width && (e.value === 'SDO' || (e.children.length === 0 && e.textContent.trim() === 'SDO')))
      if (!e) return null; const r = e.closest('.sb-arow,.sb-row,.pl-row,tr') || e.parentElement; r.setAttribute('data-r4', 'sdo'); return r.outerHTML.replace(/\s+/g, ' ').slice(0, 500)
    }))
    await scrollTo(p, '[data-r4="sdo"]')
    clip = await box(p, ['[data-r4="sdo"]'], { pad: 30, minW: 700 })
    K.fact('c10', 'board OIL', 'SDO start', await p.evaluate(() => { const e = document.querySelector('#schedBoard [data-bfld="dr:5.0.0.str"]'); return e ? { v: e.value, alc: e.getAttribute('data-alc'), cls: e.className } : null }))
    await snap(p, clip, 'r4-c10-board-oil-today')
    await proposal(p, '#schedBoard')
    await snap(p, clip, 'r4-c10-board-oil-a')
  }
  await w.b.close()
}
if (want('c11')) {
  const w = await enter('d', 'r4-wed-al1'); const p = w.p
  await K.board(p, w.sz, 2)
  const rm = '#schedBoard [data-bfld="fr:2.0.0.1"]'
  K.fact('c11', 'board', 'the emptied remark', await p.evaluate(s => { const r = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width); if (!r) return null; r.setAttribute('data-r4', 'rmk2'); r.scrollIntoView({ block: 'center' }); return { value: r.value, ph: r.placeholder, cell: (r.closest('.sb-rcell') || r.parentElement).outerHTML.replace(/\s+/g, ' ').slice(0, 400) } }, rm)); await K.wait(p, 400)
  const rl = await p.evaluate(() => document.querySelector('[data-r4="rmk2"]').getBoundingClientRect())
  const clip = await box(p, ['[data-r4="rmk2"]'], { pad: 30, left: rl.left - 380, right: rl.right + 20 })
  await snap(p, clip, 'r4-c11-board-today')
  await proposal(p, '#schedBoard')
  /* the short line under where the words began, laid over the box; the grey "Remarks" hint stays */
  await p.evaluate(c => {
    const t = document.querySelector('[data-r4="rmk2"]'), cell = t.closest('.sb-rcell') || t.parentElement
    /* today's marks on the box (and the try-out's own line across its width, which his ruling replaced with words-only lines)
       come off for the drawn frame, so the hint stays its own grey; the jet above's stores cell likewise (card 4.6's case) */
    for (const e of [cell, t]) { e.removeAttribute('data-alc'); e.removeAttribute('data-aln'); e.removeAttribute('title') }
    const up = document.querySelector('#schedBoard [data-bfld="fr:2.0.0.0"]'); const upc = up && (up.closest('.sb-rcell') || up.parentElement)
    if (upc) { upc.removeAttribute('data-alc'); upc.removeAttribute('data-aln') }
    if (getComputedStyle(cell).position === 'static') cell.style.position = 'relative'
    const tr = t.getBoundingClientRect(), cr = cell.getBoundingClientRect(), cs = getComputedStyle(t)
    const g = document.createElement('span'); g.className = 'r4-gone n'; g.style.setProperty('--qc', c)
    Object.assign(g.style, { position: 'absolute', margin: '0', left: (tr.left - cr.left + parseFloat(cs.paddingLeft)) + 'px', top: (tr.top - cr.top + tr.height / 2 - 2) + 'px' })
    cell.appendChild(g)
  }, await col(p, 1))
  await snap(p, clip, 'r4-c11-board-a'); await clean(p)
  await w.b.close()
}

/* the facts read off the screen go to the scratch folder, never the kit's own picture folder */
const { writeFileSync } = await import('node:fs')
writeFileSync(path.join(K.STATE, 'facts-r4-' + (only.join('-') || 'all') + '.json'), JSON.stringify(K.facts, null, 1))
