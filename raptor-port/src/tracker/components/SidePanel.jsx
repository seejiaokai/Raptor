import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { CopyGlyph, ReorderGlyph, XGlyph } from './Glyphs.jsx';
import * as core from '../app/core.js';
import ChartNet from './ChartNet.jsx';
import Who from './Who.jsx';
import { useTrkWindow } from './useTrkWindow.js';
import { DateBox } from './DateBox.jsx';

/* The calendar that the lull pop-up shows. It used to live in the side panel
   with a "Click sets" dropdown offering Last Flown (Currency), Last Flown
   (Syllabus) and Expected end date — all three already had their own boxes in
   the panel above, and setting a lull meant choosing "Lull start", clicking,
   choosing "Lull end", clicking. It only sets lull periods now. */
/* One month of the lull calendar's days, Monday first, six rows — out of LullCalendar so its body stays short enough to
   follow (React Doctor, 31 Oct 26). Each day is a real button since 31 Oct 26, so the keyboard reaches it; `.trbtn`
   (tracker.css) takes the button's own look off, and the cell is drawn by its `.cal .day` rules exactly as before. */
function lullCells(calView, pick, spans) {
  const y = calView.getFullYear(), m = calView.getMonth();
  const first = new Date(y, m, 1); const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7)); // Mon start
  const today = core.parseD(core.isoToday());
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getTime() + i * core.DAY); const iso = core.isoOf(d);
    let cls = 'day'; if (d.getMonth() !== m) cls += ' out';
    if (d.getTime() === today.getTime()) cls += ' today';
    const cols = [];
    /* Raptor's tones (D157; Fable F-A, Astra #3): the day just picked as the start
       wears the "switched on" wash, a day inside another lull Raptor's red tint. */
    if (iso === pick.start) cols.push('var(--on)');
    if (spans.some(([a, b]) => d >= a && d <= b)) cols.push('var(--red-wash)');
    const bg = core.sliceBg(cols);
    cells.push(
      <button type="button" key={iso} className={cls + ' trbtn'} data-iso={iso} style={bg ? { background: bg } : undefined}
        onClick={() => core.lullDayClick(iso)}>{d.getDate()}</button>
    );
  }
  return cells;
}

function LullCalendar() {
  useTrkWindow('lullCal');
  const pick = core.lullPick;
  const s = pick.student;
  const calView = core.calView;
  const mine = core.lulls[s] || [];
  const editing = pick.index >= 0 ? mine[pick.index] : null;
  const spans = mine
    .filter((l, i) => i !== pick.index)
    .map(l => [core.parseD(l.start), core.parseD(l.end)]).filter(a => a[0] && a[1]);
  const cells = lullCells(calView, pick, spans);
  const mn = calView.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  return (
    <>
      {/* role="presentation": the shade, not a control — a tap on it closes the calendar, as Escape does */}
      <div className="lullback" role="presentation" onClick={core.closeLullPicker} />
      <div className="lullcal on" id="lullCal">
        <div className="lullhd">
          <b>{editing ? 'Change lull period' : 'Set lull period'} — <Who id={s} /></b>
          <button className="sm" id="lullClose" aria-label="Close" onClick={core.closeLullPicker}>✕</button>
        </div>
        <div className="mini" id="lullStep">
          {pick.start
            ? <>Start <b>{core.fmt(core.parseD(pick.start))}</b> — now pick the last day.</>
            : <>Pick the first day of the period.</>}
        </div>
        <div className="cal">
          <div className="hd">
            <button className="sm" id="lullPrev" aria-label="Previous month" onClick={core.calPrev}>‹</button>
            <b>{mn}</b>
            <button className="sm" id="lullNext" aria-label="Next month" onClick={core.calNext}>›</button>
          </div>
          <div className="grid">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => <div key={d} className="dow">{d}</div>)}
            {cells}
          </div>
        </div>
        <div className="mini" style={{ marginTop: 6 }}>Changing month does not pick a day. Escape closes without saving.</div>
      </div>
    </>
  );
}

/* Copy one student's periods onto others. */
function LullCopy() {
  useTrkWindow('lullCopy');
  const c = core.lullCopy;
  const others = core.roster.filter(r => r.id !== c.from);
  const picked = new Set(c.picked);
  return (
    <>
      {/* role="presentation": the shade, not a control — a tap on it closes the window, as Escape does */}
      <div className="lullback" role="presentation" onClick={core.closeLullCopy} />
      <div className="lullcal on" id="lullCopy">
        <div className="lullhd">
          <b>Copy <Who id={c.from} />’s lull periods to</b>
          <button className="sm" id="lullCopyClose" aria-label="Close" onClick={core.closeLullCopy}>✕</button>
        </div>
        {/* "a tick-list of the other students on the course plus a 'select all'
            row" — the approved 7 Aug design ([HUMAN-RETEST] W2-F5) */}
        {others.length > 1 && (
          <label className="sub lullpick lullall">
            <input type="checkbox" id="lullCopyAll" checked={others.every(r => picked.has(r.id))}
              onChange={e => core.setLullCopyAll(e.target.checked)} /> <b>Select all</b>
          </label>
        )}
        {others.length
          ? others.map(r => (
            <label className="sub lullpick" key={r.id}>
              <input type="checkbox" value={r.id} checked={picked.has(r.id)}
                onChange={e => core.toggleLullCopy(r.id, e.target.checked)} /> <Who id={r.id} />
            </label>
          ))
          : <div className="mini">Nobody else on this course yet.</div>}
        <div className="mini" style={{ marginTop: 6 }}>This replaces their periods with a copy of <Who id={c.from} />’s.</div>
        <div className="lullbtns">
          <button className="sm" onClick={core.closeLullCopy}>Cancel</button>
          <button className="sm primary" id="lullCopyOk" disabled={!c.picked.length} onClick={core.applyLullCopy}>Copy</button>
        </div>
      </div>
    </>
  );
}

/* No echo line under the date boxes. One was added on 15 Aug to spell out which
   number was the month, then removed on 16 Aug at the user's request: their
   phone already writes "Aug 16, 2026" in the box, so the line repeated it, and
   every date the app writes is now numeric day-first anyway. The box's own
   format still belongs to the device and cannot be set from here. */

/* An event code you can act on. Click: the chart snaps to that ball. Mouse
   over: the details bubble (name, type, hours, crew, prerequisites). On a phone
   a long press shows the same bubble, and the tap that ends it is NOT a click —
   the user asked to read, not to jump. The bubble then stays until the next
   touch anywhere.
   A REAL BUTTON SINCE 31 OCT 26 (React Doctor's clean-up), so the keyboard reaches it: `.trbtn` (tracker.css) keeps
   the span's look, and `data-dragscroll` keeps a mouse drag that starts on it scrolling this half as before
   (core.js dragScroll). */
function EventChip({ id, className, style, title }) {
  const ref = useRef(null);
  const timer = useRef(null), pressed = useRef(false), at = useRef(null);
  const cancel = () => { clearTimeout(timer.current); timer.current = null; };
  /* A finger is never perfectly still: only a real slide (a scroll) cancels. */
  const moved = e => at.current && Math.hypot(e.clientX - at.current.x, e.clientY - at.current.y) > 8;
  useEffect(() => cancel, []);
  return (
    <button type="button" ref={ref} className={className + ' evchip trbtn'} style={style} title={title} data-ev={id} data-dragscroll=""
      onClick={() => { if (pressed.current) { pressed.current = false; return; } core.showEvent(id); }}
      onPointerEnter={e => { if (e.pointerType === 'mouse') core.showEventBubble(id, ref.current); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') core.hideEventBubble(); cancel(); }}
      onPointerDown={e => {
        /* a long press's "taken" mark belongs to that press only: its click can be taken before it gets here (a touch
           that only stopped the Info half's glide sends none — the phone's own, D986, D992), and the mark would then eat this chip's next real tap */
        pressed.current = false;
        if (e.pointerType === 'mouse') return;
        cancel(); at.current = { x: e.clientX, y: e.clientY };
        timer.current = setTimeout(() => {
          timer.current = null; pressed.current = true;
          core.showEventBubble(id, ref.current, true);
          document.addEventListener('pointerdown', () => core.hideEventBubble(), { once: true, capture: true });
        }, 450);
      }}
      onPointerUp={cancel} onPointerCancel={cancel} onPointerMove={e => { if (moved(e)) cancel(); }}
      onContextMenu={e => e.preventDefault()}>{id}</button>
  );
}

/* One failure on the Failures card (owner, 9 Sep 26: "indicate each failure
   individually … ST-01, ST-01X"). Mouse over: a bubble with the day it
   happened. On a phone a tap shows the same bubble, and the next touch
   anywhere puts it away — the same arrangement as the event chips' long
   press, but on a plain tap because the owner asked for a click.
   A real button since 31 Oct 26, drag-through like the event chips (see EventChip). */
function FailChip({ s, id, i, date }) {
  const ref = useRef(null);
  const label = core.failLabel(id, i);
  const show = kept => core.showFailBubble(s, id, i, ref.current, kept);
  return (
    <button type="button" ref={ref} className="chip failchip trbtn" data-ev={id} data-fi={i} data-date={date || ''} data-dragscroll=""
      title={`${label} — ${core.ordinal(i + 1)} failure on ${id}${date ? ' · ' + core.fmt(core.parseD(date)) : ' · date not recorded'}`}
      onPointerEnter={e => { if (e.pointerType === 'mouse') show(false); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') core.hideEventBubble(); }}
      onClick={e => {
        show(e.nativeEvent.pointerType !== 'mouse');
        document.addEventListener('pointerdown', () => core.hideEventBubble(), { once: true, capture: true });
      }}>{label}</button>
  );
}

/* The full lowdown behind the Failures title: every failure the student has on
   this chart, in chart order, each with a date box — the one place the day of
   an earlier failure can be corrected. z 70, like the lull calendar: over the
   panel and the grading pop-up, under a confirm. */
function FailLog() {
  useTrkWindow('failLog');
  const s = core.failLog;
  const list = core.failList(s);
  return (
    <>
      {/* role="presentation": the shade, not a control — a tap on it closes the list, as Escape does */}
      <div className="lullback" role="presentation" onClick={core.closeFailLog} />
      <div className="lullcal on faillog" id="failLog">
        <div className="lullhd">
          <b>Failures — <Who id={s} /></b>
          <span className="failtot" id="failLogTotal">{list.length} fail{list.length === 1 ? '' : 's'}</span>
          <button className="sm" id="failLogClose" aria-label="Close" onClick={core.closeFailLog}>✕</button>
        </div>
        {list.length
          ? list.map(x => (
            <div className="frow" key={x.id + ':' + x.i} data-ev={x.id} data-fi={x.i}>
              <span className="chip failchip">{x.label}</span>
              <span className="mini">{core.ordinal(x.i + 1)} failure{core.infoFor(x.id).name ? ' · ' + core.infoFor(x.id).name : ''}</span>
              {/* picked on the app's calendar since 13 Oct 26 (D801) — a pick is the save, and the list
                  re-sorts by day (D371) at once; before that it was typed, and saved when the box was left.
                  A failure's day refuses a day after today (D374 — `setFailDate`), so its calendar offers none
                  (`noFuture` — the design look of 13 Oct 26, L14, D830; ruled into the batch on 14 Oct 26). */}
              <DateBox value={x.date || ''} title={x.label + ' failed on'} noFuture
                onCommit={v => core.setFailDate(s, x.id, x.i, v)} />
            </div>
          ))
          : <div className="mini" style={{ margin: '6px 0' }}>No failures recorded for <Who id={s} /> on this chart.</div>}
        <div className="mini" style={{ marginTop: 8 }}>A failure is recorded from the ball’s pop-up (Fails +), on the day in its “Failed on” box. Escape closes this.</div>
      </div>
    </>
  );
}

/* "No. of Down Days" (owner D1002, D1018 — as drawn, 2-proposed): worked out, never typed — a clone of the Last Flown
   (Currency) box (the app's date box's own look), read-only, its ▾ a › because a tap opens the window that lists what it
   counts. Before a course start it reads "—" with one line under it, in the box's own refusal line (4-no-course-start);
   a student who is no man on the roster reads "—" alone, and there is then nothing to open. */
function DownDays({ s }) {
  const dd = core.downDaysOf(s);
  const counted = dd.total != null;
  const words = counted ? core.sayDays(dd.total) : '—';
  return (
    <span className="trdatebox">
      <span className="trdatebox-row">
        <button type="button" className="datebox" id="downDays" aria-haspopup="dialog" aria-expanded={core.downLog === s}
          aria-disabled={counted ? undefined : 'true'}
          aria-label={'No. of Down Days: ' + (counted ? words + ' — show each medical input' : 'none counted yet')}
          onClick={() => core.openDownLog(s)}>
          <span className="datebox-txt">{words}</span>
          <span className="datebox-v" aria-hidden="true">›</span>
        </button>
      </span>
      {dd.why === 'nostart' ? <span className="datewarn">Set the course start to count them.</span> : null}
    </span>
  );
}

/* THE DOWN-DAYS WINDOW (owner D1002, D1018 — as drawn, 3-window): the Failures list's window, cloned — its backdrop,
   header, total pill and ✕ — one row per medical input the number counts: its kind, its dates, the days it gave, and a
   line under it where it was cut by an upchit (only where the input keeps the end it was filed with, D999) or is still
   running. It only shows; the Inputs page changes an input. The keyboard is put on its ✕ when it opens and goes back to
   the number when it closes, however it closes (Escape — useTrkWindow.js; a tap outside; ✕). */
function DownLog() {
  useTrkWindow('downLog');
  const s = core.downLog;
  const dd = core.downDaysOf(s);
  const closeRef = useRef(null);
  useEffect(() => {
    if (closeRef.current) closeRef.current.focus({ preventScroll: true });
    return () => { const b = document.getElementById('downDays'); if (b) b.focus({ preventScroll: true }); };
  }, []);
  return (
    <>
      {/* role="presentation": the shade, not a control — a tap on it closes the window, as Escape does */}
      <div className="lullback" role="presentation" onClick={core.closeDownLog} />
      {/* eslint-disable-next-line react-doctor/prefer-html-dialog -- a <dialog> opens in the browser's top layer, above the Tracker's own order (a question at 100 must stay over this window at 70), with its own backdrop and focus rules; this window is the Failures list's clone and keeps its place */}
      <div className="lullcal on faillog downlog" id="downLog" role="dialog" aria-label={'Down days — ' + core.fullName(s)}>
        <div className="lullhd">
          <b>Down days — <Who id={s} /></b>
          <span className="failtot" id="downLogTotal">{dd.total == null ? '—' : core.sayDays(dd.total)}</span>
          <button className="sm" id="downLogClose" ref={closeRef} aria-label="Close" onClick={core.closeDownLog}>✕</button>
        </div>
        {dd.rows.length
          ? dd.rows.map(r => (
            <div className="frow" key={r.iid + ':' + r.startIso} data-iid={r.iid}>
              <span className="chip">{r.type}</span>
              <span className="dd-what">
                <b className="dd-when">{core.sayDaySpan(r.startIso, r.endIso) + (r.half === 'am' ? ' (AM)' : r.half === 'pm' ? ' (PM)' : '')}</b>
                {r.cut
                  ? <span className="mini">cut by an upchit on {core.sayDay(r.cut.on)} · filed to <s>{core.sayDay(r.cut.filedTo)}</s></span>
                  : r.running ? <span className="mini">still running · counted to today</span> : null}
              </span>
              <b className="dd-days">{core.sayDays(r.days)}</b>
            </div>
          ))
          : <div className="mini" style={{ margin: '6px 0' }}>No medical inputs since the course start.</div>}
        {dd.start ? <div className="mini" style={{ marginTop: 8 }}>Since the course start, {core.sayDay(dd.start, true)}. Medical inputs are changed on the Inputs page.</div> : null}
      </div>
    </>
  );
}

/* THE INFO HALF'S CARDS, each its own component since 31 Oct 26 — SidePanel's one body had grown past what can be
   followed (React Doctor's complexity check). Each card draws exactly what the same lines drew inside SidePanel; they
   read the store themselves, and SidePanel re-draws them on every change as before. */

/* Everything done TO the list of students lives here: add, reorder,
   and (on each chip) remove. Reorder used to sit in the header's View
   menu, two clicks away and nowhere near the students it moves. */
/* TWO TO A ROW ON A PHONE, ONE WHERE TWO WOULD CUT A NAME (his D4901): the puck there is narrower than the app's, so where it
   cuts a name that shows whole at the usual width, the list goes one to a row, each puck at that width. A name too long for
   the usual puck is cut everywhere in the app and changes nothing. Measured when the names or the card's width change, never
   on another redraw.
   Whether the usual puck shows it whole is asked of that puck itself, a copy drawn outside the Info half as the schedule draws
   it: the half is drawn at 80%, and Safari shrinks the puck there but no letter below 9px, so a ten-letter name read as too
   long for any puck and was cut on his phone, one to a row too (the walk, 1 Jan 27). So one to a row, the pucks are as wide as
   the longest such name needs there, 3px more to keep its last letter out of the puck's fading edge. */
const FADE = 3;
function fitPucks(box) {
  box.classList.remove('one'); box.style.removeProperty('--puck-one');
  if (getComputedStyle(box).display !== 'grid') return;
  const cut = [...box.querySelectorAll('.puck .nm')].filter(n => n.scrollWidth > n.clientWidth).map(n => ({ n, p: n.closest('.puck') }));
  if (!cut.length) return;
  const aside = document.createElement('div'); aside.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none';
  for (const c of cut) aside.appendChild(c.copy = c.p.cloneNode(true));
  document.body.appendChild(aside);
  const whole = cut.filter(c => { const x = c.copy.querySelector('.nm'); return x.scrollWidth <= x.clientWidth; });
  aside.remove();
  if (!whole.length) return;
  const usual = parseFloat(getComputedStyle(box).getPropertyValue('--puck-w')) || 0;
  const need = Math.max(...whole.map(({ n, p }) => n.scrollWidth + p.offsetWidth - n.clientWidth));
  if (need > usual) box.style.setProperty('--puck-one', need + FADE + 'px');
  box.classList.add('one');
}
function StudentsCard() {
  const box = useRef(null);
  const names = core.roster.map(r => core.nameOf(r.id) + core.puckOf(r.id)).join('|');
  useLayoutEffect(() => {
    const el = box.current; if (!el) return undefined;
    fitPucks(el);
    if (typeof ResizeObserver === 'undefined') return undefined;
    let w = el.clientWidth;
    const ro = new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; fitPucks(el); } });
    ro.observe(el); return () => ro.disconnect();
  }, [names]);
  return (
    <div className="card c-students">
      <h3>Students <span className="hbtns">
        <button className="sm" id="ordCrew" disabled={core.roster.length < 2}
          title="Change the order crew appear in the dropdown and which slice of every ball is theirs" onClick={core.openOrdCrew}><ReorderGlyph /> Reorder</button>
        <button className="sm" id="addStu" onClick={core.addStudent}>+ Add</button></span></h3>
      <div className={core.roster.length > 9 ? 'chips ten' : 'chips'} ref={box}>
        {/* HIS NUMBER, THE APP'S OWN PUCK, THE ✕ (his D4901, 31 Dec 26: docs/mock/2026-12-31-trk-roster-only/ way A). A press on the
            puck does nothing. A person the app does not hold, or a demo student, shows his plain name. An archived or deleted
            man's puck fades whole (D4960; `.chip.gone`). */}
        {/* The remove ✕ is a real button since 31 Oct 26 (React Doctor's clean-up: the keyboard reaches it; `.trbtn` keeps
            the span's look). A press on it never scrolls this half (core.js dragScroll leaves `[data-rm]` alone). The
            pencil went with the renaming: a student wears the callsign he has in the app (D4900). */}
        {core.roster.map((r, i) => {
          const puck = core.puckOf(r.id);
          return (
            <span key={r.id} className={core.goneWord(r.id) ? 'chip gone' : 'chip'}>
              <span className="chipwho"><b>{i + 1}</b>{puck
                ? <span className="puckin" dangerouslySetInnerHTML={{ __html: puck }} />
                : <span className="chipnm">{core.nameOf(r.id)}</span>}</span>
              <button type="button" className="x trbtn" data-rm={r.id} title="Remove this student" aria-label="Remove this student" onClick={() => core.removeStudent(r.id)}><XGlyph /></button></span>
          );
        })}
      </div>
      {/* Wrapped so the phone can shrink it — it is the tallest card there. */}
      <div className="keyball" dangerouslySetInnerHTML={{ __html: core.renderKeyBall() }} />
    </div>
  );
}

function CurrencyCard({ s, today }) {
  const lc = core.parseD(core.dates[s].lastCurr), ls = core.parseD(core.dates[s].lastSyll);
  const dCurr = lc ? core.daysBetween(lc, today) : null, dSyll = ls ? core.daysBetween(ls, today) : null;
  /* THE LANDING-CURRENCY BAR COUNTS ONLY THE DAYS SINCE HIS LAST CURRENCY OR NON-SYLLABUS FLIGHT (owner D1004, 18 Oct 26 —
     "The currency bar has got nothing to do with medical down days as calculation"): the down days are taken off nothing */
  const fx = core.flexFor(dSyll);
  const cur = core.landingCurrency(dCurr);
  /* THE FLEX SWITCH (owner D1006, D1018 — 18 Oct 26, the picture 06-info-flex-off): with flex off the card is
     "Currency" alone — the flex bar, "Days since syllabus" (it feeds only flex) and the flex sentence go, and the
     currency bar takes the whole width. Last Flown (Syllabus) stays: a syllabus flight still moves currency (D1005). */
  const flexOn = core.flexOn();
  return (
    <div className="card wide c-curr">
      <h3>{flexOn ? <>Currency &amp; flex</> : 'Currency'}</h3>
      <div className="curGrid">
        {/* the date boxes are the app's own since 13 Oct 26 (D801 — DateBox.jsx): a day picked is saved at once.
            Keyed by student and field, so a Crew switch never carries a refusal's line across. The two Last Flown
            boxes offer "take this date off" only for a day put in by hand (D123) — and, since the design look of
            13 Oct 26 (L14, D830), no day after today on their calendars: they refuse one (D374), as the rows of the
            full failures list above do. The course start and the end dates are planned days and offer every day.
            THE COURSE START AND THE DOWN DAYS (owner D1002, D1003, D1005, D1018 — 18 Oct 26, as drawn, 2-proposed): the
            "Upchit Date" box and the typed "No. of Down Days" went; the course start sits where Upchit was — set once,
            changed by picking another day, so nothing to take off — and the number is worked out from the Inputs. */}
        {/* Each caption is a plain caption, not a <label> (31 Oct 26): the box beside it is a button that already says
            the same name, and a tied label would open the calendar — or the down-days window — on a press of the words. */}
        <div className="field"><span className="flbl">Last Flown (Syllabus)</span><DateBox key={s + ':lastSyll'} id="lastSyll" title="Last Flown (Syllabus)" noFuture clearable={!!core.dates[s].handSyll} value={core.dates[s].lastSyll || ''} onCommit={v => core.setLastSyll(s, v)} /></div>
        <div className="field"><span className="flbl">Last Flown (Currency)</span><DateBox key={s + ':lastCurr'} id="lastCurr" title="Last Flown (Currency)" noFuture clearable={!!core.dates[s].handCurr} value={core.dates[s].lastCurr || ''} onCommit={v => core.setLastCurr(s, v)} /></div>
        <div className="field"><span className="flbl">Course start</span><DateBox key={s + ':courseStart'} id="courseStart" title="Course start" clearable={false} value={core.courseStartOf(s)} onCommit={v => core.setCourseStart(s, v)} /></div>
        <div className="field"><span className="flbl">No. of Down Days</span><DownDays key={s} s={s} /></div>
      </div>
      <div className="curKv">
        {flexOn ? <div className="kv"><span>Days since syllabus</span><b>{dSyll == null ? '—' : dSyll + 'd'}</b></div> : null}
        <div className="kv"><span>Days since currency</span><b>{dCurr == null ? '—' : dCurr + 'd'}</b></div>
      </div>
      <div className={'flexPair' + (flexOn ? '' : ' one')}>
        {/* the bar's ink rides with its colour (core.flexFor / landingCurrency — D982) */}
        <div className="flexbar" style={{ background: cur.color, color: cur.ink }}>{cur.txt}</div>
        {flexOn ? <div className="flexbar" data-testid="trk-flexbar" style={{ background: fx.color, color: fx.ink }}>{fx.txt}</div> : null}
      </div>
      <div className="mini" style={{ marginTop: 5 }}>Landing currency = days since last currency.{flexOn ? <> Flex requirement uses days since last <b>syllabus</b> flight, so updating currency won’t change it.</> : null}</div>
    </div>
  );
}

/* The pace one end date asks for: the events left over the weeks left before it, this student's lull days taken off;
   '—' with no date, 'past' once it has gone by. */
function reqPaceTo(s, rem, today, tgt) {
  if (!tgt) return '—';
  const wk = (core.daysBetween(today, tgt) - core.lullDaysIn(s, today.getTime(), tgt.getTime())) / 7;
  return wk > 0 ? (rem / wk).toFixed(1) : 'past';
}

function PaceCard({ s, st, today }) {
  /* Pace and both end dates belong to the student being marked, not the course. */
  const rem = st.remaining;
  const myPace = core.paceOf(s);
  const epwRaw = myPace.epw;                 /* exactly what is in the box */
  const epw = core.epwOf(s);                 /* what the arithmetic uses */
  let projEnd = '—';
  if (rem > 0 && epw > 0) {
    let weeks = rem / epw; let end = new Date(today.getTime() + Math.ceil(weeks * 7) * core.DAY);
    end = new Date(end.getTime() + Math.ceil(core.lullDaysIn(s, today.getTime(), end.getTime())) * core.DAY); projEnd = core.fmt(end);
  }
  const reqEpw = reqPaceTo(s, rem, today, core.parseD(myPace.target));
  const reqEpw2 = reqPaceTo(s, rem, today, core.parseD(myPace.target2));
  return (
    <div className="card wide c-pace">
      <h3>Pace &amp; expected end <span className="who">— <Who id={s} /></span></h3>
      {/* Set pace takes the whole width; the two end dates share the row below.
          Three across needed 419px in a 301px panel and pushed End date B off
          the right edge of the window. */}
      <div className="opt2 paceGrid">
        <div className="o">
          <div className="t">Set pace</div>
          <div className="paceRow">
            <div className="field" style={{ margin: 0 }}>
              {/* its own for each student, as the date boxes are: the cursor in it does not pass to the next man when he leaves */}
              <input key={s + ':epw'} type="number" step="0.1" min="0.5" id="epwIn" aria-label="Set pace" value={epwRaw ?? ''} style={{ width: 52 }} onChange={e => core.setEpw(s, e.target.value)} /> <span className="mini">/wk</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="r">{projEnd}</div><div className="mini">projected end</div>
            </div>
          </div>
        </div>
        <div className="o">
          <div className="t">End date A</div>
          <DateBox key={s + ':target'} id="targetIn" title="End date A" narrow value={myPace.target || ''} onCommit={v => core.setTarget(s, v)} />
          <div className="r" style={{ marginTop: 6 }}>{reqEpw}{reqEpw !== '—' && reqEpw !== 'past' ? ' /wk' : ''}</div><div className="mini">req. pace</div>
        </div>
        <div className="o">
          <div className="t">End date B</div>
          <DateBox key={s + ':target2'} id="targetIn2" title="End date B" narrow value={myPace.target2 || ''} onCommit={v => core.setTarget2(s, v)} />
          <div className="r" style={{ marginTop: 6 }}>{reqEpw2}{reqEpw2 !== '—' && reqEpw2 !== 'past' ? ' /wk' : ''}</div><div className="mini">req. pace</div>
        </div>
      </div>
      <div className="mini" style={{ marginTop: 6 }}>Baseline 2 events/wk. Both end-date paces exclude this student’s lull periods.</div>
    </div>
  );
}

/* Failures are UNBOUNDED — an event can fail any number of times — so this
   card takes a fixed height and scrolls inside itself. Anything that grows
   without a ceiling here would push pace and currency off a phone screen.
   It goes full width past ten entries, dropping Lull to its own row: Lull
   is the least-consulted card on this panel and already the shortest.
   Notation is the user's, 16 Aug: the first failure shows the plain code
   and every further one adds an X. Since 9 Sep 26 EACH failure is its
   own chip (owner: "when someone fails twice, it should show ST-01,
   ST-01X"), each carrying the day it happened — hover or tap for it;
   the title opens the full list with a date box per failure. Worst
   event first, its failures oldest DAY first (D371). The total counts failures.
   An event marked N.A. is left out — its ball hides its ticks, and the card
   and its total follow (owner, 28 Sep 26 — D370); the failures are kept and
   come back if it is graded again. */
function FailsCard({ s }) {
  const fails = core.SYL
    .map(e => ({ id: e.id, n: core.failOf(s, e.id) }))
    .filter(x => x.n > 0 && core.gradeOf(s, x.id) !== 'na')
    .sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
  const total = fails.reduce((t, x) => t + x.n, 0);
  return (
    <div className={'card c-fails' + (total > 10 ? ' wide' : '')} id="failsCard">
      {/* the title is a real button since 31 Oct 26 (it was a span with role="button" and its own Enter / Space): `.trbtn`
          keeps its look, `data-dragscroll` keeps a mouse drag that starts on it scrolling this half */}
      <h3><button type="button" className="failTitle trbtn" id="failTitle" data-dragscroll=""
        title="Every failure with its date" onClick={() => core.openFailLog(s)}>Failures</button>{' '}
        <span className="who">— <Who id={s} /></span>
        {total ? <span className="failtot" id="failTotal">
          {total} fail{total === 1 ? '' : 's'}</span> : null}</h3>
      <div className="chips failchips" id="failChips">
        {fails.length
          ? fails.flatMap(x => core.failDates(s, x.id).map((d, i) =>
            <FailChip key={x.id + ':' + i} s={s} id={x.id} i={i} date={d} />))
          : <span className="mini">none</span>}
      </div>
    </div>
  );
}

function LullCard({ s }) {
  const mine = core.lulls[s] || [];
  return (
    <div className="card c-lull">
      <h3>Lull periods <span className="who">— <Who id={s} /></span></h3>
      <div className="chips" id="lullChips">
        {mine.length
          ? mine.map((l, i) => (
            /* Tapping the period reopens the calendar on it — the same
               pop-up that made it, so there is one way to set these dates. */
            /* Since 31 Oct 26 (React Doctor's clean-up) the dates are a real button, so the keyboard reaches them —
               drag-through, laid out as the chip's own pieces were (`.lullopen`, tracker.css) — and the chip around them
               only catches a press on its padding, as the whole chip did before (role="presentation": the button is the
               control). The ✕ is a real button too; it was never drag-through (core.js dragScroll skips `[data-lull]`). */
            /* eslint-disable-next-line react-doctor/no-array-index-as-key -- a lull period has no id of its own; the chips hold no state, and each press reads its place fresh from this drawing */
            <span key={i} className="chip lullchip" title="Tap to change these dates" role="presentation"
              onClick={() => core.openLullPicker(s, i)}>
              <button type="button" className="lullopen trbtn" data-dragscroll=""
                onClick={e => { e.stopPropagation(); core.openLullPicker(s, i); }}>
                <b>{core.fmt(core.parseD(l.start))}</b>→<b>{core.fmt(core.parseD(l.end))}</b>
              </button>
              <button type="button" className="x trbtn" data-lull={i} aria-label="Remove this lull period"
                onClick={e => { e.stopPropagation(); core.removeLull(s, i); }}><XGlyph /></button>
            </span>
          ))
          : <span className="mini">none</span>}
      </div>
      <div className="lullbtns">
        <button className="sm" id="setLullBtn" onClick={() => core.openLullPicker(s, null)}>+ Set lull period</button>
        <button className="sm" id="copyLullBtn" disabled={core.roster.length < 2}
          title="Copy these periods onto other students" onClick={() => core.openLullCopy(s)}><CopyGlyph /> Copy to…</button>
      </div>
    </div>
  );
}

/* plannable now (matches the original inline computation): the furthest row this student has done anything on */
function doneRowOf(s) {
  let fr = 0; core.SYL.forEach(e => { if (core.isDone(s, e.id)) fr = Math.max(fr, core.rowOf(e.id)); });
  return fr;
}

export default function SidePanel({ zoom }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) core.dragScroll(ref.current); }, []);
  /* the panel's own − / + moves it: the phone's glide stops first (D989, D992) */
  useEffect(() => { core.stopGlide(ref.current); }, [zoom]);
  const s = core.active;

  const style = { zoom: zoom, cursor: 'grab' };
  const cls = 'side' + (zoom < 1 ? ' zoomed' : '');

  if (!core.ready || !s || !core.dates[s]) {
    return (
      <div className={cls} id="side" ref={ref} style={style}>
        {core.ready && (
          <div className="card c-students">
            {/* Same heading as the full card, so the buttons do not jump about
                as students come and go; Reorder simply has nothing to do yet. */}
            <h3>Students <span className="hbtns">
              <button className="sm" id="ordCrew" disabled title="Nobody to reorder yet"><ReorderGlyph /> Reorder</button>
              <button className="sm" id="addStu" onClick={core.addStudent}>+ Add</button></span></h3>
            <div className="mini">No students on this course yet. Add one to start tracking progress.</div>
          </div>
        )}
      </div>
    );
  }

  const st = core.stats(s); const availNow = core.availableNow(s); const today = core.parseD(core.isoToday());

  /* plannable now (matches the original inline computation) */
  const fr = doneRowOf(s);
  const near = availNow.filter(e => core.rowOf(e.id) <= fr + 5);

  return (
    <div className={cls} id="side" ref={ref} style={style}>
      {/* Only the cards are scaled. The lull pop-ups stay outside: a zoomed
          ancestor shifts a position:fixed child's origin and they would land
          in the wrong place. */}
      <div className="sidescale">
      <StudentsCard />
      <div className="card c-overall">
        <h3>Overall <span className="who">— <Who id={s} /></span></h3>
        <div className="big">
          <div className="num"><div className="v">{(st.totPct * 100).toFixed(1)}%</div><div className="l">Complete</div></div>
          <div className="num"><div className="v">{st.totDone}</div><div className="l">Done</div></div>
          <div className="num"><div className="v">{st.remaining}</div><div className="l">Remaining</div></div>
        </div>
        <div className="bar"><div style={{ width: (st.totPct * 100).toFixed(1) + '%' }}></div></div>
        <div className="kvGrid">
        {core.BUCKETS.map(b => {
          const d = st.buckets[b.key];
          return (
            <div className="kv" key={b.key}>
              <span>{d.label}</span>
              <b>{d.done}/{d.total}{d.na ? <> <span className="mini">({d.na}NA)</span></> : null} · {(d.pct * 100).toFixed(0)}%</b>
            </div>
          );
        })}
        </div>
      </div>
      <div className="card c-next">
        <h3>Next event (flow-based)</h3>
        <div className="kvGrid">
        {core.NEXT_CATS.map(c => {
          const opts = core.nextOfCat(s, c.pred);
          return (
            <div className="kv" key={c.key}>
              <span>{c.label}</span>
              <b>{opts.length
                ? opts.map((o, i) => (
                  <React.Fragment key={o.id}>
                    {i > 0 && <> <span className="mini">or</span> </>}
                    <EventChip id={o.id} className={'branch' + (o.ready ? '' : ' notyet')}
                      title={o.ready ? 'Can be flown next' : 'Not yet — earlier events have to be done first'} />
                  </React.Fragment>
                ))
                : <b>Complete</b>}</b>
            </div>
          );
        })}
        </div>
        <div className="mini" style={{ marginTop: 5 }}>Two chips = the flow branches; either can be flown next. Faded and dashed = coming up, but something has to be done first.</div>
      </div>
      <div className="card c-plan">
        <h3>{/* One flex child, or space-between spreads the three pieces across the
            whole heading. */}
          <span>Plannable now <span className="mini" style={{ fontWeight: 400 }}>(shows up to 5 rows)</span><span className="who"> — <Who id={s} /></span></span></h3>
        <div className="chips">
          {near.length
            ? near.map(e => <EventChip key={e.id} id={e.id} className="chip" style={{ borderColor: core.TYPE_COLOR[e.type], fontWeight: 600 }} />)
            : <span className="mini">none within reach</span>}
        </div>
      </div>
      <CurrencyCard s={s} today={today} />
      <PaceCard s={s} st={st} today={today} />
      {/* keyed by the student, as Down days is: a button held as he leaves is not the next man's */}
      <FailsCard key={s + ':fails'} s={s} />

      <LullCard key={s + ':lull'} s={s} />
      </div>
      <ChartNet at={core.getVersion()} win="lullPick">{core.lullPick ? <LullCalendar /> : null}</ChartNet>
      <ChartNet at={core.getVersion()} win="lullCopy">{core.lullCopy ? <LullCopy /> : null}</ChartNet>
      <ChartNet at={core.getVersion()} win="failLog">{core.failLog ? <FailLog /> : null}</ChartNet>
      <ChartNet at={core.getVersion()} win="downLog">{core.downLog ? <DownLog /> : null}</ChartNet>
    </div>
  );
}
