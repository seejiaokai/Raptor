// q-u26-sum - one line per U26 case from .tmp/n226-q/u26-results.json (walker Q). Reads only.
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const R = JSON.parse(readFileSync(resolve(ROOT, '.tmp/n226-q', process.argv[2] || 'u26-results.json'), 'utf8'))
const wk = s => { if (!s) return '-'; const x = s.work || {}; const parts = []
  if (x.editAny) parts.push(`row ${x.editAny.who}${x.editAny.short ? '(short)' : ''}${x.editAny.unsaved ? '*' : ''}${x.editAny.shown ? '' : '(hidden)'}${x.editAny.name ? ' name=' + x.editAny.name : ''}${x.editAny.arcs ? ' cs=' + x.editAny.arcs : ''}${x.editAny.pressed?.length ? ' 149=' + x.editAny.pressed : ''}`)
  if (x.add) parts.push(`add cs=${x.add.cs}`); if (x.give) parts.push(`give ${x.give.req} cs=${x.give.cs}`)
  if (x.dialogs?.length) parts.push('DIALOG ' + x.dialogs.join('/'))
  return `[${s.bar?.slice(0, 3)} ${s.page} find=${JSON.stringify(s.find)}${s.filter && s.filter !== 'Filter' ? ' ' + s.filter : ''}] ${parts.join('; ') || 'no open work'}${s.note ? ' NOTE "' + s.note + '"' : ''}` }
for (const c of R) {
  console.log(`${c.id}${c.err ? ' ERR ' + c.err : ''}${c.pressed ? ' ' + c.pressed : ''}${c.undoTitle ? ' (undo: ' + c.undoTitle + ')' : ''}`)
  console.log('   before: ' + wk(c.before))
  if (c.after) console.log('   after:  ' + wk(c.after))
  if (c.back) console.log('   back:   ' + wk(c.back))
  if (c.afterCancel) console.log('   cancel: ' + wk(c.afterCancel))
  if (c.reopen) console.log('   reopen: ' + wk({ work: c.reopen }))
  if (c.errs?.length) console.log('   ERRS ' + c.errs.join(' | '))
}
