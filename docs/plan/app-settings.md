# Plan: App settings

Updated on 2026-12-12 to commit `3597bf62b6` (the release v0.1.201): the section "Update to `3597bf62b6` (v0.1.200 and v0.1.201)" adds P1856 (an address field that receives a saved key is owner-only by its type), new facts for P290, P899, P1678 and P1560, and the moved lines.

Updated on 2026-12-08 to commit `551b3a887f` (upstream main, after the release v0.1.199): the section "Update to `551b3a887f` (v0.1.199 and after)" adds new facts for P901, P291, P1180, P1678 and P1086, with lines at `551b3a887f`. It adds no proposal.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198, for the notes of batches 20 to 22: the section "Batch 23: the notes up to `68e42e6e61` (v0.1.198)" adds new facts for P290, P901 and P1600, with lines at `68e42e6e61`. It adds no proposal.

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. The section "New proposals from the update to `2bd09a761d` (v0.1.197)" adds P1600, with lines at `2bd09a761d`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The section "New proposals from the update to `26a102f16` (v0.1.195)" adds P1559 and P1560, with lines at `26a102f16`.

The proposals from the research file
[`../research/features/app-settings.md`](../research/features/app-settings.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 6, 7, 8, 10 and 12, D8 and D10.
- **State:** all open.
- **The main finding:** a bot changes the settings of the application with
  one tool, `app_settings`. Each `set` of a safe setting applies at once
  with an applied card and Undo. The approval level is not read: the gate is
  the owner's own turn (`server/app-settings/host.ts:96-97`, `:143-149`).
  But a bot can change any bot, with approval mode to Full access, and send
  a saved key to an address that it gives
  (`server/app-settings/registry-bots.ts:12-17`,
  `server/app-settings/registry.ts:133-138`).

## Proposals

- **P289 (decision, adds to D8). A bot changes only its own bot settings,
  and never an approval level.** Approval mode and a change to another bot
  are owner-only.
  - **Problem in the reference:** In a turn that the owner started, a bot
    can set any bot, or all bots, to Full access with one call. So a bot
    that reads a poisoned page in that turn can raise its own level
    (`server/app-settings/registry-bots.ts:12-17`, `:88-100`, `:197-211`;
    `server/app-settings/host.test.ts:547-554`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.113, v0.1.141) and
    "The approval model changed" (v0.1.99, v0.1.115).
  - Why: better than the reference, where a bot changes any bot, or all
    bots, with approval mode to Full access. Its own spec names "raise its
    own permissions" as a threat. The turn record knows the caller (P194),
    so the check is one line.
  - Source: `server/app-settings/registry-bots.ts:12-17`, `:85-100`,
    `:196-212`; `server/app-settings/host.test.ts:479-487`;
    `docs/superpowers/specs/2026-11-12-app-settings-tool-design.md:33`.
- **P290 (decision). Some settings are owner-only.** Provider addresses,
  engines with `keyFrom`, ways in (Wi-Fi, the relay, Tailscale) and
  `computer.sharing`.
  - **Problem in the reference:** A bot can set a provider address, or add
    an engine at its own address with a saved key. Both apply at once, so a
    hijacked bot can send the requests and the key to an attacker
    (`server/app-settings/registry.ts:252-262`, `:295-297`, `:313-315`).
    At `238f2c67e` a bot cannot move a provider address while the key of
    that provider is saved, but it can set the address before the key is
    saved, and an engine with `keyFrom` still takes any address
    (`server/app-settings/registry.ts:247-261`, `:300-302`, `:318-320`;
    changed in v0.1.187, see P899). It
    can also turn on Wi-Fi, the relay, Tailscale and computer sharing
    (`server/app-settings/registry-window.ts:17-20`, `:58-62`;
    `server/app-settings/registry-config.ts:154-156`). The release problem:
    "A secret or an access right in the wrong place" (v0.1.77, v0.1.181).
  - Why: better than the reference. A bot can send the requests and their
    key to a new address, and open the computer to the network. The spec
    says a hijacked bot must not do either (spec `:33`).
  - Source: `server/app-settings/registry.ts:133-138`, `:252-262`,
    `:313-315`; `server/app-settings/registry-window.ts:11-14`;
    `server/app-settings/registry-config.ts:154-156`;
    `server/app-settings.e2e.test.ts:141-148`.
  - **Changed by v0.1.190:** the cites moved. At `54a74441f` they are
    `server/app-settings/registry.ts:252-266`, `:305-307`, `:323-325`,
    `server/app-settings/registry-window.ts:15-18`, `:56-61` and
    `server/app-settings/registry-config.ts:160-162`. A new safe entry,
    `desktops.browserIdleTimeout`, lets a bot keep each used browser open
    until the app quits (`registry-config.ts:146-151`). P1085 asks if that
    value is the person's.
- **P291 (decision, a note for steps 8 and 10). The Undo record is stored
  with its card in one transaction.** For a key or an address, store a
  reference, not the value.
  - **Problem in the reference:** The Undo record is only in memory. After a
    restart the card still shows Undo, and a tap gets "This change can't be
    undone here." (`server/app-settings/host.ts:88`, `:149`, `:266-267`,
    which are `:92`, `:154`, `:297-298` at `551b3a887f`;
    `src/components/ApprovalCard.tsx:164`). The release problem: "State lost
    at a restart or a crash" (v0.1.74, v0.1.165).
  - Why: better than the reference. It keeps the record in memory, so after
    a restart the card still shows Undo, and a tap gets "This change can't
    be undone here."
  - Source: `server/app-settings/host.ts:88`, `:148`, `:265-266` (`:92`,
    `:153`, `:297-298` at `551b3a887f`); spec
    `:116-118`; `src/components/ApprovalCard.tsx:164`.
- **P292 (plan, step 12, or a new step after it). Add `app_settings`.** It
  needs step 6 (settings), 7.6 (the key card), 8 (the store) and 10 (the
  card path). First: `find`, `get` and `set` of safe settings, with Undo.
  Then the key card. Window preferences later. Themes and `show_card` are
  not planned.
  - Why: a smaller tool first. The reference tool has 10 actions and 2,387
    characters in every profile. Its spec planned three actions.
  - Source: `server/drivers/agents-app-settings-tool.ts:14`;
    `server/app-settings/host.ts:234-256`.
- **P293 (decision). The tier is the whole policy.** Three tiers as a Rust
  enum that holds its data: `Safe { write, current }`,
  `Secret { credential }`, `OwnerOnly`. Writes only in the owner's own turn,
  from the turn record (P194). No approval card, with Undo.
  - Why: follows the reference for the tiers. The compiler refuses a secret
    entry with a value, or an owner-only entry with a write function.
  - Source: `packages/phone-protocol/src/app-settings.ts:1`, `:5`;
    `server/app-settings/registry.ts:47-68`;
    `server/app-settings/host.ts:96-97`, `:143-149`; spec `:5-12`, `:56`.
- **P294 (plan, a note to D10). One write path with a typed caller.** The
  caller is `Actor::Bot(id)`, not admin HTTP. The bot tool and the Tauri
  commands of step 7.6 call the same `bot-core` functions.
  - **Problem in the reference:** The tool calls the routes of the Settings
    window as an admin loopback client. The routes cannot tell a bot from
    the person, so no route can refuse a change because a bot asked for it
    (`server/app-settings/registry.ts:365-389`, `:374`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.113,
    v0.1.130).
  - Why: better than the reference, which calls its own routes as an admin
    loopback client, so the routes do not know that a bot is the caller.
    Less code (no HTTP server, D10).
  - Source: `server/app-settings/registry.ts:365-386`, `:374`.
- **P295 (plan, step 12). The write budget is in the turn record.** Every
  refusal gives back its write. The limit stays 10 for each turn.
  - **Problem in the reference:** A refused batch gives its write back, but
    a refused single write keeps it. So refusals can use up the limit of 10
    writes for each turn, although the spec says that a refusal does not
    spend (`server/app-settings/host.ts:19`, `:100-106`, `:124-126` compared
    with `:134-135`). The release problem: none; this is a judgment call.
  - Why: better than the reference. A refused batch gives the write back,
    a refused single write does not. The spec says a refusal does not spend.
  - Source: `server/app-settings/host.ts:19`, `:99-104`, `:124` compared
    with `:134`; spec `:129-130`.
- **P296 (plan, step 7, or a gap). The setter answers first.** A window
  preference change returns the result of the setter before the tool says
  "Changed".
  - **Problem in the reference:** The server stores the new value and the
    bot hears "Changed" before the window applies it. The window drops each
    error, so a refused change (for example, Tailscale not installed) still
    reads as done (`server/routes/app-settings.ts:43-48`;
    `src/lib/window-prefs.ts:100-104`;
    `docs/superpowers/specs/2026-11-12-app-settings-tool-design.md:250-253`).
    The release problem: none; this is a judgment call.
  - Why: better than the reference. It stores the value before the window
    applies it, and the window ignores errors (a gap the spec names).
  - Source: `server/routes/app-settings.ts:43-49`;
    `src/lib/window-prefs.ts:100-104`; spec `:250-252`.
- **P297 (plan, step 6). Redaction by type, not by field name.** One
  redaction function runs at each exit.
  - **Problem in the reference:** The read filter hides only fields whose
    name holds key, token, secret or password. So the custom endpoint
    address, which the write refuses as sensitive, shows on read, and a
    secret under another field name can show too
    (`server/app-settings/registry-config.ts:15-18`, `:54-57`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.101,
    v0.1.154).
  - Why: better than the reference. It removes fields that match
    `/key|token|secret|password/i`, so `decider.customBaseUrl` is refused on
    write as sensitive but shown on read.
  - Source: `server/app-settings/registry-config.ts:15-18`, `:54-57`.
- **P298 (plan). Add this feature to the problems table of `README.md`.**
  "A secret in the wrong place": P289, P290, P297. "The approval model
  changed": P289, P293. "State lost at a restart": P291. "The size of the
  tool list": P292, with P48 and P197. "A file written over after a failed
  read": a new example, the desktop preferences file and the provider patch
  that copies the whole section from memory over the file.
  - Why: the table of section 5 problems in the research file.
  - Source: `server/drivers/agents-tool-groups.ts:36`;
    `server/drivers/agents-catalog-goldens/full.tools-list.json:2479-2547`;
    `electron/desktop-prefs.mjs:92-98`;
    `server/app-settings/registry.ts:252`; `server/config.ts:892-902`.
- **P299 (plan, a test of step 12). Undo restores every field that the
  change touched.**
  - **Problem in the reference:** Archive of a Chief also ends its Chief of
    Staff role and clears its departments, but Undo restores only the
    archived flag. The bot comes back without its role
    (`server/app-settings/registry-bots.ts:245`, `:252-253`;
    `server/routes/bot-patch.ts:607`). The release problem: none; this is a
    judgment call.
  - Why: better than the reference. Archive clears Chief of Staff, and its
    Undo does not restore it.
  - Source: `server/app-settings/registry-bots.ts:252-253`.
- **P300 (plan). A row for this file in the open-proposals table of
  `README.md`.** Steps 6, 7, 8, 10 and 12, and D8 and D10.
  - Why: section 7 of the research file maps each part to these steps.
  - Source: the research file, section 7.

## Proposals of the update to v0.1.187

The update read the reference from `96ff84455` to `238f2c67e` (v0.1.187).
The main session gives the P-numbers.

- **P899 (decision, step 12, with P290). A provider address and a saved
  key.** The reference now refuses a new provider address from a bot while
  the key of that provider is saved. Choose how far we go.
  - **Problem in the reference:** the guard reads the key only at the
    time of the write. A bot can set a new Anthropic address while no key
    is saved. The key that the person then types into the secure card goes
    to that address, because the Anthropic key is sent with
    `ANTHROPIC_BASE_URL` set to the saved address
    (`server/anthropic-key-env.ts:5-7`). For xAI, Groq, Meta and the
    OpenAI-compatible provider this is not verified. An engine with
    `keyFrom` still sends a saved key to any address that the bot gives
    (`server/app-settings/registry.ts:250-253`, `:300-302`, `:318-320`).
    Read from the code and not tested: the Undo of a bot's clear writes the
    old address back through the same guard, so with a key saved the Undo
    is refused (`server/app-settings/host.ts:270`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.77, v0.1.181).
  - Why: the reference moved toward P290 in `2c0fccb6b`, but only part of
    the way. P290 closes all three paths.
  - Options:
    - a. Keep P290: a provider address and an engine with `keyFrom` are
      owner-only at all times.
    - b. Follow the new rule of the reference (owner-only once a key is
      saved), and also refuse a `keyFrom` engine.
    - c. Follow the reference as it is.
  - Source: `server/app-settings/registry.ts:247-261`;
    `server/app-settings/host.test.ts:519-545`; commit `2c0fccb6b`.
  - **Changed by v0.1.190:** only the lines moved. At `54a74441f` the guard
    is `server/app-settings/registry.ts:252-266` (the refusal at `:257`),
    the `keyFrom` paths are `:305-307` and `:323-325`, and the test is
    `server/app-settings/host.test.ts:548-574`.
- **P900 (plan, step 7 and step 12, only if the author rejects P513, which
  has one UI mode with no switch). A
  bot never switches the UI mode to reach a setting.** The bot sets a
  setting in either mode. The mode changes only when the person asks for
  Simple or Advanced mode by name. A window preference that the current
  mode does not draw is refused with a typed refusal, before the write
  budget.
  - Why: follows the reference (v0.1.186). Before, the place text told the
    bot to switch the mode, so one question could move a person from
    Simple mode to Advanced mode.
  - Source: `server/app-settings/places.ts:10`, `:17-18`;
    `server/app-settings/host.ts:94-95`;
    `server/app-settings/registry.ts:168`;
    `server/app-settings/registry-window.ts:12-14`, `:24-35`;
    `server/app-settings/host.test.ts:469-517`.
  - **Changed by v0.1.190:** the last sentence follows a rule that the
    reference removed. Simple mode no longer refuses the four layout
    preferences. It saves them, and the card says "(shows in Advanced
    mode)" (`server/app-settings/registry-window.ts:10-33`,
    `server/app-settings/host.test.ts:469-546`). The first part of P900
    (never switch the mode to reach a setting) stays. P1084 gives the
    options for the last sentence.
- **P901 (decision, step 12). A bot sets only values that Settings can
  show and change back.** The schema of each setting entry allows only the
  values that the Settings window has a control for.
  - **Problem in the reference:** the entry `ai.routing` accepts
    `"provider":"off"`, and Settings has no control for it. A bot that
    saved `"off"` kept the decide and extract models off. The Settings
    switch and a new key left `"off"` in place, until `24879c660` cleared
    it on a save that switches them on
    (`server/app-settings/registry-config.ts:56`;
    `server/decider/index.ts:163`). The release problem: none. This is a
    judgment call.
  - Why: the person can see and undo in Settings each value that a bot
    sets. The author can keep the reference.
  - Options:
    - a. The entry schemas allow only values with a Settings control (this
      proposal).
    - b. Follow the reference: allow the value, and clear it on a later
      save that switches the feature on.
  - Source: `server/app-settings/registry-config.ts:51-59`;
    `server/decider/index.ts:134-136`, `:163`;
    `server/routes/config.ts:208`; commit `24879c660`.
  - **Changed by v0.1.190:** the decider lines moved to
    `server/decider/index.ts:136-138` and `:165`. The proposal stays open,
    and the range adds three new cases:
    - `appearance.composerOrder` has no row in Settings on purpose. Only a
      bot can show it or set it back (`server/app-settings/registry.ts:173`,
      `DESIGN.md:64-67`). The place text names "Settings → Appearance →
      Chat" (`shared/settings-places.ts:102`). In Simple mode the row of
      `appearance.usageIndicator` is not there either
      (`src/components/settings/pages/AppPages.tsx:179`). So the reference
      now goes the other way on purpose. With option a, these two
      preferences need a row, or they are not bot settings.
    - `desktops.browserIdleTimeout` accepts 0 on every host
      (`server/app-settings/registry-config.ts:148`). On a Cloud home
      Settings has no Never (`src/components/BrowserSettingsRows.tsx:104`),
      and the server reads 0 as 3 minutes
      (`server/browser-lifecycle-cleanup.ts:386`). The card of the bot
      still says "Keep unused built-in browsers open"
      (`registry-config.ts:150`). Option a refuses that value on a Cloud
      home.
    - The schema of `ai.routing` accepts the new `jobs.turnEffort`, but the
      `allowed` text does not name it (`registry-config.ts:55-56`,
      `server/decider/config.ts:68`). P1086 is about that text.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The update read the reference from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01). The main session gives the P-numbers. The labels
P1084 to P1087 are temporary.

- **P1084 (decision, step 7 and step 12, replaces the last sentence of
  P900, only if the author rejects P513). A window preference that the
  current mode does not draw.** Choose what a bot's change of such a
  preference does.
  - **Problem in the reference:** the rule changed two times in two
    releases. v0.1.186 refused the four layout preferences in Simple mode,
    and v0.1.190 saves them again
    (`server/app-settings/registry-window.ts:10-33`). Now the person sees
    no change after the bot says "Done", and one write of the budget is
    spent. The layout appears later, when the person turns on Advanced
    mode. Only the card line says "(shows in Advanced mode)"
    (`registry-window.ts:12`, `server/app-settings/host.test.ts:523-537`).
    The release problem: "A feature added, then removed or reversed"
    (v0.1.186, v0.1.190).
  - What the reference does now: `appearance.showThreads` is saved with no
    added text, and Simple mode lists the threads under each bot row
    (`registry-window.ts:22-23`). In Simple mode the window reports that
    preference as the person's saved choice, so Undo puts Simple mode back
    as it was (`src/lib/window-prefs.ts:48`,
    `src/lib/thread-preferences.ts:27-35`). The other three are saved, and
    the card says where they show. Pinned pages get no added text while
    the window frame is on (`registry-window.ts:30-33`).
  - Options:
    - a. Refuse with a typed refusal, before the write budget (P900 as
      written, the reference of v0.1.186 to v0.1.189).
    - b. Follow the reference: save, and say on the card where it shows.
    - c. Save, say on the card where it shows, and give back the write of
      the budget.
  - Recommendation: b. It keeps "Simple mode stays Simple", and the card
    and Undo tell the person what changed. With P513 (one mode) the
    question does not exist.
  - Why: the reference reversed this rule in one release, so the author
    chooses it once for us.
  - Source: `server/app-settings/registry-window.ts:10-33`;
    `server/app-settings/host.test.ts:496-546`; commits `04eeb54b6`,
    `9ec9245ac`, `c7117aa78`.
- **P1085 (decision, step 12, with P290). A bot cannot choose "never close"
  for unused browsers.** A bot can set the idle time from 1 to 60
  minutes. The value 0 (never) is the person's, in Settings.
  - **Problem in the reference:** `desktops.browserIdleTimeout` is a safe
    entry, so a bot can set 0 with one call
    (`server/app-settings/registry-config.ts:146-151`). On a desktop, 0
    keeps each used bot browser open until the app quits. The Settings
    hint says it "keeps using this computer's memory"
    (`src/locales/en.json:11817`). The release problem: "Memory and the
    number of processes" (v0.1.190, where Never came).
  - Options:
    - a. 0 is refused for a bot with a typed refusal that names the place
      in Settings. 1 to 60 and null stay safe.
    - b. Follow the reference: 0 is safe, with Undo.
  - Why: better than the reference. A process that never stops is the
    person's choice, as the hint of the reference says. The author can keep
    the reference.
  - Source: `server/app-settings/registry-config.ts:146-151`;
    `server/browser-lifecycle-cleanup.ts:379-387`;
    `src/components/BrowserSettingsRows.tsx:104`;
    `server/app-settings/host.test.ts:728`.
- **P1086 (plan, step 12). The `allowed` text of a setting comes from its
  type.** The text that tells the bot the allowed values is made from the
  Rust type of the setting, and a test checks that each field is named.
  - **Problem in the reference:** the schema of `ai.routing` accepts the
    new `jobs.turnEffort`, but the `allowed` text names only `roomRouting`
    and `inboxTriage` (`server/app-settings/registry-config.ts:55-56`,
    `server/decider/config.ts:68`). The bot is told less than it may do,
    and the hand-written text falls behind each new field. The release
    problem: none. This is a judgment call.
  - Options:
    - a. Make the text from the type (a derive, or a function over the
      enum of fields).
    - b. Follow the reference: hand-written text.
  - Why: the text and the check cannot differ. The author can keep the
    reference.
  - Source: `server/app-settings/registry-config.ts:51-59`; commit
    `7344b99cd`.
- **P1087 (plan, step 7 and step 12, later with the window preferences of
  P292). Two window preferences: usage beside the model, and the order of
  the message box buttons.** Follows the reference.
  - What the reference does: `appearance.usageIndicator` is `"bars"` or
    `"ring"`. `appearance.composerOrder` is a list of `stop`, `context`,
    `mic`, `call` and `send`, each once. A list that names a button two
    times gets 400 (`packages/phone-protocol/src/app-settings.ts:50-51`,
    `server/app-settings/registry.ts:171-175`,
    `server/app-settings/host.test.ts:508-521`). Both have a place that
    Simple mode lists, so a bot sets them in either mode. Usage has a row
    in Advanced mode only (`src/components/settings/pages/AppPages.tsx:179`).
    The order has no row (`DESIGN.md:64-67`).
  - What we do: the same two values, as typed preferences of the window,
    when the window preferences come.
  - Why: follows the reference. P901 option a conflicts with the order,
    which has no row. If the author takes P901 option a, the order needs a
    row in Settings first.
  - Source: as above; commits `556b87855`, `7bb9e0552`.

## New facts from the update to `b73c43d5e` (v0.1.192)

The update read the reference from `54a74441f` to `b73c43d5e` (the tag
v0.1.192, 2026-12-02). Each line in this section is at `b73c43d5e`. This
update has no new proposal for this file.

- **P901 (a bot sets only values that Settings can show).** A fourth case:
  the new entry `bots.maxTurnToolCalls` has no row in Settings on purpose.
  Its help text says "It has no row in Settings; config.json holds it as
  maxTurnToolCalls." (`server/app-settings/registry-config.ts:114`). Only
  the owner's bot, the Undo of its card or a hand edit of `config.json`
  changes it (`server/app-settings/host.test.ts:999-1004`). With option a,
  this setting needs a row in Settings, or it is not a bot setting.
- **P290 (some settings are owner-only).** `bots.maxTurnToolCalls` and
  `bots.teammateSkills` refuse a turn that is not the owner's with 403
  (`server/app-settings/host.test.ts:1007-1015`). This is the gate of each
  entry, as before.
- **P1086 (the `allowed` text comes from the type).** The new entry builds
  its `allowed` text from the same constants as its schema, "10 to 1000,
  or null for the default (200)"
  (`server/app-settings/registry-config.ts:116`). For this entry the text
  and the check cannot differ. The hand-written text of `ai.routing` does
  not change (`:56-57`).
- **A `null` removes the key.** For `maxTurnToolCalls` and
  `teammateSkills`, a `null` deletes the key from `config.json` and from
  the running config (`server/config.ts:870`,
  `server/routes/config.ts:677-678`). The Undo of the first change saves
  `null`, so the file goes back to no value. Step 6 can do the same with
  `Option<T>`: `None` removes the field.
- **Lines that moved.** `server/app-settings/registry-config.ts` has one
  more line after `54a74441f:12` and 16 more after `:102`:
  - `:146-151` (`desktops.browserIdleTimeout`, P1085) is now `:163-168`.
  - `:160-162` is now `:177-179`.
  - `:148` and `:150` (P901, `desktops.browserIdleTimeout`) are now `:165`
    and `:167`.
  - `:51-59` and `:55-56` (P901, P1086, `ai.routing`) are now `:52-60`
    and `:56-57`.
  - `shared/settings-places.ts:102` (P901, the composer order) is now
    `:103`.
  - `server/app-settings/host.test.ts:523-537` does not move.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the section "Changes up to `eb9059671` (v0.1.193)".
This update adds no proposal and changes none. Each line number below is
at `eb9059671`.

**New facts for proposals that exist.**

- **P901.** The list of places gets the place `continue-after-limit`
  (`shared/settings-places.ts:56`, `advanced: true`). No entry of
  `server/app-settings/` changes its setting (`continueAfterLimit`,
  `server/config.ts:213`). This is the opposite case of P901: the place
  names a row of Settings, but a bot cannot set it. The UI row was not
  read. A test that each place with a setting has an entry, or a note
  that says why not, keeps the two lists in step.
  The place `updates` gets four more words (`:92`).

**Lines that moved.**

- `shared/settings-places.ts:102` (at `54a74441f`, P901) was `:103` at
  `b73c43d5e`. It is `:104` now.
- `server/routes/config.ts:208` (at `238f2c67e`) is `:233`.
- `server/routes/config.ts:677-678` (at `b73c43d5e`) is `:692-693`.

## New proposals from the update to `26a102f16` (v0.1.195)

The facts are in the research file, section "Changes up to `26a102f16`
(v0.1.195)". Each line number here is at `26a102f16`.

- **P1559 (decision, step 12, with P290, only if we add privacy switches,
  P1557 of `environments-and-flags.md`). A bot can move each privacy switch
  only to the private side.**
  - The reference lets a bot turn off "Share usage data and fetch website
    icons", and refuses to turn it on with `personOnly`
    (`server/app-settings/registry-window.ts:46-49`). We follow that.
  - **Problem in the reference:** it has no entry for Off the grid or the
    daily check-in (no `privacy` in `server/app-settings/` at the tag). A
    person who tells a bot "stop sending anything" gets usage data off,
    but the daily check-in still goes. Judgment call: no release names
    this. It came in v0.1.195.
  - Proposal: one entry for each privacy switch. A bot may turn on Off the
    grid and turn off the check-in. The reverse is owner-only, with the
    `personOnly` text. The tier of P293 holds the rule.
- **P1560 (decision, step 12 and the skills step). A change from a turn that
  the owner did not drive waits for the owner, a bot's own skill
  included.**
  - **Problem in the reference:** since `c9de4d9379` (v0.1.194), a bot's
    own learned skill write applies at once even in a Cloud home turn that
    its owner did not drive, such as a guest's turn or a turn that a
    webhook started (`server/direct-apply.ts:23-27`,
    `server/index.ts:13383`). Every other change from such a turn waits
    for the owner (`server/direct-apply.ts:1-6`). The skill then reaches
    the owner's later turns. So text from a guest or a webhook can become
    standing instructions for the owner's bot. The release problem: "A
    secret or an access right in the wrong place" (for example "Web pages
    no longer get owner access", v0.1.113).
  - Options:
    - a. Follow the reference: an own learned skill write applies in every
      turn, with an Undo note.
    - b. A turn that the owner did not drive stages the skill write. The
      owner applies it from a card, as for the other changes of that turn.
  - Recommended: b. The Undo note of a cannot stop text that the owner
    never sees from reaching the next turn.

### New facts at `26a102f16` for proposals that exist

- **P290** (some settings are owner-only): the secure card has a new key,
  `minimaxApiKey` (`server/app-settings/registry.ts:125`).
- **P901** (a bot sets only values that Settings can show): the new places
  `page:privacy`, `analytics`, `off-the-grid`, `daily-checkin`, `videos`,
  `office-network` and `mausbot-mcp` (`shared/settings-places.ts:37-108`).
  Only `analytics` has an entry.

## New proposals from the update to `2bd09a761d` (v0.1.197)

From the section "Changes up to `2bd09a761d` (v0.1.197)" of the research
file. Each line of the reference here is at `2bd09a761d` (the tag
v0.1.197). The agent numbered the proposals of this update P1587 to P1600.
The main session gives the P-numbers.

- **P1600. A switch that only the desktop reads is a setting of the
  desktop, not of the server.**
  - Kind: better than the reference. A judgment call: no release problem
    of section 5 fits, so the author can keep the reference.
  - **Problem in the reference:** the flag `features.allPlaces` is in the
    `config.json` of the server and in `GET /api/config`
    (`server/config.ts:214`, `server/index.ts:11586`), but no server code
    reads it. The desktop asks each own server for its bots one time a
    minute while the flag is on (`electron/own-places.mjs:26-27`,
    `:160-168`). A person or a script can set it with `PATCH /api/config`
    (`server/routes/config.ts:161-168`) on a server where it does nothing.
  - What: the desktop keeps the switch in its own settings. The server
    config has only what the server reads.
- **P901** (a bot sets only values that Settings can show): no change. The
  place `office-network` (`shared/settings-places.ts:39`) is the same as
  at `26a102f16`. `f04486c6e3` is a twin of `6201bc8d27`. `allPlaces` has no
  place and no `app_settings` entry.

## Batch 23: the notes up to `68e42e6e61` (v0.1.198)

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line number here is at
`68e42e6e61`. No file of `server/app-settings/` changes from
`2bd09a761d` to `68e42e6e61`. This update adds no proposal.

- **P290** (some settings are owner-only): the secure card still maps
  `minimaxApiKey` to the section `minimax`
  (`server/app-settings/registry.ts:125`).
- **P901** (a bot sets only values that Settings can show): one more
  place that a bot can name but not change. The place `tool-calls` has the
  words "text size" (`shared/settings-places.ts:112`), and
  `WINDOW_PREFS` has no key for the text size
  (`packages/phone-protocol/src/app-settings.ts:37-66`).
- **P1600** (a switch that only the desktop reads): `moveBetweenPlaces`
  (v0.1.198) is a second flag that no server code reads. Its only reader
  is the desktop (`electron/place-move-main.mjs:106`), and
  `GET /api/config` sends it (`server/index.ts:11584`). `allPlaces` is
  now at `server/index.ts:11584` too (was `:11586` at `2bd09a761d`).
  `placesWorkTogether` (v0.1.198) is not such a case: the server reads it
  (`server/index.ts:1403`). Its restore rule is P1651 of
  [`environments-and-flags.md`](environments-and-flags.md).


## New proposals from the update to `741b0e8684` (after v0.1.198)

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line number here is at `741b0e8684`.
The proposal is P1678.

- **P1678 (plan, step 12 and the accounts step). A refusal that an account
  is in use names each kind of user, and a busy turn is one of them.** The
  check that refuses to remove or hide an account returns a typed list of
  users: the default model, a bot, a backup of a bot, a conversation with
  its own model, and a turn that runs now. The text for the person and for
  the bot comes from that list, through one key for each kind. A test
  holds the account only with a running turn and checks that the text
  says "a turn that runs now", not "the bots".
  - Kind: better than the reference.
  - **Problem in the reference:** `providerInUse` is true for five kinds of
    user (`server/routes/instances.ts:110-113`), but `inUseRefusal` reads
    only three of them (`:114-128`). When only a busy turn holds the
    account (`busyProviderSelections`, `:129-134`), the text says "Choose
    another account for the bots and default model using this account",
    and no bot uses it. The Undo button of an `app_settings` card for an
    engine add calls the same route (`server/app-settings/registry.ts:311-319`,
    `:410`, `server/index.ts:9288`), so the person can get that text
    there too. The text is English only, with no
    `serverError.*` key. The refusal itself is right, and only its reason
    is wrong. No theme of `changelog.md` section 5 names a wrong reason.
    So this proposal is a judgment call, and the author can keep the
    reference. (The lines of `instances.ts` moved at `551b3a887f`:
    `:113-115`, `:118-130` and `:131`. See the section "Update to
    `551b3a887f`" below.)
  - Why: a refusal is a typed value in our runtime (`AGENTS.md`,
    "Architecture rules"). The words then cannot disagree with the check.
  - Changes: the accounts route of `bot-cli`, and the refusal enum of
    `bot-core`. It adds to P501 of
    [`engines-and-accounts.md`](engines-and-accounts.md) (an account in
    use cannot be removed), which has the rule but not the words. P738 of
    [`localization.md`](localization.md) gives the key.

### New facts at `741b0e8684` for proposals that exist

- **P289** (a bot changes only its own bot settings): on a shared server
  the refusal now says that no chat works, "a room or a 1:1 chat, not even
  a bot's own" (`server/app-settings/host.ts:168-172`, `:321-323`,
  `c678d30066`). Our typed refusal for that case needs the same meaning:
  "not here and not in another chat".
- **P294** (one write path with a typed caller): the theme actions now
  give the reason of the refusal (`host.ts:207-214`, `73f80c29d0`), but
  they keep the general words for `shared`, `service` and `unknown`
  (`:211`). So the reference has one more place where the words follow a
  reason code. Our refusal enum covers it with one variant per reason.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line number here is at
`551b3a887f` (upstream main on 2026-12-08, after the release v0.1.199).
This update adds no proposal. Each new case fits a proposal that exists.

- **P901** (a bot sets only values that Settings can show): one more case.
  `ai.routing` now takes the decider time limits `timeouts.roomRoutingMs`
  and `timeouts.turnEffortMs`, 50 ms to 30,000 ms
  (`server/app-settings/registry-config.ts:60-73`,
  `shared/decider-timeouts.ts:1-2`, `server/decider/config.ts:71`). The
  same commit (`d7ece5d3b3`) removed their inputs from Settings, so a bot
  can set a value that the person cannot see or set back in the window.
  The `allowed` text does not name the time limits (`registry-config.ts:64`).
  Option a of P901 refuses them in the bot tool until Settings shows them.
  The Undo of a change of the time limits puts back the old limits whole
  (`replaceTimeouts`, `registry-config.ts:66-70`,
  `server/decider/index.ts:155`, `:165`). Our Undo record holds the whole
  old value in the same way.
- **P291** (the Undo record is stored with its card): the Undo map is at
  `server/app-settings/host.ts:92`, the record at `:153`, the decision row
  at `:154`, and the refusal "This change can't be undone here." at
  `:298`. A look change of a group
  of bots (`botIds`, `server/app-settings/registry-bots.ts:15-19`) is one
  Undo record in memory for many `PATCH` calls. So P291 also covers a
  group: one transaction writes the change of each bot, its event and the
  Undo row.
- **P1180** of [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
  (a store that cannot read its file refuses writes): the config restore
  is fixed in the reference. It no longer prunes the copy that the person
  chose before it writes `config.json` (`server/config-backup.ts:141-153`,
  `:186`, `:194`, `a0a5de52d4`). The start now keeps the valid part of a
  bad `config.json` (`server/stored-config.ts:68-113`). A plain save
  merges into the raw file, so a dropped value stays on disk
  (`server/config.ts:847-849`). But a provider patch of `app_settings` is
  built from memory (`{ ...cfg().anthropic, url }`,
  `server/app-settings/registry.ts:262-266`, `:270`), so it writes the
  default of a dropped field over the raw value. Derived, not tested. Our
  settings store keeps a value that the load cannot use on disk, and a
  patch names only the fields it changes.
- **P1678** (the in-use refusal names each kind of user): the cited lines
  moved (`74723688cc`). `providerInUse` is at
  `server/routes/instances.ts:113-115`, `inUseRefusal` at `:118-130`, and
  the busy list at `:131`, from `busyProviderSelections` of
  `server/busy-providers.ts` (`:31`). The hide route is at `:589` and the
  remove route at `:683`. The Undo call of `server/index.ts:9288` is at
  `:9287`. The gap stays: `inUseRefusal` does not read the busy turns.
- **P1086** (the `allowed` text of a setting comes from its schema): the
  schema of `ai.routing` now accepts the two time limits, but the
  `allowed` text still names only the jobs `roomRouting` and `inboxTriage`
  (`server/app-settings/registry-config.ts:64`). So the text and the
  schema differ by one more field.
- **The tool has two more actions,** `about` and `doctor`
  (`server/drivers/agents-app-settings-tool.ts:15`,
  `server/app-settings/host.ts:281-285`). They only read. `doctor` "only
  looks" (`server/self-doctor.ts:5-7`). The 400 text for an unknown action
  does not name them (`host.ts:288`). P292 (add `app_settings`) can take
  them later. The check list of `doctor` follows Hermes Agent (MIT,
  `server/self-doctor.ts:1-3`): `NOTICE` needs that credit if we port it.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line number here is at
`3597bf62b6` (the release v0.1.201, 2026-12-10). No commit of the range
changes the `app_settings` tool. This update adds one proposal, P1856.

### New proposal

- **P1856 (decision, step 12, with P290 and P899). The type of a setting
  marks each field that names where a saved key goes, and that mark alone
  makes the field owner-only.** A bot cannot set such a field in any tier.
  The registry of settings test fails when a field of an address type has
  no mark.
  - Kind: better than the reference.
  - **Problem in the reference:** each entry of the registry decides
    alone which fields a bot may set. `ai.routing` leaves out its custom
    address and key ("a custom endpoint's address is where its key goes",
    `server/app-settings/registry-config.ts:62-63`). `ai.images` accepts
    `customUrl` in its schema (`:77`) and has the tier "safe"
    (`server/app-settings/registry.ts:153`). The custom image provider
    sends the saved key `imageGen.customApiKey` to
    `${customImageUrl(cfg)}/images/generations`
    (`server/image-generation.ts:218-219`) as a bearer header (`:439`). So
    a bot can move the saved image key to an address that it gives, with no
    card. Derived from the code, not tested. The release theme is "A
    secret or an access right in the wrong place" (`changelog.md` section
    5).
  - Why: P290 names the provider addresses in a list. A list misses the
    next entry that adds an address, as `ai.images` shows. A mark on the
    type is checked for each new entry.
  - Changes: P290 becomes "each field with the address mark is
    owner-only". P899 option a covers the image key too.

### New facts for proposals that exist

- **P290 and P899:** one more path of a saved key to an address that a bot
  gives: the custom image provider (P1856). The field came on 2026-11-13
  (`2d5a53925f`), before `3597bf62b6`. The earlier updates did not see it.
- **P1678** (the in-use refusal names each kind of user): the lines moved
  again (`372ee8c9fb`). `providerInUse` is at
  `server/routes/instances.ts:128-130`, `inUseRefusal` at `:133-145`, and
  the busy list at `:146`. The hide route is at `:618` and the remove
  route at `:712`. The gap stays: `inUseRefusal` does not read the busy
  turns (`:136-141`).
- **P1560** (an own learned skill in a turn that the owner did not
  drive): the skill route now calls `skillImportApplies`
  (`server/index.ts:13391`). A skill that an MCP server serves always
  waits for the person, Full access included
  (`server/direct-apply.ts:30-34`). The rule for an own learned skill does
  not change (`:24-28`).
- **A paired phone of the owner may set engines** (`372ee8c9fb`). It may
  name an address only at `https`, or at plain `http` on this computer
  (`server/routes/instances.ts:114-116`). Custom headers, a Claude
  configuration folder and an Ollama search on another host stay on the
  computer (`:106-112`). On an engine that exists it may change only the
  name and `hidden` (`:596-598`). This is not a bot path, so it does not
  change P290. Our paired device, if we add one, follows the same split.

### Lines that moved

- P291 and the Undo: the Undo call `server/index.ts:9287` is `:9282`, and
  `undoAppliedChange` starts at `:9244`.
- P1560: `server/index.ts:13435` (`ownSkillWriteApplies`) is `:13391`
  (`skillImportApplies`).
- The places: `allPlaces` and `moveBetweenPlaces` are at
  `server/index.ts:11563`. `placesWorkTogether` is at `:1405`. The place
  of the MCP link moves to "Import & export" (`shared/settings-places.ts:78`,
  `959987995d`).
