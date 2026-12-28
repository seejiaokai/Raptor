#!/usr/bin/env node
/* Stop hook: A CLOSING REPORT WITHOUT THE PROGRAM'S PRINT COMES BACK ONCE ([REPORT-PRINTED], part B, his D4643).
 * raptor-port/scripts/report.mjs says what GitHub and git prove of a job. The claim it is there for ("GitHub is checking it", when nothing had started) is made by chats that
 * do not know they are wrong, so the asking must not hang on their remembering. At the end of a chat's turn its last message is looked at, and goes back
 *  - with a print that is none the program made in the last 15 minutes, line for line, or
 *  - as a closing report (the two lines bug-check-order.md §9 asks of one, Walk and Not checked) that speaks of GitHub or of going live and holds no print.
 * A turn that any hook has sent back before goes through: no chat is ever held, and nothing need be remembered. It asks nobody, runs nothing and writes nothing. If it breaks on
 * such a message, that goes through and the app is given a line to show. It stands against forgetting, not against bad faith.
 * The plan: raptor-port/docs/superpowers/plans/2026-12-28-report-asked-design.md. Tests: node --test .claude/hooks/report-printed.test.mjs */
import { readFileSync, readdirSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const line = word => new RegExp(`(?:^|·|[.!?]\\s)[\\s>*_\`|#-]*${word}\\b[*_\`\\s]*[:|]`, 'm'), WALK = line('Walk'), LEFT = line('Not checked')
const JOB = /\bGitHub\b|pull request|\bmerged?\b|\blive\b/i, PRINT = /^(?:END OF )?PRINTED CHECK\b/m, FRESH = 15 * 60e3
// every chat's hooks run from the main folder, and a chat's own folder may be too old to hold the program: so its whole path, which either shell takes in quotes
const RUN = ` Run: node "${fileURLToPath(new URL('../../raptor-port/scripts/report.mjs', import.meta.url)).replace(/\\/g, '/')}" <the number of every pull request it speaks of; none if there is none>, with --test "<words of its title>" for each test it says was written. Put right whatever the print contradicts. Paste the print in unchanged, under the report's own lines and above what he does next, each of its lines whole and on a line of its own, never in a code box, and send the WHOLE message again, its links and question too: he reads only the last one. No second notification to his phone. If the program does not run, write NOT CHECKED and why in its place. If this is no closing report, or the print is only an example, send the same message again as it was. You are asked once.`
const NONE = 'This closing report has no print of the program\'s (his D4643).', OTHER = 'The print in this message is not one that the program made in the last 15 minutes, line for line (his D4643).'

/** The lines that stand in no code box: a handoff's prompt or an example is not what the message itself says. A box nobody closed runs to the end. */
function unboxed(text) {
  let box = null
  return text.split(/\r?\n/).filter(l => {
    const [, mark, more] = /^[\s>]*(`{3,}(?!.*`)|~{3,})(.*)$/.exec(l) ?? []
    if (box) { if (mark?.startsWith(box) && !more.trim()) box = null; return false }
    box = mark ?? null; return !mark
  })
}
/** A line without its dress: quote and list marks before it, bold signs at its ends, the backslash before a sign Markdown would take for its own, the width of its spaces. */
const bare = l => l.trim().replace(/^[\s>]+/, '').replace(/^[-*+•]\s+/, '').replace(/^\*\*|\*\*$/g, '').replace(/\\([\\`*_~[\]<>|&$])/g, '$1').replace(/\s+/g, ' ').trim()
const whole = lines => `\n${lines.map(bare).filter(Boolean).join('\n')}\n`

/** The prints made in the last 15 minutes: the program names each file by its minute. */
function prints(store, now) {
  const from = new Date(now - FRESH).toISOString().replace(/[:.]/g, '-')
  let names; try { names = readdirSync(store) } catch (e) { if (e.code === 'ENOENT') return []; throw e }
  return names.filter(n => /^\d{4}-.*\.md$/.test(n) && n >= from).map(n => whole(readFileSync(join(store, n), 'utf8').split(/\r?\n/)))
}
/** What the hook says to the end of a turn: its output, or null for a message that goes through untouched. */
export function answer(input, { now = Date.now(), store = join(homedir(), '.claude', 'report-printed') } = {}) {
  const text = input?.last_assistant_message; if (typeof text !== 'string' || input.stop_hook_active) return null
  const lines = unboxed(text), said = lines.join('\n'), report = WALK.test(said) && LEFT.test(said) && JOB.test(said)
  let left = whole(lines), had = false; if (!report && !PRINT.test(left)) return null
  try {
    for (const p of prints(store, now)) while (left.includes(p)) { left = left.replace(p, () => '\n'); had = true }
    const why = PRINT.test(left) ? OTHER : report && !had ? NONE : null
    return why && { decision: 'block', reason: why + RUN }
  } catch { return { systemMessage: 'NOT CHECKED: the look for the program\'s print broke here. This report is the chat\'s own word.' } }
}

const real = p => { try { return realpathSync.native(p).toLowerCase() } catch { return p } }
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  let raw = '', input = null; for await (const part of process.stdin) raw += part
  try { input = JSON.parse(raw) } catch { /* no input: nothing to look at */ }
  const said = answer(input); if (said) process.stdout.write(JSON.stringify(said))
}
