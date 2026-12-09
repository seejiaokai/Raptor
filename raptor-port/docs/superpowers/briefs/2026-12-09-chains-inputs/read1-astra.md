I found **three restatement defects and two pre-existing defects on changed page lines**. I read only this folder and changed no files.

All 41 archived rows retain their previous contents apart from the replacement marks and dash normalization.

| Carrier | Old rulings checked | Verdict |
|---|---|---|
| D617 | D569, D581 | VERDICT: nothing lost |
| D630 | D576, D619, D620, D621, D626 | VERDICT: nothing lost |
| D638 | D577, D627, D631 | VERDICT: nothing lost |
| D639 | D628, D632 | VERDICT: nothing lost |
| D646 | D628 | VERDICT: nothing lost |
| D649 | D647 | VERDICT: loses or changes meaning — finding 1 |
| D707 | D648 | VERDICT: nothing lost |
| D1396 | D653, D664, D1384, D1385, D1386 | VERDICT: loses or changes meaning — finding 2 |
| D659 | D656 | VERDICT: nothing lost |
| D705 | D687 | VERDICT: nothing lost |
| D724 | D629, D723 | VERDICT: nothing lost |
| D1841 | D729, D1787 | VERDICT: nothing lost |
| D953 | D948, D952 | VERDICT: nothing lost |
| D977 | D960, D961, D965, D967 | VERDICT: loses or changes meaning — finding 3 |
| D1300 | D965, D1137 | VERDICT: nothing lost |
| D1096 | D1095 | VERDICT: nothing lost |
| D1368 | D1367, jointly with D1369 | VERDICT: nothing lost |
| D1369 | D1367, jointly with D1368 | VERDICT: nothing lost |
| D2263 | D1623 | VERDICT: nothing lost |
| D1708 | D1702 | VERDICT: nothing lost |
| D2346 | D2343 | VERDICT: nothing lost |

**Finding 1 — D649 loses the destination month of the SANS day’s settings door.** In [D647’s old row](D:/raptor-work/330/read1/after/archived-rows.md:27), agent reading (5) answers the owner’s question: “Day settings” opens Days **“on that month.”** D649 preserves the puck requirements but omits this navigation detail. D675 carries the later name, “Calendar”; D2263 preserves the existence of a door from a SANS day. Neither says that it opens on that day’s month, and I found no other live row carrying that requirement.

Fix: carry the month-selection detail into D649 or another live row, retaining its status as an agent reading and using D675’s current on-screen name. Do not restore the superseded “Days” label.

**Finding 2 — D1396 adds an unsupported restriction on ordinary month overflow.** Its new second bold block says **“only while expanded does the month grow past the screen’s height.”** But [D653 reading (2)](D:/raptor-work/330/read1/after/archived-rows.md:31) preserves room for at least three bars and permits scrolling on short screens or six-week months. [D664 reading (3)](D:/raptor-work/330/read1/after/archived-rows.md:35) makes that whole-page scrolling, never an inner scrolling box. These exceptions apply without expansion.

D1396 actually copies both exceptions into its background. They are therefore retained but contradicted by the new bold “only.” D1386 adds expanded-mode growth; it does not revoke ordinary overflow needed for readability.

Fix: remove “only while expanded.” State that expansion grows weeks to show every input, while retaining the ordinary short-screen/six-week fallback and the prohibition on inner scrolling. Clarify the corresponding page line so expansion is not read as an exception to that prohibition.

**Finding 3 — D977 loses the document viewer’s explicit protection for the full placed-by line.** Immediately after its bold rule, [D960](D:/raptor-work/330/read1/after/archived-rows.md:47) limits the removal to Medical cards: **“the List, the editor’s foot and the document viewer keep the full line.”** D977 preserves provenance in the input window but drops this sentence.

D724 and D1841 carry the current List/card exceptions; D724 also retains the editor’s-foot context. Neither explicitly preserves the document viewer’s full who/day/time line. Keeping provenance in the input editor while removing it from the viewer would satisfy those surviving statements but violate this part of D960.

Fix: preserve the document viewer’s full line explicitly in a live row. Keep the List’s separately ruled exceptions rather than indiscriminately restoring full provenance to every List card.

The principal close calls otherwise pass:

- **D617:** “under that pair” is already supported by D581’s narrowing mark. Per-activity unique-person counting, unchanged aggregates, hours, custom times and permissions survive.
- **D630:** carrying the non-colour picks is legitimate: its previous full row expressly said the lined-up columns, slimmer tabs and rest of D626 stood. The copied readings remain identifiable, including the unaccepted Leave War question.
- **D638:** the three exclusive choices match the recorded answer; OFT/AMT on NF days, holiday/off-day treatment and weekend defaults remain available in the full row and associated live rulings.
- **D724/D1841:** desktop small print, shared inputs including their filer, and the five vet changes survive. D1840 still carries its separate narrow-width Type-column rule.
- **D953:** the tick’s default, manual override, preservation when the default does not change, reset when it does, permissions and published-day effect survive.
- **D977:** apart from finding 3, the period, remarks, documents, equal widths, long-period wrapping and narrow-phone puck exception survive.
- **D1300:** phone-left and desktop-right placement survive, as do the frame removal and calendar icon. D968 still governs the ATT C default; the copied earlier “first medical kind” reading does not supersede it.
- **D1096:** its broad same-year sentence already existed verbatim in the previous full row. I therefore do not count its appearance in bold as a newly introduced scope change. Full stored years remain explicitly protected.
- **D2263:** the exception remains the squadron change at the midnight of the move, with nothing saved and a note; ordinary page changes still leave Calendar open.
- **D707:** tall opening, lowering and raising, complete scrolling lists, pinned working/add control and desktop behaviour survive.

The **20 rewritten rows contain 45 opening bold blocks**. Every block is below 350 characters, and none contains `|`. Their order introduces no additional finding; D1396’s substantive contradiction is finding 2.

For **the pages**, all citations on the 44 changed lines across the five pages resolve to supplied live rows. The 37 Inputs-page edits are citation changes, allowing for whitespace left by removing an inline citation. I found no additional lost supporting citation. Two changed lines nevertheless retain overstrong wording:

**Finding 4 — the vet-summary line excludes shared inputs filed by one of their participants.** [Inputs page, line 101](D:/raptor-work/330/read1/after/inputs-page.md:101) says the desktop list shows “By Saber” **“only where someone else filed it.”** D729’s old V2 explicitly included **“or it is for several people,”** and the new D1841 preserves that exception. D724 expressly includes a filer who is among the participants.

This wording predates this patch, but the changed line still fails to state what its surviving citation requires.

Fix: add “or it is for several people,” matching D1841.

**Finding 5 — the remarks line makes the one-day till-date default unconditional.** [Inputs page, line 142](D:/raptor-work/330/read1/after/inputs-page.md:142) says **“a one-day duty or other commitment prints none.”** D952 allowed the person to turn its date on, and D953 preserves that choice. The following page line correctly describes the toggle, leaving the two lines in conflict.

This also predates this patch; changing its citation to D953 does not make the unconditional wording accurate.

Fix: say “prints none by default” or state the tick-dependent behaviour.

The other pages’ substitutions are sound:

- The scheduler’s list points to carriers that retain the relevant input-card, vet, cut-off, day-class and SANS rules.
- The design page’s band line retains the three-tab context through D630; its gear reference is fully carried by D1708.
- The Leave War’s button-placement exceptions and till-date references remain supported.
- How we work’s “Next:” line retains the cancellation through D568 and the replacement SANS work through D617.

For **the nine retained chains**, I found no clear safe retirement:

- D792 still carries immediate deletion and Undo outside the upchit exception; D1022 does not restate that general rule.
- D897 still carries the continuing edge-turn behaviour; D898 was a spent build permission.
- D633, D655, D712, D795, D919, D1304 and D1372 each retain substantive requirements not fully restated by their cross-page changers.

Evidence limitation: the supplied `held-by-tests.md` contains no D1022 entry, so I could not independently verify the brief’s claim that this register proves D1022 held whole. That does not undermine the decision to keep D792.

The **four A cases** pass:

| Carrier | Old ruling | Verdict |
|---|---|---|
| D1125 | D1123 | VERDICT: nothing lost — matching rows and switch stability survive; D630 carries SANS having no List. |
| D1562 | D1560 | VERDICT: nothing lost — both calendars, the existing picker, any month/year, arrows and Today survive. |
| D1843 | D1842 | VERDICT: nothing lost — the right-edge problem and chosen remedy are explicit; the old row records the design lesson as completed. |
| D1628 | D1624 | VERDICT: nothing lost — both unsaved-change questions are named; the earlier draw-and-pick requirement has been fulfilled. |

The **three repointed marks** preserve their operative meaning and identify their original source numbers. D568 still carries the cancellation and replacement history; D1188’s exception is supported by D1841; D1304’s card-square extension is supported by D1396.

**D3454** records the Inputs-only go and fresh-branch condition. Its interpretation of the pasted opening line, further-page boundary and one-off status are explicitly marked as agent readings. I found no additional ruling smuggled into its bold sentence.

Overall: 5 findings