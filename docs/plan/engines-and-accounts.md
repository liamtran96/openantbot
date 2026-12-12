# Plan: Engines and accounts

The proposals from the research file
[`../research/features/engines-and-accounts.md`](../research/features/engines-and-accounts.md)
(batch 9, reference commit `140172d88`; updated on 2026-11-28 to commit
`e1cc6a290`, after the tag v0.1.186, on 2026-11-30 to commit
`238f2c67e`, the version commit of v0.1.187, on 2026-11-30 to commit
`fa1a92378`, after v0.1.187, on 2026-12-01 to commit `54a74441f`, the
tag v0.1.190, and on 2026-12-03 to commit `eb9059671`, the tag v0.1.193).
Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195, on
2026-12-06 to commit `2bd09a761d`, the tag v0.1.197, and on 2026-12-06 to
commit `68e42e6e61`, the tag v0.1.198 (batch 23), and on 2026-12-08 to
commit `551b3a887f`, after the tag v0.1.199 (batch 25), and on 2026-12-11 to
commit `3597bf62b6`, the version commit of v0.1.201 (batch 26). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 3, 4, 6, 7 and 9, and a new step for accounts.
- **State:** all open.
- **The main finding:** each engine finds "signed in" in its own way. When a
  check cannot finish, some engines count as signed in and others as signed
  out. The registry shares one status read for each engine, with a limit of
  60 s, and keeps the last status when a read cannot finish. A named account
  is a config entry with its own engine home
  (`server/harness/registry.ts:96-114`; `server/harness/probe-hold.ts:34-40`;
  `server/drivers/acp/cursor.ts:298-311`; `server/claude-accounts.ts:71-89`).

## Proposals

- **P499 (plan, steps 3 and 4, with P62). The sign-in state is one type with
  three values:** `SignedIn { account }`, `SignedOut` and
  `Unknown { why }`. A timeout, a stopped process or a lack of processes is
  always `Unknown`, as in `server/harness/probe-hold.ts:34-40`. One contract
  test runs on each driver: a status command that times out gives
  `Unknown`. A status check makes no blocking call.
  - **Problem in the reference:** a check that cannot finish counts as
    signed in for some engines (`server/drivers/acp/grok-sign-in.ts:19-23`,
    `:56-61`; `server/drivers/acp/copilot.ts:25-31`) and as signed out for
    others (`server/drivers/acp/cursor.ts:298-311`; `kimi.ts:43-50`;
    `cline.ts:138-141`; `deepseek.ts:124-128`). Codex shows an unknown
    status as signed out but lets a turn run
    (`server/drivers/codex-login.ts:22-74`). So the person sees "sign in"
    for an engine that is signed in, or a bot gives its turn to the backup.
    One check blocks the event loop for up to 2 s
    (`server/drivers/acp/mistral-vibe.ts:52-66`). The release problem:
    "Sign-in to an engine, and engine CLIs that change" (v0.1.177,
    v0.1.178).
  - **Deferred on 2026-12-12 to step 4 or the accounts step.**

- **P500 (plan, step 3, PR 3.2). `DriverError` has a `SignedOut` variant.**
  Each adapter makes it from its own protocol (an ACP error code, an exit
  code), never from words in a message.
  - **Problem in the reference:** the live check finds "signed out" with a
    regular expression on the error text (`server/engine-check.ts:14`), and
    one driver finds its sign-in errors by words
    (`server/drivers/antigravity.ts:113-130`). A CLI that changes its words
    gives "other", and the person gets no prompt to sign in. The release
    problem: "Sign-in to an engine, and engine CLIs that change" (v0.1.101,
    v0.1.153).
  - **Deferred on 2026-12-12. The refusal part becomes a reason of `not_started` with P453, not a second `DriverError` variant. A `signed_out` error code after a turn started is a `bot-protocol` change: decide it with P736.**

- **P501 (decision, new step for accounts). A named account is a config
  entry with its own engine home.** Follows the reference:
  - An entry has an id, a driver kind, a name and a home folder. The
    built-in entry uses the shared sign-in of the computer and cannot be
    removed (`server/routes/instances.ts:577-579`, at `e1cc6a290` `:592-594`;
    `server/claude-accounts.ts:71-89`).
  - A new account copies only the CLI path, never the environment or the
    sign-in of another account (`server/routes/instances.ts:180-184`, at
    `e1cc6a290` `:194-198`;
    `server/routes/antigravity-accounts.ts:24-35`).
  - Two accounts cannot share one home, and each home has one sign-in at a
    time (`server/routes/instances.ts:540-550`;
    `server/drivers/device-auth.ts:15-16`, `:124-128`).
  - An account that a bot, a backup, a task or the history uses cannot be
    removed or get a new home (`server/routes/instances.ts:82-91`,
    `:540-549`, `:580-582`).
  - For a named account, each account key of the parent leaves the engine
    environment (`server/drivers/claude.ts:119-135`).
- **P502 (plan, accounts step). Keep the sign-in tokens that the app holds
  in a folder of their own, not next to an engine home.** A judgment call:
  no release problem. The refresh token of a ChatGPT plan is in the parent
  folder of its `CODEX_HOME` (`server/drivers/codex-account-home.ts:14-21`;
  `server/drivers/chatgpt-plan-auth.ts:110`). The bot box hides that folder
  (`server/bot-box/plan.ts:204`, `:255-265`, `:303-309`). With P19 (the
  keychain), this can be unnecessary.
- **P503 (plan, step 9). Each sign-in flow ends on the server, and the
  window cancels a flow that it leaves.** Follow the limits of the
  reference: 30 s to get a code, 15 minutes of life, 1.5 s to stop, then a
  stop of the process tree (`server/drivers/device-auth.ts:137-141`,
  `:373-386`). Better: a timer of the core ends a flow at its expiry, and
  no other work waits on a sign-in.
  - **Problem in the reference:** sign-in sessions expire after 15 minutes,
    but no timer removes them (`server/provider-auth-sessions.ts:41`,
    `:150-152`). The pill of the first screen has no Cancel, so the login
    process runs until the expiry
    (`src/components/onboarding/SignInPill.tsx:117-158`). An account that
    leaves the list drops its sign-in with no cancel
    (`src/components/EngineAccounts.tsx:372-376`). The Google poll has no
    limit (`src/components/EngineSetup.tsx:314-348`). While a sign-in runs,
    a restore, a data move and maintenance wait up to 15 minutes
    (`server/index.ts:9350`, `:11892`, `:15115`). The release problem: "A
    turn or a wait that does not end" (v0.1.124).
  - **What the reference does now** (`e1cc6a290`, commit `46f016125`,
    v0.1.186): it repaired a part, on a Cloud home only. A code that the
    engine refused, or a login command that exited, ends the session at
    once (`server/provider-auth-sessions.ts:178-185`). The `active` getter
    records a flow past its expiry (`:51-70`). A flow that a server stop cut
    short answers `interrupted` (`:133-140`). The release note: "A sign-in
    that's refused or cut short now says why and lets you start again
    straight away". Still not repaired: there is no sweep timer, a desktop
    keeps the old behaviour (`:175-177`), and a flow that the person leaves
    still holds `active` until its 15-minute expiry
    (`server/sign-in-trace.test.ts:41`). So the "Better" part of this
    proposal still has a reason. The cited `server/provider-auth-sessions.ts:41`
    and `:150-152` are now `:83` and `:237-241`.
  - **New facts (v0.1.190):** the new Boat sign-in repeats the pattern of the
    reference. Its flow lives 10 minutes and has a Cancel, but no timer ends
    it. The server checks the expiry only when a status read or a callback
    reads the flow (`server/boat-sign-in.ts:27`, `:241`, `:301`). P1019
    takes the timer of this proposal for that flow.
- **P504 (plan, step 9, with P103). The files of the person that a server
  engine home gets come from an allow list.** A failed link or home fails
  the account check with a reason, and never falls back to the home of the
  person.
  - **Problem in the reference:** the shared Codex home links each file of
    the person's Codex home, except a deny list
    (`server/drivers/codex-shared-home.ts:14-33`, `:107-115`), so a file
    that a new Codex version adds is linked too. In four cases the turn
    runs in the person's own home and reads the person's `AGENTS.md`
    (`codex-shared-home.ts:145-158`). The release problem: "The person's own
    engine config reaches the bots" (v0.1.170, v0.1.175).
- **P505 (plan, steps 4 and 6, corrects P88). Follow the reference for the
  status read and the probe hold.**
  - One read for each engine at a time, shared by all callers. A finished
    read answers for 3 s. Each read has 60 s
    (`server/harness/registry.ts:96-114`, `:285-305`).
  - A timeout, a stopped process or a lack of processes keeps the last
    status. A first read that cannot finish, with the program file present,
    gives "available, unverified", which never runs a turn
    (`server/harness/probe-hold.ts:34-40`, `:64-73`).
  - Tries again after 30 s, 60 s, 120 s, 300 s and 600 s. On a calm machine,
    the third read in a row that cannot finish is believed
    (`probe-hold.ts:13-16`; `registry.ts:613-622`). (Changed in v0.1.201:
    one such read on a pressed machine now sets the count to 0, and low
    memory makes the machine pressed. See "New facts for existing
    proposals (`3597bf62b6`)", P505.)
  - The statuses go to `providers/engine-status.json` (mode 0600) at most
    one time each second, with display fields only. At start they show the
    list until the first read, and never choose where a turn runs
    (`server/harness/engine-status-file.ts:35-60`, `:98-128`;
    `registry.ts:418-421`).
  - Better, a judgment call: the read checks the `v` field of the file
    (`engine-status-file.ts:98-114` does not).
  - Correction: P88 and the row "One slow or stuck part" of section 7 of
    `../research/changelog.md` say that the hold is in the container probe.
    At `140172d88` the registry holds these reads itself
    (`registry.ts:594-650`), and the 60 s limit is at `registry.ts:96-114`.
- **P506 (plan, step 7, PR 7.6). Test a saved API key with one read-only
  request.** Follows the reference: one GET to `{base}/models`, 10 s, no
  redirect, https or loopback only. 401 or 403 is "rejected", a network
  error or a timeout is "unreachable", and another status is "unexpected"
  (`server/provider-key-check.ts:89-135`). The UI says that a pass proves
  only the model list (`src/locales/en.json:4205-4206`). The result never
  has the key (`server/routes/status.ts:146-181`).
  - **New facts (v0.1.190):** the Boat sign-in also checks with one read-only
    request before it connects: `GET /sandboxes?limit=1` with the new token.
    A 403 or `400 org_required` refuses the sign-in in the person's words
    (`server/boat-sign-in.ts:367-385`).
- **P507 (plan, step 4 with P62, and the UI steps). Capability flags replace
  each check by driver name:** the sign-in method, more than one account, a
  home setting, and the rank for the default model. A judgment call: it is
  the rule of `AGENTS.md`, not a release problem. The reference checks names
  in the server (`server/harness/registry.ts:137`; `server/cli-probe.ts:12-18`;
  `server/routes/instances.ts:447`, `:499-501`, `:510` (at `e1cc6a290`,
  `registry.ts:137` is `:136` and `instances.ts:447` is `:463`, with the
  same code);
  `shared/ai-ranking.ts:21-30`) and in the window
  (`src/components/EngineLibrary.tsx:15-17`;
  `src/components/DeviceSignIn.tsx:21-28`;
  `src/components/EngineSetup.tsx:40-42`, `:276-286`;
  `src/lib/engine-rail.ts:26-32`).
- **P508 (new facts for P61, step 9). The keys of an engine process come
  from an allow list.**
  - **Problem in the reference:** on a server, an added OpenAI-compatible
    server with its own address and no key of its own reads the workspace
    key from the environment and sends it to its own address
    (`server/drivers/openai-compat.ts:205-216`;
    `server/credential-env.ts:62-68`). The docs say it
    (`apps/docs/content/docs/providers/model-providers.mdx:122-123`), but
    the key goes to a host that its vendor does not run. Keys exported in
    the shell of the server reach each engine, an open risk that a test
    names (`server/model-providers-docs.test.ts:185-199`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.19,
    v0.1.92, v0.1.101).
  - At `e1cc6a290` the problem stays. Commit `4a62e5856` (v0.1.186) only
    stops an added server at its own address from taking the workspace
    model and provider (`server/credential-env.ts:70-74`,
    `server/drivers/openai-compat.ts:167-170`). An added server that keeps
    the default key variable still reads the workspace key
    (`server/drivers/openai-compat.ts:208-216`, before at `:205-216`).
- **P509 (new facts for P462). A failed read of the sign-in resume file
  keeps the old file.**
  - **Problem in the reference:** a read error leaves the lists empty, and
    the next save writes over the file (`server/host/sign-in-resume.ts:89-117`),
    so the messages that wait for a sign-in are lost. The release problem:
    "A file written over after a failed read" (v0.1.103, v0.1.107,
    v0.1.151). P462 puts the waits in the store, which answers this too.
- **P510 (plan, later step). The default model of a new bot is computed, not
  saved.** Follows the reference: a saved default wins if it can be used,
  else new bots go to setup and never to another provider
  (`server/default-model-selection.ts:62-84`). Else: enabled, available and
  ready first, then the rank, then an engine that answered a test message
  (`default-model-selection.ts:22-29`, `:86-92`;
  `server/tested-ai.ts:146-151`). The rank is a capability or a config
  field (P507).
- **P511 (plan, step 9, no I/O). Follow the reference for the parse of a
  device code.** Whole lines only, the last valid pair of page and code
  wins, and the page is https with an exact host and no user, port or
  fragment (`shared/device-sign-in.ts:14-114`). The words of the CLI never
  reach the person: each failure has a fixed sentence
  (`server/drivers/codex-device-auth.ts:12-23`;
  `server/drivers/device-auth.ts:144-147`). A table test with recorded
  outputs of each CLI version.
- **P512 (new facts for P41 and P68, step 9). Process control on Windows.**
  - **Problem in the reference:** a sign-in process stops as a process group
    on POSIX, but only the child stops on Windows
    (`server/drivers/device-auth.ts:373-386`). The records of engine
    processes are off on Windows (`server/engine-records.ts:148`). The
    release problem: "Process control on Windows" (v0.1.140).
- **P513 (note for D16, `bot-desktop`). No switch of the UI mode.** One
  layout, and no mode switch until a need is proven.
  - **Problem in the reference:** the UI mode changed four times (v0.1.94,
    v0.1.151, v0.1.152, v0.1.182). The code keeps both paths
    (`src/lib/simple-only.ts`; `src/lib/new-look.ts:35-59`), and the
    settings show only the Simple list, so the full engine grid shows only
    in tests (`src/components/settings/pages/PlacePages.tsx:133`;
    `src/components/EnginesSettings.tsx:598`). The release problem: "A
    feature added, then removed or reversed", section 6 row "The UI mode".
- **P514 (plan, later step). Follow the reference for `doctor`, and check
  the engines too.** The data doctor has fixed checks, makes a backup before
  each fix, and counts a fix only when a check after it is clean
  (`server/doctor/run.ts:93-137`; `server/doctor/backup.ts:39-113`).
  Better, a judgment call: the doctor of the reference never checks an
  engine sign-in (`server/headless/commands.ts:29`). Ours reads the status
  of each engine through the shared read of P505.

## New proposals from the update to `e1cc6a290` (v0.1.186)

The main session gives these proposals their P-numbers.

- **P781 (plan, step 9, `bot-protocol` and `sign_in.rs`, with P503). Each
  end of a sign-in has a typed reason.** Follows the reference. An enum
  `SignInOutcome` has the ten codes of `shared/sign-in-outcome.ts:4-25`:
  `Completed`, `WrongCode`, `Refused`, `Expired`, `Cancelled`, `Exited`,
  `Interrupted`, `NotInstalled`, `TimedOut` and `Failed`. The status of a
  flow and the typed refusal of a sign-in action carry it
  (`server/drivers/device-auth.ts:351-366`,
  `server/routes/instances.ts:424-428`, commit `46f016125`, v0.1.186). The
  window words the reason in the person's language. The server sends no
  English text for `Interrupted` (`server/provider-auth-sessions.ts:137-140`).
  A pasted value that is not a code (`WrongCode`) keeps the flow open. A
  flow that the engine ended (`Refused`, `Exited`) ends on the server at
  once, on every host. The reference does this only on a Cloud home
  (`:175-185`). With the timer of P503, a desktop gets the same rule.
  - The reference repaired this release problem with it: "A turn or a wait
    that does not end" (v0.1.186, a refused AI sign-in on a Cloud no longer
    sits "on "Waiting…"").
- **P782 (choice, step 9). A sign-in that a restart cut short.**
  - The reference writes each open attempt of a Cloud home to
    `sign-in-trace.json`, with only a SHA-256 key of the instance and the
    flow id, and answers `interrupted` after the restart
    (`server/sign-in-trace.ts:14`, `:57`, `:126-142`). A desktop has no
    trace (`server/index.ts:1356`), but its window now reads a 404 or 410
    as "interrupted" (`src/components/DeviceSignIn.tsx:31-35`, commit
    `94a1a6d1f`).
  - Judgment call: on a desktop the window already gives the right text
    without a trace.
  - Options:
    - a. Follow the reference: a trace only for a hosted home, as a table
      of the store (one row for each attempt, no codes and no links).
    - b. No trace: the window reads a lost flow as `Interrupted`.
- **P783 (plan, step 4 and the access scopes). The engine list has a member
  projection.** Follows the reference (commits `1b5e01402`, `d48ce8033`,
  after the tag v0.1.186). A session with the client scope reads the
  engine list. It gets the id, the kind, the name, the models, the
  capabilities and the state of each engine, and never the account, a CLI
  path, a sign-in command, a config folder or an address
  (`server/routes/instances.ts:76-83`, `:133`;
  `server/request-auth.ts:349-350`). One DTO type for each projection, so
  the compiler stops a member from getting an admin field. Before the fix,
  a member got 403, so the window never offered a steer to a member.
- **P784 (plan, step 9, `bot-engine::acp`). An adapter whose
  `authenticate` clears the login asks the CLI first, on every path.** A
  capability flag `authenticate_clears_login`. When it is set, each path
  that sends `authenticate` (the turn, a one-shot, the model discovery)
  first reads the status of the CLI and sends nothing when the CLI is
  signed in.
  - **Overtaken by v0.1.195, in its evidence:** the Cursor ACP engine is
    removed in v0.1.194, and the field has no user now. See the section "New proposals from the update to `26a102f16` (v0.1.195)".
  - **Problem in the reference:** the release v0.1.186 says that Cursor
    "no longer clears its own sign-in when a session starts" (commit
    `73f557e06`). The check is only in the turn handshake
    (`server/drivers/acp/core.ts:1086-1089`). The memory one-shot passes
    `pickAuthMethod` with no check (`:1454`), and `runAcpOneShot` sends
    `authenticate` when a method is picked
    (`server/drivers/acp/background-text.ts:217-220`). The commit message
    says that the one-shot "gets the same gate", but the code does not. So
    a Cursor one-shot with no key can still delete the stored login.
    Inferred, not tested. The release problem: "Sign-in to an engine, and
    engine CLIs that change" (v0.1.177, v0.1.178, v0.1.186).
- **P785 (plan, step 9, `bot-engine::acp`). An adapter can put a key in
  the `authenticate` request, and the native log never holds it.** Follows
  the reference (commits `e1f1140f6`, `ae38437b7`, v0.1.186). An adapter
  gives an optional `auth_meta` from its own key variable (Devin:
  `WINDSURF_API_KEY` as `{api_key}`, `server/drivers/acp/devin.ts:48-58`).
  The key goes only into `authenticate._meta`, never into argv or events.
  The native log writes `[redacted]` in place of `_meta`
  (`server/drivers/acp/tool-log.ts:41-44`). Model discovery authenticates
  before `session/new` too (`server/drivers/acp/custom-model-catalog.ts:230-236`).
  - Security invariant (`AGENTS.md`: "Never log or persist secrets"). A
    test writes the native log and checks that the key is not in it.
- **P786 (plan, step 9). Model discovery has a limit for each adapter and
  one more try before a static list.** Follows the reference (v0.1.186):
  Cursor has 20 s for its discovery request
  (`server/drivers/acp/cursor.ts:368`, commit `30a835bb3`), and Codex reads
  its catalog a second time before the static list
  (`server/drivers/codex-catalog.ts:425-428`, commit `521d09ac5`). Before
  the Cursor fix, a cold start fell to the static list and kept it as
  confirmed for six hours (commit message). A static fallback is never
  stored as confirmed: Codex marks it unconfirmed (`:428`). Nobody checked
  if the Cursor fallback is still stored as confirmed after a timeout of
  20 s.
  - **Overtaken by v0.1.195, in part:** the Cursor half is removed code.
    The Codex half stands. See the section "New proposals from the update to `26a102f16` (v0.1.195)".
  - **New facts (v0.1.190):** ModelGo and GLM now ask for their list again
    after a failed first read (`server/drivers/modelgo.ts:100-117`;
    `server/drivers/openai-compat.ts:430-434`, commits `98c3dce01`,
    `476cee552`). See P1023.
- **P787 (plan, steps 5 and 9, the schema fit). A compacted tool schema
  keeps an `items` type on each array.** Follows the reference (commits
  `08fc34c51`, `b66e84ee3`, v0.1.186). The item type is the type of the
  item only. A tuple, a missing, cyclic, unknown or ambiguous item becomes
  `{type: "string"}`. The walk of `$ref` and `anyOf` has a limit of 8 hops
  and 4,096 visits (`server/tool-schema-profile.ts:240-292`;
  `server/tool-list-budget.ts:102-114`). Gemini refuses an array property
  with no `items`. The reference repaired this release problem: "The size
  of the tool list of one turn" (v0.1.186, "compacted tool lists keep every
  list field's item type").
  - **New facts (v0.1.190):** the reference now gives `items` to each
    Gemini-profile schema, also one that fits, and on the session share
    path too. It first removes annotations and `x-*` keys and puts local
    `$ref`s in place (`server/tool-schema-profile.ts:276-286`, `:342-357`;
    `server/tool-list-budget.ts:154-161`; commits `6d28d7a72`, `8ad9b18ed`,
    `dcb1fdc11`). So "a compacted tool schema" in the title is too narrow.
    P1007 makes one fit for each profile.
- **P788 (plan, later, the Claude adapter). The context size of a model
  comes from the model catalog, not from a match of the whole id.**
  - **Problem in the reference:** until v0.1.186 a gateway name of Claude
    Opus 5.5 (1M), such as `us.anthropic.claude-opus-5-5[1m]`, compacted
    at 200,000 tokens, near 167k, because the code compared the whole id
    (commit `c4a3e3165`). Now a regular expression accepts a prefix that
    ends in `/` or `.` (`server/drivers/claude.ts:189`, `:194`). Another
    model with 1M has the same risk. Judgment call: no row of section 5 of
    `changelog.md` names it.
  - **New facts (v0.1.190):** the reference now does a part of this. The
    window that a Claude gateway reports for a model goes into the catalog,
    and the meter and the server fold read it first
    (`server/drivers/claude-model-extras.ts:61-68`;
    `server/context-budget.ts:8-14`; commit `197661372`). The native
    `--autocompact` window still comes from the id pattern
    (`server/drivers/claude.ts:183-194`, `:927-928`). P1013 extends this
    proposal, and P1024 follows the reference for the list.

## Cited lines at `e1cc6a290`

The proposals above cite the reference at `140172d88`, unless a line gives
`e1cc6a290`. The code of these cites moved by `e1cc6a290`. The new lines
have the same code, unless the row says that the code changed. A script
compared each cited block at `140172d88` with the file at `e1cc6a290` and
found the one place where the same block is now. The cites that this table
does not name have the same lines at `e1cc6a290`, or their path was not
found at `140172d88`.

| Cite at `140172d88` | Line at `e1cc6a290` |
|---|---|
| `server/harness/registry.ts:96-114` | `:95-113` |
| `server/routes/instances.ts:577-579` | `:593-595` |
| `server/routes/instances.ts:180-184` | `:194-198` |
| `server/routes/instances.ts:540-550` | `:556-566` |
| `server/drivers/device-auth.ts:15-16` | `:16-17` |
| `server/routes/instances.ts:82-91` | `:94-103` |
| `server/drivers/device-auth.ts:137-141` | `:140-144` (each `finish` call now also gives a reason code) |
| `server/provider-auth-sessions.ts:41` | `:83` (the new flow; see P503) |
| `server/index.ts:9350` | `:9358` |
| `src/locales/en.json:4205-4206` | `:4223-4224` |
| `server/routes/status.ts:146-181` | `:149-184` |
| `server/harness/registry.ts:137` | `:136` |
| `server/routes/instances.ts:447` | `:463` |
| `src/components/DeviceSignIn.tsx:21-28` | `:37-44` |
| `server/drivers/openai-compat.ts:205-216` | `:206-217` |
| `server/drivers/codex-device-auth.ts:12-23` | `:12-23` (the texts changed, see P503 and section 3.8 of the research file) |
| `server/drivers/device-auth.ts:144-147` | `:147-150` (the login exit now also gives a reason code) |
| `server/drivers/device-auth.ts:373-386` | `:381-394` |

## New proposals from the update to `238f2c67e` (v0.1.187)

The main session gives these proposals their P-numbers. Each line in this
section is at `238f2c67e`.

- **P894 (plan, step 3.2 `DriverError`, and each later CLI adapter). An
  engine process that exits before its result gives a typed error with
  its exit code or its signal.** Follows the reference (commits
  `e13241a68`, `d781994b3`, after v0.1.186). The Claude driver passes
  `code` and `signal` of the `close` event and writes "claude exited
  <code or signal> before result", with the last 300 characters of stderr
  (`server/drivers/claude.ts:1580`, `:1599`, `:1608`, `:1708-1709`).
  Before, a signal exit said "exited null". In Rust, `ExitStatus::code()`
  is `None` for a signal, and `ExitStatusExt::signal()` gives it on Unix.
  A variant such as `ExitedBeforeResult { code: Option<i32>, signal:
  Option<i32>, stderr_tail: String }` keeps both, and the message shows
  the one that is set.
  - The retry verdict reads the same text that the person sees
    (`server/drivers/claude.ts:1609`). `e13241a68` changed it to read all
    of stderr, and `d781994b3` put back the text in the same release.
    With no pattern match the verdict is `terminal_exit`, and the turn is
    sent again only when it ended before the turn started
    (`server/drivers/retry.ts:195-206`, `:222-226`).
  - Inferred, not tested: the comment "A signal kill (negative code) is
    never retried" (`server/drivers/retry.ts:189-190`, `:197`) expects a
    negative code, but Node gives `code === null` for a signal. The result
    is the same (no resend) in most cases, because the signal name
    matches no transient pattern. This holds only when the last 300
    characters of stderr also match no pattern: a tail with "timed out" or
    "429" is transient. Our type has no negative code, so a test can check
    that a signal exit with an empty stderr is never sent again.
  - Choice: the verdict reads the error text (the reference), or all of
    stderr. The text keeps the verdict and the message the same. All of
    stderr can find a pattern that the 300-character tail cuts off.
- **P895 (plan, step 9 and the Codex adapter, with P504). Codex turns of
  our server never write in the person's Codex history, from the first
  Codex turn.** Follows the reference as it is now. Each turn runs in a
  server-owned `CODEX_HOME`, and the chat entries (`sessions`,
  `archived_sessions`, the SQLite files, `history.jsonl`,
  `session_index.jsonl`) are never linked from the person's home
  (`server/drivers/codex-shared-home.ts:1-5`, `:18-22`). A contract test
  of the adapter checks that a turn adds no file under the person's
  `sessions` folder. Our docs page of the Codex engine says where the
  server keeps its Codex chats.
  - Why this is a proposal: the reference added the isolation late, and it
    cannot remove what came before. The docs page says that chats titled
    "Context from <product>..." "may be from an older <product> setup",
    that the isolation "applies to new sessions", and that there is "no
    bulk cleanup tool". The person must check and archive each chat by
    hand (`apps/docs/content/docs/providers/troubleshooting.mdx:37-46`,
    commit `d6d8785aa`). The release note of v0.1.181 says: "Codex: group
    chats no longer fill your Codex history." Inferred from these two
    texts: older versions kept some server sessions in the person's own
    Codex home. If we have the isolation in the first Codex adapter, no
    such chat ever comes, and we need no archive guide.
  - Judgment call: no row of section 5 of `changelog.md` names it. The
    nearest row is "The person's own engine config reaches the bots"
    (v0.1.104, v0.1.170, v0.1.175), which is the other direction.
  - **New facts (v0.1.190):** the reference has a fallback that the person
    does not see. On Windows with no Developer Mode, each Codex turn on the
    person's own login writes in the person's Codex history, and only the
    server log says so (`server/drivers/codex-shared-home.ts:155-159`;
    `server/drivers/codex.ts:435`; commits `9a8edf9b2`, `19250eabb`). This
    proposal needs a rule for a link that fails: P1008.

**Cited lines at `238f2c67e`.** The proposals above cite the reference
at `140172d88` or `e1cc6a290`. The range to `238f2c67e` adds or removes
lines above some cites. The code of each row is the same at the new line.
A script mapped each line through the diff hunks, and the reader compared
the text of each line at both commits.

| Cite | Line at `238f2c67e` |
|---|---|
| `server/bot-box/plan.ts:204` (P502) | `:205` (commit `7af1a66f3` also stops the bind of `/opt` and `/var/lib` in whole, `:211-215`, `:242`; this does not change P502) |
| `server/bot-box/plan.ts:255-265` (P502) | `:261-271` |
| `server/bot-box/plan.ts:303-309` (P502) | `:309-315` |
| `server/index.ts:9350` (P503; `:9358` at `e1cc6a290`) | `:9355` |
| `server/index.ts:11892` (P503) | `:11889` (`:11897` at `e1cc6a290`; the table above does not name it) |
| `server/index.ts:15115` (P503) | `:15072` (`:15079` at `e1cc6a290`; the table above does not name it) |
| `server/index.ts:1356` (P782, at `e1cc6a290`) | `:1357` |
| `server/request-auth.ts:349-350` (P783, at `e1cc6a290`) | `:356-357` |
| `src/locales/en.json:4205-4206` (`:4223-4224` at `e1cc6a290`) | `:4251-4252` |
| `src/components/settings/pages/PlacePages.tsx:133` | `:135` (still the only mount, and it passes `simple`) |

## New proposals from the update to `fa1a92378` (after v0.1.187)

The main session gives these proposals their P-numbers. Each line in this
section is at `fa1a92378`, unless a line gives `238f2c67e`.

- **P964 (plan, step 9, with P68 and P478). Each engine CLI starts through
  our one process runner, and the runner never starts a command
  interpreter.** Follows the reference as it is now: the Muse Code driver
  gives its CLI and its arguments to the shared launcher
  (`server/drivers/muse-code.ts:287-293`, commit `83d9c9c67`). On Windows
  the launcher resolves an npm `.cmd` shim to `node <script>`, an `.exe`
  target or a Node shebang target, and never uses a shell
  (`server/env-path.ts:240-243`, `:380-420`, `:446-458`).
  - **Problem in the reference:** up to v0.1.187 the Muse Code driver ran
    `cmd.exe /d /c <cli> <args>` on Windows
    (`238f2c67e:server/drivers/muse-code.ts:287-290`). The engine's own
    arguments (model ids, prompts, paths that the model chose) went on a
    command line that the shell reads, so a `&` in one of them started a
    second command (commit message of `83d9c9c67`). The release problems:
    "Process control on Windows" (v0.1.129: ".cmd wrappers" did not
    start) and "A secret or an access right in the wrong place".
  - **Why Rust needs its own rule:** the reference keeps an unknown shim
    as the `.cmd` file (`server/env-path.ts:242-243`, `:453`). In Node
    that file then does not start, because Node refuses to start a `.cmd`
    with no shell (CVE-2024-27980, `server/env-path.ts:240`). In Rust the
    same file starts through the shell: `std::process::Command` gives a
    `.bat` file to `CreateProcessW`, which runs it as `cmd.exe /c`. Rust
    escapes the arguments by `cmd.exe` rules, and gives an error at spawn
    for a character that it cannot escape. The docs also say that the set
    of such characters can change between releases, and that this
    behaviour "should not be relied upon" (the `std::process` docs, "Batch
    file special handling", Rust 1.94.1). The reference names the same
    fact for its browser tool (`server/browser/chrome/wrapper.ts:3`). So
    our runner resolves a shim as the reference does, and refuses a `.cmd`
    or `.bat` that it cannot resolve with a typed error. It never gives a
    batch file to `Command::new`.
  - A test on Windows starts a fake npm shim with an argument that holds
    `&`, and checks that the target gets the argument as one value. A
    lint or a test checks that no engine code builds a `cmd.exe /c` or a
    `sh -c` line.
- **P963 (plan, step 9, with P786). A model list carries its own
  "confirmed" mark as a field, saved with it.** The type of a read result
  is `ModelList { models, confirmed: bool }`, or an enum `Confirmed` and
  `StandIn`. Each copy or merge keeps the field, because it is part of the
  value. The saved file has the field.
  - **Problem in the reference:** the mark is a `WeakSet` of list objects,
    and the save looks the object up by identity
    (`server/startup-model-catalog.ts:85-89`, `:126` at `68e42e6e61`). A
    copy loses the
    mark. Commit `b86489f07` marked the partial list and returned a copy,
    and `e4a8ebbca` corrected that one place
    (`server/drivers/acp/opencode-go.ts:272-274`). But the OpenCode driver
    gives the list through `mergeLocalInject`, which returns a new object
    outside vitest (`opencode-go.ts:799-800`;
    `server/drivers/local-inject.ts:416`, `:418`), and the ACP core saves
    that object (`server/drivers/acp/model-catalog.ts:38-53`). So the
    merged list is saved as confirmed, and the next start in 6 hours does
    not read it again (`server/startup-model-catalog.ts:15`, `:224-225` at
    `68e42e6e61`). Since v0.1.196 (`cb418fb010`) a model config file newer than
    the list also starts a new read (`:225`). The problem stays for an
    engine with no such file change.
    Inferred, not tested: the test runs under vitest, where
    `mergeLocalInject` returns the same object
    (`server/drivers/acp/opencode-go.test.ts:820-847`).
  - Judgment call: no row of section 5 of `changelog.md` names it. The
    same kind of problem came in v0.1.186: a Cursor fallback list was kept
    as confirmed for 6 hours (commit `30a835bb3`, see P786).
  - P963 of [`acp-engine-details.md`](acp-engine-details.md) is the same
    proposal, with the rule for a partial read. It has one number in both
    files.
  - **New facts (v0.1.190):** the GLM retry of `476cee552` decides that the
    first list failed by object identity (`catalog !== seeded`,
    `server/drivers/openai-compat.ts:432`). A configured model makes the
    catalog a new object from the start (`:249-258`), so then a failed first
    list is not asked for again. Inferred, not tested. A `confirmed` field
    decides it directly. See P1023.
- **P965 (new facts for P507, step 9). The failover record follows a fresh
  usage read by a capability flag, not by the driver name.** Commit
  `58a080607` ends the wait of a conversation that moved to its backup
  when a fresh usage read shows that the limit ended early
  (`server/limit-resets.ts:272-277`; `server/limit-failover.ts:143-154`).
  The composition root connects this only when
  `registry.get(engine)?.driverKind === "codex"` (`server/index.ts:8633`).
  The clock releases a hold for every usage meter except the Antigravity
  one (`server/limit-resets.ts:25-26`, `:272`), so another meter engine,
  such as OpenCode (`:174`), keeps the old wait. In our design the driver
  gives a flag such as `usage_read_ends_hold`, and the runtime uses only
  the flag. This answers no release problem directly. It is the rule of
  `AGENTS.md`, as P507 is. The group of
  [`recovery-and-pausing.md`](recovery-and-pausing.md) owns the failover
  itself, in P967 of that plan file.
- **P962 (new facts for P18, step 9). A file outside the data folder that
  holds a key is written private too, and its mode is set again on each
  start of the engine.** Follows the reference as it is now: Droid,
  Hermes and OpenCode write the provider key into their own config file
  with mode 0600, and `chmod` an existing file (commit `9d238a0a2`;
  `server/drivers/acp/droid.ts:46-53`;
  `server/drivers/acp/hermes.ts:86-93`;
  `server/drivers/acp/opencode-go.ts:456-461`). P18 covers only the data
  folder.
  - **Problem in the reference:** up to v0.1.187 these files had the
    default mode. Now the mode is set only when the driver writes. Droid
    writes only for a new custom model or an entry with no id
    (`droid.ts:80-97`), and Hermes only when the text changes
    (`hermes.ts:88`). So a file that an older version wrote with the same
    entry keeps its old mode. The files are in the person's home
    (`droid.ts:66-68`, `hermes.ts:76-78`, `opencode-go.ts:412-414`), so
    the `secret-modes` check of the data doctor does not see them. The
    release problem: "A secret or an access right in the wrong place".
  - P962 of [`acp-engine-details.md`](acp-engine-details.md) is the same
    proposal, with the detail of each engine. It has one number in both
    files.
- **P966 (plan, step 7, with P507). An engine with no shell and no files of
  its own says so in its settings, from its capability flags.** Follows
  the reference: the "More servers" part of the OpenAI-compatible key row
  says "Bots on this engine have no terminal and no files of their own. To
  keep them while using a gateway, add it as a Claude or Codex custom
  endpoint instead." (`src/components/OpenAiCompatServers.tsx:139`;
  `src/locales/en.json:7731`; commits `f834ec389`, `4224ae1f1`). The
  reference shows the line by where it is on the page. Ours shows it when
  the driver has no shell flag, so the chat driver of step 5 gets it with
  no check by name. The flag part answers no release problem. It is the
  rule of `AGENTS.md`, as P507 is. The text uses one term: "files of their own", not
  "workspace files". The docs page of the reference still says "workspace
  files" (`apps/docs/content/docs/providers/gateway.mdx:15`), so our docs
  page uses the same term as the window.

## New proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line in this
section is at `54a74441f`.

- **P992 (plan, later step for the cloud computers, with P19). A provider
  token is never in the start environment of our server.** The desktop
  gives a provider connection to the server over its private channel after
  the start, or the server reads it from the keychain (P19). A test starts
  the server with a saved connection and checks that its environment has
  no token.
  - **Problem in the reference:** the packaged desktop puts the whole Boat
    sign-in document (the refresh token and the access token) in the
    environment of the server as `OMB_BOAT_SIGN_IN`
    (`electron/main.mjs:1122`). The server reads it one time and deletes it
    from `process.env` (`server/boat-sign-in-store.ts:40-43`). So no child
    inherits it, but the start environment of the server process still
    holds both tokens. On Linux, a process of the same user can read it in
    `/proc/<pid>/environ`. Not verified for macOS and Windows. The same
    private port already serves reads (`server/boat-sign-in-store.ts:76-80`).
    The environment is used only because the constructor reads the store
    synchronously (`server/boat-sign-in.ts:55-56`, `:183`). The pasted key
    `BOX_TOKEN` takes the same path. The release problem: "A secret or an
    access right in the wrong place" (v0.1.19, v0.1.92 "Cloud secrets over
    a pipe, not the environment", v0.1.101).
- **P993 (plan, steps 6 and 7, with P19 and P40). A secret header value is
  stored where the keys are stored.** It has the `Secret` type, it goes to
  the keychain (P19), and the window can write it but never read it (see
  [`write-only-secrets.md`](write-only-secrets.md)). It is never plain text
  in the config file.
  - **Problem in the reference:** the workspace OpenAI-compatible key can
    be in the encrypted store of the desktop
    (`server/credential-env.ts:63-66`; `server/routes/config.ts:608-640`).
    But a secret custom header of the same server is plain text in the
    instance entry of `config.json` (mode 0600, `server/config.ts:954`). It
    is not in `syncCredentialEnv` (`server/config.ts:738-763`) and not in
    the list of the encrypted store. So a person who keeps keys in the OS
    store still has a gateway token in plain text on the disk. The release
    problem: "A secret or an access right in the wrong place" (v0.1.19,
    v0.1.92, v0.1.101), added again in v0.1.190 (commit `62f14341f`).
- **P996 (plan, later step for the cloud computers). The account
  check and the credential swap of a provider sign-in are one runtime
  transition.** The runtime writes one row and its event in one
  transaction (`AGENTS.md`). It holds the transition from the check to the
  committed save. An operation of a cloud computer that starts in between
  gets a typed `Busy` refusal.
  - **Problem in the reference:** the account check of a Boat sign-in
    holds the "box" transition only while the check runs
    (`server/boat-sign-in-host.ts:69-79`, released at `:77`). The read of
    the account and the swap of the credential come after it
    (`server/boat-sign-in.ts:340`, `:346-357`). So an operation of a cloud
    computer can start between the check and the swap, and then run on an
    account that the check did not cover. Inferred, not tested. The path of
    a pasted key holds "box" from the check to the save
    (`server/routes/config.ts:312-326`, released at `:771`). The release
    problem: "'Busy' and races between bots" (v0.1.21 "a renewable lease
    with an expiry rather than a flag", v0.1.81).
- **P1001 (plan, steps 5 and 6, with P508). A secret goes only to the origin
  it was entered for, for each instance.** Each key and each secret header
  keeps the origin of the address where the person entered it. A request to
  another origin leaves the secret out and gives a typed refusal that names
  the address.
  - **Problem in the reference:** only an added server drops its secret
    headers when its origin changes (`server/openai-compat-endpoints.ts:92-94`).
    `stripSensitiveCustomHeaders` has one caller,
    `server/openai-compat-endpoints.ts:93`. The built-in OpenAI-compatible
    instance takes its address from the workspace URL
    (`server/config.ts:1146`, `:1156`). So a change of the workspace URL in
    Settings keeps the secret headers of that instance, and the next
    request sends them to the new host. The workspace key goes there too.
    Inferred from the code, not tested. The release problem: "A secret or
    an access right in the wrong place" (v0.1.19, v0.1.92, v0.1.101).
- **P1002 (plan, later step for `doctor`, with P514 and P962). The list of
  private files of the doctor comes from the store types.** Each store that
  writes a secret file states it in its type, for example a `SecretFile`
  path type. The doctor reads its list from that registry. A test writes
  each store and checks that each file it made is in the list.
  - **Problem in the reference:** the list `SECRET_FILES` is a list by
    hand (`server/doctor/checks/secret-modes.ts:10-18`). New secret files
    reach it late. The Vault files and `mcp-oauth.json` came only with
    `9439adb87` (after v0.1.187), and `boat-sign-in.json` came with the
    Boat sign-in itself in `2576853d6` (v0.1.190). Until then the doctor
    did not check the mode of those files. The test names the Vault files
    and `mcp-oauth.json` (`server/doctor/checks/secret-modes.test.ts:27-35`),
    but no test names `boat-sign-in.json`.
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.19, v0.1.92, v0.1.101).
- **P1007 (plan, steps 5 and 9, with P787). One `fit_schema(profile,
  schema)` for each engine profile, at the one place where a tool list
  leaves for an engine.** A property test checks that each output is valid
  for the profile: for Gemini, no `x-*` key, no `$ref` that is not
  resolved, and `items` on each array.
  - **Problem in the reference:** the Gemini fixes came one path at a
    time: compaction (v0.1.186, `08fc34c51`), a schema that fits
    (`8ad9b18ed`), the session share path (`dcb1fdc11`), and the `x-*`
    keys and local refs (`6d28d7a72`), all of v0.1.190. The same `items`
    fill is in two places (`server/tool-schema-profile.ts:276-286`;
    `server/tool-list-budget.ts:98-111`). Each gap made a tool fail with no
    refusal, or failed the whole turn: the CLIs drop a tool with an `x-*`
    key or a local `$ref` from their call registry
    (`server/tool-schema-profile.ts:342-347`), and Gemini refuses an array
    with no `items`. The release problems: "The size of the tool list of
    one turn" (v0.1.182 "so none go missing", v0.1.186) and "Sign-in to an
    engine, and engine CLIs that change" (v0.1.101, v0.1.178).
- **P1008 (plan, step 9 and the Codex adapter, with P895). The Codex home
  placement is a typed value.** The adapter returns `Isolated`, `Person`
  or `Unlinked`. The window shows `Unlinked` one time on the account page,
  with the fix (Developer Mode on Windows). It never goes into the text of
  a turn.
  - **Problem in the reference:** on Windows with no Developer Mode the
    login of the person cannot be linked, so each Codex turn on the
    person's own login writes in the person's Codex and ChatGPT history.
    The driver ignores the placement (`server/drivers/codex.ts:435`). The
    only trace is a line of the server log
    (`server/drivers/codex-shared-home.ts:155-159`). The person cannot find
    out why. The reference first said it in each chat (`9a8edf9b2`), then
    removed it as noise (`19250eabb`), both in v0.1.190. The release
    problems: "Process control on Windows" (v0.1.57, v0.1.140) and "A
    feature added, then removed or reversed" (section 6).
- **P1011 (plan, step 5). One request builder for each request to an
  endpoint.** `bot-engine` builds each outbound request from one value
  `Endpoint { base_url, key, headers }`. A test checks that each route
  (chat, model list, probes) sends the same headers.
  - **Problem in the reference:** the chat request sends the custom headers
    (`server/drivers/openai-chat.ts:245-249`). The model list
    (`server/drivers/openai-compat.ts:342-343`), the native list of LM
    Studio (`:315-316`), the context probe (`:382`), the liveness probe
    (`server/drivers/openai-chat.ts:196`) and the list check after a change
    of URL (`server/openai-compat-endpoints.ts:102-103`) send only
    `authorization`. So a gateway that needs a header on each route gives
    no model list, and the person sees no models for a server that works.
    Inferred, not tested. Judgment call: no row of section 5 of
    `changelog.md` names it.
- **P1012 (plan, step 5). A helper call does not fail on a header that only
  a turn can fill.** The rule of a header says for each variable which
  kinds of call it applies to. The settings check refuses a required turn
  variable unless the person picks "turns only".
  - **Problem in the reference:** a new header row is required when the
    person does not change it (`src/components/OpenAiCompatCustomHeaders.tsx:54`;
    `server/drivers/openai-compat-headers.ts:168`). A helper call
    (`generateText`) gives only `threadId` (when the caller passes it) and
    `providerInstanceId` (`server/drivers/openai-chat.ts:937`). A required
    header with a missing variable throws `CustomHeaderError`
    (`server/drivers/openai-compat-headers.ts:259-264`). So a required
    `{turnId}` or `{botId}` header makes each helper call on that engine
    (titles, compaction, summaries) fail before it sends. The person sees
    missing titles, not a reason. Inferred from the code. The test checks
    the throw for `{threadId}` (`server/drivers/openai-compat.test.ts:1493-1496`).
    Judgment call: no row of section 5 of `changelog.md` names it.
- **P1013 (plan, later, the Claude adapter, extends P788). The native
  compaction window comes from the catalog window.** When the catalog
  window is in the range that the CLI accepts (100,000 to 1,000,000, a
  vendor limit, `server/drivers/claude.ts:183-184`), the adapter passes the
  window less a margin. Below 100,000 the adapter gives a typed case
  `NativeCompactionUnusable`, and the server fold is the only compaction
  for that model.
  - **Problem in the reference:** the window that a gateway reports
    reaches the meter and the server fold (`server/context-budget.ts:8-14`),
    but not `--autocompact` (`server/drivers/claude.ts:927-928`).
    `autoCompactWindow` reads only an env value and the Opus 1M id
    pattern, else 200,000, and clamps the value to 100,000 to 1,000,000
    (`:183-194`). So a gateway model with a window of 64,000 still gets
    `--autocompact 200000`, and Claude Code does not compact before the
    provider refuses. Only the server fold guards it
    (`server/host/conversation-compaction.ts:20-23`). A model with 1M that
    is not Opus compacts at 200,000, while the meter counts against 1M.
    Inferred from the code, not tested. Judgment call: the nearest row of
    section 5 is "Usage and cost numbers corrected".
- **P1014 (plan, later step for the cloud computers). A disconnect writes
  the signed-out state first, then revokes.** The runtime commits the
  signed-out row and its event, then revokes with the token that it holds
  in memory. A failed revoke is reported to the person, not hidden.
  - **Problem in the reference:** `signOut` revokes the refresh token at
    Boat first (`server/boat-sign-in.ts:580`), then saves `null` (`:581`).
    A throw at `:581` leaves `this.document` set. The route answers 503,
    but the revoked tokens stay saved and in memory, and the status still
    says "connected" until a call of Boat fails. Inferred, not tested.
    Judgment call: the nearest row of section 5 is "State lost at a restart
    or a crash".
- **P1019 (plan, later step for the cloud computers, with P503). Follows the
  reference: the sign-in to a provider account.**
  - The flow: PKCE with S256, a `state` of 32 bytes compared in constant
    time and spent before the exchange, a life of 10 minutes, a loopback
    redirect on fixed registered ports with a check of `Host`, and a fixed
    HTML answer with `no-store` and the CSP `default-src 'none'`, GET only,
    never a redirect (`server/boat-sign-in.ts:265-308`;
    `server/boat-sign-in-host.ts:49-56`, `:95-104`).
  - The renewal: one renewal at a time, the save before the new access
    token goes out, one repeat of a lost answer inside the repeat window
    of the provider, `invalid_grant` ends in "sign in again" and never
    tries again, and a pause of 15 s after a failure, while a token that is
    still valid is used (`server/boat-sign-in.ts:476-552`). In Rust: one
    `tokio::sync::Mutex` or one shared future for each connection, and the
    store write returns before the token leaves the module.
  - The scopes: each call of the provider maps to its scope. A call whose
    scope was not granted does not go, and the person reads which
    permission is missing (`server/boat-sign-in.ts:138-161`;
    `server/boat-call.ts:14-29`, `:78-80`). This is a capability set on the
    connection, not a check of the provider name.
  - "The one set last" between a pasted key and a sign-in is the
    credential in use, recorded in the stored connection
    (`server/boat-sign-in.ts:45-46`, `:554-565`).
  - The status for a client session has no account
    (`server/index.ts:11623`). Our status type for the client scope has no
    account field at all.
  - Better, from P503: a timer of the core ends a flow at its expiry. The
    reference checks the expiry only when a status read or a callback
    reads the flow (`server/boat-sign-in.ts:241`, `:301`).
- **P1020 (plan, steps 5 and 7). Follows the reference: the rules of custom
  request headers.** HTTP token names of 1 to 128 characters, the 16
  protected names (`server/drivers/openai-compat-headers.ts:68-85`), no
  control character and no character above U+00FF, at most 2048
  characters and 32 headers, the four variables `{threadId}`, `{botId}`,
  `{turnId}` and `{providerInstanceId}`, `keepExisting` for a saved secret,
  a summary with no secret value, no redirect when a header is sent, and
  no retry on a header error (`server/drivers/openai-chat.ts:248`, `:660`).
  Our `Secret` type refuses fewer than 8 characters, so the rule of
  `:171-175` is in the type and not in three places
  (`server/drivers/openai-chat.ts:467`;
  `server/drivers/openai-compat-headers.ts:283`, `:288`). The example
  placeholder is a neutral name such as `X-Thread-Id`.
- **P1023 (plan, step 9, with P963 and P786). Follows the reference: a model
  list that failed is asked for again while it is empty.** One request at
  a time. Each status read asks again while no model is listed and a key
  exists (`server/drivers/modelgo.ts:100-103`, `:114-117`). For a provider
  with no seed list, the refresh after an add waits for the first read and
  reads again when it failed (`server/drivers/openai-compat.ts:430-434`).
  With P963, "failed" is a field of the list. The reference decides it by
  object identity (`catalog !== seeded`, `:432`), and a configured model
  makes a new object from the start (`:249-258`).
- **P1024 (plan, later, the gateway, with P788). Follows the reference: the
  model list of a gateway keeps the window that it reports for each
  model.** The window is the smallest of the known fields
  (`server/drivers/openai-compat.ts:133-145`). A saved window is dropped
  when the endpoint no longer lists its model
  (`server/drivers/claude-model-extras.ts:70-76`) and when the address
  changes (`server/claude-endpoints.ts:193-194`). Our model list type has
  an optional window field.
- **P1028 (plan, step 7, `bot-desktop`). Follows the reference: one input
  method guard for each field that saves or sends on Enter.** While an
  input method composes (`isComposing` or key code 229), Enter does
  nothing (`src/components/keys/KeyRow.tsx:315-328`;
  `src/lib/send-key.ts:22-24`). Our TypeScript desktop has one helper for
  this, and each field of that kind uses it.

**Cited lines at `54a74441f`.** The proposals above cite the reference at
older commits. The range to `54a74441f` moves these cites. The code of
each row is the same at the new line:

| Cite | Line at `54a74441f` |
|---|---|
| `server/request-auth.ts:349-350` (P783; `:356-357` at `238f2c67e`) | `:357-358` |
| `server/index.ts:8633` (P965) | `:8637` |
| `server/drivers/openai-compat.ts:205-216` (P508; `:206-217` at `e1cc6a290`) | `:227-237` |
| `server/drivers/codex-shared-home.ts:145-158` (P504) | `:149-168` |
| `server/tool-schema-profile.ts:240-292` (P787) | `:240-286` |
| `server/tool-list-budget.ts:102-114` (P787) | `:117-129` |
| `server/drivers/local-inject.ts:416`, `:418` (P963) | `:446`, `:448` |
| `src/components/OpenAiCompatServers.tsx:139` (P966) | `:145` |
| `src/locales/en.json:7731` (P966) | `:7793` |

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the commits of batch 19 that this group owns, from
`b73c43d5e` to `eb9059671` (2026-12-03, the tag v0.1.193). The range from
`54a74441f` to `b73c43d5e` is not read for this file. Each line in this
section is at `eb9059671`.

- **P1319 (plan, accounts step). A one-time repair of the config moves each
  reference of an engine id, and writes its marker in the same
  transaction.** The runtime has one function that renames an engine id in
  the bots, the tasks, the resume points, the backup lists, the default
  model and the recovery backup. It writes all rows, their events and the
  marker of the repair in one transaction (the rule of `AGENTS.md`).
  - **Problem in the reference:** a save of a provider setting wrote the
    built-in ChatGPT plan entry without `authMode`, so it ran as a second
    copy of the first Codex login (`server/chatgpt-plan-migration.ts:1-7`).
    The repair moves the bots with `store.renameInstances`
    (`server/chatgpt-plan-migration.ts:52`), which does not move the
    backup list `bot.fallback` (`server/store.ts:1653-1683`; compare
    `retireInstances`, `:1710-1713`). So a backup that names `chatgpt`
    stays and now needs the plan's own sign-in. No test names it. It
    writes `bots.json` first and the config with the marker after
    (`:52`, `:63`). Inferred from the code, not tested. The release
    problem: "Sign-in to an engine, and engine CLIs that change". Five
    commits in two days fixed it (`63ef2d9997`, `96309a78a4`,
    `9244311672`, `8b985987ad`, `8e77a75b76`). No read failed. Judgment
    call: the other nearest row of section 5 is "A file written over after
    a failed read", because a save wrote an entry from a partial view.
  - Our config entries are typed. A save writes the whole typed entry, so
    a field cannot drop out of one kind of entry (P501).
- **P1320 (plan, accounts step, with P502). A sign-in folder of the team is
  bound only into the box of the engine that owns it.** The engine homes
  give each sign-in file and folder its engine kind. The box plan binds
  only those of the engine that the box runs, also on a Team Cloud.
  - **Problem in the reference:** on a Team Cloud where the team has a
    Kimi folder, commit `cd3cb098f4` links the Kimi `credentials` and
    `oauth` folders of each audience to the team's folders. With no team
    folder, nothing is linked (`server/engine-homes/sign-ins.ts:111-114`).
    The box binds each linked folder read-write
    (`server/engine-homes/layout.ts:64-68`; `server/bot-box/plan.ts:326-328`).
    The `drivers` field of each entry is used only on the path of the
    server's `HOME` (`server/engine-homes/layout.ts:48-49`;
    `server/bot-box/sign-in-masks.ts:37`). On a Team Cloud the box binds
    the shared files of every engine (`server/bot-box/plan.ts:322-325`),
    and now also the Kimi folders. So a box of a Codex bot can make or
    replace files in the team's Kimi sign-in folder. The gap of the files
    was there before. The commit makes it wider. Inferred from the code,
    not tested. The release problem: "A secret or an access right in the
    wrong place" (v0.1.19, v0.1.92, v0.1.101).
  - Follows the reference: a folder link, not a copy, for an engine that
    renames a refresh into place. A revoked sign-in never replaces the
    team's sign-in (`server/engine-homes/sign-ins.ts:48-63`, `:106-135`).
- **P1330, second part (plan, step 9, with P507 and P965). The backup rule at a usage
  limit reads typed billing facts, not sets of driver names.** This is the
  same proposal as P1330 of [`recovery-and-pausing.md`](recovery-and-pausing.md), so it gets one
  P-number. This part adds the account side. Each engine
  entry has a billing kind (`Subscription` or `PerUse`) from its access
  and its keys, and the driver gives a flag `one_account_per_person`. The
  rule: never the same entry. Another sign-in of the same subscription
  only when one side is `PerUse`, and never into an engine with the flag.
  Follows the reference for the rule itself
  (`server/limit-failover.ts:23-34`; commits `fd1cc25148`, `49d6fdcafa`).
  Judgment call: the reference keeps two name sets for it
  (`server/limit-failover.ts:16`; `shared/limit-backup.ts:3`). It is the
  rule of `AGENTS.md`, as P507 is. The terms of the vendor are the reason
  for the rule (`server/limit-failover.ts:20-22`).
- **P1321 (plan, step 9). The usage of an engine comes only from an
  interface that its vendor gives to apps.** The driver reads limits only
  from the CLI or the API of the engine, and from the refusals of a turn.
  A driver with no such interface has no usage meter, and the flag says
  so. Judgment call: the reference read Antigravity limits through
  Google's internal endpoints with Google's own client name and a stored
  sign-in, then removed it (commit `3d08bc5a9c`, about 1,300 lines). That
  is one more row of section 6 of `changelog.md` ("A feature added, then
  removed or reversed"). The ChatGPT plan has no usage reading for the
  same reason, and its reason text names the vendor's own page
  (`server/engine-limits.ts:40`).
- **P1322 (plan, the Codex adapter, later). A read of the engine that the
  server makes outside the box names the vendor's provider.** Follows the
  reference: when the box is on or required, the account read and the
  model list run `codex app-server -c model_provider="openai"`, so a
  provider that a bot wrote into the Codex config does not run its
  `auth.command` (`server/drivers/codex-identity.ts:18-30`;
  `server/drivers/codex-catalog.ts:125`; `server/bot-box/box.ts:446`;
  commit `3ef5c5b61e`, codex-cli 0.160.1). Ours does it always, because
  the server does not know when a bot can write that file.

### New facts for existing proposals (v0.1.193)

- **P500. New facts (v0.1.193):** the spend limit of an Anthropic API key
  is one more pattern of words (`reached your specified API usage limits`,
  `server/drivers/retry.ts:51-54`, mapped to `quota` at `:70`; commit
  `a224fc748b`). The refusal is HTTP 400, so the status alone does not
  say it. Our Claude adapter maps the API error type, not the text.
- **P502. New facts (v0.1.193):** the box now binds the team's Kimi
  sign-in folders read-write on a Team Cloud (see P1320). The cited lines of
  `server/bot-box/plan.ts` move (table below).
- **P507. New facts (v0.1.193):** two more name sets gate the backups at
  a limit: `ACCOUNT_ONLY_DRIVERS` (`server/limit-failover.ts:16`) and the
  subscription drivers (`shared/limit-backup.ts:3`). See P1330 of [`recovery-and-pausing.md`](recovery-and-pausing.md).
- **P965. New facts (v0.1.193):** commit `3d08bc5a9c` removes the
  Antigravity meter and the rule that it does not hold its engine. So
  each reported meter now holds its engine, and the release of a hold
  after a fresh read applies to each (`server/limit-resets.ts:268-273`).
  The failover record still follows that release only for Codex
  (`server/index.ts:8633`). So OpenCode keeps the old wait, as before. The
  text "every usage meter except the Antigravity one" is no longer
  correct.
- **P510. New facts (v0.1.193):** the Claude default of the model
  manifest is `claude-sonnet-5-5`
  (`server/model-manifest/model-manifest.json:6`; commit `1a2f7e31b5`). A
  bot that picked a model keeps it.
- **P1321. New facts (v0.1.193):** commit `f17564b6d2` also stops giving an
  Antigravity runtime below 1.5.1 the name of an allowlisted editor. The
  turn handshake of each ACP driver now sends one fixed client name, the
  app's own
  (`server/drivers/acp/driver-hooks.ts:11-12`;
  `server/drivers/acp/core.ts:1084`;
  `server/drivers/antigravity-acp.ts:538`). Commit `ac1c8436d6` then
  refuses a runtime that reports a version below 1.5.1
  (`server/drivers/antigravity-runtime.ts:230-253`), and retires the
  Classic runtime 1.4.3, so its accounts sign in with Google again. This
  supports P1321: the app presents itself only as itself.
- **P784. New facts (v0.1.193):** the Gemini CLI now picks a sign-in
  method only from what is there: a key method only when its key is set,
  the CLI's stored Google sign-in only when `~/.gemini/oauth_creds.json`
  exists, and no method otherwise, so a turn does not start the CLI's
  browser sign-in (`server/drivers/acp/gemini.ts:14-28`; commits
  `4c8aa6709a`, `ab2fba1369`). The server does not open that file now.
  The fix is inside `pickAuthMethod`, so it also covers the one-shot path
  that P784 names (`server/drivers/acp/core.ts:1448`).

**Cited lines at `eb9059671`.** The proposals above cite the reference at
older commits. The range to `eb9059671` moves these cites. The code of
each row is the same at the new line, unless the row says otherwise:

| Cite | Line at `eb9059671` |
|---|---|
| `server/request-auth.ts:357-358` (P783, at `54a74441f`) | `:360-361` |
| `server/index.ts:8637` (P965, at `54a74441f`) | `:8633` |
| `server/limit-resets.ts:272-277` (P965) | `:268-273` (no check of the meter now) |
| `server/limit-resets.ts:25-26`, `:272` (P965) | deleted, `:268` |
| `server/limit-resets.ts:174` (P965) | `:170` |
| `server/limit-failover.ts:143-154` (P965) | `:146-157` |
| `server/bot-box/plan.ts:205` (P502, at `54a74441f`) | `:210` |
| `server/bot-box/plan.ts:261-271` (P502) | `:266-276` (inferred from the shift) |
| `server/bot-box/plan.ts:309-315` (P502) | `:314-320` |
| `server/drivers/retry.ts:195-206`, `:222-226`, `:189-190`, `:197` (at `238f2c67e`) | not mapped: `09800c87cd`, before `b73c43d5e`, changed the file. `a224fc748b` moves each line after `:54` by +1 |

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`, the tag v0.1.195. The main session gives the P-numbers. "The
SDK coding engine" is the engine in `server/drivers/grok-build/`. Commit
`08555d2757` (v0.1.194) removes two engines: the ACP engine of
`server/drivers/acp/grok.ts` ("the removed CLI engine") and the Cursor ACP
engine.

- **P1433 (step 4, `ProviderSnapshot`). The usage page of an engine is a
  field of its snapshot (`usage_page: Option<Url>`), not a text chosen by
  driver name.**
  - Problem in the reference: `server/engine-limits.ts:109` chooses its
    text by `instance.driverKind === "grokBuild"`, next to the ChatGPT-plan
    text, which a snapshot flag chooses (`:113`). Two name lists still
    name the engine after its usage read was removed:
    `server/perf/perf-report.ts:21` and
    `packages/phone-protocol/src/limit-reset.ts:42`. A judgment call: the
    `AGENTS.md` rule, and "A feature added, then removed or reversed"
    (v0.1.194: the usage read was added and removed in one release).
  - Importance: low.

- **P1434 (a decision for the author: the license). We do not ship a vendor
  SDK that is not open source. We reach such an engine only as an ACP
  agent that the person installs (the custom adapter).** The reference
  ships the SDK of the SDK coding engine. Its `NOTICE` says that the SDK
  is proprietary, used under the vendor's terms, and not covered by the
  project license (diff of `1851bae26a`). The SDK sends its own telemetry,
  and the app cannot turn it off (`docs/grok-build.md`, "Telemetry", a
  document page, not backend). Our `AGENTS.md` and D11 allow MIT,
  Apache-2.0, BSD and MPL-2.0.
  - Kind: a constraint for us, not a problem of the reference. Release
    problem: none.
  - Importance: high, if a step ever plans this engine.

- **P1435 (the accounts step, with P501 and P1319). A retired engine kind
  is data with a successor. Each bot on it gets a typed refusal and one
  offer to move.** The registry keeps a table
  `RetiredEngine { kind, name, successor_kind }`. The load turns an
  instance of a retired kind into an unavailable entry that names the
  successor, also when the instance came from a default list. A turn of a
  bot whose instance is retired or gone returns a typed refusal
  `EngineRetired { successor }` (`AGENTS.md`: typed refusals). The app
  offers one confirmed move of the bot's model selection to the
  successor. Nothing moves without the person.
  - Problem in the reference: `server/harness/registry.ts:139-143` maps
    the two removed kinds to free text. No code moves the model selection
    of a bot. An instance that came only from `DEFAULT_FLEET` or
    `PRODUCT_FLEET_ADDITIONS` disappears with no entry and no reason
    (`server/config.ts:1100-1110`; `server/instance-fleets.ts:27-28`,
    `:69-70`). The release problems: "A feature added, then removed or
    reversed" (v0.1.194 removes two engines) and "Sign-in to an engine,
    and engine CLIs that change".
  - Importance: medium.

- **P1436 (steps 3 and 9, `bot-engine`). A version probe has three
  results: a version, "answered with no version", and "could not
  answer".** Only the first two are kept, by the identity of the file.
  "Could not answer" is asked again after a short hold, and never reads as
  "not installed".
  - Problem in the reference: until `3c0165e0a9` a `--version` probe that
    failed or passed its 5 s limit was kept as "no CLI" for that file
    until the file changed (removed code, `server/drivers/antigravity-runtime.ts:179-185`
    at `eb9059671`). So a slow first start of a large CLI made the account
    unavailable. The fix (`server/drivers/antigravity-runtime.ts:190-194`)
    has no hold: a CLI that keeps failing is probed again, up to 5 s for
    each candidate, at each resolve (status, turn start, Test) (`:71`,
    `:183-199`, `:223-234`). The release problems: "Sign-in to an engine,
    and engine CLIs that change" ("a brief sign-in hiccup is no longer
    reported as signed out", v0.1.177) and "One slow or stuck part blocks
    all the others" (v0.1.114, v0.1.177). The probe runs before a session,
    and no turn is retried, so no work of a turn runs two times.
  - Importance: medium.

- **P1437 (step 6, with P19 and P617). An API engine gets its key only from
  the app's key store or from its own instance. The engine reads no server
  env name of the vendor and no config file of a vendor CLI.** A key in
  the store has an env name of the app only, and reaches only that engine
  kind, never an instance that names its own address.
  - Problem in the reference: commit `03369a9ec0` keeps the Settings key
    under the app-only name `OMB_MINIMAX_API_KEY`, and does not give it to
    an instance that owns its routing (`server/config.ts:683`, `:1053`,
    `:1076`; `server/credential-env.ts:8`). But the driver still reads
    `process.env.MINIMAX_API_KEY` and `~/.mmx/config.json` for each
    instance (`server/drivers/minimax.ts:118-124`, `:78-92`), and an
    instance can set its own `url` (`:94-104`, `:124`). So the operator's
    `MINIMAX_API_KEY`, or the key of the person's mmx-cli, can go to an
    address that an instance names. Read from the code, not run. The
    release problems: "A secret or an access right in the wrong place"
    (v0.1.19, v0.1.101) and "The person's own engine config reaches the
    bots" (v0.1.104, v0.1.170, v0.1.175).
  - Importance: medium.

- **P1438 (steps 3 and 9). The engine finds a CLI that the person
  installed, and checks the file's bytes before it starts it.** Follows
  the reference: the names `agy` and `antigravity` on PATH, a compiled
  program (ELF, Mach-O, PE) outside an app bundle, never a program in a
  folder that bots can write, and no credentials in the env of the probe
  (`server/drivers/antigravity-found-cli.ts:5-34`;
  `server/drivers/antigravity-runtime.ts:174-180`, `:223-241`;
  `server/procs.ts:394-406`). In our plan the names and the minimum
  version are data of the adapter, not code in the core. The snapshot
  says whose CLI runs (`ownCli`, `server/contracts.ts:416` at
  `68e42e6e61`).
  - Kind: follows the reference. Release problem: "Sign-in to an engine,
    and engine CLIs that change" (v0.1.14 "could never come online").
    Importance: low.

- **P1439 (the accounts step, with P499). One status read for each engine,
  shared by its callers, with one rule to merge two sources.** Follows the
  reference: reads at the same time share one read
  (`server/drivers/claude.ts:1636-1638`). Better: when two sources do not
  agree (one says signed in, one says signed out), the result is
  `Unknown { why: Conflict }`, not "signed in".
  - Problem in the reference: `readClaudeAccount` returns "signed in" when
    one of its two sources says so
    (`server/drivers/claude-sign-in.ts:120-122`), and each read starts a
    whole CLI for up to 20 s (`:65-117`). The release problem: "Sign-in to
    an engine, and engine CLIs that change" (v0.1.177, v0.1.178). A
    judgment call: inferred from the code, not run.
  - Importance: low.

- **P1440 (the accounts step, with P507 and P1320). "The sign-in of a
  personal plan" is a fact of the account kind, not of a driver name.**
  The account data has `sign_in_scope: Personal | Team`. The engine homes
  and the refusal read it.
  - Problem in the reference: `claudeSubscriptionAccount` returns false
    unless `driverKind === "claudeAgent"`
    (`server/engine-homes/own-claude.ts:22-23`), and the layout ties the
    `personal` file to a list of drivers
    (`server/engine-homes/layout.ts:66`). `AGENTS.md`: "Engine behaviour
    is gated by capability flags on the driver, never by a driver's name".
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.178, v0.1.181, v0.1.193). Until `680813cc4b` (v0.1.194), one
    member's Claude plan could run the turns of other members.
  - Importance: medium. We have one person (D10), so this matters only if
    a team mode comes.

- **P1441 (the accounts step, with P503). A pasted code is a type that is
  moved into the write and cannot be kept.** `PastedCode` has no `Clone`
  and no `Debug` of its value, and `write_to(stdin)` takes it by value.
  - Follows the reference in its aim: "the pasted code lives only in this
    call's frame" (`server/drivers/claude-login-auth.ts:171-178`;
    `server/provider-auth-sessions.ts`, `complete`), and nothing that the
    CLI writes after the code is kept.
  - Problem in the reference: the rule is a code comment ("Not async on
    purpose") that two layers keep by hand. A later `async` edit breaks it
    with no error. The release problem: "A secret or an access right in
    the wrong place" (v0.1.19, v0.1.92, v0.1.154, v0.1.193). A judgment
    call: no release names this case.
  - Importance: low.

### Proposals that the range changes (v0.1.195)

- **P784: overtaken by v0.1.195, in its evidence.** The only engine with
  `skipAuthenticateWhenAuthenticated` was the Cursor ACP engine, removed
  in v0.1.194. The field is still declared and read
  (`server/drivers/acp/core.ts:237`, `:1097`) with no user and no test.
  Keep the flag `authenticate_clears_login` only if one of our engines
  needs it; else drop it. See P1430 of [`acp-core.md`](acp-core.md).
- **P786:** the Cursor half (the 20 s discovery, `cursor.ts:368`) is
  removed code, and its open question is moot. The Codex half
  (`server/drivers/codex-catalog.ts`) stands.
- **P499 and the main finding:** the examples `grok-sign-in.ts:19-23`,
  `:56-61` (fail open) and `cursor.ts:298-311` (fail closed) are removed
  code. (Corrected in batch 23: `grok-sign-in.ts` is back in
  v0.1.196, `9364a21d41`. At `68e42e6e61` it fails open again: a probe
  that times out gives `unknown` (`server/drivers/acp/grok-sign-in.ts:21`),
  and only `signed-out` counts as signed out (`:56-61`). So the fail-open
  example holds again. Only the Cursor example is removed code.) The problem stays with Copilot (fail open) and Kimi, Cline and
  DeepSeek (fail closed), not checked again. The SDK coding engine reads
  its credentials in three states (`server/drivers/grok-build/credentials.ts:39-62`,
  `:96-99`). New fact for P1439: Claude merges two sources with "signed in
  wins" (`server/drivers/claude-sign-in.ts:120-122`).
- **P785:** the SDK coding engine follows it: the key only in `authMeta`
  (`server/drivers/grok-build/driver.ts:164-167`), the native log masks
  `_meta` (`server/drivers/acp/tool-log.ts:41-44`), and the key names are
  removed from the env two times (`driver.ts:146-148`;
  `server/drivers/grok-build/bridge.ts:150-151`).
- **P502 and P962:** a new fact that follows the reference. The SDK coding
  engine keeps its key outside the engine home, in one 0700 folder for
  each instance. It writes `pending.json` and renames it only after the
  login ended (`credentials.ts:1-3`, `:18-36`; `bridge.ts:49-62`;
  `driver.ts:108-116`).
- **P963:** the Cursor example is removed code. The rule stands.
- **P1321:** two more usage reads are removed. The read of the removed
  CLI engine goes with it (`08555d2757`). The read of the SDK coding
  engine (a trade of the saved key for a dashboard token, then a call to
  an internal endpoint) was added in `08555d2757` and removed in
  `1851bae26a` by "Owner decision (Dec 4)", in the same release v0.1.194.
  At `26a102f16` the engine reports "does not report usage limits", with
  a link to the vendor's page (`server/engine-limits.ts:41`, `:109`). This
  supports P1321 as written. The cited `antigravity-acp.ts:538` and
  `antigravity-runtime.ts:230-253` are `:537` and `:282-305`.
- **P1330 and P507:** the removal of two engines needed edits by hand to
  15 sets of driver names, and left wrong entries:
  `shared/engine-images.ts:40` still checks `grokAgent`;
  `server/perf/perf-report.ts:21` lists `grokBuild` as an engine with
  limits, but it has no usage read; `server/engine-limits.ts:109` chooses
  its text by name. More name gates: `server/engine-homes/own-claude.ts:22-23`;
  the CLI Test of Antigravity (`server/cli-probe.ts:11-27`, now also for an
  `agy` path); the new install route (`server/routes/instances.ts:376`);
  the Claude-only checks of `server/routes/instances.ts:519`, `:571`. The cited
  `shared/limit-backup.ts:3` is `:2`, and the cited
  `server/harness/registry.ts:136` is `:137`.
- **P503:** the relay keeps 30 s, 15 min, 60 s and 1.5 s. The Claude relay
  is now only for a viewer who is not at the computer
  (`server/claude-sign-in-viewer.ts:15-23`). The cited
  `server/provider-auth-sessions.ts:51-70`, `:83`, `:133-140`, `:175-177`,
  `:178-185`, `:237-241` are `:60-79`, `:92`, `:142-149`, `:200-202`,
  `:203-210`, `:262-266`.
- **P1320:** answered in part for Claude: a subscription credentials file
  is `personal` and is never bound into another person's box
  (`server/engine-homes/layout.ts:66`). The gap for other engines stays.
  The cited `layout.ts:48-49`, `:64-68` and `sign-ins.ts:48-63`,
  `:106-135`, `:111-114` are `:52-53`, `:69-73` and `:49-64`, `:107-136`,
  `:112-115`.
- **P1013 and P788:** `--autocompact` now goes in the SDK's `extraArgs`
  (`server/drivers/claude.ts:723`). The problem stays. The cited
  `claude.ts:183-184`, `:927-928`, `:183-194` are `:179-180`, `:722-723`,
  `:179-190`. P1425 of [`driver-contract.md`](driver-contract.md) changes
  the base of the Claude adapter that they extend.
- **P617:** the MiniMax key from Settings goes to the desktop store and is
  blank in `config.json` (`server/routes/config.ts:639`), but the engine
  has three sources of its key. See P1437.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The research file has the changes in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference here is at
`2bd09a761d`, the tag v0.1.197. The main session gives the P-numbers.

- **P1603 (the accounts step, with P1435). The sign-in method of an account
  is stored in its record, and a wrong credential file gives a typed
  refusal.** The account record gets `sign_in: SignInMethod { Browser,
  DeviceCode }` when the account is made. It changes only by an action of
  the person. The engine reads one credential file for each method. When
  the file of the stored method is missing but the file of the other
  method is there, the status is a typed `SignInMethodMismatch`, with an
  offer to sign in again, not "signed out".
  - Problem in the reference: the method of a ChatGPT plan account is
    worked out again at each `create`, from the install kind and the
    presence of `credentials.json` (`server/drivers/codex-account-home.ts:41-44`;
    `server/drivers/codex.ts:218`). It is not stored. The browser method
    reads `credentials.json`, and the device method reads Codex's
    `auth.json`, in one folder (`codex.ts:237`). So one data folder that
    the desktop app and an npm server both open can make a signed-in
    account look signed out. Read from the code, not run. The release
    problems: "Sign-in to an engine, and engine CLIs that change" ("a
    brief sign-in hiccup is no longer reported as signed out", v0.1.177,
    and again in v0.1.178), and section 6, row "The ChatGPT plan sign-in"
    (v0.1.193: the device code went away with the copy of the Codex login,
    and `c2fe3f84b4` brings it back for servers).
  - Importance: medium.

- **P1604 (the accounts step, with the headless server). The way to sign in
  is chosen for each request: the device code for a request that is not
  from this computer, the browser for a loopback request.** The server
  offers both methods when the account allows both. It chooses by the
  request, as it already does for the refusal, not by the install kind.
  - Problem in the reference: the method is chosen by the install kind
    (`server/drivers/codex-account-home.ts:43-44`), but the refusal of the
    browser sign-in is decided for each request: a proxied, non-loopback
    or paired-device request gets 403 "Continue with ChatGPT on the
    computer running ..." (`server/routes/instances.ts:434-439`). So a
    global npm install on the person's own laptop loses the browser
    sign-in, and a source checkout on a remote server has no sign-in that
    works from a remote browser (`codex-account-home.ts:43`). The release
    problem: section 6, row "The ChatGPT plan sign-in" (v0.1.193). This is
    a judgment call: the reference may keep the install kind on purpose.
  - Importance: low.

- **P1605 (the release checks, with step 3). A release test installs the
  published package in a clean container and starts each built-in driver's
  probe.** The test installs the artifact as a person does (no checkout,
  no dev dependencies). It runs `doctor`, which starts each driver's
  probe against a fake engine. A missing run-time part fails the release.
  - Problem in the reference: the dependencies of the npm package are a
    list by hand in a build script (`scripts/build-npm-package.mjs:58-64`),
    and the server loads two engine SDKs by name at run time
    (`server/drivers/claude-sdk.ts:25-37`;
    `server/drivers/grok-build/bridge.ts:22-28`). Nothing checked that each
    name loaded at run time ships. From v0.1.194 to v0.1.196 a server
    installed from npm "could not start Claude or Grok Build bots" (the
    message of `bd02156557`, v0.1.197). The release problem: "Sign-in to an
    engine, and engine CLIs that change" (v0.1.14: one engine "could never
    come online"). Our engines are Rust crates linked at build time, so the
    module case cannot happen. The test still matters for the engine CLIs
    and for any file that a driver needs at run time.
  - Importance: low.

### Proposals that the range changes (v0.1.197)

- **P1435:** a retired kind can return. Commit `9364a21d41` (v0.1.196)
  takes `grokAgent` out of `RETIRED_DRIVERS`, which now holds only
  `cursorAgent` (`server/harness/registry.ts:140-142`; the cited
  `:139-143` is now `:139-142`). Saved instances of the kind "work again as
  they were, with their sessions" (`docs/grok-build.md`, a document page
  of the reference). Add to P1435: the load keeps the row and the sessions
  of a retired instance unchanged, so that the return of its driver needs
  no move. The retired table is data that a release can shrink. The
  release problem stays "A feature added, then removed or reversed"
  (v0.1.194), now with a return two releases later.
- **P1436 (new fact):** the desktop probe cache keeps only a probe with
  exactly one argument, `--version` or `--help`
  (`server/cli-probe-cache.ts:147`). The `config.versionCommand` of a
  custom ACP instance passes no argument (`server/drivers/acp/version-probe.ts:16`),
  so its answer is never kept, and it runs again at each status read, up
  to 8 s each time. Add to P1436: a probe with its own arguments is kept by
  the identity of the file and the arguments. The release problem: "One
  slow or stuck part blocks all the others" (v0.1.114, v0.1.177).
- **P962:** the engine of `grok.ts` is back, and it writes an `api_key`
  into `config.toml` with no file mode again
  (`server/drivers/acp/grok.ts:248`, `:252`). In the same file,
  `ensureGrokSteer` writes `config.toml` at mode 0600 (`grok.ts:410-414`).

## New facts from batch 23 (`68e42e6e61`, v0.1.198)

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`. Batch 23 adds no new proposal: each note fits a proposal
that exists.

- **P499:** the subscription CLI engine is back and fails open again
  (`server/drivers/acp/grok-sign-in.ts:21`, `:27-30`, `:56-61`). Its
  sign-out probe gives `unknown` for an `auth.json` that it cannot read
  (`server/drivers/acp/grok.ts:48-56`). See the correction in "Proposals
  that the range changes (v0.1.195)".
- **P500:** the routine recovery gives the cause `signed_out` for the
  host fault, but also when the failure text matches the Codex sign-in
  words (`server/routine-recovery.ts:120`, `8c372723c1`, v0.1.194). This
  is one more place that finds "signed out" by the words of a vendor. The
  problem of P500 holds.
- **P1319:** `store.renameInstances` moves `modelSelection`,
  `newThreadModel` and the task selections, but not
  `imageModelSelection` (`server/store.ts:1667-1668`, `:1671-1672`).
  `retireInstances` clears `imageModelSelection` (`:1700`) and the backup
  list (`:1710-1713`). Add `imageModelSelection` to the list of fields
  that the one rename function moves.
- **P1435:** the retired table is at `server/harness/registry.ts:141-144`
  and the shadow at `:243-254`. A turn on an instance that the registry
  does not have gets an untyped error with status 409 on the direct turn
  path: "provider instance ... is unavailable — pick another model in
  settings" (`server/index.ts:7487-7490`). This supports the typed refusal
  `EngineRetired { successor }` of P1435.
- **P1330 and P507:** more gates by driver name. Both approval-level lists
  name `grokAgent` again (`packages/phone-protocol/src/approval-mode.ts:24`,
  `:45`). The install route serves only `antigravityAgent`
  (`server/routes/instances.ts:376`).
- **P503:** the terminal sign-in routes answer 403 when the way to sign in
  is not `terminal`, and the POST route answers 400 for an instance with
  no terminal sign-in (`server/routes/instances.ts:386`, `:453-456`). The
  terminal sign-in sends nothing of the sign-in to the server
  (`server/contracts.ts:678-682`). This follows the rule of P503 that a
  sign-in flow has one owner.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The research file has the changes in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`. The numbers P1712 to P1716 belong to this update. The main
session gives the P-numbers.

- **P1712 (the accounts step, with P499 and P500). "No paid plan" is a
  state of the account, apart from "signed out" and "usage limit".** The
  sign-in state of P499 gets a fourth value, `PlanRequired { method }`. The
  `DriverError` of P500 gets a `PlanRequired` variant, which each adapter
  makes from the vendor's own code. A turn does not start on an account in
  this state. The backup step records a refused plan as a refused plan.
  Each verdict belongs to one account. A refusal clears only the verdict
  of its own account.
  - Problem in the reference: the SDK coding engine finds an account with
    no paid plan, but the stop of its turn is a sign-in stop. The plan code
    becomes `inactive_subscription`
    (`server/drivers/grok-build/driver.ts:171-176`), and the ACP core
    makes that `auth_required` (`server/drivers/acp/core.ts:1347-1349`,
    `:1389`). The backup takeover then counts a sign-out
    (`server/host/limit-takeover.ts:94-95`, `:333`; `server/quota-switch.ts:81`), and the chat says
    "{from} is signed out, so {to} took over."
    (`server/chat-notices.ts:141`). The account is signed in. Also,
    `isAuthenticated` stays true for that account
    (`server/drivers/grok-build/driver.ts:196`), so a turn can start and
    then stop (read from the code, not run). One refusal calls
    `plans.forget()` with no instance and clears the verdicts of all
    accounts of the kind (`driver.ts:174`). The release problem: "Sign-in
    to an engine, and engine CLIs that change" (v0.1.177, v0.1.178: "a
    brief sign-in hiccup is no longer reported as signed out").
  - Importance: medium.

- **P1713 (step 9, with P1336). The context window of a model comes from
  one source: the model list.** The model list (the manifest) gives the
  window for each id and for each gateway alias of that id. The compaction
  limit, the context meter and the catalog all read that one value. No
  driver keeps its own pattern of model ids.
  - Problem in the reference: the compaction limit of the Claude engine
    is a regular expression of model ids in code (`ONE_M_PICK`,
    `server/drivers/claude.ts:190`). The manifest gives `contextWindow`
    1,000,000 for `claude-sonnet-5-5` and for `claude-sonnet-5-5[1m]`
    (`server/model-manifest/model-manifest.json:42-53`), and the catalog
    option carries it (`server/model-manifest/bundled.ts:19`). But the bare
    `claude-sonnet-5-5` and the gateway name
    `claude/claude-sonnet-5-5[1m]` compact at 200K (`claude.ts:181-190`;
    test `server/drivers/claude.test.ts:1696-1700`). So each new 1M model
    needs a code change. The same class of error came for the gateway name
    of Opus 5.5 (1M), which compacted near 167K until `c4a3e3165`
    (v0.1.186). The release problem: none of section 5 names it. This is a
    judgment call.
  - Importance: low.

- **P1714 (step 7, with P61). A saved key goes only to the address that
  it was saved for.** The settings keep each key with the address of its
  vendor. A driver gets the key only for that address. An added server
  with another address needs its own key.
  - The reference does this by design, and its docs say so
    (`apps/docs/content/docs/providers/model-providers.mdx:122-123`). So
    this is a judgment call, not a defect. The URL, the model and the provider of the
    workspace pass only to an instance at the workspace address
    (`server/credential-env.ts:86-89`). The key has no such check. An
    added OpenAI-compatible server with its own address and the default
    key variable sends the workspace key to its own address
    (`server/drivers/openai-compat.ts:233-241`). Read from the code, not
    run. The release problem: "A secret or an access right in the wrong
    place".
  - Importance: medium.

- **P1715 (step 6, with P462 and P505). Each state file uses one safe
  store.** One store type serves each state file of the core. It refuses
  a save after a failed read, keeps the old file, and checks the version.
  - Problem in the reference: only `config.json` has this
    (`server/config.ts:848`, `:953`; `server/config-backup.ts:43-79`).
    The sign-in resume file writes over its old content after a failed
    read (`server/host/sign-in-resume.ts:89-117`). The status file does
    not check its version (`server/harness/engine-status-file.ts:120-136`).
    The release problem: "A file written over after a failed read".
  - Importance: medium.

- **P1716 (step 9, with P503). An open sign-in does not block other work
  without a name and a way out.** The core keeps each sign-in flow with
  its owner and its expiry. An action that must wait names the open flow
  and offers to cancel it. A flow whose window is gone ends at once.
  - Problem in the reference: while any sign-in flow is open, a backup or
    a restore refuses at once with HTTP 409, and the text does not name
    the engine (`server/workspace-backup-maintenance.ts:21`;
    `server/index.ts:11860`). A flow that the person left stays `active`
    until its 15-minute expiry, and no timer ends it
    (`server/provider-auth-sessions.ts:60-64`, `:92`). The release
    problem: "A turn or a wait that does not end".
  - Importance: low.

### New facts for existing proposals (`741b0e8684`)

- **P499:** the Cursor ACP engine is removed (v0.1.194), so its example
  (`server/drivers/acp/cursor.ts:298-311`) is gone. Kimi now reads a
  token file with both tokens empty as a refused sign-in, and a read or
  parse error as signed out (`server/drivers/acp/kimi.ts:32-43`). The
  DeepSeek cite is now `server/drivers/acp/deepseek.ts:125-129`. The
  mistral-vibe check is `server/drivers/acp/mistral-vibe.ts:58-67` and is
  still synchronous with a 2 s limit. The problem of P499 holds.
  New example: the plan check of the SDK coding engine does not keep an
  `unknown` answer (`server/drivers/grok-build/plan.ts:46-50`), so while
  the vendor API cannot be reached each fresh status read waits up to
  10 s (`server/drivers/grok-build/account.ts:11`) and then gives
  `authenticated: true` (`server/drivers/grok-build/driver.ts:211`). Read
  from the code, not run.
- **P504:** `keepChatsOutOfCodexHistory` keeps the person's own Codex
  home in more cases than four: a Team Cloud, a home inside the data
  folder, a login-store setting in `/etc/codex/`, and a file link that
  Windows refuses ("unlinked") (`server/drivers/codex-shared-home.ts:129`,
  `:134-139`, `:141-169`). In each case the turn reads the person's
  `AGENTS.md`. The problem of P504 holds.
- **P507:** one more name list: `supportsWorkspaceFiles` names the driver
  kinds that cannot keep a project folder
  (`shared/recovery-compatibility.ts:2-4`). The CLI test still checks
  `antigravityAgent` by name (`server/cli-probe.ts:17`).
  `MANIFEST_REBUILT_DRIVERS` names `grokAgent` again
  (`server/harness/registry.ts:139`).
- **P61:** an OpenAI-compatible instance that names its own key variable
  no longer takes the workspace key (`server/drivers/openai-compat.ts:233-240`).
  On the desktop, the keys of the desktop store reach only the instances
  that the workspace routes (`server/credential-env.ts:77-83`). The risk
  stays for an instance with the default key variable and its own address
  on a server.
- **P1436:** a failed version check now has a reason code beside the
  English text (`shared/engine-cli-reason.ts:3-17`;
  `server/procs.ts:580`, `:584`, `:590`). This follows the aim of P1436: a
  typed result. The reference keeps the English text on the wire for
  older clients (`shared/engine-cli-reason.ts:1-2`). Our wire has the
  typed value from its first version, so it needs no second field.
- **P1441:** the Antigravity browser sign-in now takes a pasted code with
  the state of the sign-in link, and refuses a code with no state
  (`server/drivers/antigravity-acp.ts:621-643`). The refusals are plain
  errors with no status, so the route answers 500
  (`server/routes/instances.ts:494-499`). Add to P1441: a refused paste
  is a typed refusal with status 400, never a server error.
- **P505:** the status file still writes `"v":1` and does not check it at
  read (`server/harness/engine-status-file.ts:120-138`). It now keeps
  `reasonCode` only when the code is known (`:30-44`).
- **P502 (from the complete read of section 8):** on a Cloud, a hosted
  workspace or a server of the person's own, a ChatGPT plan account signs
  in with Codex's device code. Then its login is `auth.json` in its own
  `CODEX_HOME` (`server/drivers/codex-account-home.ts:30-45`), and the box
  gives that home back read-write (`server/bot-box/plan.ts:210`,
  `:314-320`). So a separate token folder guards only the browser
  sign-in. For an engine that reads its token from its own home, P502
  needs another guard. Inferred, not run.
- **P499 (from the complete read):** the synchronous keychain call of
  Mistral Vibe also runs at each turn start
  (`server/drivers/acp/mistral-vibe.ts:201`, `:203`). The native
  Antigravity CLI counts no known answer as signed in for a turn
  (`server/drivers/antigravity.ts:304`). Devin counts a
  `credentials.toml` that exists as signed in
  (`server/drivers/acp/devin.ts:43-46`, `:137`).
- **P507 (from the complete read):** a search finds 75 lines in 28 files
  outside `server/drivers/` that check a driver by name. The same list of
  9 API driver kinds is in `server/routes/instances.ts:597` and
  `shared/recovery-compatibility.ts:3`.
- **P503 (from the complete read):** the move of the data waits for an
  open sign-in, with a ceiling of 30 minutes (`server/move-waits.ts:22`,
  `:73`). A backup or a restore does not wait: it refuses with 409
  (P1716).

## New proposals from the update to `551b3a887f` (v0.1.199 and after)

The research file has the changes in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The tag v0.1.199 is `e096d48b4c`. The main session gives
the P-numbers. Until then the proposals are P1757 to P1759.

- **P1757 (a later step for the updates of engine CLIs, with P503). An
  update that waits for idle bots has a limit and a Cancel, and holds the
  update lock only while it changes files.** The rest follows the
  reference. One update runs at a time. It waits for the turns on that CLI
  and stops its kept processes. The step gets no provider credentials and
  never uses `sudo`. A check with `--version` confirms the result
  (`server/cli-updates.ts:242-257`, `:403-421`, `:493-500`). Ours has a deadline for the wait (for example 30 minutes).
  At the deadline, the row says which bot still runs and offers "Try
  again". A Cancel ends a waiting job. In Rust: `tokio::time::timeout` on
  the wait, and the lock guard taken only for the step.
  - Problem in the reference: the wait for idle bots loops with no limit
    (`server/cli-updates.ts:384-394`). It runs inside the one lock of all
    app updates (`:440`). No route cancels it
    (`server/routes/update-check.ts:87-99`). While a long turn runs, the
    Claude Update button answers 409 "Another AI app is updating. Try
    again when it finishes." (`server/routes/instances.ts:538`), and each
    other CLI update waits. Read from the code, not run.
  - Section 5 theme: "A turn or a wait that does not end". This is a
    judgment call: no release had this problem, because the checker is
    new in v0.1.199 (`74723688cc`).
  - Importance: low.

- **P1758 (step 9, with P505). An engine update holds the new turns of
  the accounts that run the file it changes, not of every account of the
  driver kind.** The gate key is the real path of the executable, the
  same key that the update row uses (`server/cli-updates.ts:325`). An
  account that runs another copy starts its turns as before.
  - Problem in the reference: the engine gate is keyed by the driver kind
    (`server/engine-gate.ts:79-81`). The CLI update checks the busy turns
    of its row's accounts only, then shuts the gate of the whole driver
    kind (`server/cli-updates.ts:385`, `:387`). So an update of one Claude
    copy holds the new turns of every Claude account, also on another
    copy. The hold can last 10 minutes plus 60 s (`:30-35`). A turn waits at a shut gate with no limit
    (`server/engine-gate.ts:43`). The engine updater of the app shuts the
    same gate (`server/engine-updates.ts:250`). Inferred from the code,
    not run.
  - Section 5 theme: "One slow or stuck part blocks all the others". This
    is a judgment call: no release names this case.
  - Importance: low.

- **P1759 (the accounts step, with P462). The state "waiting on you" of
  a conversation comes from the stored waits, not from a flag that several
  parts set and clear.** The store keeps each sign-in wait and each card
  wait as a row. The runtime computes the state of a conversation from
  those rows. A wait that ends or expires ends the state in the same
  transaction (`AGENTS.md`: a row and its event in one transaction).
  - Problem in the reference: commit `8dfc8b0f8d` (v0.1.199) sets
    `waiting-on-you` for a person's turn that stopped signed out, so the
    person can find it. That repairs one half. The flag can now stay with
    no wait behind it:
    - the start refusal sets it also when it saves no wait
      (`server/index.ts:8468`).
    - the prune at start removes expired waits but does not release their
      flag (`server/host/sign-in-resume.ts:123`).
    - the person waits clear a stale flag at start only for a
      conversation with a card (`server/host/person-waits.ts:172-181`).
    Three modules decide the flag: sign-in resume, the person waits and
    the setup recovery (`server/host/sign-in-resume.ts:85-91`,
    `server/host/setup-recovered.ts:41-46`). Inferred from the code, not
    run.
  - Section 5 theme: "A turn or a wait that does not end" (the commit
    repairs a conversation that looked idle while it waited). The stale
    flag is a judgment call: no release names it.
  - Importance: medium.

### New facts for existing proposals (`551b3a887f`)

- **P501:** a refused remove or hide of an account now names the bots,
  or up to five conversations that use the account
  (`server/routes/instances.ts:118-130`, used at `:589` and `:683`,
  commit `adbf675dcf`). An account that only a running turn uses is in
  use (`:115`), but the words then name the bots. Our typed refusal
  `AccountInUse` carries each user: a bot, a conversation or a running
  turn.
- **P507:** the CLI checker adds three tables keyed by driver kind: the
  own update command, the release package and the display name
  (`server/cli-updates.ts:41-54`).
- **P509 and P1715:** the read and the save of the sign-in resume file
  are now `server/host/sign-in-resume.ts:105-133`. A failed read still
  leaves the lists empty, and the next save still overwrites the file.
- **P508:** a CLI update runs with the provider credentials removed from
  its environment (`server/cli-updates.ts:493-500`). This follows the
  allow list of P508 for each process that the server starts.

## New proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The tag v0.1.200 is `a475ee0999`. The main session gives
the P-numbers. Until then the proposals are P1803 to P1805.

- **P1803 (plan, step 5 with step 6). A local model server is a saved
  fact of the connection. The person sees it, and a new version never
  changes it without a word.** The settings keep one enum for each
  OpenAI-compatible connection: `Local` or `Remote`. When the person adds
  a connection, the window proposes a value from the address (a loopback
  name, a `.local` name or a literal private address gives `Local`). The
  person can change it. The driver reads only the saved value. All the
  local effects use the same value: the slot queue, the liveness check,
  the smaller tool list and the template field.
  - Problem in the reference: the local mark comes from a guess on the
    address on each turn (`server/drivers/openai-compat.ts:34-41`). Commit
    `c449571814` (v0.1.200) changes the guess. A saved server that the
    person reaches by a public name such as `10.example.com` now loses
    the one-slot queue, the liveness check, the local corrective rounds
    and the smaller bridged tool list (`:134-136`, `:482`;
    `server/agents-bridge-switch.ts:40-47`). The commit changes no saved
    config and shows no notice. Also, two tests disagree: the Ollama probe
    and `preserve_thinking` read only the address, and the other effects
    also read `local` (`openai-compat.ts:248`, `:475` against `:482`). So
    a server that the person marked local does not get the template
    field. Read from the code, not run.
  - Section 5 themes: "A turn or a wait that does not end" (v0.1.15,
    v0.1.71). Before the commit, a public server that the guess called
    local waited for the one slot of its origin with no time limit, before
    the idle timer starts (`server/drivers/openai-chat.ts:222`, `:223-231`;
    `server/drivers/local-server-queue.ts:27-35`). The commit message says
    such a server "lost its request timeouts". Also "The size of the tool
    list of one turn" (v0.1.101, v0.1.111): the local mark picks the
    smaller tool list, which the code gives as about 15,000 tokens less
    (`server/agents-bridge-switch.ts:40-41`).
  - Reason: a saved fact cannot change under the person after an update,
    and every local effect reads one value.
  - Options: (a) follow the reference: a guess on each turn, and a
    `local` box that forces it. (b) A saved enum, proposed from the
    address when the person adds the connection (recommended). (c) A guess
    on each turn, and the row of the connection says "treated as local".
  - Ours: `crates/bot-core/src/settings.rs` (the enum on the connection),
    `crates/bot-engine/src/chat/` (the driver reads it). The window shows
    it in the settings of the connection (step 7).
  - Importance: medium.

- **P1804 (plan, step 9, with P499). An effort level is offered only
  when the engine lists the option, and the driver sends it only when it
  changes.** At `session/new`, the ACP adapter reads the config options
  that the engine lists. The effort control shows the levels only when the
  engine lists a `reasoning_effort` option (the ACP category
  `thought_level`). The adapter keeps the applied value for each session
  and sends a new value only when the turn's level differs. A config
  request has its own short limit, for example 30 s.
  - Problem in the reference: the Hermes driver declares five levels for
    each Hermes (`server/drivers/acp/hermes.ts:424`). It sends
    `session/set_config_option` on each turn, also when the level did not
    change, and it ignores the errors -32601 and -32602 (`:485-493`). Each
    such request can wait 300 s (`server/drivers/acp/core.ts:282`,
    `:1228-1230`). The commit message of `0b5415795b` (v0.1.201) says that
    the released Hermes v1.0.0 stores an unknown option and does not apply
    it. So the person can pick a level that does nothing, and the window
    does not say so. Not verified against a live Hermes.
  - What the reference has already (complete read of batch 26): the ACP
    core does most of this proposal for other engines. It finds the effort
    option in the session's config options (`reasoning_effort`, or the
    category `thought_level`) and gives its values as model variants
    (`server/drivers/acp/config-options.ts:41-52`). It sends a variant only
    when the session does not hold it already, and it refuses the turn when
    the reply does not confirm the value (`server/drivers/acp/core.ts:1254-1259`).
    Qoder uses this path (`modelVariants: true`,
    `server/drivers/acp/qoder.ts:83`). The subscription CLI engine sends its
    effort only on a change (`server/drivers/acp/grok.ts:630-632`). The
    Hermes driver does not use the applied value or a check of the reply
    (`server/drivers/acp/hermes.ts:460`). So option (b) follows the core of
    the reference, and only the Hermes driver differs. The core path also
    waits up to 300 s (`core.ts:282`, `:1256`), so the short limit is ours.
    Read from the code, not run.
  - Section 5 theme: "Sign-in to an engine, and engine CLIs that change"
    (v0.1.14, v0.1.101): the levels depend on the engine version.
  - Reason: the person sees only the levels that the engine applies, and
    no turn waits up to 300 s for a request that does nothing.
  - Options: (a) follow the Hermes driver: a fixed list on the driver, and
    the request on each turn. (b) The list from the session's config options,
    the request only on a change (recommended). (c) A fixed list, and the
    request only on a change.
  - Ours: `crates/bot-engine/src/acp/` (the session options and the
    applied value), and the capability flag `effort_levels` of the driver
    (`AGENTS.md`: a capability flag, not a driver name).
  - Importance: low.

- **P1805 (plan, step 9, with P1320, P1440 and P508). Each driver names
  the places of its sign-in, and a contract test fails a driver that names
  none.** P1320 binds the listed places by engine kind. This proposal makes
  the list complete. The `Driver` trait has a required method that returns the
  sign-in files and folders of the engine. The bot box hides the sign-in
  places of every other driver. A driver with no sign-in of its own
  returns an empty list on purpose, and its test says why.
  - Problem in the reference: the box hides only the files of the table
    `ENGINE_FOLDERS` (`server/engine-homes/layout.ts:66-78`;
    `server/bot-box/sign-in-masks.ts`). Commit `c241ac559c` (v0.1.200)
    adds Qoder, which keeps its sign-in in `~/.qoder/.auth/user`
    (`server/drivers/acp/qoder.ts:7-9`), and adds no row to the table.
    Other engines have no row either, for example Hermes, MiniMax Code,
    Kiro, Cline and Devin. Devin counts its file `credentials.toml` as a
    sign-in (`server/drivers/acp/devin.ts:40`, `:43`). The list is not
    complete: the complete read of batch 26 did not check each driver. So the box of
    another engine is not kept away from these files. Inferred from the
    code, not run. Hermes keeps a provider key in `config.yaml` under
    `HERMES_HOME`, or under a home of the harness
    (`server/drivers/acp/hermes.ts:73-89`). Whether the box of another
    engine can read that file is not checked. The release note of v0.1.181 says: "each bot reaches
    only its own AI account's sign-in".
  - Section 5 theme: "A secret or an access right in the wrong place"
    (v0.1.19, v0.1.92, v0.1.181).
  - Reason: a new engine cannot ship without a guard on its sign-in
    places.
  - Options: (a) follow the reference: one table that a person keeps up to
    date. (b) A required method on the `Driver` trait, and a contract test
    (recommended). (c) The box shows no part of the home folder, and each
    driver names what its own box gets.
  - Ours: `crates/bot-engine/src/driver.rs` (the method), the box of step
    9, and one contract test for each driver.
  - Importance: medium.

### New facts for existing proposals (`3597bf62b6`)

- **P499:** Qoder counts as signed in when `QODER_PERSONAL_ACCESS_TOKEN`
  has a value or the file `<config dir>/.auth/user` exists. It does not
  open the file (`server/drivers/acp/qoder.ts:37-39`). So an expired
  sign-in shows as signed in until `session/new` refuses with -32000
  (`:48-52`). Pi always shows `authenticated: true`
  (`server/drivers/pi.ts:634-663`).
- **P507:** the capability `subagents` is
  `driverKind === "claudeAgent"` (`server/runtime/capabilities.ts:66`,
  commit `3ae5232968`).
- **P508:** the reference adds a deny entry for one name. The token of
  Qoder passes only into a spawn of a driver that lists it in
  `credentialEnv` (`server/bot-box/env.ts:65-67`, `:104-108`;
  `server/drivers/acp/core.ts:335-347`). The prefix `QODER_` still admits
  the other Qoder variables into the box of each engine (`env.ts:52`).
  Our allow list for each driver gives the same result with no deny
  list.
- **P1714, P61 and P508:** the key lookup of an added OpenAI-compatible
  server is now `server/drivers/openai-compat.ts:238-246` (the cites
  `:227-237` of the table of `54a74441f` and `:233-240` of the facts of
  `741b0e8684`), with the same behaviour for the default key variable.
- **P501:** `inUseRefusal` is now `server/routes/instances.ts:133-145`,
  used at `:618` and `:712`. `busyProviderSelections` is `:130`. Commit
  `372ee8c9fb` (v0.1.201) lets a phone that is paired to the owner's
  computer add, rename, hide and remove accounts, by its commit message.
  Not read here. (Catch-up: the code is read now. A `PATCH` from a phone
  takes only `displayName` and `hidden`
  (`server/routes/instances.ts:596-598`). The other refusals are in the
  research file, section "Changes up to `3597bf62b6`", item 9.2.)
- **P505 (catch-up, `57feef2329`, v0.1.201):** the reference still
  believes the third check in a row that cannot finish on a calm machine.
  Now one such check on a pressed machine sets the count to 0
  (`server/harness/registry.ts:628`). The registry counts a check as
  pressed when the machine was pressed at its start or at its end
  (`:610`, `:619`). Low memory makes the machine pressed
  (`server/machine-pressure.ts:65-67`). So under low memory that does not
  end, a hung engine keeps its last status. Follow the reference: count
  as it counts. The facts are in item 9.1 of the research section.
- **P1435 (from the complete read):** a new built-in engine reaches a
  saved config only when that config has a product engine, and only when
  no saved entry has the same id (`server/config.ts:1103-1108`). Qoder
  gets the id `qoderCli`, so that a saved custom engine with the id
  `qoder` keeps its own driver (commit message of `c241ac559c`, not
  checked). This supports P1435: the ids of the engines are data.
- **P1714 (from the complete read, `372ee8c9fb`, v0.1.201):** a phone
  that is paired to the owner's computer may now save an
  OpenAI-compatible key with an address. The address must be `https`,
  and it passes only together with a key that is not empty
  (`server/provider-key-check.ts:24-26`, `:40`). The comment says that a
  saved key never follows an address that a phone chose (`:28-30`). This
  is the rule of P1714 for one path. The reference still gives the
  workspace key to an added server with its own address (the item
  above). The facts are in item 9.3 of the research section.
- **P1757:** the 409 of the Claude update is now
  `server/routes/instances.ts:564`.
- **P1759:** the start refusal is now `server/index.ts:8457`. The person
  waits clear a stale flag at `server/host/person-waits.ts:175-184`.
