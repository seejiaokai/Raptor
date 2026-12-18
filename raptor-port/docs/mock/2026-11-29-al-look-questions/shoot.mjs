/* [AL-LOOK]'s questions page (chat 221, 29 Nov 26): the pictures. Every "today" frame is the app as it draws itself after
   staging through its own controls (stage.mjs here; the colours try-out's stage2.mjs for the busy Monday). Every "A"
   frame is the same screen with ONE transform: the colours try-out's own proposed rules (../2026-11-26-al-colours/src/
   looks.css and looks.js, set to his pick: look C, puck "mix", his seven colours, underline mode 3) laid over the app's
   markup — plus, where a card asks about a case the try-out never drew, one small named rule (Q2/Q3: which marks count
   as older; Q5: the emptied remark's line; Q6: the request's line inside its tag; Q7: the Traffic word). Nothing here
   builds. Run from raptor-port/ against a preview of today's build:
     GW_URL=http://localhost:4817/ GW_STATE=<the folder both stage scripts wrote> node docs/mock/2026-11-29-al-look-questions/shoot.mjs */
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

/* the visible day `di` on the page in view */
const DAYSEL = di => `:is(#eWeek,#vWeek) section.day[data-day="${di}"]`
/* the union box of the first visible match of each selector (scoped inside the day where asked), padded, kept on screen */
async function box(p, sels, { pad = 10, minW = 0, left = null } = {}) {
  return p.evaluate(([sels, pad, minW, left]) => {
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
    for (const s of sels) {
      const e = [...document.querySelectorAll(s)].filter(vis)[0]; if (!e) throw new Error('box: nothing visible for ' + s)
      const r = e.getBoundingClientRect(); x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom)
    }
    if (left != null) x0 = Math.min(x0, left)
    if (x1 - x0 < minW) x1 = x0 + minW
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(innerWidth, x1 + pad); y1 = Math.min(innerHeight, y1 + pad)
    return { x: Math.round(x0), y: Math.round(y0), width: Math.round(x1 - x0), height: Math.round(y1 - y0) }
  }, [sels, pad, minW, left])
}
async function snap(p, clip, name) {
  await K.placeTags(p)
  await p.evaluate(() => { const t = document.getElementById('toastEl'); if (t) t.style.visibility = 'hidden' })
  await p.screenshot({ path: path.join(IMG, name + '.png'), clip })
  K.log('picture', name, JSON.stringify(clip))
}
/* the page's own mark where a ring ON the element would cover what the card is about (a puck's corner tag, the tag under a
   time): a pink box laid over the still screen, round the element's TEXT (a range, not its box) or round its box, padded */
async function ring(p, sel, { text = false, pad = 3 } = {}) {
  await p.evaluate(([sel, text, pad]) => {
    const e = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)
    if (!e) throw new Error('ring: nothing visible for ' + sel)
    let r = e.getBoundingClientRect()
    if (text) { const t = [...e.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); const rg = document.createRange(); rg.selectNodeContents(t || e); r = rg.getBoundingClientRect() }
    const d = document.createElement('div'); d.className = 'q-ring'
    Object.assign(d.style, { position: 'fixed', left: (r.left - pad) + 'px', top: (r.top - pad) + 'px', width: (r.width + 2 * pad) + 'px', height: (r.height + 2 * pad) + 'px',
      border: '2px solid #ff2d95', borderRadius: '5px', boxSizing: 'border-box', zIndex: 2147483646, pointerEvents: 'none' })
    document.body.appendChild(d)
  }, [sel, text, pad])
}
const ringsClear = p => p.evaluate(() => document.querySelectorAll('.q-ring').forEach(e => e.remove()))
async function proposal(p, di, extraCss = '') {
  await p.addStyleTag({ content: LOOKS_CSS + '\n' + extraCss })
  await p.addScriptTag({ content: LOOKS_JS })
  await relook(p, di)
}
/* re-applied just before each picture: a repaint wipes the classes */
const relook = (p, di, fix = null) => p.evaluate(([sel, fix]) => {
  const day = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width > 0)
  window.ALX.palette(window.ALX.HIS)
  window.ALX.look(document.documentElement, { look: 'c', puck: 'mix' })
  window.ALX.underline(day, '3')
  if (fix === 'key') {           // the "Changed in" line, from the marks the day shows; underline again so older entries lose their line
    window.ALX.key(day); window.ALX.underline(day, '3')
  }
  if (fix === 'none-newest') {   // Q2 A / Q3 A: the day's newest (AL3) left no mark, so every mark out is older
    day.querySelectorAll('[data-alc]:not(.verchip):not(.seat):not(.alx-k)').forEach(e => e.classList.add('alx-nl'))
    day.querySelectorAll('.seat[data-alc]').forEach(e => e.classList.add('alx-old'))
    day.querySelectorAll('.alx-k[data-alc]').forEach(e => { if (+e.getAttribute('data-alc') < 3) e.classList.add('alx-nl') })   // the key: only AL3 lined
  }
  if (fix === 'key-al3') {       // Q3 A: the key names AL3 too, underlined as the newest; the others colour only
    const k = window.ALX.key(day)
    if (k) {
      k.querySelectorAll('.alx-k').forEach(e => e.classList.add('alx-nl'))
      const s = document.createElement('span'); s.className = 'alx-k'; s.setAttribute('data-alc', '3'); s.textContent = 'AL3'; k.appendChild(s)
    }
  }
  if (fix === 'empty') {         // Q5 A: an emptied, marked place keeps a short line of its kind
    day.querySelectorAll('[data-aln],[data-alc]').forEach(e => { if (!e.classList.contains('seat') && !e.classList.contains('verchip') && !e.textContent.trim() && !/INPUT|TEXTAREA/.test(e.tagName)) e.classList.add('q5-empty') })
  }
  return !!day
}, [DAYSEL(di), fix])

/* ---------- desktop, the busy Monday (AL6 out, AL7 waiting) ---------- */
if (want('q1')) {
  const w = await K.world('d', ST('cx-waiting')); const p = w.p
  await K.signIn(p); await K.weekDay(p, w.sz, 0)
  const vers = await p.evaluate(() => (window.dayVersions(0) || []).map(v => ({ v: v && (v.id ?? v.ver ?? v), label: window.verLabel(v && (v.id ?? v.ver ?? v)) })))
  K.log('Monday versions', JSON.stringify(vers))
  const al3 = vers.find(x => x.label === 'AL3'); if (!al3) throw new Error('no AL3 version on Monday')
  await p.evaluate(v => window.setDayPreview(0, v), al3.v); await K.wait(p, 900)
  K.fact('q1', 'desktop', 'bar', await p.evaluate(() => { const b = [...document.querySelectorAll('#eWeek section.day[data-day="0"] .dprev-bar')].find(e => e.getBoundingClientRect().width); return b ? K_clean(b.textContent) : null; function K_clean(s) { return String(s).replace(/\s+/g, ' ').trim() } }))
  const day = DAYSEL(0)
  const clip = await p.evaluate(sel => { const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const r = d.getBoundingClientRect(); return { x: Math.max(0, Math.round(r.left) - 4), y: Math.max(0, Math.round(r.top) - 4), width: Math.round(Math.min(r.width + 8, innerWidth - r.left)), height: Math.round(Math.min(560, innerHeight - r.top)) } }, day)
  await K.markEl(p, `${day} .dprev-bar`, 'Looking at AL3')
  await snap(p, clip, 'q1-today')
  await K.unmark(p)
  await proposal(p, 0)
  await K.markEl(p, `${day} .dprev-bar`, 'Looking at AL3')
  await relook(p, 0, 'key')
  /* the bar's own AL3 word takes AL3's new colour too (the app sets it from the old list, inline) */
  await p.evaluate(() => document.querySelectorAll('.dprev-bar[style*="--alc"]').forEach(b => b.style.setProperty('--alc', 'var(--alx3)')))
  await snap(p, clip, 'q1-a')
  if (p.errs.length) K.log('ERRORS q1', p.errs.join(' | '))
  await w.b.close()
}

/* ---------- phone, the busy Monday: an older puck and a newest one, nearest each other ---------- */
if (want('q4')) {
  const w = await K.world('p', ST('cx-waiting')); const p = w.p
  await K.signIn(p); await K.weekDay(p, w.sz, 0)
  const pair = await p.evaluate(sel => {
    const day = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width)
    const a = [...day.querySelectorAll('.seat[data-alc="3"]')], b = [...day.querySelectorAll('.seat[data-alc="6"]')]
    let best = null
    for (const x of a) for (const y of b) { const d = Math.abs(x.getBoundingClientRect().top - y.getBoundingClientRect().top); if (!best || d < best.d) best = { d, x, y } }
    if (!best) return null
    best.x.setAttribute('data-q4', 'old'); best.y.setAttribute('data-q4', 'new')
    best.x.scrollIntoView({ block: 'center' })
    return best.d
  }, DAYSEL(0))
  if (pair == null) throw new Error('no AL3 / AL6 puck pair on Monday')
  K.log('q4 pair distance', pair); await K.wait(p, 600)
  const clip = await box(p, ['[data-q4="old"]', '[data-q4="new"]'], { pad: 70, minW: 300 })
  /* Ridge's puck, waiting as AL7, named in the caption */
  K.fact('q4', 'phone', 'waiting puck named', await p.evaluate(sel => { const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const e = [...d.querySelectorAll('.seat[data-aln]')].find(e => /Ridge/.test(e.textContent) && e.getBoundingClientRect().width); if (e) e.setAttribute('data-q4', 'wait'); return e ? e.getAttribute('data-aln') : null }, DAYSEL(0)))
  /* no label on a puck: the ring stands 7px out, clear of the corner mark, and the puck's own name says who it is */
  const rings = async () => { await ringsClear(p); for (const k of ['old', 'new', 'wait']) if (await p.locator(`[data-q4="${k}"]`).count()) await ring(p, `[data-q4="${k}"]`, { pad: 7 }) }
  await rings(); await snap(p, clip, 'q4-today')
  await ringsClear(p)
  await proposal(p, 0)
  await relook(p, 0); await rings()
  await snap(p, clip, 'q4-a')
  if (p.errs.length) K.log('ERRORS q4', p.errs.join(' | '))
  await w.b.close()
}

/* ---------- desktop, the new week: Q6 the board's Unavailable row, Q7 the Traffic button ---------- */
if (want('q6') || want('q7')) {
  let w = await K.world('d', ST('q-state')); let p = w.p
  await K.signIn(p)
  if (want('q7')) {
    await K.weekDay(p, w.sz, 2)
    const btn = `${DAYSEL(2)} [data-air="2|0"]`
    await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), btn); await K.wait(p, 500)
    K.fact('q7', 'desktop', 'pending on Wednesday', await p.evaluate(() => window.pendCount()))
    const left = await p.evaluate(s => document.querySelector(s).getBoundingClientRect().left, DAYSEL(2))
    const clip = await box(p, [btn], { pad: 26, left })
    await K.markEl(p, btn, 'Traffic changed')
    await snap(p, clip, 'q7-today')
    await K.unmark(p)
    await proposal(p, 2, `${btn}{color:var(--alx1) !important;text-decoration:underline dotted var(--alx1) !important;text-decoration-thickness:1px !important;text-underline-offset:0 !important;text-decoration-skip-ink:none !important}`)
    await K.markEl(p, btn, 'Traffic changed'); await relook(p, 2)
    await snap(p, clip, 'q7-a')
  }
  if (want('q6')) {
    if (want('q7')) { await w.b.close(); w = await K.world('d', ST('q-state')); p = w.p; await K.signIn(p) }
    await K.board(p, w.sz, 3)
    const tag = '#schedBoard [data-alp][data-aln]'
    K.fact('q6', 'desktop', 'waiting request tags on the board', await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.getBoundingClientRect().width).map(e => e.textContent.trim()), tag))
    await p.evaluate(s => [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width).scrollIntoView({ block: 'center' }), tag); await K.wait(p, 500)
    /* the ring goes round the request's whole row, so the tag's own dotted edge stays in sight */
    await p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width); (e.closest('.sbi-row') || e.parentElement).setAttribute('data-q6', 'row') }, tag)
    /* wide enough to show whose request it is, and the Unavailable heading above it */
    const row = await p.evaluate(() => {
      const rw = document.querySelector('[data-q6="row"]'), r = rw.getBoundingClientRect()
      const heads = [...document.querySelectorAll('#schedBoard *')].filter(e => e.children.length === 0 && /^unavailable$/i.test(e.textContent.trim()) && e.getBoundingClientRect().width && e.getBoundingClientRect().bottom <= r.top + 1)
      const h = heads.sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0]
      const panel = rw.parentElement.getBoundingClientRect()
      const top = h ? h.getBoundingClientRect().top : r.top - 34
      const x0 = Math.max(0, Math.min(panel.left, r.left) - 12), x1 = Math.min(innerWidth, Math.max(panel.right, r.right) + 12)
      return { x: Math.round(x0), y: Math.max(0, Math.round(top) - 12), width: Math.round(Math.min(x1 - x0, 900)), height: Math.round(r.bottom - top + 30) }
    })
    K.fact('q6', 'desktop', 'the row', await p.evaluate(() => document.querySelector('[data-q6="row"]').parentElement.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
    await K.markEl(p, '[data-q6="row"]', 'Request waiting')
    await snap(p, row, 'q6-today')
    await K.unmark(p)
    /* the tag keeps its own letter colour (the recommendation: its own colours, only the line added) */
    const ink = await p.evaluate(s => getComputedStyle([...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width)).color, tag)
    K.fact('q6', 'desktop', 'tag letter colour kept', ink)
    await proposal(p, 3, `html.alx-c #schedBoard [data-alp][data-aln].sbi-ty{color:${ink} !important;-webkit-text-fill-color:${ink} !important}
#schedBoard [data-alp][data-aln]{outline:none !important}`)
    await K.markEl(p, '[data-q6="row"]', 'Request waiting')
    /* his D2977 (30 Nov 26): on the board the line runs only under the words, never the box's whole width. The request's
       box is a button, so the try-out's own word line (the week's: 1px, dotted while waiting) already runs under "OL";
       the box-wide line chat 221 laid inside it is dropped, not shortened. Checked: the line is the words' own underline. */
    K.fact('q6', 'desktop', 'line under the words', await p.evaluate(s => {
      const e = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width), cs = getComputedStyle(e)
      return { tag: e.tagName, words: e.textContent.trim(), line: cs.textDecorationLine + ' ' + cs.textDecorationStyle, boxLine: cs.backgroundImage }
    }, tag))
    await snap(p, row, 'q6-a')
  }
  if (p.errs.length) K.log('ERRORS q6/q7', p.errs.join(' | '))
  await w.b.close()
}

/* ---------- phone, the new week: Q5 the cleared remark (admin), Q2 and Q3 Monday as a member sees it ---------- */
if (want('q5') || want('q2') || want('q3')) {
  const w = await K.world('p', ST('q-state')); const p = w.p
  await K.signIn(p)
  if (want('q5') || want('q2') || want('q3')) {
    await K.switchUser(p, 'hex', 'x')
    await K.go(p, 'viewsched')
  }
  if (want('q5')) {
    /* Tuesday, AL1 out: the remark it cleared, as a member reads the issued day */
    await p.evaluate(() => { const d = [...document.querySelectorAll('#vWeek section.day[data-day="1"]')].find(e => e.getBoundingClientRect().width); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }); await K.wait(p, 700)
    const tagQ5 = (scroll) => p.evaluate(([sel, scroll]) => {
      const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width)
      const e = [...d.querySelectorAll('[data-alc]:not(.verchip):not(.seat)')].find(e => !e.textContent.trim() && e.getBoundingClientRect().width)
      if (!e) return null
      e.setAttribute('data-q5', 'empty'); if (scroll) e.scrollIntoView({ block: 'center' })
      const a = getComputedStyle(e, '::after'), cs = getComputedStyle(e)
      return { tag: e.tagName, cls: e.className, alc: e.getAttribute('data-alc'), after: a.content, outline: cs.outlineStyle, w: e.getBoundingClientRect().width, row: (e.closest('tr,.form,.row') || e.parentElement).textContent.replace(/\s+/g, ' ').trim().slice(0, 120) }
    }, [DAYSEL(1), scroll])
    const found = await tagQ5(true)
    K.fact('q5', 'phone', 'the cleared remark on the issued Tuesday', found)
    if (!found) throw new Error('no emptied, marked place on Tuesday as a member sees it')
    await K.wait(p, 500)
    const left = await p.evaluate(s => Math.max(0, [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width).getBoundingClientRect().left), DAYSEL(1))
    const clip = await box(p, ['[data-q5="empty"]'], { pad: 50, left, minW: 370 })
    await K.markEl(p, '[data-q5="empty"]', 'Remark cleared in AL1')
    await snap(p, clip, 'q5-today')
    await K.unmark(p)
    await proposal(p, 1, `html.alx-c :is(#vWeek,#eWeek) .q5-empty.q5-empty.q5-empty:is([data-alc],[data-aln])::after{content:'\\2007\\2007\\2007\\2007\\2007\\2007' !important;display:inline !important;color:transparent !important;-webkit-text-fill-color:transparent;text-decoration:underline dotted var(--alc) !important;text-decoration-thickness:1px !important;text-underline-offset:0 !important;text-decoration-skip-ink:none !important;white-space:pre;outline:none !important;border:0 !important;background:none !important;padding:0 !important;font:inherit !important}
html.alx-c :is(#vWeek,#eWeek) .q5-empty.q5-empty.q5-empty[data-alc]:not(.alx-nl)::after{text-decoration-style:solid !important}`)
    await relook(p, 1, 'empty'); await tagQ5(false)
    await K.markEl(p, '[data-q5="empty"]', 'Remark cleared in AL1')
    await snap(p, clip, 'q5-a')
  }
  if (want('q2') || want('q3')) {
    K.fact('q2', 'phone', 'signed in as', await p.evaluate(() => ({ me: window.raptorMe && window.raptorMe(), role: window.raptorRole && window.raptorRole() })))
    await p.evaluate(() => { const d = [...document.querySelectorAll('#vWeek section.day[data-day="0"]')].find(e => e.getBoundingClientRect().width); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }); await K.wait(p, 700)
    const day = DAYSEL(0)
    /* ONE transform for Q2: the Common Programme and the warning bar are HIDDEN (never removed) so the first wave, where
       AL1's and AL2's changes are, sits under the day's head in one picture */
    K.fact('q2', 'phone', 'hidden for the picture', await p.evaluate(sel => {
      const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width), hid = []
      const h = [...d.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim().toUpperCase() === 'COMMON PROGRAMME')
      let c = h; while (c && c.parentElement && !/WAVE 1/i.test(c.parentElement.textContent)) c = c.parentElement
      if (c && c !== d) { c.style.display = 'none'; hid.push('Common Programme: ' + c.className) }
      const wb = [...d.querySelectorAll('*')].find(e => /issues/.test(e.textContent) && /warnings/.test(e.textContent) && e.getBoundingClientRect().height < 80 && e.getBoundingClientRect().height > 20)
      if (wb) { wb.style.display = 'none'; hid.push('warning bar: ' + wb.className) }
      return hid
    }, day))
    await K.wait(p, 300)
    K.fact('q2', 'phone', 'Monday marks as a member sees them', await p.evaluate(sel => { const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const o = {}; d.querySelectorAll('[data-alc],[data-aln]').forEach(e => { const k = (e.classList.contains('verchip') ? 'tag ' : e.classList.contains('seat') ? 'puck ' : 'words ') + (e.getAttribute('data-alc') || 'w' + e.getAttribute('data-aln')); o[k] = (o[k] || 0) + 1 }); return o }, day))
    /* from the day's head to the first marked thing below it */
    const clip = await p.evaluate(sel => {
      const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const r = d.getBoundingClientRect()
      const marks = [...d.querySelectorAll('[data-alc]:not(.verchip)')].filter(e => e.getBoundingClientRect().width)
      const bottom = Math.max(...marks.map(e => e.getBoundingClientRect().bottom), r.top + 300)
      return { x: Math.max(0, Math.round(r.left)), y: Math.max(0, Math.round(r.top)), width: Math.round(Math.min(r.width, innerWidth - Math.max(0, r.left))), height: Math.round(Math.min(bottom + 16 - r.top, innerHeight - r.top)) }
    }, day)
    /* AL2's two changes ringed the same way in both pictures: Nomad's puck by its box, the 13:35 take-off by its TEXT only
       (a ring on the time's box took in the tag under it and ran through the landing time below) */
    const mk = async () => { await ringsClear(p); await K.markEl(p, `${day} .verchip`, 'Day at AL3'); await ring(p, `${day} .seat[data-alc="2"]`, { pad: 4 }); await ring(p, `${day} [data-alc="2"]:not(.verchip):not(.seat):not(.alx-k)`, { text: true, pad: 3 }) }
    await mk(); await snap(p, clip, 'q2-today')
    await K.unmark(p); await ringsClear(p)
    if (want('q2')) {
      /* with the "Changed in" line as Q3's A draws it; the line pushes the wave down, so the crop is measured again */
      /* key first: its AL3 entry makes AL3 the newest the underline rule sees; then every mark out is older */
      await proposal(p, 0); await relook(p, 0, 'key-al3'); await relook(p, 0, 'none-newest')
      const clip2 = await p.evaluate(sel => {
        const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const r = d.getBoundingClientRect()
        const marks = [...d.querySelectorAll('[data-alc]:not(.verchip):not(.alx-k)')].filter(e => e.getBoundingClientRect().width)
        const bottom = Math.max(...marks.map(e => e.getBoundingClientRect().bottom), r.top + 300)
        return { x: Math.max(0, Math.round(r.left)), y: Math.max(0, Math.round(r.top)), width: Math.round(Math.min(r.width, innerWidth - Math.max(0, r.left))), height: Math.round(Math.min(bottom + 16 - r.top, innerHeight - r.top)) }
      }, day)
      await mk(); await snap(p, clip2, 'q2-a')
    }
    if (want('q3')) {
      if (!want('q2')) await proposal(p, 0)
      await K.unmark(p); await relook(p, 0, 'none-newest'); await relook(p, 0, 'key-al3')
      const kclip = await p.evaluate(sel => { const d = [...document.querySelectorAll(sel)].find(e => e.getBoundingClientRect().width); const k = d.querySelector('.alx-key'); const r = d.getBoundingClientRect(), kr = k.getBoundingClientRect(); return { x: Math.max(0, Math.round(r.left)), y: Math.max(0, Math.round(r.top)), width: Math.round(Math.min(r.width, innerWidth)), height: Math.round(kr.bottom - r.top + 70) } }, day)
      await K.markEl(p, `${day} .alx-key`, 'New line')
      await snap(p, kclip, 'q3-a')
    }
  }
  if (p.errs.length) K.log('ERRORS q2/q3/q5', p.errs.join(' | '))
  await w.b.close()
}
