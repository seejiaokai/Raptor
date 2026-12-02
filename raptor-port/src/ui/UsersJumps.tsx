/* THE JUMPS ON ADMIN → USERS — A DESKTOP'S LIST UNDER "USERS" IN ADMIN'S LEFT COLUMN (S2's step U6, Pass B — its brief
   docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md, decisions 2 and 3, §3 R2, R5–R7, R10; his answers of 2 Dec 26:
   D3102 the top row stays under the top bar, D3103 the lit jump steps on at the page's end, D3104 the list stays under
   "Users" on every Admin page; Pass 0's report §8, the coordinator's answers). His D2651, D2652 way A, D2730.
   The small jumps part: it reads the page's one view (usersfilter-model.ts jumpsOf — never a second count) and owns only
   its own state — the hold, the place, the run and its white — so a change of the lit jump or of the white draws the
   list and one heading's mark, never the page's rows (decision 2). UsersPanel draws it into the Users entry's card
   through a portal, at a desktop's width only, on every Admin page (D3104). */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { HOOKS } from '../engine/hooks'
import { litByPlace, litJump, holdStands, type Jump, type JumpKey } from './usersfilter-model'

/* each jump's heading — R5's and R7's one element a group: "People · n"'s own heading and the three folding headings
   (UsersPanel's GroupHead) */
const JUMP_HEAD: Readonly<Record<JumpKey, string>> = { people: 'accPeopleHead', outgoing: 'accOutHead', incoming: 'accInHead', others: 'accOtherHead' }
/* "AT REST" — 120ms with no scroll, the app's own (leavewar/ui/Matrix.tsx; `scrollend` is patchy on Safari), and never later
   than 1.5s after the press, so a press that moves nothing still marks; the white stands a second, then fades in 0.3s (R5;
   the film, taken by D2730) */
const REST_MS = 120, LATEST_MS = 1500, WHITE_MS = 1000, FADE_MS = 300
/* THE STUCK TOP ROW ON A DESKTOP (his D3102; Pass 0 §8 answer 1): its box sticks 12 under the bar (15-admin-help.css
   #accTop), its fill reaching 16 above it — so a few pixels up under the bar — and 12 under it, then the hairline: the band
   below the bar is the row + 25 (61 at the row's 36, as card A drew it). */
const STUCK_AT = 12, BAND_EXTRA = 25

/* a desktop's width — from 821px, the page's own breakpoint (R2): drawn again as the window is drawn across it */
export function useWide(): boolean {
  const [wide, setWide] = useState(() => !HOOKS.isPhone())
  useEffect(() => {
    const on = () => setWide(!HOOKS.isPhone())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return wide
}
const calm = (): boolean => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const barOf = (): number => parseFloat(document.documentElement.style.getPropertyValue('--topbar-h')) || 0
const rowOf = (): number => document.getElementById('accTop')?.getBoundingClientRect().height ?? 0
/* THE FOOT OF WHAT IS PINNED (R5) — on a desktop the top bar and the stuck top row's band; one number, read where it is
   needed, so R5's stopping line (the root's pad + a heading's G) and R7's line are the same line */
const pinFoot = (): number => barOf() + rowOf() + BAND_EXTRA

/* THE PAGE'S OWN PLACES WHILE ADMIN → USERS IS ON A DESKTOP'S SCREEN (R5; his D3102; Pass 0 §8 answers 1 and 2):
   - THE ROOT'S PAD — the bar plus the stuck band, on the root element, so the run, the bell's landing, the Add form's own
     scroll and a row reached by Tab all stop under what is pinned, and a heading carries only G. The bar's part is the
     bar's own variable, so a band appearing in the bar moves the pad with it; the band's part is measured on each draw.
     Set only while Users is on his screen at a desktop's width; gone with it (the phone's is Pass C2's).
   - THE HAIRLINE UNDER THE STUCK ROW, ONLY WHILE STUCK — one IntersectionObserver on a 1px mark above the row, its line
     the bar + 12 where the row's box sticks: read once a crossing, never on scroll; built again when the bar's height
     changes. Nothing at rest moves (D3006's 18px and the drawing checks' top-row box). */
export function useDeskTop(on: boolean): void {
  /* (measured after every draw, written only when it differs; taken off when Users leaves the screen or the page goes) */
  useLayoutEffect(() => {
    if (!on) return
    const root = document.documentElement, pad = `calc(var(--topbar-h, 0px) + ${rowOf() + BAND_EXTRA}px)`
    if (root.style.getPropertyValue('scroll-padding-top') !== pad) root.style.setProperty('scroll-padding-top', pad)
  })
  useLayoutEffect(() => {
    if (!on) return
    return () => { document.documentElement.style.removeProperty('scroll-padding-top') }
  }, [on])
  useEffect(() => (on ? watchStuck() : undefined), [on])
}
/* the hairline's one watcher (useDeskTop, above): on, it returns the function that takes it off */
function watchStuck(): (() => void) | undefined {
  const mark = document.getElementById('accStuckMark'), top = document.getElementById('accTop')
  if (typeof window.IntersectionObserver !== 'function' || !mark || !top) return undefined
  let io: IntersectionObserver | null = null, bar = -1
  const build = () => {
    const now = barOf()
    if (io && now === bar) return
    bar = now
    io?.disconnect()
    const line = now + STUCK_AT
    io = new window.IntersectionObserver(es => {
      for (const e of es) {
        const stuck = !e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? line)
        if (stuck) top.dataset.stuck = ''
        else delete top.dataset.stuck
      }
    }, { rootMargin: `-${line}px 0px 0px 0px` })
    io.observe(mark)
  }
  build()
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(build) : null
  mo?.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] })
  return () => { io?.disconnect(); mo?.disconnect(); delete top.dataset.stuck }
}

/* where the keys go after a press by the keys (R10): a folding group's fold button, "People"'s heading itself */
const keysAt = (k: JumpKey): HTMLElement | null =>
  k === 'people' ? document.getElementById(JUMP_HEAD.people) : document.querySelector<HTMLElement>(`#${JUMP_HEAD[k]} button.od-fold`)
/* THE LIT JUMP BY PLACE, READ FROM THE PAGE AS IT STANDS (R7 point 3 — usersfilter-model.ts litByPlace, the interim of
   his question B as he answered it, D3103): the live jumps' headings, the pinned foot, the window's height and the travel */
function placeNow(jumps: Jump[]): JumpKey | null {
  const heads = jumps.filter(j => j.onPage && j.shows).flatMap(j => {
    const el = document.getElementById(JUMP_HEAD[j.key])
    const r = el?.getBoundingClientRect()
    return r && r.height > 0 ? [{ key: j.key, top: r.top }] : []
  })
  const screen = window.innerHeight
  const travel = Math.max(0, document.documentElement.scrollHeight - screen)
  return litByPlace({ heads, pinFoot: pinFoot(), screen, left: Math.max(0, travel - window.scrollY), travel })
}
/* a turn of the wheel, a finger dragged or a key that scrolls, aimed at the page itself — not inside the Filter panel, the
   left column or a box he is typing in (R7 point 2) */
const SCROLL_KEYS = new Set(['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' '])
const atPage = (t: EventTarget | null): boolean => !(t instanceof Element && t.closest('.od-fpanel, .adm-rail'))
const keyScrolls = (e: KeyboardEvent): boolean => {
  if (!SCROLL_KEYS.has(e.key) || !atPage(e.target)) return false
  const t = e.target instanceof Element ? e.target : null
  if (t && t.closest('input, textarea, select, [contenteditable="true"]')) return false
  return !(e.key === ' ' && t && t.closest('button, [role="button"], summary, a'))
}

/* ONE RUN — a press, or a landing: `seq` the newest, so every delayed piece checks it is still the newest before it runs
   (R5: the newest supersedes everything unfinished of the one before — its waiting white, its white already showing, its
   fade, its move of the keys); `phase` — running (the run's own scrolls), at rest, or ended by his own scroll; `white` —
   whether its heading turns white at rest (a press; never a landing, never once his own scroll has ended the hold) */
type Run = {
  seq: number; key: JumpKey | null; phase: 'run' | 'rest' | 'done'; white: boolean
  rest: number; latest: number; timers: number[]; whiteEl: HTMLElement | null
}
const NO_RUN: Run = { seq: 0, key: null, phase: 'done', white: false, rest: 0, latest: 0, timers: [], whiteEl: null }
/* one read of the page's place a frame at most (a timer of a frame where the browser has no frames to give) */
const nextFrame = (f: () => void): number => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(f) : window.setTimeout(f, 16))
const noFrame = (n: number): void => { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(n); else clearTimeout(n) }

export function UsersJumps(p: {
  jumps: Jump[]; onUsers: boolean; openUsers?: () => void; openFold: (k: JumpKey) => void
  landing: { seq: number; key: JumpKey | null } | null
}) {
  const drawn = p.jumps.filter(j => j.onPage)
  const [hold, setHoldState] = useState<JumpKey | null>(null)
  const [place, setPlace] = useState<JumpKey | null>(null)
  const [, setAsked] = useState(0)
  /* what the window's listeners and the timers read, kept as the last draw left it */
  const now = useRef({ jumps: p.jumps, onUsers: p.onUsers, hold: null as JumpKey | null })
  const run = useRef<Run>({ ...NO_RUN, timers: [] })
  /* a press's run, asked of the page once it is drawn (the fold it opened) — never a scroll of a page still hidden */
  const ask = useRef<{ seq: number; key: JumpKey; keys: boolean } | null>(null)
  /* a press made while another Admin page is open (D3104): Users opened, the run asked once Users is shown */
  const want = useRef<{ key: JumpKey; keys: boolean } | null>(null)
  /* how the jump in hand was pressed — by the keys or by a pointer (R10) */
  const via = useRef<'keys' | 'pointer' | null>(null)
  const frame = useRef(0)

  const setHold = (k: JumpKey | null) => { now.current.hold = k; setHoldState(k) }
  const stopClock = (r: Run) => { clearTimeout(r.rest); clearTimeout(r.latest); r.rest = 0; r.latest = 0 }
  const drop = (r: Run) => {
    stopClock(r)
    for (const t of r.timers) clearTimeout(t)
    r.timers = []
    if (r.whiteEl) { delete r.whiteEl.dataset.jumpwhite; r.whiteEl = null }
  }
  /* the run's clock to rest: 120ms with no scroll, started at the press and again at every scroll of the run */
  const restIn = (r: Run) => { clearTimeout(r.rest); r.rest = window.setTimeout(() => atRest(r), REST_MS) }
  /* the newest run: everything unfinished of the one before let go */
  const begin = (key: JumpKey | null, white: boolean): Run => {
    drop(run.current)
    const r: Run = { ...NO_RUN, seq: run.current.seq + 1, key, phase: 'run', white, timers: [] }
    run.current = r
    restIn(r)
    r.latest = window.setTimeout(() => atRest(r), LATEST_MS)
    return r
  }
  const atRest = (r: Run) => {
    if (run.current !== r || r.phase !== 'run') return
    stopClock(r)
    r.phase = 'rest'
    if (r.white && r.key) whiteOn(r, r.key)
  }
  /* THE HEADING REACHED STANDS WHITE ABOUT A SECOND, THEN GREY AGAIN OVER 0.3s (D2652 N13 b; the film): a mark on the
     heading itself (15-admin-help.css [data-jumpwhite]) — never a class React draws, so the page's rows are not drawn for
     it; only while this run is the newest and its heading is on the Users page in sight */
  const whiteOn = (r: Run, k: JumpKey) => {
    const el = document.getElementById(JUMP_HEAD[k])
    if (run.current !== r || !now.current.onUsers || !el) return
    el.dataset.jumpwhite = 'on'
    r.whiteEl = el
    r.timers.push(window.setTimeout(() => {
      if (run.current !== r) return
      if (calm()) { delete el.dataset.jumpwhite; r.whiteEl = null; return }
      el.dataset.jumpwhite = 'fade'
      r.timers.push(window.setTimeout(() => { if (run.current === r) { delete el.dataset.jumpwhite; r.whiteEl = null } }, FADE_MS))
    }, WHITE_MS))
  }
  /* his own scroll ends the hold: during the run at once (and the white not yet begun with it), after rest by any scroll */
  const endHold = () => {
    const r = run.current
    if (r.phase === 'run') { stopClock(r); r.phase = 'done' }
    setHold(null)
  }

  /* A PRESS (R5, R6): a jump not live does nothing (R9); from another Admin page, Users is opened and the run waits for it
     (D3104); else lit at the press, its fold opened as his own press of the heading would (R6), and its run asked once the
     page is drawn */
  const go = (key: JumpKey, keys: boolean) => {
    const r = begin(key, !calm())
    setHold(key)
    ask.current = { seq: r.seq, key, keys }
    p.openFold(key)
    setAsked(n => n + 1)
  }
  const press = (key: JumpKey, keys: boolean) => {
    const j = p.jumps.find(x => x.key === key)
    if (!j || !j.onPage || !j.shows) return
    if (!p.onUsers) { want.current = { key, keys }; p.openUsers?.(); return }
    go(key, keys)
  }

  /* A HOLD WHOSE JUMP STOPS BEING LIVE ENDS FOR GOOD (R7 point 2) — a search hides its group; clearing it brings nothing
     back. USERS LEFT drops it (R7 point 0). A BELL'S LANDING holds its own jump, or none (R7's mapping). Each settled in
     the draw itself, React's way for state that follows a value; the run's timers follow in effects below. */
  const [onWas, setOnWas] = useState(p.onUsers)
  const landSeq = p.landing?.seq ?? 0
  const [landSeen, setLandSeen] = useState(0)
  if (onWas !== p.onUsers) { setOnWas(p.onUsers); if (!p.onUsers) setHoldState(null) }
  if (landSeq && landSeq !== landSeen) { setLandSeen(landSeq); setHoldState(p.landing?.key ?? null) }
  else if (hold && !holdStands(hold, p.jumps)) setHoldState(null)
  /* kept for the window's listeners and the timers */
  useLayoutEffect(() => { now.current.jumps = p.jumps; now.current.onUsers = p.onUsers; now.current.hold = hold })
  /* JUDGED AGAIN AFTER EVERY DRAW OF THE PAGE (R7) — a fold, a search, a row opened, an Undo move a heading with no scroll —
     and only while Users is on his screen (R7 point 0) */
  useLayoutEffect(() => {
    if (!p.onUsers) return
    const at = placeNow(p.jumps)
    if (at !== place) setPlace(at)
  })
  /* the run asked once the page is drawn: the browser's own smooth scroll to the heading, to its start (the root's pad and
     the heading's G stop it under what is pinned); with less motion there at once, and the white at the press. After a
     press by the keys the keys move to the heading reached, asking no scroll of their own (R10) */
  useEffect(() => {
    const a = ask.current
    if (!a || !p.onUsers) return
    ask.current = null
    const r = run.current
    if (r.seq !== a.seq) return
    const el = document.getElementById(JUMP_HEAD[a.key])
    if (!el) return
    el.scrollIntoView?.({ block: 'start', behavior: calm() ? 'auto' : 'smooth' })
    if (a.keys) keysAt(a.key)?.focus({ preventScroll: true })
    if (calm()) whiteOn(r, a.key)
  })
  /* Users on his screen again after a press made on another Admin page: its run now (D3104). Users left: the hold, the
     waiting white and any lit jump dropped, nothing judged until it is back (R7 point 0) */
  useEffect(() => {
    if (!p.onUsers) {
      drop(run.current)
      run.current = { ...NO_RUN, seq: run.current.seq + 1, timers: [] }
      return
    }
    const w = want.current
    want.current = null
    if (w) go(w.key, w.keys)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- on Users coming and going only: go and drop write refs and setters alone
  }, [p.onUsers])
  /* A BELL'S LANDING (R7's mapping — usersfilter-model.ts landingJump): its jump held (in the draw, above), or none, an
     earlier hold dropped all the same; it supersedes the run before it, its own scroll is its run's, and it turns nothing
     white and moves no keys */
  useEffect(() => {
    if (landSeq) begin(p.landing?.key ?? null, false)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a new landing only: its key is read with it
  }, [landSeq])
  /* THE WINDOW'S OWN SCROLL, WHEEL, FINGER AND KEYS (R7 point 2), and the place read again — one read a frame at most */
  useEffect(() => {
    const read = () => {
      if (frame.current) return
      frame.current = nextFrame(() => { frame.current = 0; if (now.current.onUsers) setPlace(placeNow(now.current.jumps)) })
    }
    const onScroll = () => {
      if (!now.current.onUsers) return
      const r = run.current
      if (r.phase === 'run') restIn(r)
      else if (now.current.hold) endHold()
      read()
    }
    const onEnd = () => { if (now.current.onUsers) atRest(run.current) }
    const own = (e: Event) => { if (now.current.onUsers && run.current.phase === 'run' && now.current.hold && atPage(e.target)) endHold() }
    const onKey = (e: KeyboardEvent) => { if (keyScrolls(e)) own(e) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('scrollend', onEnd)
    window.addEventListener('wheel', own, { passive: true })
    window.addEventListener('touchmove', own, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', onEnd)
      window.removeEventListener('wheel', own)
      window.removeEventListener('touchmove', own)
      window.removeEventListener('keydown', onKey)
      noFrame(frame.current); frame.current = 0
      drop(run.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once: every read goes through `now` and `run`
  }, [])

  const lit = litJump({ onUsers: p.onUsers, jumps: drawn, hold, place })
  return (
    // (no spoken name of its own for the list: his D3124 — "I'm not building a screen reader function")
    <ul className="adm-jumps">
      {drawn.map(j => {
        const on = j.key === lit, off = !j.shows
        return (
          <li key={j.key}>
            {/* a grey jump stays in the keys' reach and does nothing (R9: it never leaves or moves for a search) */}
            <button type="button" className={'adm-jump' + (on ? ' on' : '') + (off ? ' off' : '')} data-jump={j.key}
              aria-current={on ? 'location' : undefined} aria-disabled={off || undefined}
              onPointerDown={() => { via.current = 'pointer' }}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') via.current = 'keys' }}
              onClick={e => { const keys = via.current ? via.current === 'keys' : e.detail === 0; via.current = null; press(j.key, keys) }}>
              <span className="adm-jump-w">{j.words}</span>{' '}<span className="adm-jump-n">{j.count}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
