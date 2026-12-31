import { expect, type Page } from '@playwright/test'
import { ELEVEN_COUNTERS } from '../src/leavewar/testing/eleven'

/* RETIRED by D509/D510, 3 Oct26. No active consumer; retained as adaptation history.
   Only legacy publication/geometry fixtures: establish valid reporting BEFORE
   the tested action. Never used by Rally's intentional rejection checks. */
export async function validReportingFixture(page:Page){
  await page.evaluate(()=>{
    const w=window as any;
    w.DAYS.forEach((d:any)=>(d.waves||[]).forEach((wave:any)=>{
      if(wave.standalone)return;
      wave.intimes=(wave.intimes||[]).map((line:string)=>{
        if(/\bRALLY\b/i.test(line))return line;
        const clock=/(^|[^A-Za-z0-9])(?:(\d{1,2}):(\d{2})|(\d{3,4}))(\s*[HLhl]?)(?![A-Za-z0-9])/g;
        let match:RegExpExecArray|null, chosen:RegExpExecArray|null=null, minute=0;
        while((match=clock.exec(line))){const h=match[2]!=null?+match[2]:Math.floor(+match[4]!/100), m=match[3]!=null?+match[3]:+match[4]!%100;
          if(h<24&&m<60){chosen=match;minute=h*60+m;break;}}
        if(!chosen)return line;
        const named=(wave.formations||[]).filter((f:any)=>{const name=String(f.cs||'').trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return name&&new RegExp('(^|[^A-Za-z0-9])'+name+'(?![A-Za-z0-9])','i').test(line);});
        const limits=(wave.formations||[]).filter((f:any)=>!f.cx&&(!named.length||named.includes(f))).map((f:any)=>{
          const to=w.parseHM(f.to), typed=w.parseHM(f.br);if(to==null)return null;
          const brief=typed!=null?(to-w.VCONF.briefLead<0&&typed>to?typed-1440:typed):to-w.VCONF.briefLead;
          return (minute>to?minute-1440:minute)>brief?brief:null;
        }).filter((t:any)=>t!=null);
        if(!limits.length)return line;
        const value=w.hm24(Math.min(...limits)), token=chosen[1]+(chosen[2]!=null?value:value.replace(':',''))+chosen[5];
        return line.slice(0,chosen.index)+token+line.slice(chosen.index+chosen[0].length);
      });
    }));
    w.afterSchedMutate();
  });
}

/* A SLOW MACHINE, ON DEMAND (23 Sep 26, [LW-MONTHJUMP-PHONE]). GitHub's runner
   can be two to three times slower than a desktop, and a test that passes only
   because the machine is fast is a red run waiting to happen there.
   `E2E_CPU_THROTTLE=3 npx playwright test …` slows everything the PAGE does —
   script, layout, paint — that many times over, through Chromium's own CPU
   throttling (DevTools' "3x slowdown"), so a timing assumption fails on the
   desktop first. Unset, it does nothing. Every test logs in, so login() is the
   one place it needs to be.

   The rule it serves (owner, D87): a browser test that fails on a slow machine
   is fixed by making it WAIT ON WHAT IT NEEDS — the element, the state, the
   grid at rest — not on a fixed time, which is too short on a slow runner and
   dead time on a fast one. */
export async function slowMachine(page: Page) {
  const rate = Number(process.env.E2E_CPU_THROTTLE)
  if (rate > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate })
}

/* THE LEAVE WAR'S "TODAY", HELD STILL (M1 — D1177, D1211, 22 Oct 26). A member never bids before today, the open-dates
   chip, outline and window show him the open stretches from today, and the page lands on the first open date from
   today (else today). The demo's open stretch is a fixed 1 Jan – 31 Mar 26 that the real calendar has passed — left to
   the real date, every member bid in this suite would meet the closed note and the grid would open in October. So
   every sign-in first pins the war's today far back, as the unit suite's own setup does (src/leavewar/test-setup.ts):
   "today" decides nothing unless a test sets it on purpose. Pinned BEFORE the sign-in, so the grid's
   first landing (and the idle pre-warm after login) already reads it. The bridge (src/probe-bridge.ts, this PC only)
   is the one seam; a bridge without it fails here by name rather than as a hundred closed notes. */
export const LW_TODAY = '2000-01-01'
async function pinLeaveWarToday(page: Page) {
  await page.waitForSelector('#luser')
  const ok = await page.evaluate(d => {
    const w = window as any
    if (typeof w.lwSetMemberToday !== 'function') return false
    w.lwSetMemberToday(d)
    return true
  }, LW_TODAY)
  if (!ok) throw new Error('login: the probe bridge has no lwSetMemberToday — the Leave War\'s today cannot be pinned (src/probe-bridge.ts)')
}

/* Login is ad/a for full edit, us/us for the member (owner, 24 Aug 26). The
   username is lowercased before matching but the PASSWORD is compared
   exactly. The parameter keeps its historical 'a' | 'user' shape so the 100+
   call sites stay untouched; the map below is the one place that knows the
   real credentials. */
export async function login(page: Page, who: 'a' | 'user' = 'a') {
  await page.goto('/')
  await slowMachine(page)
  await pinLeaveWarToday(page)
  await page.fill('#luser', who === 'a' ? 'ad' : 'us')
  await page.fill('#lpass', who === 'a' ? 'a' : 'us')
  await page.click('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
  await page.waitForTimeout(400)
}

/* React commits a tick after the nav, so every reader has to wait for the page
   it asked for rather than for a fixed delay. */
export async function go(page: Page, to: 'viewsched' | 'editsched' | 'inputs' | 'quals' | 'logic' | 'leavewar' | 'tracker') {
  await page.evaluate(p => (window as any).go(p), to)
  await page.waitForFunction(p => (window as any).CURPAGE === p, to)
  await page.waitForTimeout(350)
}

/* THE INPUTS AND SANS MONTHS SLIDE IN WHEN TURNED ([INPCAL-HOLD-FLAKE], 2 Nov 26). ‹ and › run the new month in from
   the side, 28px over 240ms (InputsCal.tsx and SansCal.tsx, "THE SLIDE"), so a date measured straight after a turn is
   measured mid-slide and a press sent to that place later lands on the date beside it. It began failing on 1 Nov 26:
   the calendar opens on today's month, so from November the tests turn back to October and the slide plays, where in
   October no turn was needed. A test that turned the month waits here before it measures or presses anything: two
   frames, so a slide the last press started has begun, then until no finite animation runs on either month. */
export async function monthStill(page: Page) {
  const still = await page.waitForFunction(() => new Promise<boolean>(done => requestAnimationFrame(() => requestAnimationFrame(() => {
    const roots = Array.from(document.querySelectorAll('#inpCal, [data-testid="sanscal"]'))
    done(!roots.some(el => el.getAnimations({ subtree: true }).some(a => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity)))
  }))), undefined, { timeout: 5000 }).then(() => true, () => false)
  if (!still) throw new Error('monthStill: the month was still sliding after 5 s')
}

/* THE PINNED COPY IS SHOWN, not merely there (his D1870, 8 Nov 26 — [LW-PIN-LAST-FRAME]). Where the browser shows the
   pinned row itself (the Leave War's dates row, Quals' heading), the copy is always in the page and is hidden by its
   opacity until the page's scroll reaches the point where the real row meets the top bar: Playwright's `toBeVisible`
   counts a copy at opacity 0 as visible, and a count of copies is 1 whether it shows or not. Shown = in the page, its
   opacity over a half and not hidden. Where the browser cannot (the old way), the copy is there only while it shows, and
   this reads the same. `testid` is the copy's own: 'sticky-head' (the Leave War) or 'qsticky-head' (Quals). */
export const pinShown = (page: Page, testid: 'sticky-head' | 'qsticky-head') => page.evaluate(id => {
  const el = document.querySelector(`[data-testid="${id}"]`)
  if (!el) return false
  const cs = getComputedStyle(el)
  return Number(cs.opacity) > 0.5 && cs.visibility !== 'hidden'
}, testid)
export const expectPinned = (page: Page, testid: 'sticky-head' | 'qsticky-head', shown: boolean, message?: string) =>
  expect.poll(() => pinShown(page, testid), { message }).toBe(shown)

/* .week carries scroll-behavior:smooth and panDays() asks for 'smooth' on
   purpose, so a read taken a fixed delay later can land mid-animation and
   report a position nothing ever settled at. Poll until it stops moving. */
export async function settle(page: Page, sel: string, from?: number, axis: 'x' | 'y' = 'x') {
  return page.evaluate(async ([s, was, ax]) => {
    const el = document.querySelector(s as string) as HTMLElement
    const start = was as number | undefined
    let last = NaN, same = 0, moved = start === undefined
    /* a smooth scroll has not necessarily STARTED by the next frame, so
       "unchanged twice" is not settled. When the caller says where it was,
       wait for it to leave that position before believing any stillness. */
    for (let i = 0; i < 180; i++) {
      await new Promise(r => requestAnimationFrame(() => r(null)))
      const now = Math.round(ax === 'y' ? el.scrollTop : el.scrollLeft)
      if (!moved && now !== start) moved = true
      same = now === last ? same + 1 : 0
      last = now
      if (moved && same >= 6) return now
    }
    return last
  }, [sel, from, axis] as const)
}

/** Wait until a Leave War month jump has stopped moving ON SCREEN: the landed
 *  month's header holds its place for eight frames AND for longer than the
 *  grid's own 120ms "at rest" pause (Matrix SCROLL_REST_MS), since the
 *  corrections that follow a jump run after that pause. Its screen position is
 *  what a later click or drag lands on. The scroller itself is deliberately NOT
 *  watched: on a desktop the grid goes on drawing the earlier months to the LEFT
 *  for seconds after a jump, each draw re-anchored so nothing on screen moves —
 *  waiting for the scroller to go still waited for the whole year. (Moved here
 *  from step4-leavewar.spec.ts on 23 Sep 26 so the month-strip tests share it.)
 *
 *  A move of ≤1px counts as still (Fable TEST-001, 23 Sep 26): the anchor
 *  correction only acts on shifts over 1px, so the desktop's background fill
 *  can nudge a landed header by a pixel for as long as it is drawing the year —
 *  the likeliest reason this wait ran to the time limit on GitHub's slow
 *  machine. A real slide (the phone fault was 20px) is still motion. And it
 *  FAILS BY NAME — a header that is not drawn, or never holds still within 15s
 *  — instead of spinning silently into the test's own timeout. */
export async function gridAtRest(page: Page, date: string) {
  const res = await page.evaluate(async d => {
    const cell = () => document.querySelector(`[data-testid="head-${d}"]`)
    const t0 = performance.now()
    while (!cell()) {
      if (performance.now() - t0 > 5000) return `gridAtRest: head-${d} is not drawn`
      await new Promise(r => requestAnimationFrame(() => r(null)))
    }
    const x = () => cell()?.getBoundingClientRect().x ?? NaN
    let last = x(), same = 0, since = performance.now()
    while (same < 8 || performance.now() - since < 250) {
      if (performance.now() - t0 > 15000) return `gridAtRest: head-${d} never held still (last x ${last})`
      await new Promise(r => requestAnimationFrame(() => r(null)))
      const now = x()
      if (Math.abs(now - last) <= 1) same++
      else { last = now; same = 0; since = performance.now() }
    }
    return null
  }, date)
  if (res) throw new Error(res)
}

/* Warning navigation moves BOTH axes — the week is placed horizontally by hand
   onto the day's snap point, then scrollIntoView does the vertical. Neither
   settle() alone proves the motion is over, so wait for the pair to go quiet
   together before measuring anything. */
export async function settleBoth(page: Page, sel: string) {
  return page.evaluate(async (s) => {
    const el = document.querySelector(s as string) as HTMLElement
    let lx = NaN, ly = NaN, same = 0
    for (let i = 0; i < 240; i++) {
      await new Promise(r => requestAnimationFrame(() => r(null)))
      const x = Math.round(el.scrollLeft), y = Math.round(el.scrollTop)
      same = (x === lx && y === ly) ? same + 1 : 0
      lx = x; ly = y
      if (same >= 8) break
    }
    return { left: lx, top: ly }
  }, sel)
}

/* The week surfaces (#vWeek/#eWeek) scroll horizontally on THEMSELVES but
   vertically on the PAGE — there is no vertical scroller on the week element
   at all, so settleBoth(page,'#eWeek') reports Y as "settled" from frame one
   (it never moves) while window.scrollY is still animating underneath. A
   measurement taken right after that false-settle lands mid-scroll about half
   the time. This pairs the element's real horizontal axis with the page's
   real vertical one. */
export async function settleWeek(page: Page, sel: string) {
  return page.evaluate(async (s) => {
    const el = document.querySelector(s as string) as HTMLElement
    let lx = NaN, ly = NaN, same = 0
    for (let i = 0; i < 240; i++) {
      await new Promise(r => requestAnimationFrame(() => r(null)))
      const x = Math.round(el.scrollLeft), y = Math.round(window.scrollY)
      same = (x === lx && y === ly) ? same + 1 : 0
      lx = x; ly = y
      if (same >= 8) break
    }
    return { left: lx, top: ly }
  }, sel)
}

/* set a scroll position and wait for it to be real — 'instant' because 'auto'
   means "obey the element's CSS", and the week's CSS says smooth */
export async function scrollTo(page: Page, sel: string, px: number) {
  await page.evaluate(([s, x]) => {
    const el = document.querySelector(s as string) as HTMLElement
    try { el.scrollTo({ left: x as number, behavior: 'instant' as ScrollBehavior }) } catch { el.scrollLeft = x as number }
  }, [sel, px] as const)
  return settle(page, sel)
}

/* Click a week arrow and wait until the pan has really finished.
   The extra quiet period is not padding: `panDays()` reads the week's LIVE
   scrollLeft, so a second click that lands mid-animation reads a position
   short of the first target and re-aims at the same box — the click is
   swallowed. The reference does exactly the same (measured: it swallows a
   second click up to ~300ms, this build up to ~600ms), so it is inherited
   behaviour, not something to assert against. A user clicking twice slowly
   gets two boxes, and that is what this drives. */
export async function pan(page: Page, sel: string, dir: 1 | -1, from: number) {
  await page.click(dir > 0 ? '#weekNext' : '#weekPrev')
  const at = await settle(page, sel, from)
  await page.waitForTimeout(250)
  return at
}

/* A click that does NOT move the page first. page.click() is actionable —
   Playwright scrolls the target into view before pressing it — which is
   exactly wrong for the warning-navigation tests: they park the week somewhere
   deliberate and then measure what the APP does about it, and an auto-scroll
   quietly hands the app a position it never had to reach on its own. The app's
   own listeners are delegated on document, so a bubbling MouseEvent is the
   same event they would have seen. Returns false if the selector missed. */
export async function clickHere(page: Page, sel: string) {
  return page.evaluate((s) => {
    const el = document.querySelector(s as string) as HTMLElement | null
    if (!el) return false
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    return true
  }, sel)
}

/* the two numbers every grid on the dense surfaces is derived from */
export async function puckSize(page: Page) {
  return page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement)
    return { w: parseFloat(cs.getPropertyValue('--puck-w')), h: parseFloat(cs.getPropertyValue('--puck-h')) }
  })
}

/* Open the Leave War tab the way a user reaches it: log in, click the tab,
   wait for the matrix. The vendored suite was written against the standalone
   app, where the matrix WAS the page and there was no login — this helper is
   the whole difference. Default is the member account, which matches the
   standalone app's own default role; a test that needs admin from the start
   passes 'a', and mid-test switches go through w.lwSetRole (the toggle the
   standalone app drew was removed at the merge — the role rides the login). */
export async function openLeaveWar(page: Page, who: 'a' | 'user' = 'user', viewAs: string | null = null) {
  /* THE MANNING BLOCK AS THESE TESTS WERE WRITTEN FOR IT — EMPTY (his D1312, 24 Oct 26: the demo world now starts with
     six counters, for his drawings and preview; a real squadron's store still starts with none — D669). Set before the
     page loads, so the demo boot never lays them (state/demoworld.ts): nothing to delete, no Undo step, and a re-open
     keeps whatever the test made. A test that is about counters makes its own (elevenCounters). */
  await page.addInitScript(() => { (window as any).__lwNoDemoCounters = true })
  await login(page, who)
  await go(page, 'leavewar')
  await page.waitForSelector('[data-testid="row-slipway"]')
  /* The Leave War's MECHANICS tests run UNSCOPED by default: `viewer` null means
     canEditRow imposes no row rule, so a member test drives whatever row it needs,
     exactly as before. In production the war is ALWAYS scoped — since [ACCOUNTS]
     (D166 (4), 26 Sep 26) the sync mirrors the signed-in person ('us' is Ranger) and
     never null for a session; the tests of the member row rule pass a `viewAs` so the
     war scopes to that person, the way production does. (This probe hook is on this
     PC only — the bridge is never installed on a deployed host.) */
  await page.evaluate(id => (window as any).lwSetViewer(id), viewAs)
}

/* The mid-test role switch, via the probe bridge (see probe-bridge.ts for
   why it exists). The wait lets React commit the re-render the switch causes
   before the test reads the controls it changed. */
export async function lwRole(page: Page, role: 'admin' | 'member') {
  /* [ACCOUNTS] (26 Sep 26): in the app the war's role and the command layer's actor come
     from the ONE sign-in, and since the one permissions module the war's writes are asked
     of the actor too — so a switch of the war's role alone (a member signed in, the war
     told "admin") is refused at the write. The switch moves both, as signing in would. */
  await page.evaluate(r => { (window as any).raptorRole(r); (window as any).lwSetRole(r) }, role)
  await page.waitForTimeout(150)
}

/* [GLOBAL-UNDO] set the RAPTOR effective role — what a global undo's mayReverse gate
   reads (deriveActor). lwRole above sets only the Leave War store's role; a global
   undo of a cell owned by another person also needs the LOGIN actor to be an admin.
   Done WITHOUT a mid-test re-login (the reliable path — the grid is already up from
   the beforeEach). The bridge exposes raptorRole only on localhost (dev + this
   e2e's vite preview), never on the deployed site. */
export async function raptorRole(page: Page, role: 'admin' | 'member') {
  await page.evaluate(r => (window as any).raptorRole(r), role)
  await page.waitForTimeout(50)
}

/* Scope the war to a person — the identity a member is restricted to (canEditRow).
   Production mirrors the SIGNED-IN person onto it ([ACCOUNTS], D166 (4)); the e2e sets
   it directly so a member test can prove it edits its own row and no other. */
export async function lwView(page: Page, id: string | null) {
  /* a member scoped to a person IS that person ([ACCOUNTS]): the signed-in person moves
     with the war's viewer, so the member's own writes pass the one-person-writes-his-own
     check exactly as they do for a real sign-in; null leaves the war unscoped for reading */
  await page.evaluate(i => { if (i) (window as any).raptorMe(i); (window as any).lwSetViewer(i) }, id)
  await page.waitForTimeout(150)
}

/** One thing the page heard of a finger's double tap. `id`: the finger's own number, a new one for each tap and the same on its click; `made` and
 *  `heard`: when the browser says it was made, and when the page got to it; `on`: what it landed on; `inGone`: that lies in what the first tap takes
 *  away; `there`: that was still on the page; `onGrid`: it landed on the grid itself; `control`: which control, or bare
 *  thing, it landed on, by a number of its own; `refused`: the app took it for itself (its default prevented). */
export interface TapHeard { what: 'pointerdown' | 'pointerup' | 'click'; id: number; made: number; heard: number; on: string; inGone: boolean; there: boolean; onGrid: boolean; control: number; refused?: boolean }
/** `goneAfter`: how many of them the page had heard when what closes went, null while it stands. `gap`: what the test asked for between the two landings, in ms. */
export interface TapTrace { heard: TapHeard[]; goneAfter: number | null; gap: number }

/* A FINGER'S DOUBLE TAP, SAID IN THE BROWSER'S OWN TIME ([LW-APPROVALS-PHONE-FLAKE], its second part — 28 Dec 26). Two presses at
   one point (`second`: the second at a point of its own), the second landing `gap` ms after the first, each lifted 50 ms after it lands. Every event carries the time it was
   MADE (the `timestamp` of the browser's own input command), so the gap is the gesture's and no machine's: a slow runner hears
   the presses late, as a slow tablet does, and they are still a double tap. NOTHING OF THE PAGE IS READ BETWEEN THE TWO — a
   read waits for the page, and on GitHub's slower machines the old helper's two reads made its "double tap" two taps 0.7 to
   1.3 s apart (measured, the processor slowed 5 and 8 times), which is two taps, and which a guard that judges a press by when
   it was made rightly lets through. Playwright's own `touchscreen.tap` waits for the page between a press's landing and its lift
   too. No event is sent before its time: a stamp in the future is no stamp.
   `gone`: what the first tap takes away (the button itself, or its window). The page's own clock is noted as it goes
   (`afterTheMoment` waits on it), and the taps heard are counted, so the caller waits on the page and never on a guess. They are
   counted by the POINTER's lift, never the touch's: a touch belongs to what it landed on for its whole life, so where a busy page
   heard the second finger land on the ✕ before it ran the first tap's click, the window went from under that finger and its
   `touchend` never reached the page's own listeners (19 of 160 runs on GitHub's machines; the pointer's lift came in each).
   WHAT THE PAGE HEARD IS WRITTEN DOWN (29 Dec 26: two blind reads — a first tap lost and a second that closed the window, or a
   second that never came, left every line of the callers green, and no second tap had met the guard). Each press, lift and
   click is noted by the page as it hears it, ahead of the app's own listeners, and nothing is changed by the noting:
   `tapTrace` reads it once both taps are over, `secondTapMet` asks it. */
export async function fingerDoubleTap(page: Page, p: { x: number; y: number }, gone: string, gap = 200, second = p) {
  await afterItCame(page.locator(gone).first())
  await page.evaluate(({ sel, gap }) => {
    const w = window as any
    w.__tapsOff?.()
    w.__lifts = 0
    w.__goneAt = null
    const trace: TapTrace = w.__tapTrace = { heard: [], goneAfter: null, gap }
    /* each control met, by its number: two buttons may share a name */
    const met: Element[] = []
    const control = (on: Element | null) => {
      const c = on?.closest('button, a, input, select, textarea, label, [role="button"], td, th') ?? on
      if (c && !met.includes(c)) met.push(c)
      return c ? met.indexOf(c) : -1
    }
    const events: Event[] = w.__tapEvents = []
    /* (the window's own capture, taken before the first tap: the app's eater of a second press is armed later, so it is heard after this) */
    const note = (e: Event) => {
      const p = e as PointerEvent, on = e.target instanceof Element ? e.target : null
      if (e.type === 'pointerup') w.__lifts++
      events.push(e)
      trace.heard.push({
        what: e.type as TapHeard['what'], id: p.pointerId, made: Math.round(e.timeStamp), heard: Math.round(performance.now()),
        on: on?.closest('[data-testid]')?.getAttribute('data-testid') ?? on?.closest('[id]')?.id ?? on?.tagName ?? '',
        inGone: !!on?.closest(sel), there: !!document.querySelector(sel),
        /* the grid as its own guard means it: never a window or a bar drawn over it, nor the month buttons in its table */
        onGrid: !!on?.closest('.mx') && !on.closest('.bidsheet, .evpeek, .floatwin, .flypad, .flyedit, .umlist, .mv-banner, .appr-slim, .mstripe'),
        control: control(on),
      })
    }
    const seen = new MutationObserver(() => { if (w.__goneAt === null && !document.querySelector(sel)) { w.__goneAt = performance.now(); trace.goneAfter = trace.heard.length } })
    const HEARD = ['pointerdown', 'pointerup', 'click']
    for (const t of HEARD) window.addEventListener(t, note, { capture: true, passive: true })
    seen.observe(document.documentElement, { childList: true, subtree: true })
    w.__tapsOff = () => { for (const t of HEARD) window.removeEventListener(t, note, true); seen.disconnect() }
  }, { sel: gone, gap })
  const cdp = await page.context().newCDPSession(page)
  const t0 = Date.now()
  const send = async (type: 'touchStart' | 'touchEnd', ms: number, at = p) => {
    await new Promise<void>(r => setTimeout(r, Math.max(0, t0 + ms - Date.now())))
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchStart' ? [{ x: at.x, y: at.y }] : [], timestamp: (t0 + ms) / 1000 })
  }
  /* each goes at its own time, none waiting for the page's answer to the one before */
  await Promise.all([send('touchStart', 0), send('touchEnd', 50), send('touchStart', gap, second), send('touchEnd', gap + 50)])
  await cdp.detach()
  /* the page has heard both lifts: what the second tap does, it does from here on */
  await page.waitForFunction(() => (window as any).__lifts >= 2)
}
/** WHAT THE SECOND TAP OF A DOUBLE TAP MEETS once the first has closed a window, by the window (measured on each, 29 Dec 26):
 *  `grid`: the window leaves the page working behind it (the person window, the Required rows' panel and number pad, the day panel, the
 *  move banners, the Calendar window, the slim Approvals bar). The browser makes the second tap's click and it lands on the grid:
 *  only the grid's own guard (leavewar/ui/gridguard.ts) stops it, and it must have: the click is `refused`.
 *  `eaten`: the window took the page away. The app takes the second PRESS for itself as it lands (ui/AskCard.tsx eatAnswerTwin; where
 *  another window comes in its place, gridguard.ts eatSecondTap) and the browser makes no click of it, so the grid's guard is never asked.
 *  `eaten, no grid behind`: the same, where the top bar or another window stands under the button. */
export type SecondTap = 'grid' | 'eaten' | 'eaten, no grid behind'
/** Wait, once the page has heard both lifts, for the second tap's click where the browser makes one: always for `grid`; for `eaten` only if the
 *  second finger landed before the window went (`secondTapMet`). One that never comes is not waited for past 5 s: the trace then says so. */
export async function secondClickHeard(page: Page, how: SecondTap) {
  await page.waitForFunction(grid => {
    const h = ((window as any).__tapTrace as TapTrace).heard, second = h.filter(x => x.what === 'pointerdown')[1]
    return !!second && ((!grid && !second.there) || h.some(x => x.what === 'click' && x.id === second.id))
  }, how === 'grid', { timeout: 5000 }).catch(() => {})
}
/** What the page heard of the last `fingerDoubleTap`, in its order. */
export const tapTrace = (page: Page): Promise<TapTrace> => page.evaluate(() => {
  const w = window as any, t = w.__tapTrace as TapTrace
  return { goneAfter: t.goneAfter, gap: t.gap, heard: t.heard.map((h, i) => ({ ...h, refused: (w.__tapEvents as Event[])[i]!.defaultPrevented })) }
})
/** the trace in words, for a failure: each thing with when it was made and when it was heard, in ms from the first press */
function tapWords({ heard, goneAfter }: TapTrace): string {
  const ids = [...new Set(heard.map(h => h.id))], t0 = heard[0]?.made ?? 0
  const lines = heard.map(h => `tap ${ids.indexOf(h.id) + 1} ${h.what}, made at ${h.made - t0}, heard at ${h.heard - t0}, on ${h.on}${h.refused ? ', refused' : ''}`)
  if (goneAfter === null) lines.push('(it never went)'); else lines.splice(goneAfter, 0, '-- it went --')
  return lines.join('\n  ')
}
/* the browser stamps a press by the time it was sent with, to the millisecond or two */
const GAP_OFF = 5
/** THE DOUBLE TAP WAS ONE, AND ITS SECOND TAP MET WHAT IT MUST (`how`, above). First: two presses, two fingers' numbers, the second made after the
 *  first was lifted; the first landed on what closes, and its click alone was heard before that went. Judged by the CLICKS and by when each
 *  press was made, never by the order the page heard the presses in: a slow page may hear the second finger land on the button BEFORE it hears
 *  the first tap's click (19 of 160 runs on GitHub's machines). The app is right then too, and the second tap's click still comes, once the window
 *  has gone, on what stands behind (measured on all of these windows, the page held busy as the first press landed: 32 of 32). In
 *  that order a window that eats the second press has nothing to eat yet: its second click must have come, and the app refuses it by its press. ON THE GRID THE
 *  SECOND CLICK MUST HAVE BEEN REFUSED (29 Dec 26, a blind read): one let through onto a place whose tap opens nothing read the same as one stopped.
 *  Off it too, unless it fell on the very control it was pressed on; each press has its own lift; and the two landed as far apart as the test asked (the
 *  second reads, the same day). That each of these is asked: doubletap-leavewar.spec.ts, the last test. */
export function secondTapMet(t: TapTrace, how: SecondTap, what: string) {
  const say = (s: string) => `${what}: ${s}. The page heard:\n  ${tapWords(t)}\n`
  const of = (type: TapHeard['what']) => t.heard.filter(h => h.what === type)
  const presses = of('pointerdown'), [one, two] = presses
  expect(presses.length, say('two presses, no more and no fewer')).toBe(2)
  const lifts = of('pointerup')
  expect(lifts.map(h => h.id), say('each press has a lift of its own')).toEqual([one!.id, two!.id])
  expect(two!.id !== one!.id && two!.made > lifts[0]!.made, say('the second is a press of its own, made after the first was lifted')).toBe(true)
  expect(Math.abs(two!.made - one!.made - t.gap), say(`the two landed ${t.gap} ms apart, as the test asked`)).toBeLessThanOrEqual(GAP_OFF)
  expect(one!.inGone, say('the first press landed on the button')).toBe(true)
  expect(t.goneAfter, say('the window went')).not.toBeNull()
  const closers = t.heard.slice(0, t.goneAfter!).filter(h => h.what === 'click')
  expect(closers.map(h => ({ tap: h.id === one!.id ? 'first' : 'second', on: h.inGone })), say('the first tap\'s click, on the button, closed it, and no other click had come')).toEqual([{ tap: 'first', on: true }])
  const after = t.heard.slice(t.goneAfter!).filter(h => h.what === 'click')
  /* (the second finger landed while the button still stood: nothing was there yet to eat its press) */
  if (how === 'grid' || two!.there) {
    expect(after.map(h => ({ tap: h.id === two!.id ? 'second' : 'first', onGrid: h.onGrid })),
      say(how === 'eaten, no grid behind' ? 'the second tap\'s click came after it went, and not on the grid' : 'the second tap\'s click came after it went, on the grid'))
      .toEqual([{ tap: 'second', onGrid: how !== 'eaten, no grid behind' }])
    if (how !== 'eaten, no grid behind') expect(after[0]!.refused, say('the app refused the second tap\'s click')).toBe(true)
    else expect(after[0]!.refused || after[0]!.control === two!.control, say('the app refused the second tap\'s click, or it fell on the very control it was pressed on')).toBe(true)
  } else {
    expect(two!.refused, say('the second press was eaten as it landed')).toBe(true)
    expect(after, say('no click was made of the second press')).toEqual([])
  }
}
/** The page heard the second finger land BEFORE the first tap's click: the order a busy page sends, which `busyAtThePress` is there to make. */
export function secondHeardFirst(t: TapTrace, what: string) {
  const [one, two] = t.heard.filter(h => h.what === 'pointerdown')
  const landed = t.heard.indexOf(two!), clicked = t.heard.findIndex(h => h.what === 'click' && h.id === one!.id)
  expect(landed >= 0 && clicked > landed, `${what}: the second finger was heard to land before the first tap's click. The page heard:\n  ${tapWords(t)}\n`).toBe(true)
}
/** Wait until the double-tap guard's moment is over on the page's own clock: 0.65 s since `fingerDoubleTap`'s `gone` went. */
export async function afterTheMoment(page: Page) {
  await page.waitForFunction(() => { const at = (window as any).__goneAt; return at !== null && performance.now() - at > 650 })
}
/** HE HAS SEEN THE WINDOW FOR HALF A SECOND (his D4790, 29 Dec 26: on the Leave War a window just opened ignores a finger's tap; src/ui/opened.ts). Asked before a
 *  finger's tap `on` something in a window: two frames of the page's own, then half a second on its own clock, from the moment this first finds the window up
 *  (never sooner than the app's). An ignored tap is gone for good, so waiting for what it should bring never ends, and tapping again turns a switch
 *  back. Once for each opening, so the next tap in it goes at once; nothing for what stands in no window (the grid, the page), nor for the number pad. An
 *  event window turned into its presets is another window: known by its two names, as the app knows it. */
export async function afterItCame(on: Locator) {
  await on.evaluate(async el => {
    const box = el.closest('.bidsheet, .floatwin, .evpeek, .umlist, .leglist, .mv-banner, .appr-slim, .airpop, .modal, .availwin, .chgwin')
    if (!box) return
    const seen: WeakMap<Element, string> = ((window as any).__cameSeen ??= new WeakMap()), names = `${box.getAttribute('data-testid')} ${box.getAttribute('aria-label')}`
    if (seen.get(box) === names) return
    const frame = () => new Promise(r => requestAnimationFrame(r))
    await frame(); await frame()
    const from = performance.now()
    while (performance.now() - from < 520) await frame()
    seen.set(box, names)
  })
}
/** a finger's tap, the window it falls in seen for half a second first (`afterItCame`) */
export const fingerTap = async (on: Locator) => { await afterItCame(on); await on.tap() }
/** THE PAGE HELD BUSY, ONCE, as a slow tablet's redraw holds it — for `ms`, in the same turn of its work in which `gone` leaves
 *  the page (a window closing), so the page hears nothing that is pressed meanwhile until it is free again. */
export async function busyAfterItGoes(page: Page, gone: string, ms: number) {
  await page.evaluate(({ sel, ms }) => {
    const seen = new MutationObserver(() => {
      if (document.querySelector(sel)) return
      seen.disconnect()
      const until = performance.now() + ms
      while (performance.now() < until) { /* busy */ }
    })
    seen.observe(document.documentElement, { childList: true, subtree: true })
  }, { sel: gone, ms })
}
/** …and held busy, once, AS IT HEARS A FINGER LAND: for `ms`. A finger's click is made only once the page has answered its touch, so
 *  the second tap of a double tap is then heard — down, and past about a quarter of a second lifted too — BEFORE the first tap's
 *  click (measured in Chromium, 29 Dec 26: busy 0.26 s and more, 11 of 11). */
export async function busyAtThePress(page: Page, ms: number) {
  await page.evaluate(ms => {
    const hold = () => {
      window.removeEventListener('pointerdown', hold, true)
      const until = performance.now() + ms
      while (performance.now() < until) { /* busy */ }
    }
    window.addEventListener('pointerdown', hold, true)
  }, ms)
}
/** …and held busy, once, between a finger's lift and the click the browser makes of it: for `ms`, as the page hears the lift. */
export async function busyBeforeTheClick(page: Page, ms: number) {
  await page.evaluate(ms => {
    const hold = () => {
      window.removeEventListener('touchend', hold, true)
      const until = performance.now() + ms
      while (performance.now() < until) { /* busy */ }
    }
    window.addEventListener('touchend', hold, true)
  }, ms)
}

/* OPEN AND CLOSE THE DATES the way a person does (D1177, D1168 — 21 Oct 26: the stages went; the admin opens the days
   the squadron may bid on in the "Open for bidding" window). The one chip — "Open for bidding 1 Jan – 31 Mar" on a
   desktop, "Open 1 Jan – 31 Mar" on a phone, "Bidding closed" with nothing open — opens the window at every size; a tap
   on a month button opens a closed month whole and closes an open one. A test that is about what opening or closing
   DOES goes through these and runs unchanged in both projects. */
export const openChip = (page: Page) => page.locator('[data-testid="open-chip"]')
export const datesWindow = (page: Page) => page.locator('[data-testid="open-dates"]')
/** Open the "Open for bidding" window from the chip. */
export async function openDatesWindow(page: Page) {
  await openChip(page).click()
  await expect(datesWindow(page)).toBeVisible()
}
/** Close it by its ✕. */
export async function closeDatesWindow(page: Page) {
  await page.locator('[data-testid="open-dates-close"]').click()
  await expect(datesWindow(page)).toHaveCount(0)
}
/** Tap these months ("2026-04") in the open window, each one tap, waiting for each to change. */
export async function tapMonths(page: Page, keys: string[]) {
  for (const k of keys) {
    const m = page.locator(`[data-testid="od-month-${k}"]`)
    const was = await m.getAttribute('data-state')
    await m.click()
    await expect(m, `the ${k} button changed`).not.toHaveAttribute('data-state', was!)
  }
}
/** CLOSE BIDDING on the period on screen, as the admin does: every open month tapped shut (a month open in part is
 *  tapped twice — the first tap opens it whole, the second closes it); the chip then reads "Bidding closed". */
export async function closeBidding(page: Page) {
  await openDatesWindow(page)
  for (let i = 0; i < 30; i++) {
    const lit = page.locator('[data-testid^="od-month-"][data-state="open"], [data-testid^="od-month-"][data-state="part"]').first()
    if (!(await lit.count())) break
    await tapMonths(page, [(await lit.getAttribute('data-testid'))!.slice('od-month-'.length)])
  }
  await expect(page.locator('[data-testid="od-none"]')).toBeVisible()
  await closeDatesWindow(page)
  await expect(openChip(page)).toHaveText('Bidding closed')
}
/** OPEN these whole months for bidding (the seed's own stretch is Jan – Mar 26), from the window. */
export async function openMonths(page: Page, keys: string[] = ['2026-01', '2026-02', '2026-03']) {
  await openDatesWindow(page)
  for (const k of keys) {
    if ((await page.locator(`[data-testid="od-month-${k}"]`).getAttribute('data-state')) !== 'open') await tapMonths(page, [k])
  }
  await closeDatesWindow(page)
}

/* ONE CHIP, ONE MOVE (owner, D262, 27 Sep 26): with a day's sheet open, its Move picks the chip up into the grid's
   move mode, and a click on a day lands it — a phone stages it and asks to Confirm. The move ignores clicks for its
   first moments (a double-click on Move must land nothing), so the landing waits a beat, as a person's click would. */
export async function moveOneTo(page: Page, targetTestid: string) {
  await page.locator('[data-testid="decide-shift"]').click()
  await page.locator('[data-testid="move-banner"]').waitFor({ state: 'visible' })
  await page.waitForTimeout(450)
  await page.locator(`[data-testid="${targetTestid}"]`).click()
  const confirm = page.locator('[data-testid="move-confirm"]')
  if (await confirm.isVisible().catch(() => false)) await confirm.click()
  await page.locator('[data-testid="move-banner"]').waitFor({ state: 'detached' })
}

/* Open the Tracker tab the way a user reaches it: log in, click the tab, wait
   for the flow board's balls (7 Sep 26, the Tracker merge). The vendored
   smoke suite (scripts/tracker/smoke.mjs) has its own copy of this in plain
   Playwright — this one serves the e2e specs. Admin by default: the
   standalone app had no roles, so every one of its checks assumes it can
   edit; a member test passes 'user' and expects the read-only shape. */
export async function openTracker(page: Page, who: 'a' | 'user' = 'a') {
  await login(page, who)
  await go(page, 'tracker')
  await page.waitForSelector('#flowSvg .ball', { timeout: 20000 })
  await page.waitForTimeout(300)
}

/* THE ELEVEN COUNTERS THE LEAVE WAR USED TO START WITH (D669, 8 Oct 26 — the Manning block now comes with NO count
   rows of its own; a squadron makes what it wants). The app these tests open starts empty, exactly as it ships. A test
   that is ABOUT counters — a row's figure and colour, "under-manned", the Manning sheet, dragging rows in Rearrange —
   calls this first: the eleven are made in the running app through the same writer the "+ Counter" form saves with
   (`saveManningRule`, reached through the probe bridge on this PC only), as an admin, and the role the test had is put
   back. The definitions are `src/leavewar/testing/eleven.ts` — pure data, read here in Node and handed to the page. */
export async function elevenCounters(page: Page) {
  const refused = await page.evaluate(rules => {
    const w = window as any
    return rules.filter((r: unknown) => !w.lwSaveManningRule(r)).map((r: any) => r.id)
  }, JSON.parse(JSON.stringify(ELEVEN_COUNTERS)))
  if (refused.length) throw new Error(`elevenCounters: refused ${refused.join(', ')}`)
  /* the counters are made to be read: on a phone the Manning rows open folded since the overhaul's M2 (D1258), so they
     are opened the way a person opens them before the first row is waited for — on a desktop they are open already */
  await openManning(page)
  await page.waitForSelector('[data-testid="count-scn"]')
}

/* THE MANNING ROWS, OPENED BY THEIR BUTTON (D1258, 22 Oct 26): on a phone the Manning rows — the counters and the four
   Required / Available rows — open folded, for everyone, so a test that reads or presses one taps "Manning" first; on a
   desktop they open as before and this does nothing. */
export async function openManning(page: Page) {
  const t = page.locator('[data-testid="counts-toggle"]')
  if ((await t.getAttribute('aria-expanded')) !== 'true') await t.click()
  await expect(t).toHaveAttribute('aria-expanded', 'true')
  /* …and kept open when the war's viewer changes under the test. The fold is remembered per person (`lw:manning:<viewer>`)
     and re-read when the viewer changes; these tests open the war UNSCOPED (openLeaveWar's null viewer), and after a role
     switch the next sync pass names the signed-in person again — which in production is who the war was scoped to all
     along. Without this the rows fold away mid-test on that hand-over alone (measured: one setFlyRun after raptorRole).
     So the choice is written as remembered for whoever the sync may name, as the person's own tap would have written it. */
  await page.evaluate(() => {
    try { for (const id of Object.keys((window as any).PEOPLE ?? {})) localStorage.setItem(`lw:manning:${id}`, 'open') } catch { /* view convenience only */ }
  })
}

/* INTO REARRANGE THE WAY AN ADMIN GETS THERE (D1254, 22 Oct 26): the ⇅ toggle left the grid's bar for ⚙ — "⇅ Rearrange
   the grid" turns the drag handles on and closes the window, and the bar then carries "⇅ Done" (`roster-arrange`), the
   one way out. */
export async function rearrangeOn(page: Page) {
  await page.locator('[data-testid="settings-open"]').click()
  await page.locator('[data-testid="settings-rearrange"]').click()
  await expect(page.locator('[data-testid="roster-arrange"]')).toBeVisible()
}

/* ---- THE APP'S ONE DATE CALENDAR ([ONE-DATE-CALENDAR], 13 Oct 26 — src/ui/DateCal.tsx, DateBox.tsx). A date box is a
   button since then, not the phone's own date box: a test that filled one opens the calendar and taps a date. ---- */
/** what an app date box holds — "yyyy-mm-dd", '' when no date is picked */
export const dateBoxValue = (page: Page, sel: string) => page.locator(sel).first().getAttribute('data-value')

/** THE CALENDAR A PRESS HAS JUST OPENED IS PROVED ON SCREEN before anything in it is pressed (docs/bug-check-order.md
 *  §6, §7.2): wholly inside the screen, and at its centre and its four corners the element under a finger is the
 *  calendar itself — so no window, sheet or bar is drawn over it. */
export async function calendarOnTop(page: Page, what: string) {
  const card = page.locator('[data-testid="dcal-card"]')
  await expect(card, `${what}: the calendar opened`).toBeVisible()
  await expect.poll(() => card.evaluate(c => getComputedStyle(c).opacity), { message: `${what}: it has finished arriving` }).toBe('1')
  const m = await card.evaluate(c => {
    const b = c.getBoundingClientRect()
    const mine = (x: number, y: number) => { const h = document.elementFromPoint(x, y); return !!h && (h === c || c.contains(h)) }
    return { l: b.left, t: b.top, r: b.right, b: b.bottom, vw: innerWidth, vh: innerHeight,
      centre: mine(b.left + b.width / 2, b.top + b.height / 2),
      corners: [mine(b.left + 6, b.top + 6), mine(b.right - 6, b.top + 6), mine(b.left + 6, b.bottom - 6), mine(b.right - 6, b.bottom - 6)],
      cut: c.scrollWidth > c.clientWidth || c.scrollHeight > c.clientHeight }
  })
  expect(m.l, `${what}: off the left of the screen`).toBeGreaterThanOrEqual(0); expect(m.r, `${what}: off the right`).toBeLessThanOrEqual(m.vw + 0.5)
  expect(m.t, `${what}: off the top`).toBeGreaterThanOrEqual(0); expect(m.b, `${what}: off the foot`).toBeLessThanOrEqual(m.vh + 0.5)
  expect(m.centre, `${what}: something is drawn over the calendar's centre`).toBe(true)
  expect(m.corners, `${what}: something is drawn over one of the calendar's corners`).toEqual([true, true, true, true])
  expect(m.cut, `${what}: part of the calendar is cut off inside its card`).toBe(false)
  return m
}

/** on the calendar that is open: turn to the date's month by the arrows — reading the calendar's own month each time,
 *  never a counted number of presses — and tap the date; the calendar closes by itself */
export async function tapCalendarDate(page: Page, iso: string, touch = false) {
  const press = (sel: string) => { const l = page.locator(sel).first(); return touch ? l.tap() : l.click() }
  const want = +iso.slice(0, 4) * 12 + +iso.slice(5, 7)
  for (let i = 0; i < 480; i++) {
    const at = (await page.locator('[data-testid="dcal"]').getAttribute('data-month'))!
    const d = want - (+at.slice(0, 4) * 12 + +at.slice(5, 7))
    if (!d) break
    await press(d > 0 ? '[data-testid="dcal-next"]' : '[data-testid="dcal-prev"]')
  }
  await press(`[data-testid="dcal-day-${iso}"]`)
  await expect(page.locator('[data-testid="dcal-card"]'), 'a tap on a date closes the calendar').toHaveCount(0)
}

/** open a date box and pick a date on its calendar, as a person does (its window seen for half a second first: D4790) */
export async function pickDate(page: Page, sel: string, iso: string, touch = false) {
  const box = page.locator(sel).first()
  await (touch ? fingerTap(box) : box.click())
  await expect(page.locator('[data-testid="dcal-card"]')).toBeVisible()
  await tapCalendarDate(page, iso, touch)
  await expect(box).toHaveAttribute('data-value', iso)
}

/** A NEW leave saved with no document asks first since D1150 (the Leave War overhaul's M3 7.4) — never a stop: answer it
 *  "No document", as a filer who has none yet does. Does nothing where no ask opens (a duty, a leave with a file). */
export async function answerNoDocument(page: Page): Promise<void> {
  const b = page.locator('[data-testid="docconf-nodoc"]')
  await b.waitFor({ state: 'visible', timeout: 1500 }).then(() => b.click(), () => {})
}

/** An admin's bid windows open with "Approve what I enter" on (owner D1186, the Leave War overhaul's M3 5.5) — a switch
 *  remembered on the device since round 3 (D1302): a test that means to place a PENDING bid as an admin turns it off
 *  first — by a press on the switch, as he would — where it is on. 'bid' for the one-day window, 'sel' for the
 *  drag-selection window. */
export async function untickApprove(page: Page, prefix: 'bid' | 'sel'): Promise<void> {
  const t = page.locator(`[data-testid="${prefix}-approve-tick"]`)
  if (await t.count() && (await t.getAttribute('aria-checked')) === 'true') await t.click()
}

/** The admin's Grant OIL, Post out and Post in stand behind the ⋯ in the row under the leaves since round 3 (D1326): open
 *  it, as he would, and press the one named. `prefix` 'bid' (the one-day window) or 'sel' (the drag-selection window). */
export async function pressMore(page: Page, item: string, prefix: 'bid' | 'sel' = 'bid'): Promise<void> {
  await page.locator(`[data-testid="${prefix}-more"]`).click()
  await page.locator(`[data-testid="${item}"]`).click()
}

/** Presses each BEGUN at its own time (`at`, ms from the first) and held `held` ms: a phone's finger, or a PC's mouse, `n` the click of a quick run it counts as.
 *  (Sent through the browser's own tool, one not waiting for the other to be answered. It gives each the time at which it HEARS it, whatever stamp is sent, 31 Dec 26: on a slow machine they may
 *  come later than asked, never sooner.) */
export async function timedPresses(page: Page, phone: boolean, presses: { p: { x: number; y: number }; at: number; held: number; n?: number; after?: Promise<unknown> }[]) {
  const cdp = await page.context().newCDPSession(page), all: Promise<unknown>[] = []
  let t0 = Date.now()
  for (const { p, at, held, n = 1, after } of presses) for (const [down, when] of [[true, at], [false, at + held]] as const) {
    /* (`after`: it goes down once that has come, not at its time) */
    if (down && after) { await after; t0 = Date.now() - at }
    await new Promise<void>(r => setTimeout(r, Math.max(0, t0 + when - Date.now())))
    all.push(phone ? cdp.send('Input.dispatchTouchEvent', { type: down ? 'touchStart' : 'touchEnd', touchPoints: down ? [p] : [] })
      : cdp.send('Input.dispatchMouseEvent', { type: down ? 'mousePressed' : 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: n }))
  }
  await Promise.all(all); await cdp.detach()
}
/** From now on, note what each press refused as it goes down had met on Approvals: the button, its line, and "(moving)" where that line was still sliding. */
export const noteRefusals = (page: Page) => page.evaluate(() => {
  const stop = Event.prototype.stopImmediatePropagation, met: string[] = (window as any).met = []
  Event.prototype.stopImmediatePropagation = function () {
    if (this.type === 'pointerdown') { const e = this.target as Element, l = e.closest('.appr-line'); met.push(`${e.closest('button')?.getAttribute('data-testid')} ${l?.getAttribute('data-testid')}${l?.textContent}${l && getComputedStyle(l).transform !== 'none' ? ' (moving)' : ''}`) }
    stop.call(this)
  }
})
export const refusedOn = (page: Page): Promise<string[]> => page.evaluate(() => (window as any).met)
