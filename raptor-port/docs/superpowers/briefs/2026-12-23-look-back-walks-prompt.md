# The seven look-back walks: the corrected prompt (chat 518, 23 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS]. It replaces `D:/raptor-work/425/prompt-447-walks.md`. Not started. A chat starts it only
on his word.

## What changed from the old prompt
| Old | Now |
|---|---|
| Opus 5.5 hosts, Fable plans fixes, Astra builds, readers by D4128 | Opus 5.6 hosts, plans and builds; Fable after a failed fix or a design called wrong; the multi-squadron seats (D4340, D4341) |
| Two Sonnet walkers and an Astra walker | Two fresh Opus walkers: the first with Sonnet's brief, alone signing off; the second with the Opus walker's brief, not signing off. Sonnet again once he says so (D4365, D4342) |
| A fresh Fable and Astra design the scenarios | Astra and a fresh Opus, each blind to the other (D4345, D4056) |
| Live on his PC only, one at a time | Split by expected length between Claude's cloud and his PC, the second Opus walker to the cloud at once whatever its length (D4424, D4368); on his PC still one at a time. Never on GitHub's machines (D4008) |
| Branch from `claude/msq-s1-guard-340`; wait for chats 441, 442, 444 | That branch is behind and those numbers went to other jobs. Branch from the newest joined branch its holder names |
| The Model B tally | Ended. The counts of D4122 and D4123 and the running score of D4125 go on |
| The shared-input ruling "D4009, if renumbered" | D4239, with D4347 for the delete warning |

## When it may start
**Who holds the batch:** the live chat on `claude/msq-faults-486` or its successor (chat 536 on 23 Dec 26), and the one on
`claude/msq-guard-496` (chat 530). Read each one's `## Now` block with `git show origin/<branch>:HANDOFF.md`, then check
the live chats. The items [C389-MSQ-FAULTS], [MSQ-FABLE-REVIEW] and [LW-UNDO-LANDING-GAPS] and ruling D4182 are on
`origin/claude/msq-faults-486` (or the joined branch once there is one), not on `main`.

All of these, joined on one pushed branch, confirmed on the commits and by the holder, never on a note alone:
1. Round 15, [LW-UNDO-LANDING-GAPS] (`claude/msq-guard-496`): read, its own walk done first, and joined.
2. The three fix jobs of `raptor-port/docs/superpowers/briefs/2026-12-22-look-back-fix-briefs.md` (OIL, published record,
   accounts and shared inputs), each item fixed or closed with its reason. Until that page is on `main`:
   `git show origin/claude/great-vaughan-580ecd:<path>`.
3. The batch's own 13 faults, [C389-MSQ-FAULTS] (its heading says 15; it names 13), each fixed or closed with its reason.
   R6-3 is not fixed as listed: D4280 turned it over, and its crew-list change in [UNDO-REFRESH-ANSWERS] must be in.
4. The permission review, [MSQ-FABLE-REVIEW] and `raptor-port/docs/handpass/2026-12-16-lookback-fable-441.md`: each
   finding's outcome named, no serious one open.

If any is missing, tell him what and stop.

## How
1. **Number and place.** List the live chats, take the next free number, confirm Opus 5.6, high, with `get_session`, say
   which branch you are on and whether it is level. If another chat holds this job, message it and stop.
2. **Branch.** `git fetch origin`, then `git switch --no-track -c claude/lookback-walks origin/<joined branch>`. Install
   the folder's own packages; never through a `node_modules` link to another folder (D4121).
3. **Read.** From `origin/main`: the rules pages of every area walked, the bug-check order by its checklist, the shipping
   steps. Where the joined branch holds a newer ruling, read that too; the later one wins. Then
   [ASTRA-LOOK-BACK-FAULTS]; the faults, reports and tests in
   `raptor-port/docs/superpowers/briefs/2026-12-13-c389-look-back/`; the plan
   `raptor-port/docs/superpowers/plans/2026-12-13-astra-look-back-plan.md`; the fix chats' evidence sheets. Where the plan
   differs on who walks, who designs or where, this page and the rulings win.
4. **Harm only in the web build** that goes at the move to the database is accepted with its reason, not walked or fixed
   (D4182).
5. **Size.** FULL. Tell him at once which checks apply, with a first estimate. Fill the roll-call table (the order's
   §6), then give him the firm size, why, how long, and the commit under test, before walking (D4059). If the joined
   branch moves, say what that changes. Check the scenarios once against all the lessons in the order's §7.11, give each
   walker only those for its part, and check the combined results cover every lesson (D4057).
6. **Where.** Read the how-to afresh on the day:
   `git show origin/main:raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md`. What is sent there is
   public. On his PC, one walk at a time, its places booked by `raptor-port/docs/shipping-steps.md`; fit, wrapping, exact
   looks and any failed cloud start stay there. Cloud walks may run side by side; the order below is the order they start.
7. **Helpers.** Set and name each one's thinking level: high for these, never max (D4486).
8. **Walk.** Press the real controls, at phone and desktop size, as a member, a guest and an admin; a scheduler is always
   an admin (D785). Include Undo, Redo, reload and signing in as someone else. A direct data change is not a walk. Every
   walk has its plain-user round (D1557) and its pictures, kept on D with the deciding few in the project (D3391). Say
   what only his iPhone can show. Never replace a walk with a code read.
9. **Findings.** The host reproduces each one before it counts. Tell the owning chat and the holder of a serious one at
   once. Agree with the holder who fixes it and on which branch, never two writers on one file. A failing test first; Opus
   fixes; the multi-squadron seats read (D4341); a fix that fails once goes to a fresh Fable (D4340). Re-walk what it
   touched once the holder has joined it.
10. **Record.** One evidence sheet a walk with its `Walk:` line, a ledger row, the counts of D4122 and D4123, and
    [NO-ASTRA-LIST] only where a read was really missed or made good. Report each walk by itself, its gaps under
    `Not checked:` (D4301).
11. **Finish.** Push your branch. Open no pull request and merge nothing: the holder brings it into pull request 826 and
    arranges the last combined FULL check and his look. That check stays owed unless the holder shows which parts these
    walks covered.

## The seven walks, in order
1. OIL: the six fixes and the cross-squadron OIL fix.
2. The published record: signatures, amendments, who is credited, History.
3. Who sees and changes what across squadrons: members, guests, people waiting for access, losing rights, and shared
   inputs as D4239 and D4347 set them.
4. Admin → Users: other squadrons, Outgoing, Incoming, adding a person.
5. The discard question and a squadron pick, with edited boxes changing behind the open form.
6. The bell's squadron numbers and colours, Admin → Display (card 135 included), the badge and the sign-off boxes.
7. The posting sheet: joining later, moving, deleting, restoring, and the old squadron's history and manpower.

## The opening line he pastes
```text
You are the chat for the seven look-back walks. Read raptor-port/docs/superpowers/briefs/2026-12-23-look-back-walks-prompt.md (if it is not in this folder: git fetch origin, then git show origin/claude/great-vaughan-580ecd:raptor-port/docs/superpowers/briefs/2026-12-23-look-back-walks-prompt.md). First check "When it may start" and tell me whether it can. Change nothing and walk nothing before that.
```
