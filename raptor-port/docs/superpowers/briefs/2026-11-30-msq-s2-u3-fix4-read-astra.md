**Astra blind read: no hole found.**

Reviewed the supplied exported copy, concentrating on fix round 4 and tracing the finished surrounding code. I opened nothing outside this copy and changed no files.

**Findings by severity: none.**

Explicit negatives from the code read:

- Escape retains the exact row’s place when that row remains drawn, including a Plan holder’s two copies.
- If closing the row folds its group, the group’s heading remains a return target; Escape does not reopen the fold.
- A row disappearing from People can fall through to its current home’s row or heading, then the remaining alternatives.
- An archived row deleted before the next redraw reaches the Archived heading if it remains, or the search box if it disappears.
- A deleted man opened on People does not qualify for the Archived fallback merely because deletion also marks him archived.
- All three starting places—People, another squadron’s fold, and Archived—reach the common fallback list.
- I found no additional sign-in disclosure through the folds, callsign search, counts or CAT choices. Other squadrons’ archived men remain excluded.
- I found no surviving wrong-person or wrong-squadron editor opening through “Edit on,” including the destination checks around a save wait. Its existing unsaved-work refusal and the Tracker’s Stay answer remain respected.
- I found no additional two-open-row or stale-save failure beyond the explicitly excluded, filed behavior.

Both choices highlighted in the brief are reasonable applications of “the nearest sensible place” when the opener disappears:

- Keeping focus on the old squadron’s surviving heading after an unseen move preserves where the person was working.
- Keeping focus on the surviving Archived heading after an unseen restore follows the same rule. When that heading disappears, the restored person’s drawn row can be selected.

The changed fallback is in [UsersPanel.tsx](D:/rr/s2-223u3f4-astra/raptor-port/src/ui/UsersPanel.tsx:1947); its post-close focus handoff is in [sheetfocus.ts](D:/rr/s2-223u3f4-astra/raptor-port/src/ui/sheetfocus.ts:283). No additional tidiness finding arose from this change.

**Checks:** static inspection only. Tests, build and browser walk were **not run**; there is no execution output. No failing-test file is supplied because no claim survived. This report does not establish runtime focus visibility or browser behavior.

Rulings: none this session.