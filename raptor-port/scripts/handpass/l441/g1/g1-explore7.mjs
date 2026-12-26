// g1-explore7 v1: Hunter on 142 Edit Schedule: type a day note (a mutation), look at Undo + the change-history window
import { mk, done, closeAll, signIn, signOut, vis, sleep, say, J, shot, go, pick, hit, W } from './g1-lib.mjs'
import { undoState } from './g1-util.mjs'
say('g1-explore7 v1')
const s = await mk({ state: W('g1') })
try {
  await signIn(s, 'hunter'); await go(s, 'editsched'); await sleep(1500)
  say('notes els', J(await s.page.evaluate(() => [...document.querySelectorAll('#eWeek .day')][0] ? [...document.querySelectorAll('#eWeek .day')][0].querySelectorAll('[data-notepub], [data-txt], textarea, [contenteditable], .snotes, [data-note]').length + ' | ' + [...document.querySelectorAll('#eWeek .day')][0].innerHTML.match(/<[^>]*(Scheduler notes|No notes yet)[^>]*>/gi) : 'none')))
  say('notehtml', await s.page.evaluate(() => { const d = document.querySelector('#eWeek .day'); const i = d.innerHTML.indexOf('No notes yet'); return d.innerHTML.slice(Math.max(0, i - 700), i + 100) }))
  say('histbtn', await s.page.evaluate(() => [...document.querySelectorAll('.topbar button, #topbar button, header button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.id + '|' + (b.title || '') + '|' + b.textContent.trim().slice(0, 15)).join(' ;; ')))
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
