// @vitest-environment jsdom
/* IN-TIME LINES CAN BE ADDED AND REMOVED (owner, 21 Aug 26 — "allow me to
   input lines at the top of each wave where I can reflect the in time
   likewise to be able to edit or delete it"). Closes the known gap where
   deleting the last in-time dropped the whole block out of the DOM with no
   control to bring it back (undo was the only way home).

   What this pins is the SHAPE of the answer, which is the part a later pass
   could get wrong:
     - the "+ In time" button renders in EDIT mode only, on every non-standalone
       wave, WHETHER OR NOT the wave currently has in-time lines — the always-
       there add control IS the vanishing-box fix;
     - a standalone wave (SC/AVALON/BB) gets no add button: it is a shift, not a
       sortie, and a typed in-time there would silently move the wave windows;
     - both writers go through the SAME `it:` key the typed contenteditable path
       uses, so the AL diff, the changes list and undo read identically — and the
       engine needs no wiring at all, because intimeMap/waveInTime parse the
       w.intimes strings themselves;
     - the minted line carries the wave's own derived in-time (waveInTime — the
       exact number the engine already assumes) and NO callsign, because
       "<CS> IN TIME" is the phrase that sets a formation's report time and the
       button must not pick a jet nobody chose;
     - a member is refused at routeClick even with a hand-made button. */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { App } from './App'
import { initStore, setSession, notify } from '../state/store'
import { DAYS } from '../engine/data'
import { ridKey } from '../engine/rowids'
import { waveInTime, intimeFold } from '../engine/events'
import { hhmm } from '../engine/time'
import { makeStandalone } from '../engine/waves'
import { HOOKS } from '../engine/hooks'
import { elogRows } from '../engine/editlog'
import { dayHTML } from './html'
import { boardHTML } from './board'
import { VCONF } from '../engine/rules'
import { reportingIssuesForWave,resolveReporting,REPORTING_LABEL } from '../engine/reporting'
import { valueWords, reportingLineWords } from './pendlist'
import { itemOf } from './changesmodel'
import { textLabel } from '../undo/describe'
import { dayPendCount, setDayApproved, signOf } from '../engine/publish'

;(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true

let host: HTMLDivElement
let root: Root
const rk = (k: string) => ridKey(k, DAYS)
const $ = (sel: string) => document.querySelector(sel) as HTMLElement
const $$ = (sel: string) => [...document.querySelectorAll(sel)] as HTMLElement[]
const click = async (el: Element | null) => {
  expect(el, 'click target exists').toBeTruthy()
  await act(async () => { (el as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}
/* the deferred focus lands on a macrotask (interactions.ts, LogicPage's own
   idiom) — drain it so a test never leaves a timer firing into the next one */
const drain = () => act(async () => { await new Promise(r => setTimeout(r, 1)) })

let TOASTS: string[] = []
const W0 = () => DAYS[0].waves[0]

beforeAll(async () => {
  initStore()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<App />) })
  await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
  await click($$('.nav a[data-page]').find(a => a.dataset.page === 'editsched')!)
  HOOKS.toast = (m: any) => { TOASTS.push(String(m)) }
})

/* Unmount before the file ends: a render task left queued by the last test
   would otherwise fire after vitest tears jsdom down and die with "window is
   not defined" — an unhandled error that fails the job while every test
   passed (the teardown race closed across the suite, 10 Sep 26). */
afterAll(async () => {
  await act(async () => { root.unmount() })
  host.remove()
})
beforeEach(() => { TOASTS = [] })

describe('adding and removing in-time lines', () => {
  it('review D2 mints the configured literal text and lets the ordinary first-clock parser decide it',async()=>{
    const w=W0(), keep=JSON.stringify(w), words=VCONF.reportText;
    try{
      for(const text of ['IN TIME + WX/NOTAMS','RALLY','<b>RALLY</b>','RALLY 13:00']){
        VCONF.reportText=text;w.intimes=[];w.formations=[{cs:'VL',to:'12:00',ld:'13:00',aircraft:[]}];
        await act(async()=>notify());await click($('#eWeek [data-itadd="0|0"]'));await drain();
        expect(w.intimes).toEqual(['09:00H: '+text]);
        expect($('#eWeek [data-itline="0|0|0"]').textContent).toBe('09:00H: '+text);
        expect([...$('#eWeek [data-itline="0|0|0"]').querySelectorAll('b')].map(b=>b.textContent)).toEqual(['09:00H']);
        expect(resolveReporting(w,w.formations[0],720).report).toBe(540);
      }
    }finally{VCONF.reportText=words;Object.keys(w).forEach(k=>delete w[k]);Object.assign(w,JSON.parse(keep));await act(async()=>notify());}
  })
  it('review D seeds the earliest uncancelled take-off less the existing nominal lead',async()=>{
    const w=W0(), keep=JSON.stringify(w), lead=VCONF.reportLead;
    try{
      for(const [minutes,clock] of [[180,'09:00'],[120,'10:00']] as const){
        VCONF.reportLead=minutes;w.intimes=[];
        w.formations=[{cs:'EARLY',to:'06:00',ld:'07:00',cx:'weather',aircraft:[]},{cs:'LATE',to:'14:00',ld:'15:00',aircraft:[]},{cs:'VL',to:'12:00',ld:'13:00',aircraft:[]}];
        await act(async()=>notify());await click($('#eWeek [data-itadd="0|0"]'));await drain();
        expect(w.intimes).toEqual([clock+'H: IN TIME + WX/NOTAMS']);
        const issues=reportingIssuesForWave(w);
        if(minutes===180)expect(issues).toEqual([]);
        else expect(issues[0].msg).toBe('VL: in-time 10:00 is later than suggested brief 09:40.');
      }
      VCONF.reportLead=180;w.intimes=[];w.formations=[{cs:'VL',to:'01:00',ld:'02:00',aircraft:[]}];
      await act(async()=>notify());await click($('#eWeek [data-itadd="0|0"]'));await drain();
      expect(w.intimes).toEqual(['22:00H: IN TIME + WX/NOTAMS']);expect(waveInTime(w)).toBe(-120);
      w.intimes=[];w.formations=[{cs:'VL',to:'TBD',aircraft:[]}];
      await act(async()=>notify());await click($('#eWeek [data-itadd="0|0"]'));await drain();
      expect(w.intimes).toEqual(['IN TIME + WX/NOTAMS']);
    }finally{VCONF.reportLead=lead;Object.keys(w).forEach(k=>delete w[k]);Object.assign(w,JSON.parse(keep));await act(async()=>notify());}
  })
  it('the edit week offers "+ In time" on a flying wave and a ✕ per line; the view render offers neither', () => {
    const ed = dayHTML(0, true)
    expect(ed, 'add button on the edit surface').toContain(`data-itadd="0|0"`)
    expect(ed, 'a ✕ per line on the edit surface').toContain(`data-itdel="0|0|0"`)
    /* per-line since the owner's iPhone pass (21 Aug 26): each LINE is the
       contenteditable, the wrapper is not, and the ✕ sits outside any
       editable region — iOS does not reliably tap a button inside one */
    expect(ed).toContain(`data-itline="0|0|0"`)
    expect(ed, 'the wrapper is not editable any more').not.toContain(`contenteditable="true" spellcheck="false" data-intimes=`)
    const ro = dayHTML(0, false)
    expect(ro, 'no add button read-only').not.toContain('data-itadd')
    expect(ro, 'no ✕ read-only').not.toContain('data-itdel')
    expect(ro, 'no editable lines read-only').not.toContain('data-itline')
    /* the block itself still renders read-only — the lines are published text */
    expect(ro).toContain('class="intimes"')
  })

  it('editing ONE line commits that line alone, and a stray span WebKit mints is invisible to it', async () => {
    const w = W0()
    const keep = w.intimes.slice()
    try {
      await act(async () => { notify() })
      const line = $(`#eWeek [data-itline="0|0|0"]`)
      /* the duplicate bug's shape: iOS cloned a span inside the old shared
         block and the scrape read it as a line. A stray span beside the
         per-line spans must commit NOTHING. */
      const ghost = document.createElement('span')
      ghost.textContent = 'GHOST LINE'
      line.parentElement!.appendChild(ghost)
      line.textContent = '0930H: EDITED LINE'
      await act(async () => { line.dispatchEvent(new Event('focusout', { bubbles: true })) })
      /* the commit folds the typed time to hh:mm (owner, 30 Aug 26) — the
         colon appears on its own; the words stay as typed */
      expect(w.intimes[0]).toBe('09:30H: EDITED LINE')
      expect(w.intimes[1], 'the second line untouched').toBe(keep[1])
      expect(w.intimes.join('|'), 'no ghost committed').not.toContain('GHOST')
      expect(w.intimes.length).toBe(keep.length)
      ghost.remove()
    } finally {
      w.intimes = keep.slice()
      await act(async () => { notify() })
    }
  })

  it('Escape puts the model line back under the caret', async () => {
    const w = W0()
    const keep = w.intimes.slice()
    try {
      await act(async () => { notify() })
      const line = $(`#eWeek [data-itline="0|0|0"]`)
      line.textContent = 'MANGLED MID-TYPE'
      await act(async () => { line.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
      /* the restore repaints the DISPLAY, which folds the leading time to
         hh:mm (owner, 30 Aug 26); the model line stays exactly keep[0] */
      expect(line.textContent).toBe(intimeFold(keep[0]))
      expect(w.intimes[0], 'the model never took the mangle').toBe(keep[0])
    } finally {
      w.intimes = keep.slice()
      await act(async () => { notify() })
    }
  })

  it('clearing a line\'s text deletes it, and its ✕ leaves the DOM with it before the repaint', async () => {
    const w = W0()
    const keep = w.intimes.slice()
    try {
      await act(async () => { notify() })
      const line = $(`#eWeek [data-itline="0|0|0"]`)
      line.textContent = '   '
      await act(async () => { line.dispatchEvent(new Event('focusout', { bubbles: true })) })
      expect(w.intimes.length).toBe(keep.length - 1)
      expect(w.intimes[0], 'the second line moved up').toBe(keep[1])
    } finally {
      w.intimes = keep.slice()
      await act(async () => { notify() })
    }
  })

  /* D593: on the Scheduler Board each line sits in a row of its own with the board's grip — clearing a line there takes
     its whole row, and the rows left are re-addressed (line, ✕ and the row's move address) before the repaint */
  it('on the board, clearing a line takes its row, and the rows left are re-addressed before the repaint', async () => {
    const w = W0()
    const keep = w.intimes.slice()
    const box = document.createElement('div')
    try {
      w.intimes = ['07:00H: IN TIME', '07:30H: RALLY', '08:00H: STEP']
      await act(async () => { notify() })
      box.innerHTML = boardHTML(0); document.body.appendChild(box)
      const line = box.querySelector('[data-itline="0|0|0"]') as HTMLElement
      line.textContent = ''
      await act(async () => { line.dispatchEvent(new Event('focusout', { bubbles: true })) })
      expect(w.intimes).toEqual(['07:30H: RALLY', '08:00H: STEP'])
      const rows = [...box.querySelectorAll('.intimes[data-intimes="0|0"] .itrow')] as HTMLElement[]
      expect(rows.map(r => r.dataset.move)).toEqual(['mv:it.0.0.0', 'mv:it.0.0.1'])
      expect(rows.map(r => (r.querySelector('[data-itline]') as HTMLElement).dataset.itline)).toEqual(['0|0|0', '0|0|1'])
      expect(rows.map(r => (r.querySelector('[data-itdel]') as HTMLElement).dataset.itdel)).toEqual(['0|0|0', '0|0|1'])
    } finally {
      box.remove()
      w.intimes = keep.slice()
      await act(async () => { notify() })
    }
  })

  /* [PEND-INTIME-WORDS]: "To go out" names the lines that differ, not their count */
  it('the pending list names the In-time / Rally lines that changed, and an order change as such', () => {
    const J = (x: string[]) => JSON.stringify(x)
    expect(reportingLineWords('it:0.0', J(['08:00H: IN TIME', '08:30H: RALLY']), J(['07:00H: IN TIME', '08:30H: RALLY'])))
      .toEqual({ from: '08:00H: IN TIME', to: '07:00H: IN TIME' })
    expect(reportingLineWords('it:0.0', J(['A', 'B']), J(['B', 'A']))).toEqual({ from: '', to: 'order changed' })
    expect(reportingLineWords('it:0.0', J(['A', 'B']), J(['A']))).toEqual({ from: 'B', to: 'removed' })
    expect(reportingLineWords('it:0.0', J(['A']), J(['A', 'A']))).toEqual({ from: '', to: 'added: A' })
    expect(reportingLineWords('tr:0.0', J(['A']), J(['B'])), 'only the In-time / Rally list').toBeNull()
  })

  it('a standalone wave gets no add button — a typed in-time there would move the wave windows', () => {
    const d = DAYS[0]
    d.waves.push(makeStandalone('sc'))
    try {
      const gi = d.waves.length - 1
      const ed = dayHTML(0, true)
      expect(ed, 'no add button on the standalone wave').not.toContain(`data-itadd="0|${gi}"`)
      expect(ed, 'the flying wave still has its own').toContain(`data-itadd="0|0"`)
    } finally { d.waves.pop() }
  })

  it('clicking + In time appends a line seeded with the wave\'s own derived in-time and logs through the it: key', async () => {
    await act(async () => { notify() })
    const w = W0()
    const before = w.intimes.length
    const t0 = waveInTime(w)
    await click($(`#eWeek [data-itadd="0|0"]`))
    expect(w.intimes.length, 'one line added').toBe(before + 1)
    const line = w.intimes[w.intimes.length - 1]
    /* hh:mm since 30 Aug 26 — the mint states its time in the one colon form */
    expect(line).toBe(hhmm(t0) + 'H: IN TIME + WX/NOTAMS')
    /* engine-neutral: the seeded time IS the wave's derived in-time, so the
       number the engine reads has not moved */
    expect(waveInTime(w), 'derived in-time unmoved by the seed').toBe(t0)
    /* no callsign — "<CS> IN TIME" would set a formation report time */
    expect(line).not.toMatch(/\b[A-Z]{2}\s+IN\s+TIME/)
    const row = elogRows(0).find(r => r.key === rk('it:0.0'))
    expect(row, 'the changes list carries the it: row').toBeTruthy()
    /* W6 (D504): the box has ONE name wherever it is drawn — the change record's label included */
    expect(row!.lbl).toBe(`${w.label} · ${REPORTING_LABEL}`)
    expect(itemOf(row!).detail, 'the changes window names it the same').toBe(REPORTING_LABEL)
    await drain()
    /* put the seed back so later tests read the pristine wave */
    w.intimes = w.intimes.slice(0, before)
    await act(async () => { notify() })
  })

  it('deleting every line leaves the + button as the way back, and clicking it brings the block home', async () => {
    const w = W0()
    const keep = w.intimes.slice()
    w.intimes = []
    await act(async () => { notify() })
    try {
      expect($(`#eWeek .intimes[data-intimes="0|0"]`), 'block gone with its last line').toBeFalsy()
      const add = $(`#eWeek [data-itadd="0|0"]`)
      expect(add, 'the add button is still there — the vanishing-box fix').toBeTruthy()
      await click(add)
      expect(w.intimes.length, 'a line again').toBe(1)
      expect($(`#eWeek .intimes[data-intimes="0|0"]`), 'the block is back').toBeTruthy()
      await drain()
    } finally {
      w.intimes = keep
      await act(async () => { notify() })
    }
  })

  it('the ✕ removes exactly its own line, and only that one', async () => {
    const w = W0()
    const keep = w.intimes.slice()
    expect(keep.length, 'the seed carries two lines').toBeGreaterThan(1)
    try {
      await click($(`#eWeek [data-itdel="0|0|0"]`))
      expect(w.intimes.length).toBe(keep.length - 1)
      expect(w.intimes[0], 'the SECOND line survived').toBe(keep[1])
      expect(TOASTS.join(' ')).toContain(`${REPORTING_LABEL} line removed`)
    } finally {
      w.intimes = keep.slice()
      await act(async () => { notify() })
    }
  })

  /* W6 (the Codex stack check, 5 Oct 26; D498, D504): the box was renamed "In-time / Rally" on the box, the button,
     the warning and Undo — and stayed "in-times" in the changes window, the pending list, the gold-dot bubble and the
     ✕ toast. One shared name (engine/reporting.ts REPORTING_LABEL); this draws every place that prints it. */
  /* "In-time" since D1026 (19 Oct 26): a rally is each formation's own R box now, so the typed lines are named for the
     in-time alone — on every place below, by the same one name */
  it('W6 every place that names the box says "In-time" — none says "in-times" or "In-time / Rally"', async () => {
    expect(REPORTING_LABEL).toBe('In-time')
    await act(async () => { notify() })
    const ed = dayHTML(0, true)
    expect(ed, 'the + button and its hint').toContain(`title="Add an ${REPORTING_LABEL} line to this wave">+ ${REPORTING_LABEL}</button>`)
    expect(ed, 'the ✕ of a line').toContain(`aria-label="Remove this ${REPORTING_LABEL} line"`)
    expect(valueWords('it:0.0', JSON.stringify(['a', 'b'])), 'the pending list, two lines').toBe(`2 ${REPORTING_LABEL} lines`)
    expect(valueWords('it:0.0', JSON.stringify(['a'])), 'the pending list, one line').toBe(`1 ${REPORTING_LABEL} line`)
    expect(textLabel('it:0.0'), 'Undo').toBe(`an ${REPORTING_LABEL} line`)
    expect(itemOf({ key: 'it:0.0', lbl: 'x', date: '2026-07-13' } as any).detail, 'the changes window').toBe(REPORTING_LABEL)
    /* and nothing a person reads still carries the old name: every quoted string of the shipped source */
    const { readdirSync, readFileSync } = await import('node:fs')
    const { join } = await import('node:path')
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : /\.(ts|tsx)$/.test(e.name) && !/\.test\./.test(e.name) ? [join(d, e.name)] : [])
    const hits: string[] = []
    for (const f of walk('src/ui').concat(walk('src/engine'), walk('src/undo'), walk('src/state'))) {
      readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        const code = line.replace(/\/\*.*?\*\//g, '')
        if (/^\s*(\/\/|\/\*|\*)/.test(code)) return
        for (const m of code.matchAll(/(['"`])((?:(?!\1).)*)\1/g)) {
          /* "an In-time line" is the name itself since D1026; the old lower-case "in-time line" and "in-times" stay out */
          if (/\b[Ii]n-times\b|\bin-time line\b/.test(m[2]!)) hits.push(`${f}:${i + 1} ${m[2]}`)
          /* the old name of the lines — kept only where the app names WHEN a formation reports, which a rally may decide:
             the wave header's evening-before note (REPORT_WORD) and the timings-out-of-order warning's title */
          if (/In-time \/ Rally/.test(m[2]!) && !/REPORT_WORD\s*=|REPORT_ORDER\s*:/.test(code)) hits.push(`${f}:${i + 1} ${m[2]}`)
        }
      })
    }
    expect(hits).toEqual([])
  })

  /* D4315 (his ruling — ask him before changing): the box, the drawing and the count together. The drawing folds a leading
     number too, so a height stored right could still be drawn as a time and saved as one by a click in and out */
  it('D4315 a height typed on a published day is stored, drawn and counted as typed, and a click in and out adds nothing', async () => {
    const w = W0(), keep = w.intimes.slice()
    const line = () => $(`#eWeek [data-itline="0|0|0"]`)
    const leave = async (text?: string) => {
      await act(async () => {
        line().dispatchEvent(new Event('focusin', { bubbles: true }))
        if (text != null) line().textContent = text
        line().dispatchEvent(new Event('focusout', { bubbles: true }))
      })
      await drain()
    }
    try {
      const g = signOf(0); g.cur = 'ignite'; g.sked = 'bane'; g.plan = 'stiff'; g.appr = 'pump'
      await act(async () => { setDayApproved(0, true); notify() })
      expect(dayPendCount(0), 'a day just published').toBe(0)
      for (const typed of ['500 FT', 'FL 240 VL IN TIME 0900', 'FL100-250']) {
        await leave(typed)
        const stored = typed.replace('0900', '09:00')
        expect(w.intimes[0], typed).toBe(stored)
        expect(line().textContent, typed).toBe(stored)
        expect(dayPendCount(0), typed).toBe(1)
        const lines = elogRows().length
        await leave()
        expect(w.intimes[0], 'a click in and out').toBe(stored)
        expect(elogRows().length, 'and no new line in the history').toBe(lines)
      }
      const old = keep[0]!.replace(/^(\d\d)(\d\d)/, '$1:$2')
      await leave(old)
      expect(w.intimes[0], 'its old words back').toBe(old)
    } finally {
      w.intimes = keep.slice()
      await act(async () => { setDayApproved(0, false); notify() })
    }
  })

  /* the walk of 22 Dec 26: Shift+Enter, or a paste of two lines, stands as two lines in the box, and its words were read with the break
     dropped — "500 FT" and "FL 240 …" became "500 FTFL 240 …", saved as "05:00 FTFL 02:40 …" and read as in at 05:00 */
  it('D4315 two lines put into one In-time box are saved as one line with a space between, so no height becomes a time and no time is lost', async () => {
    const w = W0(), keep = w.intimes.slice()
    const line = () => $(`#eWeek [data-itline="0|0|0"]`)
    const note = () => line().closest('.intimes')!.querySelector('[data-reporting-feedback]')!.textContent
    try {
      for (const [html, stored] of [
        ['500 FT<br>FL 240 IN TIME 0900', '500 FT FL 240 IN TIME 09:00'],
        ['500 FT<div>FL 240 IN TIME 0900</div>', '500 FT FL 240 IN TIME 09:00'],
        ['<div>FL 240</div><div>0900 IN TIME</div>', 'FL 240 09:00 IN TIME'],
        ['IN TIME 0900<br><br>500 FT', 'IN TIME 09:00 500 FT'],
        ['0900<br>IN TIME', '09:00 IN TIME'],   // glued, "0900IN TIME" is a clock nobody can read, and the note said so
        ['<b>09:00</b>: VL<br>', '09:00: VL'],
        /* as a list, a table's cells, a heading or paragraphs are pasted (the code reads, 22 Dec 26) */
        ['<ul><li>500 FT</li><li>FL 240 IN TIME 0900</li></ul>', '500 FT FL 240 IN TIME 09:00'],
        ['<table><tbody><tr><td>VL IN TIME</td><td>0900</td></tr></tbody></table>', 'VL IN TIME 09:00'],
        ['<table><tbody><tr><td>500 FT</td></tr><tr><td>IN TIME 0900</td></tr></tbody></table>', '500 FT IN TIME 09:00'],
        ['<h3>VL IN TIME</h3><h3>0900</h3>', 'VL IN TIME 09:00'], ['<p>500 FT</p><p>IN TIME 0900</p>', '500 FT IN TIME 09:00'],
      ]) {
        await act(async () => {
          line().dispatchEvent(new Event('focusin', { bubbles: true }))
          line().innerHTML = html!
          line().dispatchEvent(new Event('input', { bubbles: true }))
        })
        expect(note(), html + ' while it is typed').toBe('')
        await act(async () => { line().dispatchEvent(new Event('focusout', { bubbles: true })) })
        await drain()
        expect(w.intimes[0], html).toBe(stored)
        expect(line().textContent, html).toBe(stored)
        expect(line().querySelector('br, div'), html).toBeNull()
      }
    } finally {
      w.intimes = keep.slice()
      await act(async () => { notify() })
    }
  })

  it('D4316 in a wave with a formation called FT the box reads its line as crew rest does: the time gets its colon, on every way out and in', async () => {
    const w = W0(), keep = w.intimes.slice(), f = w.formations[0], cs = f.cs
    const line = () => $(`#eWeek [data-itline="0|0|0"]`)
    const ev = async (type: string, before?: () => void) => { await act(async () => { before?.(); line().dispatchEvent(new Event(type, { bubbles: true })) }) }
    try {
      f.cs = 'FT'; await act(async () => { notify() })
      await ev('focusin'); await ev('focusout', () => { line().textContent = '600 FT IN TIME' }); await drain()
      expect(w.intimes[0], 'saved').toBe('06:00 FT IN TIME')
      expect(line().innerHTML, 'drawn').toBe('<b>06:00</b> FT IN TIME')
      /* a line stored before the formation took the name is drawn as it is read, and a visit writes nothing */
      w.intimes = ['600 FT IN TIME', ...keep.slice(1)]
      await act(async () => { notify() })
      expect(line().innerHTML, 'the page as drawn, before anyone presses it').toBe('<b>06:00</b> FT IN TIME')
      await ev('focusin')
      expect(line().innerHTML, 'Tab lands in it').toBe('<b>06:00</b> FT IN TIME')
      await ev('focusout'); await drain()
      expect(w.intimes[0], 'a click in and out').toBe('600 FT IN TIME')
      await act(async () => {
        line().textContent = 'half typed'
        line().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      })
      expect(line().innerHTML, 'Escape').toBe('<b>06:00</b> FT IN TIME')
      /* a number no clock has takes no colon, so only the names say it stands where the time goes: a visit that types nothing
         leaves the line looking as the page drew it */
      w.intimes = ['2500 FT IN TIME', ...keep.slice(1)]
      await act(async () => { notify() })
      const drawn = line().innerHTML
      expect(drawn).toBe('<b>2500</b> FT IN TIME')
      await ev('focusin'); await ev('focusout'); await drain()
      expect(line().innerHTML, 'after a click in and out').toBe(drawn)
    } finally {
      f.cs = cs; w.intimes = keep.slice()
      await act(async () => { notify() })
    }
  })

  it('D4315 a long run of spaces in the box is read as fast as it is typed (the code reads, 22 Dec 26: the time grew with its square)', async () => {
    const w = W0(), keep = w.intimes.slice(), line = $(`#eWeek [data-itline="0|0|0"]`)
    const took = async (spaces: number) => {
      line.textContent = 'VL IN TIME 0900' + ' '.repeat(spaces) + 'WX'
      const from = process.hrtime.bigint()
      line.dispatchEvent(new Event('input', { bubbles: true }))
      return Number(process.hrtime.bigint() - from) / 1e6
    }
    try {
      await took(100)
      expect(await took(60_000), 'ms; it was about 3000').toBeLessThan(400)
    } finally {
      w.intimes = keep.slice()
      line.textContent = keep[0]!
      await act(async () => { line.dispatchEvent(new Event('focusout', { bubbles: true })); notify() })
    }
  })

  it('a member is refused at routeClick, even with a hand-made button', async () => {
    await act(async () => { setSession({ user: 'm', role: 'main' }); notify() })
    const w = W0()
    const before = w.intimes.slice()
    try {
      const b = document.createElement('button')
      b.setAttribute('data-itadd', '0|0')
      const x = document.createElement('button')
      x.setAttribute('data-itdel', '0|0|0')
      document.body.append(b, x)
      await click(b); await click(x)
      expect(w.intimes).toEqual(before)
      expect(TOASTS.some(t => /Only a scheduler/.test(t)), 'the refusal answered').toBe(true)
      b.remove(); x.remove()
    } finally {
      await act(async () => { setSession({ user: 'a', role: 'admin' }); notify() })
    }
  })
})
