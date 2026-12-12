# Words review (fresh Fable, D2441) - the posting sheet's refusal for a posting stored with no choice

## Verdict: unchanged - both drafts stand, exactly as written

- Aircrew: `Pick Overseas Sqn, Delete or SANS first.`
- Ground crew: `Pick Overseas Sqn or Delete first.`

## Why they stand (checked against design-practices.md sections 1, 1a, 1b)

- **Says how to put it right, in the form that will work** (section 1, "An error says how to put it right"; 1b test 6):
  it names the three (or two) chips by the exact words printed on them, which sit just above the line with none lit.
- **Matches its family** (1b test 9): the sheet's nearest relatives are `Pick a whole date first.` (the same sheet's
  date refusal, store.ts postingProblem) and `Pick the dates first.` - the same verb, the same "first", the same
  closing full stop. The full stop stays for that reason, though a one-sentence note elsewhere takes none.
- **No builder's word, no dash, no "please", no blame, no capitals for stress.** "Overseas Sqn", "Delete" and "SANS"
  are capitalised because they are the chips' names.
- **Does not repeat or contradict the sheet's one line.** At that moment the line reads
  `On 14 Oct: off the manpower, nothing else.` (outcomewords.ts, the stored posting as it still stands). The line
  says what the posting does today; the refusal says what to do before changing it. Nothing is said twice.
- **No reason sentence added.** I weighed "No posting is picked. Pick ... first." The chips with none lit already show
  that, the relatives carry no separate reason either, and the case is practice data only (D3164, D56). Adding it
  would be a longer note for no fact the screen lacks.

## Second readings looked for

- "Delete" is both an action and a chip's name, so "Pick Overseas Sqn or Delete first." could in theory be read as
  "... or delete first". The capital D mid-sentence and the Delete chip directly above settle it (1a test 9's
  exception: the screen settles it). Recorded here, not a change.
- "first" = before the change just tried. Checked in the code: the only way to reach these words on screen is moving
  the "PO from" date on a posting stored with none (PostOutSheet's date box -> Matrix postOutOr -> postOutProblem).
  Tapping a chip sends that chip's choice and is not refused; "Undo post out" does not come through this check. So
  after a chip is picked the date can be moved, and "first" is true.
- Only the Leave War's posting sheet can show these words (postOutProblem's sentence is read only by Matrix postOutOr);
  the other posting doors always have a chip lit.

## Readings

- **None settled by the words.** They rest on D3164 ("every Post out sheet always has one lit") and D1709 (no SANS
  for ground crew) as he ruled them.
- One thing for the builder, about behaviour not wording, and not his rule: the app keeps a stored no-choice posting
  as it is and refuses only a change of its date, rather than turning it into Overseas Sqn. That is the builder's
  choice on practice data (D56) - the words do not claim it is his ruling, and no question to him is needed for them.

## For the builder (a fact, not a wording change)

- After the refusal the date box goes back to the date that stands and the line keeps the old date. The note does
  not say "date not moved"; the box going back shows it, as with `Pick a whole date first.` No change asked.
