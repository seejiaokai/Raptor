# U5's brief — the red team's brief (chat 227, 1 Dec 26)

You red-team a PLAN before anyone builds it: `raptor-port/docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md`
(revision 1, by a fresh Opus planner). Two readers do this, each blind to the other (D1760, D1770): do not open any file
named `*u5-redteam-astra*` or `*u5-redteam-opus*`. You did not write the plan. **First line of your answer: the model you
run on.** Then at most 20 findings, the most serious first, each with: what the plan says (its section), what is true
instead (the file and line, the ruling's full row, or the drawing you checked), what would go wrong if built as written,
and the exact change to the plan.

Check, in this order:
1. **Every "today" it states** — is it what the code on this branch does (`raptor-port/src/ui/UsersPanel.tsx`,
   `usersfilter-model.ts`, `userslist-model.ts`, `leavewar/sync.ts`, `state/perms.ts`, the tests it names)?
2. **His rulings** — does it follow Build 1's plan §21.2 (its U5 row and the "Step 0" block, D2730 Q1–Q13, which win over
   §19.12), §19.12 and §19.1, and the People & accounts page `.claude/rules/decisions/people-accounts.md` with the full
   rows it rests on (`grep -h '^| D2652 |' .claude/decisions-full/*.md`)? Does it state as his rule anything that is a
   reading of his words (DECISIONS.md, "A reading")? Does it leave out a reading it should put to him, or put one he
   already answered?
3. **What a person will see** — anything new that no approved drawing shows is owed a drawing first (D1625); check the
   drawings it cites (`raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/`, the section page
   `raptor-port/scripts/handpass/n191/page/body-s2.html`) and §21.2 Step 0's "Seen on the section page and so no longer
   owed" before calling one owed. Every word on screen must come from his rulings, a drawing or today's app.
4. **What one squadron's admin sees and may change of another's men** (D2956 — read
   `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database first): does any group, count, search
   match or opened row show more of another squadron's man than §19.1 and D2625 allow?
5. **The tests and passes** — is each pass landable alone; does each test fail before its pass; are V32–V35 and V37
   carried whole; what will the walk need that no test or scenario names?
6. **What U4 and D3004–D3007 built** (this branch, `claude/msq-s2-d3004-227`: the landing that lets go of hiding ticks,
   the 18px gap) — does the plan account for both?

Not a finding (D56): a problem only in data already stored. A road needing the browser's developer tools (D2955).
