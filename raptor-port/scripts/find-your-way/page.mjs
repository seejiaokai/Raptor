#!/usr/bin/env node
/* WRITES docs/find-your-way.md FROM THE ROUTES (his D4634, 27 Dec 26; [FIND-YOUR-WAY]) — routes.mjs beside this file is
   the one source; the page is never edited by hand, so the page and the check that presses the routes cannot disagree.

     node scripts/find-your-way/page.mjs           write the page
     node scripts/find-your-way/page.mjs --check   write nothing; red when the page is not what the routes say

   The Docs guard (.github/workflows/docs-guard.yml) runs the same comparison on every pull request, a notes-only one
   included; e2e/find-your-way.spec.ts runs it beside the routes. */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { AREAS, PAGES, ROUTES } from './routes.mjs'

export const PAGE = fileURLToPath(new URL('../../docs/find-your-way.md', import.meta.url))

const HEAD = `# Find your way — where to click, by area

**Written by a script from \`raptor-port/scripts/find-your-way/routes.mjs\` — never edit this page by hand.** Every route here
is pressed on the built app, on a desktop and on a phone, by \`e2e/find-your-way.spec.ts\` on GitHub's run (D4634).

**How to use it.** Find your area below and read only that part. Each route gives the presses in order and, in \`code\`, the
control's own name for a script; what should show; and the trap, where there is one. The app's words for things:
\`docs/word-list.md\`. Traps of scripts: \`docs/walk-scripts.md\`.

**A walker does the plain-user round WITHOUT this page** (D4634): finding things as a person would is what that round
tests. A place that was hard to find is a note in the walk's report, and a task missing here is named there too.

**Built something people will set out to do?** Add its route in the same job, before any walk of it (the agent's reading: before the walk is sized or, with no walk, before the report), in \`routes.mjs\` (its head says how), then
\`node scripts/find-your-way/page.mjs\`. **A route went red?** Find out why first: correct it only if the change was meant;
otherwise the app is what broke.

## Before any route

- **Open a page.** On a desktop press its name in the top bar. On a phone press **☰**, then the name. In a script:
  \`#topnav [data-page="…"]\`, or \`#burger\` then \`#drawer [data-page="…"]\`, with ${Object.entries(PAGES).map(([k, v]) => `\`${k}\` (${v})`).join(', ')}.
- **Many controls are drawn twice**, a desktop copy and a phone copy, one of them hidden. A script takes the visible one:
  \`page.locator(sel).filter({ visible: true }).first()\`.
- **Which size:** a step marked *desktop* or *phone* is for that one only; the rest are the same on both.
- **The date.** The check holds the date at 9 December 2026. The demo's own records are in 2026: the schedule and its
  inputs in July, the Leave War in JAN - DEC 26. From 1 January 2027 choose that period in **VIEW** before a Leave War
  route, except to open a month for bidding: every month of 2026 is over by then, so use one still to come.
- **A person in a selector** is his hidden id, not his callsign (\`slash\` is Blade, \`ammo\` is Cinder, \`dj\` is Ace,
  \`wolf\` is Static, \`slipway\` is Drifter).
`

const ctl = sel => '`' + sel + '`'
const step = s => {
  const only = s.only ? `*${s.only === 'desk' ? 'desktop' : 'phone'}:* ` : ''
  return `${only}${s.say} — ${ctl(s.tap || s.type || s.pick)}`
}
/* numbered as a person counts them on one size: a phone's own steps carry on from the number the desktop's began at */
function numbered(steps) {
  const n = { desk: 0, phone: 0 }
  return steps.map(s => {
    for (const k of ['desk', 'phone']) if (!s.only || s.only === k) n[k]++
    return `${s.only ? n[s.only] : Math.max(n.desk, n.phone)}. ${step(s)}`
  })
}

export function page() {
  const out = [HEAD]
  for (const [id, name] of AREAS) {
    out.push(`## ${name}\n`)
    for (const r of ROUTES.filter(r => r.area === id)) {
      const from = r.start === 'signin' ? 'the sign-in card' : PAGES[r.start]
      out.push(`### ${r.task}\n`)
      out.push(`From **${from}**${r.who === 'admin' ? ', as an admin' : ''}${r.after ? `, once you have done **${ROUTES.find(x => x.id === r.after).task}** (\`${r.after}\`)` : ''}. Route \`${r.id}\`.\n`)
      out.push(numbered(r.steps).join('\n') + '\n')
      const proof = p => `${p.say} — ${p.see ? ctl(p.see) : `${ctl(p.gone)} gone`}`
      out.push(`**Shows:** ${proof(r.shows)}${r.shows.phone ? `\n\n**On a phone:** ${proof(r.shows.phone)}` : ''}${r.trap ? `\n\n**Trap:** ${r.trap}` : ''}\n`)
    }
  }
  return out.join('\n')
}

/* the routes themselves, checked before the page is written: an unknown area or page, or an id used twice */
export function faults() {
  const bad = [], ids = new Set()
  for (const r of ROUTES) {
    if (ids.has(r.id)) bad.push(`two routes are called "${r.id}"`)
    ids.add(r.id)
    if (!AREAS.some(a => a[0] === r.area)) bad.push(`${r.id}: no area "${r.area}"`)
    if (r.start !== 'signin' && !PAGES[r.start]) bad.push(`${r.id}: no page "${r.start}"`)
    if (r.after && (!ROUTES.some(x => x.id === r.after && x.start === r.start && x.who === r.who && !x.after))) bad.push(`${r.id}: "after" names no route of the same page and person`)
    if (!r.steps.length || !r.shows?.say || !(r.shows.see || r.shows.gone)) bad.push(`${r.id}: needs its steps and what shows`)
    for (const s of r.steps) if (!s.say || [s.tap, s.type, s.pick].filter(Boolean).length !== 1) bad.push(`${r.id}: a step needs its words and exactly one of tap, type or pick`)
  }
  return bad
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fileURLToPath(new URL(`file://${process.argv[1].replaceAll('\\', '/').replace(/^([A-Za-z]:)/, '/$1')}`))) {
  const bad = faults()
  if (bad.length) { console.error('routes.mjs:\n  ' + bad.join('\n  ')); process.exit(1) }
  if (process.argv.includes('--check')) {
    let now = ''
    try { now = readFileSync(PAGE, 'utf8') } catch { /* no page yet: reported below */ }
    if (now.replaceAll('\r\n', '\n') !== page()) { console.error('docs/find-your-way.md is not what the routes say — run: node scripts/find-your-way/page.mjs'); process.exit(1) }
    console.log(`docs/find-your-way.md: ${ROUTES.length} routes, level with routes.mjs`)
  } else {
    writeFileSync(PAGE, page())
    console.log(`docs/find-your-way.md written: ${ROUTES.length} routes`)
  }
}
