# The one Document button (D3048) — the words, by a fresh Fable (2 Dec 26, chat 234, D2441)

A fresh Fable helper, briefed with D3048 and today's words, opened no project file. Its report, as returned:

| Place | Exact words |
|---|---|
| Button, empty | `Document` |
| Button, one file | `1 file` |
| Button, several | `3 files` |
| Hover, empty | `Attach a photo or PDF` |
| Hover, lit, may change | `View, add or remove files` |
| Hover, lit, view only | `View files` |
| Button, empty, view only | `Document`, dimmed, no hover, tap does nothing |
| Viewer, add | `＋ Add file` |
| Viewer, remove | `Remove file` |
| Viewer, empty | `No document on file for this entry` (unchanged) |
| Pager | `‹ 2 of 3 ›` (unchanged, hidden with one file or none) |
| Confirm, only if Undo cannot bring a file back | `Remove this file?` with `Remove` and `Cancel` |

**Reasons**
- **Button:** keep his three labels. "Document" is 8 characters and "12 files" is 8, so a width for 8 characters covers everything up to 99 files. No shorter phone label is needed.
- **Hover:** the old hint, "Attach the supporting document (photo or PDF)", says more than it needs to. The lit hint names the three things a tap leads to, because the button itself no longer shows a ✕.
- **"Remove file", not "Remove":** in a foot that also holds "Edit input", a bare "Remove" can read as removing the entry. That is the one real fault I see in his words. "＋ Add file" keeps the pair matched.
- **Where they sit:** the foot, at the left end, with Close at the far right and the arrows up in the head. That keeps Remove away from both Close and the arrows, and within thumb reach. On a phone the medical foot would hold five buttons, so draw Add file and Remove file on their own row above Upchit · Edit input · Close. Check the fit in the drawing.
- **Asking first:** no question inside an edit window, since the window's Cancel takes the removal back and a question on every removal is noise. Check where the viewer opens outside an edit window and a removal saves at once. If the top-bar Undo restores the file there, no question either. If it cannot, use the one-line confirm above.
- **After Remove:** the viewer stays open on the file that followed (or the one before, if the last was removed) and the count drops. After the last file goes, it shows the empty line with only "＋ Add file", and the button behind returns to "Document".
- **After Add:** the viewer jumps to the new file, "3 of 3". If several are picked at once, it jumps to the first new one.
- **From the empty button:** the picker opens, and after picking, the button simply lights "1 file". The viewer does not open by itself.
- **View only:** no Add file or Remove file, and no line saying why. The missing buttons make it plain, as the not-wordy rule asks.
- **File name:** it stays on the viewer's sub-line when there are several. His "never a file's name" is about the button.

**For him to decide**
1. "Remove file" and "＋ Add file" in place of his "Remove" and "＋ Add". I recommend the longer pair, for the reason above.
2. Add file and Remove file on their own row above the foot on a phone, or all five in one row. I recommend their own row.
