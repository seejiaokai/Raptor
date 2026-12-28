#!/usr/bin/env node
/* Stop hook: A CLOSING REPORT WITHOUT THE PROGRAM'S PRINT COMES BACK ONCE ([REPORT-PRINTED], part B, his D4643).
 * raptor-port/scripts/report.mjs says what GitHub and git prove of a job. The claim it is there for ("GitHub is checking it", when nothing had started) is made by chats that
 * do not know they are wrong, so the asking must not hang on their remembering. At the end of a chat's turn its last message is looked at. A closing report (it has the two lines
 * bug-check-order.md §9 asks of one, Walk and Not checked) that speaks of GitHub or of going live goes back where it holds no print of the program's, or one that is none the
 * program made in the last 15 minutes, line for line. Any other message goes through: his ruling leaves ordinary talk alone.
 * A turn that any hook has sent back before goes through: no chat is ever held, and nothing need be remembered. It asks nobody, runs nothing and writes nothing. If it breaks on a
 * report, that goes through and the app is given a line to show. It stands against forgetting, not against bad faith. Every line is read by itself, so that no length makes it slow.
 * The plan: raptor-port/docs/superpowers/plans/2026-12-28-report-asked-design.md. Tests: node --test .claude/hooks/report-printed.test.mjs */
import { readFileSync, readdirSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const JOB = /\bGitHub\b|pull request|\bPRs?\b|\bmerg(?:e[sd]?|ing)\b|\blive\b/i, PRINT = /^(?:END OF )?PRINTED CHECK\b/m, FRESH = 15 * 60e3
// every chat's hooks run from the main folder, and a chat's own folder may be too old to hold the program: so its whole path, which either shell takes in quotes
const RUN = ` Run: node "${fileURLToPath(new URL('../../raptor-port/scripts/report.mjs', import.meta.url)).replace(/\\/g, '/')}" <the number of every pull request it speaks of; none if there is none>, with --test "<words of its title>" for each test it says was written. Put right whatever the print contradicts. Paste the print in unchanged, under the report's own lines and above what he does next, each of its lines whole and on a line of its own, never in a code box, and send the WHOLE message again, its links and question too: he reads only the last one. No second notification to his phone. If the program does not run, write NOT CHECKED and why in its place. If this is no closing report, or the print is only an example, send the same message again as it was. You are asked once.`
const NONE = 'This closing report has no print of the program\'s (his D4643).', OTHER = 'The print in this message is not one that the program made in the last 15 minutes, line for line (his D4643).'

/** A line without the marks of a quote or a list before it. */
const plain = l => l.replace(/^(?:[\s>]|[-*+•](?=\s)|\d{1,3}[.)](?=\s))+/, '')
/** The lines that stand in no code box: a handoff's prompt or an example is not what the message itself says. A box nobody closed runs to the end. */
function unboxed(text) {
  let box = null
  return text.split(/\r\n?|\n/).map(plain).filter(l => {
    const [, mark, more] = /^(`{3,}(?!.*`)|~{3,})(.*)$/.exec(l) ?? []
    if (box) { if (mark?.startsWith(box) && !more.trim()) box = null; return false }
    box = mark ?? null; return !mark
  })
}
/** Does a line, a table's cell or a sentence of these begin with this word as a label: "Walk:", or a cell of its own? */
const labelled = (lines, word) => lines.some(l => l.replaceAll('|', ':|').split(/[|·]|[.!?]\s/).some(part => word.test(part)))
const WALK = /^[^\p{L}]*Walk[*_`\s]*:/u, LEFT = /^[^\p{L}]*Not checked[*_`\s]*:/u
/** Lines as they are compared: no bold signs round one, no backslash before a sign Markdown would take for its own, single spaces, no empty ones. */
const bare = l => l.trim().replace(/^(\*\*|__)(.*)\1$/, '$2').replace(/\\([\\`*_~[\]<>|&$])/g, '$1').split(/\s+/).join(' ')
const whole = lines => `\n${lines.map(bare).filter(Boolean).join('\n')}\n`

/** The prints made in the last 15 minutes, each file named by its minute; one that was not written to its end is none. */
function prints(store, now) {
  const stamp = ms => new Date(ms).toISOString().replace(/[:.]/g, '-'), from = stamp(now - FRESH), to = stamp(now) + '~'
  let names; try { names = readdirSync(store) } catch (e) { if (e.code === 'ENOENT') return []; throw e }
  return names.filter(n => n.endsWith('.md') && n >= from && n <= to).map(n => whole(unboxed(readFileSync(join(store, n), 'utf8')))).filter(p => /^\nPRINTED CHECK, [^]*\nEND OF PRINTED CHECK\. .*\n$/.test(p))
}
/** What the hook says to the end of a turn: its output, or null for a message that goes through untouched. */
export function answer(input, { now = Date.now(), store = join(homedir(), '.claude', 'report-printed') } = {}) {
  const text = input?.last_assistant_message; if (typeof text !== 'string' || input.stop_hook_active) return null
  const lines = unboxed(text); if (!labelled(lines, WALK) || !labelled(lines, LEFT) || !lines.some(l => JOB.test(l))) return null
  try {
    let left = whole(lines), had = false
    // a print taken out leaves a mark in its place, or what stood round it could close up to another
    for (const p of prints(store, now)) while (left.includes(p)) { left = left.replace(p, () => '\n\0\n'); had = true }
    const why = PRINT.test(left) ? OTHER : had ? null : NONE
    return why && { decision: 'block', reason: why + RUN }
  } catch { return { systemMessage: 'NOT CHECKED: the look for the program\'s print broke here. This report is the chat\'s own word.' } }
}

const real = p => { try { return realpathSync.native(p).toLowerCase() } catch { return p } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  let raw = '', input = null; process.stdin.setEncoding('utf8'); for await (const part of process.stdin) raw += part
  try { input = JSON.parse(raw) } catch { /* no input: nothing to look at */ }
  const said = answer(input); if (said) process.stdout.write(JSON.stringify(said))
}
