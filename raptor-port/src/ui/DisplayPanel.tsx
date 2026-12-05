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
   THE BUILDER'S READINGS, named in the build report:
   - a squadron opened with a colour below the dark end (the drawn blue, kept as he approved it — D3327) keeps its colour
     until he moves a slider; the brightness handle then starts at the dark end;
   - Save stays greyed until a slider has moved the colour; after Save the row stays open;
   - opening another squadron, closing the open one by its row or by Escape, or leaving this page for another Admin page
     drops a slide not saved, with no note (what D2825 says of every form; the page's own case);
   - the page's own two columns from 1100 wide; narrower, the preview under the colours, as on a phone.
   NOT BUILT, each waiting on his answer (D2611): Reset (the step-0 read's F7, its question 1); what a slid colour does at
   a squadron pick (F6, question 2 — card 107). Until he answers, a pick leaves this page as it is. */
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { me } from '../state/perms'
import { notify } from '../state/store'
import { useVersion } from './useStore'
import { colourOf, cssRgb, hslOfHex, hexOfHsl, lightRange, type HslColour } from '../state/sqncolour'
import { displaySquadrons, saveSquadronColour } from '../state/displaycolours'
import { BellPreview } from './topbits'

/* the colour a box, a swatch or a slider's handle wears, as the bell's own recipe takes it (02-shell.css .sqc) */
const sqc = (hex: string): CSSProperties => ({ ['--sqc' as string]: cssRgb(hex) })
const HUE_TRACK = 'linear-gradient(90deg,#f00,#ff0 16.7%,#0f0 33.3%,#0ff 50%,#00f 66.7%,#f0f 83.3%,#f00)'

interface Open { unit: string; base: string; hsl: HslColour; moved: boolean }

export function DisplayPanel({ shown }: { shown: boolean }) {
  useVersion()
  const pid = me() == null ? null : String(me())
  const sqns = displaySquadrons(pid)
  const [open, setOpen] = useState<Open | null>(null)
  const ids = useId()
  const rowBtn = useRef<Record<string, HTMLButtonElement | null>>({})
  /* LEAVING THE PAGE DROPS A SLIDE NOT SAVED (above): Admin keeps every page mounted, so a slide would otherwise wait,
     open, for his next visit */
  useEffect(() => { if (!shown) setOpen(null) }, [shown])
  /* a squadron gone from his list (a Plan ended, an Undo of "+ New squadron") closes with it */
  const openUnit = open && sqns.some(s => s.id === open.unit) ? open : null
  const slid = openUnit && openUnit.moved ? hexOfHsl(openUnit.hsl) : null
  const over: Record<string, string> = {}
  if (openUnit && slid) over[openUnit.unit] = slid
  const press = (unit: string) => {
    if (openUnit && openUnit.unit === unit) { setOpen(null); return }
    const base = colourOf(pid, unit)
    if (!base) return
    setOpen({ unit, base, hsl: hslOfHex(base), moved: false })
  }
  const slideHue = (h: number) => setOpen(o => {
    if (!o) return o
    const [lo, hi] = lightRange(h, o.hsl.s)
    return { ...o, hsl: { ...o.hsl, h, l: Math.min(hi, Math.max(lo, o.hsl.l)) }, moved: true }
  })
  const slideLight = (l: number) => setOpen(o => (o ? { ...o, hsl: { ...o.hsl, l }, moved: true } : o))
  const save = () => {
    if (!openUnit || !slid) return
    if (saveSquadronColour(openUnit.unit, slid)) setOpen({ unit: openUnit.unit, base: slid, hsl: hslOfHex(slid), moved: false })
    notify()
  }
  /* Escape closes the open squadron and puts the keys back on its row (the keyboard rule — Escape closes what opened
     last; the keys return to the button that opened it) */
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !openUnit) return
    e.stopPropagation()
    const u = openUnit.unit
    setOpen(null)
    rowBtn.current[u]?.focus()
  }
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
                <div key={s.id} className={'dsp-row' + (isOpen ? ' open' : '')} data-unit={s.id} data-testid={`display-row-${s.num}`} onKeyDown={isOpen ? onKey : undefined}>
                  <button type="button" className="dsp-rowbtn" aria-expanded={isOpen} ref={el => { rowBtn.current[s.id] = el }}
                    onClick={() => press(s.id)}>
                    <span className={'bl-sqn' + (hex ? ' sqc' : '')} style={hex ? sqc(hex) : undefined}>{s.num}</span>
                    <span className="dsp-swatch" style={hex ? { background: hex } : undefined} aria-hidden="true" />
                  </button>
                  {isOpen && hsl && <div className="dsp-edit">
                    <div className="mfield">
                      <label htmlFor={`${ids}-h`}>Colour</label>
                      <input id={`${ids}-h`} type="range" className="dsp-range" min={0} max={359} step={1} value={hsl.h}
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
