# The document warning's words — fresh Fable review (D2441), chat 331, 9 Dec 26

## B — one file
- **Recommended:** "Couldn't save that document: it may be gone after a reload. Keep your own copy." (Opus 1, unchanged)
- Alternative: "Couldn't save that document: it may be gone after a reload. Keep your own copy and attach it again if it goes."
- Why: shortest, says the risk and the one thing to do; "your own copy" is clearer than "the original" to someone who
  just took a photo on an iPhone (a photo is not thought of as "an original", and it could be read as the paper).
  The alternative adds the second step at the cost of length; the note holds longer for longer words, so it is affordable.

## A — two files, one refused
- **Recommended:** "Couldn't save that document: scan1.jpg may be gone after a reload. Keep your own copy. · photo2.jpg is over 8 MB — attach a smaller photo or PDF" (Opus 1)
- Alternative: none worth offering — Opus 2's "scan1.jpg — it may be gone" puts two dashes in one note.
- Why: each file named, warning first, the refusal's own words untouched; the ". ·" join already exists in the app's joined notes.

## Two lost files
- **Recommended:** "Couldn't save that document: scan1.jpg and photo2.jpg may be gone after a reload. Keep your own copies."
- Alternative: none. Do not change the lead to "those documents".
- Why: D3458 keeps the lead, and the names right after the colon make the number plain.

## Checks against the code
- **Bold lead (toast.ts):** no problem. The lead is cut at the FIRST colon, within the first 60 characters; the lead's
  colon is character 27 and always comes first, so a colon inside a file name cannot move it. This holds only if A is
  raised as ONE note of the "blocked" kind with the warning first — refusal first would bold the wrong words or the
  whole note; two separate notes would let the second replace the first.
- **Seed's quiet check:** no problem with any wording above, since all keep the start "Couldn't save that document".
  "Those documents" would break it, and also several walk scripts that match that start.
- **One thing for the builder:** the test of the blocked note's parts (ui/toastblocked.test.ts) pins the old words
  "your browser storage may be full…" and must change with them.
- Nothing above mentions storage, space or clearing anything.
