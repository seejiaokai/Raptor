/* [STALE-LINES-CHECK] D4233, D4238. Try names then filings in this part, then in the
 * statement. Only a named job can stop us. Skip mixed live/finished groups, implied jobs,
 * plurals, synonyms and ordinary "until". History needs human review. Nothing is deleted.
 * Handoff misses edits inside a merge commit. Fast-forwarded closures look like ours. */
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
  { page: '.claude/rules/seams/leave-war.md', quote: 'the "View as" person until `[ACCOUNTS]`',
    reason: 'D166 (4) switched to the signed-in person. The row explains who it used to be.' },
  { page: '.claude/rules/decisions/scheduler.md', quote: 'Cross-week dragging is not built and the work is not filed',
    reason: 'D1573 rules it out. D1529 built movement within a week only.' },
  { page: '.claude/rules/decisions/scheduler.md', quote: 'N8 is not built, N33 stays removed',
    reason: 'D837 explicitly leaves N8 out because the app can no longer show it.' },
]

const status = /\b(?:trial|not (?:yet )?built|still to be built|one-off)\b/i
const waits = /^(?:it|this|that|(?:that|this|the) (?:job|work|item|change|build|fix|feature|branch|check|trial|step|pull request))(?:(?: is|['’]s| has been| gets) (?:built|live|merged|closed|finished|done|shipped|complete|completed)| goes live| lands| merges| ships| closes)\b/i

function tiedJobs(text, cites, filed, live, archived) {
  const known = s => items(s).filter(id => live.has(id) || archived.has(id))
  const named = known(text)
  const via = refs => [...refs].flatMap(d => filed.get(d) || [])
  const fallback = named.length ? named : via(cites)
  const hits = new Set()
  const consider = ids => {
    if (ids.some(id => live.has(id))) return
    for (const id of ids) if (archived.has(id)) hits.add(id)
  }
  for (const part of text.split(/[.;!?](?:\s+|$)/)) {
    const direct = known(part)
    const local = direct.length ? direct : via(citesIn(part).all)
    const jobs = local.length ? local : fallback
    if (status.test(part.replace(/\[[A-Z][A-Z0-9-]+\]/g, ''))) consider(jobs)
    for (const tail of part.split(/\buntil\s+/i).slice(1)) {
      // Do not borrow a job or a verb from after a comma or dash, or a later instruction.
      const clause = tail.split(/[,;:—]|\s+(?:and then|but|then)\s+/i, 1)[0].replace(/[`*_]/g, '')
      if (/^(?:the |that )?(?:(?:job|item|fix|change|build) )?\[/i.test(clause)) consider(known(clause))
      else if (waits.test(clause)) consider(jobs)
    }
  }
  return { ids: [...hits], named }
}

export function checkRules({ pages, rows, live: headings, priority = [], archived, baseArchived, standing = standingRules }) {
  const live = new Set(headings)
  let inPriority = false
  for (const line of priority) {
    if (!inPriority) { inPriority = /^## Priority\b/.test(line); continue }
    if (/^## /.test(line)) break
    const id = /^- \[([A-Z][A-Z0-9-]+)\]/.exec(line)?.[1]
    if (id) live.add(id)
  }
  const filed = new Map()
  for (const row of rows) if (isRow(row))
    filed.set(idOf(row), items(cellsOf(row).at(-1)).filter(id => live.has(id) || archived.has(id)))
  const lines = [], dead = new Set(standing)
  for (const [page, body] of pages) for (const { text, line, kind, cites } of statementsOf(body)) {
    if (kind === 'heading') continue
    const exceptions = standing.filter(e => e.page === page && text.includes(e.quote))
    for (const e of exceptions) dead.delete(e)
    if (exceptions.length || !(status.test(text) || /\buntil\b/i.test(text))) continue
    const { ids, named } = tiedJobs(text, cites, filed, live, archived)
    if (ids.length) lines.push({ page, line, text, ids, candidates: ids.filter(id => named.includes(id) && !baseArchived.has(id)) })
  }
  return { lines, dead: [...dead], live }
}

export function report({ lines, dead, live }, { incoming, sections, before, merged, current, moved, onMain }) {
  const fails = [], warns = [], keys = []
  for (const { page, quote } of dead) warns.push(`standing rule no longer found in ${page}: "${quote}" — review its entry in docsize-stale.mjs`)
  for (const { page, line, text, ids, candidates } of lines) {
    const where = `${page} line ${line} still describes finished work ${ids.map(id => '[' + id + ']').join(', ')}: ${text}`
    if (incoming && candidates.some(id => !incoming.has(id))) fails.push(`${where} — rewrite the line or list it with its reason in docsize-stale.mjs.`)
    else warns.push(where)
    keys.push(JSON.stringify([page, text, ids]))
  }
  let count = 0
  for (const [branch, text] of sections) {
    const what = `HANDOFF.md ## Now still has a block for ${branch}`
    if (branch === current && moved && onMain.get(branch) === text &&
        !items(text.match(/^### .*/m)?.[0] || '').some(id => live.has(id))) {
      fails.push(`${what} — your own handoff block is already on main unchanged, and this branch has gone on — rewrite it for the work in hand.`)
    } else {
      if (!merged.has(branch) || (before.has(branch) && before.get(branch) !== text)) continue
      warns.push(`${what}, which is merged into main — the next handoff removes it once its open residue is filed`)
    }
    keys.push(JSON.stringify([branch, text]))
    count++
  }
  // Identity, not just counts or shifting line numbers. No page or branch text reaches the user.
  const fingerprint = createHash('sha256').update(JSON.stringify(keys.sort())).digest('hex')
  const summary = keys.length ? JSON.stringify({ systemMessage:
    `Leftover notes: ${lines.length} rule line${lines.length === 1 ? '' : 's'} and ${count} handoff section${count === 1 ? '' : 's'} describe finished work. Nothing is blocked.` }) : ''
  return { fails, warns, fingerprint, summary }
}
