import React, { useRef, useState } from 'react';
import { SrchGlyph } from './Glyphs.jsx';
import * as core from '../app/core.js';
import { useTrkWindow } from './useTrkWindow.js';
import { groupByCategory, filterEvents } from '../app/eventOrder.js';
import { isComposing } from './keys.js';
import { useStands } from '../../ui/sheetfocus';
import { useTrkFormCount } from './formcount.js';

/* Compact in-place editor for one row of the Show All list — same five fields as the
   pop-up editor, so there is no need to open a modal on top of this panel.
   A FORM OF FIVE BOXES, as the pop-up's (his D3349, D3613: "every window or row he fills in"; the read of 23 Dec 26, F1): with two of them
   changed, every way out but its own Cancel and Save asks "Discard what you typed?" first: Escape, the list's Close and its shade, another
   row's Edit, and the app's own doors. Until then each threw the row's words away unasked. */
function SaEdit({ id, onDone }) {
  const init = core.infoFor(id);
  const [v, setV] = useState({
    name: init.name || '', fmt: init.fmt || '', hrs: init.hrs || '',
    crew: init.crew || '', pre: init.pre || '',
  });
  const now = [v.name, v.fmt, v.hrs, v.crew, v.pre];
  const [opened] = useState(now);
  useTrkFormCount('showAllOpen', now, opened);
  const set = k => e => setV(s => ({ ...s, [k]: e.target.value }));
  const save = async () => { await core.saveInfoFor(id, v); onDone(); };
  /* the doc's wording back in the boxes, nothing saved until Save; no button
     where there is no document (a ball the user made) — [HUMAN-RETEST] w3-F4,
     the same as the details window */
  const hasDoc = core.hasDocInfo(id);
  const reset = () => {
    const d = core.docInfoFor(id);
    setV({ name: d.name || '', fmt: d.fmt || '', hrs: d.hrs || '', crew: d.crew || '', pre: d.pre || '' });
  };
  /* Prerequisites is a free-text override; left blank the row falls back to the chart
     links, so show those as the placeholder rather than a generic example. */
  const chartPre = ((core.byid[id] || {}).prereqs || []).join(', ');
  /* Esc backs out without saving, the row brought into view first where a question will hang on it; Ctrl/Cmd+Enter saves from any field */
  const box = useRef(null);
  useStands(box, true, () => { box.current?.scrollIntoView?.({ block: 'nearest' }); core.closeAsking('showAllOpen', null, onDone); }, { inPlace: true });
  const onKey = e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isComposing(e)) { e.preventDefault(); save(); }
  };
  return (
    /* (its label is the name the question calls it by, as the pop-up's heading is: ui/guard.ts discardName) */
    <div className="saedit" ref={box} aria-label={id + ' — details'} onKeyDown={onKey}>
      {/* eslint-disable-next-line react-doctor/no-autofocus -- not on a page load: the editor opens because Edit was pressed, and the keyboard goes into it (design guide §2) */}
      <label>Name<input value={v.name} onChange={set('name')} autoFocus /></label>
      <label>Type / format<input value={v.fmt} onChange={set('fmt')} placeholder={core.FMT_HINT} /></label>
      <label>Hours<input value={v.hrs} onChange={set('hrs')} placeholder="e.g. 1.5 Hrs" /></label>
      <label>Crew<textarea rows={2} value={v.crew} onChange={set('crew')} placeholder="e.g. UP/UW, IP/IW/FSI" /></label>
      <label className="full">Prerequisites<textarea rows={2} value={v.pre} onChange={set('pre')} placeholder={chartPre ? 'from the chart: ' + chartPre : 'e.g. AVI-02, AVI-03, AVI-04'} /></label>
      <div className="saedit-btns">
        {hasDoc ? <button className="sm" title="Put the source document's wording back in the boxes — Save keeps it, Cancel doesn't" onClick={reset}>Reset to doc</button> : null}
        <button className="sm" onClick={onDone}>Cancel</button>
        <button className="sm primary" onClick={save}>Save</button>
      </div>
    </div>
  );
}

export default function ShowAllPanel() {
  useTrkWindow('showAllPanel');
  const [q, setQ] = useState('');
  const [editId, setEditId] = useState(null);
  /* closed with a row open: opened again, the list shows its rows, none being edited */
  if (!core.showAllOpen) { if (editId) setEditId(null); return null; }
  const leave = () => core.leaveForm('showAllOpen', document.getElementById('saClose'));
  /* Grouped by event code and numbered in order, so the list reads ST-01,
     ST-02 … and a search for "ST" returns that family on its own. */
  /* The label is in here because seven balls print something other than their
     id — AVI-12 shows AVI-12A/B, NAAR shows NAAR-1 — and searching for what is
     printed on the chart found nothing. */
  const rowText = e => {
    const d = core.infoFor(e.id);
    return e.id + ' ' + (e.label || '') + ' ' + (d.name || '') + ' ' + (d.crew || '') + ' ' + (d.pre || '');
  };
  let shown = filterEvents(core.SYL, q, rowText);
  /* never filter away the row being edited — it would bin what has been typed */
  if (editId && !shown.some(e => e.id === editId)) {
    const cur = core.SYL.find(e => e.id === editId);
    if (cur) shown = shown.concat([cur]);
  }
  const blocks = [];
  groupByCategory(shown).forEach(({ cat, events: evs }) => {
    blocks.push(
      <React.Fragment key={cat}>
        <div className="saphase">{cat}</div>
        {evs.map(e => {
          const d = core.infoFor(e.id);
          const pv = core.preText(e.id);
          const editing = editId === e.id;
          return (
            <div className={'sarow' + (editing ? ' editing' : '')} key={e.id}>
              <span className="sdot" style={{ background: core.TYPE_COLOR[e.type] || '#888' }}></span>
              <div>
                <span className="sid">{e.id}</span> <span className="snm">{d.name || ''}</span>
                {/* Show All was the only surface carrying human-readable event
                    names and the only one that could not say whether the event
                    was done — so naming an event and checking it meant two
                    different screens. Shows the crew member the header is on. */}
                {core.active ? (() => {
                  const g = core.gradeOf(core.active, e.id);
                  const label = { dco: 'DCO', dpco: 'DPCO', marg: 'Marginal', na: 'N.A.' }[g];
                  return <span className={'sst' + (label ? '' : ' undone')}
                    style={label ? { background: core.GRADE_FILL[g], color: g === 'dco' ? '#fff' : 'var(--bg)' } : undefined}
                    title={`${core.fullName(core.active)}: ${label || 'not done'}`}>{label || 'not done'}</span>;
                })() : null}
                {editing ? <SaEdit key={e.id} id={e.id} onDone={() => setEditId(was => (was === e.id ? null : was))} /> : (
                  <div className="smeta">
                    {(d.fmt || d.hrs) ? <><b>Type:</b> {d.fmt || '—'}{d.hrs ? ' · ' + d.hrs : ''}<br /></> : null}
                    <b>Crew:</b> {d.crew ? d.crew : '—'}<br />
                    <b>Prerequisites:</b> {pv ? pv : '—'}
                  </div>
                )}
              </div>
              {editing ? null : <button className="sm sedit" onClick={ev => core.closeAsking('showAllOpen', ev.currentTarget, () => setEditId(e.id))}>Edit</button>}
            </div>
          );
        })}
      </React.Fragment>
    );
  });
  return (
    <>
      {/* role="presentation": the shade, not a control — a tap on it closes the list, as Escape does */}
      <div className="overlay" id="saOverlay" style={{ zIndex: 80, display: 'block' }} role="presentation" onClick={leave}></div>
      <div id="showAllPanel" className="on">
        <div className="sahd">
          {/* The tail is dropped on a phone, where it wrapped onto three lines
              and pushed the first event down to a third of the screen. */}
          <h2>All events<span className="satl"> — name, crew &amp; prerequisites</span></h2>
          {/* one search box (owner D1127): the app's line magnifier inside it */}
          <span className="findbox"><SrchGlyph /><input id="saSearch" placeholder="filter…" aria-label="Filter the events" style={{ width: 150 }} value={q} onChange={e => setQ(e.target.value)} /></span>
          <button id="saClose" onClick={leave}>Close</button>
        </div>
        <div id="saBody">{blocks.length ? blocks : <div className="mini">No matches.</div>}</div>
      </div>
    </>
  );
}
