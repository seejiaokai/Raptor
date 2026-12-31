# The Tracker's typed and renamed students, as the documents described them until 31 Dec 26

Passages taken out whole when his D4900, D4901 and D4822 were built ([TRK-NO-TYPED-STUDENT], pull request 1109, chat 713). History: none of it
describes the app now.

## From `raptor-port/docs/ui-contracts.md`

  / removing / renaming students, courses and syllabi, event details

## From `raptor-port/docs/ui-contracts.md`

  dialog is the same `DlgModal`, now with a list section ABOVE the free-text
  box when the people bridge holds anyone: a heading "From the squadron

## From `raptor-port/docs/ui-contracts.md`

  match; a click picks. *[31 Dec 26, D4900: no student can be
  added by a typed name nor renamed in the Tracker — the typed adds below, and the pencil, go when [TRK-NO-TYPED-STUDENT]
  is built; until then they stand as described.]* **A callsign typed into the search that matches
  NOBODY, with "Or type a callsign" empty, is the name to add (D191, 25 Sep
  26):** the line under the search reads "Nobody on the roster matches “…”.
  OK adds them as a new crew member." while that is true, and OK — or Enter in
  the search — adds it as an unlinked student, exactly as if typed below. A
  name in the box below always wins (the line then makes no promise); a search
  that still matches someone adds nothing by itself. Pins: `tracker.test.tsx`
  (the four D191 tests); the walk `scripts/handpass/trk-add-race-walk.mjs`.
  A pick adds the person under their callsign
  (upper-cased, as every roster name is) and records the link; the free-text
  box below ("Or type a callsign") still adds an unlinked name exactly as
  before, so the old flow and the smoke suite's `#dlgInput` path are
  unchanged. With nobody in the bridge (a standalone Tracker) the dialog is
  byte-identical to the old prompt. A linked student's roster chip carries
  `.linked` (a small accent dot before the name) and the title "On the
  squadron roster as <callsign>". A course name containing a colon is refused
  with one message; since 13 Sep 26 a student, syllabus or chart name may carry
  one (a label, not a key — [TRK-CSID] §8). Pins: `tracker.test.tsx` (the live
  dialog render, order, narrowing, the linked chip, the refusal), the smoke
  suite (12 checks after the `addStudent` helper, incl. a real Export
  carrying `links`). Wiring: `docs/data-schema.md` §The person link.

## From `raptor-port/docs/ui-contracts.md`

  chart. A student given his callsign with the pencil on one chart and picked from the list on another is one man, and leaves
  both. (26 Dec 26, chat 599 — pins `src/tracker/gone-kept.test.ts`, `src/tracker/gone-random.test.ts`.) One road is left,
  until the build of D4900 removes it: his callsign typed in "+ Add" puts him on a chart until the next start.

## From `raptor-port/docs/data-schema.md`

when the student is added), `name` the typed callsign (a label; the pencil on
each Students-card chip renames it — `core.js:renameStudent`, 10 Sep 26,
everyone may, refused if another enrolment on the course holds that name; the id
and every id-keyed record are untouched), `pid` the Raptor `PEOPLE` id when the
student was picked off the roster.

## From `raptor-port/docs/data-schema.md`

`lulls:<id>`, `last:<id>`, and `lastStudent` holds an id. The same name on
two syllabi of one course is ONE enrolment (pace and lulls are per course).

## From `raptor-port/docs/data-schema.md`

entry as `pid` since 10 Sep 26. Picking the same person again, or typing a
name already on the course, lands on the existing enrolment (a pid that
already belongs to a differently named entry, or a name already linked to
another person, is refused with a message).

## From `raptor-port/docs/data-schema.md`

with them — only after a yes; the file's students are matched to the
enrolments the course already has, by the enrolment's own id, then by person
id, then by name, so the store's id wins, each keeps one name on every chart,
and a student it does not carry keeps their place — `ids.js reconcileIds`,
10 Sep 26, 31 Dec 26).

## From `raptor-port/docs/data-model.md`

| `personId` | ref Person | yes at target | the link. Nullable during migration only — an unlinked student exists today and imports with null (D4900, 31 Dec 26: none can be added by a typed name, and who a student is comes from this id alone — filed as [TRK-NO-TYPED-STUDENT]).

## From `raptor-port/docs/data-model.md`

| `studentName` | string | yes | the typed callsign; today the key, from here a display attribute |

## From `raptor-port/docs/data-model.md`

migration key); `studentName` is `name`; `personId` is `pid` (null where
the student was typed).

## From `raptor-port/docs/tracker/known-gaps.md`

> `Student callsign:` prompt with nobody to offer (Raptor's roster offers aircrew only, so a store whose one person is
> ground crew hands over nobody);

## From `raptor-port/docs/tracker/known-gaps.md`

>   picking one adds an entry `{ id, name, pid }` under their callsign (the
>   9 Sep 26 `v3:links` record is folded into `pid` by the once-per-course
>   migration and gone). A typed name still adds an unlinked student *[31 Dec 26, D4900: no student can be
>   added by a typed name nor renamed here; he is known by his fixed id in the app — filed as [TRK-NO-TYPED-STUDENT], to build]* — and with NO
>   roster handed over the dialog IS the old `Student callsign:` prompt, byte
>   for byte (kept since D1538 because Raptor can hand over nobody — aircrew only).
>   **That was the standalone rule** (owner, 9 Sep 26 — retired by D1538): the Tracker
>   goes back out to `seejiaokai/Tracker` one day, where a student is created
>   by typing a name and nothing feeds `people.js`; the picker, the link and
>   the `by` stamp exist only where Raptor hands people over, and everything
>   Raptor-specific about `+ Add` is the one `people.length` branch in
>   `core.js addStudent` (pinned in `tracker.test.tsx`).

## From `raptor-port/docs/tracker/known-gaps.md`

>   name is a label (renamed by the pencil on each chip, `renameStudent`, id
>   and records untouched — 10 Sep 26) and may contain a colon.

## From `raptor-port/docs/tracker/known-gaps.md`

>   flows back to Raptor yet (no pucks, no quals) — `pid` is the hook for
>   that.

## From `raptor-port/docs/tracker/known-gaps.md`

>   has (bug-check, 10 Sep 26 — `ids.js reconcileIds`):** by the enrolment's
>   own id first, then by person id, then by name (31 Dec 26) — the store's id wins, the file's label rides onto every
>   chart, a link the store knows is kept

## From `raptor-port/docs/tracker/known-gaps.md`

>   two ids. Two different people under one callsign (both linked, to
>   different people) are still not merged.

## From `raptor-port/docs/feature-impact.md`

and a pick lands an enrolment entry `{ id, name, pid }` (students are keyed by that opaque id since 10 Sep 26

## From `.claude/rules/seams/tracker.md`

`v3:links` record is gone (folded into `pid` by `migrateIds`, once per course,
resumable and read-back-verified — `app/ids.js` is the one converter, shared
with Import). Same person or same name on the course = the same enrolment
(`findEnrolment`, course-wide, hidden charts included).

## From `.claude/rules/seams/tracker.md`

A student name is a label and may carry one. The
pencil on each Students-card chip renames that
label (`core.js:renameStudent`, 10 Sep 26 — everyone may, like + Add and
Remove; refuses a name another enrolment on the course already holds; the id
and every id-keyed record are untouched).

## From `.claude/rules/seams/tracker.md`

`nameOf`/`byName`/`pidOf`/`linkedPerson` read the entry

## From `.claude/rules/seams/tracker.md`

a course (the Students card's `+ Add` lists the roster above the free-text box)

## From `.claude/rules/seams/tracker.md`

With
nobody on the roster to offer, + Add is still the plain "Student callsign:" box (pinned in `tracker.test.tsx`) until [TRK-NO-TYPED-STUDENT] removes it, and the pencil on a student's chip with it: a student is one of the app's people, by his fixed id (D4900).

## From `.claude/rules/decisions/tracker.md`

- To build (`[TRK-NO-TYPED-STUDENT]`): + Add loses its "Or type a callsign" box, a search matching nobody adds nothing, with nobody on the roster to offer it adds nobody; the pencil beside a student's name goes for everyone, a course's and a chart's stay (the agent's reading). Until then the app still adds a typed name, linked to nobody, and still renames a student; neither is kept or extended (the agent's reading) [D4900].

## From `.claude/rules/decisions/tracker.md`

- The Edit events button and its window of code go now, before that list is ready (the button comes back to open it), and Import is mended with them: neither a typing slip nor a bad file can leave the app blank. Until then a new event goes last in the order. Not built: [TRK-EVENTS-LIST-UNCHECKED] [D4822].
