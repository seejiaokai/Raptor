// @vitest-environment jsdom
/* THE BELL — WHAT MUST STAY AS TODAY, PINNED BEFORE THE BELL SECTION CHANGES IT (step BL0 of the plan
   docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md §21.3; the step-0 read
   docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md, "BL1 exactly — Stays"; his D2731, D2624, D2638).
   Every test here is a PIN: written on today's code and seen GREEN on it, never edited by the build. BL1 moves the
   squadron number to the start of a line, colours it and re-orders the Show buttons — none of these may move with it:
     - what lights the bell, and that a line of a squadron switched off under Show neither lists nor lights it;
     - what a tap on a line opens (his own account's line: nothing; a posting's line of another squadron: that squadron's
       Admin → Users);
     - "Mark all read" and its reach (never a line of a squadron switched off — state/bellsqn.ts, §15 D6);
     - "↓ N more";
     - a Show press saved as his own and never an Undo step; no Show row for a man with fewer than two squadrons;
     - every line's words, as the writer's one function gives them (state/notices.ts noticeWords);
     - the unread dot's blue.
   The pins for the section's later steps (Help, the name badge, the sign-off boxes, the signed line) are
   ui/msq-s3-asis-later.test.tsx.
   The world: three squadrons (test-support/msq-world.ts withThird — his D2630): Saber the master admin, home 142; Hunter
   142's admin with Plan of 149 and View of 150; Ranger 142's member with View of 149 and of 150; Kestrel 149's admin;
   Osprey 149's member; Mako 150's own admin. Wed 15 Jul 26, 09:00. */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { render, cleanup, act, fireEvent } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { withThird, third, signInAs, signOut, PID, mem } from '../test-support/msq-world'
import { NOTICES, noticeWords, noticesFor, isAcctNotice, type Notice } from '../state/notices'
import { isUnread } from '../state/noticeseen'
import { bellChoices } from '../state/bellsqn'
import { _timelineEntries } from '../undo/timeline'
import { CURPAGE, setPage } from '../state/view'
import { UNIT } from '../engine/unitview'
import { setBellList, BELLLIST } from './pops'
import { BellList, BellButton } from './topbits'
import { bellOn } from './topstate'

/* the bell's lines are one list in memory, kept across a file's tests: emptied BEFORE the world's set-up writes its own
   (so each test meets only the set-up's lines and the ones it makes) — registered ahead of withThird() for that */
beforeEach(() => { NOTICES.length = 0 })
withThird()
afterEach(() => { cleanup(); setBellList(false) })

/* the bell and its list, open (as a tap on the bell opens it when nothing else waits) */
function openBell() {
  setBellList(true)
  return render(<><BellButton id="notifyBell" /><BellList /></>)
}
const $ = (sel: string) => document.querySelector<HTMLElement>(sel)
const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)]
const lit = () => !!$('#notifyBell')?.classList.contains('on')
const showRow = () => $('[data-testid="bell-show"]')
const chips = () => $$('[data-testid="bell-show"] button').map(b => `${b.textContent}${b.getAttribute('aria-pressed') === 'true' ? ' on' : ''}`)
const chip = (num: string) => $$('[data-testid="bell-show"] button').find(b => b.textContent === num)!
const lineEl = (n: Notice) => $(`[data-testid="bell-line-${n.id}"]`)
const markAll = () => $('[data-testid="bell-markall"]')

/* a line of his bell, made here — what is pinned is what the bell does with it, not how it was written
   (ui/msq-bell-tap.test.ts's way); written a few seconds ago, each a moment later than the last, so the list's order is
   the reverse of the order made */
let seq = 0
function line(to: string, u: string | undefined, part: any, extra: Partial<Notice> = {}): Notice {
  const n = { id: 's3pin' + (++seq), to, by: null, at: Date.now() - 5000 + seq, iid: '', name: '', day: '2026-07-15', what: [part], ...(u ? { u } : {}), ...extra } as Notice
  NOTICES.push(n)
  return n
}
/* a posting's line: another squadron's man posted out, told to that squadron's admins */
const posted = (to: string, u: string, who: string) => line(to, u, { k: 'po', who, o: 'overseas', acct: true })

describe('pin — what lights the bell', () => {
  it('pin: an unread line lights it; "Mark all read" puts it out and the button goes', () => {
    signInAs('hunter')
    const mine = noticesFor(PID.hunter)
    expect(mine.length, 'the premise: the set-up left Hunter lines of his own rights').toBeGreaterThan(0)
    expect(mine.every(n => isAcctNotice(n)), 'each about his own account').toBe(true)
    openBell()
    expect(bellOn(), 'lit by an unread line').toBe(true)
    expect(lit(), 'the bell wears its lit look').toBe(true)
    expect(markAll(), '"Mark all read" is offered').not.toBeNull()
    expect(markAll()!.textContent).toBe('Mark all read')
    act(() => { fireEvent.click(markAll()!) })
    expect(mine.some(n => isUnread(n, PID.hunter)), 'every line read').toBe(false)
    expect(bellOn()).toBe(false)
    expect(lit(), 'the bell is out').toBe(false)
    expect(markAll(), 'nothing left to mark').toBeNull()
    expect($$('.bl-line').length, 'the lines stay listed, read').toBe(mine.length)
    expect($$('.bl-line.unread').length).toBe(0)
  })
  it('pin: a line of a squadron switched off under Show is neither listed nor lights the bell; switched on, it is there unread', () => {
    const n = posted(PID.saber, 'u149', PID.osprey)
    signInAs('saber')
    openBell()
    expect(chips(), 'Saber starts with his home on and the others off (D2198)').toEqual(['142 on', '149', '150'])
    expect(lineEl(n), "149's line is not listed").toBeNull()
    expect(bellOn(), 'and does not light the bell').toBe(false)
    act(() => { fireEvent.click(chip('149')) })
    expect(lineEl(n), 'switched on: listed at once').not.toBeNull()
    expect(lineEl(n)!.classList.contains('unread'), 'unread, as it was left').toBe(true)
    expect(lit()).toBe(true)
  })
})

describe('pin — what a tap on a line opens', () => {
  it('pin: his own account\'s line opens nothing — it is read, the list stays open, the page and the squadron stay', () => {
    signInAs('hunter')
    setPage('viewsched')
    const n = noticesFor(PID.hunter).find(x => isAcctNotice(x))!
    openBell()
    act(() => { fireEvent.click(lineEl(n)!) })
    expect(isUnread(n, PID.hunter), 'read').toBe(false)
    expect(BELLLIST, 'the list stays open').toBe(true)
    expect(CURPAGE).toBe('viewsched')
    expect(UNIT).toBe('u142')
  })
  it('pin: a posting\'s line of a squadron he plans opens that squadron\'s Admin → Users — entered, read, the list closed', () => {
    const n = posted(PID.hunter, 'u149', PID.osprey)
    signInAs('hunter')
    setPage('viewsched')
    openBell()
    expect(lineEl(n), "149's line is on Hunter's bell (Plan of 149, on by default — D2202)").not.toBeNull()
    act(() => { fireEvent.click(lineEl(n)!) })
    expect(UNIT, '149 entered').toBe('u149')
    expect(CURPAGE, 'Admin').toBe('admin')
    expect(isUnread(n, PID.hunter)).toBe(false)
    expect(BELLLIST, 'the list closed').toBe(false)
  })
})

describe('pin — "Mark all read"', () => {
  it('pin: it reads every line listed, of every squadron shown — and never a line of a squadron switched off', () => {
    const a = posted(PID.saber, 'u142', PID.ranger)
    const b = posted(PID.saber, 'u149', PID.osprey)
    const c = posted(PID.saber, third.u150, PID.mako)
    signInAs('saber')
    openBell()
    act(() => { fireEvent.click(chip('149')) })
    expect([a, b, c].map(n => !!lineEl(n)), '142 and 149 listed, 150 switched off').toEqual([true, true, false])
    act(() => { fireEvent.click(markAll()!) })
    expect(isUnread(a, PID.saber)).toBe(false)
    expect(isUnread(b, PID.saber)).toBe(false)
    expect(lit(), 'the bell is out').toBe(false)
    /* 150's line was never on screen: switched on, it is still unread */
    act(() => { fireEvent.click(chip('150')) })
    expect(lineEl(c)!.classList.contains('unread'), "150's line is still unread").toBe(true)
    expect(lit()).toBe(true)
  })
})

describe('pin — "↓ N more"', () => {
  it('pin: the foot counts the lines not wholly in view below, in those words; none when all are in view', () => {
    for (let i = 0; i < 5; i++) posted(PID.saber, 'u142', PID.ranger)
    signInAs('saber')
    /* jsdom lays nothing out: the list's box ends at 100, each line is 40 tall — so lines 3, 4 and 5 are cut or below */
    let box = 100
    const rect = (bottom: number) => ({ x: 0, y: 0, top: bottom - 40, left: 0, right: 300, bottom, width: 300, height: 40, toJSON: () => ({}) }) as DOMRect
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this.classList.contains('bl-scroll')) return rect(box)
      if (this.classList.contains('bl-line')) return rect(40 * ([...this.parentElement!.querySelectorAll('.bl-line')].indexOf(this) + 1))
      return rect(0)
    })
    const r = openBell()
    expect($$('.bl-line').length).toBe(5)
    expect($('[data-testid="bell-more"]')?.textContent).toBe('↓ 3 more')
    /* the list's box tall enough for all five: no counter */
    r.unmount(); setBellList(false)
    box = 400
    openBell()
    expect($('[data-testid="bell-more"]'), 'all in view: no counter').toBeNull()
    spy.mockRestore()
  })
})

describe('pin — the Show buttons', () => {
  it('pin: a press is saved as his own choice, kept past a sign-out, and is never an Undo step', () => {
    signInAs('saber')
    const r = openBell()
    expect(showRow()!.textContent!.startsWith('Show'), 'the row\'s word').toBe(true)
    const steps = _timelineEntries().length
    act(() => { fireEvent.click(chip('149')) })
    expect(chips()).toEqual(['142 on', '149 on', '150'])
    expect(bellChoices(PID.saber), 'his own row, that squadron alone').toEqual({ u149: true })
    expect(Object.keys(mem).some(k => k.endsWith(`bellsqn:${PID.saber}`)), 'saved in the store').toBe(true)
    expect(_timelineEntries().length, 'not an Undo step').toBe(steps)
    /* nobody else's bell moved */
    expect(bellChoices(PID.hunter)).toEqual({})
    r.unmount(); setBellList(false)
    signOut()
    signInAs('saber')
    openBell()
    expect(chips(), 'read again at the next sign-in').toEqual(['142 on', '149 on', '150'])
  })
  it('pin: who gets the row — Saber every squadron, Hunter his home and the squadron he plans (never one he only views)', () => {
    signInAs('saber')
    let r = openBell()
    expect(chips()).toEqual(['142 on', '149', '150'])
    r.unmount(); setBellList(false)
    signInAs('hunter')
    r = openBell()
    expect(chips(), 'View of 150 never shows its bell lines (D2191)').toEqual(['142 on', '149 on'])
    r.unmount(); setBellList(false)
  })
  it('pin: no Show row for a man whose bell shows fewer than two squadrons — Kestrel, Mako, Osprey, and Ranger who only views two others', () => {
    for (const who of ['kestrel', 'mako', 'osprey', 'ranger'] as const) {
      signInAs(who)
      const r = openBell()
      expect($('[data-testid="bell-list"]'), `${who}: the list is drawn`).not.toBeNull()
      expect(showRow(), `${who}: no Show row`).toBeNull()
      r.unmount(); setBellList(false)
    }
  })
})

describe('pin — every line\'s words are the writer\'s, unchanged', () => {
  /* one line of each kind the bell lists for an admin, made here; the list must draw exactly what
     state/notices.ts noticeWords gives for it — the bold name, the day, then "what · who" under them */
  const drawn = (n: Notice) => {
    const el = lineEl(n)!
    return { name: el.querySelector('.bl-name')!.textContent, day: el.querySelector('.bl-day')?.textContent ?? '', what: el.querySelector('.bl-what')?.textContent ?? '' }
  }
  it('pin: a line of each kind reads as noticeWords gives it', () => {
    const by = PID.kestrel
    const made = [
      posted(PID.saber, 'u142', PID.ranger),
      line(PID.saber, 'u149', { k: 'poback', who: PID.osprey, o: 'overseas', acct: true }, { by }),
      line(PID.saber, 'u149', { k: 'pofail', who: PID.osprey, o: 'overseas' }),
      line(PID.saber, 'u149', { k: 'sqplan', who: PID.hunter, c: 'given', num: '149' }, { by }),
      line(PID.saber, 'u149', { k: 'sqplan', who: PID.hunter, c: 'ended', num: '149' }, { by }),
      line(PID.saber, 'u149', { k: 'sqplan', who: PID.hunter, c: 'moved', num: '149', mv: '150' }),
      line(PID.saber, undefined, { k: 'acct', c: 'plan', num: '149' }, { by }),
      line(PID.saber, 'u142', { k: 'in' }, { by: PID.hunter, name: 'Duty', day: '2026-07-16' }),
      line(PID.saber, 'u142', { k: 'cx', why: 'weather' }, { by: PID.hunter, name: 'Brief', day: '2026-07-17' }),
      line(PID.saber, 'u142', { k: 'when', a: '2026-07-20', t: '0800–1000' }, { by: PID.hunter, name: 'Sim', day: '2026-07-20' }),
    ]
    signInAs('saber')
    openBell()
    act(() => { fireEvent.click(chip('149')) })
    for (const n of made) {
      expect(lineEl(n), `${(n.what[0] as any).k}: listed`).not.toBeNull()
      const w = noticeWords(n), d = drawn(n)
      expect(d.name, `${(n.what[0] as any).k}: the bold name`).toBe(w.name)
      expect(d.day, `${(n.what[0] as any).k}: its day`).toBe(w.day)
      expect(d.what, `${(n.what[0] as any).k}: what happened and who`).toBe(`${w.struck ? w.struck + ' · ' : ''}${w.what}${w.who ? ` · ${w.who}` : ''}`)
    }
  })
  it('pin: the words themselves — a posting, a Plan given, his own account\'s line, an input he was added to', () => {
    const po = posted(PID.saber, 'u142', PID.ranger)
    const plan = line(PID.saber, 'u149', { k: 'sqplan', who: PID.hunter, c: 'given', num: '149' }, { by: PID.kestrel })
    const acct = line(PID.saber, undefined, { k: 'acct', c: 'plan', num: '149' }, { by: PID.kestrel })
    const inp = line(PID.saber, 'u142', { k: 'in' }, { by: PID.hunter, name: 'Duty', day: '2026-07-16' })
    signInAs('saber')
    openBell()
    act(() => { fireEvent.click(chip('149')) })
    expect(drawn(po)).toEqual({ name: 'Ranger', day: 'Wed 15 Jul', what: 'Posted out · archived, account suspended' })
    expect(drawn(plan)).toEqual({ name: 'Hunter', day: 'Wed 15 Jul', what: 'Given Plan of 149 · Kestrel' })
    expect(drawn(acct).what).toBe(`${noticeWords(acct).what} · Kestrel`)
    expect(drawn(acct).what.startsWith('Given Plan of 149'), 'his own account\'s line').toBe(true)
    expect(drawn(inp)).toEqual({ name: 'Duty', day: 'Thu 16 Jul', what: 'You were added · Hunter' })
    /* its age stays at the line's right */
    expect(lineEl(po)!.querySelector('.bl-ago')!.textContent).toBe('now')
  })
})

describe('pin — the unread dot is the app\'s blue', () => {
  const CSS = readFileSync('src/ui/scheduler/02-shell.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const ROOT = readFileSync('src/ui/scheduler/00-foundation-login.css', 'utf8')
  it('pin: the stylesheet paints an unread line\'s dot with the app\'s accent, #3BC6E8, and a read line\'s not at all', () => {
    expect(CSS).toContain('.bl-line.unread .bl-dot{background:var(--accent)}')
    expect(/--accent:#3BC6E8;/.test(ROOT), 'the accent is the app\'s blue').toBe(true)
    /* no other rule gives the dot a colour */
    const rules = [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => m[1]!.includes('.bl-dot') && /background/.test(m[2]!)).map(m => m[1]!.trim())
    expect(rules).toEqual(['.bl-line.unread .bl-dot'])
  })
  it('pin: the dot drawn on a line carries no colour of its own — unread or read, of any squadron', () => {
    posted(PID.saber, 'u142', PID.ranger)
    posted(PID.saber, 'u149', PID.osprey)
    signInAs('saber')
    openBell()
    act(() => { fireEvent.click(chip('149')) })
    const dots = $$('.bl-line .bl-dot')
    expect(dots.length).toBe(2)
    for (const d of dots) expect(d.getAttribute('style'), 'no inline colour').toBeNull()
    act(() => { fireEvent.click(markAll()!) })
    for (const d of $$('.bl-line .bl-dot')) expect(d.getAttribute('style')).toBeNull()
  })
})
