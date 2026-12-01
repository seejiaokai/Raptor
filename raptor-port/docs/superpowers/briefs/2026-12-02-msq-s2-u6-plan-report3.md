U6's planner's report, revision 3 (a fresh Fable 5.2, 2 Dec 26)

**Revision 3 of the U6 brief is written, committed and pushed** (Fable 5.2). All 14 round-2 findings are taken; every factual claim was checked in the repo and found true. I judge no change too big to go unread: this round wrote the readers' own corrections in and did not change the plan's shape, so it can go to his look and to Pass 0.

File: `D:/wt/a232-u6/raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md`

## Round-2 table

| Finding | Disposition | Why |
|---|---|---|
| Astra 1 / Opus 3 — the phone's "+ Add a person" loses its full width and the row its gaps | Taken | True: the width, the 8px gap, the 12px under, and the Add form's place all come from the top row's own layout. They are now rebuilt on the row's children, measured before and after; a narrower button is never a new baseline. |
| Astra 2 / Opus 2 — when the hold ends | Taken, one rule for both | See "The hold" below. |
| Astra 3 — a newer landing must cancel the older jump's pending work | Taken | Each jump or landing supersedes everything unfinished of the one before: waiting white, fade, move of the keys. Delayed work checks it is still the newest before it runs. |
| Opus 1 — the stopping place and the lit-jump line were two numbers; the bar could be counted twice | Taken | One line for both; one named element per group; a 1px allowance; what is pinned counted in one place only. |
| Opus 4 — the fill would cover "‹ USERS" at rest | Taken | True: Balances' fill is cut off by its own scroller; here nothing cuts it. The head must stay whole at rest, and the leak check gains that state. |
| Opus 5 — a pinned Filter panel taller than the room cannot be reached | Taken | While the rows are pinned the panel is no taller than the room and scrolls inside itself. |
| Opus 6 — the keys' lift does not follow the stopping pad; the pad's element was unnamed | Taken | True: my revision-2 claim was wrong. The pad is on the root element, its value measured. Pass 0 reports whether a box can end under the pinned rows with the keys up; the cure is yours to pick (a small change in the keys' file, or a filed lead). |
| Opus 7 — the keys moved after a mouse press let Space fold the group | Taken | The keys now move only after a press by the keys. |
| Opus 8 — card B named the flip for one choice only | Taken | The recommended paragraph now says what happens after a press too. |
| Opus 9 and Astra's boundaries — card C | Taken | "No jump lit while Users is off the screen" is in the rule now. The card says "a phone held upright". Your line under the card carries what the recommended choice needs. |
| Opus 10 — the interim's reasoning | Taken | Rewritten: no approved drawing shows a lit jump inside the last screenful except under a hold, so the recommended rule departs from none. |
| Opus 11 — two lit looks, nested | Taken | Inside the Users card the button's own lit look is switched off. |

The five round-1 changes the Opus reader said made things worse (his round-1 findings 12, 5, 4, 1 and 2) are each put right by the rows above.

## The hold, as one rule
- It ends at the first real scroll of the page that is not the run's own. The run's own scroll is every scroll from the press until the page is at rest.
- During the run, his own scrolling ends it at once: a wheel turn, a dragged finger or a scroll key, aimed at the page itself and not inside the Filter panel, the left column or a box he is typing in.
- A press, a tap or a wheel turn that moves nothing never ends it.
- It never ends because the run finished.
- A hold whose jump gets hidden ends for good.
- Every newer jump or landing replaces it and cancels all the older one's pending work. A landing with no jump leaves no hold.

## What else changed
- **Card C's line for you** lists what the recommended choice would need, none of it a further question for him:
  - one new screen-reader name, since "On this page" would be untrue; the words are a fresh Fable's;
  - the run only once Users is drawn;
  - the list staying must not make Users count as "on his screen" for marking waiting requests seen;
  - counts follow the squadron in view, and the member view hides the list;
  - a phone held on its side has the column, which scrolls inside itself.
- **Tests and walk cases** added for each of the above.
- **New pictures:** none. No card now promises a look that no picture shows; the pressed jump lit at the page's end is the approved film and `j6-d-A-jump`.
- **Estimate:** about **24 hours of building** (was 22): Pass 0 3, A 2.5, B 7, C1 3.5, C2 6.5, D 1.5. The check stays at about **12 hours**. Provisional until Pass 0's stop.
- **Commit:** `a387d6276`, pushed alone to `origin/claude/msq-s2-u6-232`. `npm run docsize` passes. `HANDOFF.md` and `src` are untouched; no build was run.

## The three cards' wording as it stands, for the fresh Fable's review

**Card A — on a desktop, does the search stay in reach while he scrolls?**
- **When:** Hunter, 142's admin, is at his desk on Admin → Users, halfway down his 59 people, and wants to find one man or add one. It happens whenever he works a long list — most weeks.
- **What he sees today, as approved:** the left column stays where it is, with its jumps. The search, Filter and "+ Add a person" scroll away with the list. To search he scrolls back up about three screens. On a phone the search already stays in reach.
- **Recommended:** on a desktop the top row — search, Filter and "+ Add a person" — stays under the top bar while the list scrolls. The three are one row on a desktop, so they stay together. It costs a band 61px high for as long as he is on the page: about 8% of the height of his browser window. Pressing "+ Add a person" from halfway down brings the page back to its top, where the form opens under the row as it does today.
- **The other choice:** as approved — the row scrolls away and the list keeps the whole height.
- **Meanwhile:** built as approved, not staying.
- Pictures: `q1-rec-d-crop.png`, `q1-alt-d-crop.png`, `q1-ctx-p.png`.

**Card B — which jump is lit as he scrolls to the page's end?**
- **When:** Hunter scrolls by hand to the foot of 142's page to see who is leaving, who is arriving and who from outside holds a right — a few times a week. The last groups are short, so the page ends before their headings can reach the top: at the end the screen shows the last five of People, then Outgoing, Incoming and "From other squadrons", all at once.
- **Recommended:** while he scrolls down the list, the lit jump is the group at the top of the list. Over the last screenful before the page ends, the lit jump steps on through the remaining groups in their order — Outgoing, then Incoming — and at the very end the last group is lit. Scrolling back up runs the same steps backwards. A jump he presses is lit by his press and stays lit until he next scrolls: on a long list, pressing "Outgoing" or "Incoming" takes him to the very end with that jump lit, and when he next scrolls the lit jump follows the screen again.
- **The other choice:** the lit jump is always the group at the top of the list. At the page's end "People 59" stays lit though most of the screen is the other three groups. And after a bell line has landed him on a man near the foot, or he has pressed "Incoming", his next scroll lights "People" again.
- **Meanwhile:** built as recommended.
- Pictures: `q2-mid-d-crop.png`, `q2-rec-d-crop.png`, `q2-alt-d-crop.png`; phone `q2-mid-p.png`, `q2-rec-p.png`, `q2-alt-p.png`.

**Card C — when he opens another Admin page, does the list under "Users" stay?**
- **When:** Hunter is on Admin → Users at his desk and presses "Squadrons" in the left column — or "Squadron config", or "Data". Whenever he moves between Admin's pages; a few times a week. A phone held upright has no left column, so this is about a desktop.
- **Recommended:** the list stays under "Users" on every Admin page, so nothing in the column moves when he presses an entry. No jump is lit while another page is open. Pressing a jump from another page opens Users and takes him to that group. It costs the column about 140px of height on the other pages, and "Users" carries a list while it is not the page open.
- **The other choice:** the list shows only while Users is open, as the other Admin pages were drawn. When he presses "Squadrons" the list goes, every entry below "Users" moves up about 140px, and his pointer is left standing on "Data".
- **Meanwhile:** built as the other Admin pages were drawn — the list only while Users is open.
- Pictures: `q3-before-d-crop.png`, `q3-stays-d-crop.png` (recommended), `q3-gone-d-crop.png`.

All pictures are in `D:/wt/a232-u6/raptor-port/docs/mock/2026-12-02-msq-s2-u6-questions/`.
