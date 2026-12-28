> Not a walk: a design.
>
> This is the last sentence of the order: design it so that looking at a plan, or copying one, can take nobody's name.

**Copy of commit** `91b57c5a7733de7dd73a0053b70896a75621ee83`

**Recommendation — carry the record of who made each plan with the plan itself.** Keep the existing records of what each person changed. Replace the part that tries to work out afterwards which records belong to which plan.

The trial passed **154 tests**, including the supplied failure and an independent random comparison. No existing app or test file was changed.

## 1. For the owner

The fault keeps coming back because the app remembers the order in which people opened the plans and tries to work out afterwards who changed each one.  
Two plans can look exactly alike even though different people made them that way.  
I would have each plan keep its own record of who changed it and when, and give a copy the same record to start with.  
Someone who switches plans would get their name against the differences that plan already had when the day went out, while later work would keep its maker’s name and time.  
Where the record has gone, the list would say “earlier” and leave everyone else’s name alone.

## 2. The design

### Why this keeps coming back

I confirmed the host’s diagnosis. The underlying problem is larger than the first missing plan or the latest copy.

`onThisPlan` is reconstructing a branching history from a single chronological list. Its information about a plan transition is essentially a pair of reusable plan identifiers. It cannot reliably distinguish:

- Returning to an existing plan from creating a copy.
- Two different plans containing identical work.
- An old plan from another subsequently given its identifier.
- A plan returning with automatic changes from a different plan being installed.
- A change made on a plan from the act of bringing that change back into view.

`cameToNothing` establishes equality of content. **Equality of content establishes nothing about who made it.**

Here is the supplied failure reduced to its essentials.

| Sequence | Act | History currently chosen for B or its copy |
|---|---|---|
| E | Saber changes B | E |
| S1 | Hunter selects A | A’s history |
| S2 | Hunter returns to B | S2, E |
| C | Hunter copies B | E, S1, S2, C |

The third row gets the right answer because E is consulted ahead of S2 for the changed time. The fourth row reinstates the chronological history because C has an unseen destination. C changes no time, so S2 wins. Hunter takes Saber’s name.

The earlier repair to `planOf` supplied the missing source of the first copy. It could never establish the full ancestry of every further copy.

I also found two consequences beyond the reported example.

- A start time already different on B at publication, paired with an end time Saber subsequently changes, can become Hunter’s single time change when Hunter returns to B.
- An In-time line already different on B at publication, subsequently rewritten by Saber, can become Hunter’s after returning and copying.

The trial fixes both through the same rule.

### What I would keep

Each plan carries two small references.

| Reference | Meaning |
|---|---|
| `tip` | The latest record of actual work on this plan. Each record points to its predecessor. |
| `pick` | The history line of the genuine selection that brought this plan’s original differences into use. |

The live references sit alongside the live plan selection in the scheduler book. A parked plan keeps its references alongside its parked day and signatures.

An edit creates one new record pointing to the previous record. A copy inherits the two references. Subsequent work on the copy creates a new record pointing backwards to the inherited work. The original remains untouched.

No names or times are copied into a separate personal history. The existing history line remains the authority for both.

For example:

```text
Publication of B
       |
    Saber 09:00   changes start
       |
       +----------------------+
       |                      |
       B                      C copied by Hunter
       |                      |
       |                   Hex 11:00 changes end
       |                      |
  Saber 09:00          Saber 09:00 and Hex 11:00
```

Hunter’s copy remains in ordinary History. It contributes no maker to the pending list.

This is a deliberate middle course between the two designs in the order.

| Approach | Assessment |
|---|---|
| Reconstruct the plans by replaying every act | Reject. The transitions do not establish ancestry, especially after deletion, reuse and missing history. |
| Keep a complete table of makers on every plan | Possible, but duplicates the difficult matching of people, repeated lines, orders and grouped changes. It also needs a separate answer when historical evidence expires. |
| **Carry references to the plan’s own work** | **Choose.** Copies share earlier work, subsequent edits separate naturally, and the existing matching of changes survives. |

### Exact record shapes

These are the proposed production types. The working trial uses these shapes through its test-only loader.

```ts
type MakerHead = {
  tip: string
  pick?: string
}

type Link = [id: string, previous: string]

type Delta = {
  at?: Record<string, [was: string, now: string]>
  of?: Record<string, ListDid>
}

type Prior = Delta & {
  link: Link
  step: string
  t: number
}

type DayDid = Delta & {
  link?: Link
  pick?: string
  auto?: 1
  prior?: Prior[]
}

type Start = {
  version: string
  plans: {
    link: Link
    base: Delta
  }[]
}

type MakerFields = {
  makers?: Record<number, MakerHead>
}

type DraftMakerFields = {
  mk?: MakerHead
}

type SnapshotMakerFields = {
  mk?: Record<number, MakerHead>
}

type HistoryMakerFields = {
  did?: Record<string, DayDid>
  starts?: Record<string, Start>
}
```

`ListDid` stays exactly as it is today.

`MakerFields` extends `Sched`, `DraftMakerFields` extends `DayDraft`, `SnapshotMakerFields` extends `SchedFields`, and `HistoryMakerFields` supplies the corresponding fields of `ELogRow`.

The identifiers come from the existing opaque identifier generator, using `newId('m')`. An empty predecessor means no earlier evidence is available. An identifier never comes from a plan name, a `dr` number, a document version number or the content of a box.

The existing `pid`, `who`, `t`, `step` and `seq` on a history line supply its maker and time. `prior` is for work already saved by the same person that has yet to acquire its history line. It preserves the original step and clock.

There is no new stored collection.

### How the records are made

I would put the decision at the scheduler command’s existing before-and-after boundary. The board menu, the alternative-plan window and the version banner continue to perform their present operations.

The principal functions are:

```ts
function advance(
  beforeBook: DayBook,
  sched: Sched,
  di: number,
  before: Day,
  after: Day
): (DayDid & { start?: Start }) | null

function stamp(
  env: CommitEnvelope,
  records: Map<string, RecordEntry>,
  qualifiedWeek: string,
  week: string,
  days: Day[],
  sched: Sched
): void

function staged(
  env: CommitEnvelope
): Map<string, DayDid & { start?: Start }> | undefined

function savedDelta(
  before: Day,
  after: Day,
  di: number
): Delta | null

function path(
  rows: readonly ELogRow[],
  iso: string,
  version: string,
  live: MakerHead | undefined,
  active: (row: ELogRow) => boolean
): { acts: Act<Source | null>[]; complete: boolean }
```

`DayBook` means the existing per-day scheduler book record, extended with `mk`. `Source` is an existing history row with an optional, temporary `baseOnly` flag.

**Publication.** Make a fresh starting record for every plan. Its `base` is the difference between that one issued day and the plan as it stands at publication. The live plan’s starting difference is empty. Each starting record points backwards to that plan’s previous work, so withdrawing an amendment can recover it.

The starting records go on the existing publication history line, in `starts`. Publication itself acquires no maker for an outstanding difference.

**Ordinary edit.** Compare the day before and after the command with today’s `whatChanged`. If it has a visible effect, give the effect a new link and advance only the live `tip`. Leave `pick` alone.

**First copy.** The old live day becomes the first parked plan. Give it the old live references. Give the newly selected copy those same references. Create no selection attribution.

**Subsequent copy.** Stow the existing references with the outgoing plan. Give the new plan identical references. Create no selection attribution.

**Switch.** Stow the outgoing references. Restore the incoming plan’s own `tip`. Replace its `pick` with a fresh reference to this selection. Compare the incoming parked day with the day actually installed, separately from the outgoing day.

An automatic adjustment on installation gets a record with `auto: 1`. It can invalidate an old answer without falsely naming the person who switched. Evidence about the responsible input, deletion or posting remains available through its existing route.

**Rename and deletion.** Neither creates work. Deleting a parked plan drops its references with it. Collapsing to one plan retains the live references even though the scheduler clears its plan identifiers.

**Loading a version.** The current plan stays selected. Compare its working day before and after the load as an ordinary real change by the loader.

**Withdrawal.** Keep the chain. Read backwards through the withdrawn publication until reaching the publication now in force. Work since that earlier publication is visible again, under its original makers.

**Traffic.** There are two distinct cases. If the words were saved earlier, retain their original step and time in `prior`. If the switch is the first save, compare the command’s old live day with the outgoing day actually parked, before considering the incoming plan. Never describe the passage from the outgoing plan to the incoming plan as typing.

A production implementation must abandon an outstanding attribution if the person, squadron or uninterrupted ownership of that work cannot be established.

### The deciding code

The full running version is in [the trial implementation](raptor-port/scratch-read/trail.ts). The following is the central reader with the production types made explicit.

```ts
type Source = ELogRow & { baseOnly?: true }

type Node = {
  prev: string
  row: ELogRow
  delta: Delta
  version?: string
  auto?: 1
}

function path(
  rows: readonly ELogRow[],
  iso: string,
  version: string,
  live: MakerHead | undefined,
  active: (r: ELogRow) => boolean
): { acts: Act<Source | null>[]; complete: boolean } {
  const nodes = new Map<string, Node | null>()
  const picks = new Map<string, ELogRow | null>()

  function insert(id: string, node: Node) {
    nodes.set(id, nodes.has(id) ? null : node)
  }

  for (const row of rows) {
    const d = row.did?.[iso]
    const start = row.starts?.[iso]

    for (const p of d?.prior ?? []) {
      const original = { ...row, step: p.step, t: p.t }
      if (active(original)) {
        insert(p.link[0], {
          prev: p.link[1],
          row: original,
          delta: p
        })
      }
    }

    if (!active(row)) continue

    for (const p of start?.plans ?? []) {
      insert(p.link[0], {
        prev: p.link[1],
        row,
        delta: p.base,
        version: start!.version
      })
    }

    if (d?.pick) {
      picks.set(d.pick, picks.has(d.pick) ? null : row)
    }

    if (d?.link) {
      insert(d.link[0], {
        prev: d.link[1],
        row,
        delta: d,
        auto: d.auto
      })
    }
  }

  const selected = live?.pick
    ? picks.get(live.pick)
    : undefined

  const out: Act<Source | null>[] = []
  const seen = new Set<string>()
  let complete = false

  for (let id = live?.tip ?? ''; id && !seen.has(id);) {
    seen.add(id)
    const node = nodes.get(id)
    if (!node) break

    if (node.version === version) {
      complete = true

      if (selected) {
        out.push({
          by: { ...selected, baseOnly: true },
          did: node.delta
        })
      } else if (node.delta.at || node.delta.of) {
        complete = false
      }

      break
    }

    if (!node.version) {
      out.push({
        by: node.auto ? null : node.row,
        did: node.delta
      })
    }

    id = node.prev
  }

  return { acts: out.reverse(), complete }
}
```

The input to this function is already restricted to the squadron in view. The records have passed validation. `active` is the existing test of whether an act still stands after Undo and Redo.

**The important ordering rule** is that the switch supplies the starting differences only. All real work on the plan follows those starting differences in the logical order used to determine ownership, regardless of the switch’s clock.

In `handsOf`, remove the reconstruction entirely.

```ts
const acts = all

const newest = (hands: Hand[]): Hand =>
  hands.includes(null)
    ? null
    : hands.reduce<Hand>(
        (a, b) =>
          a == null ? b :
          b == null ? a :
          a > b ? a : b,
        undefined
      )
```

For a grouped change assembled outside `handsOf`, including a person’s move, exclude the starting selection when an actual subsequent maker is available.

```ts
function newest(
  rows: Array<Source | null | undefined>
): Source | null {
  const actual = rows.filter(
    (r): r is Source => !!r && !r.baseOnly
  )
  const candidates = actual.length ? actual : rows

  let best: Source | null = null
  for (const r of candidates) {
    if (r && (!best || r.t > best.t ||
        (r.t === best.t && r.seq > best.seq))) {
      best = r
    }
  }
  return best
}
```

Keep the existing handling of unknown contributions before combining known ones.

This distinction fixed the paired start/end example. Hunter’s more recent selection can explain the start that B already had. Saber’s actual edit explains the later end. The existing one-line time change belongs to Saber.

The final list continues sorting by the time of the selected maker. Logical order determines **whose** work stands. The actual clock determines **where** it appears.

### What changes and what stays

| Area | Treatment |
|---|---|
| `engine/waiting.ts` | Remove `DayDid.plan`, `onThisPlan`, `cameToNothing` and the chronological index comparison. Keep the existing matching of boxes, parts, people, repeated entries and orders. |
| `state/changelines.ts` | Remove `UNTOLD.plan` and `planOf`. Carry the staged effects and original deferred steps through `takeIn` and `elogDidNow`. Keep day-wide warnings separate. |
| `engine/editlog.ts` | Extend `ELogRow`, `push` and `didIn` for typed links, publication starts, selection references and deferred work. Reject invalid or incomplete shapes. |
| `state/sched-commit.ts` | Stage the references before the command’s final snapshot, using its original scheduler records. Repeated saves within one command reuse an unchanged comparison. Add the book-field mapping. |
| `engine/schema.ts`, `state/history.ts`, `state/weekrows.ts`, `state/store.ts`, `engine/publish.ts` | Carry, restore, split, join and reset the references alongside existing plan state. |
| `ui/pendlist.ts` | Supply the chosen chain to `handsOf`, preserve independent input evidence, and prevent an incomplete chain from authorising a speculative posting fallback. |
| `engine/drafts.ts`, `ui/board.ts`, `ui/DraftsModal.tsx`, `ui/interactions.ts` | Keep the present operations and visible behaviour. The shared command boundary observes the actual result of each operation. |
| `testing/record-rule.ts` | Extend the check to cover publication starts, selections, inherited references and valid predecessors, including commands that change only the book. |

The staging map is temporary, keyed by the command envelope. It has no persistence, is consumed at release, and cannot independently retain a plan’s history.

No `MakerHead` belongs inside the canonical `Day`, an issued document, a template, a signature digest or a permission decision.

## 3. Every road traced

For these traces, a **base difference** means one already on that particular plan when the current document went out.

| Road | Who appears and why |
|---|---|
| Switch | Hunter for B’s base differences, each actual later editor for their own surviving work. |
| Switch and back | Saber’s work on B remains Saber’s because B’s `tip` is restored. |
| One person switches, another returns | Hex for the returned plan’s base differences, Saber for Saber’s later work. |
| First `+ Alt Plan` | Both newly named plans inherit the previously unnamed live day’s references. Nobody gains a name. |
| `+ Alt Plan` after a look | The returned plan’s own references are copied, so the discarded switch cannot reappear. |
| Two copies running | Both inherit the same earlier work. Neither copier receives it. |
| Copy A after B was changed | Only A’s work is inherited. B’s edits cannot enter A’s chain. |
| Change the copy, return to the original | Hunter’s new record is reachable only from the copy. The original shows its previous makers. |
| Same change on two plans by two people | Saber on B and Hunter on A, even if the two displayed values are identical. |
| Saber changes A, Hunter copies to C, Hex changes C further | Hex for the change Hex leaves standing, Saber for unaffected inherited work, Hunter for neither. |
| Rename | No change of maker or time. The references do not depend on the name. |
| Delete a parked plan | Its references disappear with it. The live plan’s references remain unchanged. |
| Delete the newest plan and reuse its identifier | The replacement inherits its actual source, with no lookup of the previous occupant of that identifier. |
| Delete down to one, then copy again | The surviving live references outlast the disappearance of all plan identifiers. Both new plans inherit them. |
| Plans made before publication | Each receives a starting record against the one issued document. Selection explains its surviving base differences. |
| Plans made after publication | They inherit the source’s work and selection evidence, without a new publication baseline. |
| Three plans | Each holds its own latest reference. Shared earlier work remains shared. |
| Four plans | Exactly the same operation. No special third- or fourth-plan case exists. |
| Undo a switch | The scheduler restores the outgoing plan and its former references. No new editor is introduced. |
| Redo a switch | The original selection and its original clock return. |
| Undo a copy | Restore the previous plan structure and references. The copier never owned an inherited change. |
| Redo a copy | Both plans recover the references saved by the original copy command. |
| Undo a change between switches or copies | Restore the preceding `tip` on that plan. The earlier maker returns where their work stands again. |
| Redo that change | Restore its saved `tip` and original maker. |
| Reload | Restore the book references and validated history rows. The same chain produces the same answer. |
| Leave the week and come back | The week’s split and joined records carry the same live and parked references. |
| Load an older version onto B | Hunter for the actual differences the load creates. Work it removes disappears. Returning to B preserves Hunter’s load. |
| Publish between switches | Start every plan against the new issued document. Nothing carried into that document remains pending merely because it once had a maker. |
| Unpublish between switches | Follow the links past the withdrawn publication to the one now in force. The surviving earlier work recovers its original makers. |
| Put a change back by hand | If it matches what went out, no pending item exists. Another plan’s outstanding copy remains unaffected. |
| Type a line again | The existing line matcher follows that plan’s successive lists. The writer of the surviving change wins over a later selection. |
| Posting removes a person while B is parked | The proven posting or deletion gives the removal its maker. An unrelated time on B keeps its editor. Without sufficient evidence the removal reads “earlier”. |
| Request now stands on another day | The automatic removal cannot be credited to the selector. Use the proven filing or input evidence where available, otherwise “earlier”. |
| Meeting rebuilt from its input | Its own historical input evidence remains authoritative for changed input details. |
| History reaches 2,000 lines | A missing required record stops that part of the chain. It reads “earlier”. A directly proved newer edit can still name its maker. |
| Another squadron’s authorised admin | Kestrel’s actual work in 142 names Kestrel from 142’s history. Changing the viewing squadron confers no authorship. |
| Traffic already saved, line still outstanding | Saber’s original saved step and time travel with B’s record, even when the next line is the switch. |
| Traffic first saved by the switch | The difference between the old live day and the parked outgoing day belongs to its proven writer. The incoming plan receives none of it. |

I could trace every requested road. Automatic request reconciliation and rebuilding a meeting were traced through the code, without additional dedicated end-to-end trial cases for those two combinations.

## 4. What I ran

### Original failure

I copied the supplied test unchanged into its requested test location. The two copies have identical file hashes.

| Supplied case | Original | Trial |
|---|---|---|
| Plans made before the day went out, look and copy | **Failed — Hunter instead of Saber** | Passed |
| A third plan made from the first | Passed | Passed |

I also added the exact shorter route in the question, including the reload and leaving and returning to the week. It passed.

### Final trial results

Every file ran separately from `raptor-port`, using the requested Vitest project. A test-only configuration loaded the proposed source changes in memory. The existing setup checks and assertions remained in place.

| File | Passed |
|---|---:|
| `zz-dup.test.tsx` | 2/2 |
| `whodid.test.tsx` | 29/29 |
| `whodid-twohands.test.tsx` | 20/20 |
| `whodid-random.test.tsx` | 4/4 |
| `whodid-doors.test.tsx` | 72/72 |
| `waiting.test.ts` | 7/7 |
| `zz-trail-roads.test.tsx` | 14/14 |
| `zz-trail-random.test.tsx` | 6/6 |
| **Total** | **154/154** |

The final run also compared the quicker save comparison with the unchanged full comparison for every trial save it processed. No disagreement was reported.

The trial initially exposed two additional problems in my own proposal. Grouped changes could still prefer the more recent selection, and already-saved Traffic could lose its original time. I corrected both before the final run.

### Independent random comparison

I used a separate notebook of three remarks per plan. Each remark contained its literal value and its writer. A copy cloned that notebook. A selection picked the destination notebook. The expected answers did not use `whatChanged`, the chain reader or `handsOf`.

Six fixed seeds used Saber, Hunter and Kestrel. Kestrel was granted planning access from another squadron.

| Operation | Count |
|---|---:|
| Steps checked | 240 |
| Selections | 48 |
| Copies | 55 |
| Deletions | 51 |
| Of which collapsed the plan list | 33 |
| Renames | 21 |
| Edit choices, including unchanged values | 65 |
| History reloads | 30 |
| Displayed changes checked | 332 |
| Incorrect names, times or expected contents | **0** |

This random comparison covers ordinary remarks. The existing random tests and the additional directed tests cover other kinds of change.

### Speed

The timing trial used four plans, 80 measured text edits after warming up, 48 switches, and 50 measured openings of the pending list. The history held 153 lines.

The first implementation made edits slower. I found repeated comparisons within one command and also measured the cost of matching every unchanged row again for an ordinary box edit.

The final trial reuses an unchanged comparison within the command. When every row is demonstrably in the same position with the same identifier, the same addresses exist, and no people, list or ground change is involved, it uses the existing canonical values directly. Otherwise it takes the full comparison.

The counting engine itself is unchanged.

| Last paired measurement | Original | Trial |
|---|---:|---:|
| Median text edit | 22.15 ms | 21.54 ms |
| 90th percentile text edit | 25.08 ms | 24.62 ms |
| Median list opening | 3.22 ms | 3.33 ms |
| 90th percentile list opening | 3.88 ms | 3.89 ms |
| Example small edit record | 72 characters | 117 characters |

Other runs varied with PC load. The final measurements support comparable ordinary edit speed on this machine. They do not establish phone performance or a speed guarantee for every kind of edit.

### Trial files

The active trial is available in this copy.

- [Record and chain implementation](raptor-port/scratch-read/trail.ts)
- [Source integration through the test loader](raptor-port/scratch-read/trial.config.ts)
- [Ordinary-edit comparison](raptor-port/scratch-read/plain.config.ts)
- [Independent comparison against the original calculation](raptor-port/scratch-read/verify.config.ts)
- [Fourteen directed cases](raptor-port/src/ui/zz-trail-roads.test.tsx)
- [Independent random notebook](raptor-port/src/ui/zz-trail-random.test.tsx)
- [Timing comparison](raptor-port/src/ui/zz-trail-cost.test.tsx)

The other scratch configurations and measurements document intermediate experiments. They are not proposed app components.

The final tracked and staged differences were both empty.

## 5. What it cannot know

**“Earlier” is the correct answer whenever the evidence needed to establish a maker is unavailable.**

That applies to:

- A missing or malformed link.
- A duplicate identifier or a circular chain.
- A missing selection line needed to explain an original difference.
- History beyond the retention limit, cleared history or a missing publication start.
- Existing older records that cannot establish which plan owned the work.
- An automatic adjustment without evidence of its actual cause.
- Untold work whose original writer cannot be established.

A break stops the search. The reader must never continue by searching other plans for the same words, person, time or value.

This deliberately sacrifices some recoverable older names when an intervening record is damaged. A newer directly established change can still be named.

The trial validates record shapes and detects broken references. It cannot detect convincingly fabricated records that are internally consistent. The production reader should additionally enforce the full relationship between the selection, the command, the day and the squadron, and reject incomplete combinations of fields.

The present blank treatment of items with no human maker remains unchanged.

## 6. Tests to write first

I would make these the permanent first tests, retaining the current checks as well.

| Test name | Required result |
|---|---|
| `copy_after_return_keeps_original_maker` | Saber survives B → A → B → copy and reload. |
| `first_copy_inherits_unnamed_day` | Both newly named plans inherit earlier work. |
| `copy_twice_after_selection` | Neither copy renews a maker or clock. |
| `copy_of_other_plan_excludes_parked_work` | B’s work cannot enter a copy of A. |
| `same_value_two_plans_two_makers` | Identical results retain different makers. |
| `fork_then_edit_then_return` | Hex’s work on C cannot appear on A. |
| `base_difference_and_later_edit_share_one_time` | The genuine later editor owns the grouped time change. |
| `retyped_line_beats_later_selection` | Returning and copying cannot renew an In-time change. |
| `rename_delete_reuse_and_collapse` | Reused plan identifiers cannot revive removed work. |
| `undo_redo_each_fork_and_selection` | Every restored plan recovers its exact references and clocks. |
| `publish_with_parked_plans_then_withdraw` | Both publication baselines produce the correct makers. |
| `older_version_loaded_on_one_plan_only` | The loader owns the actual new differences on that plan. |
| `parked_posting_preserves_unrelated_editor` | A removal and an unrelated time retain separate makers. |
| `parked_request_reconciled_on_return` | An automatically omitted request cannot name the selector. |
| `traffic_waiting_before_switch_or_copy` | Both saved and unsaved typing remain with the outgoing work. |
| `missing_link_equal_value_elsewhere` | The missing maker reads “earlier”, even with an identical value elsewhere. |
| `missing_pick_duplicate_link_and_cycle` | No guess, no crash and no loop. |
| `two_thousand_lines_between_visits` | Expired work reads “earlier”, newer proved work still names. |
| `authorised_guest_squadron_planner` | The actual planner is named within the correct squadron. |
| `book_only_transition_has_valid_ancestry` | The record guard checks copy, selection and publication even without a changed day. |
| `random_four_plans_three_hands` | An independent notebook agrees after every operation. |
| `ordinary_box_matches_full_comparison` | The quicker calculation gives identical records across the supported ordinary edits. |

## 7. Size, risks and strongest objection

The working core is **151 lines**. The test-only integration loader is 106 lines, the quicker comparison loader 43, and its independent verification loader 13. The three new test files contain 245 lines together.

I estimate **roughly 220–300 production lines before removing the displaced code**, including proper types, validation and scheduler integration. That is an estimate, not a measured production patch.

The main risks are:

1. **Undo and permissions.** An ordinary edit now advances a small field in the scheduler book. The production implementation must demonstrate that this introduces no new refusal, unintended Undo conflict or signature invalidation.
2. **Publication and withdrawal.** Creating starting differences for every parked plan moves some work to publication and increases the size of that history line. Large days with many plans need measurement.
3. **Automatic changes.** An unproved automatic change must never be mistaken for an edit made by the person whose command happened to install the plan.
4. **The quicker comparison.** It adds another condition to maintain. I would retain it only with a permanent equivalence test against the full comparison.
5. **Old records.** Some older outstanding changes will read “earlier” because their plan ancestry was never recorded.

**The strongest argument against my design** is that it makes ordinary edits advance both the day and a small piece of its book. That broadens the work required of the command and Undo machinery to solve what appears to be one wrong name. It also makes a missing intermediate link capable of hiding an older, otherwise correct attribution.

I still prefer it. The alternative of naming the last selector or copier for everything is much smaller, but knowingly gives Hunter credit for Saber’s work in the very case that prompted this order. Reconstructing ownership from the sequence of selections has already failed for structural reasons.

The lasting rule should be that **a copy inherits evidence, a selection restores evidence, and real work creates evidence**.

### Newly visible words

None. The existing “earlier” remains the fallback. No change to the number pending, listed differences, wording, signatures, issued documents, access rights or other screen controls is proposed.

**Rulings:** None this session. I used D98, D99, D109, D119, D4167 and D4585. The attribution of a plan’s original differences to its selector, and of an older-version load to its loader, are the stated readings I recommend retaining.

**Not checked:** A production build, static type checking, the whole suite, a real browser or phone, large multi-plan publication timing, and exhaustive permission and Undo interactions. The trial was isolated in this copy, with no existing app files changed, no commit and no push.