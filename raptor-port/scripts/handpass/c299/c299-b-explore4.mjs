// c299-b-explore4 v1 (Walker B) — find an ordinary undoable change on Edit Schedule (a remark / day note) for C32-C34
import * as W from './c299-b-lib2.mjs'
W.lot('explore4', 'v1')
const { s } = await W.world(W.DESK, { sqn150: false })
await W.signOut(s); await W.signIn(s, 'ad2')
await W.go(s, 'editsched'); await W.sleep(1200)
await W.shot(s, 'es')
const els = await s.page.evaluate(() => [...document.querySelectorAll('#vWeek input, #vWeek textarea, #vWeek [contenteditable], #page-editsched input, #page-editsched textarea, [data-tk]')].filter(e => e.getBoundingClientRect().width > 1).slice(0, 30).map(e => ({ tag: e.tagName, id: e.id, cls: String(e.className).slice(0, 40), ph: e.placeholder || '', tk: e.dataset.tk || '', k: e.dataset.k || '' })))
W.row('els', 'RECORD', els)
W.row('undo', 'RECORD', { u: await W.undoTitle(s), r: await W.redoTitle(s) })
await W.finish()
