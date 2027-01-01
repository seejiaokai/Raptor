// src/tracker/app/ids.js
/* ENROLMENT IDS (10 Sep 26, the stable-ids round). A student used to BE
   their typed name: the roster was a string array and the name was a segment
   of every storage key. Now a roster entry is { id, name, pid? } — an opaque
   id minted when the student is added, the name a label, the person id from
   Raptor's roster when they were picked off it — and every per-student record
   files under the id. This module is the ONE converter from the old shape to
   the new, pure (no storage, no core.js), so the once-per-course migration at
   load and the import of an older file cannot drift apart.
   Random rather than a counter so two browsers never mint the same id. */
export function mintId() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
export const isEntry = e => !!e && typeof e === 'object' && !Array.isArray(e) && typeof e.id === 'string' && !!e.id && typeof e.name === 'string';

/* One course's block in the file shape — { plan, bySyllabus: { syl: { roster,
   marks, dates } }, lulls, pace } — name-keyed in, id-keyed out. The same name
   on two syllabi is one student (pace and lulls are per course), so one map
   of name → id spans the block; an entry already an object keeps its id, and its
   name is a label alone (D4900): it lends that id to no bare name. `links` is the course's old
   { name: personId } map, folded into `pid`. Returns the new block and the
   name → id map (the caller moves the course-level keys the block does not
   carry: last-edit, lastStudent, the per-browser lastCrew pref). */
/* Own-property lookups only: a mark keyed "constructor" in a hand-edited file
   must read as a mark, never as Object.prototype's (review finding 5). */
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const conflict = msg => { throw new Error('The people in that file are inconsistent: ' + msg + ', so it has not been opened.'); };
export function upgradeCourseBlock(block, links) {
  const ids = Object.create(null);          // name → id, one per course
  const native = new Set(), bare = new Set();   // the ids of the entries, and the names that stand alone
  const src = block || {};
  const syls = src.bySyllabus || {};
  /* fileFormat.js refuses a bad file before anything is written; this module
     is the belt for a block that did NOT come through it — an import path, a
     hand-edited store. Pass 1 walks every syllabus's roster once, refusing a
     roster that is not a list, an empty name, an id twice on a list, a bare name
     twice on one, and a bare name that is another entry's id, before anything below mints an id or writes a key. */
  for (const syl of Object.keys(syls)) {
    const sv = syls[syl] || {};
    if (sv.roster != null && !Array.isArray(sv.roster)) conflict('the crew list for “' + syl + '” is not a list');
    const seenId = new Set(), seenNm = new Set();
    for (const e of (sv.roster || [])) {
      const nm = isEntry(e) ? e.name : (typeof e === 'string' ? e : null); if (nm == null) continue;
      if (nm === '') conflict('an empty name on “' + syl + '”');
      if (!isEntry(e)) { if (seenNm.has(nm)) conflict('“' + nm + '” twice on “' + syl + '”'); seenNm.add(nm); bare.add(nm); continue; }
      if (seenId.has(e.id)) conflict('id ' + e.id + ' twice on “' + syl + '”'); seenId.add(e.id);
      native.add(e.id);
    }
  }
  for (const id of native) if (bare.has(id)) conflict('id ' + id + ' is also a name');
  const idFor = name => has(ids, name) ? ids[name] : (ids[name] = mintId());
  /* re-key a map by the names that were legacy on THIS syllabus (or, for the
     course-level maps, on any syllabus); a key that is already an id — or a
     name nobody on a legacy roster carries — is left exactly as it is.
     Object.create(null): a genuine own key named "__proto__" (JSON.parse
     makes one a literal data property, not an accessor call) must land as
     data here too — assigning it into a plain {} would hit the inherited
     setter and silently reassign the prototype instead of writing the key.
     The final JSON round-trip below re-clones everything back to ordinary
     objects, so the null prototype never leaks out to the caller. */
  const rekey = (m, legacyNames) => { const o = Object.create(null); for (const k of Object.keys(m || {})) o[legacyNames.has(k) && has(ids, k) ? ids[k] : k] = m[k]; return o; };
  const legacyAll = new Set();
  const bySyllabus = Object.create(null); // same reasoning: a syllabus literally named "__proto__"
  for (const syl of Object.keys(syls)) {
    const sv = syls[syl] || {};
    const roster = [], legacyHere = new Set();
    for (const e of (sv.roster || [])) {
      if (isEntry(e)) { roster.push({ ...e }); continue; }
      if (typeof e !== 'string' || !e) continue;
      const entry = { id: idFor(e), name: e }; legacyHere.add(e); legacyAll.add(e);
      const pid = links && has(links, e) ? links[e] : null;
      if (typeof pid === 'string' && pid) entry.pid = pid;
      roster.push(entry);
    }
    bySyllabus[syl] = { ...sv, roster, marks: rekey(sv.marks, legacyHere), dates: rekey(sv.dates, legacyHere) };
  }
  const out = { ...src, bySyllabus, lulls: rekey(src.lulls, legacyAll), pace: rekey(src.pace, legacyAll) };
  // eslint-disable-next-line react-doctor/no-json-parse-stringify-clone -- the id converter's output is stored as is, so it must be exactly its JSON form: null-prototype maps made plain, undefined fields dropped, an odd value never a throw mid-import
  return { block: JSON.parse(JSON.stringify(out)), ids: Object.assign({}, ids) };
}

/* WHOSE RECORDS THEY ARE, ON IMPORT (his D4900, 31 Dec 26 — [TRK-NO-TYPED-STUDENT]). A student is one of the app's people by
   his person's fixed id; an enrolment id is only the key his records are filed under, and a file's is a reference inside that
   file. So the file's course and this one are indexed apart, and one map then moves each man's whole record: marks, dates,
   pace, lulls. The names have no vote: matched by name, a callsign given on to a new man gave him the first man's grades, and
   an honest backup was refused for a name that had moved.
   - A real student (his person known) takes his enrolment here, else a fresh one. The file's own key is kept only in a course
     that never held a record (`neverHeld`): anywhere else that key may have been another man's.
   - One linked to nobody (the demo's) keeps his key, and matches only one linked to nobody under that same key.
   REFUSED, nothing guessed: an id bound to two people or to a person on one chart alone, a person bound to two ids, in the
   file or here; and a file's unlinked student under a real man's key here.
   `existing` is every entry on every list of the course. */
const keySafe = id => /^[0-9a-z_-]+$/i.test(id) && !(id in Object.prototype);   /* it goes into a record's key */
function whoIsWho(rows, conflicts) {
  const ids = new Map(), people = new Map();
  for (const e of rows) {
    const pid = (isEntry(e) && e.pid) || null;
    if (!isEntry(e) || (ids.has(e.id) && ids.get(e.id) !== pid) || (pid && people.has(pid) && people.get(pid) !== e.id)) { conflicts.push(e); continue; }
    ids.set(e.id, pid); if (pid) people.set(pid, e.id);
  }
  return { ids, people };
}
export function reconcileIds(block, existing, neverHeld = false) {
  const src = block || {}, charts = Object.entries(src.bySyllabus || {}), conflicts = [];
  const here = whoIsWho(existing || [], conflicts), file = whoIsWho(charts.flatMap(([, b]) => (b || {}).roster || []), conflicts);
  const used = new Set([...here.ids.keys(), ...file.ids.keys()]), map = new Map();
  const fresh = () => { let id; do { id = mintId(); } while (used.has(id)); used.add(id); return id; };
  for (const [id, pid] of file.ids) {
    if (!pid && here.ids.get(id)) conflicts.push({ id });
    const keeps = keySafe(id) && (!pid || neverHeld);
    map.set(id, (pid && here.people.get(pid)) || (keeps ? id : fresh()));
  }
  const move = m => Object.fromEntries(Object.entries(m || {}).filter(([k]) => map.has(k)).map(([k, v]) => [map.get(k), v]));
  const bySyllabus = Object.fromEntries(charts.map(([syl, b]) => [syl, { ...b,
    roster: ((b || {}).roster || []).filter(isEntry).map(e => ({ ...e, id: map.get(e.id) || e.id })), marks: move((b || {}).marks), dates: move((b || {}).dates) }]));
  return { block: { ...src, bySyllabus, lulls: move(src.lulls), pace: move(src.pace) }, remapped: Object.fromEntries([...map].filter(([from, to]) => from !== to)), conflicts };
}
