// @vitest-environment jsdom
/* A LINE FROM ANOTHER SQUADRON KEEPS THE GREY NUMBER IT HAD, WITH ONE SQUADRON SWITCHED ON OR NONE (chat A282's fix
   round 1 — the fresh Opus reader's finding 1 and the fresh Fable reader's B1 of step BL1, each with its own proof test,
   copied here; his D2202: "each line shows which squadron it is from"; his D2624: "with one squadron shown, no numbers,
   as today").
   THE FAULT: a line about a man himself stays on his bell whatever Show says (state/notices.ts noticeLive). Hunter (home
   142, Plan of 149) or Saber with 149 switched off still lists a 149 input he is named in — and step BL1 drew it with no
   squadron number at all, exactly like a 142 line. Before that step it wore the grey "149" after its name (the bell "as
   today"), and Ranger, who has no Show row, still got it on the very same line: one line read two ways.
   THE RULE AS FIXED (state/belltap.ts lineOtherSqn): with one squadron switched on or none, a line whose squadron is not
   his home wears the grey number after its name — the box, the place and the grey it had before step BL1 — with a Show
   row or without. The lines of the ONE squadron shown wear none (D2624). No column, no colour. Two or more switched on:
   nothing here changes — that drawing is ui/msq-s3-bell.test.tsx's and ui/msq-s3-colours.test.tsx's.
   Each "restored" test below was seen failing on the code before the fix (the fix round's report says how); the pins say
   what they pin. The world: three squadrons (test-support/msq-world.ts withThird) — Saber the master admin, home 142;
   Hunter 142's admin with Plan of 149; Ranger 142's member; Kestrel 149's admin. Wed 15 Jul 26, 09:00. */
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, cleanup, act, fireEvent } from '@testing-library/react'
import { withThird, third, signInAs, PID } from '../test-support/msq-world'
import { NOTICES, noticesFor, type Notice } from '../state/notices'
import { setBellList } from './pops'
import { BellList } from './topbits'

beforeEach(() => { NOTICES.length = 0 })
withThird()
afterEach(() => { cleanup(); setBellList(false) })

const $$ = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)]
const chips = () => $$('[data-testid="bell-show"] button').map(b => `${b.textContent}${b.getAttribute('aria-pressed') === 'true' ? ' on' : ''}`)
const chip = (num: string) => $$('[data-testid="bell-show"] button').find(b => b.textContent === num)!
const press = (num: string) => act(() => { fireEvent.click(chip(num)) })
const openList = () => { setBellList(true); return render(<BellList />) }
const lineEl = (n: Notice) => document.querySelector<HTMLElement>(`[data-testid="bell-line-${n.id}"]`)
/* the number box straight after a line's bold name: its number, null where there is none */
function after(n: Notice): string | null {
  const el = lineEl(n)
  if (!el) return 'NOT LISTED'
  const nx = el.querySelector('.bl-name')!.nextElementSibling
  return nx && nx.classList.contains('bl-sqn') ? nx.textContent : null
}
/* an input's line that names him — a line about himself, kept on his bell whatever Show says */
let seq = 0
function inputLine(to: string, u: string, by: string, name: string): Notice {
  const n = { id: 's3o' + (++seq), to, by, at: Date.now() - 5000 + seq, iid: 'i-s3o-' + seq, name, day: '2026-07-16', what: [{ k: 'in' }], u } as unknown as Notice
  NOTICES.push(n)
  return n
}
/* a squadron's admin line, about another man (listed only while that squadron is switched on) */
function adminLine(to: string, u: string, who: string): Notice {
  const n = { id: 's3o' + (++seq), to, by: null, at: Date.now() - 5000 + seq, iid: '', name: '', day: '2026-07-15', what: [{ k: 'po', who, o: 'overseas', acct: true }], u } as unknown as Notice
  NOTICES.push(n)
  return n
}
/* the mark is the one it was: the plain grey box after the name, before the day — never a column, never a colour */
function greyAsItWas(n: Notice) {
  const el = lineEl(n)!
  const box = el.querySelector('.bl-name')!.nextElementSibling as HTMLElement
  expect(box.className, 'the plain grey box, no colour class').toBe('bl-sqn')
  expect(box.getAttribute('style'), 'no colour handed to it').toBeNull()
  expect(box.nextElementSibling, 'the day straight after it').toBe(el.querySelector('.bl-day'))
  expect($$('.bl-col, .bl-sqw').length, 'no number column').toBe(0)
  expect($$('.sqc, [style*="--sqc"]').length, 'no colour anywhere').toBe(0)
}

describe('restored — one squadron switched on: a line about himself from another squadron says which (D2202, D2624 "as today")', () => {
  /* (the Opus reader's proof, bell-other-sqn-line-unmarked.test.tsx, as he wrote it) */
  it('Hunter, 149 switched off under Show: a 149 line about him is still listed and says which squadron it is from', () => {
    const n = { id: 'zzp1', to: PID.hunter, by: PID.kestrel, at: Date.now() - 1000, iid: 'i-zz', name: 'Duty', day: '2026-07-16', what: [{ k: 'in' }], u: 'u149' } as unknown as Notice
    NOTICES.push(n)
    const home = { id: 'zzp2', to: PID.hunter, by: PID.saber, at: Date.now() - 2000, iid: 'i-zz2', name: 'Brief', day: '2026-07-16', what: [{ k: 'in' }], u: 'u142' } as unknown as Notice
    NOTICES.push(home)
    signInAs('hunter')
    openList()
    const c = chip('149')
    act(() => { fireEvent.click(c) })
    expect(c.getAttribute('aria-pressed'), '149 switched off').toBe('false')
    const el = document.querySelector(`[data-testid="bell-line-zzp1"]`)
    expect(el, 'the 149 line about him is still listed').not.toBeNull()
    expect(document.querySelector(`[data-testid="bell-line-zzp2"]`), 'his 142 line beside it').not.toBeNull()
    const shown = [...el!.querySelectorAll('.bl-sqn')].map(x => x.textContent)
    expect(shown, 'the 149 line wears 149 somewhere').toContain('149')
  })
  /* (the Fable reader's proof, bell-one-on-other-sqn.test.tsx, its three tests as he wrote them) */
  it('control — Ranger, no Show row, named in a 149 input: the grey "149" after its name (kept by BL1)', () => {
    const l = inputLine(PID.ranger, 'u149', PID.kestrel, 'Duty')
    signInAs('ranger')
    openList()
    expect(after(l)).toBe('149')
  })
  it('Saber, master admin, 149 off as it starts: named in a 149 input — the line is listed and says it is 149\'s', () => {
    const l = inputLine(PID.saber, 'u149', PID.kestrel, 'Duty')
    const own = inputLine(PID.saber, 'u142', PID.hunter, 'Brief')
    signInAs('saber')
    openList()
    expect(chips()).toEqual(['142 on', '149', '150'])
    expect(noticesFor(PID.saber).map(n => n.id)).toContain(l.id)
    expect(after(own), 'his own squadron\'s line: none').toBeNull()
    expect(after(l), 'the 149 line still says which squadron it is from').toBe('149')
  })
  it('Hunter, Plan of 149, switches 149 off: the 149 line about him stays listed and still says it is 149\'s', () => {
    const l = inputLine(PID.hunter, 'u149', PID.kestrel, 'Duty')
    signInAs('hunter')
    openList()
    press('149')
    expect(chips()).toEqual(['142 on', '149'])
    expect(after(l)).toBe('149')
  })
  it('the mark is the one it was — the plain grey box after the name, before the day; no column, no colour — for Hunter, for Saber and for Ranger alike', () => {
    for (const who of ['hunter', 'saber', 'ranger'] as const) {
      NOTICES.length = 0
      const l = inputLine(PID[who], 'u149', PID.kestrel, 'Duty')
      const own = inputLine(PID[who], 'u142', PID.hunter, 'Brief')
      signInAs(who)
      const r = openList()
      if (who === 'hunter') press('149')
      expect(after(l), who).toBe('149')
      expect(after(own), `${who}: his home's line none`).toBeNull()
      greyAsItWas(l)
      r.unmount(); setBellList(false)
    }
  })
  it('Saber, 142 alone switched on, named in a 150 input: that line says "150"', () => {
    const l = inputLine(PID.saber, third.u150, PID.mako, 'Duty')
    signInAs('saber')
    openList()
    expect(chips()).toEqual(['142 on', '149', '150'])
    expect(after(l)).toBe('150')
    greyAsItWas(l)
  })
})

describe('restored — NO squadron switched on: the bell as it was before step BL1', () => {
  it('Hunter switches both off: the 149 line about him says "149", his home\'s line about him none', () => {
    const l = inputLine(PID.hunter, 'u149', PID.kestrel, 'Duty')
    const own = inputLine(PID.hunter, 'u142', PID.saber, 'Brief')
    signInAs('hunter')
    openList()
    press('149'); press('142')
    expect(chips()).toEqual(['142', '149'])
    expect(after(l)).toBe('149')
    expect(after(own)).toBeNull()
    greyAsItWas(l)
  })
})

describe('unchanged — the one squadron shown wears no number, and two switched on are step BL1\'s drawing', () => {
  it('Hunter, 142 and 149 both on: the 149 line about him wears its number in the column, coloured — no grey mark after its name', () => {
    const l = inputLine(PID.hunter, 'u149', PID.kestrel, 'Duty')
    signInAs('hunter')
    openList()
    expect(chips()).toEqual(['142 on', '149 on'])
    expect(after(l), 'nothing after the name').toBeNull()
    const col = lineEl(l)!.querySelector('.bl-col .bl-sqn')!
    expect(col.textContent).toBe('149')
    expect(col.classList.contains('sqc'), 'in its colour').toBe(true)
  })
  it('Hunter, 149 alone switched on: 149\'s own lines wear no number (D2624: "with one squadron shown, no numbers")', () => {
    const a149 = adminLine(PID.hunter, 'u149', PID.osprey)
    const l = inputLine(PID.hunter, 'u149', PID.kestrel, 'Duty')
    signInAs('hunter')
    openList()
    press('142')
    expect(chips()).toEqual(['142', '149 on'])
    expect(after(a149)).toBeNull()
    expect(after(l)).toBeNull()
    expect($$('.bl-col, .bl-sqn, .bl-sqw').length, 'no number anywhere').toBe(0)
  })
  /* A PIN OF WHAT STANDS, NOT A RULING (put to him in the fix round's report). With his home switched off and another
     squadron alone switched on, a line about himself from his HOME squadron is listed among the other squadron's lines
     and wears no number: it wore none before step BL1 either (then the other squadron's lines wore theirs), and nothing
     of his says a home line wears a grey number on a bell with one squadron shown. Left exactly as it stands. */
  it('pin (as it stands, a question for him): Hunter, 149 alone switched on — a 142 line about him is listed with no number', () => {
    const a149 = adminLine(PID.hunter, 'u149', PID.osprey)
    const own = inputLine(PID.hunter, 'u142', PID.saber, 'Brief')
    signInAs('hunter')
    openList()
    press('142')
    expect(chips()).toEqual(['142', '149 on'])
    expect(after(a149), '149\'s line: none').toBeNull()
    expect(after(own), 'his home\'s line about him: none').toBeNull()
  })
})
