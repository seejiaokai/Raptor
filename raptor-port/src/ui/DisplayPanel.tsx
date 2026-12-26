/* ADMIN → DISPLAY (the bell section's step BL2 — the plan docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md
   §19.13, §21.3, as its step-0 read states it, docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md F2, F6–F8,
   F12; his D2639, D2640, D2649, D2652 N2 a–e, D2731 Q1–Q3). Built to the approved drawings
   docs/mock/2026-11-25-msq-pick-guard-q3/drawn/e3g-d-display-crop.png (desktop), e3g-p-display-crop.png (phone),
   e3g2-d-display-moved-crop.png (a slide before Save), drawn by scripts/handpass/n176/draw-r5b-display.mjs.

   A PAGE OF SECTIONS (D2640 — "within the display page in the future there will be more additions to it"): each section
   is its own block under its own heading, so a later one joins below without reshaping the page; "Squadron colours" is
   the first and, until he names another, the only one.

   SQUADRON COLOURS (D2639): each squadron his bell can show (state/displaycolours.ts displaySquadrons — home first, then
   by number; switched off under Show too, D2731 Q2), its number in its box and a round swatch, both in the colour it
   wears on his bell now. A press opens that squadron — the row raised as one card — with two sliders, Colour (the hue
   round the wheel) and Brightness, and Save. As he slides, the row's number and swatch and the preview (beside on a
   desktop, below on a phone — ui/topbits.tsx BellPreview) change at once, before Save (D2652 N2 c). Save keeps it as his
   own (D2652 N2 a — Hunter's 149 green, Kestrel's still gold), never an Undo step (D2731 Q3d). One squadron open at a
   time.
   THE BRIGHTNESS SLIDER'S ENDS stop just short of a colour too dark or too pale to read, worked out for the hue in hand
   (state/sqncolour.ts lightRange — D2652 N2 d); no warning when a colour is close to another (D2649).
   THE BUILDER'S CHOICES, shown to him with BL2's look:
   - a squadron opened with a colour below the dark end (the drawn blue, kept as he approved it — D3327) keeps its colour
     until he moves a slider; the brightness handle then starts at the dark end;
   - Save stays greyed until a slider has moved the colour; after Save the row stays open;
   - the page's own two columns from 1100 wide; narrower, the preview under the colours, as on a phone.
   Ruled D3400 (his card 131 A): opening another squadron, closing the open one by its row or by Escape, or
   leaving this page for another Admin page drops a slide not saved, with no note.
   RESET (his D3359, card 123 A — the step-0 read's F7): beside Save, the drawing's plain button; the squadron back on its
   starting colour at the press, kept at once, never an Undo step (below).
   AT THE DOORS (his D3360, card 124 A — F6; D3363, card 125 A): a colour slid and not saved never stops a squadron pick,
   the switch to or from the member view, a bell line, an Undo or a Redo — each goes through, the slide dropped with no
   note and no question, the squadron keeping the colour last saved. Built as one row of the guard rail's table
   (ui/guard.ts 'dispslide', agreed with the guard rail chat, 5 Dec 26): the open squadron's close is handed over below,
   and every door's closing closes it; an Undo or Redo that keeps the squadron in view, and a bell line of the squadron in
   view, close it once through (ui/topstate.ts dropSlide). */
import { useId, useRef, useState, type CSSProperties } from 'react'
import { me } from '../state/perms'
import { notify } from '../state/store'
import { useVersion } from './useStore'
import { useStands } from './sheetfocus'
import { colourOf, savedColours, cssRgb, hslOfHex, hexOfHsl, lightRange, type HslColour } from '../state/sqncolour'
import { displaySquadrons, saveSquadronColour, resetSquadronColour } from '../state/displaycolours'
import { BellPreview } from './topbits'
import { useGuardOpen, closeNamedForm } from './guard'
import { setNamedFormCloser } from './topstate'

/* the quiet closer an Undo, a Redo or a bell line that keeps the squadron in view drops a slide by (ui/topstate.ts dropSlide),
   installed here as Admin → Users installs it (ui/UsersPanel.tsx) — the same function, so this page never waits on that one */
setNamedFormCloser(closeNamedForm)

/* the colour a box, a swatch or a slider's handle wears, as the bell's own recipe takes it (02-shell.css .sqc) */
const sqc = (hex: string): CSSProperties => ({ ['--sqc' as string]: cssRgb(hex) })
const HUE_TRACK = 'linear-gradient(90deg,#f00,#ff0 16.7%,#0f0 33.3%,#0ff 50%,#00f 66.7%,#f0f 83.3%,#f00)'

/* `want` is the Brightness HE chose (BL2's walk, C3 — V45): a hue whose readable stretch starts paler shows the nearest it
   can, and the Brightness comes back as the Colour comes back; only his own move of the Brightness slider changes it */
interface Open { unit: string; base: string; hsl: HslColour; want: number; moved: boolean }
const opened = (unit: string, hex: string): Open => { const hsl = hslOfHex(hex); return { unit, base: hex, hsl, want: hsl.l, moved: false } }

export function DisplayPanel() {
  useVersion()
  const pid = me() == null ? null : String(me())
  const sqns = displaySquadrons(pid)
  const [open, setOpen] = useState<Open | null>(null)
  const ids = useId()
  const rowBtn = useRef<Record<string, HTMLButtonElement | null>>({})
  const hueRef = useRef<HTMLInputElement | null>(null)
  /* LEAVING THE PAGE DROPS A SLIDE NOT SAVED (above): Admin keeps every page mounted, so a slide would otherwise wait,
     open, for his next visit. The Admin page keys this panel by whether it is on screen (ui/AdminPage.tsx), so hiding it starts it afresh,
     nothing open — the code check's fix for the effect that reset it a render late (BL2's finding, chat 322); the test
     "Escape closes the open squadron … leaving for another Admin page drops it too" (ui/msq-s3-display.test.tsx) holds it */
  /* a squadron gone from his list (a Plan ended, an Undo of "+ New squadron") closes with it */
  const openUnit = open && sqns.some(s => s.id === open.unit) ? open : null
  const slid = openUnit && openUnit.moved ? hexOfHsl(openUnit.hsl) : null
  const over: Record<string, string> = {}
  if (openUnit && slid) over[openUnit.unit] = slid
  /* THE GUARD RAIL'S ROW (D3360, D3363 — above): while a squadron is open its close is the doors' to call — the row closed,
     the slide dropped, nothing written, nothing said; counted while a slide is not saved. Never a form: nothing is asked */
  useGuardOpen('dispslide', !!openUnit, () => setOpen(null), !!slid)
  const press = (unit: string) => {
    if (openUnit && openUnit.unit === unit) { setOpen(null); return }
    const base = colourOf(pid, unit)
    if (!base) return
    setOpen(opened(unit, base))
  }
  const slideHue = (h: number) => setOpen(o => {
    if (!o) return o
    const [lo, hi] = lightRange(h, o.hsl.s)
    return { ...o, hsl: { ...o.hsl, h, l: Math.min(hi, Math.max(lo, o.want)) }, moved: true }
  })
  const slideLight = (l: number) => setOpen(o => (o ? { ...o, hsl: { ...o.hsl, l }, want: l, moved: true } : o))
  /* AFTER SAVE AND AFTER RESET THE KEYS STAY IN THE ROW (BL2's walk, C9 and C18 — V46): the press greys the button the keys
     were on, and the browser would drop them onto the page itself, Tab starting again from the top bar; they go to the
     row's Colour slider instead (the keyboard rule — focus is never lost) */
  const keysToRow = () => hueRef.current?.focus()
  const save = () => {
    if (!openUnit || !slid) return
    if (saveSquadronColour(openUnit.unit, slid)) { setOpen(opened(openUnit.unit, slid)); keysToRow() }
    notify()
  }
  /* RESET (his D3359 — card 123 A): the squadron back on its starting colour at the press, kept at once — his own colour for
     it taken out of his row, a slide not saved dropped — the row staying open on the starting colour, as after Save. A
     colour of his the gate refused to take out stays as it was. THE BUILDER'S CHOICE, shown to him with BL2's look, as the
     choices above: Reset is greyed while the row already shows its starting colour, as Save is greyed until a slide. (Astra's
     read, chat 299: a slide landing exactly on a starting colour over a saved one greys Reset though his own is still
     saved — Save then keeps the start as his own; shown to him with this choice.) */
  const start = openUnit ? colourOf(null, openUnit.unit) : null
  const reset = () => {
    if (!openUnit || !start) return
    const had = !!savedColours(pid)[openUnit.unit]
    if (!resetSquadronColour(openUnit.unit) && had) { notify(); return }
    setOpen(opened(openUnit.unit, start))
    keysToRow()
    notify()
  }
  /* Escape closes the open squadron and puts the keys back on its row (the keyboard rule — Escape closes what opened
     last; the keys return to the button that opened it) */
  const upUnit = openUnit?.unit
  useStands(() => rowBtn.current[upUnit!]?.closest<HTMLElement>('.dsp-row') ?? null, upUnit, () => {
    setOpen(null)
    rowBtn.current[upUnit!]?.focus()
  }, { inPlace: true })
  if (!sqns.length) return null
  return (
    <div className="dsp-page" data-testid="display-page">
      <section className="dsp-sec" aria-labelledby={`${ids}-sc`}>
        <div className="dsp-grid">
          <div className="dsp-colours">
            <h4 className="adm-sub" id={`${ids}-sc`}>Squadron colours</h4>
            <p className="adm-note dsp-lead">How each squadron looks on your bell. Only you see your colours.</p>
            {sqns.map(s => {
              const isOpen = !!openUnit && openUnit.unit === s.id
              const hex = (isOpen && slid) || colourOf(pid, s.id) || ''
              const [lo, hi] = isOpen ? lightRange(openUnit!.hsl.h, openUnit!.hsl.s) : [0, 100]
              const hsl = isOpen ? openUnit!.hsl : null
              const bright = hsl ? `linear-gradient(90deg,${hexOfHsl({ ...hsl, l: lo })},${hexOfHsl({ ...hsl, l: Math.round((lo + hi) / 2) })},${hexOfHsl({ ...hsl, l: hi })})` : ''
              return (
                <div key={s.id} className={'dsp-row' + (isOpen ? ' open' : '')} data-unit={s.id} data-testid={`display-row-${s.num}`}>
                  <button type="button" className="dsp-rowbtn" aria-expanded={isOpen} ref={el => { rowBtn.current[s.id] = el }}
                    onClick={() => press(s.id)}>
                    <span className={'bl-sqn' + (hex ? ' sqc' : '')} style={hex ? sqc(hex) : undefined}>{s.num}</span>
                    <span className="dsp-swatch" style={hex ? { background: hex } : undefined} aria-hidden="true" />
                  </button>
                  {isOpen && hsl && <div className="dsp-edit">
                    <div className="mfield">
                      <label htmlFor={`${ids}-h`}>Colour</label>
                      <input id={`${ids}-h`} ref={hueRef} type="range" className="dsp-range" min={0} max={359} step={1} value={hsl.h}
                        style={{ ['--track' as string]: HUE_TRACK, ['--thumb' as string]: hex } as CSSProperties}
                        onChange={e => slideHue(Number(e.currentTarget.value))} data-testid="display-hue" />
                    </div>
                    <div className="mfield">
                      <label htmlFor={`${ids}-l`}>Brightness</label>
                      <input id={`${ids}-l`} type="range" className="dsp-range" min={lo} max={hi} step={1} value={Math.min(hi, Math.max(lo, hsl.l))}
                        style={{ ['--track' as string]: bright, ['--thumb' as string]: hex } as CSSProperties}
                        onChange={e => slideLight(Number(e.currentTarget.value))} data-testid="display-light" />
                    </div>
                    <div className="acc-acts">
                      <button type="button" className="abtn primary" disabled={!slid || slid === openUnit!.base} onClick={save} data-testid="display-save">Save</button>
                      <button type="button" className="abtn" disabled={!start || hex === start} onClick={reset} data-testid="display-reset">Reset</button>
                    </div>
                  </div>}
                </div>
              )
            })}
          </div>
          <div className="dsp-preview">
            <h4 className="adm-sub">Preview</h4>
            <BellPreview over={over} />
          </div>
        </div>
      </section>
    </div>
  )
}
