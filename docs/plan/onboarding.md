# Plan: Onboarding

The proposals from the research file
[`../research/features/onboarding.md`](../research/features/onboarding.md)
(batch 12, reference commit `42f86aefd`). The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
  section "Proposals of the update to v0.1.195" reads only the commits from
  `eb9059671` to `26a102f16`.
- **Update of 2026-12-08 (batch 24):** checked against `741b0e8684`
  (upstream `main` after the tag v0.1.198), for the range
  `2bd09a761d..741b0e8684`. No onboarding file changed. No proposal is new
  or overtaken. The section "New facts at `741b0e8684` (batch 24)" is at
  the end.
- **Update of 2026-12-09 (batch 25):** checked against `551b3a887f`
  (upstream `main` after the tag v0.1.199), for the range
  `741b0e8684..551b3a887f`, backend only. No proposal is new or
  overtaken. The section "New facts at `551b3a887f` (batch 25)" is at the
  end.
- **Update of 2026-12-12 (batch 26):** checked against `3597bf62b6` (the
  tag v0.1.201), for the range `551b3a887f..3597bf62b6`, backend only. The
  welcome, the wizard, the import and the move did not change. One new
  proposal, P1893 (a hand-off from outside never hands a level down). The
  section "New facts at `3597bf62b6` (batch 26)" is at the end.
- **Steps:** none yet. The first run needs the chat driver (step 5), the
  settings (step 6) and the event bus to the window (step 7). P626 adds a
  new step after step 7. P627 and P628 change step 6. P632 (the terminal
  wizard) and P635 (where the import lives) are gaps. P633 is a note for
  D10.
- **State:** all open. Decide P626 first: it says if the first run follows
  the reference. Then decide P627, because it is a rule of `AGENTS.md`.
- **The main finding:** the reference has three first-run flows: the desktop
  welcome, the terminal wizard and the Cloud welcome. The desktop welcome is
  two screens, "Meet {app}" (connect one AI and test it) and the Chief
  introduction, then the chat of that bot
  (`src/components/onboarding/WelcomeFlow.tsx:69-133`). The welcome opens the
  chat first and saves its end after, and it ignores a failed save
  (`WelcomeFlow.tsx:96-102`). The import from other AI tools reads the
  skills and the MCP server lists of seven tools. It copies the skills once
  and adds the MCP servers switched off (`server/setup-import.ts:97-386`).

## Proposals

- **P626 (plan, new step after step 7, `bot-core`, `bot-desktop`). A first
  run that follows the reference: two screens, then the chat.**
  - What:
    - an onboarding record in the settings of step 6;
    - a gate that is a pure function of the settings;
    - screen 1 connects one AI and sends one test turn;
    - screen 2 introduces the first bot as the Chief;
    - then the chat of that bot opens;
    - a replay of the welcome from the settings;
    - a clean data folder never shows the welcome again after it ends.
  - D10 asks for this order: "connect one AI provider, make a bot and send
    it a task".
  - Why: follows the reference. The step comes after step 7, because the
    test turn needs the chat driver (step 5), the settings (step 6) and the
    event bus to the window (step 7).
  - Crates: `bot-core` (the record and the gate), `bot-desktop`
    (`ui/src/features/onboarding/`).
  - Source: `src/lib/onboarding.ts:55-113`,
    `src/components/onboarding/WelcomeFlow.tsx:69-133`,
    `src/components/onboarding/MeetScreen.tsx:67-147`,
    `src/components/onboarding/ChiefIntro.tsx:78-100`,
    `electron/clean-workspace.mjs:26-44`.
- **P627 (decision, step 6 and P626, `bot-core`). The core saves the end of
  the welcome before the window moves on.** A failed save shows an error and
  keeps the welcome open. No browser mark stands for the settings.
  - **Problem in the reference:** the welcome opens the chat first and saves
    after. A failed save shows nothing: the `catch` block is empty
    (`WelcomeFlow.tsx:96-102`). A browser mark then hides the welcome in
    that browser, so the record stays incomplete there for good, and
    `met-chief-v1` is never saved. Another browser shows the welcome again
    (`src/lib/analytics.ts:228-233`, `src/lib/onboarding.ts:65`,
    `scripts/verify-onboarding-ui.ts:82-125`). No release of the changelog
    names this problem. The reason is the rule of `AGENTS.md`: "writes the
    row and its event in one transaction before anything acts on it".
  - Why: better than the reference. The window acts on the end only after
    the core confirms it. One owner keeps the state, not two (the settings
    and the browser). Our window has one origin, so a browser mark gives
    nothing that the settings do not give.
  - Source: `WelcomeFlow.tsx:88-105`, `src/lib/analytics.ts:227-233`,
    `src/lib/onboarding.ts:55-67`, `src/lib/corner-popup.ts:24-29`.
- **P628 (plan, step 6, `bot-core`). The onboarding record is a typed
  struct, and a hint is a closed enum with an "add" operation.**
  - What: `Onboarding { completed: Option<Completed>, hints: BTreeSet<Hint> }`,
    where `Hint` is an enum. The core adds a hint to the stored set. It
    never takes a whole list from the window. A field or a hint that has no
    writer cannot exist in our code, because the enum names each one. An
    unknown hint on disk stays in the file as a string, and each save keeps
    it, as P22 asks ("Keep what this version does not know"). So an older
    build never deletes the hints of a newer build.
  - **Problem in the reference:**
    - The reel was removed (commit `19ab6384f`), but `reelSeen` stays in
      the schema and the status, with no writer (`server/config.ts:218`,
      `server/index.ts:11601`).
    - The "one release" legacy gate is still active
      (`src/lib/onboarding.ts:65`).
    - Two of the four spotlights are always "seen", so their code and texts
      are dead (`src/components/onboarding/FirstConversationTour.tsx:25`).
    - Each save replaces the whole hint list, so two windows can drop a hint
      (`server/config.ts:855-864`). This is inferred from the code and not
      tested.
    - No release of the changelog names these. This is a judgment call. The
      reason is a wrong state that the compiler refuses.
  - Why: better than the reference.
  - Source: `server/config.ts:215-221`, `:855-864`,
    `src/lib/onboarding.ts:86-96`,
    `src/components/onboarding/beats/shared.tsx:5-51`.
- **P629 (decision, P626, `bot-engine`, `bot-desktop`). A test turn that does
  not answer is "not checked", never "working".**
  - What: the result of the test turn is an enum: `Passed`,
    `Failed(reason)` or `NotChecked(reason)`. Screen 1 shows `NotChecked`
    with "Test again". The welcome can go on, but it does not say that the
    AI works.
  - **Problem in the reference:** a test call that does not reach the
    server, or that times out after 120 s, reads as "untestable". The
    welcome counts "untestable" as a working AI, and it hides the sign-in
    buttons (`src/components/onboarding/welcome-ai.ts:48-51`,
    `src/lib/onboarding.ts:228-230`). The changelog theme "Sign-in to an
    engine" has the opposite mistake: a brief sign-in failure read as signed
    out (v0.1.177, v0.1.178). Both read a check result wrong. This exact case
    is in no release, so it is a judgment call.
  - Why: better than the reference. A person with no working AI does not
    see "Next" as if all were ready.
  - Source: `src/components/onboarding/welcome-ai.ts:13-15`, `:48-62`,
    `src/lib/onboarding.ts:228-230`, `MeetScreen.tsx:72-76`, `:138-142`.
- **P630 (plan, P626, `bot-core`). "Set up later" is recorded as a skip.**
  - What: the end of the welcome records `Completed { ai_connected: bool }`.
    When no AI is connected, the chat shows the "no AI" state of the
    reference (`noEnginesDue`).
  - **Problem in the reference:** "Set up later" and Escape call the same
    path as "Next". Each end is `"completed"`, and nothing records that the
    AI step was skipped (`MeetScreen.tsx:147`, `WelcomeFlow.tsx:113`,
    `:141-145`, `:170`). No release names this. This is a judgment call.
  - Why: better than the reference, by a small amount. A later screen can
    offer the AI again without a guess.
- **P631 (plan, with P428, `bot-core`). The import from other AI tools
  follows the read rules of the reference, and it also checks `SKILL.md`
  for keys.**
  - Follow the reference:
    - the fixed list of paths, and the absolute-path rule for environment
      paths;
    - only the top-level `mcpServers` of `~/.claude.json`;
    - one link hop at a time, no link out of the home folder, and the macOS
      privacy folders refused;
    - no secret names, no links, no hard links;
    - copy once, with the files read-only;
    - detection gives names only;
    - MCP servers come in off;
    - one save;
    - `busy` while an MCP change runs.
  - Better: `SKILL.md` goes through the same credential check as the files
    next to it. The "left out" line names the secret files too.
  - **Problem in the reference:** the credential check runs on the files
    next to `SKILL.md`, not on `SKILL.md` itself
    (`server/setup-import.ts:283-293`, `:374`). A key that a person wrote
    into a skill is copied into the data folder and is available to each
    bot. The skill scanner does not look for secrets either
    ([`../research/features/skills.md`](../research/features/skills.md),
    point 6 of its section 1). The UI says only "Large or non-text files …
    were left out" (`src/locales/en.json:3849`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.19, v0.1.101,
    v0.1.154).
  - Source: `server/setup-import.ts:97-386`, `:700-731`,
    `server/imported-skills.ts:213-294`, `shared/redact.ts:96-98`.
- **P632 (plan, gap, `bot-cli`, `bot-core`, `bot-engine`). A terminal wizard
  that follows the reference.**
  - Follow the reference:
    - a `SetupIo` trait for all input and output, so that tests give a
      script;
    - nothing is written before "Save this setup?", then one save;
    - "setup complete" comes from the saved default model, not from a flag;
    - the data-folder lease, and a refusal of a file that the strict schema
      cannot read;
    - a native engine runs its own login in the terminal, and the wizard
      checks the sign-in again after it;
    - an API key gets one test message that the person agrees to, and the
      errors come from the HTTP status;
    - the recovery menu;
    - `displayText` removes control codes from each line.
  - Different, because of P19 and P232: the key goes to the same secret
    store as the desktop, and the wizard says where. See "New facts" below.
  - Why: follows the reference for the flow. Our `bot-cli` is the
    composition root (`AGENTS.md`), so the questions stay there. The save
    and the probe stay in the library crates.
  - Source: `server/cli-setup.ts:41-332`, `server/cli-api-setup.ts:9-124`,
    `server/cli-prompts.ts:6-193`, `server/cli.ts:907-972`,
    `server/data-dir-lease.ts:1-33`.
- **P633 (note for D10). The Cloud welcome, the first hour, the phone step
  and the move from the other product are not planned.**
  - What: D10 has no Cloud and no remote access, and we hold no data. So
    the Cloud welcome, the first hour of a personal Cloud and the phone step
    of the wizard have no place. The move from the other product is a
    separate choice. If we port it one day:
    - `NOTICE` carries the MIT credit that the reference carries for it:
      "the agent-importers plugin in hermes-official-plugins … Copyright (c)
      2026 Nous Research" (the `NOTICE:43-48` of the reference, for
      `shared/grok-import.ts` and `server/grok-local.ts`);
    - the names of the other product leave our identifiers and texts
      (`AGENTS.md`);
    - we follow its secret rule: refuse the whole document when it has a
      key, and keep the header names only.
  - Why: follows D10. The license line follows `AGENTS.md`.
  - Source: `src/components/cloud-welcome/`, `server/host/first-hour.ts:1-6`,
    `:546-559`, `server/cli-phone-setup.ts:59-112`, `shared/grok-import.ts`,
    `server/grok-link.ts:1-7` (the tunnel file is gone since v0.1.194).
- **P634 (plan, P626, `bot-desktop`). The app tour follows the reference,
  and a replay continues at the first step that is not seen.**
  - Follow the reference: start only from the settings. Save each step
    before its exit effect. Build the scene again on enter. Skip a missing
    anchor. Use one save chain, so that "Skip" waits for "Next".
  - Better: "Replay" opens the tour at the first step that is not seen.
    "Start again" is a separate choice.
  - **Problem in the reference:** a restart closes a running tour, and a
    replay first removes all tour ids, so the tour starts at step 1
    (`src/state/store.tsx:1840`, `src/components/AppSettingsRows.tsx:172`).
    The plan of the reference says "a reload lands on the same step"
    (`docs/plans/2026-09-09-onboarding.md:50-51`). No release names this.
    This is a judgment call.
  - Source: `src/lib/guided-tour.ts:40-90`, `GuidedTour.tsx:98-177`,
    `Spotlight.tsx:15-151`.
- **P635 (choice, with P428). Where the import from other AI tools lives.**
  - Option a: `bot-core`, as `reference-features.md` says. The module takes
    the home folder as a constructor argument. The tests give it a fake file
    system, like `SetupFs` of the reference
    (`server/setup-import.ts:22-37`).
  - Option b: a module of the shell (`bot-desktop`). Only the desktop app
    can call it, which is the rule of the reference
    (`server/routes/setup-import.ts:15-17`, `:110`). The core gets only the
    skills and the servers to store.
  - The reason for the question: `AGENTS.md` says that the runtime in
    `bot-core` "does no I/O beyond its own store". The import reads the home
    folder of the person. The rule names the runtime, not all of
    `bot-core`. [`bot-box.md`](bot-box.md) raised the same question for
    the bot box.

## New facts for open proposals

Each fact goes to the plan file of its proposal when the author decides it.

- **[P232](custom-mcp-servers.md)** (the store of tokens and server
  secrets): the import copies the literal `env` and `headers` values of MCP
  servers into `config.json`, and a test asserts it
  (`server/setup-import.test.ts:603-605`,
  `server/routes/setup-import.test.ts:198-200`). The move from the other
  product keeps the header names only, with empty values
  (`shared/grok-import.ts:328-346`, `server/grok-move.test.ts:87-89`). So
  the reference has two rules for one kind of secret. Our import follows
  P232: a secret value goes to the secret store, or it comes in empty with
  its name.
- **[P429](skills.md)** (one rule for a skill from outside): an end-to-end
  test shows an imported skill with no flag as `enabled: true`, for the
  starter bot and for a bot made later
  (`server/setup-import.e2e.test.ts:100-108`,
  `server/imported-skills.ts:305-308`). The move from the other product
  also switches on each skill that the scan passed, against its own header
  "skills off" (`src/lib/grok-move.ts:160-163`, `shared/grok-import.ts:3`).
  That is a fourth path with its own rule.
- **[P19](write-only-secrets.md)** (the API key in the keychain only): the
  terminal wizard keeps API keys in clear text in `config.json`
  (`server/cli-setup.ts:178`, `:302`). The document of the reference says
  that the desktop app encrypts provider keys in `credentials.bin`, but
  keys from the terminal wizard "stay plaintext in `config.json`, on
  desktop too" (`docs/cli-onboarding.md:80-82`). Each save also leaves the
  old keys in a dated backup (`server/config-backup.ts:88-103`). So one key
  has two stores, chosen by the program that took it. Our `bot-cli` and
  `bot-desktop` use one store.
- **[P61](driver-contract.md) and [P508](engines-and-accounts.md)** (an
  allow list for the environment of an engine): the terminal starts the
  server with the whole environment of the terminal (`server/cli.ts:710-715`).
  So a key, `CODEX_HOME` or `CLAUDE_CONFIG_DIR` in the shell of the person
  reaches the server and, through it, the engines. The wizard removes
  provider keys only from the login command (`server/cli-setup.ts:43-47`).
- **[P513](engines-and-accounts.md)** (one UI mode): the tour has a second
  step list for Simple mode (`src/lib/guided-tour.ts:53-65`), but the replay
  rows show only in Advanced mode
  (`src/components/settings/pages/AppPages.tsx:79`). So the Simple list is
  reachable only when a person changes the mode during a tour. The
  first-conversation spotlights are for Advanced mode only
  (`FirstConversationTour.tsx:18`). The browser check of the reference
  expects "Replay welcome tour" in Simple mode, and the code does not show
  it (`scripts/verify-onboarding-ui.ts:38-45`, `:67`).
- **[`security-model.md`](security-model.md)** (pairing): the text of the
  wizard said that the code "expires after five minutes"
  (`server/cli-phone-setup.ts:130`). The default of the server is 10
  minutes since commit `d818c28aa`. One constant should give both. Since
  `82e5a4ea3` (v0.1.188) the text says 10 minutes. See "Proposals of the
  update to v0.1.190" below (changed up to v0.1.190).

## Changes to `docs/decisions.md` after the author decides

- A note under D10 for P633: the Cloud welcome, the first hour of a
  personal Cloud, the phone step of the wizard and the move from the other
  product are not planned. If the move comes, `NOTICE` gets the MIT credit
  of P633.

## Proposals of the update after v0.1.187

The update to `fa1a92378` (after v0.1.187) gives no new proposal for this
feature. No commit from `238f2c67e` to `fa1a92378` changes it (research
file, section "Changes up to `fa1a92378` (after v0.1.187)"). The commits
from `42f86aefd` to `238f2c67e` are not read yet for this file.

## Proposals of the update to v0.1.190

The update read the commits from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01). The research file has the facts in its section
"Changes up to `54a74441f` (v0.1.190)". No commit of the range was owned by
this feature, and the commits from `42f86aefd` to `238f2c67e` are not read
yet. The proposal has a temporary label (P1233). The main session gives the
P-number.

The update moved some lines that this file cites. P627, P628 and P631 now
give the lines at `54a74441f` for `server/config.ts`, `server/index.ts`,
`src/locales/en.json` and `src/lib/analytics.ts`. The lines of
`analytics.ts` moved in `3ed8c1b0c`, before the range.

- **P1233 (plan, P626 and P628, `bot-core`, `bot-desktop`). A hint is set
  only by an action of its own card. A card that must hide another card
  names it in a declared list.**
  - What: each one-time card of the first run (the welcome, the tour, a
    spotlight) records only its own hint, from its own buttons, its close
    or Escape. When a card must count another card as seen, the code has a
    typed list of these pairs, and a test reads it.
  - **Problem in the reference:** the sponsor card was a slide of What's
    new, and closing What's new counted it as seen
    (`src/lib/notices.ts:30-31`, `docs/announcements.md:259-262`). After
    What's new 2026-11c came with no sponsor slide, closing it still
    counted the card as seen, so "since 0.1.186 nobody saw it" (the message
    of `1f3eaef82`). The fix needed a new id, `modelgo-offer-2026-12`
    (`src/lib/notices.ts:35`), and the old id stays in the record. Retired
    ids stay too: `boat-credit-2026-11` (`electron/desktop-prefs.mjs:14-17`).
    All these ids go into the one `hintsSeen` list, which has a limit of
    100 (`server/config.ts:218`) and which each save replaces as a whole
    (`:855-864`). The release problem: "A feature added, then removed or
    reversed" (6 of 6): the card went into What's new in v0.1.186 and came
    out again in v0.1.189.
  - This is a judgment call, and its weight for us is small. D10 has no
    sponsor or offer cards. The rule matters only for the hints of our own
    first run (P626, P634) and the enum of P628.
  - Options:
    - (a) Follow the reference.
    - (b) A hint is set only by its own card, and a declared list holds
      the pairs where one card hides another (recommended, with P628).
  - Why (b): with P628 each hint is an enum value. A card that sets the
    hint of another card is then one visible line in one list, not a side
    effect of a close.
  - Source: `src/lib/notices.ts:30-35`, `src/components/AppNotices.tsx:369-372`,
    `packages/phone-protocol/src/cloud-hints.ts:12-13`.

### New facts for older proposals

- **P628** (the typed record and the "add" operation): each campaign adds
  an id to the same `hintsSeen` list. `1f3eaef82` added
  `modelgo-offer-2026-12`, also to the personal hints of a Team Cloud
  (`packages/phone-protocol/src/cloud-hints.ts:12-13`) and to the ids that
  the desktop file accepts (`electron/desktop-prefs.mjs:17-18`). The
  desktop keeps the retired id `boat-credit-2026-11`, because "a Cloud on
  an older version still asks" (`:14-16`). So the list grows toward its
  limit of 100 and never gets smaller. This supports the set with an "add"
  operation of P628.
- **[`security-model.md`](security-model.md)** (pairing, the last item of
  "New facts for open proposals" above): `82e5a4ea3` (v0.1.188) changed the
  text to "expires after 10 minutes" (`server/cli-phone-setup.ts:130`).
  The server default is still `PAIRING_CODE_TTL_MS = 10 * 60_000`
  (`server/sessions.ts:25`). So the mismatch is gone. The text is still a
  literal, so the advice "one constant should give both" now only prevents
  a new drift. It is a judgment call.
- **P633** (no Cloud welcome): `6638665dc` adds the switch "Promotional
  messages", which hides the Cloud intro card, the buy offers, the plan
  slides, the sponsor cards, the Product Hunt card and the star
  (`src/components/AppNotices.tsx:149`, `:162`, `:176`, `:257`, `:297`,
  `:299`, `:306`). It does not hide the welcome or the "Move from" popup
  (`:232-233`). D10 has none of these cards, so no proposal follows.
- No older proposal of this file is wrong or not needed after the update.

## Proposals of the update to v0.1.195

The update read the commits from `eb9059671` to `26a102f16` (the tag
v0.1.195, 2026-12-04). The research file has the facts in its section
"Changes up to `26a102f16` (v0.1.195)". Each line number in this section
is at `26a102f16`. No earlier proposal of this file is wrong
or not needed after the update, so none is marked "Overtaken by v0.1.195".

The update moved some lines that this file cites. P628, P633 and P635, and
the facts for P232 in "New facts for open proposals", now give the lines at
`26a102f16` for `server/config.ts`, `server/routes/setup-import.ts`, its
test and `shared/grok-import.ts`. P633 cites `server/grok-link.ts`, because
`server/grok-move-tunnel.ts` is gone. The section "Proposals of the update
to v0.1.190" keeps its lines at `54a74441f`.

- **P1570 (choice, with P633). The move takes the export by paste or file
  only. We add no public address and no hosted relay.**
  - **Problem in the reference:** the live link changed three times in
    two releases. Up to v0.1.193 it was a quick tunnel with a life of one
    hour. v0.1.194 replaced it with a link on the connected-apps service
    that stays on (`server/grok-link.ts:1-7`,
    `cloudflare/composio-broker/src/grok-link.ts:26-40`). On 2026-12-03
    `32c9432277` removed the hosted link and the hand-off, and brought the
    tunnel back. `3a1718652b` restored all of it 12 minutes later, because
    "the pull request that carried them reads as merged with none of its
    code on main". The release problem: "A feature added, then removed or
    reversed" (6 of 6), here in the commits of v0.1.194.
  - What: if we port the move, the person pastes the reply of each bot, or
    drops its file (research file, section 3.16 step 1). The import parses
    it in the process of the desktop app. No other program can call the
    import.
  - Options:
    - (a) Follow the reference: a hosted link and a relay.
    - (b) Paste or file only (recommended).
    - (c) A local link that only the desktop window can call.
  - Why (b): D10 has no hosted service and no remote access. Option (b)
    needs no address, no secret on disk and no service. The paste path is
    already in the reference, and it carries the same document.
  - This is a judgment call. The cost of (b): the person copies one reply
    for each bot.
  - Source: research file, section "Changes up to `26a102f16`", items 1, 2
    and 8.
- **P1571 (plan, only if we add a link one day, `bot-core` and
  `bot-desktop`). A link has a lifetime and a scope that the person sees.
  It cannot start turns.**
  - **Problem in the reference:** the address is a bearer key with no
    lifetime. It lives until the person turns it off, or 30 days after the
    last attach (`shared/grok-link.ts:14-18`,
    `cloudflare/composio-broker/src/grok-link.ts:13`). Any holder of the
    address can start an unattended turn of the main bot, 30 an hour
    (`server/host/grok-handoff.ts:126-127`,
    `server/grok-move-mcp.ts:102`). It also reads the names and jobs of up
    to 30 bots (`server/grok-move-mcp.ts:338-346`). Traces at 5% can
    record the address (`cloudflare/composio-broker/README.md:215`). The
    release problem: "A secret or an access right in the wrong place" (6
    of 6), new in v0.1.194. Up to v0.1.193 the link lived one hour.
  - What: a link ends after a time that the person chooses, at most one
    day. It can only add exports, pages and files. The window shows the
    end time and a button to turn it off.
  - Why: the move needs a link for minutes, not for months. A link that
    can only add data cannot act for the person.
  - Source: research file, section "Changes up to `26a102f16`", "Security
    facts of the hosted link".
- **P1572 (plan, with D17, for any hand-off from outside). A hand-off from
  outside has an id that the caller makes, so a retry is a no-op.**
  - **Problem in the reference:** after 40 s with no answer, the caller
    reads: "If this was hand_off_task, the task may have started: check in
    {app} before handing it off again" (`server/grok-move-mcp.ts:421`,
    `cloudflare/composio-broker/src/grok-link-relay.ts:26`). The tool has
    no id from the caller, so a retry can start the task two times. The
    handed tasks are in memory only (`server/host/grok-handoff.ts:92`). A
    restart loses them, and `task_status` then answers "No task with that
    task_id" (`server/grok-move-mcp.ts:402`). The release problems: "The
    same work done or delivered two times, or lost" and "State lost at a
    restart or a crash" (6 of 6), new in v0.1.194.
  - What: the tool takes a `request_id` from the caller. The store keeps
    each id with its task. A second call with the same id returns the
    first task. The ids and the tasks survive a restart.
  - Why: section 7 of `changelog.md` gives D17 as our answer to work done
    two times. An outside caller retries more often than a local one.
  - Source: research file, section "Changes up to `26a102f16`", item 4.
- **P1573 (plan, if we port the move, `bot-core` module `import`). The merge
  of the parts of one bot never drops text without a report.**
  - **Problem in the reference:** in one reply the longer text wins and the
    merge reports a conflict. Across files the newest copy wins with no
    report (`shared/grok-import.ts:264-273`). When the whole `MEMORY.md` is
    too large, the seed keeps only the handover section, and the memories
    and facts are not in it (`shared/grok-import.ts:559-565`). The release
    problem: "The same work done or delivered two times, or lost" (6 of 6),
    new in v0.1.194 (`ecae100e54`, `d5b6b04439`).
  - What: the merge keeps both texts of a field that two parts disagree on,
    or it reports the conflict to the person. This holds in one reply and
    across files. The handover note never pushes the memories out of the
    seed. When the seed is too large, the import says what it left out.
  - Why: the person cannot see what an import dropped. A report costs one
    line in the result.
  - Source: research file, section "Changes up to `26a102f16`", items 5
    and 6.
- **P1574 (follows `AGENTS.md` and P232, if we port the import of pages and
  files, `bot-core`). The import makes no folder before it checks the real
  path of its parent.**
  - **Problem in the reference:** `writeInside` calls
    `mkdirSync(dirname(target), { recursive: true })` and only then checks
    the real path (`server/grok-assets.ts:25-31`). A link that the bot put
    in its folder can make empty folders outside it. Only the file write is
    refused. This is inferred from code, and no test covers it. The release
    problem: "A secret or an access right in the wrong place" (6 of 6). In
    v0.1.182 a file step "can no longer write through a link out of the
    conversation's folder". This import came in v0.1.194.
  - What: the import walks the path one part at a time from the root. It
    refuses a part that is a link, and it makes each folder only after the
    check.
  - Why: a check after the write is not a check. Our store owns the paths,
    and one function checks them.
  - Source: research file, section "Changes up to `26a102f16`", item 3 and
    "Security facts of the hosted link".

### New facts for older proposals

- **P633** (the move is a separate choice): since v0.1.194 the move has a
  hand-off of tasks to the main bot, and a link that stays on. The source
  of P633 now cites `server/grok-link.ts:1-7`, because
  `server/grok-move-tunnel.ts` is gone. P1570 asks the choice for the link.
  The `NOTICE` credit of P633 still applies to `shared/grok-import.ts`.
- **P635** (where the import lives): the import of MCP servers now adds up
  to 100 servers in all. The limit of 20 shared servers is gone
  (`b13a408317`, v0.1.195, `server/mcp-registry.ts:117`,
  `server/setup-import.ts:710`).
- **[P61](driver-contract.md) and [P508](engines-and-accounts.md)** (an
  allow list for the environment of an engine): since v0.1.194 the scrub
  of the wizard deletes each letter case of a provider key name
  (`server/credential-env.ts:72-75`, `server/cli-setup.ts:45`). A copied
  Windows environment keeps `openai_api_key` in lower case, and the old
  scrub missed it. An allow list has no such gap.

## New facts at `741b0e8684` (batch 24)

Each line below is at `741b0e8684`. The research file has the facts in its
section "Changes up to `741b0e8684` (after v0.1.198)".

- **P1571** (a link with a lifetime): the address is still a key with no
  lifetime. Commit `f3d952b8d1` only changes the limit of new links: it
  counts by the caller's address, not by the address and the User-Agent
  (`cloudflare/composio-broker/src/grok-link.ts:60-62`, 30 in 60 s at
  `cloudflare/composio-broker/wrangler.jsonc:23`). The problem of P1571
  holds.
- **P628** (a typed record): commit `ae6bcd3537` drops only the value of
  `config.json` that fails the schema, and keeps the rest
  (`server/stored-config.ts:130-144`, `server/config.ts:662`). So more
  than 100 hints (`server/config.ts:220`) now drops the hint list, not the
  whole record. The dropped value stays on disk until a save of the
  `onboarding` section replaces it: a save merges the section into the raw
  JSON and writes it with no check of the whole file
  (`server/config.ts:849`, `:855-864`, `:953-954`). P628 still holds: our
  core takes a typed record and adds one hint at a time, so a list that is
  too long cannot come from the window. The cite `server/config.ts:218`
  of P628 is `:219` (`reelSeen`), and `:215-221` is `:216-222`.
- **P631** (the import from other AI tools): the scan warnings of an
  imported skill are now codes (`base64-blob`, `curl-pipe-sh`,
  `invisible-unicode`), and the window gives the words
  (`shared/skill-md.ts:125-156`, commit `3541e318b8`). An old English
  warning still reads (`:167-193`). If we port the scan, we keep codes on
  disk too, so that a stored warning does not depend on a language.

## New facts at `551b3a887f` (batch 25)

Each line below is at `551b3a887f`. The research file has the facts in its
section "Changes up to `551b3a887f` (v0.1.199 and after)".

- **P1571** (a link with a lifetime): commit `016ad5873d` (v0.1.199)
  moves the key of the limit of new links into one function of the
  broker, `registrationKey`. It hashes the caller's address and cuts an
  IPv6 address to its /64 (`cloudflare/composio-broker/src/common.ts:76-92`,
  called at `cloudflare/composio-broker/src/grok-link.ts:60-62` and
  `cloudflare/composio-broker/src/index.ts:442-444`). This corrects the
  fact of batch 24 above: the limit no longer counts each IPv6 address
  alone. The address is still a key with no lifetime, so the problem of
  P1571 holds. We run no broker (D12), so no new proposal follows.
- **P631** (the import from other AI tools): commit `c03c158aeb`
  (v0.1.199) adds the skip reason `conflict-stale`
  (`shared/setup-import.ts:18`). The import gives it when another folder
  holds the name and the source folder of the stored copy is gone
  (`server/setup-import.ts:443-446`, `server/imported-skills.ts:108-123`).
  Detection still hides the name, and only the result of an import says
  why (`server/setup-import.ts:393-396`, test
  `server/setup-import.test.ts:210-216`). If we port the import, a skip
  reason is an enum value, and the result names each skipped skill with
  its reason. This follows the reference; no new proposal.
- **P19** (the API key in the keychain only): commit `a0a5de52d4` keeps
  the copy that a restore uses out of the prune of old config copies
  (`server/config-backup.ts:141-146`). At most 10 copies stay (`:16`). A
  key from the terminal wizard can still stay in a copy after the person
  changes it. The fact above (`:88-103`) did not move.
- The cite `server/setup-import.test.ts:498-499` of P631 in the batch-24
  section is `:500-501`. `cloudflare/composio-broker/src/index.ts:441-443`
  is `:442-444`.

## New facts at `3597bf62b6` (batch 26)

Each line below is at `3597bf62b6`. The research file has the facts in its
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)".

- **P1571** (a link with a lifetime): the problem is larger now. Commit
  `fc917b752e` (v0.1.201) removes the mark of the conversation of a
  hand-off. Off a Team Cloud the turn is not confined. On the
  desktop and on a Cloud only its owner uses, a teammate can also get the
  Chief's level from it
  (`server/host/outside-lineage.ts:1-5`, `:136`;
  `server/host/delegated-level.ts:49-57`; test
  `server/host/grok-handoff.test.ts:73-74`). Any holder of the address can
  start such a turn, 30 an hour. The cite `server/host/grok-handoff.ts:126-127`
  is now `:123`. P1893 below adds the rule for the level.
- **P1572** (an id for a hand-off): no change. The handed tasks are still
  in memory only (`server/host/grok-handoff.ts:90`).
- **P631** (the import from other AI tools): no change. The import files
  have no diff in the range.
- The cites of "New facts at `551b3a887f`":
  `cloudflare/composio-broker/src/index.ts:442-444` is `:443-445`.
  `cloudflare/composio-broker/src/common.ts:76-92` and
  `cloudflare/composio-broker/src/grok-link.ts:60-62` do not move.

### New proposal of batch 26

- **P1893 (decision, with P1571 and P1572, only if we take work from outside
  agents or webhooks, `bot-core`). Work that an outside event starts never
  hands an approval level down, on each kind of place.**
  - **Problem in the reference:** a hand-off from an outside agent hands
    the Chief's level down to a teammate on the desktop and on a Cloud
    only its owner uses.
    The rule `handsNoLevel` is true for an event turn only on a Cloud that
    more than its owner uses (`server/host/outside-lineage.ts:135-136`).
    So on the desktop and on a solo Cloud, `handedDown` gives the level of
    the Chief above (`server/host/delegated-level.ts:49-57`). The test
    states it: "off a Cloud its level is the owner's, so it hands that
    down as their own work would" (`server/host/grok-handoff.test.ts:73-74`).
    Up to v0.1.200 the conversation had a lasting mark, and the invariant
    said that a hand-off "hands no level down". The release problem: "The
    approval model changed" (v0.1.201 reverses a mark that v0.1.194
    added). The text of a hand-off comes from any holder of the link
    address, so this is also "A secret or an access right in the wrong
    place".
  - Kind: better than the reference.
  - What: the origin of a turn is a typed value, stored with the turn row
    in the transaction that starts the turn. An origin `OutsideEvent`
    keeps its own level and never gives a level to work that it hands on.
    The rule is the same on each kind of place. A test starts a turn from
    a webhook and from an outside agent and checks that a teammate keeps
    its own level.
  - Why: D8 says that each root records whether a person, a routine or
    outside content started it (`docs/decisions.md`, "Lineage"). P1893 uses
    that record for the level too. An outside agent is not the person, so
    its work must not carry the person's trust down.
  - Source: research file, section "Changes up to `3597bf62b6`", item 1;
    `server/peer-provenance.ts:17-23`; `server/host/grok-handoff.ts:3-5`,
    `:123`.
