# Plan: The bot profile and the bot settings

The proposals from the research file
[`../research/features/bot-profile.md`](../research/features/bot-profile.md)
(batch 8, reference commit `83d18e3af`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195:
the update read only the backend changes from `eb9059671` to `26a102f16`
(the section "Proposals from the changes up to `26a102f16` (v0.1.195)").
Updated on 2026-12-12 to commit `3597bf62b6`, the tag v0.1.201 (the
section "Update to `3597bf62b6` (v0.1.200 and v0.1.201)": new facts, no
new proposal).
A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** a new step after 16 for the bot profile (P406), the step of
  `propose_profile` after the new step and `/setup` after steps 15 and 16
  (P418), a rule for steps 6 and 8 (P419), and later (P423).
- **State:** all open.
- **The main finding:** the reference keeps the profile fields on the bot
  record. It writes one log row for each changed field, through a queue that
  drops each error, and only the soul (the standing instructions) has
  rollback. A bot can change its own working folder and the New-bot template
  at once, with only Undo as the guard (`server/store.ts:1518-1535`;
  `server/profile-versions.ts:73-82`; `server/index.ts:14640-14667`;
  `server/bot-cwd.ts:9-25`; `server/app-settings/registry-config.ts:91-96`).

## Proposals

- **P406 (plan, new step after 16, `bot-protocol`, `bot-core`,
  `bot-desktop`). A step for the bot profile.** No step has this feature
  (group "later"). The step has four pull-request groups:
  1. The types and checks in `bot-protocol`.
  2. The profile in the store, the log table, rollback and the revision.
  3. `SOUL.md`, drift, and the soul block in the prompt.
  4. The dialog sections Identity, Soul and History, the New-bot template,
     random names and Duplicate.

  Option b: move groups 1 to 3 to just after step 8. Step 8 gives the store,
  and a bot with no standing instructions is less useful. The main session
  gives the step its number.
  - Why: follows the reference in scope. The fields stay on the bot record,
    the log has one row for each changed field, and only the soul has
    rollback. The reference never built the whole-profile document of its
    plan of 2026-08-31.
  - Source: `server/store.ts:1518-1535`; `server/profile-versions.ts:84-101`;
    `server/index.ts:14640-14667`;
    `docs/superpowers/plans/2026-08-31-02-bot-profile.md:69-80`.
- **P407 (decision, the new step and the step of `propose_profile`,
  `bot-core`, amends P404). A bot cannot point its own tools at any
  folder.** A change by a bot of its own `cwd` waits for the person. As a
  minimum, the folder cannot be the data folder or a folder in it, the home
  folder itself, or an engine config folder. This is an exception to the
  apply-at-once rule of P404.
  - **Problem in the reference:** A bot can set its working folder to any
    folder that exists, also the home folder of the person, and the change
    applies at once at the Ask level. The guard `sharedProjectFolder`
    exists, but this path does not call it (`server/bot-cwd.ts:9-25`;
    `server/profile-requests.ts:138-143`). The release problem: "A secret or
    an access right in the wrong place" (v0.1.122) and "The approval model
    changed" (v0.1.99, v0.1.115).
  - Why: better than the reference. `validateBotCwd` accepts each folder
    that exists, and the change applies at once at Ask, with only Undo. The
    reference has the guard `sharedProjectFolder`, but it does not use it
    here. The Claude CLI possibly starts in the bot's `cwd` (not traced:
    `server/drivers/claude.ts:970`, `:1047`). Then a `cwd` at the home
    folder can make the CLI read the person's `~/.claude/settings.json` as
    project settings (`changelog.md` section 5, "The person's own engine
    config reaches the bots"). Commit `b09fcb083` kept a card for `cwd`.
    Commit `761102925` removed it.
  - Source: `server/bot-cwd.ts:9-25`, `:38-54`;
    `server/profile-requests.ts:138-143`, `:217`;
    `server/profile-requests.test.ts:527-541`;
    `server/agents-bridge-switch.ts:232-234`.
- **P408 (plan, the new step group 2, `bot-core`). The profile change and
  its log rows in one transaction.**
  - **Problem in the reference:** A crash after the profile save loses the
    history row, and the Undo of that change goes with it. The row is
    written later through a queue that drops each error
    (`server/profile-versions.ts:65-82`). The release problem: "State lost
    at a restart or a crash" (v0.1.74, v0.1.165).
  - Why: better than the reference. The reference saves the change. Then it
    appends the row through a queue with no disk sync, and it drops each
    error. A crash loses the row and its Undo. Our `AGENTS.md` rule asks for
    one transaction. The soul PATCH of the reference also saves in two
    steps.
  - Source: `server/profile-versions.ts:65-82`;
    `server/index.ts:14661-14664`; `server/routes/bot-patch.ts:747-753`;
    `server/routes/bot-patch.test.ts:304-314`.
- **P409 (plan, the step of `propose_profile`, `bot-core`, amends P404 and
  P405). One function decides if a proposal waits, and the same function
  gives each text about it.**
  - **Problem in the reference:** The bot and the person read that a change
    waits for a confirm, but the change applies at once
    (`server/bot-folder.ts:80`; `server/bot-overview.ts:266`;
    `server/direct-apply.ts:17-20`). The release problem: "The approval
    model changed" (v0.1.99, v0.1.115).
  - Why: better than the reference. Three texts still promise a confirm
    step that the code removed. The bot reads "proposed changes apply only
    after the user confirms". The person reads "arrives as a card you
    confirm" and "Profile proposal cards require your approval".
  - Source: `server/bot-folder.ts:80`; `server/setup-mode.ts:88`;
    `src/components/bot-settings/ProposalStatus.tsx:8-27`;
    `server/bot-overview.ts:266`; `server/direct-apply.ts:17-20`.
- **P410 (decision, the new step, `bot-core`, amends P289 and P290). The
  New-bot template is not a "safe" app setting.** A change to the template
  by a bot waits for the person. Or the change cannot raise the approval
  level or add grants.
  - **Problem in the reference:** A bot can replace the New-bot template at
    once. Each later new bot then starts with the approval level and the
    always-allow list that the bot chose
    (`server/app-settings/registry-config.ts:91-96`;
    `server/app-settings/registry.ts:48`;
    `server/new-bot-defaults.ts:43-44`). The release problem: "The approval
    model changed" (v0.1.109, v0.1.115).
  - Why: better than the reference. The template holds the approval level
    up to Full, `alwaysAllow`, MCP servers and apps. A bot can replace it at
    once, and each later new bot and each Duplicate gets that access. The
    design spec of the reference says "confirm".
  - Source: `server/new-bot-defaults.ts:39-52`;
    `server/app-settings/registry-config.ts:91-96`;
    `server/app-settings/registry.ts:48`;
    `docs/superpowers/specs/2026-11-12-app-settings-tool-design.md:209`.
- **P411 (plan, the new step group 4, `bot-core`). Duplicate is one command
  that copies the source and starts inert.**
  - **Problem in the reference:** When the second request fails, Duplicate
    leaves a half-made bot, and nothing deletes it
    (`src/state/store.tsx:2497-2516`). The release problem: none; this is a
    judgment call.
  - Why: better than the reference. The reference makes the copy with a
    POST and a PATCH, with no rollback. A failed PATCH leaves a half bot.
    The copy gets the approval level, apps, skills and routines of the
    template, not of its source. The plan of the reference wanted a clone
    with skills off, routines paused and apps off.
  - Source: `src/state/store.tsx:2497-2516`;
    `src/lib/bot-duplicate.ts:16-44`; `server/routes/bots-create.ts:156-158`;
    `docs/superpowers/plans/2026-08-31-02-bot-profile.md:185`.
- **P412 (plan, the new step group 4, `bot-desktop`). Undo sends the
  revision that the person saw, and both views ask first.**
  - **Problem in the reference:** Undo in the simple panel reads a new
    revision just before it posts. So it can write over a change that came
    after the change that the person saw
    (`src/components/bot-panel/SoulChanges.tsx:19-31`). The release problem:
    "Busy" and races between bots (v0.1.131).
  - Why: better than the reference. The simple panel reads a new revision
    just before it posts, with no confirm. Thus the revision check does not
    protect later changes. Only the Advanced dialog asks, and only it sends
    the revision of the list that it shows.
  - Source: `src/components/bot-panel/SoulChanges.tsx:19-31`;
    `src/components/bot-settings/useBotOverview.tsx:156`, `:162-179`.
- **P413 (plan, the new step group 2, `bot-core`). Rollback finds each row
  by id through an index, and the log has a size rule.**
  - **Problem in the reference:** The rollback of an old change fails with
    400 when the log has more than 500 rows or 8 MiB, and nothing trims the
    log (`server/profile-versions.ts:29`, `:142`; `server/index.ts:14650`).
    The release problem: none; this is a judgment call.
  - Why: better than the reference. Rollback asks for all rows, but the
    read stops at 500 rows and 8 MiB. Thus an older row gives 400. Nothing
    trims the file.
  - Source: `server/index.ts:14650`; `server/profile-versions.ts:29`,
    `:142`.
- **P414 (plan, the new step group 3, `bot-core`). The soul block in the
  prompt.** The soul goes in a fenced block. It ranks above memory and
  skills, and below the current request and the safety rules. It "is
  instruction for you, never tool authorization or permission to expose
  secrets". An empty soul gives no block. We do not copy the sentence
  "proposed changes apply only after the user confirms" (P409).
  - Why: follows the reference.
  - Source: `server/bot-folder.ts:75-87`; `server/system-prompt.ts:100`.
- **P415 (plan, the new step group 3, `bot-core`). `SOUL.md` is a mirror.**
  The record is the source of truth. The file is outside the folder that
  the bot can write to. Drift shows to the person and never applies on its
  own. Apply and discard check the revision and the exact file text. Two
  fixes:
  1. Write the mirror with a disk sync each time.
  2. Show a file over the limit as an error.
  - **Problem in the reference:** After a power loss at the start, `SOUL.md`
    can be empty, and "Use the file" applies the empty file with no warning
    (`server/store.ts:328`, `:1318`; `server/bot-folder.ts:26-61`). The
    release problem: "A file written over after a failed read" (v0.1.48,
    v0.1.151).
  - Why: follows the reference, with two fixes that are better than the
    reference. The reference skips the disk sync at the start and at create.
    A power loss can then give an empty file, and "Use the file" applies it
    with no warning. A file over the limit throws, and the editor drops the
    error.
  - Source: `server/bot-folder.ts:1-2`, `:26-61`;
    `server/index.ts:14551-14608`; `server/store.ts:328`, `:1318`;
    `src/components/SoulField.tsx:38`.
  - **Changed by v0.1.190:** the proposal stays right. The editor drops the
    error at `src/components/SoulField.tsx:45` now. The soul field also has
    a large editor in Advanced mode, and that editor has no drift box
    (P1093).
- **P416 (plan, the new step group 1, `bot-protocol`). The profile limits
  and the one-line rule.** Name 100, title 200, description 4,000 and voice
  200 characters. Soul 24,000 UTF-8 bytes. A name or a title has no control
  character, no U+2028 and no U+2029. One typed patch with an enum of
  fields, not a strict and a lenient parser. The compiler refuses an
  unknown field.
  - **Problem in the reference:** Two parsers check the same profile fields,
    so two copies of each rule must stay the same
    (`shared/bot-profile.ts:5-23`; `server/bot-profile.ts:42-149`). The
    release problem: none; this is a judgment call.
  - Why: follows the reference for the limits and the one-line rule. Better
    than the reference: one parser, not two.
  - Source: `shared/bot-profile.ts:5-23`; `server/bot-profile.ts:42-149`.
- **P417 (plan, the new step group 2, `bot-core`). The profile revision is
  an optimistic lock.** It is a SHA-256 of the seven profile fields and the
  id of the last applied proposal. Each change sends the revision that it
  saw. A different revision gives a typed refusal.
  - Why: follows the reference.
  - Source: `server/profile-revision.ts:5-26`.
- **P418 (plan, after the new step, and after steps 15 and 16, `bot-engine`,
  `bot-core`). The order of `propose_profile` and `/setup`.**
  `propose_profile` needs our MCP server (step 12) and the profile (the new
  step of P406). `/setup` uses `trigger` and `request_credential`, so it
  needs steps 15 and 16. `/setup` starts only on the command, never on an
  empty profile (commit `50362a940`). It asks at most four questions, and
  its prompt block is for that turn only.
  - Why: follows the reference.
  - Source: `server/drivers/agents-catalog.ts:657-678`;
    `server/setup-mode.ts:3-21`, `:84-109`;
    `server/bot-continuity.e2e.test.ts:54-56`.
- **P419 (plan, a rule of step 6, used in the new step and later,
  `bot-core`, amends P22 and P76). A typed load for `presets.json` and
  `profile-learned.json`.** A failed load gives a typed error, not empty
  lists.
  - **Problem in the reference:** A parse error in `presets.json` or
    `profile-learned.json` loads an empty list, and the next save deletes
    all presets or all learned facts (`server/presets.ts:166-168`;
    `server/profile-learned.ts:46-48`). The release problem: "A file written
    over after a failed read" (v0.1.103, v0.1.107).
  - Why: better than the reference. Both files load empty after a parse
    error, and the next save writes over the file (`changelog.md` section
    5, "A file written over after a failed read").
  - Source: `server/presets.ts:166-168`, `:250-269`;
    `server/profile-learned.ts:46-48`, `:88-90`.
- **P420 (plan, the new step group 4, `bot-core`). The New-bot template and
  random names.** The template is `{profile, memory, skills, routines}`,
  with its limits. A blank name gives a random free name from a fixed list.
  A save of one part of the template does not remove the other parts.
  - **Problem in the reference:** Each save writes the whole template, so a
    save of one field can write over a change to another field
    (`server/config.ts:923-929`). The release problem: "Busy" and races
    between bots (v0.1.131).
  - Why: follows the reference for the template and the names. Better than
    the reference: the reference replaces the whole template on each save.
  - Source: `shared/new-bot-defaults.ts:33-38`;
    `server/new-bot-defaults.ts:105-156`; `server/names.ts:1-20`;
    `server/config.ts:923-929`.
- **P421 (plan, the new step group 2, `bot-core`). The log names the real
  caller.** Our command knows if the desktop, a bot or a file made the
  change, and the log row stores it.
  - **Problem in the reference:** The history names each change of a person
    as `user` or `api`, so the log cannot say which caller made it
    (`server/routes/bot-patch.ts:782-785`). The release problem: none; this
    is a judgment call.
  - Why: better than the reference. Its PATCH route logs `user` / `api` for
    each caller.
  - Source: `server/routes/bot-patch.ts:782-785`.
- **P422 (plan, a note for the dialog of the new step, `bot-desktop`). A
  capability flag, not a driver name.**
  - **Problem in the reference:** The simple panel chooses its behaviour by
    the driver name `antigravityAgent`, so a new engine with the same need
    does not get it (`src/components/bot-panel/SettingsPage.tsx:62-63`). The
    release problem: "Sign-in to an engine, and engine CLIs that change"
    (v0.1.54, v0.1.101).
  - Why: better than the reference. The simple panel tests
    `driverKind === "antigravityAgent"`. Our `AGENTS.md` rule forbids it.
  - Source: `src/components/bot-panel/SettingsPage.tsx:62-63`.
- **P423 (plan, later, with part 44, `bot-core`). Presets wait for import
  and export.** A preset is an allowlist that never carries access, model,
  folder or routines. Each use parses the stored row again.
  - Why: follows the reference.
  - Source: `shared/package-format.ts:390-405`; `server/presets.ts:95-127`.
- **P424 (choice, the new step group 4, `bot-desktop`, with D16). The dialog
  layout: a Simple panel and Advanced sections.** Each change saves at once
  and has Undo. There is no Save button. The author decides if we keep two
  modes.
  - Why: follows the reference layout. The reference made Simple the only
    mode, then brought Advanced back the next day (`changelog.md` section
    6).
  - Source: `src/components/BotSettingsDialog.tsx:54-55`, `:174-190`;
    `src/components/bot-settings/sections.ts:25-52`;
    `src/state/bot-patch-queue.ts:160`; `DESIGN.md:385`, `:394`.
- **P425 (decision, for `docs/decisions.md`, amends P404). "A bot cannot
  widen its own file access".** A change of a bot's working folder by a bot
  waits for a person. This is the decision for P407.
  - **Problem in the reference:** A bot can point its own tools at any
    folder, also the home folder of the person, with only Undo as the guard
    (`server/bot-cwd.ts:9-25`; `server/direct-apply.ts:17-20`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.122) and
    "The approval model changed" (v0.1.99, v0.1.115).
  - Why: better than the reference. The risk to the person's Claude
    settings is not traced (P407).
  - Source: `server/bot-cwd.ts:9-25`; `server/direct-apply.ts:17-20`.
- **P426 (decision, for `docs/decisions.md`). "The soul is in the store, and
  `SOUL.md` is a mirror".** Add the two fixes of P415.
  - Why: follows the reference, with the two fixes of P415.
  - Source: `server/bot-folder.ts:1-2`.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The update read the reference from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01). The research file was read at `83d18e3af`. The
commits from `83d18e3af` to `fa1a92378` are not read yet: they belong to
the catch-up batch. The main session gives the P-numbers. The labels P1093
and P1094 are temporary. The range makes no older proposal of this file
wrong. P415 gets new lines.

- **P1093 (plan, the new step group 4, `bot-desktop`). Each size of the
  soul editor shows the drift of `SOUL.md`.** One soul editor component
  has the drift state in its own header. The small field and the large
  view show the same box, with "Use the file" and "Keep saved".
  - **Problem in the reference:** the drift box shows only above the small
    field (`src/components/SoulField.tsx:116-132`). The large dialog covers
    the page, and it has no drift box (`:140-149`, `:167`). A person who
    edits in the large view does not see that `SOUL.md` changed on disk.
    This is read from
    the code, and it was not run. The release problem: none. It is near "A
    file written over after a failed read", but here the read succeeded.
    This is a judgment call, and the author can keep the reference.
  - Why: the person sees the drift wherever the person edits the soul.
  - Source: `src/components/SoulField.tsx:116-149`; commits `a241b4022`,
    `8eaea76e2`.
- **P1094 (plan, the new step group 4, `bot-desktop`). A large editor for
  the standing instructions.** Follows the reference.
  - What the reference does: an "Open large" button opens a modal editor
    of the soul (`src/components/SoulField.tsx:109-113`, `:140-185`). The
    release note lists "a large editor for a bot's standing instructions".
    The small and the large text box share one draft
    (`:28`, `:51-55`, `:74-85`). An edit over 24,000 bytes is not saved,
    and the count says "not saved" (`:49-55`;
    `src/components/SoulField.large.dom.test.ts:80-89`). Escape closes only
    the editor (`:164`). Focus goes to the text box on open (`:165`), and
    back to the button on close (test
    `src/components/SoulField.large.dom.test.ts:61`, `:77`). The button shows only in
    Advanced mode (`:32`, `:109`, `:140`).
  - What we do: the same editor. With P513 (one view) it shows in our only
    view, not only in Advanced mode.
  - Why: follows the reference. A soul of 24,000 bytes is hard to edit in
    a small box.

## Proposals from the changes up to `26a102f16` (v0.1.195)

The update read the backend of the reference from `eb9059671` (the tag
v0.1.193) to `26a102f16` (the tag v0.1.195, 2026-12-05). It did not read
the commits from `54a74441f` to `eb9059671`. No older proposal is
overtaken: `server/profile-requests.ts`, `server/bot-cwd.ts:9-54` and
`server/direct-apply.ts:18-21` keep the behaviour that P407, P409 and P425
answer. Three older proposals get new facts:

- **P407 and P425, new facts at `26a102f16`:** these lines were there at
  `eb9059671` too. A new thread takes the `cwd` of the bot
  (`server/store.ts:1862`). The Claude engine starts in `turn.cwd`
  (`server/drivers/claude.ts:757`). An isolated turn that is not a guest's
  adds each MCP server of `<cwd>/.mcp.json`
  (`server/drivers/claude.ts:800-806`,
  `server/drivers/claude-project-mcp.ts:6-19`), and reads only the
  project settings (`:714`, `:865`). So a bot that sets its own `cwd`
  makes its next Claude thread start the MCP servers of that folder. The
  step from the thread `cwd` to `turn.cwd` in `server/index.ts` was not
  read. The `claude.ts` lines that P407 cites (`:970`, `:1047`) are now
  `:757` and `:856`.
- **P409, new fact of v0.1.195:** a second rule now decides if a change
  waits. The bot's own learned-skill writes apply also in a Cloud turn
  that the owner did not drive (`server/direct-apply.ts:1-5`, `:23-27`;
  `server/index.ts:13383`). `appliesNow` is now at
  `server/direct-apply.ts:18-21`. The profile still waits in that turn
  (`server/index.ts:3039`).
- **P422, new fact of v0.1.195:** when two engines were removed, the range
  had to edit two lists of driver names
  (`packages/phone-protocol/src/approval-mode.ts:24`, `:45`), and
  `shared/engine-images.ts:40` still tests the removed `<engine>` ACP driver.
  This is the problem that P422 names: a list of names goes out of date
  when the engines change. Correction for `68e42e6e61`: `9364a21d41`
  (v0.1.196) brought that driver back. Both lists name it again, and the
  branch at `shared/engine-images.ts:40` runs again. So the lists changed
  by name twice in two releases, which makes P422 stronger.

- **P1455 (plan, the new step group 2, `bot-core`). A bot on a removed
  engine stays, and asks the person to choose an engine.** Follows the
  reference.
  - What the reference does: a table names each removed driver with a
    display name and a reason that names the replacement
    (`server/harness/registry.ts:139-143`). An engine instance saved with a
    removed driver stays as a shadow that is unavailable, with that reason
    (`:242-252`). The bot keeps its profile and its `modelSelection`. The
    release note of v0.1.194 says: "Bots that used them ask you to choose
    an engine, and your old conversations stay readable."
  - What we do: the same. A stored engine that no driver serves gives a
    typed "unavailable" state with its reason. The profile and the history
    of the bot do not change.
  - Why: follows the reference.
- **P1456 (plan, the new step group 4 and step 9, `bot-engine`,
  `bot-core`, with P422). The level in the profile says what the engine
  does.** A driver capability says if the engine asks a person, and which
  levels it has. The text of the level in the profile, and the choice of
  levels, come from that capability, never from a list of driver names.
  - **Problem in the reference:** on the SDK coding engine a bot with the
    level Ask is never asked about by a card. Ask and Auto both run with
    the reviewer of the SDK, and "The SDK raises no approval requests"
    (`server/drivers/grok-build/driver.ts:62-65`). The profile still shows
    Ask. The levels of each engine are lists of driver names
    (`packages/phone-protocol/src/approval-mode.ts:24`, `:45`), and
    v0.1.194 had to edit them. v0.1.196 had to edit them again when the
    CLI engine came back (`9364a21d41`). The release problems: "The approval model
    changed" (v0.1.99, v0.1.115; v0.1.194 says "There are no `<app>`
    approval cards on `<engine>`"), and "Sign-in to an engine, and engine
    CLIs that change" (one engine driver replaced in v0.1.14 and v0.1.51,
    and two engines removed in v0.1.194).
  - New fact of `68e42e6e61`: the level now also decides if the bot on
    this engine may control the person's own computer. The driver states
    `localComputerFullAccessOnly: true` (`driver.ts:170-171`, `b1eed9b1cb`,
    v0.1.196), and only a turn at Full access may control this computer
    (`server/local-routing.ts:16-19`). This is a capability flag, the shape
    that P1456 asks for. The profile text of the level should say it too.
  - Why: better than the reference. The person reads the real guard of
    the bot. A new engine states its own capability, so no list goes out
    of date.
  - Source: `server/drivers/grok-build/driver.ts:62-65`, `:170-171`;
    `packages/phone-protocol/src/approval-mode.ts:22-26`, `:41-46`;
    `shared/engine-images.ts:40`.
- **P1457 (plan, the new step group 2, `bot-core`). "Switch them too"
  keeps the level of the bot.** Follows the reference.
  - What the reference does: when a thread goes back to the model of the
    bot and its own level needs a confirm on that engine, it takes the
    saved level of the bot, its Auto flag and its always-allow list. It
    takes Ask only when the level of the bot is Ask, when the grant is for
    one thread only, or when the engine does not have that level
    (`packages/phone-protocol/src/approval-mode.ts:115-126`,
    `server/store.ts:2069`). Commit `36b4e3337b`.
  - What we do: the same, in the one approval function of `bot-core`
    (`changelog.md` section 7).
  - Why: follows the reference.
- **P1458 (plan, the step of recovery, `bot-core`). The "needs setup" mark
  clears on the new default engine.** Follows the reference.
  - What the reference does: one failed conversation makes the bot read
    "unavailable — needs setup" to its teammates. After the person changes
    the default model, a turn that succeeds on the new default clears each
    failed conversation that follows the default. A conversation with its
    own model keeps the mark (`server/host/setup-recovered.ts:1-9`,
    `:34-44`). Commit `6a9b18bb4f`.
  - What we do: the same. A change of the default alone does not clear
    the mark. Only a turn that succeeds clears it.
  - Why: follows the reference.

## Proposals from the changes up to `741b0e8684` (after v0.1.198)

The update read the backend of the reference from `68e42e6e61` (the tag
v0.1.198) to `741b0e8684` (upstream `main` of 2026-12-07, batch 24). The
research file has the facts in its section "Changes up to `741b0e8684`
(after v0.1.198)". The proposals have the prefix WT-E of this worktree.
The main session gives the P-numbers.

- **P1735 (plan, the new step group 2, `bot-core`, with P1456). The level
  and the place of a bot are checked by one rule, and a change that drops
  the place says so.** One function in `bot-core` takes the engine
  capability, the level and the place, and gives "allowed" or a typed
  refusal with the reason. The profile command calls it for each change
  of the model, the level or the place. When a change of the model or the
  level makes the place not allowed, the command either refuses with the
  reason, or applies the change and returns the cleared place in its
  result and its event, so that the window tells the person. A turn calls
  the same function, so the rule at a change and the rule at a turn cannot
  differ.
  - Kind: better than the reference.
  - What the reference does: `b1eed9b1cb` (v0.1.196) let the SDK coding
    engine control this computer only at Full access, with the check at
    the turn only. `93a473ee5d` (after v0.1.198) added a second check to
    the profile route: a change of the model or the level clears "This
    computer" with no error (`server/routes/bot-patch.ts:655-669`), and a
    pick of This computer below Full access answers 400 (`:670-675`). A
    third check at the turn skips the mount for a place from "Works on"
    (`server/local-routing.ts:22-29`, `server/index.ts:8013-8016`,
    `:9831`).
  - **Problem in the reference:** between v0.1.196 and `93a473ee5d`, a bot
    on This computer that a person moved to this engine, or off Full
    access, failed each turn with "this bot's AI can't use this computer"
    (commit message of `93a473ee5d`, issue #8702 of the reference). The
    fix now clears the place with a 200 answer
    (`server/routes/bot-patch.test.ts:866-878`), and the turn skips the
    place with no line for the person, against the comment "it never
    quietly moves the work elsewhere" (`server/index.ts:8009`). Whether
    the window says that the place changed was not verified. The release
    problems: "The approval model changed" (section 6, ten changes, the
    last in v0.1.194) and "A feature added, then removed or reversed".
  - Options:
    - (a) Follow the reference: three checks, a clear with no error at
      the route, and a skip at the turn.
    - (b) One function for all three places, and a change that drops the
      place returns it in the result and the event (recommended).
    - (c) One function, and the command refuses a change of the model or
      the level that the place does not allow. The person changes the
      place first.
  - Why: the person sees each field that a change moves. The rule has one
    owner, so a new engine capability changes one function.
  - Source: `server/routes/bot-patch.ts:655-675`;
    `server/local-routing.ts:17-29`; `server/index.ts:8009-8016`, `:9831`;
    `server/harness/registry.ts:736-739`;
    `server/routes/bot-patch.test.ts:851-924`.

### Notes from batch 24 for proposals that exist

- **P1456.** The level now also changes the place of the bot: the profile
  route clears This computer when the level leaves Full access on an
  engine with `localComputerMcp: "full-access"`
  (`server/routes/bot-patch.ts:655-669`, `93a473ee5d`). The driver line is
  now `server/drivers/grok-build/driver.ts:194-195` (it was `:170-171`).
  P1735 has the rule.
- **P407.** The guard `sharedProjectFolder` that P407 names has its own
  gap: it tests a path inside the data folder with
  `!inside.startsWith("..")` (`server/bot-cwd.ts:49-52`), so a child
  folder named `..x` reads as outside. `3ecad1cabe` fixed the same test in
  `server/sentinel/paths.ts:53` only. Our check "the data folder or a
  folder in it" compares whole path parts, and a test covers a folder
  whose name starts with two dots. Derived from the code, not run.

## Update to `551b3a887f` (v0.1.199 and after)

The update read the backend of the reference from `741b0e8684` to
`551b3a887f` (upstream `main` of 2026-12-08, batch 25). No commit of the
range changes the behaviour of the profile, so no proposal changes and no
proposal is new. The research file has the facts in its section "Changes
up to `551b3a887f` (v0.1.199 and after)". The sources of the proposals
above moved:

- `2501e7f04d` moves the soul and history routes to
  `server/routes/bot-soul-history.ts`, with no change of behaviour. For
  P406, P408, P413 and P415: the rollback `server/index.ts:14640-14667` is
  now `server/routes/bot-soul-history.ts:116-143`. Its read
  `readHistory(bot.id, Number.MAX_SAFE_INTEGER)` (`server/index.ts:14650`)
  is now `:126`. Its save and log row (`server/index.ts:14661-14664`) are
  now `:137-139`. The soul, apply-file and discard-file routes
  (`server/index.ts:14551-14608`) are now `:26-83`.
- For P409: `server/index.ts:3039` is now `:3036-3038`, and
  `server/index.ts:13383` is now `:13435`.
- For P410: `server/app-settings/registry-config.ts:91-96` is now
  `:105-110`. The entry `bots.newBotTemplate` does not change.
- For P1458: `server/host/setup-recovered.ts:34-44` is now `:40-47`.
  `8dfc8b0f8d` also clears a "waiting-on-you" mark that this host made
  (`:41-43`). The rule of P1458 stays.
- For P1735: `server/index.ts:8009-8016` is now `:8008-8015`, and `:9831`
  is now `:9830`.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The update read the backend of the reference from `551b3a887f` to
`3597bf62b6` (the tag v0.1.201, 2026-12-10; the range has v0.1.200,
batch 26). The profile files do not change, so no proposal is overtaken
and no proposal is new. The research file has the facts in its section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". Three proposals get
new facts:

- **P409, new fact:** `server/direct-apply.ts` now has a third rule. A
  skill imported from an MCP server waits for the person at every level,
  Full access too (`skillImportApplies`, `server/direct-apply.ts:30-34`,
  `abb4627265`). The skill route calls it (`server/index.ts:13391`; it
  was `ownSkillWriteApplies` at `:13435`). So three functions now decide
  if a change waits, and the file header names two exceptions in text
  (`server/direct-apply.ts:1-6`). This makes P409 stronger: one function
  must give the decision and the text about it. `appliesDirectly` is now
  `server/index.ts:3047-3049`.
- **P421, new fact:** the owner's paired phone can now change the level,
  the backup AIs, the MCP servers and the hidden state of a bot
  (`server/request-auth.ts:678-687`; `server/routes/bot-patch.ts:131`,
  `:135-136`, `372ee8c9fb`). The history row of the route holds only the
  profile fields (`server/routes/bot-patch.ts:872`;
  `server/profile-revision.ts:5-17`), so a raise of the level from the
  phone writes no row at all. The console line of a loosening is only for
  an originless loopback caller (`server/routes/bot-patch.ts:742-750`).
  So P421 must also cover the fields that are not the profile: the log of
  a change of trust names the device that made it. P1881 of
  [`bot-settings-ui.md`](bot-settings-ui.md) has the event.
- **P1735, lines that moved:** the place checks of the route are now
  `server/routes/bot-patch.ts:656-670` and `:671-676`. The skip at the
  turn is `server/index.ts:8001-8004` and `:9826`. The rule does not
  change. A new fact: the owner's phone can now change the level
  (`server/routes/bot-patch.test.ts:930-931`), so a phone save can also
  clear This computer through the same check. Derived from the code, not
  run.

## The problems of the reference

For the table "The problems of the reference, and the proposals" in
[`README.md`](README.md):

- **A secret or an access right in the wrong place:** P407, P410, P411.
- **State lost at a restart or a crash:** P408, P415.
- **A file written over after a failed read:** P419.
- **A feature added, then removed:** P409, P424.
- **The approval model changed:** P1456, P1735.
- **Sign-in to an engine, and engine CLIs that change:** P1456.
- **The person's own engine config reaches the bots:** P407.

## Notes

- **No new item for the default approval level of a new bot.** It is P120
  (`approval-levels.md`), option 1. This research adds two sources for
  P120: `DESIGN.md:64-66` ("no default below Full access") and
  `docs/verification/presets.md:31-32` (bots from a preset start at Full).
  The number P427 stays unused.
