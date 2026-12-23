# Security read — Admin → Display "Squadron colours" (BL2)

read an exported copy of 54edf78f4 (D:/wt/c299-read, the change as BL2-CHANGE.diff). Read only: READ-ME-FIRST.md,
READ-BRIEF.md, the diff, and the source it touches or calls. No walk report or other reader's report opened. No file
in the copy changed. No proof test was run: the copy has no installed packages (no node_modules), so every conclusion
below is from reading the code paths end to end; the proof folder is empty.

## Verdict

**No finding.** Every route I could trace that writes `settings/sqncol:<pid>` is judged by the gate, which accepts
only the signed-in person's own row, only under `display.colours`, only a non-null object whose every key is a squadron
in the store and every value `#RRGGBB`. Nobody else's colours are read for, or drawn on, another person's screen.
Nothing typed or picked reaches the page as markup.

## (1) Who may WRITE a colour row

Rule (docs/data-model.md §11 SquadronColours): one's own row only, every role, by `display.colours`, never removed,
squadrons of the store, each a colour, never an Undo step.

Two independent layers, both checked:

- **Command gate, by type** — `state/perms.ts cmdAuthorize` → `COMMAND_OPS['display.colours'] = op(T.sqncol, 'U',
  'required')`; `PERMS[SquadronColours] = row(cell('', 'C R U'), cell('', 'C R U'))` — no "all" rights for admin or
  member, only "own", and `'required'` means the command's meta owner must equal the actor's own person
  (`opAllows`/`owners(meta)`). The app's two writers (`state/displaycolours.ts saveSquadronColour`,
  `resetSquadronColour`) pass `{ owner: me() }`. Not in ADMIN_ONLY/MASTER_ONLY, so a master admin has nothing extra.
  `off` refused; system actor passes this layer but is refused by the next.
- **Commit gate, by what was actually changed** — `state/perms.ts sqnColRowViolation`, called from `ownershipChecks`
  BEFORE every role's early return (line ~5253), run through `ownershipViolation`, which `state/store.ts wireStore`
  installs as a HARD invariant (`member-writes-own`); `command/commit.ts runPipeline` phase 5 runs
  `checkHardInvariants` for every origin (user, projection, restore, seed, remote) and rolls the whole command back on
  a breach. For any change whose id starts `sqncol:` it refuses unless: `env.type === 'display.colours'`, actor present,
  not `system`, `personId` not null, and `c.id === 'sqncol:' + actor.personId`. Then: a `delete` or a null `after` →
  "removed"; not a plain object, an array, any key not a unit id in the store (`unitRowsBefore([])`), any value failing
  `isHexColour` (`/^#[0-9a-fA-F]{6}$/`, anchored) → "will not read". The member branch further down
  (`case 'settings'`, line ~5470) repeats the own-row check for a member.

Each case asked in the brief:

| Case | Result |
|---|---|
| Admin / master admin writes another man's row by `display.colours` | refused twice: meta owner ≠ actor (cmdAuthorize), id ≠ own (sqnColRowViolation) |
| Own row written under any other command type (e.g. `bell.squadrons`, `inputs.write`) | refused — type must be `display.colours` |
| The app itself (system actor, a projection, the posting pass) | refused — `a.role === 'system'` |
| A squadron not in the store | refused ("will not read"); the app's writers also drop keys of squadrons since undone away before saving, so a stale key never blocks his own next Save |
| A malformed colour (`green`, `#12345`, `#1234567`, a number, an array) | refused — anchored 6-hex regex, typeof string |
| A huge object | bounded: keys must be store squadron ids, values exactly 7 chars; `__proto__`/`constructor` keys are not unit ids → refused |
| Remove the row (delete op, or put of null) | refused; an empty `{}` is allowed (Reset of his last colour), which is his own and matches the row's "never removed" wording |
| A bare `store.set('sqncol:…')` outside a command (a deferred effect, a listener, a begin hook) | throws — `state/people-settings-commit.ts` write hook: `'sqncol:'` is in `SETTINGS_ROW_PREFIXES`, and `!own && SETTINGS_ROW_PREFIXES.some(...)` refuses ("written only by its own command") |
| Written from inside some other settings command's body | the write is "own" to that command, so it reaches the gate — and the gate refuses it by type |

Routes checked for whether the gate is asked:

- **Save / Reset** — both through `commitSettingsIntent('display.colours', …)` → `commit()` → full pipeline. Asked.
- **Load / boot** — nothing writes the row at load: no loader was added (`ModuleLoaders` unchanged), and the readers
  (`state/sqncolour.ts savedColours`, `colourOf`) only `store.get` and validate each value again on read. No seed writes
  `sqncol:` (grep of src finds it only in the change's own files).
- **Undo / Redo replay** — `display.colours` is in `undo/timeline.ts NOT_STEPS`, so never recorded and never replayed;
  no other command can carry a `sqncol:` change (the gate refuses any other type), so no recorded step holds one. And
  `sqnColRowViolation` does not consult `restoreVouched`/`judgedElsewhere`, so even a forged "restore" envelope is held
  to the same own-row rule.
- **A refused command's rollback** — `restoreSettings` puts the snapshot back raw; it can only restore what was already
  stored, never introduce another person's row.
- **Another tab's storage** — the app has no `storage` event listener and no BroadcastChannel (grep of src), so there is
  no cross-tab sync route that writes the row. Each tab writes only `sqncol:<its signed-in pid>`.
- **Another device (`origin: 'remote'`)** — no source raises one today. When one exists, the check applies to it as to
  any envelope (it does not skip `judgedElsewhere`, exactly as `bellSqnRowViolation` does not).
- **Wholesale removal** — no command deletes per-person settings rows (person delete, unit removal, Admin → Data clears
  do not touch `sqncol:`), so nothing that should run is refused by the new "never removed" rule.

## (2) Who may SEE the entry and the page, and whose colours

- **A member** — `ui/AdminPage.tsx` returns the "Admin tools are for schedulers" card before any category or panel is
  built (`isAdmin()`); `DisplayPanel` is never mounted. His bell's colours come only from `colourOf(<his own pid>, …)`.
- **The member view of an admin / master admin** — `isAdmin()` reads the role in force, so the same deny card.
- **A one-squadron admin (Kestrel), or an admin holding View only** — `bellSquadrons` lists his home and squadrons whose
  admin lines reach him (master admin all; Plan holder his Plan squadrons; View never), so one squadron →
  `displayHasSection` false → `catsFor` leaves Display out, `#admDisplay` is not rendered, and a stale `cat === 'display'`
  falls back to Users (`cats.find(...) || cats[0]`).
- **A pending / switched-off session** — `App.tsx` shows the access screen; `me()` is null for those roles, so
  `displaySquadrons(null)` is empty and both writers return false before any commit.
- **One person's colours on another's screen** — every caller of the colour reader passes the viewer's own pid:
  `ui/topbits.tsx` `SqnBox` and `BellShowRow` (pid = `me()` in `BellList`/`BellPreview`), `ui/DisplayPanel.tsx` (pid =
  `me()`, and `null` for the starting colour). `savedColours` has no other caller. `me()` is the signed-in person, never
  the person in view. The other two `colourOf` hits in src (`inputcard-model.ts`, `inputscal-model.ts`) are a different
  function of the same name, on an input type.
- **An unsaved slide carried to the next person** — Logout replaces the whole tree with the sign-in screen and reloads
  the page (`ui/logout.ts`), so `DisplayPanel`'s state cannot survive to another person; a same-person access refresh
  keeps it, and the open squadron closes if it leaves his list (`openUnit` filter).
- **The preview** — `BellPreview` lists `noticesFor(me())`, his own lines, the same source as his bell; marked `inert`
  (React 19.2, which emits the attribute), so its Show buttons cannot be pressed; even if one were, it writes only his
  own `bellsqn:` row.
- **The change log** — a Save adds a `ChangeBatch` row naming `settings/sqncol:<pid>` and `put` (`state/changebatch.ts
  sealer`: table, key, op — never values). So no one's colours are exposed; it shows only that a person changed his own
  colours, the same as the bell's Show switch already does. `state/changelines.ts` writes no history line for a
  settings row of this kind.

## (3) Anything typed or picked reaching the page as markup

- The only input is two `<input type="range">`s; their values go through `Number(...)`, then `hexOfHsl` (clamped hue,
  strength, lightness → `#RRGGBB`). No free text.
- Every colour put in a style passes through `isHexColour` on read (`savedColours`, `colourOf`'s `over`) or is the
  slider's own `hexOfHsl` output; `cssRgb` gives three numbers. They reach the DOM only as React `style` values
  (`--sqc`, `--track`, `--thumb`, `background`), never as markup, so a bad value can only fail to paint.
- Squadron numbers, ids and the panel's words are React text and attributes (escaped). No `dangerouslySetInnerHTML`,
  `innerHTML` or string HTML anywhere in the changed files.
- Refusal messages embed the row id; they are text, not markup.

## Explicit negatives

- I checked whether any role (member, admin, master admin, the app) can write another person's `sqncol:` row by any
  door the app has (Save, Reset, a deferred effect, a listener, another settings command, Undo/Redo, rollback, load,
  seed, another tab) and found none.
- I checked the row's shape rules (store squadrons only, `#RRGGBB` only, object only, no removal, bounded size,
  prototype keys) and found them all enforced at the commit gate for every origin.
- I checked that the gate is asked before every role's early return and is a hard invariant run for every origin, and
  found it is.
- I checked who sees the Display entry and page (member, member view, one-squadron admin, View holder, Plan holder,
  master admin, pending) and found each matches the rule.
- I checked every reader of saved colours for a pid other than the viewer's and found none.
- I checked for an unsaved slide surviving a sign-out and found none (the tree is unmounted and the page reloaded).
- I checked for markup injection from the sliders, the stored row and the squadron numbers and found none.

## Notes, not findings (for the database step)

- N1. The gate accepts a colour for any squadron in the store, not only those his bell can show. That is what §11's
  row says ("its squadrons those of the store") and it affects only his own screen; no change asked.
- N2. "R own" holds only at the server: in this per-browser stand-in any page code can `store.get` any person's row, as
  with every other per-person row (`bellsqn:`, `lwseen:`). The server's read rule must be own-only, as §11 states.
- N3. When another device's changes arrive (`origin: 'remote'`), the squadron check reads THIS browser's squadron list,
  so a row naming a squadron not yet arrived here would be refused — the same as `bellSqnRowViolation`. A sync-order
  matter for the database step, not a hole.

## Outside my scope, seen in passing (one line, filed not fixed)

- `docs/ui-contracts.md` (line ~5494, the Admin → Display paragraph) still says "**Not built, his answers first
  (D2611):** Reset" although Reset is built in this change (D3359, `resetSquadronColour`, V44). The document is now
  untrue on that point.
