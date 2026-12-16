// Run with no arguments to check both review tables against the live log.
// --print-statuses previews the exact table implied by the dispositions.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

export const stage = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const root = path.resolve(stage, '../../..')
export const log = '.claude/skill-observations/log.md'
const read = p => fs.readFileSync(path.join(stage, '_review', p), 'utf8')
// Archive entries outlive this folder and its table key.
const names = {CT:'[CHECK-TOOLS-HARDEN]', SH:'session-handoff', ON:'overnight', CK:'bug-check-checklist.md',
  MOCK:'mockups-on-the-real-app.md', TO:'task-observer', BC:'bug-check-order.md', WS:'walk-scripts.md',
  GD:'gates-and-deploy.md', DP:'design-practices.md', CG:'codex-guide.md', DB:'doc-budget.md', HW:'How we work'}
const expand = s => s.replace(/\b(CT|SH|ON|CK|MOCK|TO|BC|WS|GD|DP|CG|DB|HW)\b/g, word=>names[word])
const status = /^[ \t]*(?:-[ \t]*)?\*\*Status:\*\*[ \t]*([^\r\n]*)/gm

function parseLog(source) {
  const notes = new Map(), unexpected = []
  const chunks = source.split(/^(?=### Observation\b)/m)
  for (const body of chunks.slice(1)) {
    const h = /^### Observation (\d+)(?=:|[ \t]*\r?$)/m.exec(body)
    assert(h && h.index === 0, 'unrecognised heading: ' + body.split('\n')[0])
    const id = Number(h[1])
    assert(!notes.has(id), 'duplicate heading ' + id)
    const fields = [...body.matchAll(status)]
    assert(fields.length <= 1, 'multiple statuses ' + id)
    const value = fields[0]?.[1] ?? ''
    const open = !/^(ACTIONED|DECLINED)\b/.test(value)
    if (open && value && !/^OPEN\b/.test(value)) unexpected.push(id+' '+value.split(/\s+/)[0])
    notes.set(id, {body, field: fields[0], value, open})
  }
  assert(!unexpected.length,'unexpected open statuses, reconcile before installation: '+unexpected.join(', '))
  assert.equal(notes.size, chunks.length - 1)
  return {header: chunks[0], notes}
}

function table(file, width) {
  const out = new Map()
  for (const line of read(file).split(/\r?\n/)) {
    if (!line.startsWith('|') || line.startsWith('|---') || line.startsWith('| Note |')) continue
    const cells = line.split('|').map(x => x.trim())
    assert(cells.length === width + 2 && !cells[0] && !cells.at(-1) &&
      cells.slice(1,-1).every(Boolean) && /^\d+$/.test(cells[1]), 'malformed row ' + line)
    const id = Number(cells[1])
    assert(!out.has(id), file + ' duplicate ' + id)
    out.set(id, cells.slice(2,-1))
  }
  return out
}

export function review(source, date, preview = false) {
  const {header, notes} = parseLog(source)
  const decisions = table('dispositions.md', 4)
  const proposed = preview ? null : table('statuses.md', 2)
  const totals = {'draft':0, 'already reflected':0, 'backlog':0, 'close':0, 'his choice':0}
  const lines = ['# Proposed statuses · 16 Dec 2026', '',
    'At installation <date> becomes the Singapore calendar date. D73 and unresolved questions stay open.',
    'Of the seven closures, 1075 and 1146 record guide corrections as ACTIONED. The other five are DECLINED.', '',
    '| Note | Installation line |','|---|---|']
  let open = 0, missing = 0, after = header
  for (const [id, note] of notes) {
    if (!note.open) { after += note.body; continue }
    open++
    if (!note.field) missing++
    assert(decisions.has(id), 'no disposition ' + id)
    const [,kind,where] = decisions.get(id)
    assert(Object.hasOwn(totals,kind), 'bad disposition ' + id)
    totals[kind]++
    let value
    if (id === 120 || id === 122) {
      assert(kind === 'already reflected' && note.value.startsWith('OPEN') && note.value.includes('D73'))
      value = note.value
    } else if (kind === 'his choice') {
      const q = /^Q(\d+)\./.exec(where)
      assert(q && read('questions.md').includes('### '+q[1]+'. '), 'question missing ' + id)
      value = 'OPEN — awaiting the owner’s answer to ' + q[0].slice(0,-1) + ' (16 Dec 26 review)'
    } else {
      const corrected = id === 1075 || id === 1146
      const action = kind === 'close' && !corrected ? 'DECLINED' : 'ACTIONED'
      value = action + ' (<date>) — 16 Dec 26 review (' + kind + ') — ' + expand(where)
    }
    const expected = '**Status:** ' + value
    if (!preview) assert.equal(proposed.get(id)?.[0], expected, 'missing or inconsistent status ' + id)
    lines.push('| '+id+' | '+expected+' |')
    const next = expected.replace('<date>', () => date)
    const b = note.body
    if (note.field) {
      const i = note.field.index
      after += b.slice(0,i) + next + b.slice(i + note.field[0].length)
    } else {
      const first = b.match(/^.*?\r?\n(?:\r?\n)?/)[0]
      after += first + next + (first.includes('\r\n') ? '\r\n' : '\n') + b.slice(first.length)
    }
  }
  assert(open > 0 && notes.size > 0, 'empty review')
  assert.equal(open, decisions.size, 'extraneous disposition')
  if (proposed) {
    assert.equal(open, proposed.size, 'extraneous status')
    const counts = Object.entries(totals).map(([kind,n]) => n+' '+kind).join(', ')
    assert(read('dispositions.md').includes('Counts ('+open+'): '+counts+'.'), 'refresh disposition counts')
  }
  const checked = parseLog(after).notes
  assert.deepEqual([...checked.keys()], [...notes.keys()])
  for (const [id,n] of checked) {
    if (notes.get(id).open) assert(n.field, 'status insertion failed ' + id)
    else assert.equal(n.body, notes.get(id).body)
  }
  return {after, report:{headings: notes.size, open, missing, ...totals}, lines:lines.join('\n')}
}

if (path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const preview = process.argv[2] === '--print-statuses'
  const result = review(fs.readFileSync(path.join(root,log),'utf8'), '2026-12-16', preview)
  console.log(preview ? result.lines : result.report)
}
