// f-j70 v1 - walker F: two leads from f-s3 pinned down by mouse presses, every frame printed.
// (1) a row open + a search typed on Users, away to Data, a jump pressed: does the page land at the jump's group?
//     A: Cinch's row open (he is under Outgoing), "cinc" typed, Data -> "From other squadrons"
//     B: the same with no search (control)      C: Cinch open, "cinc", Data -> "People"
// (2) F68's wheel during a jump's glide: Squadrons -> "From other squadrons", a wheel of -300 at 120 ms.
import * as L from './f-lib.mjs'
import { toPage, search } from './f-jump.mjs'
const { say, J } = L
say('f-j70 v1')
const s = await L.open('cards')
const fr = rec => { const out = []; for (const f of rec.frames) { const k = `${f[1]}|${f[2]}|${f[3]}`; if (!out.length || out.at(-1).k !== k) out.push({ k, t: f[0] }) } return out.map(x => `${x.t}:${x.k}`).join('  ') }
try {
  await L.signIn(s, 'ad2'); await L.users(s); await L.assertWhole(s)
  for (const [tag, str, k] of [['A', 'cinc', 'others'], ['B', '', 'others'], ['C', 'cinc', 'people']]) {
    await search(s, ''); await L.toTop(s)
    if (!(await L.openRowInfo(s))) await L.bringAndPress(s, await L.rowSel(s, 'Cinch'), 600)
    const r0 = await L.openRowInfo(s)
    if (str) await L.typeFind(s, str)
    await toPage(s, 'Data')
    await L.recStart(s)
    await L.pressAt(s, `#page-admin .adm-jumps button.adm-jump[data-jump="${k}"]`, 0)
    await L.settle(s); await L.sleep(1600)
    const rec = await L.recStop(s)
    const l = await L.line(s), r1 = await L.openRowInfo(s)
    await L.shot(s, `F70-j-${tag}-${k}-rest`)
    say(`(1)${tag} row ${r0?.name} search "${str}" -> ${k}: lit ${J(await L.lit(s))} find "${await s.page.evaluate(() => document.querySelector('#accFind').value)}" heads ${J(Object.fromEntries(Object.entries(l.heads).map(([a, b]) => [a, b.top])))} y ${l.y}/${l.max} vh ${l.vh} row now ${J(r1 && { name: r1.name, top: r1.top, bottom: r1.bottom })}`)
    say('   frames', fr(rec))
  }
  // close Cinch's row
  const cb = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'cancel'); return true })
  if (cb) await L.bringAndPress(s, '[data-fw="cancel"]', 500)
  await L.toTop(s)
  await toPage(s, 'Squadrons')
  await L.recStart(s)
  await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="others"]', 0)
  await L.sleep(120); await L.wheel(s, -300)
  await L.settle(s); await L.sleep(1600)
  const rec = await L.recStop(s); const l = await L.line(s)
  await L.shot(s, 'F68-j-wheel-mid-glide-rest')
  say(`(2) wheel mid-glide: lit ${J(await L.lit(s))} y ${l.y}/${l.max} heads ${J(Object.fromEntries(Object.entries(l.heads).map(([a, b]) => [a, b.top])))}`)
  say('   frames', fr(rec))
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
