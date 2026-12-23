**No finding.** I found no concrete regression caused by this change. First placement is not skipped, small moves accumulate against the last applied position, and the new test checks that the control’s edge is fractional before checking the gap.

Tidiness note, filed here only:

- **Duplicated?** The new test repeats gap measurement already present in nearby helpers.
- **Dead?** No dead code found.
- **Harder to read than needed?** The long positioning comment could retain the rounding explanation and tolerance rationale while dropping historical anecdotes and the unverified claim about physical screen-pixel alignment.

This was a code review. Browser tests were not run; the export has no installed dependencies. Text sharpness and live resizing remain unverified. No files changed.

Rulings: none this session.