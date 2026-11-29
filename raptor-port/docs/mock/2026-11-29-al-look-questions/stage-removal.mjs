/* His idea of 29 Nov 26 (chat 221): a man taken off a seat, and a deleted remark, keep a mark where they were. Stages, through
   the app's own writes and its own sign-off and publish buttons, on a desktop, a fresh demo week:
     Tue (1)  published; then in AL1 a man is taken off a duty desk and a flight's remark is deleted -> store rm-wait (waiting);
              AL1 published -> store rm-new (AL1 the newest); then AL2 changes one programme time, published -> store rm-old
              (AL1 now older)
   shoot-removal.mjs draws the three states. Nothing here builds. Run from raptor-port/:
     GW_URL=http://localhost:4817/ GW_STATE=<scratch> node docs/mock/2026-11-29-al-look-questions/stage-removal.mjs */
const K = await import('../2026-11-25-guardrail-wording/kit.mjs')
const DI = 1   // Tuesday: Friday has no flying, so no remark to delete
const d = await K.world('d')
const p = d.p
await K.signIn(p)
await K.go(p, 'editsched')
const sec = () => p.locator(`#eWeek section.day[data-day="${DI}"]`)
const note = () => p.evaluate(() => { const t = document.getElementById('toastEl'); return t ? t.textContent.trim() : '' })
const state = () => p.evaluate(di => ({ als: (window.SCHED.als || []).filter(a => +a.di === di).length, orig: !!(window.SCHED.orig || {})[di], pend: window.pendCount(), ver: window.verLabel(window.dayCurVer(di)) }), DI)
async function sign(pick) {
  for (const k of ['cur', 'sked', 'plan', 'appr']) {
    const sel = sec().locator(`select[data-sign="${k}"]`)
    const v = await sel.evaluate((s, pick) => (s.options[pick] || s.options[1]).value, pick)
    await sel.selectOption(v); await K.wait(p, 250)
  }
}
/* THE PICTURES, taken in this same signed-in window (a new window opened on the saved stores met "Your access is
   suspended" on sign-in, not chased): the app as it draws itself ("today"), then ONE transform — the colours try-out's
   own rules (his pick) plus the emptied-place rules below — taken off again before the next step. Desktop, Edit Schedule. */
const { readFileSync } = await import('node:fs')
const path = await import('node:path')
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))
const TRY = path.join(HERE, '../2026-11-26-al-colours/src')
const LOOKS_CSS = readFileSync(path.join(TRY, 'looks.css'), 'utf8'), LOOKS_JS = readFileSync(path.join(TRY, 'looks.js'), 'utf8')
/* takes no room: laid over the emptied place, left of its own box, so no row grows */
const GONE_CSS = `.q-gone{display:inline-block;position:relative;width:34px;height:1em;vertical-align:middle;pointer-events:none;margin:0 6px}
.q-gone.q-abs{position:absolute;left:10px;top:calc(50% - .5em);margin:0}
.q-gone.w::after,.q-gone.n::after{content:'';position:absolute;left:0;right:0;bottom:2px;border-bottom:1.5px solid var(--qc)}
.q-gone.w::after{border-bottom-style:dotted}
.q-gone.o{width:9px}
.q-gone.o::after{content:'';position:absolute;left:2px;top:50%;width:5px;height:5px;margin-top:-2px;border-radius:50%;background:var(--qc);box-shadow:0 0 0 1px #0B0D10}
.q-hide-after::after{content:none !important}
.q-corner{position:absolute;top:-5px;right:-3px;z-index:4;pointer-events:none;font:800 7.5px/1 'Barlow Condensed','Inter Tight',sans-serif;border-radius:4px}
.q-corner.n{padding:1px 3px;background:var(--qc);color:#08131b}
.q-corner.w{padding:0 2.5px;background:var(--panel);color:var(--qc);border:1px dotted var(--qc)}
.q-corner.o{top:-1px;right:-1px;width:5px;height:5px;padding:0;border-radius:50%;background:var(--qc);box-shadow:0 0 0 1px #0B0D10}`
/* DESK=corner (chat 222, 30 Nov 26): the other way to mark the emptied desk, put to him once - the corner mark the emptied
   back seat wears (the try-out's puck rules, "mix": a hollow dotted number while waiting, the number while newest, a small
   dot once older), set on the desk's empty "+ ADD" box (.q-corner above copies those rules). Only the desk's drawn frames
   are taken, named rm-desk-<state>-b; nothing else is rewritten. */
const DESKMODE = process.env.DESK || 'line'
async function pictures(state, kind) {
  const sel = { desk: `#eWeek section.day[data-day="${DI}"] [data-fill="d:${DI}.0.1.+"]`, rmk: `#eWeek section.day[data-day="${DI}"] [data-txt="fr:${DI}.0.0.0"]` }
  const clipOf = async s => { await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), s); await K.wait(p, 400)
    return p.evaluate(s => { const r = document.querySelector(s).closest('.pl-row,.acrow,tr') ? document.querySelector(s).closest('.pl-row,.acrow,tr').getBoundingClientRect() : document.querySelector(s).getBoundingClientRect()
      const day = document.querySelector(s).closest('section.day').getBoundingClientRect()
      return { x: Math.round(day.left), y: Math.max(0, Math.round(r.top) - 34), width: Math.round(Math.min(day.width, innerWidth - day.left)), height: Math.round(r.height + 56) } }, s) }
  const shot = async (s, name) => { const c = await clipOf(s); await p.evaluate(() => { const t = document.getElementById('toastEl'); if (t) t.style.visibility = 'hidden' }); await p.screenshot({ path: path.join(HERE, 'img', name + '.png'), clip: c }); K.log('picture', name) }
  const rmkGone = DESKMODE !== 'corner' && await p.evaluate(s => !document.querySelector(s).textContent.trim(), sel.rmk)
  if (DESKMODE !== 'corner') await shot(sel.desk, `rm-desk-${state}-today`)
  if (rmkGone) await shot(sel.rmk, `rm-rmk-${state}-today`)
  const tags = [await p.addStyleTag({ content: LOOKS_CSS + GONE_CSS }), await p.addScriptTag({ content: LOOKS_JS })]
  await p.evaluate(([di, kind, s, deskmode]) => {
    const day = document.querySelector(`#eWeek section.day[data-day="${di}"]`)
    window.ALX.palette(window.ALX.HIS); window.ALX.look(document.documentElement, { look: 'c', puck: 'mix' }); window.ALX.underline(day, '3')
    const col = getComputedStyle(document.documentElement).getPropertyValue('--alx1').trim()
    const mk = () => { const x = document.createElement('span'); x.className = 'q-gone ' + kind; x.style.setProperty('--qc', col); return x }
    const ppl = document.querySelector(s.desk)
    if (!ppl.querySelector('.seat')) {
      const add = ppl.lastElementChild || ppl; if (getComputedStyle(add).position === 'static') add.style.position = 'relative'
      if (deskmode === 'corner') {
        const c = document.createElement('span'); c.className = 'q-gone-c q-corner ' + kind; c.style.setProperty('--qc', col)
        if (kind !== 'o') c.textContent = '1'
        add.style.overflow = 'visible'; add.appendChild(c)
      } else { const m = mk(); m.classList.add('q-abs'); add.appendChild(m) }
    }
    const r = document.querySelector(s.rmk); if (!r.textContent.trim()) { r.classList.add('q-hide-after'); r.appendChild(mk()) }
    /* the emptied back seat: no extra mark — it is still a seat, so his picked puck mark (corner number, then the dot)
       already marks it, as the try-out's own rules draw it */
  }, [DI, kind, sel, DESKMODE])
  await shot(sel.desk, `rm-desk-${state}-${DESKMODE === 'corner' ? 'b' : 'a'}`); if (rmkGone) await shot(sel.rmk, `rm-rmk-${state}-a`)
  await p.evaluate(() => { document.querySelectorAll('.q-gone,.q-gone-c').forEach(e => e.remove()); document.querySelectorAll('.q-hide-after').forEach(e => e.classList.remove('q-hide-after'))
    document.documentElement.classList.remove('alx-b', 'alx-c', 'alx-pk-chip', 'alx-pk-tab', 'alx-pk-num', 'alx-pk-mix', 'alx-pk-new', 'alx-pk-name', 'alx-pk-none') })
  for (const t of tags) await t.evaluate(e => e.remove())
}

await sec().evaluate(e => e.scrollIntoView({ inline: 'start' }))
await sign(1)
await sec().locator(`[data-beak="${DI}"]`).click(); await K.wait(p, 900)
K.log('published', JSON.stringify(await state()), '|', await note())
if (!(await state()).orig) throw new Error('Friday did not publish')

/* AL1: a man off a duty desk, and a flight remark deleted */
const picked = await p.evaluate(di => {
  const out = {}
  for (const k of [`d:${di}.0.1`, `d:${di}.0.0`, `d:${di}.1.1`, `d:${di}.1.0`]) { const v = window.slotVal(k); if (v) { out.desk = { k, was: v }; break } }
  for (const k of [`fr:${di}.0.0.0`, `fr:${di}.0.0.1`, `fr:${di}.0.1.0`, `fr:${di}.1.0.0`]) { const v = window.txtGet(k); if (v && String(v).trim()) { out.rmk = { k, was: v }; break } }
  if (out.desk) window.fillSlot(out.desk.k, '')
  /* his question of 30 Nov 26: Basher taken off the back seat of the same jet (the remark's flying line) */
  out.seat = { k: `${di}.0.0.0.w`, was: window.slotVal(`${di}.0.0.0.w`) }; window.fillSlot(out.seat.k, '')
  if (out.rmk) window.txtSet(out.rmk.k, '')
  window.afterSchedMutate()
  const cs = id => { const x = (window.PEOPLE || {})[id]; return x ? x.cs : id }
  if (out.desk) { out.desk.cs = cs(out.desk.was); out.desk.now = window.slotVal(out.desk.k) }
  return out
}, DI)
K.log('AL1 staged', JSON.stringify(picked), JSON.stringify(await state()))
if (!picked.desk || !picked.rmk) throw new Error('no desk or remark found on Friday: ' + JSON.stringify(picked))
K.fact('removal', 'desktop', 'what AL1 empties', picked)
K.fact('removal', 'desktop', 'the emptied desk seat as drawn, waiting', await p.evaluate(k => { const e = document.querySelector(`#eWeek [data-slot="${k}"]`); return e ? e.outerHTML.slice(0, 300) : 'no element' }, picked.desk.k))
await K.wait(p, 3000)   // the working copy is saved a moment after a change: a store taken at once kept neither edit
K.log('saved', await K.saveState(d.ctx, 'rm-wait'))
await pictures('rm-wait', 'w')
await sign(2)
await sec().locator(`[data-alpub="${DI}"]`).click(); await K.wait(p, 900)
K.log('published AL1', JSON.stringify(await state()), '|', await note())
K.fact('removal', 'desktop', 'the emptied desk seat as drawn, AL1 out', await p.evaluate(k => { const e = document.querySelector(`#eWeek [data-slot="${k}"]`); return e ? e.outerHTML.slice(0, 300) : 'no element' }, picked.desk.k))
K.log('saved', await K.saveState(d.ctx, 'rm-new'))
await pictures('rm-new', 'n')
/* AL2: one programme time */
await p.evaluate(di => { window.txtSet(`ap:${di}.0.str`, '0750'); window.afterSchedMutate() }, DI); await K.wait(p, 700)
await sign(1)
await sec().locator(`[data-alpub="${DI}"]`).click(); await K.wait(p, 900)
K.log('published AL2', JSON.stringify(await state()), '|', await note())
K.log('saved', await K.saveState(d.ctx, 'rm-old'))
await pictures('rm-old', 'o')
if (p.errs.length) K.log('ERRORS', p.errs.join(' | '))
await d.b.close()
