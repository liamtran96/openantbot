# Plan: The bot settings dialog

The proposals from the research file
[`../research/features/bot-settings-ui.md`](../research/features/bot-settings-ui.md)
(batch 12, reference commit `42f86aefd`). The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project. This file adds to [`bot-profile.md`](bot-profile.md).

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The section
"New proposals from the update to `26a102f16` (v0.1.195)" has the new
proposal and facts. It read only the range `eb9059671..26a102f16`.

Updated on 2026-12-08 to commit `741b0e8684` (after v0.1.198, batch 24).
The section "Changes up to `741b0e8684` (after v0.1.198)" at the end has
the new proposal P1733 and the new facts.

Updated on 2026-12-12 to commit `3597bf62b6` (the tag v0.1.201, batch 26).
The section "Update to `3597bf62b6` (v0.1.200 and v0.1.201)" at the end has
the new proposal P1881 and the new facts.

- **Steps:** P680, P681 and P686 go to step 11. P682 and P683 go to step 6.
  P684 goes to step 16. P685 goes to the accounts step of P501. P687 adds
  new facts to P411, and P688 (the Bot API key) has no step.
- **State:** all open. Decide P680 first, with P513 (one UI mode): in the
  reference, the same click on a model changes the bot default in Simple
  mode and only the thread in Advanced mode.
  - **Changed by v0.1.190:** the reference removed that difference. A pick
    in a thread changes only that thread, in both modes
    (`src/components/ModelPicker.tsx:453`). P680 now follows the
    reference. Decide P1088 to P1092 (the section "Proposals from the changes
    up to `54a74441f`") with P680.
- **The main finding:** the dialog saves each field with a PATCH that has
  no revision, so the last write wins (`server/routes/bot-patch.ts`). The
  screen shows a field before the save, and the save waits 400 ms in memory
  (`src/state/bot-patch-queue.ts:160`). A model switch is right: the thread,
  the bot default and the reset to Ask go in one write
  (`server/store.ts:2049-2066`, `:2046-2064` at `54a74441f`).

## Proposals

The proposals are in order of importance.

### P680. One scope rule for a model change, the same in each view

- Target: `docs/plan/README.md` step 11 (threads, `bot-core` and
  `bot-desktop`). New facts for P513 (`docs/plan/engines-and-accounts.md`).
- Kind: better than the reference.
- **Problem in the reference:** the same click of an owner or an admin
  changes the bot default in Simple, but only the thread in Advanced. The
  scope starts at "thread" on each mount (`src/components/ModelPicker.tsx:230`).
  The full pane opened from the Simple list starts at "bot" (`:427-432`). A
  pick in the Simple list always writes the bot default for an owner or an
  admin (`:469`). The verification text of the reference gives only the
  default of Advanced (`docs/verification/bot-continuity.md:32`). A person
  who moves between views cannot know what a click does.
- Release problem: "A feature added, then removed or reversed". The UI mode
  changed in v0.1.94, v0.1.151, v0.1.152 and v0.1.182 (changelog.md
  section 6, row "The UI mode").
- Reason: one view (P513) and one rule remove the difference. The scope is
  data of the request, not a state of the view.
- Options:
  - a. One default for each person: "Only this thread". The person picks
    "Thread + bot default" each time. The server refuses the bot scope from
    a person who is not an owner or an admin, as the reference does
    (`server/routes/tasks.ts:280-282`).
  - b. One default: "Thread + bot default" for an owner or an admin, and
    "Only this thread" for a guest.
  - c. Follow the reference: the default depends on the view.
- Recommendation: a. It changes the least by surprise, and it matches the
  verification text of the reference.
- Also follow the reference for these parts:
  - With no thread (the model section of the settings), the change is
    always the bot default (`src/components/ModelPicker.tsx:469`).
  - A guest changes only the thread. The client treats each person as a
    guest until the owner check loads (`:233-234`).
  - After a change of the bot default, a notice names the threads that keep
    their own model (`:985-994`; `shared/thread-model.ts:17-22`).
  - The row "Use <bot>'s model" moves a thread back to the bot model
    (`src/components/ModelPicker.tsx:449-462`).
- **Changed by v0.1.190:** the problem is fixed in the reference, so P680
  follows the reference now. The reference has no scope buttons and no
  `scope` state. A pick sends `updateBotDefault = !threadId`
  (`src/components/ModelPicker.tsx:453`, the reset of a variant at
  `:478`). So a pick in a thread changes only that thread, for each person
  and in both modes. A pick with no thread (the Model section) changes the
  bot model. Option a is not what the reference does now: the person can
  no longer pick "Thread + bot default" from a thread. The parts to follow
  change too:
  - The first two parts stay. The guest refusal of the server is at
    `server/routes/tasks.ts:288-290`.
  - The notice after a change of the bot default is no longer in the
    picker. It stays only in the Model section as `ThreadModelsLine`
    (`src/components/bot-settings/ModelSection.tsx:36`).
  - The row "Use <bot>'s model" stays (`ModelPicker.tsx:431-447`).
  - P1088 gives the new form of this proposal. P1089 to P1092 add the start
    model of a new thread.

### P681. Follow the reference: a model switch is one write

- Target: `docs/plan/README.md` step 11, with step 10 for the reset to Ask.
- Kind: follows the reference.
- What the reference does:
  - The store writes the thread, the bot default and the reset to Ask in
    one save, before it changes memory (`server/store.ts:2049-2066`). Its
    doc comment says: "One write: never publish a new provider before its
    approval downgrade." (`:2049`).
  - "Only this thread" keeps a model on the thread only when it differs
    from the bot model (`:2056`).
  - "Thread + bot default" writes the current approval level onto each
    thread that follows the bot. A following thread that the new driver
    cannot keep at its level gets Ask. A thread with its own model does not
    change (`:1396-1404`, `:2059-2061`).
  - `ASK_NOW` is `{ approvalMode: "ask", autoApprove: false,
    alwaysAllow: [] }` (`:112`).
  - A failed write changes nothing. The desktop channel answers "The model
    switch could not be saved. No settings were changed."
    (`server/index.ts:3383-3391`).
- The refusals to follow (`server/index.ts:2615-2645`):
  - 409 while an approval grant is pending (`:2617`);
  - 409 `botBusy` for a new engine or model while the thread is busy. A
    change of effort only is allowed (`:2577-2580`);
  - 409 for the bot scope while the bot has an active group turn (`:2622-2628`);
  - 403 to leave Custom without the trusted desktop channel (`:2629-2633`);
  - 400 for a switch that needs Ask without `resetApprovalToAsk`
    (`:2634-2638`);
  - 409 for a reset to Ask while the thread or a group turn runs
    (`:2640-2643`).
- The rule for "needs Ask": the new driver cannot keep the current level,
  or the level is Custom and the driver changes
  (`packages/phone-protocol/src/approval-mode.ts:33-39`). The person
  confirms with "Switch with Ask" (`src/components/ModelPicker.tsx:470-477`,
  `:995-1014`).
- Better in one small point, a judgment call: the HTTP route of the
  reference has no `try` around the save (`server/routes/tasks.ts:408-411`).
  The state stays safe, but the error goes to the generic handler. Our
  command returns a typed refusal (`AGENTS.md`, "The runtime returns typed
  refusals").
- Reason: this is our rule of one transaction for each state change
  (`AGENTS.md`). The reference is already right here.
- **Changed by v0.1.190:** the proposal stays right, and its lines moved.
  The store write is at `server/store.ts:2046-2064`. The same write now
  also sets or clears `newThreadModel` (`:2057-2059`, see P1089). The
  refusals are at `server/index.ts:2618-2648`, and the desktop channel
  answer is at `:3388-3396`. The HTTP route still has no `try` around the
  save (`server/routes/tasks.ts:416-419`). "Only this thread" and "Thread +
  bot default" are now "a pick in a thread" and "a pick with no thread"
  (P680). The `ModelPicker.tsx` cites of this proposal are at `42f86aefd`.
  The confirm step for Ask is now at `ModelPicker.tsx:454-461` and
  `:951-967`.

### P682. Save a bot field first, show it after, with no wait in memory

- Target: `docs/plan/README.md` step 6 (settings and the data folder,
  `bot-core`), and step 7 (the settings panel through the event bus).
- Kind: better than the reference.
- **Problem in the reference:** the screen shows a bot field before the
  save (`src/state/store.tsx:1526-1554`). The change then waits 400 ms in a
  queue in memory (`src/state/bot-patch-queue.ts:160`, `:213-219`). A crash
  loses the edits of the last 400 ms. A page close sends the waiting edits
  only when the body is under 60,000 bytes (`:315-333`). A failed save puts
  the server copy back and shows the error only in the global banner, not
  in the section (`:183-201`; `src/state/store.tsx:2070-2077`).
- Release problem: "State lost at a restart". The reference fixed the same
  problem for threads ("Thread changes are saved before they're shown",
  v0.1.115) and for rooms (v0.1.120), but not for bot fields
  (`docs/research/changelog-check.md:191-192`, `:373`).
- Reason: our core runs in the process of the desktop app (D10). A save is
  a local command and needs no wait. The view shows the value that the
  event of the save carries.
- Options:
  - a. Save first, then show. A section shows "saving" and its own error.
  - b. Show first, with the save in the same command and no wait. A failed
    save puts the old value back and shows the error in the section.
  - c. Follow the reference.
- Recommendation: a.

### P683. A field save carries the revision that the person saw

- Target: `docs/plan/README.md` step 6. New facts for P412
  (`docs/plan/bot-profile.md`), which does this only for Undo.
- Kind: better than the reference.
- **Problem in the reference:** the PATCH of a bot has no revision, and the
  route reads none. The last write wins for each field. Two windows, the
  panel and the dialog, or a bot proposal can write over an edit that the
  person did not see. Each 409 of the route is a "busy" refusal, not a
  conflict check (`server/routes/bot-patch.ts:178`, `:349`, `:427`,
  `:465-505`, `:655-656`, `:708`, `:715-730`). A `profile-revision` exists,
  but only for the history snapshot (`:35`, `:159`, `:794-796`).
- Release problem: "Busy" and races between bots (v0.1.131).
- Reason: the revision is already in the profile (`server/profile-revision.ts:5-26`).
  The same check for each save costs little.
- Options:
  - a. Each save sends the revision of the bot. A different revision gives
    a typed refusal, and the view reads the bot again.
  - b. A revision only for the profile fields (name, title, soul and the
    other fields of the revision hash). The other fields keep "last write
    wins".
  - c. Follow the reference.
- Recommendation: a.

### P684. An app switch keeps the meaning of "all apps"

- Target: `docs/plan/README.md` step 16. New facts for P259
  (`docs/plan/connected-apps.md`). P259 covers
  `src/lib/bot-app-access.ts:34-42`. This adds `:28-32` and `:53-55`.
- Kind: better than the reference.
- **Problem in the reference:**
  - On a bot with no `connectorScopes` (all apps), the first "off" writes
    every other app that is connected now, with `"write"`
    (`src/lib/bot-app-access.ts:28-32`). From then on the bot has a fixed
    list. An app that the person connects later is not given to the bot.
  - The list comes from the client at that moment. An app that is not in
    the list yet (for example, while the list loads) drops out of the bot's
    access with no message (`src/components/bot-panel/pages.tsx:64-67`).
  - "On" while `composio === false` brings back the whole old list plus the
    new app (`src/lib/bot-app-access.ts:53-55`). The doc comment at `:45`
    says "only that app". No test covers this case
    (`src/lib/bot-app-access.test.ts:79-84` tests only the case with no old
    list).
- Release problem: "A secret or an access right in the wrong place"
  (v0.1.178, v0.1.181).
- Reason: the switch changes the access of the bot in a way that the person
  did not ask for.
- Options:
  - a. Keep "all apps" as a value with exceptions: `All { except }` and
    `Only { apps }`. "Off" on "all" adds an exception.
  - b. Keep the fixed list, but build it on the server from the real list
    of connections, and tell the person that later apps are not included.
  - c. Follow the reference.
- Recommendation: a. It fits the grant type of P258.

### P685. Follow the reference for a signed-out or absent engine in the picker

- Target: the accounts step of P501, with P499 to P502
  (`docs/plan/engines-and-accounts.md`). The `SignedOut` refusal of
  `bot-engine` is P500.
- Kind: follows the reference, with one better point.
- What the reference does:
  - "Signed out" is `state === "available"` with `authenticated === false`.
    "CLI absent" is `state !== "available"`
    (`src/components/EngineSetup.tsx:23-34`).
  - In the main pane, either state blocks the engine. The pane shows the
    setup card and a count ("2 models will appear after setup."), and it
    hides the model rows, the search and "Show all"
    (`src/components/ModelPicker.tsx:510-514`, `:770-860`).
  - The rail button has a warning dot, and the chip says "Sign-in required"
    or "Setup required" (`src/components/ModelPickerFull.tsx:14-18`,
    `:140-164`).
  - "Use a local model" stays when the engine offers local models
    (`src/components/local-model-probe.ts:23-26`). The probe ends after
    5,000 ms at most and never throws (`:5-21`). Sign-in does not block the
    local pane (`src/components/ModelPicker.tsx:510-513`;
    `src/components/ModelPicker.interaction.test.ts:270-282`).
  - An engine with an absent CLI stays on the rail only when it is the
    instance of the current selection (`src/lib/engine-rail.ts:7-11`;
    `src/components/ModelPicker.interaction.test.ts:181-197`).
  - A ChatGPT plan with an empty catalog asks for sign-in and never offers
    local models (`src/components/ModelPicker.tsx:312-314`).
- **Better, problem in the reference:** the trigger shows "Sign-in
  required" only in Simple (`src/components/ModelPicker.tsx:569-580`). A
  person in Advanced sees no warning until a turn fails.
- Release problem: "Sign-in to an engine, and engine CLIs that change"
  (v0.1.14, v0.1.54, v0.1.101, v0.1.153).
- Reason: the warning is a fact of the engine, not of the view.
- Options:
  - a. Follow the reference, and show the warning in each view.
  - b. Follow the reference fully.
- Recommendation: a. With P513 (one view), a is the only form.
- **Changed by v0.1.190:** `src/lib/engine-rail.ts:7-11` is now `:12-17`.
  The rail also keeps a signed-in GLM instance with no models. The
  Advanced picker has a GLM setup button for an owner or an admin until a
  GLM provider exists (`src/components/ModelPicker.tsx:508`). The file
  `ModelPicker.tsx` has 972 lines, not 1,017. Its cites in this proposal
  are at `42f86aefd`, and this update did not map them again.

### P686. Follow the reference for the "File locations" text

- Target: `docs/plan/README.md` step 11.
- Kind: follows the reference. The note on limits is a judgment call.
- What the reference does (`server/workspace.ts:136-149` at `68e42e6e61`):
  - The system prompt gets a section "File locations" when the engine
    works in a folder (`server/index.ts:8215`, `:9985` at `68e42e6e61`).
  - The keys are `currentWorkingFolder`, `sharedBotFolder`,
    `otherThreadFiles` and, only when the bot has a `cwd`,
    `configuredProjectFolder` (`server/workspace.ts:137-141`).
  - The text says: "These paths do not grant additional access." and "Do
    not move old files, edit another active thread's work, or read another
    bot's private folders without authorization." (`:144`).
  - Chat links and images open only files in `currentWorkingFolder` and
    `sharedBotFolder` (`:145`).
- The text is built from stored data, as `AGENTS.md` requires for the text
  that opens a delegated turn.
- Judgment call: the limits are only text. The research found no code that
  enforces them. A note in `docs/decisions.md` (see below) can say that a
  sandbox, not the prompt, is the limit.

### P687. Duplicate refuses a second click

- Target: new facts for P411 (`docs/plan/bot-profile.md`).
- Kind: better than the reference. A judgment call.
- **Problem in the reference:** two clicks make two copies. New bot has a
  guard, with the comment "A double click lands before React paints the
  pending state" (`src/state/store.tsx:2483-2486`). Duplicate has none
  (`:2497-2499`).
- Release problem: none. A judgment call.
- Reason: two copies with the same name and model confuse the person. With
  P411 (one command), the command can hold a pending flag for the source.
- More new facts for P411:
  - Duplicate has no confirm step (`src/components/SidebarBotMenu.tsx:347`,
    `:464-466`).
  - A paired device never sees Duplicate (`:342`, `:426-438`). A team member
    sees it only with edit access to a bot that is not a default bot
    (`src/lib/own-team-bot.ts:12`).
  - The copy keeps `modelSelection` with no `requireAvailableModel`
    (`src/lib/bot-duplicate.ts:36`). A copy of a bot on a signed-out engine
    keeps that engine. The command can check the model, as a configured
    create does (`src/lib/create-configured-bot.ts:34`).

### P688. Keep the Bot API key out of the page after one view

- Target: no step. The Bot API has no step in our plan.
- Kind: better than the reference. A judgment call.
- **Problem in the reference:** the new key stays in the page (in a `<pre>`
  with a `curl` command) and on the clipboard while the view is open. No
  timer clears it (`src/components/bot-settings/BotApiCard.tsx:134-139`,
  `:163`). The server keeps only a SHA-256 of the key, outside the bot
  record (`server/bot-api.ts:28`, `:76-78`, `:115-129`). That part is right.
- Release problem: none. A judgment call.
- Options:
  - a. Show the key one time with a "Copy" button, and clear it from the
    page after a copy or after a time limit.
  - b. Follow the reference.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The update read the reference from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01). The research file was read at `42f86aefd`. The
commits from `42f86aefd` to `fa1a92378` are not read yet: they belong to
the catch-up batch. The main session gives the P-numbers. The labels P1088
to P1092, P1095 and P1096 are temporary. The proposals are in order of importance.

### P1088. Follow the reference: a pick in a thread changes only that thread

- Target: `docs/plan/README.md` step 11 (threads, `bot-core` and
  `bot-desktop`). It replaces the options of P680.
- Kind: follows the reference.
- What the reference does: the picker sends
  `updateBotDefault = !threadId` (`src/components/ModelPicker.tsx:453`).
  A pick in a thread changes only that thread, for each person and in both
  modes. A pick with no thread (the Model section of the settings) changes
  the bot model (`src/components/bot-settings/ModelSection.tsx`, through
  `ModelPicker.tsx:453`). The release note says: "**Picking a model in a
  thread changes only that thread.** Your other threads keep theirs, and
  new threads start on the model you picked last. Change the bot's own
  model from its settings."
- What we do: the command that changes the model of a thread takes no
  scope. A second command changes the bot model, and only the settings
  view sends it. The row "Use <bot>'s model" moves a thread back to the
  bot model (`ModelPicker.tsx:431-447`). The settings view names the
  threads that keep their own model (`ModelSection.tsx:36`).
- Why: one rule, with no state in the view. This is what P680 asked for.
  The reference fixed the problem of P680 ("A feature added, then removed
  or reversed": the scope buttons got layout fixes on 2026-11-25 and
  2026-11-30, and left on 2026-12-01).

### P1089. Follow the reference: the start model of a new thread is saved with the pick

- Target: `docs/plan/README.md` step 11. New facts for P681.
- Kind: follows the reference.
- What the reference does:
  - The bot record has a field `newThreadModel`. Its doc comment says: "A
    new thread starts on this, not modelSelection: its owner's latest pick
    in a thread, until they pick the bot's model."
    (`packages/phone-protocol/src/wire.ts:304`).
  - A pick in a thread by an owner or an admin sets it in the same
    `saveBots` write as the thread. A pick of the bot model clears it
    (`server/store.ts:2046-2064`, `:2057-2059`). On a Cloud home only the
    session of the Cloud owner sets it (`server/routes/tasks.ts:287`,
    `:416-419`).
  - A change of the bot model clears it (`server/store.ts:1351`, `:1401`,
    `:1456`). The rename of an engine carries it to the new id (`:1673`).
    The retirement of an engine clears it (`:1719`).
  - A new thread starts on it while its engine can run
    (`server/host/own-threads.ts:74-80`). The thread starts at Ask when
    the level of the bot does not carry to that engine
    (`server/routes/tasks.ts:221-224`).
  - The Model section says: "New threads start on {model}, the model last
    picked in a thread. Picking a model here changes that too."
    (`src/components/bot-settings/ModelSection.tsx:37-42`,
    `src/locales/en.json:3685`).
- What we do: the same field in the bot row, written in the transaction
  of the pick, with its event. The rename and the retirement of an engine
  change it in their own transaction.
- Why: this is our rule of one transaction (`AGENTS.md`). Section 5
  problem "State lost at a restart or a crash": the reference has no new
  loss here (test `server/store.test.ts:587`).

### P1090. The new-thread view shows the model that the new thread will use

- Target: `docs/plan/README.md` step 11 (`bot-core`, `bot-desktop`).
- Kind: better than the reference.
- **Problem in the reference:** the blank new chat shows
  `newThreadModel ?? modelSelection` (`src/state/new-chat.ts:37`). The
  server skips a remembered pick whose engine cannot run
  (`server/host/own-threads.ts:77`; `server/routes/tasks.ts:221`). So,
  on a signed-out or removed engine, the person can see one model while
  the thread starts on the bot model. This is read from the code. It was
  not run in an app, and the rule of `modelGivesWay` was not read
  (`server/index.ts:2662`). Release problem: "Sign-in to an engine, and
  engine CLIs that change" (v0.1.14, v0.1.54, v0.1.101, v0.1.153, and
  v0.1.190 where the field came).
- What we do: one function in `bot-core` gives the start model of a new
  thread. The view shows its result, and the create command uses the same
  result. The view has no second rule.
- Options:
  - a. One function, as above.
  - b. Follow the reference: the view and the server each have a rule.
- Recommendation: a.

### P1091. Who owns the start model of a new thread

- Target: `docs/plan/README.md` step 11. A decision.
- Kind: a judgment call. No section 5 problem names it.
- What the reference does: `newThreadModel` is one field of the bot
  (`packages/phone-protocol/src/wire.ts:304`). A pick of each owner or
  admin writes it (`server/routes/tasks.ts:287`, `:416-419`). The trusted
  desktop channel always writes it (`server/index.ts:3389-3390`). Each new
  thread from `POST /api/bots/:id/tasks` reads it, whoever opens the
  thread (`server/routes/tasks.ts:221-224`). So one admin's pick changes
  where the next thread of another admin starts.
- Options:
  - a. Follow the reference: one value for each bot.
  - b. One value for each person and bot.
  - c. No memory of the last pick. A new thread starts on the bot model.
- Recommendation: a for step 11, because our first version has one
  person. Keep the field in a form that lets b come later.

### P1092. The one settings view has a row for the bot model

- Target: `docs/plan/README.md` step 11, with P513
  (`docs/plan/engines-and-accounts.md`).
- Kind: better than the reference.
- **Problem in the reference:** in Simple mode the person has no control
  for the bot model. Simple shows the bot panel, not the sections
  (`src/components/BotSettingsDialog.tsx:182-188`). The Model section
  shows only in Advanced (`:146`). Each picker of the panel and the chat
  passes a `threadId`, so its pick changes only a thread
  (`src/components/bot-panel/DetailsTab.tsx:63-67`;
  `src/components/ModelPicker.tsx:453`). The release note says "Change the
  bot's own model from its settings", but the Simple settings have no such
  row. The person can switch to Advanced
  (`src/components/bot-panel/AdvancedSettingsRow.tsx:10-16`) or ask a bot,
  which can set `bots.model` with `app_settings`
  (`server/app-settings/registry-bots.ts:225-236`). The bot model is the
  model of groups and of each thread that follows the bot. Release problem:
  "A feature added, then removed or reversed" (the UI mode: v0.1.94,
  v0.1.151, v0.1.152, v0.1.182, and v0.1.190).
- What we do: with P513 (one view), that view has a row "Bot model (groups
  and new threads)". Without P513, both views have the row.
- Why: the person can see and change the value that groups use, in each
  view.

### P1095. A bot's Fish agent id is checked against the account of the key

- Target: `docs/plan/README.md` step 11, with the Live call settings.
- Kind: better than the reference.
- **Problem in the reference:** a bot can have its own Live call service,
  Fish, with a Fish agent id that a person types. The call start sends the
  workspace Fish key with that id and checks only the format of the id
  (`server/live-settings.ts:72-74`). For the saved workspace agent, the
  reference checks that the agent belongs to the account of the key
  (`server/live-fish.ts:39-44`, `fishAgentFor`). So the workspace key can
  go with an agent of another account. Release problem: "A secret or an
  access right in the wrong place" (v0.1.19, v0.1.92, v0.1.113, v0.1.181).
  The risk is low if Fish refuses an agent of another account. That is not
  verified.
- What the reference does: only an owner or admin can set the bot's call
  service (`server/routes/bot-patch.ts:337-342`), and the call reads it at
  the start (`server/live-call-controller.ts:196`).
- What we do: the bot's agent id is stored with the key print of the
  account that saved it, as for the workspace agent. The call start uses
  the id only when the key print agrees. Otherwise the call start gives a
  typed refusal that names the setting.
- Why: one rule for each Fish agent id, in the workspace and in a bot.

### P1096. A setting that is on stays visible in each mode

- Target: `docs/plan/README.md` step 11, with P513
  (`docs/plan/engines-and-accounts.md`).
- Kind: better than the reference.
- **Problem in the reference:** the switch "Keep this bot's desktop always
  running" shows only in Advanced mode, also when it is on
  (`src/components/bot-settings/KeepDesktopRunning.tsx:12`, `:15`). A
  running Local VM desktop keeps using the memory of the computer
  (`KeepDesktopRunning.tsx:10`). In Simple mode the person cannot see why,
  and cannot turn the switch off there. The Skills library switch is the
  same (`src/components/settings/pages/FeaturesPage.tsx:57`). The same
  release does the opposite for the call service: Simple mode shows a
  choice already made, "so it can be undone there"
  (`src/components/bot-settings/VoiceSection.tsx:27-28`). Release problem:
  "Memory and the number of processes" (v0.1.110, v0.1.118, v0.1.165,
  v0.1.176, v0.1.180).
- What we do: with P513 (one view), the problem does not exist. Without
  P513, a row of an Advanced setting shows in Simple mode while its value
  is not the default, so the person can turn it off.
- Why: the person can see and undo each choice that costs memory or
  changes how the bot works.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the section "Changes up to `eb9059671` (v0.1.193)".
It covers only the range `b73c43d5e..eb9059671`. Each line of the
reference here is at `eb9059671` (2026-12-03, the tag v0.1.193). The WE
numbers continue the sequence of
[`agent-tools.md`](agent-tools.md) and
[`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md). The main
session gives the P-numbers.

### P1318. The Library lists the files of the folder where each conversation works

- Target: `docs/plan/README.md` step 11 (threads), with the Library of the
  bot panel.
- Follow the reference: the Library also lists the files in the folders
  of the bot's conversations. It gives names only, newest first. It reads
  only the conversations that the caller may read
  (`server/routes/bot-library.ts:34-37`, `server/bot-folder-files.ts:22-48`).
  The list does not share a file.
- Our version takes the folder of each conversation from the record that
  the turn uses. That is the pinned folder of the conversation, else its
  own folder. The answer gives each path relative to that folder, with the
  conversation id. When the cap drops files, the answer says how many.
- **Problem in the reference:** the route reads only the default folder
  `task-workspaces/<bot>/<conversation>` (`server/routes/bot-library.ts:35`),
  because the server passes no `folder` (`server/index.ts:11917`). A task
  can work in a folder of its own (`server/index.ts:4037`), and the
  published-apps route reads those live folders (`:12124`). So the Library
  can show the wrong folder for such a conversation. The answer also
  gives the absolute path on the server (`server/bot-folder-files.ts:34`,
  `:40`), and it drops files past 200 with no note (`:48`). Read from the
  code, not run. A judgment call: no release of section 5 of
  `changelog.md` names this.
- Why: the person looks for the files that the bot made. The folder where
  the bot worked is where they are.

### New facts at `eb9059671` for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P445 (`tool-selection.md`) | The cite `server/request-auth.ts:605-609` moved. `memberBotCreateViolation` is now at `:630-634`. The rule did not change in this range | `server/request-auth.ts:630-634` |

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the section "Changes up to `26a102f16` (v0.1.194,
v0.1.195)". It covers only the range `eb9059671..26a102f16`. Each line of
the reference here is at `26a102f16` (2026-12-05, the tag v0.1.195). The XF
numbers are for this file. The main session gives the P-numbers.

### P1575. A thread that goes back to the bot model never gets a higher level with no click

- Target: `docs/plan/README.md` step 11 (threads), with step 10 for the
  levels.
- Kind: follows the reference, and better in one point.
- Follow the reference: a thread that goes back to the bot model can keep
  a level that the bot engine has. It does not always drop to Ask
  (`server/store.ts:2069`).
- **Problem in the reference:** the moved thread takes the bot level, even
  when that level is higher than its own.
  - `followBotModel` gives the thread `botLevelOnItsEngine(...)`, else Ask
    (`server/store.ts:2061-2080`, `:2069`;
    `packages/phone-protocol/src/approval-mode.ts:119-126`).
  - The test for the move reads the level that the thread uses now
    (`server/store.ts:1377-1381`). Codex has no "Auto-accept edits"
    (`approval-mode.ts:24`). So a thread with its own edits level on
    Claude goes to Full when the bot is at Full on Codex.
  - Three paths do this with no confirm step: the route
    `POST /api/bots/:id/threads/follow-model`
    (`server/routes/thread-models.ts:48`), the repair of a thread whose
    model is not available (`server/index.ts:2678-2686`), and the moves of
    Cloud credit (`server/cloud-credit-moves.ts:116`, `:138`, `:177`).
  - The tests of the commit check only a level that does not go up
    (`server/thread-model.test.ts`, `36b4e3337b`).
  - Read from the code, not run.
  - The release problem: "The approval model changed", in v0.1.194
    ("keeps the bot's own approval level instead of dropping to Ask").
    `changelog.md` section 6 has the row "The approval model".
- Our version: the moved thread takes the lower of two levels, its own
  level and the bot level. That level must also exist on the bot engine.
  Else the thread gets Ask. A raise always needs the person, as in the
  picker (P681).
- Why: a person who chose a lower level for one thread expects it to stay
  lower. A repair that the person did not start must not give more
  rights.

### New facts at `26a102f16` for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P681 | Stays right. A pick in a thread still uses `switchTaskModel` and the confirm step for Ask. The refusals start at `checkedTaskModelSwitch`. The HTTP route still has no `try` around the switch. The desktop channel call moved | `server/index.ts:2616`, `:3384-3385`; `server/routes/tasks.ts:439-442` |
| P680 and P1088 | Other paths move a thread back to the bot model with no click and set its level on the server. See P1575. The guest refusal moved | `server/routes/thread-models.ts:48`; `server/routes/tasks.ts:311-313` |
| P1089 | The start of a new thread moved. The rule did not change in this range | `server/routes/tasks.ts:244-247`; `server/host/own-threads.ts:74-80` |
| P1318 | The cited lines moved. The route did not change in this range. The task `cwd` is at `:4035`, the Library route at `:11915` and the published-apps route at `:12122` | `server/index.ts:4035`, `:11915`, `:12122` |
| P445 (`tool-selection.md`) | `memberBotCreateViolation` moved to `:653-657`. Its body did not change | `server/request-auth.ts:653-657` |
| P76 (`store-and-data-format.md`) | `bots.json` stays the store of bots. A SQLite store came and left inside one pull request on 2026-12-03 (`947bc286c6`, `c986ae827f`, `f1c7c14a8f`). This is "A feature added, then removed or reversed" in one day. Our store is SQLite from the start, so we do not take this step | `server/store.ts:269`, `:289-295` |
| P682 and P683 | A failed save restores the record and only the one thread that the change names. The rule that the change touches only that thread is a doc comment, and no code checks it. Our store rolls back the transaction, so we do not need this rule. **Changed by v0.1.196 (`eedc095d87`):** tests and fixture servers now check the rule and throw. A production server does not check it | `server/registry-save.ts:15-27`, `:29-38`, `:16-17`; at `68e42e6e61`: `:18-25`, `:59-75` |

No proposal of this file is overtaken by v0.1.195. P681 stays right
because the pick path did not change. P1318 has only line moves.

## New facts for open proposals

Each fact goes to the plan file of its proposal when the author decides it.

| Proposal | New fact | Reference lines |
|---|---|---|
| P76 (`store-and-data-format.md`) | A create of a bot also saves with no guard after a failed read of `bots.json`. A dialog save of an existing bot gets 404 and writes nothing. `bot-api.json` refuses writes with 503 after a failed read, so the reference has the guard in one store and not in the other | `server/store.ts:1251`, `:1312`; `server/bot-api.ts:262` |
| P411 (`bot-profile.md`) | See P687 | `src/state/store.tsx:2483-2499`; `src/lib/bot-duplicate.ts:36` |
| P412 (`bot-profile.md`) | See P683. The field save has no revision at all | `server/routes/bot-patch.ts:35`, `:159`, `:794-796` |
| P445 (`tool-selection.md`) | Confirmed on the server: a member cannot send `settings.toolScope`, so a team User's copy can never have a scope | `server/request-auth.ts:605-609`; `server/routes/bots-create.ts:135-141`; `packages/phone-protocol/src/tool-scope.ts:72-75` |
| P259 (`connected-apps.md`) | See P684 | `src/lib/bot-app-access.ts:28-32`, `:53-55` |
| P513 (`engines-and-accounts.md`) | The mode also changes what a model pick does (P680), not only what the person sees. Both branches stay in the bot menu. **Changed by v0.1.190:** the first sentence is wrong now. A pick is the same in both modes (`src/components/ModelPicker.tsx:453`). New facts: three new controls show only in Advanced mode, and a value set there stays in force in Simple, where the control is hidden (`src/components/bot-settings/MemorySection.tsx:117`, `:362`; `src/components/SoulField.tsx:109`, `:140`; `src/components/ModelPicker.tsx:508`). In Simple the person has no control for the bot model (P1092) | `src/components/ModelPicker.tsx:230`, `:429`, `:469`; `src/components/SidebarBotMenu.tsx:58`, `:308-484` |
| P406 and P420 (`bot-profile.md`) | New bot makes the bot at once, with no dialog, since 2026-10-27 (`a9d725204`). A template with Auto on this computer starts the bot on Ask, with a notice. A team User gets an empty template | `src/lib/new-bot.ts:54-79`, `:71-72`; `server/routes/bots-create.ts:140` |
| P418 (`bot-profile.md`) | The "Set up" button sends "/setup" to the current thread of the bot, not to the thread on the screen. The gate is the `agentsMcp` capability | `src/components/BotSettingsDialog.tsx:117-120`; `src/components/bot-settings/useBotSettingsDerived.ts:75` |

## Changes to `docs/decisions.md` after the author decides

No new decision is needed for P680 to P688. Each one fits an existing step or
proposal. Two small changes are possible:

1. D16 (the desktop window follows the layout of the reference): add a note
   that the panel of the reference has three tabs (Details, Library,
   Computer) since 2026-10-27, and opens other pages from rows
   (`src/components/bot-panel/page-registry.ts:4-10`). The verification
   text of the reference still says six tabs.
2. If the author takes the note of P686: a short entry, or a line in the
   security decision, that the prompt text of file locations is not a
   limit, and only the sandbox limits file access
   (`server/workspace.ts:144` at `68e42e6e61`).

## Drift in the documents of the reference

For the author only. No change to our files.

- `docs/verification/bot-settings.md:143-149` still describes the role
  popup that `a9d725204` removed.
- `docs/verification/bot-settings.md`, "The Simple panel", lists six tabs.
  The code has three since `d8ad64820` (2026-10-27).
- `docs/verification/bot-continuity.md:32` gives the default scope of
  Advanced only. **Changed by v0.1.190:** this drift is gone. The text now
  agrees with the code (`docs/verification/bot-continuity.md:32-33`).

## New proposals from batch 23 (catch-up to `68e42e6e61`)

### P1665. A second model route of a bot counts as a change of trust

- Target: `docs/plan/README.md` step 6 (settings), with step 10
  (approvals).
- Kind: better than the reference. Importance: medium.
- Problem in the reference: `server/routes/bot-patch.ts:691-718` at
  `68e42e6e61`. The list of loosened fields holds `fallback`, but not the
  new image route.
  - Since v0.1.196 a bot can have an image model route
    (`server/routes/bot-patch.ts:247-269`, `f655fd89e6`).
  - The route sends the images of the bot to a second engine. The engine
    can belong to another provider.
  - An originless loopback caller may add a fallback engine only while
    every bot is idle (`:689-690`, `:701-702`). The same caller can set an
    image route at any time.
- Follow the reference: the route must take images, fit the recovery
  rules of the main engine and support the approval level of the bot
  (`:254-256`, `:259-263`, `:264-266`). A route equal to the main model is
  not stored (`:267`).
- Our version: each extra model route of a bot (fallback, image, memory
  model) goes through one check. A new engine in any route counts as a
  widening, with the same guard as a fallback.
- Why: a route to a new provider gives the bot data to that provider. The
  person must see this as a change of trust, the same for each route.

## Changes up to `741b0e8684` (after v0.1.198)

The research of this update is the section "Changes up to `741b0e8684`
(after v0.1.198)" of the research file. It reads only the range
`68e42e6e61..741b0e8684`. Each line of the reference here is at
`741b0e8684` (2026-12-07, after v0.1.198, no release yet).

### P1733. The settings tool of a bot can change the look of bots, and a group change is one transaction with its Undo

- Target: `docs/plan/README.md` step 12 (our MCP tools), with P292 of
  [`app-settings.md`](app-settings.md) and the look fields of
  [`mascot.md`](mascot.md) (P729).
- Kind: follows the reference, and better in one point. Importance: low.
- Follow the reference (`8da3d5f4e1`, #8802):
  - The bot-settings entry of the tool takes the four mascot fields: body,
    face colour, body colour and finish
    (`server/app-settings/registry-bots.ts:60-63`). The tool gives the
    model the allowed values (`:288`).
  - One call names one bot, a list of up to 200 bots or all bots
    (`:15-19`).
  - The write goes through the same checks as a save of the field in the
    dialog (`server/app-settings/registry.ts:384`, `:398`;
    `server/bot-profile.ts:76-79`, `:133-144`).
  - Only a turn of the owner can write (`server/app-settings/host.ts:100-102`).
    The change applies at once with a card and Undo (`:148-154`). Undo
    writes back the look of each bot, with the default body for a bot that
    had none (`registry-bots.ts:292`).
  - The picture stays a separate entry (`server/app-settings/registry-pictures.ts:28`).
- **Problem in the reference:** a group change is a loop of separate
  saves, and its Undo is only in memory.
  - The tool sends one `PATCH` for each bot and skips a bot whose save is
    refused (`registry-bots.ts:131-147`). The card and the Undo record come
    after the loop (`host.ts:148-153`).
  - The Undo record is in a map in memory (`host.ts:92`). A restart loses
    it, so a restyle of all bots cannot be undone after a restart.
  - A crash inside the loop leaves some bots changed, with no card and no
    Undo. This is read from the code, and it was not run.
  - The release problem: "State lost at a restart or a crash". P291 of
    [`app-settings.md`](app-settings.md) already names the Undo in memory
    for one setting. This adds the group case.
- Our version: one call of the tool for many bots is one transaction in
  `bot-core`. It writes the new look of each bot, its event and the Undo
  record (the old look of each bot) together, before the card shows. A
  bot that the check refuses is listed on the card, and the others still
  change in the same transaction.
- Why: our rule of one transaction for each state change (`AGENTS.md`).
  A person who restyles the whole team with one sentence must be able to
  undo it with one tap, also after a restart.
- Crate: `bot-core` (the store and the Undo row), `bot-cli` (the tool).

### New facts at `741b0e8684` for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P681 | Stays right. The model switch did not change in the range. `server/store.ts` changes only in place, so its cites at `68e42e6e61` hold. The desktop channel call moved by one line | `server/index.ts:2613` (`checkedTaskModelSwitch`), `:3383-3384`, `:3389` |
| P1665 | The cited lines moved by one import line and by 21 new lines. The loosened list still holds `fallback`, and still not the image route. The rule did not change | `server/routes/bot-patch.ts:248-270` (image route), `:713-740` (list, `fallback` at `:723-724`), `:741-749` (guard) |
| P445 (`tool-selection.md`) | `memberBotCreateViolation` moved to `:662-666`. Its body did not change. The client fields are at `:606-609` | `server/request-auth.ts:606-609`, `:662-666` |
| P682 and P683 | A save of a new model or level can now also clear This computer, when the new engine may not control it at that level. So one field save can change a second field with no request for it. Our save must show the person both changes | `server/routes/bot-patch.ts:655-669`, `:670-675`; `server/local-routing.ts:17-20` |
| P291 (`app-settings.md`) | The memory map of Undo now also holds the look change of up to all bots in one card. See P1733 | `server/app-settings/host.ts:92`, `:153`; `server/app-settings/registry-bots.ts:15-19`, `:60-63` |

No proposal of this file is overtaken in this range.

## Update to `551b3a887f` (v0.1.199 and after)

The research of this update is the section "Changes up to `551b3a887f`
(v0.1.199 and after)" of the research file. It reads only the range
`741b0e8684..551b3a887f` (batch 25). No commit of the range changes a fact
of the dialog, so no proposal changes and no proposal is new. Each line of
the reference here is at `551b3a887f`.

| Proposal | New fact | Reference lines |
|---|---|---|
| P681 | Stays right. Only lines moved: `checkedTaskModelSwitch` (`:2613` before), the desktop channel and its error text (`:3383-3384`, `:3389` before), and the switch with no `try` (`server/routes/tasks.ts:439-442` before) | `server/index.ts:2612`, `:3382-3383`, `:3388`; `server/routes/tasks.ts:460-463` |
| P680 and P1088 | The guest refusal moved (`:311-313` before) | `server/routes/tasks.ts:332-334` |
| P1089 | The start of a new thread moved (`:244-247` before). The rule did not change | `server/routes/tasks.ts:264-267`; `server/host/own-threads.ts:74-80` |
| P1090 | A blank chat can now make its thread while the person types (`prepare: true`, `bfefcb28e6`). That thread takes the start model at that moment, and the send reuses it through its creation key. A pick in another thread during the wait changes `newThreadModel`, but not the thread made ahead. So what the blank chat shows and where the thread starts can differ in one more case. Derived from the code, not run. The window part was not read | `server/routes/tasks.ts:237-252`, `:264-267`; `server/store.ts:2052-2053`; `server/prepared-threads.ts:9` |
| P1575 | `healThreadModel` moved (`server/index.ts:2678-2686` at `26a102f16`) | `server/index.ts:2676` |
| P1318 | The cited lines moved: the task `cwd`, the Library route and the published-apps route | `server/index.ts:4033`, `:11913`, `:12120` |
| P445 (`tool-selection.md`) | No move: `memberBotCreateViolation` and the client fields | `server/request-auth.ts:606-609`, `:662-666` |

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research of this update is the section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)" of the research file. It reads only the range
`551b3a887f..3597bf62b6` (batch 26). Each line of the reference here is at
`3597bf62b6` (2026-12-10, the tag v0.1.201). The VT numbers are for this
file. The main session gives the P-numbers.

### P1881. A change of trust from a paired device leaves a record, and one table gives the fields of each caller

- Target: `docs/plan/README.md` step 6 (settings), with the paired device
  of D10 and step 10 for the levels. New facts for P421
  ([`bot-profile.md`](bot-profile.md)).
- Kind: better than the reference.
- **Problem in the reference:** `372ee8c9fb` lets the owner's paired phone
  raise a bot to Full access, change its backup AIs and give it MCP
  servers (`server/request-auth.ts:678-687`; test
  `server/routes/bot-patch.test.ts:930-935`). Such a change leaves no
  record.
  - The history row of the save holds only the profile fields
    (`server/routes/bot-patch.ts:872`; `server/profile-revision.ts:5-17`).
  - A raise of the level is not in the loosened list
    (`server/routes/bot-patch.ts:712-741`). The console line of that list
    is only for an originless loopback caller (`:742-750`). The route says
    that a raise is allowed by design: "Full access applies from any
    client that can reach this API" (`:614`).
  - The server tells the phone from the desktop only by a header that
    the companion proxy on the host adds (`server/routes/bot-patch.ts:131`;
    `companion/src/proxy.ts:315-319`, "Carries no authority; it only
    narrows behavior at the harness.").
  - Four field sets decide the same save: the client list, the phone
    list, the member list and the create list
    (`server/request-auth.ts:659-662`, `:681-683`, `:716`, `:726`). A new
    bot field must go in each set that should take it.
  - The release problems: "The approval model changed" (section 6 of
    `changelog.md`, one more change in v0.1.201) and "A secret or an
    access right in the wrong place".
- Our version:
  - The session record of `bot-core` has the kind of the device (the
    desktop, a paired device, a member), set at pairing.
  - One function in `bot-core` maps each kind to its set of fields, with
    a `match` on the kind. The compiler finds each place when a kind or a
    field is added.
  - A change of the level, a backup engine or an MCP server from a device
    that is not the desktop writes an event with the device, in the same
    transaction. The desktop shows it with Undo.
- Options:
  - a. One field table by the kind of the session, and the event for a
    change of trust (recommended).
  - b. The event only, and keep separate lists.
  - c. Follow the reference: a header, four lists and no record.
- Why: the person must see a change of trust that another device made,
  also after the fact.
- Crate: `bot-core` (the session kind, the table and the event),
  `bot-cli` (the route).

### New facts at `3597bf62b6` for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P681 | Stays right. Only lines moved: `checkedTaskModelSwitch`, the desktop channel and its error text. `server/routes/tasks.ts` has no diff, so the switch with no `try` stays at `:460-463` | `server/index.ts:2620`, `:3393-3394`, `:3399` |
| P683 | The phone of the owner now saves five more fields through the same route with no revision, so "last write wins" now holds between the phone and the desktop for the level, the backup AIs and the MCP servers. See P1881 | `server/request-auth.ts:681-683`; `server/routes/bot-patch.ts:135-136` |
| P1665 | Lines moved by one. The loosened list still holds `fallback`, and still not the image route | `server/routes/bot-patch.ts:249-271` (image route), `:712-741` (list, `fallback` at `:724-725`), `:742-750` (guard) |
| P1575 | `healThreadModel` moved | `server/index.ts:2684` |
| P1318 | The cited lines moved: the task `cwd`, the Library route and `:12120` of `551b3a887f` | `server/index.ts:4044`, `:11893`, `:12101` |
| P686 | The "File locations" text moved by ten lines. It does not change | `server/workspace.ts:146-159`; `server/index.ts:8203`, `:9980` |
| P76 (`store-and-data-format.md`) | The store now loads `bots.json` through `rosterOrEmpty`: an empty list after a failed read, except a flipped SQLite folder, which ends the start. The seed still runs on an empty list | `server/store.ts:290-294`, `:2233-2238`; `server/registry-stop.ts:60-70` |
| P445 (`tool-selection.md`) | `memberBotCreateViolation` and the client fields moved. Their bodies did not change | `server/request-auth.ts:659-662`, `:726-730` |

No proposal of this file is overtaken in this range.
