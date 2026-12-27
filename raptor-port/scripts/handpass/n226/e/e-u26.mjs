// e-u26 v1 (walker E, chat 226, 1 Dec 26) - U26: unfinished work at navigation, RECORD only (KR not built), desktop 125%.
// World u26.json (made by presses: base + Nova and Blaze waiting on 149 + Merlin archived + walkreq@mail waiting on 142).
// Each run a fresh context: sign in, pick 149, Admin -> Users, set ONE piece of work up (in view, or hidden by "zzqq"),
// press ONE navigation, record, come back to 149's Users, record, clear the search, record.
//   kinds: A a changed whole row (Osprey's sign-in typed walk9@mail) - B Ranger's changed short row (None picked) -
//          C a changed archived row (Merlin's callsign typed Walkmerlin) - D a filled Add form (Walkadd / WA) -
//          E a changed Give access (Nova's initials typed NX)
//   navs:  pick (the squadron pick to 142) - member (the role badge: member view and back) - page (Quals and back) -
//          bell (the bell: walkreq's 142 line, a cross-squadron landing) - edit ("Edit on 142 →", short row in view only)
//          - undo (Undo, after an undoable change made first in the session: Osprey given View of 142 on 142's page)
// ONLY=<user>:<kind>:<vis>:<nav>,... picks runs (any part may be *). node scripts/handpass/n226/e/e-u26.mjs (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, pick, tap, sleep, say, FACT, go, curPage, barSq, noteNow, close, closeAll, TMP, PID, rowSel, foldSel, foldUnit, lineBtn, openRow, order, pic, shot, retype, focusNow } from './e-lib.mjs'
say('e-u26 v1')
const STATE = JSON.parse(readFileSync(resolve(TMP, 'u26.json'), 'utf8'))
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const want = id => !ONLY.length || ONLY.some(f => f.split(':').every((x, i) => x === '*' || x === id.split(':')[i]))
const out = []
const J = JSON.stringify

/* what of the five pieces of work stands on the page now */
const work = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const v = s => { const e = document.querySelector(s); return shown(e) ? e.value : null }
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(shown)
  const row = ed?.closest('.acc-row')
  const pressed = ed ? [...ed.querySelectorAll('[aria-label^="Access to "]')].map(g => g.getAttribute('aria-label').replace('Access to ', '') + '=' + ([...g.querySelectorAll('button[aria-pressed="true"]')].map(b => b.dataset.line).join('') || '?')) : []
  const give = [...document.querySelectorAll('#admWaiting .acc-row.req')].find(r => r.querySelector('#apvGo'))
  return {
    row: ed ? { pid: row?.dataset.person, where: row?.closest('#accArchList') ? 'archived' : row?.closest('[data-testid="acc-folds"]') ? 'fold' : 'people', short: ed.dataset.short === '1', signIn: v('#accEdName'), arCs: v('#accArCs'), lines: pressed } : null,
    add: shown(document.querySelector('#accAddBlock')) ? { cs: v('#accAddCs'), ini: v('#accAddIni') } : null,
    give: give ? { req: give.querySelector('.acc-name')?.textContent.trim(), ini: v('#apvIni'), cs: v('#apvCs') } : null,
  }
})
const filt = w => w.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b && b.getBoundingClientRect().width > 1 ? b.textContent.trim() : null })
const dialogs = w => w.page.evaluate(() => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], dialog[open], .dlg')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
const where = async w => ({ sq: await barSq(w), page: await curPage(w), find: await w.page.evaluate(() => { const e = document.querySelector('#accFind'); return e && e.getBoundingClientRect().width > 1 ? e.value : null }), filter: await filt(w), member: await w.page.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim() ?? null) })

async function setup(w, kind) {
  const p = w.page
  if (kind === 'A') { await tap(w, rowSel(PID.us9), 600); await p.fill('#accEdName', 'walk9@mail'); await sleep(200) }
  if (kind === 'B') {
    const u = await foldUnit(w, 142); if (!(await p.locator(`${foldSel(u)}[aria-expanded="true"]`).count())) await tap(w, foldSel(u), 500)
    await tap(w, rowSel(PID.us, u), 600); await tap(w, lineBtn(149, 'none'), 300)
  }
  if (kind === 'C') { await tap(w, '#accArchToggle', 500); await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 600); await p.fill('#accArCs', 'Walkmerlin'); await sleep(200) }
  if (kind === 'D') { await tap(w, '#accAddOpen', 600); await p.fill('#accAddCs', 'Walkadd'); await p.fill('#accAddIni', 'WA'); await sleep(200) }
  if (kind === 'E') { const b = p.locator('#admWaiting .acc-row.req').filter({ hasText: 'nova@mail' }).locator('[data-approve]'); await tap(w, b, 700); await p.fill('#apvIni', 'NX'); await sleep(200) }
}
async function backTo149(w) {
  if ((await barSq(w))?.startsWith('149') !== true) await pick(w, 149)
  if (await curPage(w) !== 'admin' || !(await w.page.locator('#accTop:visible').count())) await users(w)
  await sleep(400)
}
async function nav(w, n) {
  const p = w.page
  if (n === 'pick') await pick(w, 142)
  if (n === 'member') await tap(w, '#roleBadge', 1000)
  if (n === 'page') await go(w, 'quals')
  if (n === 'bell') await tap(w, '#notifyBell', 1000)
  if (n === 'edit') await tap(w, '#accEdEditOn', 1000)
  if (n === 'undo') { const u = p.locator('#undoBtn'); const st = await u.evaluate(b => ({ disabled: b.disabled, title: b.title })); FACT('undo.btn', st); if (!st.disabled) await u.click(); await sleep(900) }
}
async function back(w, n) {
  if (n === 'member') { await tap(w, '#roleBadge', 1000) }
  if (n === 'page') { await go(w, 'admin'); await sleep(300) }
  await backTo149(w)
}

async function run(user, kind, vis, n) {
  const id = `${user}:${kind}:${vis}:${n}`
  if (!want(id)) return
  const w = await world({ state: STATE })
  const p = w.page
  const tag = `U26-${user}-${kind}-${vis}-${n}`
  try {
    await signIn(w, user)
    if (n === 'undo') {
      /* an undoable change first, in this session: on 142's page Osprey's short row under "▸ 149" -> View of 142, Save */
      if (!(await barSq(w))?.startsWith('142')) await pick(w, 142)
      await users(w)
      const u = await foldUnit(w, 149); await tap(w, foldSel(u), 500)
      await tap(w, rowSel(PID.us9, u), 600); await tap(w, lineBtn(142, 'view'), 300); await tap(w, '#accEdSave', 900)
      FACT(tag + '.undoable', await noteNow(w))
    }
    await backTo149(w)
    await setup(w, kind)
    if (vis === 'hidden') await retype(w, 'zzqq')
    const before = { at: await where(w), work: await work(w), order: await order(w) }
    await sleep(2600) /* the set-up's own note gone before the press */
    await nav(w, n)
    const dlg = await dialogs(w)
    const after = { note: await noteNow(w), dialogs: dlg, at: await where(w), work: await work(w), focus: await focusNow(w) }
    const s1 = await shot(w, tag + '-1-after-press', { x: 0, y: 0, w: 1536, h: 420 })
    if (dlg.length) await p.keyboard.press('Escape').catch(() => {})
    await back(w, n)
    const ret = { at: await where(w), work: await work(w), order: await order(w) }
    const s2 = await pic(w, tag + '-2-back-on-149', { maxH: 1100 })
    if (ret.at.find) await retype(w, '')
    const cleared = { at: await where(w), work: await work(w), order: (await order(w))?.slice(0, 12) }
    const s3 = await pic(w, tag + '-3-cleared', { maxH: 1100 })
    const r = { id, before, after, ret, cleared, errs: w.errs, pics: [s1, s2, s3] }
    out.push(r)
    say(`RUN ${id} | before ${J(before.at)} ${J(before.work)} | press: note=${J(after.note)} dlg=${J(dlg)} at=${J(after.at)} work=${J(after.work)} | back: ${J(ret.at)} ${J(ret.work)} | cleared: ${J(cleared.work)} | ${r.pics.join(', ')}`)
  } catch (e) { say(`RUN ${id} | NOT WALKED: ${String(e).slice(0, 200)}`); out.push({ id, error: String(e).slice(0, 300) }); await shot(w, tag + '-error').catch(() => {}) }
  finally { await close(w) }
}

try {
  for (const user of ['ad2', 'ad']) {
    for (const kind of ['A', 'B', 'C', 'D', 'E']) {
      for (const vis of ['view', 'hidden']) {
        for (const n of ['pick', 'member', 'page', 'bell', 'undo']) {
          if (user === 'ad' && (vis === 'view' || n === 'member' || n === 'undo')) continue /* Saber: the hidden set, three presses */
          await run(user, kind, vis, n)
        }
      }
    }
    await run(user, 'B', 'view', 'edit')
  }
} finally { writeFileSync(resolve(TMP, 'u26.json.out' + (ONLY.length ? '.only' : '') + '.json'), J(out, null, 1)); await closeAll() }
