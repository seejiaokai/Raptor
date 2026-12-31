import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PenGlyph } from './Glyphs.jsx';
import * as core from '../app/core.js';
import { useTrkWindow } from './useTrkWindow.js';
import { placePop } from '../app/popPlace.js';
import { DateBox as AppDateBox } from '../../ui/DateBox';
import Who from './Who.jsx';


/* The pop-up's two date rows and its failures, each its own component since 31 Oct 26 so Pop's body stays short enough
   to follow (React Doctor's complexity check); each draws exactly what the same lines drew inside Pop. */
function PopDoneRow({ s, id }) {
  const isFlight = core.byid[id] && core.byid[id].type === 'flight';
  const done = core.isDone(s, id);
  return (
    <>
      {/* Done on: the day the grade carries. Today by default, so pressing DCO
          dates the event the day it was pressed; change it first and the
          grade lands on that day; change it after and the mark is re-dated
          at once — a day is PICKED on the app's calendar since 13 Oct 26 (D801;
          before that it was typed, and re-dated when the box was left —
          [TRK-RETEST-NOTES] C5). A day after today is refused, with one line
          saying why (D374). A flight's day is also its Last Flown, as before. */}
      <div id="popDoneRow" style={{ marginTop: 8, borderTop: '1px dashed var(--line)', paddingTop: 8 }}>
        <div className="mini" style={{ marginBottom: 4 }}>
          {done ? 'Done on' : 'Done on (when marked)'}{isFlight ? ' — sets Last Flown' : ''}
        </div>
        {/* the app's own date box since 13 Oct 26 (owner D801): a day is picked whole, and a pick is the commit */}
        {/* a refusal's line on an event already DONE goes at the next press on the box or in its calendar: the box
            shows the day the mark keeps, and that day picked again is no change, so nothing else would clear it (the
            read of 13 Oct 26 — F7). On an event not yet done the refused day is still in the box, and its line stays. */}
        {/* role="presentation": a wrapper, not a control — it only hears a press on the date box inside it go by */}
        <span style={{ display: 'block' }} role="presentation" onClickCapture={() => { if (done && core.popMsg && core.popMsg.where === 'done') core.popDoneChanged(core.popDoneDate, false); }}>
          {/* SINCE THE DESIGN LOOK OF 13 OCT 26 (owner D830). L14: a day after today is faint on this calendar and takes
              no tap (`max` — the squadron's today, the day D374's refusal measures against); the refusal's line
              stays, as the safety net. L15: until the event is DONE its date is only the day a grade would carry,
              so it is drawn dim (`is-notyet`, tracker.css) and turns white the moment a mark carries it. */}
          <AppDateBox id="popDoneDate" className={'trpopdate' + (done ? '' : ' is-notyet')} label="Done on" value={core.isWholeDay(core.popDoneDate) ? core.popDoneDate : ''}
            today={core.isoToday()} min="1900-01-01" max={core.isoToday()}
            onChange={v => { core.popDoneChanged(v, false); core.popDoneCommit(false); }} />
        </span>
        {core.popMsg && core.popMsg.where === 'done' ? <div className="datewarn" id="popDoneWarn" role="status">{core.popMsg.text}</div> : null}
      </div>
    </>
  );
}
function PopFails({ s, id }) {
  const fd = core.failDates(s, id);
  return (
    <>
      {/* Failures: each + records one failure ON the day in the box (today
          unless changed), − takes the latest one back. The list under the
          counter is this student's failures on this event, each with its day;
          the days can be changed from the Failures title on the side panel. */}
      <div className="fails">
        <span className="mini">Fails:</span>
        <button className="sm" id="popFailMinus" title="One fewer failure" onClick={() => core.popFail(-1)}>−</button>
        <span id="failCount" style={{ minWidth: 14, textAlign: 'center' }}>{core.failOf(s, id)}</span>
        <button className="sm" id="popFailPlus" title="Record another failure on the day below" onClick={() => core.popFail(1)}>+</button>
      </div>
      <div className="mini" style={{ marginTop: 5, marginBottom: 3 }}>Failed on</div>
      {/* L14, L15 as Done on above. This date is only where the NEXT + lands: it is drawn dim until a failure of this
          event is ON that day — at Fails 0, and again when another day is picked for the next one. The box is not
          hidden at Fails 0: its day is set BEFORE + is pressed. */}
      <AppDateBox id="popFailDate" className={'trpopdate' + (fd.includes(core.popFailDate) ? '' : ' is-notyet')} label="Failed on" value={core.isWholeDay(core.popFailDate) ? core.popFailDate : ''}
        today={core.isoToday()} min="1900-01-01" max={core.isoToday()}
        onChange={v => { core.popFailDateChanged(v, false); core.popFailCommit(false); }} />
      {core.popMsg && core.popMsg.where === 'fail' ? <div className="datewarn" id="popFailWarn" role="status">{core.popMsg.text}</div> : null}
      {fd.length ? (
        <div className="fdates" id="popFailDates">
          {fd.map((d, i) => (
            /* eslint-disable-next-line react-doctor/no-array-index-as-key -- a failure's place in the list is its name (ST-02, then ST-02X — failLabel by index), and the spans hold no state of their own */
            <span key={i} className="fdate" data-date={d || ''}>
              <b>{core.failLabel(id, i)}</b> {d ? core.fmt(core.parseD(d)) : 'no date'}
            </span>
          ))}
        </div>
      ) : null}
    </>
  );
}

export default function Pop() {
  useTrkWindow('pop');
  const p = core.pop;
  const ref = useRef(null);
  const [posn, setPosn] = useState(null);

  useLayoutEffect(() => {
    if (!p || !ref.current) { setPosn(null); return; }
    const el = ref.current, r = el.getBoundingClientRect();
    /* its whole height, even while a window opened before it on another event still clips it (its maxHeight) */
    const h = Math.max(r.height, el.scrollHeight + (el.offsetHeight - el.clientHeight));
    /* WHERE IT OPENS (owner D1790, app/popPlace.js): under the event; where it would not fit there, the chart slides the
       event up and it opens whole under it; the bars and the tabs are never covered, nor the event. (Before, it flipped
       above the event, held 8px from the screen's top. Kept from then: on a screen too short for it — a phone on its
       side, 844×390 — it is held on screen and scrolls inside itself, [HUMAN-RETEST] w3-F3.) */
    const bd = document.getElementById('board');
    const geo = room => {
      const g = [...document.querySelectorAll('#flowSvg .ball')].find(n => n.dataset.id === p.id);
      const b = g ? g.getBoundingClientRect() : null;
      return { ball: b && b.height ? { top: b.top, bottom: b.bottom } : null, tap: { x: p.x, y: p.y }, w: r.width, h,
        vw: innerWidth, vh: innerHeight, top: bd ? bd.getBoundingClientRect().top : 0, room };
    };
    const room = bd ? Math.max(0, bd.scrollHeight - bd.clientHeight - bd.scrollTop) : 0;
    const plan = placePop(geo(room));
    if (!plan.slide || !bd) { setPosn(plan); return undefined; }
    /* THE SLIDE — the chart's own smooth scroll (D991), counted as the app moving the chart, which stops a finger's glide
       first (D989). The window waits, unseen, and opens under the event once the chart has come to rest, so it never
       passes over the event on the way; it is placed from where the event really landed (a finger that stopped the
       slide early, a chart that could not go so far). Less motion asked for: the chart jumps there at once. */
    setPosn(null);
    core.stopGlide(bd);
    /* WHILE IT SLIDES the chart takes no tap and no key (the fresh Opus read's F1, F2, 8 Nov 26): a second tap or a
       double-click would land on the moving chart — no window, another event's, or one left far from its event — and an
       arrow would move the ring off the event being marked. Given back at rest, or when the window closes first. The
       class reaches every part of the chart (tracker.css): each event's press circle takes presses of its own, which
       the chart's own "none" never reached (chat 10, 8 Nov 26 — the Tracker smoke's double-click pin). */
    const hold = on => { bd.style.pointerEvents = on ? 'none' : ''; bd.classList.toggle('is-sliding', on); core.setPopSliding(on); };
    const settle = () => { hold(false); setPosn(placePop(geo(0))); };
    let still = false;
    try { still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { still = false; }
    if (still || typeof bd.scrollTo !== 'function' || typeof requestAnimationFrame === 'undefined') { bd.scrollTop += plan.slide; settle(); return undefined; }
    hold(true);
    let raf = 0;
    /* two frames on, measured again: a finger's glide that stopGlide stopped writes its last place back a frame later,
       which would cut a smooth scroll begun at once short (the fresh Opus read's F6) */
    const start = () => {
      const again = placePop(geo(Math.max(0, bd.scrollHeight - bd.clientHeight - bd.scrollTop)));
      if (!again.slide) { raf = 0; settle(); return; }
      const target = bd.scrollTop + again.slide;
      bd.scrollTo({ top: target, behavior: 'smooth' });
      /* at rest: at the place asked for, or no movement for 150ms (stopped short), or a second gone (never stuck unseen) */
      const t0 = performance.now();
      let last = bd.scrollTop, movedAt = t0;
      const tick = now => {
        const y = bd.scrollTop;
        if (y !== last) { last = y; movedAt = now; }
        if (Math.abs(y - target) < 1 || now - movedAt > 150 || now - t0 > 1000) { raf = 0; settle(); return; }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(start); });
    return () => { if (raf) cancelAnimationFrame(raf); hold(false); };
  }, [p]);
  /* TURNED OR RESIZED WHILE OPEN (Astra's read, finding 1, 8 Nov 26 — older than D1790, kept from before): placed again,
     nothing sliding, two frames after the change so the chart's own refit has landed, beside the event where it now
     stands. Only a change of WIDTH — a phone turned, a desktop window resized: the phone's keyboard opening over a date
     box changes the height alone, and the window must not move under a finger typing in it. A slide still running
     places it again at rest, from what it measures then. */
  useEffect(() => {
    if (!p || typeof window === 'undefined' || typeof requestAnimationFrame === 'undefined') return undefined;
    let w0 = innerWidth, raf = 0;
    const again = () => {
      /* still sliding (drawn unseen until placed): the slide places it at rest */
      const el = ref.current; if (!el || el.style.visibility === 'hidden') return;
      const bd = document.getElementById('board'), r = el.getBoundingClientRect();
      const g = [...document.querySelectorAll('#flowSvg .ball')].find(n => n.dataset.id === p.id);
      const b = g ? g.getBoundingClientRect() : null;
      setPosn(placePop({ ball: b && b.height ? { top: b.top, bottom: b.bottom } : null,
        tap: { x: b && b.width ? b.left + b.width / 2 : p.x, y: p.y }, w: r.width,
        h: el.scrollHeight + (el.offsetHeight - el.clientHeight), vw: innerWidth, vh: innerHeight,
        top: bd ? bd.getBoundingClientRect().top : 0, room: 0 }));
    };
    const onResize = () => {
      if (innerWidth === w0) return;
      w0 = innerWidth;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { raf = 0; again(); }); });
    };
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); if (raf) cancelAnimationFrame(raf); };
  }, [p]);
  /* OPENED FROM THE KEYBOARD, IT TAKES THE KEYBOARD (owner D980, 17 Oct 26): the keyboard lands on the grade the event
     has now (Not done when it has none), so a second Enter changes nothing; the pop-up's Escape (useTrkWindow.js)
     and every grade and Close hand the keyboard back to the same event on the chart (core.closePop). Opened by a mouse or
     a finger it takes nothing, as before. */
  /* after it is placed (posn): until then it is drawn hidden to be measured, and a hidden button takes no focus */
  const opened = p && p.id, byKey = core.popByKey, placed = !!posn;
  useEffect(() => {
    if (!opened || !byKey || !placed || !ref.current) return;
    const g = core.gradeOf(core.active, opened) || 0;
    const b = ref.current.querySelector(`.opts button[data-g="${g === 0 ? '0' : g}"]`) || ref.current.querySelector('.opts button');
    if (b) b.focus({ preventScroll: true });
  }, [opened, byKey, placed]);
  /* Tab and Shift+Tab go round inside it (the design guide §2 — a window keeps the keyboard), and ← → ↑ ↓ step along
     the row of grades */
  const onKeyDown = e => {
    const box = ref.current; if (!box) return;
    if (e.key === 'Tab') {
      const f = [...box.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(n => !n.disabled && n.tabIndex >= 0 && !n.closest('[hidden]'));
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      return;
    }
    if (/^Arrow(Left|Right|Up|Down)$/.test(e.key) && document.activeElement && document.activeElement.closest('.opts')) {
      const row = [...box.querySelectorAll('.opts button')], i = row.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault();
      const d = (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 1;
      row[(i + d + row.length) % row.length].focus();
    }
  };

  if (!p) return null;
  const s = core.active;
  const style = posn
    ? { display: 'block', left: posn.x + 'px', top: posn.y + 'px', maxHeight: posn.maxH + 'px', overflowY: 'auto' }
    : { display: 'block', left: p.x + 'px', top: (p.y + 12) + 'px', visibility: 'hidden' };

  return (
    <div className="pop" id="pop" ref={ref} style={style} role="dialog" aria-label={p.id + ' · ' + core.fullName(s)} onKeyDown={onKeyDown}>
      <div className="t" id="popTitle">{p.id}  ·  <span className="who"><Who id={s} /></span></div>
      <div className="opts">
        <button data-g="0" onClick={() => core.popGrade('0')}><span className="dot" style={{ background: '#fff' }}></span>Not done</button>
        <button data-g="dco" onClick={() => core.popGrade('dco')}><span className="dot" style={{ background: '#000' }}></span>DCO</button>
        <button data-g="dpco" onClick={() => core.popGrade('dpco')}><span className="dot" style={{ background: 'var(--dpco)' }}></span>DPCO</button>
        <button data-g="marg" onClick={() => core.popGrade('marg')}><span className="dot" style={{ background: 'var(--marg)' }}></span>Marginal</button>
        <button data-g="na" onClick={() => core.popGrade('na')}><span className="dot" style={{ background: 'var(--na)' }}></span>N.A.</button>
        <button onClick={() => core.popGrade('cancel')}>Close</button>
      </div>
      <PopDoneRow s={s} id={p.id} />
      <PopFails s={s} id={p.id} />
      <div id="popInfo" style={{ marginTop: 8, borderTop: '1px dashed var(--line)', paddingTop: 8, fontSize: 12 }} dangerouslySetInnerHTML={{ __html: core.infoHtml(p.id) }} />
      <button className="sm" id="popEditInfo" style={{ marginTop: 6, width: '100%' }} onClick={() => { const id = p.id; core.closePop(true); core.openInfo(id); }}><PenGlyph /> Edit details</button>
    </div>
  );
}
