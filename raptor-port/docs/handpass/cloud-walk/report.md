# Walk W2, job C603-FULL-W2

## 1. The build and the browsers

- Commit: `4bb4f209137d5fe0e114ac14823e135ddd973611` (printed and matched).
- Bundle: `dist/assets/index-6G1nOxk6.js`.
- The app's own date: Tue 14 Jul 2026, 09:00, UTC+08:00, clock running (a report sent in the app was stamped "14/7 09:01").
- Desktop and finger gestures: the installed Chrome 159.0.8154.112. Phone: WebKit 26.5, 402 × 874, scale 3.
- `thinking=high`
- Started 27 Dec 2026 09:09 UTC, ended 09:37 UTC.
- Browser console: no error and no warning in any world.

## 2. The scenarios

| # | Result | Deciding picture | Seen |
|---|---|---|---|
| 37 | PASS | `37-3-undo-refused-DECIDES-a.png` | Hunter with Plan reached all nine of 149's pages. "Admin" was greyed at all four doors with the ruled words, Kestrel's sign-in box was greyed, and the Undo on Harrier was refused. After a reload his changes stood on 149 only, Harrier was a member, Kestrel and Saber were untouched. |
| 41 | **FAIL** | `41-4b-master-refused-DECIDES-a.png` | **Failed line, step 4:** Saber could not make Hunter a master admin while Hunter is 150's only admin: "Hunter is 150's last admin. Make another admin of 150 first." Twice. A second line of step 4 also failed: after the way round, 150 stood ON in Hunter's bell, not off (once). Steps 1 to 3 and the reload passed. |
| 38 | PASS | `38-1-hunter-short-DECIDES-b.png` | Kestrel has no ▾, her own row does not open, and Hunter's short row holds only what it should. Plan, None and Undo worked, Ranger's Plan was greyed, and Osprey became an admin. Typing did not move the page from the top of the list; every control Tab reached was in sight. |
| 36 | PASS | `36-2-ranger-149-menu-DECIDES-b.png` | On 149 both Ranger and Hunter had View-only Sched and Help alone, with "149 · View only". No tap, hold, drag, flick, swipe, right click or key changed anything. Ranger's own leave line brought 142 back, and 142 brought all pages back. |

Pictures for single lines:

- 37, the Role box at each door: `37-2-osprey-role-DECIDES.png`, `37-2-condor-role-DECIDES.png`, `37-2-add-role2-DECIDES.png`, `37-2-request-role-DECIDES.png`. Kestrel's row: `37-2-kestrel-DECIDES.png`. Member view: `37-5-memberview-sched-DECIDES.png`. Reload: `37-R-149-users-DECIDES.png`, `37-R-142-users-DECIDES.png`; the schedule note, walked in a second world: `37b-R-149-fri-DECIDES.png`, `37b-R-142-fri-DECIDES.png`.
- 41, each refusal read alone: `41-1-role-DECIDES-a.png`, `41n-suspend-DECIDES-a.png`, `41n-archive-DECIDES-a.png`, `41n-delete2-DECIDES-a.png`, `41-1-po-DECIDES-a.png`, `41-3-hunter-none-DECIDES-a.png`. Undo and Redo: `41-2-undo1-DECIDES-a.png`. Reload: `41-R-149-users-DECIDES.png`, `41-R-150-users-DECIDES.png`.
- 38: `38-3-homebase-open-DECIDES-b.png`, `38-1-keyjump-others-DECIDES.png`, `38-R-149-users-DECIDES.png`.
- 36: `36-4-hunter-149-menu-DECIDES-b.png`, `36-2-ranger-medical-DECIDES-b.png`, `36-3-own-line-DECIDES-b.png`, `36T-2-after-gestures-DECIDES.png`, `36D-5-after-keys-DECIDES.png`, `36-R-osprey-thu-DECIDES-b.png`.

## 3. What was to be recorded

**37**

- Saber's row from 149, opened by Hunter: "149 Full access", Save, Cancel, "Edit on 142 →". Nothing to change (`37-2-saber-from149-DECIDES.png`).
- Saber's row on 142: only the Role box is greyed ("Master admin"), with no words by it. The sign-in box, Save, Suspend, Archive and Delete look live (`37-2-saber-142row-DECIDES.png`). Pressed one by one, nothing changed:
  - a new sign-in and Save, Suspend, and Archive: "Only a master admin can do that";
  - Delete, second press: "Saber is a master admin, so he can't be deleted" (`37-2-saber-delete2-DECIDES-a.png`). The first press does arm the button, with "Goes: his account, his Quals row, every day still to come."
- Saber's Callsign/Name on 142's Quals: the box is live and takes typing. On leaving it: "Only a master admin can do that", and "Saber" comes back (`37-2-saber-quals-tab.png`). See lead 2.
- The words by the greyed Plan: "Only 149's own admins or a master admin can give or end Plan of 149." (Blade, made a 142 admin for this) and "Plan is for admins only." (Ranger).
- The time zone box: live for Hunter. He changed Home base to Singapore ("Saved") and Undo gave it back: "Undid: a change to a place" (`37-4-tz-b.png`).
- The refused Undo in full: "Only 149’s own admins or a master admin can make an admin of 149, so this can’t be undone. Press Undo again for your older change: View of 149 given · Ranger." It uses curly apostrophes and adds the tail.
- Hunter could suspend, archive and restore Kestrel while Harrier was also an admin of 149. Restored, she was an admin again at once.
- "+ Add a person" shows its Role box only once a sign-in is typed.
- Help: Hunter saw his own report only; a report by Ranger did not show to him (`41-0-hunter-help.png`).

**41, each refusal**

- Role Member, Suspend, Archive, Delete (second press): "Kestrel is 149's last admin. Make another admin of 149 first." The first press of Delete says nothing and arms the button.
- **The posting:** "Kestrel is 149's last admin. The posting waits until 149 has another admin." The Leave War row shows PO from 14 Jul at once; on Users she stays, an admin, with the same sentence in her row (`41-1-po-users-after.png`).
- While it waited, Saber made Osprey an admin: the posting went through at once and Kestrel moved to Archived. Undo of Osprey's role was then refused: "Osprey is 149's last admin. Make another admin of 149 first." (`41-1b-undo-a.png`).
- Hunter's 150 line, None, and also View: "Hunter is 150's last admin. Make another admin of 150 first."

**38**

- Kestrel's own row on hover: "Your own account — another admin can change it". A press does nothing.
- Home base's row opens for her with everything greyed but Cancel: "Only an admin of both 142 and 149 can change the time zone: both squadrons are here." Her own squadron's row (149) is live. 142's row is greyed: "Only an admin of 142 can change its place."
- Saber's row for Kestrel: "149 Full access", Save and Cancel; Save with nothing to save says "Saved".
- Searching from far down the list: after the first letter the page still stood low, among the later rows; from the second letter it was at the top.
- Her Admin page has no "Display" section; Hunter's and Saber's have one.

**36**

- **After a reload on 149, Ranger was on 142**, with all his own pages.
- The browser's Back leaves the app (a fresh tab with nothing behind it). Forward asks for the sign-in and opens 142.
- Medical "as of 13 Jul" while the clock read 14 Jul.

## 4. Leads

1. **41, step 4: a new squadron's first admin cannot be made a master admin.** Saber: Squadrons, "+ New squadron", 150, First admin "Hunter · 142", Save; Users, Hunter, Role Master admin, Save. Refused as above, twice, though the same row reads "150 Full access". 149's only admin, Kestrel, was made a master admin without a word (`41-4b-kestrel-master-a.png`). The way round works: with Blade given Plan of 150, Hunter's Save went through.
   - Then, in Hunter's bell, 142 and 150 were on and 149 off (`41-4c-hunter-bell-DECIDES-b.png`). Made a master admin with no Plan before, both 149 and 150 were off (`41-5-bell-DECIDES-b.png`).
2. **"Quals saved" after a refused change.** Hunter, 142's Quals, Edit, types a new name over Saber's, then presses Done straight away. The only note seen is "Quals saved", and the name is still Saber. Leaving the box by Tab first does show the refusal. Twice (`37-2-saber-quals-DECIDES-a.png`, `37b-rename-done-DECIDES-a.png`).
3. **A 149 man's "is back" band stands on 142's Quals page.** An admin restores a 149 man on Users, then picks 142 and opens Quals: "Osprey is back — quals and CAT as he left them. Check his quals / Later". Twice (Hunter with Kestrel, `37-lead-kestrel-banner-on-142.png`; Saber with Osprey, `own1-3-on142-DECIDES.png`).
   - Pressing "Check his quals" there showed no row of his, and the band was then gone on 149 too, so the reminder was lost (seen once).
   - Only the admin who restored him sees it. A 142 admin with no right to 149 did not.
4. Small: 142's Users list says "also plans 149" on a Plan holder's row, but nothing on the row of a man with View of 149 (`37-R-142-users-DECIDES.png`, `38-R-142-users.png`).

### My own paths

- **Restored man, other squadron:** tried because the restore's note promises a check later. Gave lead 3.
- **A finished clear still asks to discard.** Tried to see whether clearing 149's history touches 142's. Kestrel: Admin, Data, Edit history, "A specific date", 14 Jul, "Clear edit history…", second press, "Cleared 2 entries". 149's history went and 142's stayed whole (`own3-6-142-after-DECIDES-a.png`). But leaving the page then asks "Discard what you typed? Clear edit history", though the clear is done. Twice (`own4-2-leaving-DECIDES-b.png`).
- **"+ Add a person" half filled on 149, then 142 picked:** it asks "Discard" or "Keep editing", and 142's form opens empty. Nothing found.
- **Ranger files a course on 142 (so an Undo step waits), then presses Ctrl+Z on 149:** nothing undone on either. Nothing found.

## 5. Where a control had to be looked for

- The posting: Leave War, the day on her row, then "···", then "Post out".
- A new day note: "+ Note" adds an empty line, which must be pressed before typing.
- Friday on the desktop week: a scroll sideways.
- Phone: the squadron picker inside ☰, on the TALON mark; Insights behind "⋯".
- Kestrel's bell, with a request waiting, opens Admin → Users in place of the list.

## 6. Not looked at, and why

- 37: Hunter did not press Save on Kestrel's Role box or press Delete on her: she was to end untouched. The Role Member and Undo case was walked on Harrier.
- 36: the phone engine cannot hold, drag or swipe, so those were done with touch in Chrome, as Ranger only, not Hunter. On the phone engine a scroll to a control was made by script.
- 36: right click, Delete and Ctrl+Z were done as Ranger only.
- 36: the leave was filed by Saber for Ranger; no waiting leave was approved.
- 41: the second failed line (150 on in the bell) was seen once.
- Fit, wrapping and exact looks: NOT DONE, judged elsewhere.
- Not every settled picture was opened; the results above rest on the deciding ones, the words read from the page at the press, and the reloads.

## 7. Pictures and branch

- 411 pictures, all in this folder, with `steps.txt`.
- Branch: `claude/cloud-walk-614-w2`.

END: 4 of 4
