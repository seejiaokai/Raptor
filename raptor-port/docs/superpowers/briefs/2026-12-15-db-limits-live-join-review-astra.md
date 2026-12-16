# Chat 402 · Live-join plan review · Round 1

**Verdict — build after the named fixes.**

The two-part sitting is worth keeping. The plan does not yet establish that the first part is safe, or that it can collect enough information to make the second part work.

I found **four blockers, five high-priority findings and two medium-priority findings**. These are findings against the plan. I have made no assumptions about which fixes the other Astra session has completed.

## 1. Is observe-then-act safe?

| Question | Verdict |
|---|---|
| Can observation send a change? | The plan does not yet rule it out. |
| Can it retain sign-in material? | Yes. The browser profiles intentionally retain sign-ins. The proposed records also need tighter restrictions. |
| Can it reach a wrong destination? | Yes. The first observation precedes confirmation of the destination. |
| Can a refused request leave a value-free record? | Yes, with a narrower recording rule. |
| Can that record alone establish an exact, safe operation? | No. It loses information needed to distinguish permitted changes from forbidden ones. |

## 2. Ranked findings

### Blockers — settle before building 6a

**B1 — The first observation depends on checks it is supposed to establish.**  
§2.1, §11, §13.2–13.4, B6, D15–16.

The plan opens pages and checks every documented database answer before establishing the destination. The starting host list also awaits approval in 6b. Yet the ordinary checks require an approved destination and a recognised operation.

Following all the rules stops the first observation. Relaxing them risks contacting the wrong database.

**Fix** — Define a separate, strictly read-only first stage. Approve its initial destinations and permitted reads before the sitting. Establish the test admin, tenant and environment from the maker page first. Confirm the database address before contacting it. Only then permit the remaining reads. Test the entire sequence from an empty approval record.

**B2 — Observation has two conflicting definitions of a permitted read.**  
§2.4, §13.3–13.4, D13–15.

The ordinary rule permits reads to listed destinations. The new rule requires an approved request description. D13 expects even read-shaped submissions to be refused. The pages whose behaviour 6b needs to learn may consequently never finish loading.

Microsoft also documents that visiting an environment can itself cause an eligible user to be added. That matters particularly to the one-time check of the third account. [Microsoft’s user provisioning guidance](https://learn.microsoft.com/en-us/power-platform/admin/add-users-to-environment)

**Fix** — Give observation one explicit list of approved reads. Everything else stops. Preserve the third account’s before-record before that account visits the environment. Distinguish changes requested by the test from Microsoft’s own automatic activity. Require an independent check of what arrived at the test server.

**B3 — The proposed value-free record can retain values and cannot establish an exact match.**  
§3, §13.3, P9, D14.

A short ordinary word can be someone’s name or other private information. A control’s visible name can contain an account or address. Conversely, classifying two different fixed choices merely as text loses the distinction between them.

**Fix** — Retain only words from a preapproved public vocabulary and fixed classifications. Exclude free text from page outlines. Treat every unknown part as unresolved. Require independent documentary or approved test evidence for every consequential fixed choice before permitting a real operation.

Expand P9 to cover ordinary names, short private words and changing control labels. Require two different consequential choices that produce the same recorded description to remain blocked.

**B4 — Direct database administration needs your word.**  
§13.3, §13.8, D4041, D4043, D4045, D4051.

The approved proposal specifically described clicking through Microsoft’s pages. Calling the database directly from an already signed-in browser changes the method you approved.

The later decisions expressly distinguish the IT kit, browser scripts and clicking through Microsoft’s pages. The kit permission covers tables only.

**Fix** — Keep the approved page-clicking route as the default. Obtain your explicit agreement before enabling direct administrative changes, covering roles, flows and removal together. The offline build can proceed with that route disabled.

### High priority

**H1 — The first rehearsal asks for operations the guard must refuse.**  
§2.4, §7, §13.4 step 6, D5, D11.

A change or deletion must name a row the test actually created. The proposed rehearsal uses a made-up row before any practice row exists.

**Fix** — Separate offline rehearsal from live observation. Rehearse missing-row cases offline. Capture existing-row operations only once an approved practice row exists and its ownership is verified.

**H2 — Removal is learned too late.**  
§8, §13.4, D18.

The app is already published and shared before the plan learns how to remove it. A failed observation or review can therefore leave it behind. The same problem applies to connections.

**Fix** — Require a verified removal procedure before creating or sharing each kind of object. Where its exact form cannot be known beforehand, establish an approved manual removal procedure and identify who will perform it.

**H3 — The proposed privilege answer can understate access.**  
§5.2, §13.3, R7.

Microsoft explicitly says `RetrieveUserPrivileges` reports inherited team privileges at basic depth even when the team grants wider access. The test could consequently credit a restriction that does not exist. [Microsoft’s privilege reference](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/retrieveuserprivileges?view=dataverse-latest)

**Fix** — Require Microsoft’s effective-depth answers for every relevant privilege, alongside the direct roles, team roles and record-sharing checks. Add a test where a team grants organisation-wide access but the summary reports basic access.

**H4 — The flow sequence assumes evidence available only after another step.**  
§6, §11 step 8, §13.4 step 7, F11–12.

The plan expects a completed draft before connection approval, then expects to observe starting a flow before its first switch-on. Microsoft requires access to the underlying connections when adding a flow to a code app. [Microsoft’s code-app flow requirements](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/add-flows)

**Fix** — Establish the connection approvals before the first operation requiring them. Separate the off-state inspection from the first authorised run. If an operation cannot be demonstrated while off, record that limitation and require a separately reviewed first-run procedure.

**H5 — The first publish has two incompatible success conditions.**  
§2.3, §7, §13.5, S19.

If setup already creates the app, the first publish cannot also create exactly one new app. If the app receives its identity only after publishing, the plan needs an inert first version even when adding tables beforehand succeeds.

**Fix** — Specify separate creation and update paths. Require an inert first version whenever the identity needed for the account checks is unavailable. Never share until the subsequent approved version passes verification. Test both paths through interruption and recovery.

### Medium priority

**M1 — A sign-in surviving between sittings is retained sign-in material.**  
§3, §8, §11, §13.4.

The earlier plan acknowledges this. Playwright confirms that persistent browser profiles store cookies and local data. [Playwright’s browser-profile documentation](https://playwright.dev/docs/api/class-browsertype#browser-type-launch-persistent-context)

**Fix** — State the exception explicitly. Distinguish the approved browser profiles from retained evidence. Verify their removal at completion or abandonment, including an interrupted cleanup.

**M2 — The later security reviews are too narrow.**  
§13.7, D4040, D1411.

A later change to which accounts, destinations or operations are accepted can change actual permissions. Calling it a data-only change does not remove that consequence.

**Fix** — Require the additional security reader whenever a 6b or 6c addition changes sign-in handling, permitted destinations, access or retained information. Keep the lighter review for genuinely descriptive corrections.

## 3. Microsoft documentation check

**I found no misspelled interface name among those explicitly named in §13.3.** I found several qualifications that matter to the build.

| Planned interface | Published position |
|---|---|
| `WhoAmI` | Correct. Returns the database user, organisation and business unit. [Reference](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/whoamiresponse?view=dataverse-latest) |
| `RetrieveCurrentOrganization` | Correct. Requires an access-type argument. The organisation details are inside the returned detail record. [Function](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/retrievecurrentorganization?view=dataverse-latest) · [Return details](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/organizationdetail?view=dataverse-latest) |
| `systemusers` | Correct. Microsoft exposes directory identity, username and primary email separately. Do not assume the last two agree. [Reference](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/systemuser?view=dataverse-latest) |
| Table definitions | Correct. The published collections include `EntityDefinitions` and `RelationshipDefinitions`. [Reference](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/use-web-api-metadata) |
| `solutions`, `publishers`, `roles`, `pluginassemblies` | All correct. [Solutions](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/reference/entities/solution) · [Publishers](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/reference/entities/publisher) · [Roles](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/reference/entities/role) · [Plug-ins](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/reference/entities/pluginassembly) |
| Role changes, team membership and sharing | Documented. The effective-depth qualification in H3 applies. [Teams](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/team?view=dataverse-latest) · [Record sharing](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/reference/retrievesharedprincipalsandaccess?view=dataverse-latest) |
| `workflows` | Correct for solution-aware cloud flows. Microsoft confirms that flows created through the documented route start off. This does not establish the behaviour of every maker-page save. [Reference](https://learn.microsoft.com/en-us/power-automate/manage-flows-with-code) |
| Code-app identity and flow calls | Supported. Microsoft documents the identity query and solution-aware instant flows using the Power Apps trigger. [Identity query](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/add-dataverse-action-function) · [App context](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/retrieve-context) · [Flows](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/add-flows) |

One further qualification applies across the change operations. Microsoft distinguishes an update from an operation that can also create a missing record. D14 needs to cover that distinction explicitly. [Microsoft’s conditional-operation guidance](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/perform-conditional-operations-using-web-api)

### Private host table

I checked each category without reproducing the private table.

| Category | Result |
|---|---|
| Database, maker pages and player | Published families confirmed. |
| Served app content | Family confirmed. The exact naming assumption needs independent confirmation. |
| Management and automation services | Published families confirmed. One automation interface is expressly **unsupported** for customer use. |
| Environment-specific service | The proposed 30-and-2 formatting is documented for a particular service. It is not a general rule for every environment-specific address. |
| Sign-in and static content | Incomplete. Microsoft lists additional required services. |
| Telemetry and Graph | The named services exist. Graph is documented for user information. Blocking it may affect page loading. |

Sources include Microsoft’s [Power Apps requirements](https://learn.microsoft.com/en-us/power-apps/limits-and-config), [Power Automate requirements](https://learn.microsoft.com/en-us/power-automate/ip-address-configuration), [Power Platform endpoints](https://learn.microsoft.com/en-us/power-platform/admin/online-requirements), [environment address formatting](https://learn.microsoft.com/en-us/power-automate/desktop-flows/how-to/set-runowner-desktopflowconnection), [code-app hosting](https://learn.microsoft.com/en-us/power-apps/developer/code-apps/how-to/embed-iframe) and [unsupported automation interface warning](https://learn.microsoft.com/en-us/power-automate/manage-flows-with-code).

**The starting table is a reasonable draft. It is not ready for approval.** Microsoft's connectivity lists establish which services exist. They do not establish that every operation at those destinations is appropriate for this test.

## 4. What I would build

**Build after the named fixes.**

Before 6a, the revised plan needs B1–B4 resolved and H1–H5 reflected in its failing tests. The two medium findings should be incorporated in the same revision.

The offline work does not require another sign-in. Direct administrative changes must remain disabled pending your decision.

I recommend a focused second review of those corrections. There is no reason to reopen the entire earlier plan.

**Checks** — Read the requested plan sections, private supplement, Fable H1, governing decisions and related safety rules. Checked Microsoft’s published references and Playwright’s documented behaviour. No live Microsoft requests, account access or executable tests. The prohibited files were not opened.

**Walk:** not performed · **Changes:** none · **Rulings:** none.