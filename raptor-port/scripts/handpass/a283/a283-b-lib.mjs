// a283-b-lib v1 (chat A283, Walker B, 5 Dec 26) — Walker B's helpers for Group 3 (bug reports), on top of a283-lib
// (never edits it). Every helper presses the app's own controls: Help's Category box (#bugCat), its "What happened"
// box (#bugText) and "Send report" (#bugSend); reads what Help draws (#bugFile, #bugMine, #bugAdmin, #bugList).
export * from './a283-lib.mjs'
import * as L from './a283-lib.mjs'

/* Help, through the page's own link (the top bar on a desktop, the ☰ drawer on a phone) */
export async function help(s) { await L.go(s, 'help'); await L.sleep(500) }

/* one report: Help opened if not already, a category picked, the words put in, "Send report" pressed.
   mode 'fill' (the default) fills the box; 'type' types it key by key; 'paste' inserts it as one paste-like insert.
   Returns { notes, value } — the notes said after the press and what the box held at the press */
export async function fileBug(s, cat, text, { name = null, mode = 'fill' } = {}) {
  if (await L.curPage(s) !== 'help') await help(s)
  if (cat) await L.selectIn(s, '#bugCat', cat)
  const box = s.page.locator('#bugText')
  if (mode === 'fill') await box.fill(text)
  else {
    await box.fill('')
    await L.press(s, '#bugText', null, 200)
    if (mode === 'type') await s.page.keyboard.type(text, { delay: 0 })
    else await s.page.keyboard.insertText(text)
  }
  const value = await box.inputValue()
  const m = await L.notesMark(s)
  await L.press(s, '#bugSend', name, 900)
  const notes = await L.notesSince(s, m)
  return { notes, valueLen: value.length, value }
}

/* what Help draws, measured: the lead sentences, the two lists (each row: its number box — text, PAINTED colour —, its
   category chip, NEW badge, the date line, the text), the count line, the page's own sideways scroll */
export const helpRead = s => s.page.evaluate(() => {
  const vis = e => !!e && e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().height > 1 && getComputedStyle(e).visibility !== 'hidden'
  const rowOf = r => {
    const num = r.querySelector('.bughead .bl-sqn')
    const cat = r.querySelector('.bugcat'), when = r.querySelector('.bugwhen'), txt = r.querySelector('.bugtext'), nw = r.querySelector('.bugnew')
    const rr = r.getBoundingClientRect()
    return { id: r.dataset.bugid, num: vis(num) ? { t: num.textContent.trim(), color: getComputedStyle(num).color, bg: getComputedStyle(num).backgroundColor, left: Math.round(num.getBoundingClientRect().left), top: Math.round(num.getBoundingClientRect().top), right: Math.round(num.getBoundingClientRect().right) } : (num ? 'hidden' : null),
      cat: cat ? cat.textContent.trim() : null, catTop: cat ? Math.round(cat.getBoundingClientRect().top) : null, isNew: vis(nw), when: when ? when.textContent.trim() : null,
      text: txt ? txt.textContent : null, textLen: txt ? txt.textContent.length : null, left: Math.round(rr.left), right: Math.round(rr.right),
      buttons: [...r.querySelectorAll('button, a, [contenteditable="true"], input, textarea, select')].length }
  }
  const file = document.getElementById('bugFile'), mine = document.getElementById('bugMine'), adm = document.getElementById('bugAdmin')
  return {
    page: window.CURPAGE ?? null,
    file: vis(file),
    lead: [...document.querySelectorAll('#bugFile .help-lead')].map(e => e.textContent.trim()),
    headings: [...document.querySelectorAll('.help-inner h2, .help-inner h3, .help-inner h4')].filter(vis).map(e => e.textContent.trim()),
    mine: vis(mine) ? [...mine.querySelectorAll('.bugrow')].map(rowOf) : null,
    admin: vis(adm) ? { count: (adm.querySelector('.help-lead')?.textContent || '').trim(), rows: [...adm.querySelectorAll('.bugrow')].map(rowOf) } : null,
    sideScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cats: [...document.querySelectorAll('#bugCat option')].map(o => o.value),
    maxLength: document.getElementById('bugText')?.maxLength ?? null,
    boxValue: document.getElementById('bugText')?.value ?? null,
  }
})
/* the whole Help column's words a person sees, for a RECORD */
export const helpWords = s => s.page.evaluate(() => (document.querySelector('.help-inner')?.innerText || '').replace(/\n{2,}/g, '\n').trim())

/* the bell, read without pressing: lit or not (the a283-lib read) */
export const lit = s => L.bellLit(s)
/* the bell pressed: what it said and where it went */
export async function bellPress(s, name = null) {
  const sel = await L.bellSel(s); if (!sel) return { none: true }
  const m = await L.notesMark(s)
  await L.press(s, sel, name, 900)
  return { sel, notes: await L.notesSince(s, m), page: await L.curPage(s), listOpen: await L.bellOpenNow(s) }
}
/* does a REPORT ring him? (his bell may also be lit by other lines) — the bell's own press tells: a report waiting goes
   to Help with "N new bug report(s)"; anything else opens the list (closed again) */
export async function reportRing(s, name = null) {
  /* (v2: a note still standing from an earlier press — "1 new bug report" — is re-recorded by the note recorder after a
     new press (it marks every press), and read as the new press's words: lot2's two FAILs, reproduced as the script's
     own in a283-b-repro1. So the press waits until no note stands, up to 8 s.) */
  for (let i = 0; i < 40 && (await L.note(s)); i++) await L.sleep(200)
  const lit = await L.bellLit(s)
  const pr = await bellPress(s, name)
  const bug = /new bug report/.test((pr.notes || []).join(' ')) && pr.page === 'help'
  if (pr.listOpen) await L.bellClose(s)
  return { lit, bug, said: pr.notes, page: pr.page }
}
/* the badge's words and whether it is a button */
export const badge = s => s.page.evaluate(() => { const b = document.getElementById('roleBadge'); return b && b.getBoundingClientRect().width > 0 ? { t: b.textContent.trim(), tag: b.tagName } : null })
/* switch the role view through the app's own control: the bar's badge (desktop) or the drawer's button (phone) */
export async function switchView(s, name = null) {
  if (await L.shown(s, 'button#roleBadge')) { await L.press(s, 'button#roleBadge', name, 1000); return 'bar' }
  await L.press(s, '#burger', null, 700)
  const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /Switch to the member view|Back to the admin view/.test(b.textContent)); if (!b) return false; b.setAttribute('data-a283bsw', '1'); return true })
  if (!ok) { await s.page.keyboard.press('Escape'); return null }
  await L.press(s, '[data-a283bsw="1"]', name, 1000); return 'drawer'
}
/* THE WORLD, through the app's own doors, as Saber on the desktop (walker C's recipe, a283-c-world.mjs, which passed):
   + New squadron 150 (its first admin from the form's own list — Kestrel, the only other admin offered); Hunter Plan of
   149 and View of 150; Ranger View of 149 and 150. Each step read back before a lot relies on it. Signs out at the end. */
export async function worldUp(s) {
  await L.signIn(s, 'ad')
  await L.adminCat(s, 'Squadrons')
  await L.press(s, '#sqNew', null, 400)
  const opts = await s.page.evaluate(() => [...document.querySelectorAll('#sqNewAdmin option')].map(o => o.textContent.trim()))
  await L.press(s, '#sqNewCancel', null, 400)
  const first = opts.find(o => /^Kestrel/.test(o)) || opts.find(o => /^Hunter/.test(o))
  await L.newSquadron(s, 150, first)
  const menu = await L.menuOrder(s)
  for (const [cs, num, v] of [['Hunter', '149', 'plan'], ['Hunter', '150', 'view'], ['Ranger', '149', 'view'], ['Ranger', '150', 'view']]) await L.setAccess(s, cs, num, v)
  const lines = {}
  for (const cs of ['Hunter', 'Ranger']) {
    await L.users(s); await L.openRow(s, cs)
    lines[cs] = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-sq"] [aria-label^="Access to"]')].map(g => g.getAttribute('aria-label') + ': ' + [...g.querySelectorAll('button')].filter(b => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')).map(b => b.dataset.line).join(',')).join('|'))
    await L.press(s, '#accEdCancel', null, 300); await L.closeSearch(s)
  }
  await L.go(s, 'viewsched')
  const ok = menu.includes('150') && /149: plan/.test(lines.Hunter) && /150: view/.test(lines.Hunter) && /149: view/.test(lines.Ranger) && /150: view/.test(lines.Ranger)
  L.row('world: 150 made (first admin ' + first + '), Hunter Plan 149 + View 150, Ranger View 149 + 150 — read back', ok ? 'PASS' : 'FAIL', { menu, lines })
  await L.signOut(s)
  return ok
}
export const beat = async () => { try { const { execSync } = await import('node:child_process'); execSync('node scripts/gatelock.mjs beat', { stdio: 'ignore' }) } catch {} }
