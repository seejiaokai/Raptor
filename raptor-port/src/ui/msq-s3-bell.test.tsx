// @vitest-environment jsdom
/* THE BELL'S SQUADRON NUMBER, FIRST ON EVERY LINE (step BL1 of the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §19.5, §21.3, as the step-0 read states it —
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md, "BL1 exactly" and F1; his D2624, D2638, D2731, D2730 Q1,
   D2319; the approved drawings docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3d-d-both-crop.png, e3d-p-both-crop.png,
   e3h-d-bell-crop.png, e3h-p-bell-crop.png).
   - NUMBERS SHOW only while his Show row has more than one squadron switched on. Then every listed line that is not
     about his own account wears its OWN squadron's number — his home's too, whichever squadron is picked — at the very
     start of the title row: after the unread dot, before the bold name, in a column as wide as the widest number shown,
     so the names start in one column. His own account's lines keep the column's place, empty.
   - A NAME'S HOME NUMBER: a line about a man of another squadron than the line's (a Plan line) wears his home number
     straight after his name. The list works it out from the line's subject, on the line's own day; the writer of the
     line adds no number to its words.
   - ONE squadron switched on: no number, no column, no home number — but a line of another squadron than his home that
     still reaches him keeps the grey number it had after its name, with a Show row or without (fix round 1;
     ui/msq-s3-bell-othersqn.test.tsx).
   - THE SHOW ROW'S ORDER: home first, then by number — the one order (state/units-model.ts squadronOrder, D2730 Q1).
   V21, V22, V21b. Each seen failing on the code before the step (the build report says how). Colours are BL1b's
   (ui/msq-s3-colours.test.tsx). The world: three squadrons (test-support/msq-world.ts withThird — his D2630): Saber the
   master admin, home 142; Hunter 142's admin with Plan of 149 and View of 150; Ranger 142's member with View of 149 and
   of 150; Kestrel 149's admin; Osprey 149's member; Mako 150's own admin. Wed 15 Jul 26, 09:00. */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, cleanup, act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs, PID, ACCT, on, moveMan } from '../test-support/msq-world'
import { NOTICES, noticesFor, isAcctNotice, type Notice } from '../state/notices'
import { saveAccess } from '../state/accounts'
import { pickSquadron } from '../state/pick'
import { UNIT } from '../engine/unitview'
import { setBellList } from './pops'
import { BellList } from './topbits'

/* (the bell's lines are one list in memory: emptied before the world's set-up writes its own) */
beforeEach(() => { NOTICES.length = 0 })
withThird()
afterEach(() => { cleanup(); setBellList(false) })

function openList() {
  setBellList(true)
  return render(<BellList />)
}
const $ = (sel: string) => document.querySelector<HTMLElement>(sel)
const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)]
const chips = () => $$('[data-testid="bell-show"] button').map(b => `${b.textContent}${b.getAttribute('aria-pressed') === 'true' ? ' on' : ''}`)
const chip = (num: string) => $$('[data-testid="bell-show"] button').find(b => b.textContent === num)!
const press = (num: string) => act(() => { fireEvent.click(chip(num)) })
const lineEl = (n: Notice) => $(`[data-testid="bell-line-${n.id}"]`)

/* ONE LINE AS IT IS DRAWN, part by part, in the order the title row holds them:
     col   — the number column at the row's start: the number it shows, '' for the empty place, null where there is no column
     name  — the bold name
     home  — the number box straight after the name (a man's home squadron), or null
     first — what the title row's first element is ('col' or 'name')
     sizes — the numbers the column is sized by (one column: every line carries the same) */
function drawn(n: Notice) {
  const el = lineEl(n)
  if (!el) return null
  const t = el.querySelector('.bl-t')!
  const col = t.querySelector('.bl-col')
  const name = t.querySelector('.bl-name')!
  const after = name.nextElementSibling
  return {
    col: col ? (col.querySelector('.bl-sqn')?.textContent ?? '') : null,
    name: name.textContent,
    home: after && after.classList.contains('bl-sqn') ? after.textContent : null,
    first: t.firstElementChild === col ? 'col' : t.firstElementChild === name ? 'name' : 'other',
    sizes: col ? [...col.querySelectorAll('.bl-sqw')].map(x => x.textContent).join(' ') : null,
  }
}

/* a line of his bell, made here (the drawing is what is tested, not how the line was written — the plan's §21:
   "the bell's V38 asserts the drawing from a line it makes itself") */
let seq = 0
function line(to: string, u: string | undefined, part: any, extra: Partial<Notice> = {}): Notice {
  const n = { id: 's3b' + (++seq), to, by: null, at: Date.now() - 5000 + seq, iid: '', name: '', day: '2026-07-15', what: [part], ...(u ? { u } : {}), ...extra } as Notice
  NOTICES.push(n)
  return n
}
const posted = (to: string, u: string, who: string) => line(to, u, { k: 'po', who, o: 'overseas', acct: true })
const planGiven = (to: string, u: string, num: string, who: string, by: string, extra: Partial<Notice> = {}) =>
  line(to, u, { k: 'sqplan', who, c: 'given', num }, { by, ...extra })
const acctLine = (to: string, by: string) => line(to, undefined, { k: 'acct', c: 'plan', num: '149' }, { by })

/* Saber's bell with a line of each squadron, a Plan line about a man of another squadron, and a line about his own account */
function sabersBell() {
  const l142 = posted(PID.saber, 'u142', PID.ranger)
  const l149 = posted(PID.saber, 'u149', PID.osprey)
  const l150 = posted(PID.saber, third.u150, PID.mako)
  const plan = planGiven(PID.saber, 'u149', '149', PID.hunter, PID.kestrel)
  const own = acctLine(PID.saber, PID.kestrel)
  return { l142, l149, l150, plan, own }
}

describe('V21 — more than one squadron switched on: every line wears its own squadron\'s number, first', () => {
  it('Saber, Show 142, 149 and 150 on: each line starts with its own squadron\'s number, his home\'s too; the names start in one column', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    press('149'); press('150')
    expect(chips()).toEqual(['142 on', '149 on', '150 on'])
    expect(drawn(b.l142)).toMatchObject({ col: '142', name: 'Ranger', home: null, first: 'col' })
    expect(drawn(b.l149)).toMatchObject({ col: '149', name: 'Osprey', home: null, first: 'col' })
    expect(drawn(b.l150)).toMatchObject({ col: '150', name: 'Mako', home: null, first: 'col' })
    /* one column: every line's column is sized by the same numbers — the ones shown on this bell */
    for (const n of [b.l142, b.l149, b.l150, b.plan, b.own]) expect(drawn(n)!.sizes, 'sized as every other line').toBe('142 149 150')
    /* the number is the title row's own first thing, inside the line's words — after the unread dot, which stays the
       line's first child */
    const el = lineEl(b.l149)!
    expect(el.firstElementChild!.classList.contains('bl-dot'), 'the unread dot first').toBe(true)
    expect(el.querySelector('.bl-main .bl-t .bl-col'), 'the number inside the title row').not.toBeNull()
    /* the words are untouched: no number written into the name or under it */
    expect(el.querySelector('.bl-what')!.textContent).toBe('Posted out · archived, account suspended')
  })
  it('the same whichever squadron is picked — 142, 149 or 150', async () => {
    const b = sabersBell()
    signInAs('saber')
    let r = openList()
    press('149'); press('150')
    const want = [b.l142, b.l149, b.l150, b.plan, b.own].map(n => JSON.stringify(drawn(n)))
    for (const u of ['u149', third.u150, 'u142']) {
      r.unmount(); setBellList(false)
      await act(async () => { await pickSquadron(u) })
      expect(UNIT, 'picked').toBe(u)
      r = openList()
      expect([b.l142, b.l149, b.l150, b.plan, b.own].map(n => JSON.stringify(drawn(n))), `with ${u} picked`).toEqual(want)
    }
  })
  it('his own account\'s line wears no number and keeps the column\'s place empty, its words starting where the others\' do (D2319, e3h)', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    press('149'); press('150')
    const d = drawn(b.own)!
    expect(d.col, 'the place is there, empty').toBe('')
    expect(d.first).toBe('col')
    expect(lineEl(b.own)!.querySelectorAll('.bl-sqn').length, 'no number box anywhere on it').toBe(0)
    expect(d.sizes, 'as wide as the others').toBe(drawn(b.l142)!.sizes)
    expect(d.home).toBeNull()
  })
  it('Hunter (Plan of 149, View of 150): his 142 and 149 lines numbered, no squadron line of 150 at all; his own account\'s lines none', () => {
    const l142 = posted(PID.hunter, 'u142', PID.ranger)
    const l149 = posted(PID.hunter, 'u149', PID.osprey)
    const l150 = posted(PID.hunter, third.u150, PID.mako)
    signInAs('hunter')
    openList()
    expect(chips(), 'both on as they start (D2202)').toEqual(['142 on', '149 on'])
    expect(drawn(l142)).toMatchObject({ col: '142', first: 'col' })
    expect(drawn(l149)).toMatchObject({ col: '149', first: 'col' })
    expect(drawn(l150), '150\'s line is not on his bell (View never shows its bell — D2191)').toBeNull()
    const own = noticesFor(PID.hunter).filter(n => isAcctNotice(n))
    expect(own.length, 'the set-up\'s lines about his own rights').toBeGreaterThan(0)
    for (const n of own) expect(drawn(n)).toMatchObject({ col: '', home: null, sizes: '142 149' })
  })
})

describe('V21 — a name\'s home number, straight after the name', () => {
  it('a Plan line of 149 about Hunter, 142\'s man: "149" first, then Hunter, then his home "142" — the words unchanged', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    press('149'); press('150')
    expect(drawn(b.plan)).toMatchObject({ col: '149', name: 'Hunter', home: '142', first: 'col' })
    const el = lineEl(b.plan)!
    expect(el.querySelector('.bl-day')!.textContent, 'the day after the home number').toBe('Wed 15 Jul')
    expect(el.querySelector('.bl-name')!.nextElementSibling!.nextElementSibling, 'name, home number, day').toBe(el.querySelector('.bl-day'))
    expect(el.querySelector('.bl-what')!.textContent, 'the writer adds no number to its words').toBe('Given Plan of 149 · Kestrel')
  })
  it('a man of the line\'s own squadron wears no home number', () => {
    const own149 = planGiven(PID.saber, 'u149', '149', PID.osprey, PID.kestrel)
    signInAs('saber')
    openList()
    press('149')
    expect(drawn(own149)).toMatchObject({ col: '149', name: 'Osprey', home: null })
  })
  it('his home is read on the line\'s own day: a line of 15 Jul still says 142 after he has moved, a line of the day he is 149\'s says nothing', () => {
    const before = planGiven(PID.saber, 'u149', '149', PID.ranger, PID.kestrel)
    signInAs('saber')
    expect(moveMan(PID.ranger, 'u149'), 'Ranger moves to 149 from 16 Jul').toMatchObject({ ok: true })
    on(17)
    const after = planGiven(PID.saber, 'u149', '149', PID.ranger, PID.kestrel, { day: '2026-07-17' })
    signInAs('saber')
    openList()
    press('149')
    expect(drawn(before), 'the 15 Jul line: he was 142\'s that day').toMatchObject({ col: '149', home: '142' })
    expect(drawn(after), 'the 17 Jul line: he is 149\'s, the line\'s own').toMatchObject({ col: '149', home: null })
  })
})

describe('a reading held, pinned as built — a move\'s own line', () => {
  /* Written after the code, seen passing: it holds what "his home on the line's own day" gives for the one line whose
     day IS the day he changed squadron. Not drawn, not ruled — put to him in the build report. */
  it('"Plan of 149 ended: he moved to 150", dated his move day, wears 150 after his name — where he is that day, not where he came from', () => {
    signInAs('saber')
    expect(moveMan(PID.hunter, third.u150), 'Hunter moves to 150 from 16 Jul').toMatchObject({ ok: true })
    on(16)
    const moved = line(PID.saber, 'u149', { k: 'sqplan', who: PID.hunter, c: 'moved', num: '149', mv: '150' }, { day: '2026-07-16' })
    signInAs('saber')
    openList()
    press('149')
    expect(lineEl(moved)!.querySelector('.bl-what')!.textContent).toBe('Plan of 149 ended: he moved to 150')
    expect(drawn(moved)).toMatchObject({ col: '149', name: 'Hunter', home: '150' })
  })
})

describe('V22 — one squadron switched on: no number, no column, no home number', () => {
  it('Saber, whose other squadrons start switched off: none until he switches a second on; none again with one left on, even one that is not his home', () => {
    const b = sabersBell()
    signInAs('saber')
    openList()
    expect(chips()).toEqual(['142 on', '149', '150'])
    expect(drawn(b.l142), 'his home\'s line, alone: today\'s bell').toMatchObject({ col: null, home: null, first: 'name' })
    expect(drawn(b.own)).toMatchObject({ col: null, first: 'name' })
    expect($$('.bl-col, .bl-sqn, .bl-sqw').length, 'no number, no column anywhere').toBe(0)
    press('149')
    expect(drawn(b.l142), 'a second switched on: his home\'s line is numbered too (D2624)').toMatchObject({ col: '142', first: 'col' })
    expect(drawn(b.l149)).toMatchObject({ col: '149' })
    expect(drawn(b.plan)).toMatchObject({ col: '149', home: '142' })
    /* 142 off: only 149 is switched on — one squadron shown, so no number, though it is not his home */
    press('142')
    expect(chips()).toEqual(['142', '149 on', '150'])
    expect(drawn(b.l149)).toMatchObject({ col: null, home: null, first: 'name' })
    expect(drawn(b.plan), 'no home number either').toMatchObject({ col: null, home: null })
    expect($$('.bl-col, .bl-sqn, .bl-sqw').length).toBe(0)
  })
  it('Kestrel, 149\'s own admin with no Show row: "Hunter / Given Plan of 149", no "149" and no "142"', () => {
    const plan = planGiven(PID.kestrel, 'u149', '149', PID.hunter, PID.saber)
    signInAs('kestrel')
    openList()
    expect($('[data-testid="bell-show"]'), 'no Show row').toBeNull()
    expect(drawn(plan)).toMatchObject({ col: null, name: 'Hunter', home: null, first: 'name' })
    expect($$('.bl-col, .bl-sqn, .bl-sqw').length).toBe(0)
  })
  /* A PIN OF TODAY, KEPT ON PURPOSE (a reading held — the build report's question 2). A bell with NO Show row is outside
     what D2624 and its drawings are about; where a line of another squadron still reaches such a man, today's bell says
     which squadron it is from (D2202) — and that was neither drawn nor ruled away, so step BL1 leaves it exactly as it
     was: grey, after the name, no column, no colour. Seen passing on the code before the step. */
  it('pin (left as today): a man with NO Show row told a line of another squadron — Ranger named in a 149 input — keeps today\'s grey "149" after its name; no column, no colour', () => {
    const borrowed = line(PID.ranger, 'u149', { k: 'in' }, { by: PID.kestrel, name: 'Duty', day: '2026-07-16' })
    const own = line(PID.ranger, 'u142', { k: 'in' }, { by: PID.hunter, name: 'Brief', day: '2026-07-16' })
    signInAs('ranger')
    openList()
    expect($('[data-testid="bell-show"]'), 'no Show row').toBeNull()
    expect(drawn(borrowed)).toMatchObject({ col: null, name: 'Duty', home: '149', first: 'name' })
    expect(drawn(own), 'his own squadron\'s line: none').toMatchObject({ col: null, home: null, first: 'name' })
    expect($$('.bl-col, .bl-sqw').length, 'no column').toBe(0)
    expect($$('.sqc, [style*="--sqc"]').length, 'no colour').toBe(0)
  })
  /* A FAULT WAS PINNED HERE, NOT A RULE — CORRECTED, NOT WEAKENED (chat A282's fix round 1; the fresh Opus reader's
     finding 1 and the fresh Fable reader's B1 of this step). This test read "…while a man WITH a Show row and one squadron
     switched on reads no number at all, a line about himself from the other squadron included (D2624)" and expected that
     line bare. D2624 does not say that: "with one squadron shown, no numbers, AS TODAY" — and today's bell, the code
     before this step, marked that very line with the grey "149" after its name (his D2202: "each line shows which
     squadron it is from"), as Ranger's still is just above. So with 149 switched off the line about him keeps that mark:
     grey, after the name, no column, no colour — one line, read one way by both men. The rule's own tests:
     ui/msq-s3-bell-othersqn.test.tsx. */
  it('…and a man WITH a Show row and one squadron switched on keeps it too: a line about himself from the squadron he switched off wears the same grey "149" after its name; no column, no colour (D2202, D2624 "as today")', () => {
    /* (an input's line names its input: that is what makes "You were added" a line about himself, kept whatever Show says) */
    const borrowed = line(PID.hunter, 'u149', { k: 'in' }, { by: PID.kestrel, name: 'Duty', day: '2026-07-16', iid: 'i-s3-none' })
    signInAs('hunter')
    openList()
    expect(drawn(borrowed), 'both on: numbered').toMatchObject({ col: '149', first: 'col' })
    press('149')
    expect(chips()).toEqual(['142 on', '149'])
    expect(drawn(borrowed), '149 switched off: the line about him stays listed, and still says it is 149\'s').toMatchObject({ col: null, home: '149', first: 'name' })
    expect($$('.bl-col, .bl-sqw').length, 'no column').toBe(0)
    expect($$('.sqc, [style*="--sqc"]').length, 'no colour').toBe(0)
  })
})

describe('V21b — the Show row\'s order: home first, then by number (D2730 Q1)', () => {
  it('Kestrel, home 149, given Plan of 142: "149 · 142"', () => {
    signInAs('saber')
    expect(saveAccess(ACCT.kestrel, { grants: { u142: 'plan' } }), 'Plan of 142 given').toBeNull()
    signInAs('kestrel')
    openList()
    expect(chips(), 'his home first, though 142 is the lower number').toEqual(['149 on', '142 on'])
  })
  it('Mako, home 150, given Plan of 142 and 149: "150 · 142 · 149"; Saber and Hunter, home 142, read by number as before', () => {
    signInAs('saber')
    let r = openList()
    expect(chips()).toEqual(['142 on', '149', '150'])
    r.unmount(); setBellList(false)
    signInAs('hunter')
    r = openList()
    expect(chips()).toEqual(['142 on', '149 on'])
    r.unmount(); setBellList(false)
    /* 150's own admin holding Plan of both others: his home leads, the rest by number */
    signInAs('saber')
    expect(saveAccess(ACCT.mako, { grants: { u142: 'plan', u149: 'plan' } }), 'Plan of 142 and 149 given to Mako').toBeNull()
    signInAs('mako')
    openList()
    expect(chips()).toEqual(['150 on', '142 on', '149 on'])
  })
})
