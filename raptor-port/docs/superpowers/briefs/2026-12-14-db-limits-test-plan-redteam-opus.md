# Red-team report: [DB-LIMITS-TEST] plan v1 (fresh, blind Opus, 14 Dec 26)

**What I read:** the plan, the tries list, the brief, the platform section of how-we-work-when-needed, the full rows for D3402, D3455, D4027, D4033, D4034, D3366, D3364, D1749, D3387, D3941 (plus D3076, D1753, D2264, D2602, D3373, D1751, D2212, D2258, D3942), the code-apps research, the work-environment look, the hosting-trial plan, `pa-publish-lib.mjs` and `pa-publish.mjs` (by search), the [M365-HOSTING-TRIAL] and [DB-LIMITS-TEST] items in OUTSTANDING, and the designers' lists (searched only, for V1's row counts).

**What I checked on his PC, without reading any values:** `pac` is **not installed** (`where pac` finds nothing). `pa` and `dotnet` are installed. The private file holds exactly five names: PA_TENANT_ID, PA_ENVIRONMENT_ID, PA_ADMIN_OBJECT_ID, PA_MEMBER_OBJECT_ID, PA_ADMIN_SIGNIN.

**Microsoft pages opened:**
- "About trial environments" (learn.microsoft.com/power-platform/admin/trial-environments, updated 16 Oct 26)
- "Change a user name and email address" (learn.microsoft.com/microsoft-365/admin/add-users/change-a-user-name-and-email-address)
- "Add another email alias for a user" (learn.microsoft.com/microsoft-365/admin/email/add-another-email-alias-for-a-user)
- "How UPN changes affect OneDrive" (learn.microsoft.com/sharepoint/upn-changes)

Most serious first. Where I say "belief", I did not confirm it.

---

## 1. CRITICAL: the different-email user, done as written, has the same email and sign-in name again, so E1 proves nothing (brief items 2, 3; D4034, D3455)
- **Failure:** §2 (2) has him give the third user "a second address made primary" in the Microsoft 365 admin centre. Microsoft's page "How UPN changes affect OneDrive" says: "You can change a user's UPN in the Microsoft 365 admin center by changing the user's username or by setting a different email alias as primary." The UPN is the sign-in name. So making the alias primary there moves the sign-in name with it, and the email and sign-in name end up the same again. That is exactly the case D4034 exists to avoid, and E1 would report "email works" on a user where the two never differed.
- **Two lesser causes:**
  - Alias changes "can take up 24 hours" (the alias page), and UPN changes "several hours" (the UPN page). In one 45-minute sitting, the database's user list may already hold the old address when the user first signs in.
  - D4034's reading says the plan names which page. §2 names none.
- **Fix:**
  - Change the third user's **sign-in name** (Entra admin centre → Users → the user → Edit properties → User principal name) and leave the mailbox's address alone. Alternatively, set the primary address in the Exchange admin centre. That it leaves the sign-in name unchanged is my belief, to be checked on screen.
  - Name that page in §2.
  - Before the user first opens the environment, have him send a cropped screenshot showing that the two fields on the Entra user page differ. Wait until they do, and record when the change was made.
  - Run E1 last in round 1, not first, to allow for propagation.

## 2. HIGH: private values the masking does not know about (brief item 1)
- **Failure:** §1 and §4 rely on the hosting trial's masking, which replaces only the five names in the private file. This test creates or reads many more private values, none of which would be masked in the report, the evidence, the harness copy or chat output:
  - the member's and the third user's sign-in names;
  - the third user's object id and second address;
  - every user's own id inside the database (different from the Entra id). The database's "missing privilege" errors name these, and §3.1 records "the error's shape";
  - the database's org address (`…dynamics.com`), needed for `pa app add data-source --org-url`;
  - the harness's app id, the solution and publisher ids, connection ids and flow ids;
  - the play link, which carries the environment and tenant ids;
  - E1's own results, which are email addresses and sign-in names by design.
- **Second failure:** stop 3 "refuses the work tenant's domain outright". That means writing his work domain into a script, which D3364 forbids if it ever reaches the project. The existing library already refuses anything that is not `.onmicrosoft.com`, which is the safer allow-list.
- **Fix:**
  1. Add the new values to the private file and to the masking.
  2. Before anything enters the project or a chat, run a sweep that refuses any GUID, email-shaped text, `dynamics.com`, `onmicrosoft.com` or `powerplatformusercontent` text not on a list of made-up values. This catches ids nobody thought to list.
  3. Send all Playwright and harness output (console, traces, file names) through the masking.
  4. The harness copy that goes into the project leaves out `power.config.json`, `.power/` and the generated folder, then goes through the sweep.
  5. Drop "work domain refused by name" and keep the allow-list.

## 3. HIGH: the import tool `pac` is not installed, and the existing checks cannot read its answers (brief items 1, 2)
- **Failure:** §3.1 and §4 (3) assume `pac solution import` and "the signed-in account asked twice, both `pa` and `pac`", reusing the library "read blind four times". But:
  - `pac` is not on his PC, so installing it brings in a second tool with its own stored sign-in;
  - the library's checks are written for `pa`'s documented answers. `pac auth list` marks the active profile with `*`, and the words check refuses any `*`, so every `pac` check would refuse. A `pac` check is therefore new code that nobody has read, not a reuse;
  - `pac auth create` signs in through the system browser by default. If that browser, or Windows itself, holds his work account, the sign-in may pick it. The hosting trial guarded `pa` with an InPrivate window; nothing similar is planned for `pac`. That it could pick the work account is my belief, not tested.
- **Fix, recommended:** drop `pac`. He imports the solution zip by his own clicks (make.powerapps.com → Solutions → Import) in the test admin's browser profile, with the agent naming each page. It is still one import, repeatable and listed in the report.
- **If `pac` is kept:**
  - install a pinned version;
  - sign in with `pac auth create --deviceCode`, completed in a private window;
  - write a new `pac` check with tests, read like the library was;
  - put an explicit `--environment` on every `pac` command.

## 4. HIGH: deleting an unmanaged solution leaves everything behind (§3.1, §7)
- **Failure:** the plan says the build is "removed at the end by deleting the solution". Deleting an **unmanaged** solution removes only its container. The tables, roles, flow, connection references and the "Talon limits" app all stay in the environment.
- **Fix:** say plainly that removal is either (a) the environment lapsing, which also removes the hosting trial's app, or (b) deleting each component by name from a written list. Alternatively, pack the solution as managed so that deleting it removes its parts; whether that works for a solution packed from source is to be checked, not assumed.

## 5. HIGH: a push could overwrite the hosting trial's "Raptor" app (stop 4)
- **Failure:** stop 4 says only "Talon limits" is ever named in a send. But `pa app push` names no app: it pushes to whatever app id `power.config.json` in the current folder holds. A push run from `raptor-port/`, or with a copied config, would overwrite the hosting trial's "Raptor" app (Version 6) with the harness. The reused `checkConfig` also hard-codes the build folder `dist-powerapps` and looks only at the environment, not the app.
- **Fix:**
  - Add the Raptor app's id to the private file.
  - Every harness send refuses a config that holds that id, and requires the harness's own app id, pinned after its first push.
  - Make the build folder a setting of the new script.
  - Every `pa` command that talks to Microsoft goes through the stops, including `pa app add data-source`, `init` and `share`, not only imports, pushes and flow changes.

## 6. HIGH: writing a results row on every call loses results and skews the races (§3.2)
- **Failure:** "every call also writes a `talon_result` row" as the signed-in person. Two problems:
  - Accounts on the narrow roles have no right to create rows there: the "none" role, append-only, and own-rows-only unless the table is included. Their results fail to save on exactly the permission tries.
  - The extra writes go through the same pipe in the races (C1, C2, K1), and on the tab killed after each write (C3). That changes the timings and the "request count", and in C3 the result row itself may be the write that is lost.
- **Fix:**
  - The main record is the page log, read by Playwright into a file in the chat's folder on D.
  - Results rows are written after each try, in one batch, as the test admin, and are never counted in the measured calls.
  - Every test role gets create-own on `talon_result`, or the results table is left out of the role design entirely.

## 7. HIGH: C4's "reply that never arrives" has no method, and the obvious ones test something else (brief item 2)
- **Failure:** the plan does not say how a lost reply is made. Going offline, or blocking the request, means the save was **never sent**. That is a different result from "the save landed and only the reply was lost", which is what C4 is meant to prove ("no OIL awarded twice").
- **Second gap:** the player handles the calls itself and has hidden retry settings (the research). It may re-send by itself, which would be a double write that the app never asked for.
- **Fix:**
  - In Playwright, intercept the player's database request, let it reach the server and finish there (`route.fetch()`), then drop the reply before the page sees it (`route.abort()`).
  - Count the rows created afterwards, to catch the player's own re-sends.
  - If the request cannot be intercepted (the player may route it through Microsoft's own relay), C4's verdict says "only 'never sent' could be tried".

## 8. MEDIUM-HIGH: M1 needs more than "one Teams connection", and the phone step may touch his work Teams (brief items 1, 2)
- **Failure, the connections:**
  - The flow's trigger ("a row is added") uses the database's own connector, so it needs its own connection, besides Teams. That makes two connections to approve, not one.
  - A flow brought in through a solution import is switched off until its connection references are mapped. The plan does not say how they are mapped, or who switches the flow on.
- **Failure, the recipient:**
  - The hosting plan §0.1 left the member (Ranger) with no Microsoft 365 seat, so Ranger has no Teams and cannot receive a message.
  - "On his iPhone" means a Teams app signed in to a test account. If his iPhone's Teams or Authenticator holds his work account under his workplace's app rules, adding a test-tenant account to that app touches a work-managed app. That this is possible on his phone is my belief, not checked.
- **Fix:**
  - Name the recipient: the third user, who has Business Basic. Check that the Teams part of that licence is switched on.
  - List both connections in his sitting.
  - Map the connection references at import and switch the flow on, through the stops.
  - Prove M1 first on Teams on the web in the third user's PC profile.
  - The iPhone step runs only after he has been told the work-app point plainly and chooses.

## 9. MEDIUM-HIGH: the licence dates may end round 2 early, and a trial environment cannot be backed up (brief item 4)
- **Failure, the dates:**
  - The 25-seat counts on his Billing page match Microsoft's trial-subscription pattern ("a set number of licenses (usually 25)", trial-environments page).
  - The Business Basic date "1/7/2027" has an unconfirmed day/month order. Read month first, it is 7 Jan 27, the same day the environment ends.
  - If Business Basic lapses then, extending the environment to about 6 Feb does not save Teams or the third user's mailbox, so round 2's M2–M4 and any E1 re-check fail. §1 is silent on this.
- **Failure, the data:** Microsoft says a standard trial can only be created and deleted, never backed up, and is "disabled and deleted" at its end. If he misses the 7-day extension window (about 31 Dec–6 Jan, over the holidays), every result row and the hosting trial's app go together.
- **Fix:**
  - Before the build, settle the date order and whether each subscription renews by itself (Billing → Your products).
  - Export the results to the chat's folder on D after every try.
  - Put the extension on a dated reminder with a backup day, and note that only the trial environment's admin can press it.
  - Say in §1 what is lost if round 1 is not done by 7 Jan and no extension is made.

## 10. MEDIUM: deleting the whole working folder breaks D3373 (§7)
- **Failure:** §7 deletes all of `D:/raptor-work/398-db-limits/`. D3373 lets a chat delete its copies and builds, never its written results: readers' reports (the brief says another reader's work is stored there), logs and pictures.
- **Fix:** delete the browser profiles (first) and the builds only. Keep the reports, logs and exported results, as D3373 says.

## 11. MEDIUM: an ordinary account may silently be an admin, and the set-up misses steps (brief item 3)
- **Failure, hidden admin rights:**
  - The plan never checks that the member and the third user hold no admin role in Entra. A tenant Global admin or Power Platform admin is given System Administrator rights in Dataverse environments; this is my belief, from memory of Microsoft's admin pages, not re-checked.
  - It never lists each account's database roles before the permission tries. Users added to a trial may be given Basic User or Environment Maker automatically, which is also my belief.
- **Failure, missing steps:** these are not assigned to anyone in §2:
  - adding the new user to the environment;
  - giving each user its test role;
  - sharing the harness with the member and the third user.
- **Fix:**
  - §2 (1) says "no admin role" when the third user is made.
  - Before round 1, he sends screenshots of each ordinary account's directory roles and database roles.
  - The adding, role-giving and sharing steps are named, each with its doer.

## 12. MEDIUM: V1's made-up data is far bigger than one day allows (brief items 2, 4)
- **Failure:** the plan gives no size for "two years of made-up rows". Fable's list asks for about 211,500 rows (1,500 days at 30 KB each, 60,000 items, 150,000 log rows), one save per row through the harness. That is:
  - more than five times a person's 40,000 requests a day;
  - limited to 6,000 requests per 5 minutes per person;
  - many hours of a driven browser tab;
  - possibly more than a trial environment's database room, especially if auditing is switched on for later tries. That limit is my belief, unchecked.
- **Fix:** round 1 seeds Astra's boundary sizes: 2,001, 5,001 and 20,000 rows. Read the database room before and after seeding, with a cap set in advance. Count the seeding's own requests and time as the plan already intends.

## 13. MEDIUM: the test account is not checked against the IT side's restrictions (D1749, D3387)
- **Failure, the baseline:** the plan never confirms that the connector rules and the environment settings the hosting plan wrote down (§0.4: connector rules, Managed Environments, code apps on, browser rules at default) are actually in place, or records what this test changes (auditing, deleted-row recovery, connections). The hosting plan says such a change must not quietly alter findings. Without the connector rule in place, a route using a connector the work environment blocks would pass here and prove nothing there.
- **Failure, routes the IT side would forbid:**
  - C3's Power Automate route runs as the flow's owner (the test admin), so its writes go round the member's role.
  - A database function is a low-code plug-in, which D1749 rules out (no plug-ins).
- **Fix:**
  - Record the environment's settings from his screenshots before round 1, and log every change made during the test.
  - Label any route the IT side's restrictions would forbid "works here, not allowed there".
  - Report the flow-owner identity next to C3's result.

## 14. MEDIUM: the rulings and who builds what (§8 Q1, brief item 5)
- **Risk level of the safety stops:** they guard his accounts and the sign-in, which is high risk by D2258 and his global rule ("the latest Fable, high"). For comparable work, the hosting trial's sign-in (T2), a fresh Fable designed it. Q1 gives the stops to Opus without stating the risk level.
- **Q1 splits §4 between two builders:** the stops inside the harness (the table list, the environment and account check at the top of every page) are in the harness, which Q1 gives to Astra.
- **Second reader:** the practice solution's security roles touch permissions. Under D3941's reading, a risky Astra build gets a fresh Fable in Astra's seat beside the fresh Opus, not one Opus alone.
- **Trial end date:** the Model B trial ends about 26 Dec, in the middle of round 1. The plan does not say who builds after that.
- **An unnamed clash:** the platform page's D2602 line still reads "nothing of it built or tried before that step". D3402, the later ruling, orders a Teams try. Under D90 and D201 the clash should be named and the page line fixed as a records fix.
- **Fix:** state the risk level of each part. Either Fable designs or builds the stops, or say why it is not needed. Put all of §4, the in-harness half included, under one builder. Name the second reader for the roles. Say who builds after 26 Dec. Name the D2602/D3402 clash and fix that line.

## 15. LOW-MEDIUM: Q2 does not cover everything the agent will send (D3366)
- **Failure:** Q2 asks only about clicking through the harness. D3366 covers publishing only. Neither covers the solution import, data sources, giving roles, sharing, switching the flow on, environment settings, seeding, or deleting at the end.
- **Fix:** Q2 lists every kind of change the agent will make in his test environment, each through the stops.

## 16. LOW: the request count and the account check
- **Request count:** the player batches calls internally and passes the app no reply headers, so the "request count" is the app's own count of calls, not Microsoft's count of requests. Label it that way, including later in V3.
- **Account check in the harness:** the harness is served from a public address. Compare the environment and account against one-way digests, as the hosting trial's T2 does, never the literal values built into the page.

---

## Order, date and effort (brief item 4)
- **The date:** 17 calendar days to 31 Dec, across Christmas. Ahead of round 1 come Q1 and Q2, building the solution, harness and stops, and two reads of the stops before the first send. That leaves roughly 10 to 12 days for 13 tries, guessed at 20 to 57 hours plus about 4 hours of set-up, each claimed limit run twice. It is possible at Astra's 20-hour guess; it is not credible at Fable's 57.
- **What decides it:** his availability, not agent hours:
  - the sitting (now longer: password change and two-step sign-in set-up for the new user, the Entra check from #1, the role screenshots from #11, two connections from #8);
  - waiting for the sign-in name change to spread;
  - the phone tries;
  - the extension window.
- **Recommended order:**
  1. His sitting within the next few days.
  2. G1, C2, C1, C3, C4, K1, P2, U2, W1.
  3. T1, V1 (smaller, per #12), M1.
  4. E1 last, once the name change has spread.
  5. Export results after every try (#9).
- **If round 1 runs past 7 Jan with no extension:** the unfinished tries and all stored results are lost (#9). The plan should say so in §1.

## Where I am unsure, and what would settle it
- Whether the Exchange admin centre's primary address leaves the sign-in name alone: try it on the third user and look at the Entra page.
- Whether `pac` signs in with the Windows or browser account without asking: moot if `pac` is dropped.
- Whether a trial environment caps database room: the admin centre's capacity page, before and after seeding.
- Whether tenant admin roles give System Administrator in Dataverse: Microsoft's "Security roles and privileges" page, or the test itself, by listing roles.
- The licence date order and auto-renewal: Billing → Your products.
- Whether his iPhone's Teams sits under his workplace's app rules: his own knowledge; ask him.
- Whether the player's database request can be intercepted for C4: one try in G1.

Rulings: none recorded (read-only reader).
