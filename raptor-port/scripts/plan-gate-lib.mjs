// THE PLAN GATE'S RULES — [PLAN-GATE], his D4640 (27 Dec 26). That day a walk plan said "every EXPECTED line was held against its ruling",
// three were not, and three correct behaviours came back as faults. So a program lays his rulings beside each part of a plan, a helper that
// did not write it goes through the parts, and no walker and no risky build starts on a part without a pass. This file holds the rules
// alone: it reads no file and writes none. The commands: plan-gate.mjs; the guard: .claude/hooks/plan-gate.mjs. What it shares with the page
// check (the search, the store, how a reviewer is known) stands in ask-gate-lib.mjs and ask-gate-store.mjs.
// The design: raptor-port/docs/superpowers/plans/2026-12-27-plan-gate-design.md. Tests: .claude/hooks/plan-gate.test.mjs.
import { createHash } from 'node:crypto'
import { cut } from './ask-gate-lib.mjs'

const mark = (t) => createHash('sha256').update(t).digest('hex')
const squeeze = (t) => String(t).replace(/\s+/g, ' ').trim()

/* ---------- a plan cut into parts ---------- */
/** One part holds this many letters at most: a longer stretch is cut between its lines, so that a line is never parted. */
export const LONG = 4000
const HEAD = /^(#{1,6})\s+(.*\S)/, CASE = /^\*\*([A-Z]{0,3}-?\d+[a-z]?)[.:)]\s*(.*)$/, FENCE = /^\s*(?:```|~~~)/
/** The parts of a plan: { name, title, text, mark, ids }. A part runs from a heading, or from a numbered scenario ("**11. …**"), to the next.
 *  What stands under a heading that begins "Progress" is no part: it is written while the work goes on. `mark` is made of its words alone, its
 *  heading's among them, so a part that did not change keeps its pass in the next version and in a copy. */
export function partsOf(md) {
  const parts = []
  let now = { title: '', lines: [] }, fenced = false, skip = 0
  const end = () => {
    const share = []
    let size = 0, open = false
    for (const l of now.lines) {
      if (size + l.length > LONG && size && !open) { share.push([]); size = 0 }
      if (!share.length) share.push([])
      share.at(-1).push(l); size += l.length + 1
      if (FENCE.test(l)) open = !open
    }
    share.forEach((ls, i) => {
      const text = ls.join('\n').trim()
      // a heading with nothing under it, or a rule across the page, says nothing by itself
      if (!/[\p{L}\p{N}]/u.test(ls.filter((l) => !HEAD.test(l)).join(' '))) return
      parts.push({ name: `U${parts.length + 1}`, title: cut(now.title.replace(/[*`]/g, '') || text.split('\n')[0], 90) + (i ? ` (${i + 1})` : ''), text, mark: mark(squeeze(`${now.title}\n${text}`)).slice(0, 12), ids: [...new Set(text.match(/\bD\d{2,}\b/g) ?? [])] })
    })
  }
  for (const l of String(md).replace(/\r\n?/g, '\n').split('\n')) {
    if (FENCE.test(l)) fenced = !fenced
    const h = fenced ? null : HEAD.exec(l), c = fenced || h ? null : CASE.exec(l)
    if (h && skip && h[1].length <= skip) skip = 0
    if (skip) continue
    if (h || c) { end(); now = { title: h ? h[2] : `${c[1]}. ${c[2]}`, lines: [] } }
    if (h && /^(?:\d+\.?\s+)?progress\b/i.test(h[2].replace(/[*_]/g, ''))) { skip = h[1].length; now = { title: '', lines: [] }; continue }
    now.lines.push(l)
  }
  end()
  return parts
}

/* ---------- the rulings beside a part ---------- */
const BY = /\b(?:NARROWED|REPLACED|ANSWERED|SUPERSEDED|CHANGED|WIDENED|ENDED)\b[^.*|]{0,60}?\bBY\s+(D\d+(?:(?:,\s*|\s+and\s+|,\s+and\s+)D\d+)*)/g
const TO = /\b(?:narrows|replaces|restates|changes|widens|amends|sets aside|answers)\s+(D\d+(?:(?:,\s*|\s+and\s+|,\s+and\s+)D\d+)*)/gi
const idsIn = (t) => t.match(/\bD\d+\b/g) ?? []
/** The rulings a row says changed it (`by`), and those it says it changes (`to`). */
export const changedIn = (row) => ({ by: [...new Set([...String(row).matchAll(BY)].flatMap((m) => idsIn(m[1])))], to: [...new Set([...String(row).matchAll(TO)].flatMap((m) => idsIn(m[1])))] })
/** Which rulings hang together: id → the others that changed it or that it changed, whichever of the two rows says so. On 27 Dec the plan
 *  named D4590, and D4248's row alone said that D4590 had narrowed it: the ruling the plan missed. */
export function tiesOf(rows) {
  const ties = new Map(), tie = (a, b) => { if (a === b) return; if (!ties.has(a)) ties.set(a, new Set()); ties.get(a).add(b) }
  for (const { id, body } of rows) { const { by, to } = changedIn(body); for (const x of [...by, ...to]) { tie(id, x); tie(x, id) } }
  return ties
}
export const FOUND = 6
/** What stands beside a part: { named, tied, found, lost }. `has(id)`, is there such a live row; `search(text)`, ids, the nearest first. */
export function beside(part, { ties, has, search }) {
  const named = part.ids.filter(has), tied = [...new Set(named.flatMap((d) => [...(ties.get(d) ?? [])]))].filter((d) => has(d) && !named.includes(d))
  return { named, tied, found: search(part.text).filter((d) => !named.includes(d) && !tied.includes(d)).slice(0, FOUND), lost: part.ids.filter((d) => !has(d)) }
}

/* ---------- the order for the helper that goes through a plan ---------- */
/** One order holds this many letters of his rulings at most; a plan with more goes to two helpers or more, each with parts of its own. */
export const ROOM = 170e3
/** Of a ruling's row, what it means and what changed it: his words and where it lives are left to the command that prints the row. */
export const meaning = (row) => { const c = String(row).split(' | '); return (c.length > 4 ? c.slice(3, -1).join(' | ') : c.slice(3).join(' | ') || String(row)).trim() }
