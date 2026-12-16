# Astra review — Chat 400 | DB-LIMITS-TEST

**Verdict — Build after the named fixes.**

The three-table design is sound. The two amendments can be brought together without another planning round. I would keep the separation from the hosting trial, the independent account checks, the private evidence, and the three blind reviews.

I would **not authorise the first live run under the present plan**. There are ways it could reach the wrong destination, and several of its permission tests cannot give a reliable answer as written.

I found 15 issues, ranked below. Each includes the case I would make fail first.

## 1. Wrong account, environment or app

### A1 — Critical. The first publish can overwrite another app

**Failure.** Give the first publish the identity of an existing app other than the hosting app. The proposed first-publish check accepts it. The publishing tool could update that app, and the check afterwards would accept its identity as the new permanent one.

**Cause.** Fable §1.1 B–C treats an unfamiliar app identity as sufficient evidence of a new app. Its own milestone expects that case to be refused.

**Fix.** Start in an empty, dedicated folder. Record the existing apps first. Accept only the untouched settings made by this run's initialisation. If initialisation supplies an identity, establish where it came from before publishing. Otherwise require no identity until creation. Afterwards, require exactly one new app, with the expected name, owner and identity, and every existing app unchanged.

A lost reply or interrupted first publish must lead to reconciliation against Microsoft's app list before any retry. Prevent two first publishes running together.

**Fail first.** Existing unfamiliar app, interrupted first publish, two simultaneous attempts, and an identity introduced between initialisation and publishing.

### A2 — Critical. The database address is never independently tied to the test environment

**Failure.** The private settings contain the correct test tenant and environment but the address of another database. The domain check passes. The kit could contact that other database.

**Cause.** A Microsoft database address is accepted by its ending. The organisation's identity is then accepted on first sight. Microsoft's sign-in discovery confirms the tenant only.

I reproduced the latter point with made-up values in the existing checking library.

**Fix.** Before the kit contacts a database, independently obtain the test environment's tenant, environment, organisation and database address from Microsoft's signed-in environment information. Require all four to agree. Keep that approved combination privately and compare it before every operation.

Microsoft provides these relationships through its [Dataverse discovery service](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/discovery-service).

**Fail first.** Right tenant, right environment, wrong database in the same tenant. Then repeat with another tenant's database.

### A3 — Critical. Windows can attempt the wrong account before the kit refuses it

**Failure.** The saved test-admin sign-in expires. The behaviour described in amendment 2 allows Windows to try its own signed-in account. If that is a work account, the attempt has already happened before the kit checks who it got.

**Cause.** The account check protects the write. It cannot undo an attempted sign-in. A successful check immediately beforehand does not guarantee the following call will select the same account.

**Fix.** Establish from the kit's private review whether every signed-in call can be restricted to the selected test account, including when its saved sign-in has expired. If that cannot be established, stop before using that route and tell him. Use the agreed maker-page fallback where necessary.

D4045 permits Windows to retain the test admin's sign-in. It does not grant permission to try his work account.

**Fail first.** Missing and expired saved sign-ins, with a different Windows account available. Simulate these cases without signing into a real wrong account.

### A4 — Critical. The browser guard can approve a different change from the one actually sent

**Failure.** The page shows the test environment, but a request identifies another environment in its contents. Alternatively, the driver declares a practice role as its target while the selected row belongs to something else.

**Cause.** Fable §1.1 E checks the address, the declared target and some request details. It does not establish that the outgoing change is precisely the approved operation on the approved object.

There is another gap. Playwright documents that [page interception takes precedence over browser-wide interception](https://playwright.dev/docs/api/class-browsercontext), and that service workers can escape the latter. C4 introduces its own interception.

**Fix.**

- Permit only recognised changes to exact approved objects, including the destination and identity carried inside the request.
- Refuse an unrecognised or ambiguous change.
- Check the actual selected object against the private record of things created.
- Use one interception path for the safety checks and C4. Block service workers and unchecked redirects.
- Recheck the account after any interruption, account change or new window.

**Fail first.** Wrong environment inside an otherwise acceptable request, an approved name attached to the wrong selected object, and C4 attempting to send outside the guard.

### A5 — High. The third account and recipient can be changed without invalidating the original approval

**Failure.** Replace C's directory identity with a different user's valid identity in the same tenant. Sharing could reach that person. Replace C's email with another address in the same domain and the Teams check could also accept it.

**Cause.** The permanent check covers only the original five hosting values. The new identities and addresses are largely checked for shape.

**Fix.** Independently establish the three accounts' directory identities and database identities, including C's distinct email and sign-in name. Approve and retain the complete relationship. Refuse later changes until reconciled against Microsoft's records.

The existing publishing check also accepts an account answer containing only the expected email. I confirmed that with made-up inputs. Require the stronger identity evidence wherever Microsoft supplies it.

**Fail first.** Correct domain, wrong person. Also swap B and C's database identities while keeping their browser profiles unchanged.

### A6 — High. The kit's approval can survive a change of inputs

**Failure.** Take the before-picture and pass the identity check. Then change the proposed table ownership, solution or target settings before installation. The earlier approval can still satisfy the stated conditions.

**Cause.** Amendment 2 checks the age and identity of the before-picture, but does not bind the entire approved operation to it.

**Fix.** Tie the approval to the exact target, account, run folder, table definitions, solution, publisher, reviewed program and successful identity check. Recheck them together immediately before installation. Consume the approval once.

An interrupted installation requires a fresh inventory of what actually exists. Never switch straight to the fallback and start creating tables over a partial installation.

**Fail first.** Substitute one input after approval, reuse approval after a failed call, or present a successful identity check from another run folder.

### A7 — High. A Teams message can leave before the recipient check

**Failure.** A newly created flow contains the wrong recipient. It becomes active when saved, before the driver reads it back.

**Cause.** Fable §3 assumes there is always a separate opportunity to switch the flow on. Microsoft says [new cloud flows are on by default](https://learn.microsoft.com/en-us/power-automate/disable-flow).

**Fix.** Create flows using [unpublished drafts](https://learn.microsoft.com/en-us/power-automate/drafts-versioning) where available. Verify the complete saved definition, actual connection identities, permissions, trigger and recipient before publication. If a safe draft is unavailable, require an independently verified inactive trigger before saving.

For M1, use one fixed, independently verified C recipient. Never let a practice row supply an arbitrary address. Keep the flow inactive during seeding and unrelated tries.

**Fail first.** A first save which activates immediately, an extra recipient, a recipient supplied by a row, and an approved connection silently replaced.

## 2. Privacy and what remains on his PC

### A8 — High. Reusing the existing command runner is unsafe for the kit

**Failure.** The proposed runner passes a sign-in name or database address through the Windows command interpreter. The existing runner assumes every variable argument is a tightly checked identifier or a fixed word. The new values do not satisfy that assumption. It also closes keyboard input and hides the window, conflicting with the proposed interactive sign-in.

**Fix.** Keep the existing runner for its proven use. Start the private .NET program directly, with separate arguments and no command interpreter. Give the owner's interactive sign-in its own controlled launch. Capture private output without printing it to the agent's ordinary record.

**Fail first.** An argument containing punctuation meaningful to Windows, a path containing spaces, and an interactive sign-in started through the ordinary background route.

### A9 — High. A private .NET copy can still change Windows and leave material outside D

**Failure.** The first use of the building tools can create a development certificate in Windows. Package downloads and temporary material can also go into the user's normal folders.

**Cause.** Amendment 2 restricts inherited settings but does not completely specify the new settings needed for isolation. Its test K7 also conflicts with its instruction to redirect package storage.

Microsoft documents both [first-run certificate creation](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-environment-variables) and [separate download and temporary stores](https://learn.microsoft.com/en-us/nuget/consume-packages/managing-the-global-packages-and-cache-folders).

**Fix.** Before the first invocation, disable automatic certificate creation, Windows search-path changes, usage reporting and unnecessary background downloads. Redirect the tools' home, packages, download stores and temporary files into the private run folder. Check the resulting settings.

K7 should reject inherited locations and require the approved replacements. Never clear a shared package store as cleanup.

Also settle the third-party library reading of D4043 **before downloading it**. A Microsoft-operated download service alone does not establish Microsoft authorship.

**Fail first.** Ordinary user folders inherited, automatic certificate creation enabled, or packages restored outside the private folder.

### A10 — High. Masking known values leaves unexpected private information exposed

**Failure.** A failed sign-in returns an unfamiliar account address, or a tool prints an unexpected organisation identity, a private folder name or an access credential. None is necessarily among the known values being masked.

**Cause.** The proposed masking protects known values. The failure being investigated can introduce new ones. The public report also accepts permitted fields without fully specifying their permitted contents.

**Fix.** Print only predefined outcomes, account letters and safe counts. Keep raw answers private. Never print unchecked tool output, error messages, request contents or rejected filenames. Restrict report values as well as field names.

Keep sign-in and approval screens outside recording. Retain evidence without retaining reusable sign-in material.

**Fail first.** An unknown address in an error, a private value in a filename, an encoded value, and an otherwise permitted report field containing private text.

## 3. Permission results that could be wrong

### A11 — High. The proposed permission test cannot prove most refusals

**Failure.** B tries to change an existing issued record and is correctly refused. A opens it again and finds it still there. Fable's stated refusal rule requires no row, so it rejects a genuine refusal.

The allowed-read rule also fails when B legitimately reads C's record or an organisation-owned day.

**Fix.** Give each operation its own proof.

| Operation | Allowed | Refused |
|---|---|---|
| Create | Exact new row exists | No new row |
| Read | Expected record and contents returned | Known existing record inaccessible |
| Change | Exact change saved | Original contents and version preserved |
| Delete | Original record gone | Original record remains unchanged |

Use independent fresh reads, known starting records and the actual database response. Account for ownership only where applicable. Distinguish an empty result caused by restricted visibility from a missing record or failed request.

**Fail first.** All eight outcomes above, plus timeout, unavailable record, wrong owner and wrong record.

### A12 — High. The role checks can mistake a restriction for a database limit

**Failure.** An ordinary account can create an item but cannot link it to a day. C3 fails, and the report wrongly concludes that grouped saving is unavailable.

**Cause.** The role descriptions do not specify the necessary rights for every operation and relationship. Dataverse treats linking records as [separate privileges](https://learn.microsoft.com/en-us/power-platform/admin/security-roles-privileges).

There are two further contradictions.

- The role with no table rights cannot demonstrate an allowed table operation.
- The basic role may have no expected refusal among the selected operations.

**Fix.** Define one small permission table covering the four roles, three tables, ownership, links and each round-one action. Check effective rights, including team rights and record sharing. Prove the intended individual operations work before trying their grouped equivalent.

For the no-rights role, opening the app is the allowed control. For a broader role, select a genuine excluded action. Never invent an expected refusal.

**Fail first.** Missing linking rights, a shared row outside the intended ownership restriction, and a role switch whose previous rights persist.

### A13 — High. The two signed-in identities are not proved to belong together

**Failure.** The app reports B, while its database connection operates as C. Both are approved ordinary users. A check that merely recognises both can allow the race and misattribute the result.

**Fix.** Require the exact pairing of browser profile, tenant, app, environment, directory person, database person and organisation. Repeat the check immediately before releasing a waiting race and after every interruption.

Microsoft distinguishes the [directory identity from the database user identity](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/retrieve-context).

**Fail first.** B with C's database connection, the reverse pairing, and an account change after both saves have been prepared.

### A14 — Medium. A flow's owner does not establish whose authority performed each action

**Failure.** A flow belongs to A but writes through C's connection. Alternatively, M1 sends a Teams message without creating any database row from which to establish the sender.

**Cause.** The proposed evidence relies on the creator of a written row.

**Fix.** Record separately who owns the flow, who started it, which account each connection uses and what the resulting record or delivered message shows. Require evidence appropriate to each action. Keep an unproved identity explicitly unproved.

**Fail first.** A owns the flow, C supplies the connection, and a Teams-only action produces no database record.

## 4. What I cannot build as written

### A15 — The proposed sequence cannot produce the working test app

There are four connected problems.

| Problem | Required correction |
|---|---|
| Initialisation is subject to a settings check even though the settings do not exist yet. | Give initialisation its own empty-folder check and validate what it creates. |
| The first publish precedes adding the database connections. | Add and verify the connections before the first usable publish, or publish an inert first version and publish again after adding them. |
| The permitted commands do not include adding the database identity query or callable flows. | Add tightly restricted commands for those operations, with the same safeguards and failing tests. |
| The reviewed version is frozen before Microsoft generates the connection material. | Define which generated changes are expected, inspect them, and approve the exact resulting version before publishing it. |

Microsoft's [publishing reference](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/reference/cli) specifies one native Dataverse table per addition. It also documents a separate operation for the [database identity query](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/add-dataverse-action-function). Callable flows have [their own requirements](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/add-flows).

**Fail first.** Run the entire proposed sequence against stand-ins that behave this way. Require proof that the version shared with B and C actually contains all three tables and the working identity check.

## 5. Answers on ownership and C2

### Keep the proposed ownership

| Table | Ownership | Reason |
|---|---|---|
| `talon_day` | Organisation | Both ordinary accounts must be able to work on the same day for the competing-save and day-mark tries. |
| `talon_item` | User | Needed to distinguish own records from another person's records. |
| `talon_event` | User | Supports testing who created an issued record and whether either ordinary account can subsequently alter it. |

**No round-one try requires different ownership.** The event table needs an appropriate combination of create and read rights without change or delete. Test protection against both the creator and the other ordinary user.

The day table's ownership means its permission results cannot demonstrate owner-only access. Microsoft confirms that [organisation-owned tables have all-or-none access for each privilege](https://learn.microsoft.com/en-us/power-platform/admin/wp-security-cds).

### C2 still works without an extra unique key

The database already has a primary identifier for every standard table. [Microsoft allows the caller to supply it when creating a record.](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/create-table-row)

I would test it this way.

1. Derive the same record identifier from the same made-up business identity, including the type of record and relevant squadron.
2. Prepare B and C to create it independently, with distinguishable contents.
3. Release both together, then repeat with their order reversed.
4. Require exactly one successful creation, one genuine duplicate refusal and one surviving record containing the winner's original contents.
5. Repeat both requests and confirm neither overwrites the winner.

First prove that the code-app library actually passes through the chosen identifier. One surviving record alone is insufficient evidence because an [update-or-create operation can overwrite it](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/update-delete-table-rows).

If the library discards the identifier, record that route as unavailable. A flow that preserves it is a separate workaround to test.

C2 proves protection only where every writer derives the same identifier. It does not make the underlying business fields independently unique.

## 6. Corrections to the tests that must fail first

I would retain the proposed test families, with these changes.

- **S4–S5 and the milestone.** The unfamiliar first-app identity must genuinely fail before the fix. Require the correct refusal reason, so a missing setup file cannot earn a pass.
- **S14.** Repeat the destination and private-setting checks after the build and immediately before the account checks. The existing hosting tests already cover a build changing its destination.
- **D7.** Plant a forbidden browser action deliberately and prove the check detects it. A missing implementation alone proves nothing about enforcement.
- **R1–R4.** Replace the universal ownership and missing-row assertions with the operation-specific evidence above. Direct database probes remain reads only.
- **F1–F6.** Include first-save activation and actual connection substitution.
- **K3–K7.** Distinguish reviewed tool and package contents from unapproved executable material. A blanket refusal anywhere inside the downloaded tools could reject the approved tools themselves.
- **K10–K12.** Include existing role names in the installation refusal, capture the full before-inventory and compare immediately after installation, before further calls.
- **K15.** Add the owner's required stop **before he clicks** if Windows offers device registration or management instead of the expected choice. Detecting it afterwards is too late.

For every important safeguard, save a failing assertion demonstrating the specific dangerous behaviour, followed by its passing result. A failure because a function has not been written yet is insufficient on its own.

## 7. What I would cut

| Cut | Why it is safe |
|---|---|
| A separate commit for every failing test and every passing fix | Keep the failing evidence on D and group related changes. The three readers still receive one fixed finished version. |
| The old generic kit questionnaire and adapter framework | The real kit is identified. Implement only its approved route and the maker-page fallback. |
| A general-purpose browser automation checker | Restrict browser actions to a small set of approved operations, backed by the outgoing-request guard. Keep a simple structural check for bypasses. |
| Building all three flows immediately | Build M1 and the grouped-save route. Build the extra C1 flow only if earlier routes fail. |
| A general report-writing system | A fixed table of the 13 outcomes, permitted values and a privacy check suffice. |
| Repeating every permission probe at both doors during the milestone | Prove one table at the milestone. Complete the remaining direct-read comparisons in W1, as amendment 1 allows. |

I would not cut the independent destination checks, private evidence, removal record, account checks, first-publish protection or blind reviews.

## 8. Merged build order

1. **Opus reconciles the written plans.** Apply D4040–D4045, the real kit amendment and these corrections. Confirm the licence dates and settle the third-party download question.
2. **Build the private identity and destination checks.** Include the independent environment-to-database match, account pairings and permanent approvals.
3. **Build privacy protection.** Safe reporting, private evidence, the sweep and isolated building tools.
4. **Build the publishing safeguards.** Cover initialisation, first creation, subsequent publication, each database addition, identity-query addition, flow addition and sharing.
5. **Build the browser safeguards and removal record.** Include exact targets, his reserved clicks, the before-and-after inventories, and the fallback for creating tables.
6. **Build the kit wrapper.** Incorporate amendment 2's checks, the corrected isolation, single-use installation approval and immediate comparison. Keep amendment 1's table comparison and private-value checks.
7. **Build the permission and flow checks.** Include the operation-specific evidence, direct reads, connection verification and inactive-first flow creation.
8. **Build the private test app and round-one tries.** Test the full sequence with stand-ins, including interrupted runs and cleanup.
9. **Complete the independent reads.** Fresh Opus, fresh Fable and fresh Astra on the high-risk build under D4040. Retain the separate security-focused read under D1411. Resolve findings and check the fixes.
10. **At his sitting**, establish the accounts and evidence, preserving the third user's before-addition evidence. Prove a wrong destination is refused without sending anything. Complete the permitted Windows sign-in only after its safeguards hold.
11. **Create and independently verify the tables.** Stop on any unexpected result. Make the roles through the maker pages. Connect, inspect, publish and share the finished test app.
12. **Complete the milestone.** Prove B and C are independent, C's refused creation changed nothing, B's allowed creation survived reopening, and the hosting app remains untouched.
13. **Run the 13 tries in v2's order.** Repeat every claimed limit, report round one, then proceed to round two. At the test's end remove only what this test created, including the test-admin Windows entry and private build folder. Retain the written results and hashes.

---

**Final judgement — Build after fixes.** The most urgent corrections are A1–A7. The Windows account-selection issue must be resolved before the kit is allowed to sign in. The permission evidence and publishing sequence must be corrected before the milestone can count.

**Checks:** Read the requested plans, amendments, publishing code, tests and rulings. Checked Microsoft's relevant documentation and exercised the existing pure checks with made-up values. I did not open the excluded private files or kit contents.

**Walk:** Not performed. This was a read-only plan review. No live account, kit, database or publishing operation was attempted.

**Changes:** None. No files changed, committed or pushed.

**Rulings:** None this session.