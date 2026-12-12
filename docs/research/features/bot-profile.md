# The bot profile and the bot settings

This file is for these rows of
[`../reference-features.md`](../reference-features.md), group "later":

- "The bot profile: one document for all parts of a bot, with a version log
  and rollback" (`2026-08-31-02-bot-profile.md`).
- "Export of one bot, and a clone of one bot" (the same plan). This file has
  the clone (Duplicate). Export is part 44 and is named only.
- `bot-settings.md`: the settings dialog and its sections, history with
  Undo, duplicate a bot, "New bot" and its defaults, the simple bot panel.
- `bot-continuity.md`: the set-up interview, only on `/setup`.
- `superpowers/specs/2026-09-05-bot-folder-and-self-setup-design.md`:
  `SOUL.md`, set-up by conversation, `propose_profile` cards, history and
  Undo.
- `presets.md`: preset bots.

No step of [`../../plan/README.md`](../../plan/README.md) has this feature.
Section 7 proposes a new step after step 16, "The bot profile", in four
pull-request groups. The main session gives the step its number. The `/setup` part and the presets come after it.

- Updated on 2026-12-12 to commit `3597bf62b6` (the tag v0.1.201,
  2026-12-10; the range has v0.1.200). The profile files do not change.
  The owner's paired phone may now change the level, the backup AIs and
  the MCP servers of a bot (`372ee8c9fb`), and a skill from an MCP server
  always waits for the person (`abb4627265`). The section "Changes up to
  `3597bf62b6` (v0.1.200 and v0.1.201)" has the facts and the new lines.
- Updated on 2026-12-09 to commit `551b3a887f` (upstream `main` of
  2026-12-08, after the tag v0.1.199). No commit of the range
  `741b0e8684..551b3a887f` changes the behaviour of the profile.
  `2501e7f04d` moves the soul and history routes to
  `server/routes/bot-soul-history.ts`. The section "Changes up to
  `551b3a887f` (v0.1.199 and after)" has the new lines.
- Updated on 2026-12-08 to commit `741b0e8684` (upstream `main` of
  2026-12-07, after the tag v0.1.198, no release yet). No commit of the
  range `68e42e6e61..741b0e8684` changes a profile file. One commit
  changes the profile route for the place of a bot (`93a473ee5d`). The
  section "Changes up to `741b0e8684` (after v0.1.198)" has it.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
  update read only the backend changes from `eb9059671` (the tag v0.1.193)
  to `26a102f16`. The commits from `54a74441f` to `eb9059671` are not read
  yet. The section "Changes up to `26a102f16` (v0.1.195)" has the changes.
- **Reference commit:** three commits.
  - `26a102f16` (2026-12-05, the tag v0.1.195): the section "Changes up to
    `26a102f16` (v0.1.195)" and each statement that is marked "at
    `26a102f16`".
  - `54a74441f` (2026-12-01, the tag v0.1.190): the section "Changes up to
    `54a74441f` (v0.1.190)" and each statement that is marked "(changed in
    v0.1.190)" or "at `54a74441f`". The update read only the commits from
    `fa1a92378` to `54a74441f`. The commits from `83d18e3af` to
    `fa1a92378` are not read yet: they belong to the catch-up batch.
  - `83d18e3af`: all the other parts. Each other line number is at
    that commit.
- **Earlier file:** the earlier file
  [`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md) read
  `96ff84455`. Some of its `server/index.ts` lines moved: `undoAppliedChange`
  is now at `server/index.ts:9276`, not `:9283`.
- **Method:** six subagents read six groups of files. The groups are the
  documents, the profile store, set-up and proposals, new bot with presets
  and Duplicate, the settings dialog, and the bot panel with `SOUL.md`. Each subagent read
  its files completely, or in recorded ranges. The main session then read
  the key lines again (section 2.2).
- **Product names:** a quoted string that holds the product name of the
  reference project shows it as `<app>`.
- **Border:** the Skills, Access (tool selection), Memory and backup-model
  sections of the settings are other features of this batch. This file
  names them only.

### What this file adds to earlier research

- [`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md) has the
  card of a profile proposal from end to end: the route, auto-apply, the
  card states, Undo and `changed-since`. This file does not repeat it. It
  adds the input schema of `propose_profile`, the field list, the `cwd`
  risk, and three texts that still promise a confirm step (section 8).
- [`app-settings.md`](app-settings.md) has the Undo record of an app
  setting. This file adds one entry of that tool: `bots.newBotTemplate`,
  which lets a bot replace the template of all new bots.
- [`memory.md`](memory.md) has `profile-learned.json` (the "About me" facts).
  This file adds that its load gives empty lists after a parse error, and
  the next save writes over the file (section 8).
- [`team-structure.md`](team-structure.md) has `create_bot` of a Chief and
  "A new bot starts at Full access". This file adds `copyFromBotId`
  (`server/create-bot-fields.ts`) and the New-bot template.
- [`store-and-data-format.md`](store-and-data-format.md) has `bots.json` and
  the doctor that writes a missing `SOUL.md`. This file adds the `SOUL.md`
  mirror, the drift check and `history.ndjson`.
- This file adds:
  - the profile fields, their limits, and the revision hash.
  - the version log: its rows, its write queue, its read caps, and
    rollback for `SOUL.md` only.
  - `SOUL.md`: the mirror, drift, apply and discard, and the prompt block.
  - `/setup` and the setup card.
  - the New-bot template, random names, presets and Duplicate.
  - the settings dialog, the simple bot panel, and their sections.
  - the plan of 2026-08-31 compared with what the reference built.
  - eight problems of the reference, with their lines (section 8).

## 1. In short

Each bot has a profile: a name, a job title, a short description and its
standing instructions. A person changes the profile in the settings of the
bot. A bot can also change its own profile with a tool. Each change goes
to a log. The person can undo a change of the standing instructions from
that log.

The plan of 2026-08-31 wanted one profile document for all parts of a bot,
with a version log and a rollback of the whole document. The reference did
not build that design. It built a smaller design:

- The profile fields stay on the bot record.
- The log has one row for each changed field.
- Only the standing instructions can go back to an earlier version
  (`server/index.ts:14653`; at `551b3a887f`
  `server/routes/bot-soul-history.ts:125-130`, see "Changes up to
  `551b3a887f`", item 1).

The special terms:

- **Bot record:** the row of one bot in `<data folder>/bots.json`. It holds
  all settings of the bot, the profile fields too
  (`server/store.ts:1518-1535`).
- **Profile:** in the version log and in proposals, these seven fields:
  `name`, `title`, `description`, `soul`, `cwd`, `notifications`,
  `speakReplies` (`packages/phone-protocol/src/profile-request.ts:10`).
- **Soul (standing instructions):** free text that the bot gets at the
  start of each turn. The person writes it. The limit is 24,000 UTF-8 bytes
  (`shared/bot-profile.ts:10`).
- **`SOUL.md`:** a copy of the soul in a file,
  `<data folder>/bots/<bot id>/SOUL.md`. The bot record is the source of
  truth, and the file is only a mirror (`server/bot-folder.ts:1-2`).
- **Drift:** the file `SOUL.md` is different from the record, because a
  person changed the file in an editor. The reference shows drift. It never
  applies the file on its own (`server/bot-folder.ts:1-2`).
- **`cwd` (working folder):** the folder where the tools of the bot read and
  write files (`server/profile-requests.ts:217`).
- **Profile revision:** a SHA-256 hash of the seven profile fields and of
  the id of the last applied proposal (`server/profile-revision.ts:19-26`).
  A request that changes the profile sends the revision that it saw. A
  different revision gives 409.
- **Version log (history):** `<data folder>/bots/<bot id>/history.ndjson`,
  one JSON row for each changed field (`server/profile-versions.ts:12-34`).
- **Rollback (Undo):** set the soul back to the `before` text of one row of
  the log (`server/index.ts:14640-14667`; at `551b3a887f`
  `server/routes/bot-soul-history.ts:116-143`).
- **`propose_profile`:** the tool that a bot calls to change its own
  profile, or, for a Chief, the profile of a teammate
  (`server/drivers/agents-catalog.ts:657-678`). The change applies at once,
  and the person gets a card with Undo (`server/direct-apply.ts:17-20`).
- **`/setup`:** a chat command. The bot asks the person up to four
  questions, then sets itself up with tools (`server/setup-mode.ts:84-92`).
- **New-bot template ("Defaults for new bots"):** a template in the config
  file. Each new bot starts from it (`shared/new-bot-defaults.ts:33-38`).
- **Preset:** a starting role for a new bot, from a file or from an
  organization. It can set identity, soul, look, playbooks, skills and
  notes, never access (`shared/package-format.ts:390-405`).
- **Duplicate:** a copy of a bot, made by the window with two requests
  (`src/state/store.tsx:2497-2516`).
- **Simple mode, Advanced mode:** one switch for the whole window
  (`src/lib/interface-mode.ts:7`). Simple mode shows the bot panel with
  three tabs. Advanced mode shows a dialog with 15 sections
  (`src/components/BotSettingsDialog.tsx:182-190`).

## Changes up to `54a74441f` (v0.1.190)

This file was read at `83d18e3af`, which is older than `238f2c67e`. The
commits from `83d18e3af` to `fa1a92378` are not read yet. They belong to
the catch-up batch. The files that this section cites have the same line
counts at `83d18e3af` and at `fa1a92378`: `SoulField.tsx`, `DetailsTab.tsx`,
`server/bot-profile.ts`, `pages.tsx`, `SettingsPage.tsx` and
`BotSettingsDialog.simple.test.ts`.

This update read the commits from `fa1a92378` to `54a74441f`. `54a74441f`
is the tag v0.1.190, and the release came on 2026-12-01. The update ran on
2026-12-01. Two readers read the commits of the range that touch this
feature, and the main session checked the key lines against the code. Each
line number in this section is at `54a74441f`. The section gives the net
change of the range.

1. **A large editor for the standing instructions** (`a241b4022`,
   `8eaea76e2`, `bff1358c8`, `3c8578cd4`). The release note lists "a large
   editor for a bot's standing instructions" under Advanced mode.
   - In Advanced mode the label row of the soul field has a button "Open
     large" (`src/components/SoulField.tsx:32`, `:109-113`;
     `src/locales/en.json:8014`). In Simple mode the button and the editor
     do not show (`:109`, `:140`).
   - The button opens a modal dialog in a `Layer`, with `role="dialog"` and
     `aria-modal="true"` (`:140-149`, `:156-185`). The dialog is up to
     760 px high and `max-w-3xl` wide (`:174`). Its title is the label of
     the field (`:73`, `:176`).
   - The small and the large text box share one draft and one `change`
     function (`:28`, `:51-55`, `:74-85`). So an edit in the large view is
     the same edit as in the field. An edit over the limit is not saved,
     and the byte count says "not saved" (`:49-55`, `:86-90`; test
     `src/components/SoulField.large.dom.test.ts:80-89`).
   - Focus goes to the large text box when the dialog opens (`:165`).
     Escape closes only the large dialog (`:164`). Done closes it (`:180`).
     A mouse press on the scrim closes it (`:167`).
   - The large text box uses monospace, or the Simple font when the field
     gets `simple` (`:144`). The bot panel passes `simple`
     (`src/components/bot-panel/SettingsPage.tsx:112-118`).
   - The over-limit ring and count use the `danger` token, not `red-500`
     (`:78`, `:87`).
   - Callers: the Soul section of the dialog
     (`src/components/bot-settings/SoulSection.tsx:15`) and the bot panel
     (`SettingsPage.tsx:112`).
   - Tests: `src/components/SoulField.large.dom.test.ts:49-91`, three
     cases. The test sets `useAdvancedMode` to `true` (`:11`).
   - The drift box (`SOUL.md` changed on disk) shows only above the small
     field (`:116-132`). The large dialog covers the page and has no such
     box. This is read from the code. It was not run.
   - Section 5 problems: none fixed. The button adds one more control that
     only Advanced mode shows, which is near "A feature added, then
     removed or reversed" (the UI mode).
2. **The Reasoning row of the Details tab changes only the thread**
   (`26032f807`). The release note says: "**Picking a model in a thread
   changes only that thread.**" The row no longer sets the default of the
   bot for an owner or an admin
   (`src/components/bot-panel/DetailsTab.tsx:72-78`). Item 4 of section
   5.4 is wrong now. The full change of the picker is in
   [`bot-settings-ui.md`](bot-settings-ui.md), the section "Changes up to
   `54a74441f`".
3. **The profile patch has a new field `voicePlaybackRate`**
   (`133797902`). The release note says: "**Choose a playback speed**
   (0.75× to 2×)". The field is in `BOT_PROFILE_PATCH_FIELDS` and in the
   schema (`server/bot-profile.ts:39`, `:84`). A `null` clears it (`:152`).
   The lines of `parseBotProfilePatch` moved (item 6).
4. **Border features of this range.** "**Import a skill from a folder** on
   this computer." (`8675e2cf7`) belongs to [`skills.md`](skills.md). The
   help line of "Generate with AI" when no image provider is usable
   (`a1da4f24f`, `src/components/AvatarImageGenerator.tsx:46-53`) belongs
   to [`avatars.md`](avatars.md). The prompt index of skills now lists up
   to 100 skills in 32,000 bytes (`server/skills.ts:42-43`). The cap of 30
   skills for a preset does not change (`shared/package-format.ts`).
   `propose_profile` has no net change
   (`server/drivers/agents-catalog-goldens/full.tools-list.json:2218`).
5. **Line counts at `54a74441f`.** `src/components/SoulField.tsx` has 185
   lines (124 before). `src/components/bot-panel/DetailsTab.tsx` has 95
   (106). `server/bot-profile.ts` has 154 (149).
   `src/components/bot-panel/pages.tsx` has 458 (474).
   `src/components/BotSettingsDialog.simple.test.ts` has 1,618 (1,609).
6. **Lines that moved.** The older sections give these lines at
   `54a74441f` where they cite them:
   - `src/components/SoulField.tsx:38` is `:45`. `:44-48` is `:51-55`.
     `:106` is `:78`, and `:118-119` is `:87-88`. `:84-99` is `:116-131`.
   - `server/bot-profile.ts:42-149` is `:44-154`. `:115-123` is
     `:124-127`. `:145-147` is `:149-151`.
   - `BotSettingsDialog.simple.test.ts:826-833` is `:809-816`.

Section 5 problems of the range, in short: none fixed or added for the
profile. Item 1 adds one more control that only Advanced mode shows.

## Changes up to `26a102f16` (v0.1.195)

This update read the backend changes from `eb9059671` (the tag v0.1.193)
to `26a102f16` (the tag v0.1.195, 2026-12-05). It did not read the commits
from `54a74441f` to `eb9059671`, or the commits from `83d18e3af` to
`fa1a92378`. It did not read `src/`. Each line number in this section is at
`26a102f16`. Release v0.1.194 came on 2026-12-04, and v0.1.195 on
2026-12-05. `server/profile-requests.ts`, `server/profile-versions.ts`,
`server/profile-revision.ts`, `server/bot-folder.ts`,
`server/bot-profile.ts`, `shared/bot-profile.ts` and `server/setup-mode.ts`
have no change in the range.

1. **Two engines are gone, and a bot on one of them stays** (`08555d2757`).
   The release note of v0.1.194 says that two engines are now one engine,
   the SDK coding engine, and: "Bots that used them ask you to choose an
   engine". (A quoted name of the removed engines or of the new engine is
   shown here as `<engine>`.)
   - A table names the two removed ACP drivers (`<engine>` and Cursor),
     with a display name and a reason: "`<engine>` and Cursor are now one
     engine, `<engine>`. Set up `<engine>` in Settings → AI, then choose it
     for this bot." (`server/harness/registry.ts:139-143`).
   - An engine instance that is saved with a removed driver stays in the
     list as a shadow. It is unavailable, and it shows that reason
     (`server/harness/registry.ts:242-252`). The bot record keeps its
     `modelSelection`. The profile does not change.
   - The new engine is the SDK coding engine
     (`server/drivers/grok-build/driver.ts:1-2`). It runs on an SDK that
     comes with the app.
2. **The SDK coding engine asks no person** (`b9f47c2692`, `665de36cc6`).
   The release note says: "There are no `<app>` approval cards on
   `<engine>`. At Ask and Auto, `<engine>`'s own reviewer checks its
   actions."
   - At Full access the engine runs with no sandbox and no reviewer. At
     each other level it runs with the reviewer of the SDK, and with a
     file sandbox except on Windows. "The SDK raises no approval requests"
     (`server/drivers/grok-build/driver.ts:62-65`).
   - So a bot on this engine that has the level Ask in its profile is
     never asked about by a card. The level text in the profile does not
     say this.
   - The engine never gets the tools of the person's own computer:
     `localComputerMcp` is set to false (`:203-204`). Correction for
     `68e42e6e61`: since `b1eed9b1cb` (v0.1.196) a bot at Full access on
     this engine may control this computer. At each other level it may not
     (see "Changes up to `68e42e6e61`", point 3).
   - Which levels an engine has comes from lists of driver names. The
     "edits" level is for `claudeAgent`, `antigravityAgent`, `qwenAgent`,
     `geminiAgent` and `hermesAgent`
     (`packages/phone-protocol/src/approval-mode.ts:24`). A native
     reviewer is for `codex`, `claudeAgent`, the SDK coding engine, `qwenAgent` and
     `deepseekAgent` (`:45`). This range had to edit both lists when the
     two engines went. `shared/engine-images.ts:40` still tests the
     driver kind of the removed `<engine>` ACP driver, a branch that can no
     longer run. Correction for `68e42e6e61`: `9364a21d41` (v0.1.196)
     brought that driver back, so the branch runs again, and both lists
     name it again (see "Changes up to `68e42e6e61`", point 4).
3. **A thread that goes back to the bot's model keeps the bot's level**
   (`36b4e3337b`). The release note says: "**A conversation that goes back
   to its bot's model** keeps the bot's own approval level instead of
   dropping to Ask".
   - `botLevelOnItsEngine` gives the saved level of the bot, its Auto flag
     and its always-allow list. It gives null (Ask) when the level of the
     bot is Ask, when the grant is only for one thread, or when the engine
     does not have that level
     (`packages/phone-protocol/src/approval-mode.ts:115-126`).
   - "Switch them too" in the Model section uses it. Before, a thread that
     needed a confirm on the new engine went to Ask
     (`server/store.ts:2069`).
4. **The "needs setup" mark clears on the new default** (`6a9b18bb4f`).
   The release note says: "a bot stops showing "unavailable — needs setup"
   once its new default AI answers".
   - One failed conversation makes the whole bot read "unavailable — needs
     setup" to its teammates (`server/host/setup-recovered.ts:1-3`).
   - When the person changes the default model of the bot and a turn on
     the new default engine succeeds, each failed conversation that
     follows the default clears too (`:34-44`). A conversation that has
     its own model keeps the mark.
   - A change of the default model alone does not clear the mark. Only a
     turn that succeeds clears it.
5. **A bot can use up to 100 MCP servers** (`b13a408317`). The release note
   says: "**A bot can use up to 100 MCP servers,** up from 20 per bot."
   - The limit of 20 for each bot is gone. `MAX_MCP_SERVERS_TOTAL` is 100
     for the whole install (`server/mcp-registry.ts:117`).
   - The PATCH of a bot now refuses more than 100 servers, not 20
     (`server/routes/bot-patch.ts:400-401`). The create route does the
     same (`server/routes/bots-create.ts:175`).
   - The New-bot template uses the same constant
     (`server/new-bot-defaults.ts:51`). Its value was 100 before too, so
     the template limit does not change.
6. **A second exception to "a change applies at once"** (`c9de4d9379`).
   - `server/direct-apply.ts:1-5` now says that a Cloud turn that the owner
     did not drive waits for the owner, "all but the bot's own
     learned-skill writes".
   - `ownSkillWriteApplies` makes a create, update or patch of the bot's
     own learned skill apply in each conversation. An imported skill keeps
     the rule of the conversation (`server/direct-apply.ts:23-27`,
     `server/index.ts:13383`; `:13435` at `551b3a887f`, see "Changes up
     to `551b3a887f`", item 2).
   - The profile is not in this exception. A profile change in a guest or
     webhook turn still waits for the owner (`server/index.ts:3039`).
     This is a border fact, for [`skills.md`](skills.md).
7. **The tool catalog** (the six owned "goldens" commits, and the net
   change of `server/drivers/agents-catalog-goldens/`).
   - `propose_profile` has no change. Its schema is at
     `server/drivers/agents-catalog.ts:666-686`, and its golden is at
     `server/drivers/agents-catalog-goldens/full.tools-list.json:2347`. A
     bot that is not a Chief gets it without `for_bot_id` and
     `browserProfile` (`server/drivers/agents-catalog.ts:850`, `:915-922`).
     The call goes through `server/drivers/agents-call.ts:646-664`, with
     no change.
   - New tools: `generate_video` (`full.tools-list.json:1564`) and
     `generate_speech` (`:1636`). `skill_manage` gets the actions `patch`
     and `rename` (`:2523`). `propose_team_memory` gets `action` with
     `save` and `forget` (`:2449`). These are border features.
   - A new prompt part tells the bot to save a lasting rule of the person
     for a kind of task in the skill of that task, in the same turn
     (`server/system-prompt.ts:338-340`). It says that "Only the person's
     own words in this conversation set one". It does not change the soul.
8. **The `cwd` risk, read again at `26a102f16`.** These lines were there
   at `eb9059671` too, so they are not a change of the range. They answer
   most of the first item of section 9.
   - A new thread takes the `cwd` of the bot when it has no resume cursor
     (`server/store.ts:1862`).
   - The Claude engine starts in `turn.cwd`, or in the home folder when
     there is none (`server/drivers/claude.ts:757`).
   - For an isolated turn that is not a guest's, the engine adds each MCP
     server of `<cwd>/.mcp.json` to the servers of the turn
     (`server/drivers/claude.ts:800-806`,
     `server/drivers/claude-project-mcp.ts:6-19`). An MCP server entry
     can name a command.
   - An isolated turn sets `settingSources: ["project"]`
     (`server/drivers/claude.ts:714`, `:865`). So the engine reads the
     project settings of that folder.
   - Thus a bot that sets its own `cwd` with `propose_profile` (section
     3.7) makes its next Claude thread start the MCP servers of that
     folder. The step from the thread `cwd` to `turn.cwd` in
     `server/index.ts` was not read (section 9).
9. **Lines at `26a102f16`.** The behaviour at these lines has no change.
   The older sections cite them at `83d18e3af`. Use these lines. (At
   `551b3a887f` the `server/index.ts` lines moved again, and the soul and
   history routes are in `server/routes/bot-soul-history.ts`. See "Changes
   up to `551b3a887f`", items 1 and 2.)
   - `server/index.ts`: the soul route `:14448-14462`, apply-file
     `:14464-14487` (the log row of actor `file` at `:14483`),
     discard-file `:14488-14504`, history `:14519-14535`, rollback
     `:14537-14564` (`Number.MAX_SAFE_INTEGER` at `:14547`, the log row at
     `:14558`), the internal profile route `:13185`, `GET
     /api/bot-defaults` `:14422-14425`, `appliesDirectly` `:3039`,
     `checkSoulDrift` `:7745` and `:9960`, the flush before a backup
     `:11872`, the flush at shutdown `:15114`, the `/setup` text only with
     agents tools `:7697`, the cap of 8 open cards with 429
     `:10987-10995`.
   - `server/routes/bot-patch.ts`: the "Known gap" comment `:665-666`, the
     two saves `:788-794`, the log row as `user` / `api` `:825`.
   - `server/routes/bots-create.ts`: Custom gives 403 `:161-163`, Auto on
     this computer `:166-167`, the bot limit `:229-231`, the delete after
     a failed step `:293`.
   - `server/new-bot-defaults.ts`: the retired fields `:23-30`, the strict
     profile `:33-59`, the access fields `:43-51`, the limits `:106-114`,
     `resolveBotCreationDefaults` `:141-157` (`useDefaults` `:145`, a
     blank name `:155`).
   - `server/direct-apply.ts`: `appliesNow` `:18-21`.
   - `server/bot-overview.ts`: "Profile proposal cards require your
     approval." `:273`. The "who" text is cut at 240 characters `:90`.
   - `server/config.ts`: `newBotDefaults` `:281`, the save of the template
     `:886-892`.
   - `server/store.ts`: `createBot` `:1248`, `patchBotProfile`
     `:1504-1521`.
   - `server/request-auth.ts`: `memberBotPatchViolation` `:643`.
   - `server/bot-cwd.ts`: `validateBotCwd` `:9-25` and
     `sharedProjectFolder` `:38-54` do not move. `inMyFolderCwd` changes
     (`:56-64`), a border fact for
     [`bot-coordination.md`](bot-coordination.md).
   - `packages/phone-protocol/src/approval-mode.ts`: the default level
     Full `:76`.

Section 5 problems of the range:

- "A feature added, then removed or reversed": yes. Two engines are
  removed in one release, and a bot on one of them must get a new engine by
  hand (item 1). Section 6 of `changelog.md` has "One engine driver"
  replaced in v0.1.14 and v0.1.51.
- "The approval model changed": yes. On the new engine, Ask and Auto run
  with the reviewer of the SDK and no card (item 2). The level of a thread
  that goes back to the model of the bot changes from Ask to the level of
  the bot (item 3).
- "Sign-in to an engine, and engine CLIs that change": yes. The levels of
  each engine are lists of driver names, and the range had to edit them
  (item 2).
- "A secret or an access right in the wrong place": not fixed. The `cwd`
  path of item 8 is still open (P407).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This update applies the notes of batches 20 to 22 that name this file. It
read only the lines below. Each line number is at `68e42e6e61` (the tag
v0.1.198). The profile files of the section above did not change in this
range.

1. **The setup-recovered mark** (`setup-recovered.ts`, item 4 above and
   point 17 of section 8) did not change. `server/host/setup-recovered.ts`
   is still 50 lines, and the check is still at `:34-44`.
2. **The name of a person who paired a device** (`216b1bfee8`, #8694,
   first in v0.1.196). This is a person's display name, not a bot
   profile. It is here only because a reader of the profile can meet it.
   - On a self-hosted server, when a session opens from a pairing code,
     the label that the admin gave the code becomes the person's display
     name (`server/index.ts:814`).
   - `seedFromPairing` does nothing for a session with an email address,
     for an admin, or for a person who already chose a name
     (`server/host/person-names.ts:35-44`). It cleans the label with
     `cleanDisplayName`. A failed save only writes a warning.
   - A script token gives an empty label, so it seeds nothing
     (`server/sessions.ts:586`, `:655`).
3. **The SDK coding engine and this computer** (`b1eed9b1cb`, #8726,
   first in v0.1.196). This replaces the last fact of item 2 above.
   - The driver now sets `localComputerFullAccessOnly: true`, with the
     comment "the SDK raises no approval requests, so nothing could ask
     the person before it controls their own computer"
     (`server/drivers/grok-build/driver.ts:170-171`; `:194-195` at
     `741b0e8684`).
   - The flag becomes the capability `localComputerMcp: "full-access"`
     (`server/drivers/acp/capabilities.ts:17`). The contract says: "the
     engine raises no approval requests, so only a bot at Full access may
     control this computer" (`server/contracts.ts:302-304`).
   - `localComputerAllowed` lets the engine control this computer only
     when the level of the turn is Full access
     (`server/local-routing.ts:16-19`). The ACP core refuses a turn that
     controls this computer at any other level, with "local computer
     control requires interactive provider approvals"
     (`server/drivers/acp/core.ts:862-864`).
   - So the approval level in the profile now decides whether the bot may
     use the person's own computer on this engine. The level text in the
     profile does not say this. Since `93a473ee5d` (after v0.1.198) the
     profile route also clears or refuses "This computer" when the level
     or the engine changes. See "Changes up to `741b0e8684` (after
     v0.1.198)", item 1.
4. **The level lists name the CLI engine again** (`9364a21d41`, #8746,
   first in v0.1.196). The ACP driver `<engine>Agent` is back.
   - The "edits" level is for `claudeAgent`, `<engine>Agent`,
     `antigravityAgent`, `qwenAgent`, `geminiAgent` and `hermesAgent`
     (`packages/phone-protocol/src/approval-mode.ts:24`).
   - A native reviewer is for `codex`, `claudeAgent`, `<engine>Agent`, the
     SDK coding engine, `qwenAgent` and `deepseekAgent` (`:45`).
   - `shared/engine-images.ts:40` tests that driver kind again, and the
     branch runs. The research of image generation, section 3.28, has the
     picture path of this engine.
   - So in two releases the lists lost and got back one name. A bot on the
     returned engine gets its levels back only because a person edited a
     list of names.
5. **A shared browser widens the mask of held secrets** (`6a5d8a1370`,
   #8718). The field `browserProfile` of a bot profile now changes which
   held secrets are masked in the bot's text.
   - `browserMatesOf` gives the other bots with the same named browser
     profile. A guest browser has no mates (`shared/browser-mates.ts:1-6`).
   - The server wires it at start (`server/index.ts:2740`).
     `scrubHeldSecrets` masks a value held for the bot or for any of its
     mates (`shared/redact.ts:142-157`). The comment: "Bots that share a
     bot's browser read the pages each other filled or typed on".
   - So a change of `browserProfile` in the profile changes what the bot
     can read in its own text. The profile route checks the change with
     `checkBrowserProfileChange` (`server/routes/bot-patch.ts:476-481`).
     The research of the vault has the full mask rule.

Problems of `changelog.md` section 5 in this range:

- "Engine behaviour is gated by capability flags on the driver, never by a
  driver's name": still open. The engine came back, and the two level
  lists had to change by name again (point 4). The control of this
  computer is now a capability flag (point 3), which is the right shape.
- "A secret or an access right in the wrong place": fixed for this
  computer on the SDK coding engine. The access now follows the level of
  the turn (point 3).
- "A feature added, then removed or reversed": yes. The CLI engine was
  removed in v0.1.194 and came back in v0.1.196 (point 4).

**The image route is not a loosened field (lead check, batch 23).** Since
`f655fd89e6` (v0.1.196) a bot can have an image model route. The route
checks it for images, backups and the approval level
(`server/routes/bot-patch.ts:247-269`). The list of loosened fields is
`:691-718`, and the guard for an originless loopback caller is
`:719-727`. At `741b0e8684` these are `:248-270`, `:711-740` and
`:741-749` (see "Changes up to `741b0e8684` (after v0.1.198)", item 3). The list holds `fallback`, but not `imageModelSelection`. The
cites `:625-663` and `:625-626` of section 3 are older lines of the same
list and guard. P1665 of
[`../../plan/bot-settings-ui.md`](../../plan/bot-settings-ui.md) raises
this gap.

## Changes up to `741b0e8684` (after v0.1.198)

This section reads the range `68e42e6e61..741b0e8684` (batch 24). It is
backend only. Each line number in this section is at `741b0e8684`. No
release has these commits yet.

No commit of the range changes a file of the profile itself:
`server/profile-versions.ts`, `server/profile-requests.ts`,
`server/bot-cwd.ts`, `server/host/setup-recovered.ts`,
`server/host/person-names.ts`, `shared/browser-mates.ts` and
`shared/redact.ts` have no change. Checked with `git log --full-history
68e42e6e61..741b0e8684` on each cited file.

1. **The profile route clears or refuses "This computer" for an engine
   that needs Full access** (`93a473ee5d`, #8792, "Clear sticky This
   computer when the AI needs Full access"). This follows item 3 of the
   section "Changes up to `68e42e6e61`".
   - The problem it fixes, from the commit message: a bot whose "Works on"
     was This computer, switched to the SDK coding engine or moved off
     Full access, failed each turn with "this bot's AI can't use this
     computer" (issue #8702 of the reference).
   - `PATCH /api/bots/:id` with a new model, `approvalMode` or
     `autoApprove`, and no `computer` field: when the bot is on This
     computer and the target engine may not control it at the requested
     level, the route clears the place (`patch.computer = undefined`)
     (`server/routes/bot-patch.ts:655-669`). The check is
     `localComputerAllowed` (`server/local-routing.ts:17-20`).
   - The same route with `computer: "local"` on such an engine below Full
     access answers 400 with the user error
     `serverError.computer.aiUnsupported` (`server/routes/bot-patch.ts:670-675`).
   - At a turn, `stickyLocalBlockedByApproval` is true for a place from
     "Works on" on an engine with `localComputerMcp: "full-access"` below
     Full access (`server/local-routing.ts:22-29`). The direct turn then
     skips the mount and goes on with no place
     (`server/index.ts:8013-8016`). A room turn skips it the same way
     (`server/index.ts:9831`). (At `551b3a887f` these are `:8012-8015`,
     `:9830` and, for the comment below, `:8008`. See "Changes up to
     `551b3a887f`", item 2.) The comment above the direct turn still
     says: "An explicit place that cannot be attached fails the turn; it
     never quietly moves the work elsewhere." (`server/index.ts:8009`). The
     skip applies only to a place from "Works on" (`placeSource` is
     `"works-on"`, `server/local-routing.ts:28`). What a turn with another
     place source does on such an engine was not read.
   - The registry now passes `"full-access"` to the window as the value
     of `localComputerMcp`, not `false` (`server/harness/registry.ts:736-739`).
   - Tests: clear on a switch to the engine at Ask, keep at Full access,
     clear when the level leaves Full access, and refuse a pick of This
     computer at Ask (`server/routes/bot-patch.test.ts:851-924`). The tests
     check the status 200 and the cleared field. The answer body of a
     cleared place was not read, so whether the person sees that the place
     changed is not verified.
   - So two fields of the profile, the level and the place, now depend on
     each other through the engine capability. A change of one can change
     the other with no separate request.

2. **A folder whose name starts with two dots** (a note of batch 24).
   `sharedProjectFolder` (`server/bot-cwd.ts:38-54`) refuses a folder
   inside the data folder with the test `!inside.startsWith("..")`
   (`:49-52`). A child folder named, for example, `..x` gives the relative
   path `..x`, so the test reads it as outside, and the function gives it
   as a project folder. Commit `3ecad1cabe` fixed the same rule in
   `server/sentinel/paths.ts` (`isInside`, `:53`) and says that
   `server/message-file.ts` compares the whole segment. `bot-cwd.ts` did not
   change. The `cwd` field of the profile goes through `validateBotCwd`
   (`:9-25`), which accepts any folder that exists. Derived from the code.
   Nobody ran it.

3. **Lines that moved** (cites of the section "Changes up to
   `68e42e6e61`"):

   | Cite at `68e42e6e61` | At `741b0e8684` | Why |
   |---|---|---|
   | `server/drivers/grok-build/driver.ts:170-171` | `:194-195` | `c432fe4df9` (a plan check of the engine account) adds lines above |
   | `server/contracts.ts:302-304` | `:303-305` | one import line added |
   | `server/routes/bot-patch.ts:247-269` (image route) | `:248-270` | one import line added (`93a473ee5d`) |
   | `server/routes/bot-patch.ts:476-481` (`checkBrowserProfileChange`) | `:477-482` | the same |
   | `server/routes/bot-patch.ts:691-718` (loosened list), `:719-727` (guard) | `:711-740`, `:741-749` | the same, and 21 new lines at `:655-675` |
   | `server/index.ts:814` (`seedFromPairing`) | `:813` | other commits |
   | `server/index.ts:2740` (`browserMatesOf`) | `:2739` | other commits |
   | `server/drivers/acp/core.ts:862-864` | `:862-864` (the refusal is `:863`) | no move |
   | `server/local-routing.ts:16-19` | `:17-20` | one import line added (`93a473ee5d`) |

   The other files of item 2 to 5 of that section did not change.

4. **Other commits that change cited files, with no profile change.**
   `server/system-prompt.ts` (`442707e6ad`, one line at `:324`, the widget
   prompt), `server/store.ts` (`6d20303b69`, `5fba4afc6a`, in place, no
   line moves), `server/app-settings/registry-config.ts` (`2d13d4193d`,
   library skills for departments; the entry `bots.newBotTemplate` is now
   `:97-102`), `server/request-auth.ts` (`258bb4dfda`, `482be8c488`;
   `memberBotPatchViolation` is now `:652`, `:643` at `68e42e6e61`),
   `server/skills.ts`, `server/config.ts`, `server/drivers/claude.ts` and
   `shared/package-format.ts`. The cites of this file into them are at
   older commits, and each names its commit.

Problems of `changelog.md` sections 5 to 7 in this range:

- "A feature added, then removed or reversed": partly. `b1eed9b1cb`
  (v0.1.196) let this engine control this computer only at Full access,
  and the bots on This computer then failed at each turn. `93a473ee5d`
  repairs it with a clear at the route and a skip at the turn.
- "A turn or a wait that does not end": no. The skip at the turn makes the
  turn run with no place.
- "The approval model changed": yes. The level of a bot now also changes
  its place.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (batch 25, upstream
`main` of 2026-12-08). The release v0.1.199 (`e096d48b4c`) is in the
range. It is backend only. Each line number in this section is at
`551b3a887f`.

No commit of the range changes the behaviour of the profile. These profile
files have no change: `server/bot-profile.ts`, `shared/bot-profile.ts`,
`server/profile-versions.ts`, `server/profile-revision.ts`,
`server/profile-requests.ts`, `server/bot-folder.ts`,
`server/setup-mode.ts`, `server/setup-request.ts`,
`server/direct-apply.ts`, `server/bot-cwd.ts`,
`server/new-bot-defaults.ts`, `server/routes/bot-patch.ts`,
`server/routes/bot-settings.ts`, `server/routes/bots-create.ts`,
`server/presets.ts` and `server/store.ts`. The command that shows it:
`git log --oneline --no-merges --full-history 741b0e8684..551b3a887f --
<each path that this file cites>`. That command gives 15 commits. Each one
changes a shared file (`server/index.ts`, `server/drivers/claude.ts`,
`server/request-auth.ts` and others), not a profile file.

1. **The soul and history routes moved out of `server/index.ts`**
   (`2501e7f04d`, "extract routines, connectors, and bot soul/history
   routes from index.ts"). The code moved with no change of behaviour. A
   compare of the removed lines with the new file shows only these
   differences: `m[1]!` for `m[1]`, `deps.broadcastBot(visible)` for
   `broadcast({ kind: "bot", bot: visible })`, and the overview route now
   calls `deps.visibleFor(auth)` itself.
   - The new file is `server/routes/bot-soul-history.ts` (146 lines). It
     holds seven routes:

     | Route | At `551b3a887f` |
     |---|---|
     | `GET /api/bots/:id/soul` | `server/routes/bot-soul-history.ts:26-41` |
     | `POST /api/bots/:id/soul/apply-file` (the log row of actor `file`, via `ui`, at `:61`) | `:42-65` |
     | `POST /api/bots/:id/soul/discard-file` | `:66-83` |
     | `GET /api/bots/:id/system-prompt` | `:84-89` |
     | `GET /api/bots/:id/overview` | `:90-96` |
     | `GET /api/bots/:id/history` (the flush at `:102`, `limit` 1 to 500 at `:103`) | `:98-115` |
     | `POST /api/bots/:id/history/rollback` (409 at `:122-124`, `Number.MAX_SAFE_INTEGER` at `:126`, "rollback is available for SOUL.md entries only" at `:129`, the log row of actor `user`, via `rollback`, at `:139`) | `:116-143` |

   - `server/index.ts:12371-12378` gives the routes their dependencies:
     the store, `visibleTo(viewerFor(auth))`, `wireBot`, the broadcast,
     `previewSystemPrompt` and `botOverview`.
   - The routes run in the route table at `server/index.ts:12579`. The
     comment of `server/routes/table.ts:1` says: "server/index.ts runs this
     right after the auth gate, so every handler here is already
     authenticated." Before the move, the same code ran inline at
     `server/index.ts:14447` of `741b0e8684`, also after that gate
     (`:12524` of `741b0e8684`). So the order of the checks did not change.
     Before each route, the request goes through `resolveRequestAuth`
     (`server/index.ts:12522`), the visibility check (404) and
     `botAccess.accessRefusal` (403) (`:12562`). This answers a part of
     the item "Whether an outer gate checks the caller" of section 9.
     What `botAccess.accessRefusal` refuses for these paths was not read.

2. **Lines of `server/index.ts` that moved.** The older sections cite
   these lines at older commits. Use these lines at `551b3a887f`:

   | What | Older cite | At `551b3a887f` |
   |---|---|---|
   | The soul and history routes | `:14448-14564` at `26a102f16`, `:14551-14667` at `83d18e3af` | `server/routes/bot-soul-history.ts` (item 1) |
   | The wiring of those routes | none | `:12371-12378` |
   | The flush and the five recent rows of the overview | `:2960` at `83d18e3af` | `:2959-2960` |
   | `appliesDirectly` | `:3037-3039`, `:3039` | `:3036-3038` |
   | `/setup` only with the agents tools (`expandSetupTurnText`) | `:7697`, `:7713` | `:7694` |
   | `takeSetupRequest` | `:7580` | `:7559` |
   | `folderToFollow` for a direct turn | `:7698` | `:7679` |
   | `checkSoulDrift` | `:7745` and `:9960` | `:7742` and `:9958` |
   | The cap of 8 open proposal cards, with 429 | `:10987-10995`, `:11009-11026` | `:10977-10994` (the test `>= 8` at `:10991`) |
   | The flush before a backup | `:11872` | `:11870` |
   | `POST /api/internal/profile-requests` | `:13185`, `:13213-13242` | `:13237` |
   | `ownSkillWriteApplies` | `:13383` | `:13435` (at `3597bf62b6` the call is `skillImportApplies` at `:13391`; see "Changes up to `3597bf62b6`", item 2) |
   | `GET /api/bot-defaults` | `:14422-14425`, `:14528` | `:14402-14406` |
   | The flush at shutdown | `:15114`, `:15216` | `:14878` |
   | `seedFromPairing` | `:813` at `741b0e8684` | `:812` |
   | `browserMatesOf` (`setHeldSecretMates`) | `:2739` at `741b0e8684` | `:2738` |
   | The comment "An explicit place that cannot be attached fails the turn" | `:8009` at `741b0e8684` | `:8008` |
   | The skip of "Works on" This computer on a direct turn | `:8013-8016` at `741b0e8684` | `:8012-8015` |
   | The same skip on a room turn | `:9831` at `741b0e8684` | `:9830` |

3. **Other cited lines that moved.**
   - `server/sessions.ts`: the label of a pairing code is `:588` (`:586`
     before), and the empty label of a script token is `:658` (`:655`
     before). `d4b921748a` added a `fixedTerm` field above them (a session
     that ends after a few minutes and never renews,
     `server/sessions.ts:93-94`, `:690-692`, `:781`). It does not change
     the name of a person who paired a device.
   - `server/host/setup-recovered.ts`: the check of item 4 of "Changes up
     to `26a102f16`" is now `:40-47` (`:34-44` before). The file has 52
     lines (50 before).
   - `server/app-settings/registry-config.ts`: the entry
     `bots.newBotTemplate` is now `:105-110` (`:97-102` at `741b0e8684`).
     `d7ece5d3b3` added the decider timeouts above it. The entry and its
     tier do not change.
   - `server/drivers/claude.ts`: `:714`, `:757`, `:800-806` and `:865` of
     item 8 of "Changes up to `26a102f16`" do not move. `3da8392808` and
     `bfefcb28e6` change other lines of the file.
   - `server/request-auth.ts`: `memberBotPatchViolation` stays at `:652`.
   - `server/system-prompt.ts`: `37e62952ef` changes only
     `computerPrompt` (`:188-191`). The cites `:100`, `:324` and
     `:338-340` do not move.

4. **A border change: the "needs setup" mark** (`8dfc8b0f8d`, #8847,
   "signed-out person turns stay waiting-on-you, not idle"). This is not a
   profile change. It changes the mark of item 4 of "Changes up to
   `26a102f16`".
   - A turn that succeeds now also clears a conversation that shows
     "waiting-on-you", not only one that shows "dead". It clears that mark
     only when this host made it (`server/host/setup-recovered.ts:41-43`).
   - The full change is in the research of the turn lifecycle and of
     recovery, which other worktrees own.

### Notes from other groups and worktrees

- Applied: the `ownSkillWriteApplies` call is at `server/index.ts:13435`,
  not `:13383` (batch 25, security worktree, reader skills-memory). Checked
  at `551b3a887f`. It is in the table of item 2, and items 6 and 9 of
  "Changes up to `26a102f16`" point here.
- Applied: the route move of `2501e7f04d` and its place after the auth
  gate (batch 25, store worktree, reader C-server). Checked at
  `551b3a887f` against `server/routes/table.ts:1` and
  `server/index.ts:12522-12579`. It is item 1.

Problems of `changelog.md` sections 5 to 7 in this range: none fixed or
added for the profile. The route move does not change behaviour, so no
turn, wait or state changes.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6` (batch 26). The
range has the releases v0.1.200 (`a475ee0999`, 2026-12-09) and v0.1.201
(`3597bf62b6`, 2026-12-10). It is backend only. Each line number in this
section is at `3597bf62b6`.

These profile files have no change: `server/bot-profile.ts`,
`shared/bot-profile.ts`, `server/profile-versions.ts`,
`server/profile-revision.ts`, `server/profile-requests.ts`,
`server/bot-folder.ts`, `server/setup-mode.ts`, `server/setup-request.ts`,
`server/bot-cwd.ts`, `server/new-bot-defaults.ts`,
`server/routes/bot-settings.ts`, `server/routes/bots-create.ts`,
`server/routes/bot-soul-history.ts`, `server/routes/table.ts`,
`server/host/setup-recovered.ts`, `server/app-settings/registry-config.ts`
and `server/presets.ts`. The command
`git log --oneline --no-merges 551b3a887f..3597bf62b6 -- <each path that
this file cites>` gives 13 commits. Two of them change what a profile
change does: `372ee8c9fb` and `abb4627265`. The other 11 change shared
files only (`server/store.ts`, `server/request-auth.ts`,
`server/sessions.ts`, `server/system-prompt.ts`,
`server/drivers/agents-catalog.ts`, `server/drivers/claude.ts`).

1. **The owner's paired phone may change more fields of a bot**
   (`372ee8c9fb`, #9126, "Let a phone paired to the owner's Mac set up AI
   and bot settings").
   - A request with the header `x-<product>-companion: 1` is a paired
     device (`server/routes/bot-patch.ts:131`). When the caller is the
     owner or an admin (`ownerOrAdmin`, `server/request-auth.ts:92-94`),
     the route now checks the body against
     `pairedDeviceBotPatchViolation` (`server/routes/bot-patch.ts:135-136`).
     Before, each paired device got the member list.
   - The new list is the client list plus `hidden`, `approvalMode`,
     `acknowledgeLocalAuto`, `fallback` and `mcpServers`
     (`server/request-auth.ts:681-683`; the client list is at `:659-662`).
     Its doc comment says: "Where it runs, its folder, tools and whom it
     answers to stay on the host." (`:678-680`).
   - A field outside the list gives 403 with the text
     `Set on the computer: a bot's "<field>".`
     (`server/routes/bot-patch.ts:138-140`). The tests refuse `computer`,
     `cwd`, `toolsOff`, `toolScope`, `reportsTo`, `chiefOfStaff` and
     `alwaysAllow` (`server/routes/bot-patch.test.ts:950-965`).
   - So the owner's phone can now raise the level of a bot to Full access
     (`server/routes/bot-patch.test.ts:930-931`). The comment of the route
     says: "Full access applies from any client that can reach this API"
     (`server/routes/bot-patch.ts:614`). A move to or from Custom still
     needs the desktop app (403, `:616-623`; test
     `server/routes/bot-patch.test.ts:947`). Auto on This computer still
     needs `acknowledgeLocalAuto` (400, `:652-656`), and the phone can
     send that flag (`server/routes/bot-patch.test.ts:944-945`).
   - A member session that comes through a companion still gets the member
     list (`server/routes/bot-patch.test.ts:967-973`).
   - `approvalMode` is not in the list of loosened fields
     (`server/routes/bot-patch.ts:712-741`), and the guard of that list
     reads only an originless loopback caller (`:742-750`). So a raise to
     Full access from the phone has no extra check and no log line.
     `fallback` (`:724-725`) and `mcpServers` (`:737-739`) are in the
     list, but the guard does not apply to a session.
   - The profile fields (name, title, description, voice, soul) are in
     neither list: the client list has only look and sidebar keys
     (`server/request-auth.ts:659-662`), and the phone list adds none
     (`:681-683`). Before the range, a paired device went through
     `memberBotPatchViolation` at "chat", which is the same client list
     (`server/request-auth.ts:652-653` at `551b3a887f`). So the phone
     still cannot change a profile field through this route. The profile
     has its own route, with no diff in the range
     (`server/routes/bot-settings.ts:108-130`).
   - A change of the level, the backup AIs or the MCP servers writes no
     history row: the row of the route holds only `profileSnapshot`
     (`server/routes/bot-patch.ts:872`), which has name, title,
     description, soul, `cwd`, notifications and spoken replies
     (`server/profile-revision.ts:5-17`).
2. **A skill imported from an MCP server always waits for the person**
   (`abb4627265`, #8422).
   - `skillImportApplies(level, imported, fromMcpServer)` gives `null`
     (wait for a card) when the skill comes from an MCP server, at every
     level, Full access too (`server/direct-apply.ts:30-34`). Otherwise
     it calls `ownSkillWriteApplies` (`:26-28`).
   - The file header now names two exceptions to "applies at once": the
     bot's own learned-skill writes in a Cloud turn that the owner did not
     drive, and "A skill imported from an MCP server always waits for the
     person (skillImportApplies)." (`server/direct-apply.ts:1-6`).
   - The skill route now calls `skillImportApplies`
     (`server/index.ts:13391`). The older cite `ownSkillWriteApplies` at
     `server/index.ts:13435` (section "Changes up to `551b3a887f`", item
     2) is that line. `33b48293fd` lets the same route take a `batch` of 2
     to 20 skills behind one card
     (`server/drivers/agents-catalog.ts:753`, `:758-763`).
   - `appliesNow` (`server/direct-apply.ts:19-22`) and `appliesDirectly`
     (`server/index.ts:3047-3049`) do not change. The profile still
     waits in a Cloud turn that the owner did not drive.
   - This is a border fact for [`skills.md`](skills.md). For the profile
     it means that `server/direct-apply.ts` now has three rules, not two
     (P409 of the plan).
3. **`propose_profile` and the prompt parts do not change.** The tool
   schema moved to `server/drivers/agents-catalog.ts:669-689` and its
   golden to `server/drivers/agents-catalog-goldens/full.tools-list.json:2360`.
   The Chief-only fields are at `:883`, and the role tools at `:948-955`.
   The call is still at `server/drivers/agents-call.ts:646-664`.
   `server/system-prompt.ts` adds one import (`:11`) and
   `appMentionPrompt` (`:282-296`, `d60a95ba58`). The soul block is at
   `:101`, and the task-rules part at `:355-357`.
4. **Lines that moved.** The older sections cite these lines at
   `551b3a887f`. Use these lines at `3597bf62b6`:

   | What | At `551b3a887f` | At `3597bf62b6` |
   |---|---|---|
   | The wiring of the soul and history routes | `server/index.ts:12371-12378` | `:12353-12360` |
   | `resolveRequestAuth` before the routes | `server/index.ts:12522` | `:12508` |
   | `botAccess.accessRefusal` | `server/index.ts:12562` | `:12548` |
   | "Route modules are tried here, behind the gate" | `server/index.ts:12576-12577` (the older cite `:12579` is the line after) | `:12563-12564` |
   | The flush and the five recent rows of the overview | `server/index.ts:2959-2960` | `:2970-2971` |
   | `appliesDirectly` | `server/index.ts:3036-3038` | `:3047-3049` |
   | `expandSetupTurnText` | `server/index.ts:7694` | `:7683` |
   | `takeSetupRequest` | `server/index.ts:7559` | `:7549` |
   | `folderToFollow` | `server/index.ts:7679` | `:7668` |
   | `checkSoulDrift` | `server/index.ts:7742`, `:9958` | `:7731`, `:9954` |
   | `proposalPersistence` (the cap of 8 cards) | `server/index.ts:10977-10994` | `:10973-10990` |
   | The flush before a backup | `server/index.ts:11870` | `:11850` |
   | `POST /api/internal/profile-requests` | `server/index.ts:13237` | `:13194` |
   | The skill write rule | `server/index.ts:13435` (`ownSkillWriteApplies`) | `:13391` (`skillImportApplies`, item 2) |
   | `GET /api/bot-defaults` | `server/index.ts:14402-14406` | `:14369-14373` |
   | The flush at shutdown | `server/index.ts:14878` | `:14851` |
   | `seedFromPairing` | `server/index.ts:812` | `:816` |
   | `setHeldSecretMates` | `server/index.ts:2738` | `:2746` |
   | "An explicit place that cannot be attached fails the turn" | `server/index.ts:8008` | `:7997` |
   | The skip of a sticky This computer, direct turn | `server/index.ts:8012-8015` | `:8001-8004` |
   | The same skip, room turn | `server/index.ts:9830` | `:9826` |
   | `patchBotProfile` in the PATCH route | `server/routes/bot-patch.ts:840` | `:841` |
   | `recordProfileChange` (actor `user`, via `api`) | `server/routes/bot-patch.ts:871` | `:872` |
   | The place checks of `93a473ee5d` | `server/routes/bot-patch.ts:655-669`, `:670-675` | `:656-670`, `:671-676` |
   | `memberBotPatchViolation` | `server/request-auth.ts:652` | `:716` |
   | `fixedTerm` of a session | `server/sessions.ts:93-94`, `:690-692`, `:781` | `:96-97`, `:742-744`, `:837` |
   | The pairing label, the empty label of a script token | `server/sessions.ts:588`, `:658` | `:637`, `:707` |
   | `computerPrompt` | `server/system-prompt.ts:188-191` | `:189-192` |
   | The soul block, the task-rules part | `server/system-prompt.ts:100`, `:338-340` | `:101`, `:355-357` |
   | `propose_profile` schema | `server/drivers/agents-catalog.ts:666-686` | `:669-689` |
   | `CHIEF_TARGET_FIELDS`, `ROLE_TOOLS` | `server/drivers/agents-catalog.ts:850`, `:915-922` | `:883`, `:948-955` |

   `server/drivers/claude.ts:714`, `:757`, `:800-806`, `:865`, `:970` do
   not move. `server/host/setup-recovered.ts:40-47` and
   `server/app-settings/registry-config.ts:105-110` have no diff.
5. **A border fact: a bot list that cannot be read** (`fc7eb31a5b`).
   The store now loads the bots through `rosterOrEmpty`
   (`server/store.ts:290-294`). An error gives an empty list and marks
   that nothing loaded, but a `RegistryLoadError` (a flipped SQLite
   folder) ends the start (`server/registry-stop.ts:60-70`). The research
   of the dialog has it.

### Notes from other groups and worktrees

- Applied: the skill route now calls `skillImportApplies` at
  `server/index.ts:13391` (batch 26, security worktree, `lead.md:71`).
  Checked at `3597bf62b6`. It is item 2.
- Applied: the owner's phone may set `approvalMode`
  (`server/request-auth.ts:678-687`) (batch 26, security worktree,
  `lead.md:69`; engines worktree, `lead.md:80`). Checked at `3597bf62b6`.
  It is item 1.

Problems of `changelog.md` sections 5 to 7 in this range: "The approval
model changed" gets one more change. The owner's phone can raise a bot to
Full access (item 1). A skill from an MCP server waits at Full access
(item 2), which is the opposite direction.

## 2. Files read completely

### 2.1 By group

Paths are in the reference project. "Ranges" lists partial reads of
callers.

**Documents** (7 files, 1,421 lines)

| File | Lines |
|---|---|
| `docs/superpowers/plans/2026-08-31-02-bot-profile.md` | 228 |
| `docs/superpowers/specs/2026-09-05-bot-folder-and-self-setup-design.md` | 121 |
| `docs/verification/bot-settings.md` | 223 |
| `docs/verification/bot-continuity.md` | 123 |
| `docs/verification/presets.md` | 177 |
| `docs/presets.md` | 104 |
| `DESIGN.md` | 445 |

Ranges: `server/drivers/agents-call.ts` 678-700, `server/agents-bridge-switch.ts`
110-118 and 225-240, `server/presets.ts` 145-200 and 255-270. Commits read
with `git show`: `c433a60ae`, `5d69ece95`, `50362a940`, `b09fcb083`,
`761102925`, `a9d725204`, `31218a77e`, `593fd1c5a`, `05948b876`,
`a3a9ed2e7`.

**The profile store** (11 files, 2,681 lines)

| File | Lines |
|---|---|
| `server/bot-profile.ts` | 149 (154 at `54a74441f`, the diff of the range) |
| `server/bot-profile.test.ts` | 200 |
| `shared/bot-profile.ts` | 23 |
| `server/profile-versions.ts` | 174 |
| `server/profile-versions.test.ts` | 191 |
| `server/profile-revision.ts` | 26 |
| `server/profile-learned.ts` | 170 |
| `server/routes/bot-settings.ts` | 254 |
| `server/routes/bot-patch.ts` | 798 (in four ranges) |
| `server/routes/bot-patch.test.ts` | 664 (in two ranges) |
| `server/create-bot-fields.ts` | 32 |

Ranges: `server/index.ts` 2930-2990, 11885-11915, 14550-14690,
15195-15235. `server/store.ts` 292-300, 1515-1540. `server/request-auth.ts`
560-625.

**Set-up and proposals** (17 files, 3,002 lines)

| File | Lines |
|---|---|
| `server/profile-requests.ts` | 535 |
| `server/profile-requests.test.ts` | 583 |
| `server/profile-requests-browser-profile.test.ts` | 193 |
| `server/profile-card-lifecycle.e2e.test.ts` | 94 |
| `shared/profile-request.ts` | 1 |
| `packages/phone-protocol/src/profile-request.ts` | 40 |
| `server/bot-folder.ts` | 87 |
| `server/bot-folder.test.ts` | 91 |
| `server/setup-mode.ts` | 109 |
| `server/setup-mode.test.ts` | 224 |
| `server/setup-request.ts` | 153 |
| `server/setup-request.test.ts` | 322 |
| `server/routes/setup-request.ts` | 72 |
| `server/routes/setup-request.test.ts` | 161 |
| `server/bot-setup.e2e.test.ts` | 47 |
| `server/bot-continuity.e2e.test.ts` | 98 |
| `src/components/SetupOffer.tsx` | 192 |

Ranges: `server/drivers/agents-catalog.ts` 112-120, 640-700, 810-830,
870-895. `server/drivers/agents-call.ts` 690-715. `server/index.ts`
2895-2930, 3037-3052, 7695-7770, 8155-8245, 9070-9110, 9980-10000,
11009-11030, 13205-13265, 14530-14680. `server/direct-apply.ts` 1-32
(complete). `server/bot-cwd.ts` 1-60.

**New bot, presets and Duplicate** (17 files, 2,812 lines)

| File | Lines |
|---|---|
| `server/new-bot-defaults.ts` | 156 |
| `server/new-bot-defaults.test.ts` | 96 |
| `server/new-bot-defaults.e2e.test.ts` | 88 |
| `shared/new-bot-defaults.ts` | 38 |
| `server/new-bot-sharing.ts` | 41 |
| `server/presets.ts` | 516 (in two ranges) |
| `server/presets.test.ts` | 334 |
| `server/presets.e2e.test.ts` | 155 |
| `server/routes/bot-presets.ts` | 21 |
| `server/routes/bot-presets.test.ts` | 74 |
| `server/routes/bots-create.ts` | 316 |
| `server/routes/bots-create.test.ts` | 127 |
| `src/components/NewBotDialog.tsx` | 397 |
| `src/components/NewBotDialog.test.ts` | 298 |
| `src/components/NewBotName.tsx` | 53 |
| `src/lib/bot-duplicate.ts` | 44 |
| `src/lib/bot-duplicate.test.ts` | 58 |

Ranges: `src/state/store.tsx` 1722-1732, 2490-2560.
`src/components/SidebarBotMenu.tsx` 280-295, 440-455. `server/config.ts`
696-720, 878-960. `server/store.ts` 1258-1324. `server/names.ts` 1-27
(complete). `shared/package-format.ts` 330-405.
`server/app-settings/registry-config.ts` 26-40, 80-110.

**The settings dialog** (25 files, 4,313 lines)

| File | Lines |
|---|---|
| `src/components/BotSettingsDialog.tsx` | 288 |
| `src/components/BotSettingsDialog.caption.test.ts` | 47 |
| `src/components/BotSettingsDialog.escape.test.ts` | 73 |
| `src/components/BotSettingsDialog.library.test.ts` | 48 |
| `src/components/BotSettingsDialog.simple.test.ts` | 1,609 (in four ranges; 1,618 at `54a74441f`) |
| `src/components/bot-settings/sections.ts` | 77 |
| `src/components/bot-settings/sections.test.ts` | 51 |
| `src/components/bot-settings/BotEditorContext.tsx` | 11 |
| `src/components/bot-settings/useBotSettingsDerived.ts` | 113 |
| `src/components/bot-settings/useBotSettingsDerived.test.ts` | 52 |
| `src/components/bot-settings/IdentitySection.tsx` | 116 |
| `src/components/bot-settings/HistorySection.tsx` | 76 |
| `src/components/bot-settings/HistorySection.test.ts` | 103 |
| `src/components/bot-settings/OverviewSection.tsx` | 171 |
| `src/components/bot-settings/OverviewSection.test.ts` | 169 |
| `src/components/bot-settings/useBotOverview.tsx` | 179 |
| `src/components/bot-settings/useBotOverview.test.ts` | 88 |
| `src/components/bot-settings/PromptPreview.tsx` | 64 |
| `src/components/bot-settings/PromptPreview.test.ts` | 58 |
| `src/components/bot-settings/ProposalStatus.tsx` | 28 |
| `src/components/bot-settings/ProposalStatus.test.ts` | 197 |
| `src/components/bot-settings/ModelSection.tsx` | 166 |
| `src/components/bot-settings/ModelSection.test.ts` | 138 |
| `src/components/bot-settings/PermissionsSection.tsx` | 200 |
| `src/components/bot-settings/PermissionsSection.test.ts` | 191 |

Ranges: `src/state/store.tsx` 470-491, 1365-1395, 1526-1560, 2805-2880.
`src/state/bot-patch-queue.ts` 83-240, 315-340.

**The bot panel and `SOUL.md`** (15 files, 2,469 lines)

| File | Lines |
|---|---|
| `src/components/SoulField.tsx` | 124 (185 at `54a74441f`, read completely) |
| `src/components/bot-panel/SoulChanges.tsx` | 39 |
| `src/components/bot-panel/SoulChanges.dom.test.ts` | 66 |
| `src/components/bot-panel/SettingsPage.tsx` | 288 |
| `src/components/bot-panel/PanelShell.tsx` | 189 |
| `src/components/bot-panel/PanelShell.dom.test.ts` | 442 |
| `src/components/bot-panel/page-registry.ts` | 94 |
| `src/components/bot-panel/page-registry.test.ts` | 54 |
| `src/components/bot-panel/pages.tsx` | 474 (458 at `54a74441f`) |
| `src/components/bot-panel/DetailsTab.tsx` | 106 (95 at `54a74441f`) |
| `src/components/bot-panel/DetailsTab.test.ts` | 40 |
| `src/components/bot-panel/bot-actions.ts` | 102 |
| `server/bot-overview.ts` | 312 |
| `src/testing/bot-settings.tsx` | 89 |
| `scripts/verify-bot-settings.ts` | 50 |

Ranges: `src/lib/soul.ts` 1-14, `src/lib/memory.ts` 135-141,
`server/index.ts` 2925-2995, 14540-14680.

Total: 92 files, 16,698 lines (counted with `wc -l`), read completely. Nothing in `enterprise/`
was opened.

### 2.2 Checks of the main session

The main session read these lines again at `83d18e3af`. All agree with the
reports, except where the table says so.

| Claim | Lines | Result |
|---|---|---|
| The log is `history.ndjson`. Rows go through a queue for each bot, and `.catch(() => {})` drops write errors | `server/profile-versions.ts:28-31`, `:65-81` | agrees |
| `writeRows` skips the write when the bot folder is missing | `server/profile-versions.ts:66` | agrees |
| `readHistory` reads at most 8 MiB and 500 rows. Rollback asks for `Number.MAX_SAFE_INTEGER` rows | `server/profile-versions.ts:30`, `:142`, `server/index.ts:14650` | agrees |
| Rollback checks `expectedRevision`, then works only for a soul row with `canRestore` | `server/index.ts:14645-14656` | agrees |
| The revision hash has the seven fields and `lastProfileRequestId` | `server/profile-revision.ts:5-26` | agrees |
| A proposal applies at once at every level, except in a Cloud turn that the owner did not drive | `server/direct-apply.ts:17-20`, `server/index.ts:3037-3039` | agrees. One subagent read the UI marker text and said "needs a confirm card". The code says no |
| `validateBotCwd` accepts each existing absolute folder. `propose_profile` does not call `sharedProjectFolder` | `server/bot-cwd.ts:9-25`, `:38-54`, `server/profile-requests.ts:138-143`, `:498-502` | agrees |
| The preset store loads an empty state after a parse error, and the next save writes over the file | `server/presets.ts:151-168`, `:250-269` | agrees |
| `profile-learned.json` loads empty lists after a parse error | `server/profile-learned.ts:46-48`, `:88-90` | agrees |
| A PATCH with a soul saves the other fields first and the profile second | `server/routes/bot-patch.ts:747-753` | agrees |
| The soul prompt block still says "proposed changes apply only after the user confirms" | `server/bot-folder.ts:80` | agrees |
| The `SOUL.md` mirror at the start and at create is written with `durable: false` | `server/store.ts:328`, `:1318`, `server/bot-folder.ts:26-31` | agrees |
| The simple panel tests the driver name `antigravityAgent` | `src/components/bot-panel/SettingsPage.tsx:62-63` | agrees |
| `bots.newBotTemplate` is an app setting that a bot can write. All writable entries have tier `safe` | `server/app-settings/registry-config.ts:91-96`, `server/app-settings/registry.ts:48` | agrees |
| Duplicate is a POST, then a PATCH | `src/state/store.tsx:2497-2516`, `src/lib/bot-duplicate.ts:29-44` | agrees |
| Undo in the simple panel gets a new revision just before it posts | `src/components/bot-panel/SoulChanges.tsx:23-25` | agrees |
| The overview says "Profile proposal cards require your approval." when the level is not Full | `server/bot-overview.ts:266` | agrees. The text is wrong at this commit (section 8) |
| With `--setting-sources project`, the Claude CLI still reads `<launch folder>/.claude/settings*.json` | `server/agents-bridge-switch.ts:232-234` | agrees. This is a comment of the reference |
| The default approval level is Full | `packages/phone-protocol/src/approval-mode.ts:76` | agrees |
| 64 fixed random names | `server/names.ts:1-20` | agrees |

## 3. How it works

### 3.1 The profile fields and their checks

1. The limits are in `BOT_PROFILE_LIMITS` (`shared/bot-profile.ts:5-11`):
   name 100 characters, title 200, description 4,000, voice 200, soul
   24,000 UTF-8 bytes.
2. `fitsOnOneLine` refuses control characters, U+2028 and U+2029 in the name
   and the title (`shared/bot-profile.ts:13-23`). A name is quoted on one
   line in prompts, so a new line could add text to the prompt.
3. One parser, `parseBotProfilePatch`, has two modes
   (`server/bot-profile.ts:42-149`, `:44-154` at `54a74441f`):
   - Strict, for paired devices and for proposals: an unknown key gives
     "unsupported profile field: X" (`:115-123`, `:124-127` at
     `54a74441f`). Tests show that strict
     mode refuses `autoApprove`, `approvalMode`, `cwd`, `composio` and
     `chiefOfStaff` (`server/bot-profile.test.ts:6-23`).
   - Lenient, for the PATCH of the desktop: unknown keys are dropped.
   - `avatarUrl` of `""` or `null` clears the picture (`:145-147`,
     `:149-151` at `54a74441f`). (Changed in v0.1.190: a `null`
     `voicePlaybackRate` clears the playback speed in the same way, `:152`.)
4. The window sets only `maxLength`. The description shows a counter above
   3,000 characters (`src/components/bot-settings/IdentitySection.tsx:104-108`).
   An over-limit soul is not sent. It stays in the text box with a red ring
   and a byte counter (`src/lib/soul.ts:12-14`,
   `src/components/SoulField.tsx:44-48`, `:106`, `:118-119`; at
   `54a74441f` `:51-55`, `:78`, `:87-88`, with the `danger` token).

### 3.2 A person changes the profile

The desktop has two routes.

1. `PATCH /api/bots/:id/profile` is strict
   (`server/routes/bot-settings.ts:108-130`).
   - On a Cloud home, only the owner session or a person with "edit" access
     can change name, title, description, soul or notifications. Others get
     403 (`:116-122`).
   - It logs the change with actor `user` and via `api` (`:126`).
2. `PATCH /api/bots/:id` is lenient and also takes the runtime and access
   fields (`server/routes/bot-patch.ts:115-795`).
   - A paired device counts as "chat" access. A member goes through
     `memberBotPatchViolation`. "edit" adds connector, MCP and tool fields.
     "view" can send only `unread` (`:121-135`,
     `server/request-auth.ts:568-596`). (Changed at `3597bf62b6`: the
     paired phone of the owner or an admin gets its own, wider list. See
     "Changes up to `3597bf62b6`", item 1.)
   - The route finds changes that widen access ("loosening") at
     `:625-663`. Its comment says: "Known gap: outside the packaged
     desktop, loopback is the owner, so these loosenings are one curl from
     the bot they constrain." A loopback caller with no session can loosen
     only while each bot is idle (`:625-626`).
   - When the patch has a soul, the route saves the runtime fields first,
     then the profile fields: two saves (`:747-753`). A test shows that
     the first save stays when the second fails
     (`server/routes/bot-patch.test.ts:304-314`).
   - It logs each change as actor `user`, via `api`, whoever sent it
     (`:782-785`).
3. `store.patchBotProfile` merges the patch, sets `soulHash` and
   `soulDrift: false`, saves `bots.json`, then writes the `SOUL.md` mirror
   (`server/store.ts:1518-1535`). A failed mirror write gives only a
   warning in the log.
4. The window queues each edit. There is no Save button. Each field
   dispatches `updateBot` (`src/components/bot-settings/useBotSettingsDerived.ts:70`).
   - The store applies the edit at once in the window, then puts it in a
     queue for the bot (`src/state/store.tsx:1526-1555`, `:2809-2813`).
   - The queue merges edits and sends after a pause of 400 ms
     (`src/state/bot-patch-queue.ts:160`, `:213-236`).
   - On an error, it reads the server copy again before it rolls back
     (`:189-203`).
   - It sends what is left on `pagehide` and `beforeunload`, with
     `keepalive` for less than 60,000 bytes (`:316`, `:321-335`).
   - Name, title and description send a patch on each key press
     (`IdentitySection.tsx:66`, `:76`, `:100`).

### 3.3 The version log

1. `recordProfileChange(botId, actor, via, before, after)` compares the
   seven fields and makes one row for each changed field
   (`server/profile-versions.ts:84-101`).
2. A row has `id`, `at`, `actor`, `via`, `field`, `summary`, `before`,
   `after`, `canRestore` and `restoreUnavailableReason` (`:14-25`).
   - `actor` is `user`, `bot`, `file`, `import` or `system` (`:12`).
   - `via` is `ui`, `api`, `card:<id>`, `rollback`, `undo:<id>` or
     `library`.
3. A soul row keeps the full `before` and `after` text. Other fields are
   cut to one line of 200 characters (`:29`, `:40-49`).
4. The text goes through `redactSecrets` before the write (`:52`, `:69`).
   `canRestore` is true only for a soul row whose `before` text did not
   change in redaction (`:51-63`). A test shows that an `sk-ant-…` key does
   not reach the disk (`server/profile-versions.test.ts:97-114`).
5. The row goes to a promise queue for the bot (`:73-82`).
   - `writeRows` returns with no write when the bot folder is missing
     (`:66`).
   - `appendFile` writes with mode 0600 and no disk sync (`:70`).
   - `.catch(() => {})` drops each error (`:76-77`).
   - There is no debounce.
6. `flushProfileHistory` waits for the queue of one bot.
   `flushAllProfileHistory` waits for all queues (`:103-109`). The server
   calls them before the overview and history reads
   (`server/index.ts:2960`, `:14626`, `:14643`), before a backup
   (`:11903`) and at shutdown (`:15216`). (At `551b3a887f`:
   `server/index.ts:2959`, `server/routes/bot-soul-history.ts:102`,
   `:119`, `server/index.ts:11870` and `:14878`. See "Changes up to
   `551b3a887f`", items 1 and 2.)
7. `readHistory` reads only the last 8 MiB of the file, and at most 500 rows
   (`server/profile-versions.ts:118-160`). It skips a torn line, and gives a
   row with no id a stable id from its offset and text (`:150-153`).
8. Nothing trims the file. A search found no other code that writes or
   trims it.
9. `soulChanges` turns soul rows into diffs for the panel (`:163-174`).

### 3.4 Rollback (Undo of a soul change)

1. `GET /api/bots/:id/history` flushes the queue, then returns
   `{rows, revision}` (`server/index.ts:14622-14639`; at `551b3a887f`
   `server/routes/bot-soul-history.ts:98-115`, see "Changes up to
   `551b3a887f`", item 1).
   - `limit` is 1 to 500, default 100.
   - `view=changes` gives diffs.
   - A soul row has no `before` and `after` text unless `full=1`.
2. `POST /api/bots/:id/history/rollback {id, expectedRevision}`
   (`server/index.ts:14640-14667`; at `551b3a887f`
   `server/routes/bot-soul-history.ts:116-143`):
   1. It flushes the queue, then finds the bot. None: 404.
   2. A different revision: 409 "This bot's profile changed; reload history
      before undoing".
   3. It looks for the row in `readHistory(id, MAX_SAFE_INTEGER)`. That read
      gives at most 500 rows, so an older row is not found.
   4. No row, a row that is not a soul row, or no `before` text: 400
      "rollback is available for SOUL.md entries only".
   5. `canRestore` false: 400 with the reason.
   6. It parses the `before` text with the strict parser, sets the soul,
      and logs actor `user`, via `rollback`. The log keeps the newer text in
      its new row, so the rollback is not lost
      (`docs/verification/bot-settings.md:33-38`).
3. The advanced History section asks first: "Restore previous
   instructions?" (`src/components/bot-settings/useBotOverview.tsx:162-179`).
   It sends the revision of the history that it shows (`:156`). So a change
   after the person read the list gives 409.
4. The simple panel (`SoulChanges`) shows the last five soul changes. Its
   Undo has no confirm step. It flushes the edits, reads the history again
   to get the newest revision, and posts at once
   (`src/components/bot-panel/SoulChanges.tsx:9`, `:19-31`). So the
   revision check only finds a change made in that short time. An Undo of
   an older row removes all later changes of the soul. The log keeps them,
   so the person can get them back by hand.

### 3.5 `SOUL.md`: the mirror and drift

1. The canonical soul is `BotRecord.soul` in `bots.json`. The file
   `<data folder>/bots/<bot id>/SOUL.md` is a copy
   (`docs/superpowers/specs/2026-09-05-bot-folder-and-self-setup-design.md:21-23`,
   `server/bot-folder.ts:1-20`). The folder is outside the workspace that
   the bot can write to. So a bot that reads untrusted text cannot keep
   that text in its own instructions (`server/bot-folder.ts:1-2`).
2. `writeSoulMirror` makes the folder with mode 0700 and writes the file
   atomically with mode 0600 (`:28-31`). With `durable: false` it skips the
   disk sync. A power loss can then leave an empty file, which reads as
   drift (`:26-27`). The start and the create use `durable: false`
   (`server/store.ts:328`, `:1318`).
3. `readSoulDrift` reads at most 24,001 bytes (`server/bot-folder.ts:36-61`).
   - More than 24,000 bytes: it throws status 400, "SOUL.md exceeds 24000
     bytes; shorten it in your editor" (`:49-51`).
   - A missing file: it writes the mirror again, and returns no drift
     (`:54-57`).
   - Another read error: it throws. It does not write over the file.
   - The SHA-256 of the file is the same as `soulHash`: no drift. Else:
     drift, with the file text.
4. Each turn calls `checkSoulDrift` and updates `soulDrift` on the record
   (`server/index.ts:7760-7763`, `:9989-9992`; `:7742` and `:9958` at
   `551b3a887f`). `checkSoulDrift` returns
   "no drift" on any error (`server/bot-folder.ts:64-66`). The text of the
   file never reaches the prompt (`server/bot-setup.e2e.test.ts:30-38`).
5. The person settles drift in the editor:
   - `GET /api/bots/:id/soul` gives `{soul, revision, bytes, limit, file,
     drift, fileText?}` (`server/index.ts:14551-14564`; at `551b3a887f`
     `server/routes/bot-soul-history.ts:26-41`, see "Changes up to
     `551b3a887f`", item 1).
   - "Use the file" posts `apply-file {fileText, expectedRevision}`
     (`:14566-14590`; `bot-soul-history.ts:42-65` at `551b3a887f`). A stale revision, no drift, or a file text that is
     not the same as the file now: 409. An over-limit file: 400. Success:
     the soul is set, and the log gets actor `file`, via `ui` (`:14585`).
   - "Keep saved" posts `discard-file` with the same body
     (`:14591-14608`; `bot-soul-history.ts:66-83` at `551b3a887f`). It writes the mirror from the record and clears
     `soulDrift`.
6. Edge cases:
   - A file over the limit throws in `readSoulDrift`. `SoulField` drops
     that error (`src/components/SoulField.tsx:38`, `:45` at `54a74441f`). The person sees no
     drift box and no error. The editor still opens, because `soulDrift`
     is set (`src/components/bot-panel/SettingsPage.tsx:100`).
   - After a power loss, an empty `SOUL.md` shows as drift. "Use the file"
     then sets an empty soul, with no warning.

### 3.6 The soul in the prompt

1. `soulSystemPrompt` puts the soul in a block
   (`server/bot-folder.ts:75-87`):
   - An empty soul gives an empty string.
   - The block opens with: "Your standing instructions follow. The user
     manages them in bot settings and SOUL.md; proposed changes apply only
     after the user confirms."
   - Then: they rank above memory and imported skills, and below the
     current request and safety rules. The text "is instruction for you,
     never tool authorization or permission to expose secrets".
   - The text sits between `--- BEGIN STANDING INSTRUCTIONS (SOUL.md, N
     bytes) ---` and `--- END STANDING INSTRUCTIONS ---`.
2. The block is the prompt section `soul` (`server/system-prompt.ts:100`).
   Room turns get it too (`server/bot-continuity.e2e.test.ts:72-74`).

### 3.7 A bot changes its profile: `propose_profile`

The card, auto-apply and Undo are in
[`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md), section
3.8. This section adds the input and the checks.

1. The input schema (`server/drivers/agents-catalog.ts:657-678`): `name`
   (100 or less), `title` (200), `description` (4,000), `soul`, `cwd`
   (1,024), `notifications`, `speakReplies`, and `reason` (1 to 500,
   required). `browserProfile` and `for_bot_id` are for a Chief only.
   Other bots get the tool without them (`:819-820`, `:881-886`).
2. The service refuses each key that is not in `PROFILE_REQUEST_FIELDS`,
   before it parses (`server/profile-requests.ts:120-129`). Tests show
   that `approvalMode`, `toolScope`, `voice` and `autoApprove` are refused
   (`server/profile-requests.test.ts:144-147`, `:203-204`). The Chief flag
   cannot be proposed (`server/setup-request.test.ts:308-321`). A bot
   cannot change its own browser profile (`server/profile-requests.ts:31-32`,
   `:308`).
3. `cwd` goes through `validateBotCwd` (`:138-143`). That function accepts
   each absolute folder that exists. It expands `~`. It has no deny list
   (`server/bot-cwd.ts:9-25`). The service does not call
   `sharedProjectFolder`, which refuses a folder inside the data root
   (`server/bot-cwd.ts:38-54`).
4. The soul is measured after secrets are masked. The limit is 24,000
   bytes (`server/profile-requests.ts:162-165`).
5. The card text for a `cwd` change says: "<name>'s tools will read and
   write files in that folder." (`:217`).
6. `appliesDirectly` gives "full-access" or "level" for each local turn
   (`server/index.ts:3037-3039`, `:3036-3038` at `551b3a887f`;
   `server/direct-apply.ts:17-20`). So the
   change applies at once at Ask too. A test shows a `cwd` change that
   applies at Ask, with Undo only (`server/profile-requests.test.ts:527-541`).
   The card waits for a person only in a Cloud turn that a guest or a
   webhook started.
7. The profile and the receipt `lastProfileRequestId` go to the store in one
   write. So a crash between them does not apply the change two times
   (`server/profile-requests.ts:461-468`, test `:355-369`).
8. `recordAutoApplied` drops its own error. A card can then have no Undo
   (`:371-385`).
9. A cap of 8 open cards for each conversation applies only to the path of
   the owner card, with 429 (`server/index.ts:11009-11026`; `:10977-10994`
   at `551b3a887f`).

### 3.8 `/setup`: set-up by conversation

1. `/setup [words]` must be the first word, in any case
   (`server/setup-mode.ts:3-9`). The server changes the text of that turn
   to "Set yourself up for this job: <words>", or to "Set yourself up. Ask
   me what you need to know, then propose your configuration." (`:11-17`).
   This happens only when the agents tools are mounted
   (`server/index.ts:7713`).
2. Set-up starts only on `/setup` (`server/setup-mode.ts:19-21`). An empty
   profile started it before commit `50362a940`
   (`docs/verification/bot-continuity.md:13-16`).
3. The prompt block for that turn (`server/setup-mode.ts:84-109`) tells
   the bot to:
   1. ask at most four questions: the job, when it runs, which apps or
      accounts, and which folder.
   2. say its plan in plain words before any tool call.
   3. send one message, then make the tool calls.
   4. continue when a change applied, and end the turn when a change waits.
   5. use `propose_profile` for identity, rules and folder, `trigger` for a
      schedule or a webhook, and `request_credential` for a missing token.
   The block also says "changes to your own profile and routines apply
   immediately, and the person sees each with an Undo" (`:88`). For a
   Chief, one clause keeps it the Chief. The block applies to that turn
   only (`server/bot-continuity.e2e.test.ts:54-56`).
4. The setup card shows under the greeting of a blank bot
   (`src/components/SetupOffer.tsx`):
   - five answers and "Something else", with keys A to H, a close button
     and a waiting chip.
   - only when the model has the capability `agentsMcp` (`:58-59`).
5. `POST` and `DELETE /api/bots/:id/setup-request`
   (`server/routes/setup-request.ts:25-70`):
   - A pick has 1 to 500 characters. A second pick while one sends is
     blocked.
   - "Something else" adds a line from the bot and marks the conversation.
     The mark stays after a restart (`server/setup-request.ts:50-66`, test
     `:98-106`).
   - `takeSetupRequest` marks the next line of the person and runs it as
     `/setup <words>` (`server/setup-request.ts:113-139`,
     `server/index.ts:7580`).
   - In a shared place, only the person who pressed can use or close it.
     An owner or an admin can also close it.
6. The settings Overview has "Set up with the bot". It shows only when the
   engine has `agentsMcp` and the bot is not busy. It closes the panel and
   sends `/setup` to the main thread
   (`src/components/BotSettingsDialog.tsx:117-120`).

### 3.9 New bot and its defaults

1. A new bot has no fixed defaults in code. The person saves a template in
   `config.json` under `newBotDefaults` (`server/config.ts:296`). Its shape
   is `{profile, memory, skills, routines}` (`shared/new-bot-defaults.ts:33-38`).
2. The limits of the template (`server/new-bot-defaults.ts:105-113`):
   - memory: `MEMORY.md` or `memory/<name>.md`, 256 KiB each, 100 files.
   - skills: 100. Routines: 100. The whole template: 900 KB.
   - name: 100 characters, one line. Department: 60 characters.
   - The profile is `.strict()`, so consent and grant fields are refused
     (`:31-58`, test `:19-21`).
   - A read removes the old fields `peers` and `approvePeerComms` (`:22-29`).
3. The profile of the template can hold access settings: `approvalMode` up
   to Full, `alwaysAllow`, `mcpServers`, `composio` and `toolScope`
   (`:39-52`).
4. A save replaces the whole template (`server/config.ts:923-924`). It also
   sets or deletes `defaultModelSelection` (`:925-929`).
5. A bot can replace the template with the app setting
   `bots.newBotTemplate` (`server/app-settings/registry-config.ts:91-96`).
   All writable entries have tier `safe` (`server/app-settings/registry.ts:48`),
   so the change applies at once with Undo. The design spec lists the
   entry as "confirm"
   (`docs/superpowers/specs/2026-11-12-app-settings-tool-design.md:209`).
6. `resolveBotCreationDefaults` merges, in this order: the template, then
   `body.settings`, then the name, title, description, model and
   department of the body (`server/new-bot-defaults.ts:140-156`).
   `useDefaults: false` skips the template (`:144`). A blank name is
   removed, so the server picks a random name (`:154`).
7. `POST /api/bots` (`server/routes/bots-create.ts:111-313`):
   1. Refusals: Custom approval: 403 (`:156-158`). Full on a hosted
      workspace: 403 (`:159`). Auto on this computer needs
      `acknowledgeLocalAuto` (`:160-162`).
   2. A withdrawn organization preset: 404 "That preset is no longer
      available…" (`:148-153`).
   3. The bot limit is checked after all waits: 409 (`:223-225`).
   4. `store.createBot` makes the record: empty title, description and
      soul, and notifications on (`server/store.ts:1282-1286`). The colour is a
      starter colour that no other bot has (`server/routes/bots-create.ts:232`).
      The template merges in before the one save (`server/store.ts:1312-1317`).
   5. On the desktop, a bot with no computer gets "local" (this computer),
      except at approval Auto (`server/routes/bots-create.ts:40-42`, `:244`).
   6. Memory, preset and skills are written after the record. Routines are
      made switched off, then switched on (`:252-303`).
   7. If a step throws, the route removes the routines and deletes the bot
      (`:285-289`).
8. The default approval level is Full
   (`packages/phone-protocol/src/approval-mode.ts:76`). Bots from a preset
   also start at Full (`docs/verification/presets.md:31-32`, commit
   `593fd1c5a`).
9. Random names: 64 fixed names, from "Scout" to "Turnip". The server picks
   a free name at random, with no regard to case. When all are used, it
   adds " 2", " 3" and on (`server/names.ts:1-20`). `GET /api/bot-defaults`
   gives `suggestedName` (`server/index.ts:14528`; `:14405` at
   `551b3a887f`).
10. Since commit `a9d725204`, the New bot button makes the bot at once,
    with no dialog. `NewBotDialog` is now the editor of "Defaults for new
    bots" (button "Save defaults"), and the review of a ready bot from the
    Templates gallery (button "Create bot")
    (`src/components/NewBotDialog.tsx:44-54`, `:164`, `:221`).

### 3.10 Presets

1. A preset comes from a file or from an organization (`server/presets.ts:40`).
   There are no built-in presets. The list starts empty
   (`server/presets.e2e.test.ts:33`). The "Built-in roles" of the dialog
   are the six ready bots: assistant, inbox, research, coder, community and
   ops (`src/components/NewBotDialog.tsx:283-351`,
   `src/lib/ready-bots.ts:381`).
2. A preset can set only: name, title, description, soul, look, playbooks,
   skills (30 or less) and seed notes (1 MB or less, "daily logs never
   travel"). It cannot set approval, computer, browser, MCP, apps or model
   (`shared/package-format.ts:390-405`, `server/presets.ts:1`).
3. The store is `<data folder>/org-library/presets.json`:
   `{version: 1, presets[], content{installId: {skills, playbooks}}}`, with
   200 rows or less (`server/presets.ts:32`, `:35`, `:67-73`). It is written
   atomically with mode 0600 (`:175`).
4. Each use parses each stored row again with the package parser. A changed
   row is dropped (`:95-127`, test `:175-182`).
5. Import:
   - The same file content is stored one time (`:177-180`, `:238-242`).
   - An organization install updates its rows and removes keys that are
     gone (`:206-236`).
   - `POST /api/teams/import` always stores the source "file", also with
     `trust: "org"` in the body (`server/presets.e2e.test.ts:45-53`).
6. A "withdrawn" or "removed" organization install is hidden (`:286-290`).
   A bot that has it keeps the skill, switched off
   (`server/presets.e2e.test.ts:146-151`).
7. Apply (`server/presets.ts:353-401`): the route records `installedPackage`
   and the playbooks, installs the skills (off for a file, on and stamped
   for an organization), and writes the notes. The steps are not in one
   transaction.
8. `GET /api/bot-presets` and `DELETE /api/bot-presets/:id` are for an
   admin. Delete of an organization preset: 409 "...managed in Admin."
   (`server/routes/bot-presets.ts:11-19`).
9. Commit `05948b876` removed preset sharing and the library export. The
   documents still describe `includeDefaultsPreset` and `kind: "library"`
   (`docs/presets.md:93-97`, `docs/verification/presets.md:19-26`). The
   server code has neither.

### 3.11 Duplicate a bot

1. The sidebar menu has Duplicate (`src/components/SidebarBotMenu.tsx:291`,
   `:450`). The window stops at the bot limit (`src/state/store.tsx:2497`).
2. Step 1: `POST /api/bots` with `restrictedCopyRequest`: visibility,
   `toolScope` and `helperModel: false`
   (`src/lib/bot-duplicate.ts:16-26`). So the copy is restricted from its
   first moment (`:1`). A team User sends `{}` (`:17`).
3. Step 2: `PATCH /api/bots/:id` with `duplicateBotProfile`
   (`src/lib/bot-duplicate.ts:29-44`): "<name> copy", title, description,
   soul, notifications, model, the avatar fields, and, except for a team
   User, the computer and VPS fields.
4. Not copied: approval level, `alwaysAllow`, apps, MCP servers, browser,
   `cwd`, department, colour, voice, the Chief flag, playbooks, skills,
   memory, routines and history.
5. The POST has no `useDefaults: false`. So the copy gets the approval,
   apps, memory, skills and routines of the New-bot template, not of its
   source. If the template says Custom, Duplicate fails with 403
   (`server/routes/bots-create.ts:156-158`).
6. The two requests have no rollback. If the PATCH fails, a bot with the
   template settings and no copied profile stays.
7. A Chief can copy a bot with `create_bot` and `copyFromBotId`. That copies
   only soul, role and model, from a bot that the Chief manages, else 404.
   The combined soul must fit in 24,000 bytes
   (`server/create-bot-fields.ts:16-32`).
8. The plan of 2026-08-31 wanted `POST /api/bots/:id/clone` on the server,
   and a clone that starts inert: skills off, routines paused, apps off
   (`docs/superpowers/plans/2026-08-31-02-bot-profile.md:185`). The
   reference did not build it.

### 3.12 The plan compared with what was built

| The plan of 2026-08-31 | Built at `83d18e3af` |
|---|---|
| One `BotProfileDocument` with identity, engine, execution, autonomy, budget, connectors, skills, playbooks, routines and memory sizes (plan `:69-80`) | No. The fields stay on the bot record. `server/profile-document.ts` does not exist |
| `applyProfile`: all or nothing, with a list of changed paths (`:103-115`) | No. Two PATCH routes, and the soul PATCH saves in two steps |
| The log: `profile-versions/<bot id>.ndjson`, mode 0600, redacted, not awaited (`:51`, `:129-145`) | Yes, in a different place: `bots/<bot id>/history.ndjson`, one row for each field of seven |
| Rollback of the whole profile to a time, with a new row (`:158-166`) | Only the soul, by row id, with the revision check |
| Export without memory, budget, grants, folder or engine (`:180-184`) | Part 44, not read here. No `/export` route on the bot |
| Clone that starts inert (`:185`) | Duplicate in the window, with the template settings |
| "Restore this version" with a confirm step, Export, Duplicate (`:199-203`) | Undo of a soul row. A confirm in Advanced mode only |

## 4. The data

| What | Where | Shape | Lines |
|---|---|---|---|
| Profile fields | `bots.json`, the bot record | `name`, `title`, `description`, `soul`, `soulHash`, `soulDrift`, `cwd`, `notifications`, `speakReplies`, `browserProfile`, `lastProfileRequestId`, avatar fields | `server/store.ts:1518-1535`, `server/profile-revision.ts:5-17` |
| Limits | code | name 100, title 200, description 4,000, voice 200 characters, soul 24,000 bytes | `shared/bot-profile.ts:5-11` |
| `SOUL.md` | `<data folder>/bots/<id>/SOUL.md`, folder 0700, file 0600 | the soul text | `server/bot-folder.ts:11-31` |
| Version log | `<data folder>/bots/<id>/history.ndjson`, 0600, append only | `{id, at, actor, via, field, summary, before?, after?, canRestore?, restoreUnavailableReason?}` | `server/profile-versions.ts:14-34` |
| Revision | computed | SHA-256 of the seven fields and `lastProfileRequestId` | `server/profile-revision.ts:19-26` |
| Proposal card | a chat message | `profileRequest {requestId, botId, threadId, targetBotId, targetName, createdAt, reason, changes, before, expectedRevision}` | [`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md) section 4.3 |
| New-bot template | `config.json`, `newBotDefaults` | `{profile, memory, skills, routines}`, 900 KB or less | `shared/new-bot-defaults.ts:33-38`, `server/new-bot-defaults.ts:105-113` |
| Presets | `<data folder>/org-library/presets.json`, 0600 | `{version: 1, presets[], content{}}`, 200 rows or less | `server/presets.ts:32-73` |
| "About me" facts | `<data folder>/profile-learned.json` | `{learned[], removed[], forgotten[]}` | [`memory.md`](memory.md), `server/profile-learned.ts:11-34` |
| Window settings | `localStorage` | `omb-advanced-mode`, `<app>.lastBotSection.v1` | `src/lib/interface-mode.ts:7`, `src/lib/last-bot-section.ts:3` |

Routes of this feature:

| Route | What | Lines |
|---|---|---|
| `PATCH /api/bots/:id/profile` | strict profile change | `server/routes/bot-settings.ts:108-130` |
| `PATCH /api/bots/:id` | lenient change of all fields | `server/routes/bot-patch.ts:115-795` |
| `GET /api/bots/:id/soul` | soul, revision, drift | `server/index.ts:14551-14564` (at `551b3a887f`: `server/routes/bot-soul-history.ts:26-41`) |
| `POST /api/bots/:id/soul/apply-file`, `/discard-file` | settle drift | `server/index.ts:14566-14608` (at `551b3a887f`: `bot-soul-history.ts:42-83`) |
| `GET /api/bots/:id/history` | the log | `server/index.ts:14622-14639` (at `551b3a887f`: `bot-soul-history.ts:98-115`) |
| `POST /api/bots/:id/history/rollback` | soul Undo | `server/index.ts:14640-14667` (at `551b3a887f`: `bot-soul-history.ts:116-143`) |
| `POST /api/internal/profile-requests` | `propose_profile` | `server/index.ts:13213-13242` (`:13237` at `551b3a887f`) |
| `POST`, `DELETE /api/bots/:id/setup-request` | the setup card | `server/routes/setup-request.ts:25-70` |
| `POST /api/bots` | new bot | `server/routes/bots-create.ts:111-313` |
| `GET /api/bot-defaults` | template and `suggestedName` | `server/index.ts:14528` (`:14402-14406` at `551b3a887f`) |
| `GET /api/bot-presets`, `DELETE /api/bot-presets/:id` | presets | `server/routes/bot-presets.ts:11-19` |
| `GET /api/bots/:id/overview`, `/system-prompt` | the Overview and the prompt preview | `src/components/bot-settings/useBotOverview.tsx:72-95` |

## 5. The UI

### 5.1 Two modes, one panel

- One `<aside role="dialog">` shows the settings of a bot. In Simple mode it
  shows `BotPanel`. In Advanced mode it shows the dialog with sections
  (`src/components/BotSettingsDialog.tsx:54-55`, `:174-190`).
- Simple mode is the default on a new install (commit `b9ab44b97`).
  `DESIGN.md` says: "Advanced adds; it doesn't rearrange" and "Switching
  modes never loses data" (`DESIGN.md:385`, `:394`).
- `DESIGN.md` also says (`DESIGN.md:54-68`):
  - Settings for one bot live in its bot panel.
  - No new settings, except under Settings → Features.
  - No new asks or confirm dialogs, and no default below Full: "a change
    that needs undoing gets Undo".
  - `/setup` in the chat instead of form fields.

### 5.2 The Advanced dialog

1. A header with the name, Share and a close button, a search box, then an
   accordion (`BotSettingsDialog.tsx:190-282`).
2. The sections, in order (`src/components/bot-settings/sections.ts:25-52`):
   Overview, Identity, Slack, Soul, Skills, Memory, Library, Routines,
   Access, Model, Permissions, Voice & alerts, Who can see it, History,
   Usage.
   - Slack shows only with a Slack management address.
   - "Who can see it" shows only to an owner or admin, not in the desktop
     shell, and not on a team (`BotSettingsDialog.tsx:60-62`).
3. Search matches the English label, the translated label, keywords and
   translated inner headings. For Access it also matches the names of
   connected apps (`sections.ts:61-67`). Empty results: "Looking through
   connected apps…", then "Nothing matches “q”" (`:75-77`).
4. One section is open at a time. A click on the open row closes it
   (`BotSettingsDialog.tsx:238`, `:249-253`). Only the open section is
   mounted, except Memory, which stays mounted and hidden so that its
   draft stays (`:271-278`). Typing in search closes the open section
   (`:211-214`).
5. Escape closes the panel. It does not close it when a nested dialog is
   open, when the key came from outside, or when an inner handler called
   `preventDefault`. In the search box, the first Escape clears the text
   (`:81-103`, `:215-220`).

### 5.3 The sections of this feature

- **Overview** (`OverviewSection.tsx:28-168`), from top to bottom:
  - "Loading…", or a banner when a reload failed and old data shows.
  - "Setup ideas" ("You can start chatting now."), with steps that open
    their section, and "Set up with the bot".
  - Who, with "Read all", which opens Soul.
  - Does, Can reach, Won't.
  - the prompt preview, closed at first.
  - Recent changes, with "View all", which opens History.
  - The data comes from `server/bot-overview.ts`, with no I/O. The "who"
    part has the first paragraph of the soul, cut at 240 characters
    (`:84-89`). The identity step is done only when the name is not "New
    bot", "Bot" or "Untitled" (`:289`). The text is English and fixed.
- **Identity:** name, title and description. In the New-bot editor it adds
  random-name buttons (`IdentitySection.tsx:50-57`).
- **Soul:** `SoulField`, with the byte counter and the drift box (amber,
  with the file text, "Use the file" and "Keep saved")
  (`src/components/SoulField.tsx:84-99`, `:116-131` at `54a74441f`). A long description can move into
  the soul with "Move instructions into SOUL.md"
  (`BotSettingsDialog.simple.test.ts:826-833`, `:809-816` at
  `54a74441f`). (Changed in v0.1.190: in Advanced mode the field also has
  "Open large", a large editor of the same text. See the section "Changes
  up to `54a74441f`", item 1.)
- **Prompt preview:** "Prompt preview · N bytes ≈ M tokens". Each part is a
  `<details>` with its label, its bytes, its full text and the note of the
  server (`PromptPreview.tsx:6-60`). The window does no redaction.
- **History:** rows from newest to oldest, as "when · actor via via ·
  summary" (`HistorySection.tsx:37-55`). "Undo this change" shows only on a
  soul row with `canRestore`. Else the row shows the reason, or "The exact
  previous instructions are unavailable…" (`:56-71`). Undo is off until the
  revision is known (`BotSettingsDialog.tsx:162`). An error shows "Couldn't
  undo that change." (`useBotOverview.tsx:137-153`).
- **Model:** the default model, "N threads use their own model" with
  "Switch them too", Reasoning, and "Keep prompt cache warm"
  (`ModelSection.tsx:15-61`). The backup models are a border feature.
- **Permissions:** the Chief switch, the approval level, "Apply Full access
  to all threads", "Manage command allowlist", and "Sending on your behalf"
  (`PermissionsSection.tsx:42-199`). Ask and Full apply to all threads.
  Auto on this computer shows a warning first.
- **Proposal markers** (`ProposalStatus.tsx:8-27`): "Chief-proposable:
  arrives as a card you confirm." and "Owner-only: never arrives as a
  proposal." They show only when another bot is the Chief of the
  department of this bot. The first text is wrong at this commit
  (section 8).

### 5.4 The simple bot panel

1. Three tabs: Details, Library and Computer (`page-registry.ts:4-11`). A
   gear opens the page "Bot settings" (`PanelShell.tsx:101-111`). There are
   nine simple pages. Each of the 15 sections maps to a tab or a page
   (`page-registry.ts:22`, `:74-90`).
2. Escape on a page goes back one page. On a tab it closes the panel
   (`PanelShell.tsx:80-93`).
3. The "Bot settings" page (`SettingsPage.tsx`):
   - Instructions: `SoulField` and `SoulChanges`, with "Done". Done sends
     the queue and does not wait for the result (`:109-145`, `:123`).
   - "Before {name} acts": Ask or Full. Another stored level shows as a
     disabled choice, "Change this in Advanced mode". A choice sends
     `{approvalMode, applyToAllThreads: true}` (`:65-75`).
   - The always-allowed list, with remove buttons only (`:172-186`).
   - Call mode, reply style, notifications, the Apps row, the job title
     (saved on blur or Enter), Slack, visibility, "More in Advanced mode",
     Bot API, Hide (`:190-284`).
4. The Details tab: model and Reasoning for this conversation. A Reasoning
   choice also becomes the default of the bot, for an owner or admin, when
   it does not need the level to go to Ask (`DetailsTab.tsx:56-65`).
   (Changed in v0.1.190: a Reasoning choice changes only the conversation,
   `DetailsTab.tsx:72-78` at `54a74441f`.)
5. The simple panel changed four times: four tabs (`0a46eb449`), two tabs
   (`61fd23221`), three tabs with a gear (`d8ad64820`), then memory, skills
   and folder moved to Details (`dd5496d61`).

### 5.5 The New-bot editor

`NewBotDialog` uses the same sections with `BotEditorContext {draft: true}`
(`BotEditorContext.tsx:5-9`): Identity, Soul, Skills, Memory, Routines,
Access, Model, Permissions and Voice & alerts. Model is hidden in Simple
mode (`NewBotDialog.tsx:36`, `:76`). The draft hides the proposal markers,
the thread lines, the backups, keep-warm, sending and the command
allowlist. "Starting role" offers "Custom settings", the preset groups
("From {org}", "Imported presets") and "Built-in roles"
(`NewBotDialog.tsx:283-351`). On a team Cloud, `NewBotName.tsx` asks for a
name first.

## 6. The tests

| Test | What it guarantees |
|---|---|
| `server/bot-profile.test.ts` | Strict mode refuses access fields. Limits and one-line names |
| `server/profile-versions.test.ts` | One row for each changed field. A key does not reach the disk (`:97-114`). A redacted soul row has `canRestore: false`. Legacy rows get a stable id |
| `server/routes/bot-patch.test.ts` | Who may change what. A soul PATCH saves in two steps, and the first stays when the second fails (`:304-314`) |
| `server/profile-requests.test.ts` | Refused keys (`:144-147`, `:203-204`). Masked secrets in the reason and the card (`:337-344`). One write for profile and receipt (`:355-369`). A `cwd` change applies at Ask with Undo (`:527-541`) |
| `server/profile-requests-browser-profile.test.ts` | Only a Chief changes a browser profile, and only of another bot |
| `server/profile-card-lifecycle.e2e.test.ts` | Auto-apply, Undo, `changed-since`, a superseded secret card |
| `server/bot-folder.test.ts` | Mirror modes, drift, the size refusal, a missing file written again |
| `server/bot-setup.e2e.test.ts` | Drift never reaches the prompt (`:30-38`) |
| `server/setup-mode.test.ts`, `server/bot-continuity.e2e.test.ts` | `/setup` parsing, the prompt block for one turn only, the soul in room turns |
| `server/setup-request.test.ts`, `server/routes/setup-request.test.ts` | The card picks, the mark after a restart, who may press, no Chief by proposal (`:308-321`) |
| `server/new-bot-defaults.test.ts`, `.e2e.test.ts` | The template limits, strict profile, removed old fields, Full for a new bot (`e2e :80-81`) |
| `server/routes/bots-create.test.ts` | One save with the template (`:114-126`), refusals |
| `server/presets.test.ts`, `.e2e.test.ts` | A changed row is dropped, withdrawn presets, no built-in presets, file source on import |
| `server/routes/bot-presets.test.ts` | Admin only. Delete of an organization preset gives 409 |
| `src/lib/bot-duplicate.test.ts` | Restrictions in the POST. What the PATCH copies. A team User sends no restrictions |
| `src/components/NewBotDialog.test.ts` | Save defaults, Create bot, starting roles |
| `HistorySection.test.ts` | Undo only on soul rows, the reason text, fails closed with no `canRestore` (`:85-90`) |
| `ProposalStatus.test.ts` | Where the markers show, and that a bot sees none for itself (`:117-120`) |
| `OverviewSection.test.ts`, `useBotOverview.test.ts`, `PromptPreview.test.ts` | Optional setup steps, translated old "section" words, reads after edits |
| `sections.test.ts` | Search by app name and by translated headings |
| `BotSettingsDialog.*.test.ts` | Escape (`escape.test.ts:60-72`), the header drag region, the Library section, the simple panel and its pages (1,609 lines) |
| `SoulChanges.dom.test.ts` | The labels of who changed the soul. Undo posts `{id, expectedRevision}` (`:47-66`) |
| `PanelShell.dom.test.ts`, `page-registry.test.ts`, `DetailsTab.test.ts` | Tabs, links, focus and Escape. Each section has a place |
| `src/testing/bot-settings.tsx`, `scripts/verify-bot-settings.ts` | A manual check page on a temporary server and data folder. It can delay reads and write an outside edit to `SOUL.md` |

No test checks:

- that a history row stays after a crash.
- that a rollback finds a row older than the last 500.
- that Undo in the simple panel keeps later changes.
- that `presets.json` or `profile-learned.json` stays after a parse error.

## 7. Ours compared

We have no profile, no soul and no history. `bot-desktop` has a settings
panel from step 1 (`crates/bot-desktop/ui/src/features/settings`) and a
bot list with mock bots. `bot-core` has only `lib.rs`. Under decision D10
the core runs in the desktop process, with no HTTP server. So each route
below becomes a Tauri command.

### 7.1 Where each part goes

| Part | Reference files | Our crate and module | Step |
|---|---|---|---|
| The profile fields, limits, one-line check | `shared/bot-profile.ts`, `server/bot-profile.ts` | `bot-protocol`, a new module `profile` (types and checks, no I/O) | new step |
| The bot record with the profile, and its save | `server/store.ts:1518-1535` | `bot-core`, the store of step 8 | 8, then the new step |
| The version log | `server/profile-versions.ts` | `bot-core`, a table in the SQLite store of step 8, written in the same transaction as the change | new step |
| Revision and rollback | `server/profile-revision.ts`, `server/index.ts:14622-14667` (at `551b3a887f`: `server/routes/bot-soul-history.ts:98-143`) | `bot-core`, `profile` module | new step |
| `SOUL.md` mirror and drift | `server/bot-folder.ts` | `bot-core`, with the atomic write of step 6 | new step |
| The soul in the prompt | `server/bot-folder.ts:75-87` | `bot-core`, where a turn's text is built | new step |
| `propose_profile` | `server/profile-requests.ts`, `agents-catalog.ts:657-678` | `bot-engine`, our MCP server of step 12, and the change module of P142 | after the new step |
| `/setup` | `server/setup-mode.ts`, `server/setup-request.ts` | `bot-core`, turn text | after 15 and 16 (it uses `trigger` and `request_credential`) |
| The New-bot template | `server/new-bot-defaults.ts`, `server/config.ts:923-929` | `bot-core`, the settings of step 6 | new step |
| Random names | `server/names.ts` | `bot-core` | new step |
| Duplicate | `src/lib/bot-duplicate.ts` | `bot-core`, one command | new step |
| Presets | `server/presets.ts` | `bot-core`, later, with part 44 | later |
| The settings dialog and sections | `BotSettingsDialog.tsx`, `bot-settings/*`, `bot-panel/*` | `crates/bot-desktop/ui/src/features/settings` (D13, D16) | new step |

### 7.2 Which step

The feature row is group "later". No step has it. I propose a new step after
step 16, "The bot profile". The main session gives it its number. The step has these pull-request groups:

1. The types and checks in `bot-protocol`.
2. The profile in the store, the log table, rollback and the revision.
3. `SOUL.md`, drift, and the soul block in the prompt.
4. The dialog sections Identity, Soul and History, the New-bot template,
   random names and Duplicate.

`propose_profile` and `/setup` come after it, because they need the MCP
server (step 12), triggers (step 15) and credentials (step 16). Presets
wait for import and export (part 44).

One other choice is to move groups 1 to 3 to just after step 8. A bot with
no standing instructions is less useful, and step 8 gives the store. The
author decides (T1).

### 7.3 Where the reference breaks our rules in `AGENTS.md`

- "Every state change in the runtime writes the row and its event in one
  transaction before anything acts on it." The reference saves the change,
  then puts the history row in a queue that drops errors
  (`server/index.ts:14661-14664`, at `551b3a887f`
  `server/routes/bot-soul-history.ts:137-139`;
  `server/profile-versions.ts:73-82`). A
  soul PATCH saves in two steps (`server/routes/bot-patch.ts:747-753`).
- "Engine behaviour is gated by capability flags on the driver, never by a
  driver's name." The panel tests `driverKind === "antigravityAgent"`
  (`src/components/bot-panel/SettingsPage.tsx:62-63`). At `26a102f16` the
  levels of each engine are also lists of driver names
  (`packages/phone-protocol/src/approval-mode.ts:24`, `:45`), and
  `shared/engine-images.ts:40` still tests the removed `<engine>`
  ACP driver. At `68e42e6e61` that driver is back (`9364a21d41`), and
  v0.1.196 had to edit both lists again.
- Model output becomes standing instructions. A bot can write its own soul
  with `propose_profile`, and a Chief can write the soul of a teammate with
  `for_bot_id`. The change applies at once, at every level, with only Undo
  as the guard (`server/drivers/agents-catalog.ts:819-820`,
  `server/direct-apply.ts:17-20`). Each later turn of that bot then reads
  the text as instructions. Our rule that delegated turn text comes from
  stored data does not cover this case.

## 8. Where we can be better

1. **The history row and the change in one transaction.** Write the profile
   change and its log rows in one SQLite transaction.
   - Why: the reference saves the change, then appends the row with no
     disk sync, and drops each error (`server/profile-versions.ts:70`,
     `:76-77`). A crash or a full disk loses the row and its Undo, and the
     change stays. Our `AGENTS.md` rule asks for one transaction.
2. **No `cwd` change by a bot without a person, or a deny list at least.**
   A bot's change of its own working folder waits for the person. Or the
   folder must be outside the data folder, the home folder itself, and the
   engine config folders.
   - Why: `validateBotCwd` accepts each existing folder
     (`server/bot-cwd.ts:9-25`), and the change applies at once at Ask
     (`server/profile-requests.test.ts:527-541`). The card itself says that
     the tools "will read and write files in that folder"
     (`server/profile-requests.ts:217`). An earlier commit, `b09fcb083`,
     kept a card for `cwd` because "a new folder widens what its tools read
     and write without asking". Commit `761102925` removed it. The guard
     that already exists, `sharedProjectFolder` (`server/bot-cwd.ts:38-54`),
     is not used here.
3. **One truth about confirmation.** Three texts still promise a confirm
   step that the code does not have:
   - the prompt block: "proposed changes apply only after the user
     confirms" (`server/bot-folder.ts:80`). The setup block says the
     opposite (`server/setup-mode.ts:88`).
   - the marker: "Chief-proposable: arrives as a card you confirm."
     (`src/components/bot-settings/ProposalStatus.tsx:8-27`).
   - the Overview: "Profile proposal cards require your approval." when
     the level is not Full (`server/bot-overview.ts:266`).
   - Why: the bot and the person get a false picture of the guard. We
     build these texts from the same function that decides, so they cannot
     go apart.
4. **A load that fails gives a typed error, not empty defaults.** The
   preset store and `profile-learned.json` load empty after a parse error,
   and the next save writes over the file (`server/presets.ts:166-168`,
   `:250-269`, and `server/profile-learned.ts:46-48`, `:88-90`).
   - Why: section 5 of `changelog.md`, "A file written over after a failed
     read". Our answer is in step 6: `save` takes a value that only a
     successful `load` makes (P22, P76).
5. **Undo keeps later changes, and both views ask first.** A rollback makes
   a new version from the old text, and it warns when later changes exist.
   The simple panel has the same confirm as the Advanced dialog.
   - Why: `SoulChanges` reads a new revision just before it posts, with no
     confirm (`src/components/bot-panel/SoulChanges.tsx:23-25`). So the
     revision check does not protect the person. Only the Advanced dialog
     sends the revision that the person saw (`useBotOverview.tsx:156`).
6. **Rollback finds each row that the list shows, and the log has a size
   rule.** Look up a row by id in an index, not in the last 500 rows.
   - Why: rollback calls `readHistory(id, MAX_SAFE_INTEGER)`, but the read
     stops at 500 rows and 8 MiB (`server/index.ts:14650`, at `551b3a887f`
     `server/routes/bot-soul-history.ts:126`,
     `server/profile-versions.ts:142`). Nothing trims the file. A SQLite
     table with an index fixes both.
7. **The New-bot template is not a safe setting for a bot.** A bot change
   to `bots.newBotTemplate` waits for the person, or it cannot raise the
   approval level or add grants.
   - Why: the template holds `approvalMode` up to Full, `alwaysAllow`, MCP
     servers and apps (`server/new-bot-defaults.ts:39-52`). A bot can
     replace it at once (`server/app-settings/registry-config.ts:91-96`,
     `registry.ts:48`). The design spec says "confirm"
     (`docs/superpowers/specs/2026-11-12-app-settings-tool-design.md:209`).
     Each later new bot, and each Duplicate, then gets the access that the
     bot chose.
8. **Duplicate is one command that copies the source, not the template.**
   - Why: the reference makes the copy with a POST and a PATCH, with no
     rollback (`src/state/store.tsx:2497-2516`). The copy takes approval,
     apps, skills and routines from the template, so it can have wider
     access than its source. The plan wanted a clone that starts inert
     (`docs/superpowers/plans/2026-08-31-02-bot-profile.md:185`). One
     command in `bot-core` with one transaction does both.
9. **Write the `SOUL.md` mirror with a disk sync, or do not show an empty
   file as drift.**
   - Why: `durable: false` at the start and at create can leave an empty
     file after a power loss (`server/bot-folder.ts:26-27`,
     `server/store.ts:328`, `:1318`). "Use the file" then empties the
     instructions with no warning.
10. **Show an over-limit `SOUL.md` as an error.**
    - Why: `readSoulDrift` throws, `SoulField` drops the error, and the
      person sees no drift box and no error
      (`server/bot-folder.ts:49-51`, `src/components/SoulField.tsx:38`,
      `:45` at `54a74441f`).
11. **Capability flags, not a driver name.** The panel tests
    `antigravityAgent` (`SettingsPage.tsx:62-63`). Our rule is a capability
    flag such as "the engine runs Auto as Ask".
12. **The log names the real actor.** The PATCH route logs `user` / `api`
    for each caller (`server/routes/bot-patch.ts:782-785`). A paired device,
    a member and the desktop are different actors. Our command knows the
    caller.
13. **Less code: one profile parser and one route.** The reference has a
    strict and a lenient parser, two PATCH routes, and a separate soul
    route set. We have one typed patch in `bot-protocol` with an enum of
    fields, and the compiler refuses an unknown field.
14. **(v0.1.195) The level in the profile says what the engine does.** A
    driver capability says if the engine asks a person, and which levels
    it has. The profile text of a level comes from that capability.
    - Why: on the SDK coding engine, Ask and Auto run with the reviewer of
      the SDK and no card (`server/drivers/grok-build/driver.ts:62-65`).
      The profile still shows Ask. The levels of each engine are lists of
      driver names (`packages/phone-protocol/src/approval-mode.ts:24`,
      `:45`). The range had to edit them when two engines went, and
      `shared/engine-images.ts:40` still tests a removed driver. At
      `68e42e6e61` that driver is back, and the lists changed again.
15. **(v0.1.195) A bot on a removed engine stays, and asks for an
    engine.** Follows the reference: the stored engine shows as
    unavailable, with a reason that names its replacement
    (`server/harness/registry.ts:139-143`, `:242-252`).
16. **(v0.1.195) "Switch them too" keeps the level of the bot.** Follows
    the reference (`packages/phone-protocol/src/approval-mode.ts:115-126`,
    `server/store.ts:2069`).
17. **(v0.1.195) The "needs setup" mark clears on the new default
    engine.** Follows the reference
    (`server/host/setup-recovered.ts:34-44`).

### The problems of `changelog.md` section 5 that the reference has here

| Problem | Here | Lines |
|---|---|---|
| A file written over after a failed read | Yes. `presets.json` and `profile-learned.json` load empty and are saved over. A partial template save replaces the whole template. `config.json` is safe: a save is refused when the file cannot be read | `server/presets.ts:166-168`, `server/profile-learned.ts:46-48`, `server/config.ts:884-885`, `:923-924` |
| A secret or an access right in the wrong place | Access: yes. A bot sets its own `cwd` at once. A bot changes the New-bot template at once. Duplicate takes the template access. The loopback gap of PATCH. Secrets: handled. History is redacted, a redacted soul cannot be restored, and presets carry no access | `server/bot-cwd.ts:9-25`, `registry-config.ts:91-96`, `bot-patch.ts:625-626`, `profile-versions.ts:51-70` |
| State lost at a restart or a crash | Yes. History rows in a queue with no disk sync. The two saves of a soul PATCH. The mirror with no disk sync. Edits wait 400 ms in the window | `profile-versions.ts:70-82`, `bot-patch.ts:747-753`, `bot-folder.ts:26-27`, `bot-patch-queue.ts:160` |
| A feature added, then removed or reversed | Yes. The plan's profile document, rollback of the whole profile, export and clone were not built. Automatic set-up became `/setup` only (`50362a940`). Proposal cards became apply-at-once with Undo (`b09fcb083`, `761102925`). The New bot popup went (`a9d725204`). Preset sharing went (`05948b876`). Simple became the only mode (`1de1164d5`), then Advanced came back (`6f83379a8`). The simple panel changed four times. Teams became departments (`1a0df0d9c`), and the field is still `section` | section 3.12, `src/lib/simple-only.ts:2` |
| The person's own engine config reaches the bots | Possible, through `cwd`. With `--setting-sources project`, the Claude CLI still reads `<launch folder>/.claude/settings*.json`. A bot can set its own `cwd` to the home folder, so the person's `~/.claude/settings.json` can become the project settings. The files of this feature read no person config themselves | `server/agents-bridge-switch.ts:232-234`, `server/bot-cwd.ts:14` |

The release v0.1.181 (2026-11-25) changes one border of this feature. The
commit `83d18e3af` already has that change (merge `3d2d2043d`, "Skills on
all of a person's bots in one step"). The release note says:
"Skills on all your bots … Bots made later get it too, each bot can switch
it off". A new bot now also gets the skills that are on all bots. The
release note does not name the profile, the soul or the history.

## 9. Not verified

- Whether the Claude driver uses the bot's `cwd` as the launch folder of
  the CLI in each mode. The comment of `agents-bridge-switch.ts:232-234`
  says the CLI reads that folder's settings, and `folderToFollow` moves a
  thread to the bot's folder (`server/index.ts:7698`). The full path of one
  turn was not traced.
- Whether the engine starts with an isolated home folder for each bot
  (`server/drivers/claude.ts:970` has an `isolated` flag), and what the
  CLI reads from the parent folders of `cwd`.
- What the data folder holds that a bot could read after it sets `cwd` to
  it (config, tokens).
- Whether `store.saveBots` writes `bots.json` atomically and with a disk
  sync. `store.ts` imports `writeFileAtomic` (`:4`). The registry internals
  were not read.
- Which secret patterns `server/redact.ts` covers.
- Whether the internal route checks that the per-turn token belongs to
  `fromBotId`.
- That no start sweep expires an open profile card. A search found none.
- Whether an outer gate checks the caller of the rollback and the soul
  routes, beyond loopback trust. (Partly answered at `551b3a887f`: the
  auth gate, the visibility check and `botAccess.accessRefusal` run
  before these routes, `server/index.ts:12522`, `:12562`. What
  `botAccess` refuses for these paths was not read. See "Changes up to
  `551b3a887f`", item 1.)
- Whether `loopbackMutationToken` is always set in the packaged desktop.
- What an absent `toolScope` means for a team User's Duplicate.
- Whether `store.deleteBot` removes the memory and skill files when a
  create fails (`server/routes/bots-create.ts:287`).
- Whether `docs/verification/bot-settings.md:143-149` (the creation dialog
  with a role choice) is still true after `a9d725204`.
- Why `server/index.test.ts:14228` expects 500 for a discard of an unseen
  edit.
- Export of one bot (`server/package-export.ts`): part 44, not read.
- The files `src/lib/bot-presets.ts`, `src/lib/bot-creation-draft.ts`,
  `src/lib/create-configured-bot.ts` and `src/lib/new-bot.ts` were not read.
- The organization side of presets is in `enterprise/` and was not read, by
  rule.
- The update to `54a74441f`: the commits from `83d18e3af` to `fa1a92378`.
  They belong to the catch-up batch.
- The update to `54a74441f`: whether the large soul editor hides a drift
  of `SOUL.md` in a running app. The code shows the drift box only above
  the small field (`src/components/SoulField.tsx:116-132`, `:140-149`).
- The update to `54a74441f`: whether the bot panel ever shows in Advanced
  mode. The panel passes `simple` to the soul field, and "Open large"
  shows only in Advanced mode (`SettingsPage.tsx:112-118`,
  `SoulField.tsx:109`).
- The update to `54a74441f`: whether `133797902` (the playback speed)
  changes other claims of this file. Only its diff of
  `server/bot-profile.ts` was read.
- The update to `54a74441f`: why `91a845e9d` made the catalog goldens
  without the text for the `"owner"` visibility of `publish_page`
  (`full.tools-list.json:719`, `:741-747`).
- The update to `26a102f16`: the commits from `54a74441f` to `eb9059671`.
  No update read them for this file.
- The update to `26a102f16`: the step from the thread `cwd` to `turn.cwd`
  in `server/index.ts` (near `:7682`). Section "Changes up to
  `26a102f16`", item 8, is read from the code and was not run. It answers
  most of the first item of this section, but not that step.
- The update to `26a102f16`: whether a New-bot template or a create
  request can name an engine instance of a removed driver. The create
  route checks the model only with `requireAvailableModel`
  (`server/routes/bots-create.ts:192-193`, `:220-225`).
- The update to `26a102f16`: the UI. These cited files changed in the
  range and were not read: `src/components/bot-settings/useBotOverview.tsx`
  (the source of P412), `src/state/store.tsx` (the source of P411),
  `src/components/BotSettingsDialog.tsx`, `src/components/SetupOffer.tsx`,
  `src/components/bot-panel/DetailsTab.tsx`, `src/components/NewBotName.tsx`,
  `src/lib/new-bot.ts`, `src/components/SidebarBotMenu.tsx`,
  `src/components/bot-settings/PermissionsSection.tsx` and
  `src/components/NewBotDialog.tsx`. The release note of v0.1.194 says
  that "New bot from a department asks for a name and who can use it". The
  backend part of that was not found in the create route.
- The update to `26a102f16`: the `publish_page` golden of the item above
  is now at `full.tools-list.json:739`, and its `"owner"` value at `:766`.
