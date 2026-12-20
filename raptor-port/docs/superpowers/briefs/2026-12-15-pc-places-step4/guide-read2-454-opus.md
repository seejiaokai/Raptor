# [PC-PLACES] step 4 — a fresh Opus's blind read of three new guide lines (chat 454, 17 Dec 26). Saved verbatim by script. Brief: guide-read2-454-brief.md.

**Model:** Opus 5.5 (claude-opus-5-5), a fresh, blind reader. **Time:** about 3 minutes by the PC's clock (01:42 to 01:44, 17 Dec 26). I changed no files, committed nothing and ran no tests. The only file I opened in D:/raptor-work/454/ was the brief.

**Checked against:** commit 65a0b39468, which is checked out as HEAD.
- `raptor-port/scripts/pc-record.mjs`: `names`, `booked`, `livePorts` and `releasePort`.
- `raptor-port/scripts/pc-browser.mjs`: the preload's `bookWalk(undefined, port)` call.
- `raptor-port/scripts/pc-places.mjs`, followed through: `bookWalk`, `startJob`'s uncounted return, `claimPort`'s refusal, `childBrowser`, and `launchWalk` in `handpass/walk-late.mjs`.
- Rulings D4225, D4224, D4184, and the reader's findings 1–3 in `read-B-454-fable.md`.

## Line 1: walk-scripts.md, "Saved world or address needed before opening"

- **What the code does:** mostly what the line says. The port stays on the list while a booking renewed in the last 15 minutes names it, as its own port or an adopted one. Release is refused the same way, even with `--force`. A direct launch with a numeric `WALK_PORT` from 4600 to 4649 now books that port, and `claimPort` refuses it if this chat did not reserve it.
- **Gap 1, "a running walk" claims too much.** Two kinds of walk make no booking, so neither the protection nor the refusal applies to them:
  - A walk inside a heavy check: the preload and `launchWalk` skip `bookWalk` while this chat holds the PC for heavy work.
  - A walk running uncounted: `startJob` returns a ticket with no number or port after a full minute of refused access to the record. The port is set on the group, so the adoption check is skipped and no ownership check runs at all.
- **Gap 2, "Idle reservations expire after 12 hours" reads as 12 hours of being idle.** The code counts from when the port was reserved (`given`). A port reserved 11h59m before a walk ends expires at the first scan after that walk, not 12 idle hours later.
- **Gap 3, "a direct script" is narrower than the code.** A script using the shared drivers that names a port this chat did not reserve was already refused, so "a script" is both shorter and true.
- **Finding L1 (low), exact words:** "Idle reservations expire after 12 hours; one a running walk uses is kept until the walk ends. While the walk runs the port cannot be released, and a direct script whose `WALK_PORT` (4600–4649) this chat did not reserve is refused."
  **Replace with:** "A reservation expires 12 hours after it was made, but one a booked walk uses is kept until the walk ends. While that walk runs the port cannot be released, and a script whose `WALK_PORT` (4600–4649) this chat did not reserve is refused. A walk inside a heavy check or running uncounted gets neither."
- **Other guides:** no clash with gates-and-deploy.md ("An idle preview's separately reserved port can last 12 hours"), with walk-scripts.md's own lines about booking each local browser, or with `WALK_PORT=auto` in shipping-steps.md. No safeguard is dropped. The added words are needed.

## Line 2: shipping-steps.md, after "serve with `npx vite preview …`"

- **What the code does:** correct for a booked walk. The same gap applies: "a walk" covers walks that make no booking, and "a direct script" is narrower than the code.
- **Finding L2 (low), exact words:** "while a walk uses the port it cannot be released or expire, and a direct script naming a number this chat did not reserve is refused."
  **Replace with:** "while a booked walk uses the port it cannot be released or expire, and a script naming a number this chat did not reserve is refused (not inside a heavy check or when running uncounted)."
  If the brackets are too long for this short form, keep only "a booked walk" and "a script" and leave the full caveat to walk-scripts.md.
- **Other guides:** no clash. No safeguard dropped.

## Line 3: the ownership plan, part E2, the sentence added to "A counted walk records an adopted port on its booking"

- **First half is accurate:** "only a booking renewed in the last 15 minutes holds a port against release or the 12-hour expiry, and an unreadable record keeps it." `booked()` treats any error other than a missing file as booked. `releasePort` rethrows that error, which its outer catch turns into "not released". One small point: the unreadable-record half belongs to FB1 alone, since release was already refused on an unreadable record before. No change is needed for that.
- **Second half is narrower and stronger than the code:**
  - The preload names `WALK_PORT` on every direct launch, not only in walks made entirely of direct launches.
  - A walk whose first open is direct now holds the reserved number as its own port (`group.port`, checked by `claimPort`), not as an adoption. That shifts what the bullet's heading describes.
  - The refusal does not happen inside a heavy run or for an uncounted walk. The bullet's own earlier clause says such a walk "only has its ownership checked", which does not hold for a group started with a port: an uncounted ticket skips the check entirely.
- **Finding L3 (low), exact words:** "a direct-only walk with `WALK_PORT` in 4600–4649 books that port through the preload, so a number this chat did not reserve is refused (FB3)."
  **Replace with:** "a direct launch through the preload with `WALK_PORT` in 4600–4649 names that port on its booking (a walk whose first open is direct holds it as its own port, not an adoption), so a number this chat did not reserve is refused; inside a heavy run, or uncounted, no booking is made and nothing is checked (FB3)."

## Another guide the change contradicts

- **Finding F1 (medium, a stale line elsewhere):** `raptor-port/docs/file-map.md`, the row for `scripts/pc-record.mjs`, still states the rule that FB1 replaced.
  - Exact words: "any port without a live automatic booking expires at 12 hours (ownership plan piece 4)."
  - **Replace with:** "a reserved port expires 12 hours after it was given unless a booking renewed in the last 15 minutes names it, or the record cannot be read (ownership plan piece 4; FB1, chat 454)."
  - Plan section A3's line ("A port without `automatic` expires at 12 hours whether or not it has an id") is the plan's original piece 4. E2 now amends it, so it can stay as history.

## Looked at, not raised

- **A child script in an adopted group.** A child that opens a browser directly now passes its inherited `WALK_PORT` to `childBrowser`. In an adopted group the child is assigned the automatic number, so a mismatch would be refused with "Retry with WALK_BROWSERS…". This is only reachable if a script switches `WALK_PORT` from `auto` to a number partway through, because a numeric `WALK_PORT` from the start makes the first open a booking of that port, never an adoption. In a group started on that port, the child is assigned the reserved number and passes. It is in the code, not the guides, and negligible.
- **A dead walk's booking.** It keeps the port for up to 15 minutes after an unclean end, so "kept until the walk ends" is slightly generous. This is acceptable at guide level, and the guide already says a stopped driver's booking expires after 15 minutes.
