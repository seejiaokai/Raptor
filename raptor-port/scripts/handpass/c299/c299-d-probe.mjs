// c299-d-probe v1 (Walker D, 6 Dec 26) — find an ordinary undoable change on Edit Schedule (a remark / day note) as Hunter
import * as L from './c299-lib.mjs'
L.lot('probe', 'v1')
const p = await L.profile()
const s = await L.win(p)
await L.signIn(s, 'ad')
await L.setAccess(s, 'Hunter', 149, 'plan')
await L.signOut(s)
await L.signIn(s, 'ad2')
await L.go(s, 'editsched')
await L.shot(s, '01-editsched')
const info = await s.page.evaluate(() => ({
  page: window.CURPAGE,
  inputs: [...document.querySelectorAll('textarea, input[type=text], [contenteditable=true], .dn, [data-key^="dn:"], [data-tk]')].filter(e => e.getBoundingClientRect().width > 1).slice(0, 25).map(e => ({ tag: e.tagName, id: e.id, cls: String(e.className).slice(0, 40), key: e.getAttribute('data-key') || e.getAttribute('data-tk'), ph: e.placeholder || '', v: (e.value || e.textContent || '').slice(0, 20) })),
}))
L.row('editsched', 'RECORD', info)
L.row('undo', 'RECORD', { u: await L.undoTitle(s), r: await L.redoTitle(s) })
await L.finish()
