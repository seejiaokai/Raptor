/* the walk's own actions and readings, on top of lib.mjs */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as B from './lib.mjs'
export * from './lib.mjs'
const HERE = path.dirname(fileURLToPath(import.meta.url))
const LOG = process.env.STEPS || path.join(HERE, 'steps.txt')
export const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); fs.appendFileSync(LOG, s + '\n') }
export async function show(p, id) { await p.evaluate(i => document.querySelector(`#sbRoster .rpuck[data-person="${i}"]`)?.scrollIntoView({ block: 'center' }), id); await B.sleep(150) }
export const undo = p => B.press(p, '#sbUndo')
export const redo = p => B.press(p, '#sbRedo')
export const NAME = r => id => (r.find(e => e.id === id)?.title || '').split(' — ')[0]
/* arm a seat, read the crew list for one man, seat him all the same, read the warning, compare the times, take it back */
export async function trySeat(p, tag, sel, id, { keep = false } = {}) {
  const r = await B.arm(p, sel); await show(p, id)
  const t = B.who(r, id), nm = t.split(' — ')[0].replace(' [STRUCK]', ''); await B.pic(p, `${tag}-list`)
  const hint = (t.match(/not clear until (\d\d:\d\d)/) || [])[1] || null
  await B.press(p, `#sbRoster .rpuck[data-person="${id}"]`); await B.sleep(400)
  const st = await B.seated(p, sel), w = (await B.warns(p)).filter(x => x.startsWith(nm + ' ')); await B.pic(p, `${tag}-seated`)
  const clear = w.map(x => (x.match(/Crew rest: .*?clear (?:\w+ )?(\d\d:\d\d)/) || [])[1]).find(Boolean) || null
  const ok = st.startsWith(id) && hint === clear
  log(`${ok ? 'AGREE' : 'DIFFER'} ${tag}: list “${t}” · seated ${st.startsWith(id)} · warning ${JSON.stringify(w)} · times ${hint} / ${clear}`)
  if (!keep) { await undo(p); const e = await B.seated(p, sel); if (e !== 'EMPTY') log('  !! undo left ' + e) }
  return { ok, hint, clear, t, w }
}
export async function setLine(p, di, g, f, o) { const out = {}; for (const k in o) out[k] = await B.type(p, B.bf(g, k, f, di), o[k]); return out }
export async function run(name, fn) {
  const phone = !!process.env.PHONE, T = phone ? 'p' : 'd'
  const p = await B.open({ phone, webkit: phone && process.env.PHONE !== 'chrome' })
  log(`== ${name} · ${phone ? 'phone' : 'desktop'} · browser ${p.ver} · ${process.env.APP || 'the walked build'}`)
  try { await fn(p, T); log('page errors ' + JSON.stringify(p.errs)) } catch (e) { log('ERR ' + String(e.stack).slice(0, 500)); await B.pic(p, `${T}-err-${name.replace(/\W+/g, '')}`) } finally { await B.closeAll() }
}
