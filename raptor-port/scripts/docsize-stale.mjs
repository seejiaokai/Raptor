/* [STALE-LINES-CHECK] D4233, D4238. One finding per loaded statement. This is a prompt to
 * read it, never permission to remove it. No match by job name, dates, branch or neighbouring
 * bullets. No "waiting for approval", "not live", plurals or other synonyms. No ordinary
 * "until", nor an implied dependency ("until then", "once X is built", "until Transfer is
 * built" without an item for Transfer). Only the explicit subjects and verbs below count.
 * Prefer the sentence or semicolon part, then the whole statement. Within each, a direct
 * item wins over indirect filings. A mixed live/finished group is ambiguous and
 * left alone. This can miss a finished job sharing a citation list with unrelated open work.
 * The check cannot tell a historical comparison or a deliberate omission from unfinished work. */
import { createHash } from 'node:crypto'
import { cellsOf, citesIn, idOf, isRow, statementsOf } from './docsize-rulings.mjs'

const items = text => [...text.matchAll(/\[([A-Z][A-Z0-9-]+)\]/g)].map(m => m[1])
const standingRules = [
  { page: '.claude/rules/decisions/how-we-work.md', quote: 'loaded rule lines about finished jobs that still say "trial", "until", "not built" or "one-off"',
    reason: 'D4233 names the words the check looks for, even after the check is built.' },
  { page: '.claude/rules/decisions/how-we-work.md', quote: 'cheaper-model trial stays small',
    reason: 'D595 sets the size of future comparisons too.' },
  { page: '.claude/rules/decisions/leave-war.md', quote: 'on the live app and not on the trial',
    reason: 'D1870 and D1871 record why the pinned row stays despite the measured cost.' },
  { page: '.claude/rules/decisions/scheduler.md', quote: 'Cross-week dragging is not built and the work is not filed',
    reason: 'D1573 rules it out. D1529 built movement within a week only.' },
  { page: '.claude/rules/decisions/scheduler.md', quote: 'N8 is not built, N33 stays removed',
    reason: 'D837 explicitly leaves N8 out because the app can no longer show it.' },
]

const status = /\b(?:trial|not (?:yet )?built|still to be built|one-off)\b/i
const waits = /^(?:it|this|that|(?:that|this|the) (?:job|work|item|change|build|fix|feature|branch|check|trial|step|pull request))(?:(?: is|['’]s| has been| gets) (?:built|live|merged|closed|finished|done|shipped|complete|completed)| goes live| lands| merges| ships| closes)\b/i

function tiedJobs(text, cites, filed, live, archived) {
  const known = s => items(s).filter(id => live.has(id) || archived.has(id))
  const ties = (s, refs) => {
    const direct = known(s)
    return direct.length ? direct : [...refs].flatMap(d => filed.get(d) || [])
  }
  const fallback = ties(text, cites)
  const hits = new Set()
  const consider = ids => {
    if (ids.some(id => live.has(id))) return
    for (const id of ids) if (archived.has(id)) hits.add(id)
  }
  for (const part of text.split(/[.;!?](?:\s+|$)/)) {
    const local = ties(part, citesIn(part).all)
    const jobs = local.length ? local : fallback
    if (status.test(part.replace(/\[[A-Z][A-Z0-9-]+\]/g, ''))) consider(jobs)
    for (const tail of part.split(/\buntil\s+/i).slice(1)) {
      // Do not borrow a job or a verb from after a comma or dash, or a later instruction.
      const clause = tail.split(/[,;:—]|\s+(?:and then|but|then)\s+/i, 1)[0].replace(/[`*_]/g, '')
      if (/^(?:the |that )?(?:(?:job|item|fix|change|build) )?\[/i.test(clause)) consider(known(clause))
      else if (waits.test(clause)) consider(jobs)
    }
  }
  return [...hits]
}

export function checkRules({ pages, rows, live, archived, baseLive, incoming, standing = standingRules }) {
  const filed = new Map()
  for (const row of rows) if (isRow(row))
    filed.set(idOf(row), items(cellsOf(row).at(-1)).filter(id => live.has(id) || archived.has(id)))
  const lines = [], dead = new Set(standing)
  for (const [page, body] of pages) for (const { text, line, kind, cites } of statementsOf(body)) {
    if (kind === 'heading') continue
    const exceptions = standing.filter(e => e.page === page && text.includes(e.quote))
    for (const e of exceptions) dead.delete(e)
    if (exceptions.length || !(status.test(text) || /\buntil\b/i.test(text))) continue
    const ids = tiedJobs(text, cites, filed, live, archived)
    if (ids.length) lines.push({ page, line, text, ids, blocking: ids.some(id => baseLive.has(id) && !incoming.has(id)) })
  }
  return { lines, dead: [...dead] }
}

export function report({ lines, dead }, { sections, before, merged, current, moved }) {
  const fails = [], warns = [], keys = []
  for (const { page, quote } of dead) warns.push(`standing rule no longer found in ${page}: "${quote}" — review its entry in docsize-stale.mjs`)
  for (const { page, line, text, ids, blocking } of lines) {
    const where = `${page} line ${line} still describes finished work ${ids.map(id => '[' + id + ']').join(', ')}: ${text}`
    if (blocking) fails.push(`${where} — rewrite the line or list it with its reason in docsize-stale.mjs. Nothing was lost.`)
    else warns.push(where)
    keys.push(JSON.stringify([page, text, ids]))
  }
  let count = 0
  for (const [branch, text] of sections) {
    if (!merged.has(branch) || (before.has(branch) && before.get(branch) !== text)) continue
    const what = `HANDOFF.md ## Now still has a block for ${branch}, which is merged into main`
    if (branch === current && moved && before.has(branch))
      fails.push(`${what} — rewrite your own handoff section for the work in hand. Nothing was lost.`)
    else warns.push(`${what} — the next handoff removes it once its open residue is filed`)
    keys.push(JSON.stringify([branch, text]))
    count++
  }
  // Identity, not just counts or shifting line numbers. No page or branch text reaches the user.
  const fingerprint = createHash('sha256').update(JSON.stringify(keys.sort())).digest('hex')
  const summary = keys.length ? JSON.stringify({ systemMessage:
    `Leftover notes: ${lines.length} rule line${lines.length === 1 ? '' : 's'} and ${count} handoff section${count === 1 ? '' : 's'} describe finished work. Nothing is blocked.` }) : ''
  return { fails, warns, fingerprint, summary }
}
