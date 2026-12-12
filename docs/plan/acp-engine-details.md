# Plan: ACP engine details

The proposals from the research file
[`../research/features/acp-engine-details.md`](../research/features/acp-engine-details.md)
(batch 11, reference commit `42f86aefd`; updated on 2026-11-29 to commit
`238f2c67e`, the version commit of v0.1.187, on 2026-11-30 to commit
`fa1a92378`, and on 2026-12-02 to commit `54a74441f`, the tag v0.1.190).
Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.
Updated on 2026-12-11 to commit `3597bf62b6`, the tag v0.1.201: see the
section "Changes from the update to `3597bf62b6` (v0.1.200 and v0.1.201)".
The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project. A short path such as `core.ts` is in
`server/drivers/acp/`.

- **Steps:** 4 and 9. Also step 6 (P617), step 10 (P616, P1198, P1200
  (w2)), step 12 (P1205) and later steps (P614, P624).
- **State:** all open. Decide P609 first. The other proposals of this file
  add flags, data or hooks to its record.
- **The main finding:** the reference often chooses engine behaviour by the
  name of a driver. Examples: the approval levels
  (`packages/phone-protocol/src/approval-mode.ts:22-26`) and "shares our
  workspace" (`server/workspace.ts:16-18`). Our `AGENTS.md` forbids this:
  "Engine behaviour is gated by capability flags on the driver, never by a
  driver's name." But the ACP adapter of the reference is already a record
  of data, flags and hooks (`server/drivers/acp/core.ts:96-277`). So P609
  makes that record our contract, and P622 lists the name checks that it
  replaces.

## Proposals

- **P609 (decision and plan, step 9, `bot-engine`, decide first). An ACP
  adapter is one record of data, a small set of capability flags, and a few
  named hooks.** Follows the reference: `AcpSupport` is such a record
  (`core.ts:96-277`).
  - The flags of our first version, from the matrix of section 3.1 of the
    research file:
    - the kind of sign-in check: none, file, CLI or probe
    - `auth_failure`, with three values (`continue`, `fail`,
      `fail-request`, `core.ts:1096-1102`)
    - `refuse_before_spawn` (`core.ts:876-887`)
    - the model source, and `read_models_at_create` (`core.ts:351`,
      `:356-363`)
    - the selection channel (P612), `model_variants` and the effort channel
      (P613)
    - the fallback policy for a model that the session no longer offers
      (P612)
    - `restart_on_tool_change` (`core.ts:422`, `:954`)
    - `resume_method`: `load` or `resume` (`core.ts:1132`)
    - the place of the system text: in the prompt or in the setup
    - the status log (P615, `core.ts:215`).
  - The data: the static model list, `credential_env`, `engine_tools`, the
    limits and the texts.
  - The hooks: the sign-in check, the error classifier (`core.ts:353`) and
    the usage-limit scope (`core.ts:1384`, P614).
  - Source: section 3.1, `server/drivers/acp/capabilities.ts:4-23`,
    `server/drivers/acp/driver-hooks.ts:9-63` (16 optional hooks).
  - Judgment call: no release problem. The better part is the type. In the
    reference the record has string fields, and a flag with three values
    can get a fourth value. A Rust struct with enums cannot.
  - Rule conflict: none if we follow this record. The name checks of P622
    are the parts of the reference that break `AGENTS.md`.
  - Note (w2, update to `54a74441f`): Antigravity now sets
    `restartOnMcpChange` (`server/drivers/antigravity.ts:204`), and Mistral
    Vibe sets `modelVariants` (`mistral-vibe.ts:188`). In the reference the
    flag `restartOnMcpChange` also chooses how a leaving process stops
    (`core.ts:422`). P1214 splits the two meanings.
  - Options:
    - a. A Rust struct with an enum for each flag that has more than two
      values, and a trait object for each hook.
    - b. Follow the reference more closely: optional fields with string
      values, read at run time.
- **P610 (plan, step 4, `bot-protocol` and `bot-engine`). The model list is
  data in one JSON file with a schema, and each entry has its context
  window.** Follows the reference at `42f86aefd`: the model manifest has
  `id`, `name`, `aliases`, `status`, `contextWindow`, `minCliVersion` and
  `variants`. The load is strict and fails at start. The app offers only
  `current` models (`server/model-manifest/schema.ts:49-71`;
  `server/model-manifest/bundled.ts:6-23`). The context window comes from
  four sources, in this order (`server/context-budget.ts:7-13`): the
  engine report, the manifest entry, a guess from the model name, and the
  default.
  - Judgment call: start with the file. The reference first added the model
    of issue 1688 in code, with no context window on the row (commit
    `ad3ed7608`). It moved the lists to the file later (commit
    `5f245f96d`). That was work done two times.
  - A port of the schema credits T3 Code (MIT) in `NOTICE`
    (`server/model-manifest/schema.ts:1-3`).
  - Note (w2, update to `54a74441f`): the order of the context window is
    now at `server/context-budget.ts:8-14`. The order did not change.
- **P611 (plan, steps 4 and 9, `bot-engine`). The live model list of an
  instance keeps the last good list and says why it can be old. It reads a
  sign-out only from the classifier of the driver.** Follows the reference
  (`model-catalog.ts:35-54`; `custom-model-catalog.ts:72-77`).
  - A failed or empty read keeps the list. It marks the list
    `Unconfirmed { reason }`, with the reason `Failed`, `SignedOut` or
    `TimedOut`. Only the classifier of the driver gives `SignedOut`.
  - The startup cache is fresh for 6 hours.
  - This rule is the answer of the reference to "Sign-in to an engine, and
    engine CLIs that change" (v0.1.177, v0.1.178). A brief failure does not
    count as signed out.
  - Judgment call: the list is one value that the instance owns. In the
    reference it is a module map with the CLI path as its key
    (`opencode-go.ts:55-57`, the OpenCode case of P109). With one owner, a
    late read needs no generation counter to win the race
    (`opencode-go.ts:665-672`).
- **P612 (plan, step 9, `bot-engine`). The selection channel is one enum,
  and the engine confirms a switch before the prompt.** Follows the
  reference (`session-model-controls.ts:93-120`).
  - **Overtaken by v0.1.195, in its example:** `grok.ts:156-169` is removed
    code. The proposal stands. See the section "New proposals from the update to `26a102f16` (v0.1.195)". Overtaken again in v0.1.196: see "Proposals that the range changes (v0.1.197)".
  - The enum: `Argv`, `SetModel` (legacy) or
    `ConfigOption { config_id, unset_ids, agent_default }`.
  - A switch that the engine does not confirm fails the turn, and the
    prompt is not sent.
  - A driver states what it does with a model that the session no longer
    offers: `Fallback`, with one notice for each session, or `Fail`. In the
    reference, OpenCode, DeepSeek and Copilot fall back
    (`opencode-go.ts:701-705`, `deepseek.ts:419-425`, `copilot.ts:213-217`).
    Cline and Qwen fail (`cline.ts:148-150`, `qwen.ts:184-187`).
  - Judgment call: the refusal is a typed value with the offered models,
    for every engine. Today only the steering engine names the offered
    models (`grok.ts:156-169`). The others give "did not switch to <m>
    (still <x>)" as a plain `Error` (`session-model-controls.ts:115-118`).
    `AGENTS.md` asks for typed refusals.
- **P613 (plan, step 4, `bot-protocol`, extends the types of step 2).
  Reasoning is one type: `Reasoning::Effort(level)` or
  `Reasoning::Variant(id)`.** Follows the reference in meaning
  (`server/config.ts:252-258`):
  - **Overtaken by v0.1.195, in its example:** `grok.ts:464-484` is removed
    code. See the section "New proposals from the update to `26a102f16` (v0.1.195)". Overtaken again in v0.1.196: see "Proposals that the range changes (v0.1.197)".
  - effort levels for each model, with a fallback to the levels of the
    engine
  - opaque variants that the session reports
  - "Default" (send nothing) is not the same as "None"
    (`packages/phone-protocol/src/effort-levels.ts:10-16`;
    `src/components/ModelPicker.tsx:50-53`).
  - Judgment call: the reference refuses an effort and a variant together
    only at run time. It gives a 400 at save (`server/index.ts:2562-2576`)
    and a 409 at the turn (`server/member-turn.ts:4-14`). Our type cannot
    hold both. Also, check a saved variant at save time against the last
    list that the engine reported. `server/index.ts:2601-2607` checks only
    the flag.
  - The effort channel is a flag of the driver, with three values:
    - a config option
    - a live option, with a restart if the engine refuses it (the steering
      engine, `grok.ts:464-484`)
    - a command-line argument, so a new process (Cline,
      `cline.ts:117-119`).
  - Note (w2, update to `54a74441f`): Mistral Vibe became the tenth engine
    with variants (`mistral-vibe.ts:188`, commit `872c5e3ab`). Its
    discovery reads no variants, so the list comes only from a turn
    (`mistral-vibe.ts:14-17`). P1220 adds this case. The 400 at save is
    now at `server/index.ts:2576`.
- **P614 (new facts for P470 and P500, later step). A driver returns the
  scope of a usage limit as a typed value. The driver also says if a stop
  is a sign-out or a lack of credit.** Follows the reference for the scope
  (`opencode-go.ts:776-795`; `cline.ts:183-187`): `Engine` or
  `Models(Vec<ModelId>)`, with the model that the engine reported.
  - **Problem in the reference:** an ACP `auth_required` stop counts as a
    sign-out, unless English words say "credits" or "quota"
    (`server/host/limit-takeover.ts:89-93`). When a CLI changes its words,
    a bot with no credit goes into the sign-in path, or the reverse. The
    release problem: "Sign-in to an engine, and engine CLIs that change"
    (v0.1.177, v0.1.178), and section 6, "A bot at a usage limit"
    (v0.1.166, v0.1.175).
  - Also: `docs/opencode-go.md:72-74` says that a Go limit stops the whole
    account. The code stops only the Go models (`opencode-go.ts:782-787`).
    A test of the feature page against the code (P121, D19) finds this.
- **P615 (plan, step 9, `bot-engine`, with P133). A driver states if it has
  a status log. A test shows what each engine gets without one.** Follows
  the reference: the status log is an optional capability with a path and a
  parser (`core.ts:215`; `opencode-go.ts:692`; `qwen.ts:239`). Only OpenCode
  and Qwen have one.
  - Judgment call: the difference is small. With a log, a turn that waits
    out a usage limit in silence stops after 2 minutes. Without a log, it
    stops after 5 minutes, when the engine has no open request and no CPU
    use (`quiet-status.ts:323-326`, `:348`; `quiet-watch.ts:23-49`; commit
    `b3eefc4f2`). This is the area of "A turn or a wait that does not end"
    (v0.1.132). With the flag on record, the window can say why a turn
    stopped late.
- **P616 (new facts for P113, steps 9 and 10). The app offers a feature
  that needs an engine version only when the installed engine has that
  version. A test checks each pinned version against the minimum of each
  feature.**
  - **Problem in the reference:** the app installs DeepSeek Harness
    `0.2.2-rc.1` (`server/engine-versions.ts:37`;
    `server/harness/registry.ts:491`). Its approval plugin needs
    `0.2.2-rc.2` (`deepseek.ts:316`). The UI offers "Approve for me" by the
    driver name (`packages/phone-protocol/src/approval-mode.ts:41-46`). So
    on the copy that the app installs, the level promises a review that
    the installed version cannot give. The release problems: "The approval
    model changed" (section 6, v0.1.55, v0.1.74), and "Sign-in to an
    engine, and engine CLIs that change" (v0.1.101).
  - Better: the snapshot of the engine has the features of its version.
    The pin and the feature minimum are data in one place.
  - Also: read the version one time for each file identity (path, size,
    time), not before each start (`deepseek.ts:362-373`;
    `server/cli-version-probe.ts:15-30`).
- **P617 (new facts for P19, step 6). All keys of one engine have one place
  of storage.**
  - **Problem in the reference:** on the desktop, the main OpenCode key and
    the DeepSeek key go to the store of the OS
    (`server/routes/config.ts:596`, `:601`). The OpenCode provider keys stay
    as plain text in `config.json`
    (`src/components/keys/KeyPanels.tsx:23`; no `providerKeys` in
    `electron/`). The release problem: "A secret or an access right in the
    wrong place" (v0.1.19, v0.1.92).
  - Better: P19 puts every key in the keychain. This adds the provider keys
    of an engine to that rule. A test shows that no saved key is in a
    settings file.
  - Note (w2, update to `54a74441f`): the two lines that write an empty
    value are now `server/routes/config.ts:626` (DeepSeek) and `:631`
    (OpenCode). The fact did not change.
- **P618 (new facts for P103, step 9). New facts on writes into the engine
  config of the person.**
  - **Overtaken by v0.1.195, in part:** its note on the lines of `grok.ts`
    is moot; the file is removed. See the section "New proposals from the update to `26a102f16` (v0.1.195)". Overtaken again in v0.1.196: see "Proposals that the range changes (v0.1.197)".
  - **Problem in the reference:** the OpenCode local-model inject reads the
    `opencode.json` of the person with a plain `JSON.parse`. A file with
    comments does not parse. Then the app writes `{ $schema }` and its
    provider over the file (`opencode-go.ts:375-380`, `:416`). The same
    file has a JSONC parser, but this code does not use it
    (`opencode-go.ts:503-530`). The release problem: "A file written over
    after a failed read" (v0.1.103, v0.1.151).
  - Line drift: P103 cites `grok.ts:250`. At `42f86aefd` the write is at
    `grok.ts:251`.
- **P619 (new facts for P504, step 9). The agent folder of Pi is the model
  for the allow list, and it is in the reference itself.** Pi turns run
  with `PI_CODING_AGENT_DIR` in the data folder. Only `auth.json`,
  `models.json` and nine settings keys come from the folder of the person
  (`server/drivers/pi-agent-dir.ts:1-19`, `:115-144`).
  - **Problem in the reference:** OpenCode blocks only the Claude
    instructions and the project config of the folders of the app. The
    global OpenCode config, plugins and MCP servers of the person still
    load into bot turns and into the model probe (`opencode-go.ts:560-581`;
    `opencode-probe.ts:162-163`). Kimi, the steering engine and Qwen read
    the config files of the person (`kimi.ts:494-502`, `grok.ts:95-103`,
    `qwen.ts:22-28`). The release problem: "The person's own engine config
    reaches the bots" (v0.1.104, v0.1.170, v0.1.175).
- **P620 (new facts for P130, step 9). The data of the retry at 128
  tools.** Follows the reference: `engine_tools` is data of each adapter
  (OpenCode 24, the default 32). The learned limit has the instance and the
  model as its key (`opencode-go.ts:708-709`; `core.ts:889-893`;
  `server/tool-count-limit.ts:82-98`). The release problem that the retry
  answers: "The size of the tool list" (v0.1.101).
  - Judgment call: keep the learned limit in the store, with an expiry. The
    reference keeps it in memory only, so after each restart the engine
    refuses the first turn one more time.
- **P621 (plan, step 9, the later discovery PR of P102, `bot-engine`). One
  discovery client and one survey loop.** Follows the limits and the
  security rules of the reference (`custom-model-catalog.ts:12-16`,
  `:99-117`, `:165-171`, `:221-229`, `:303`).
  - Judgment call: the reference has three discovery clients: the shared
    one, `opencode-probe.ts:164-286` and `deepseek.ts:202-313`. It has two
    survey loops (`custom-model-catalog.ts:251-284`,
    `config-options.ts:98-121`). One client gives one set of limits and one
    set of tests.
- **P622 (new facts for P507, steps 4 and 9 and the UI steps). The rules
  that choose by a driver name.** Section 3.12 of the research file lists
  15 such rules. P507 and P113 name some of them. These are new:
  - "shares our workspace" for a backup: `server/workspace.ts:16-18`
  - the keys put into the environment of an instance:
    `server/config.ts:1106-1131`
  - a model refresh when the provider-key policy changes:
    `server/index.ts:1386-1392`
  - the usage meter of a plan: `server/plan-usage.ts:139`
  - variants shown as models, and typed model ids:
    `src/lib/model-choices.ts:10-22`, `:37-39`
  - the variant labels: `src/components/model-picker-reasoning.ts:9-17`
  - the local models offered: `src/components/local-model-probe.ts:23-26`
  - the tiles of the Cloud page: `src/components/CloudEngineSignIn.tsx:19-48`
  - the key row of an instance, by instance id:
    `src/components/keys/key-catalog.ts:289-296`.
  - Judgment call: it is the rule of `AGENTS.md`, not a release problem.
    The UI gives the Codex texts to an unknown driver
    (`src/components/DeviceSignIn.tsx:42`). That gives a wrong text, not a
    failure.
  - Note (w2, update to `54a74441f`): the key row of an instance is now at
    `src/components/keys/key-catalog.ts:296-303`, and the keys of an
    instance at `server/config.ts:1072-1096`. Both still choose by a name.
- **P623 (new facts for P503, step 9). A driver maps the words of a failed
  login to a typed outcome.**
  - **Problem in the reference:** the device controller has outcome codes,
    but no ACP adapter sets `failureReason`. So the app records an expired
    or refused login of the steering engine or of Kimi as `exited`
    (`server/drivers/device-auth.ts:148`; `grok.ts:72-84`;
    `kimi.ts:84-96`). The person sees no reason. The release problem:
    "Sign-in to an engine, and engine CLIs that change". v0.1.153 closed
    the same gap for Claude only: "An expired Claude sign-in is
    recognised".
- **P624 (later, the Pi step if it comes). The shell timeout of an engine
  is data: its unit, its default and its maximum.** Follows the reference
  for Pi: 120 s, at most 900 s. The app refuses a bad value before the
  command runs (`server/drivers/pi-mcp-extension.ts:607-615`).
  - Judgment call: one place for this policy. The reference has two files
    with two methods: a block before the command for Pi, and a hint after
    the command for Claude Code (`server/shell-timeout-hint.ts:3-22`).
  - Note (w2, update to `54a74441f`): the Pi lines moved. The default and
    the maximum are at `server/drivers/pi-mcp-extension.ts:100-101`, and
    the block at `:629-642`. The values did not change.
- **P625 (new facts for P508, step 9). A key that the person puts in the
  environment of a custom instance reaches that engine.**
  - Judgment call: the reference deletes every listed provider key that is
    not in `credentialEnv`. It also deletes a key that the person set on
    the instance on purpose (`core.ts:333-343`; `custom.ts:18-34`). A
    bring-your-own agent often needs such a key. Keep the removal of the
    keys of the server.

## New proposals from the update to `238f2c67e` (v0.1.187)

The research file has the changes in its section "Changes up to
`238f2c67e` (v0.1.187)". It covers the commits from `42f86aefd` to
`238f2c67e`. Each line of the reference here is at `238f2c67e`. No commit
of these proposals is in a release yet (v0.1.187 has no tag). The main
session gives these proposals their P-numbers.

- **P863 (new facts for P614 and P470: the recovery step that P469 adds ("Gaps that have no step" of `docs/plan/README.md`)). The scope of
  a usage limit is the provider of the failing model.** Follows the
  reference. An adapter whose engine serves several providers returns
  `LimitScope::Models(Vec<ModelId>)` with the known models of the provider
  that hit the limit. The failing model comes from a structured field when
  the engine gives one (the OpenCode log row has `providerID` and
  `modelID`), and else from the session model. A limit with no known
  provider, or a provider with no known model, is `LimitScope::Engine`
  (`server/drivers/acp/opencode-go.ts:788-807`;
  `server/drivers/acp/quiet-status.ts:96-99`, `:356-357`;
  `server/drivers/acp/core.ts:1384`; commits `645566fe8`, `2624b5105`).
  - A usage meter that covers only some models of an engine is a
    capability flag of the adapter (for example
    `usage_meter_covers_some_models`). The reference checks the driver name
    `opencode` for this (`server/limit-resets.ts:166-173`). `AGENTS.md`
    forbids a gate by a driver name, so we use the flag. P622 lists the
    other name checks.
  - The note "Also" of P614 is resolved: the user doc of the reference
    now agrees with the code (`docs/opencode-go.md:72-76`).
  - The reference finds a Go limit by a capital "Go" and a limit word in
    English (`opencode-go.ts:782`). Where the engine gives a typed error
    name (`GoUsageLimitError`), our adapter reads the name, and the words
    are the fallback.
- **P864 (new facts for P624 in "Gaps that have no step" of `docs/plan/README.md`; the Pi adapter if it comes, and
  a Claude adapter, which P601 waits for). After a shell call that hit its time limit, every engine
  tells the bot that the outcome is unknown.** The shell policy data of
  P624 gets one more field: the text after a stopped command. It says that
  a command that changes something outside the shell may have done its
  work, and that the bot must check the real state before it runs the
  command again. A whole-disk search does not get it
  (`server/shell-timeout-hint.ts:9-11`, `:17-23`, commit `e9b81c01e`).
  - **Problem in the reference:** only the Claude Code `Bash` tool gets
    this text, through a `PostToolUseFailure` hook
    (`server/shell-timeout-hint.ts:14`, `:26-29`; `server/index.ts:5427`).
    A Pi command that its 120 s limit stops gets no such text
    (`server/drivers/pi-mcp-extension.ts:92-93`). The commit text says
    that the old note "reads as a failure and invites a second merge, push
    or payment". So on Pi, a bot can still do the same work two times.
    Inferred from the code, not tested. The release problem: "The same
    work done or delivered two times, or lost" (v0.1.74, v0.1.83).
- **P865 (new facts for P624 in "Gaps that have no step" of `docs/plan/README.md`; the Pi adapter if it comes). The agents server
  of a Pi turn gets the start time of the other engines.** Follows the
  reference: at least 20 s for the `agents` server, 8 s for each other
  local command server, and no time from a custom server's config
  (`server/drivers/pi-mcp-servers.ts:49`;
  `server/drivers/pi-mcp-extension.ts:85`, `:107`; commits `696a3bfb6`,
  `87fdf2c5d`). P862 of [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)
  puts this time in one function for every driver.

## New proposals from the update to `fa1a92378` (after v0.1.187)

The research file has the changes in its section "Changes up to
`fa1a92378` (after v0.1.187)". It covers the commits from `238f2c67e` to
`fa1a92378`. Each line of the reference here is at `fa1a92378`. No commit
of these proposals is in a release yet (v0.1.188 has no tag). The main
session gives these proposals their P-numbers. P959 to P961 are in
[`approval-levels.md`](approval-levels.md): the approval mode of each
level is data of the adapter record of P609.

- **P962 (new facts for P618, P103 and P19, step 9). Each engine config
  file that holds a key is written in one atomic step with mode 0600, by
  every adapter.** Write a temporary file with mode 0600 in the same
  folder, then rename it over the old file.
  - **Problem in the reference:** commit `9d238a0a2` gives mode 0600 to the
    files of three adapters only: Droid, Hermes and OpenCode
    (`server/drivers/acp/droid.ts:46-53`; `hermes.ts:86-93`;
    `opencode-go.ts:456-461`). Kimi and the steering engine still write the key of a
    local host into `config.toml` with no file mode (`kimi.ts:434`, `:456`,
    `:458`; `grok.ts:247`, `:251`).
    The three fixed writes put the new text first, then call `chmod`, and
    ignore a `chmod` error. So a file that exists with a wider mode holds
    the key in that mode until the `chmod` runs, or for good when it
    fails. The release problem: "A secret or an access right in the wrong
    place" (v0.1.19, v0.1.92, v0.1.101).
  - Better: one helper of `bot-engine` for each such write, and a test
    that each adapter that writes a key uses it. With P103 (an engine home
    that the app owns), the person's own files are not written at all.
  - Follows the reference, and is already in P618: never write over a
    file that does not parse. Droid throws (`droid.ts:70-74`). OpenCode
    still writes `{ $schema }` over it (`opencode-go.ts:415-420`).
  - P962 of [`engines-and-accounts.md`](engines-and-accounts.md) is the
    same proposal, for files outside the data folder. It has one number
    in both files.
  - Note (w2, update to `54a74441f`): still needed. `kimi.ts`, `grok.ts`,
    `droid.ts`, `hermes.ts` and `opencode-go.ts` have no diff in the range.
    The new local host Rapid-MLX adds one more key that these files can
    hold (`server/drivers/local-inject.ts:26`, `:133-141`). P1206 is
    about that key.
- **P963 (new facts for P611, steps 4 and 9). "Unconfirmed" is a field of
  the model list that the adapter returns, not a mark on the object.
  After a partial read, keep the models of a provider whose login is on
  file.**
  - Follows the reference for the rule: an OpenCode read with no Go model
    keeps the Go models of the last good list while a Go login is on file,
    and the list is read again at the next start
    (`opencode-go.ts:241-276`, `:318-323`; commits `b86489f07`,
    `e4a8ebbca`). In our design the adapter returns
    `ModelList { models, state: Confirmed | Unconfirmed { reason } }`, and
    the reason `PartialRead` joins `Failed`, `SignedOut` and `TimedOut`.
  - **Problem in the reference:** the startup cache knows an unconfirmed
    list only by object identity, in a `WeakSet`
    (`server/startup-model-catalog.ts:84-88`, `:124`). Commit `e4a8ebbca`
    fixed one case where a copy lost the mark. From the code, not run:
    `resolveModels` passes the list through `mergeLocalInject`, which
    makes a new object outside a test (`opencode-go.ts:800`;
    `server/drivers/local-inject.ts:414-418`). So the mark can still miss
    the cache. A later start then skips the engine read while the saved
    time is less than 6 hours old (`core.ts:356-362`;
    `server/startup-model-catalog.ts:154-155`), and the merged list can
    stand, the result that the text of `e4a8ebbca` says it prevents. The
    3-hour refresh timer of OpenCode can read sooner. The test writes
    the cache directly, so it does not see this
    (`opencode-go.test.ts:836-837`). The copy also loses its prices
    (`opencode-go.ts:58`, `:841`, `:848`).
  - Judgment call: no theme of section 5 of `changelog.md` names this
    exactly. The nearest is "Sign-in to an engine, and engine CLIs that
    change" (v0.1.177, v0.1.178), which P611 already answers: OpenCode 2
    answers from a shared service before its own refresh is done.
  - P963 of [`engines-and-accounts.md`](engines-and-accounts.md) is the
    same proposal, seen from the startup cache. It has one number in both
    files.
  - Note (w2, update to `54a74441f`): still needed. `opencode-go.ts` and
    `server/startup-model-catalog.ts` have no diff in the range. The new
    object of `mergeLocalInject` is now at
    `server/drivers/local-inject.ts:448` (the test return at `:446`).

## New proposals from the update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". It covers the commits from `fa1a92378` to
`54a74441f`, the tag v0.1.190 of 2026-12-01. Each line of the reference
here is at `54a74441f`. The VD labels are temporary. The main
session gives the P-numbers. The numbers of the problems follow the order
of the table in section 5 of `docs/research/changelog.md`.

- **P1198 (plan, step 10, with the ACP core of step 9). The facts that
  decide a permission and the text of the card are two types.** The ACP
  core of step 9 keeps one record of tool calls for each turn. It is a
  pure fold over `tool_call` and `tool_call_update`: a field that an
  update leaves out or sends as null keeps its value, and a new
  `tool_call` with the same id starts again. When a request comes, the
  core makes two values one time:
  - `PolicyFacts`: the tool, the command, the paths and the sandbox flag,
    from the request alone. The decision function of step 10 takes only
    this type.
  - `CardText`: the summary and the reason, from the record with the
    request on top.

  An adapter cannot merge the record into `PolicyFacts`. The compiler
  refuses it, because the decision function does not take `CardText`.
  - Follows the reference for the card: the summary comes from the record
    and the tool from the request (`server/drivers/acp/core.ts:592`,
    `:601-604`; `server/drivers/acp/tool-call-details.ts:11-32`; commits
    `6e082e4cb`, `a52947e7b`). The vendor facts: Mistral Vibe 3.1.2 sends
    only the id, and Kimi Code 2.4.1 leaves out `kind` and `rawInput`
    (`tool-call-details.ts:1-4`).
  - **Problem in the reference:** the first commit fed the merged record
    into the tool name, which drives the automatic verdict, saved grants
    and the decision log. A second commit took it back the same day
    (`a52947e7b`). The DeepSeek adapter still merges its own record into
    the request before the core reads it (`core.ts:569`;
    `deepseek.ts:388-398`). So for DeepSeek the merged `kind: "execute"`
    and `rawInput` feed the policy, and for the other engines they do not.
    The release problems: #9 "The approval model changed" (section 6 of
    `changelog.md`, about ten changes from v0.1.16 to v0.1.177) and #6 "A
    feature added, then removed or reversed".
  - Source: research section "Changes up to `54a74441f`", item 3, and
    3.9.2.
  - The same proposal is in [`driver-contract.md`](driver-contract.md),
    with the same label.
  - The same idea as P1197 in [`acp-core.md`](acp-core.md). The main
    session decides if they merge.
- **P1200 (plan, step 10). A request whose command is not known asks
  the person.** When the request has no `rawInput`, the safety floor runs
  on the command of the record of P1198. When neither has a command, the
  request asks the person, also at a level that answers alone.
  - **Problem in the reference:** `acpAnswersAlone` is true for a request
    with no `rawInput`, because the list of its commands is empty
    (`server/drivers/permission-command.ts:58-61`, `:69-74`). On the path
    that answers alone (`core.ts:587`), a request with only an id passes
    the safety floor, even when its earlier `tool_call` named a command.
    That path is the legacy `fullAuto` with no approval mode, and the
    `allowsAlone` hook of Antigravity. Inferred from the code, not run.
    The release problem: #5 "A secret or an access right in the wrong
    place", near "data_sql read-only gate bypasses closed" (v0.1.128). The
    reach in the reference is small, so this is also a judgment call.
  - Source: research section "Changes up to `54a74441f`", item 3.
  - The same idea as P1199 in [`acp-core.md`](acp-core.md). The main
    session decides if they merge.
- **P1214 (plan, step 9, a flag of the record of P609). The flag that
  says "a resumed session cannot change its MCP servers" is apart from the
  way a process stops.** The adapter record gets
  `resume_keeps_mcp_set: bool`. With it, the core starts a new process
  when the MCP set of a session changes. How a leaving process stops is a
  separate value of the record. With P599 (a stable bearer for each
  thread), such an engine starts again only when the grants change.
  - Follows the reference for the restart: Antigravity now restarts when
    its MCP bearer changes, because "session/resume in a live process keeps
    the MCP registrations it opened first"
    (`server/drivers/antigravity.ts:202-204`; `core.ts:945`, `:953-970`;
    commit `be32e53f6`).
  - **Problem in the reference:** the one flag `restartOnMcpChange` also
    chooses `retireChild` for a leaving process (`core.ts:422`). So a flag
    about MCP sets changes how a process stops. Also, Antigravity is a cold
    start of about 1 GB (`antigravity.ts:205`). A bearer that changes each
    turn gives a cold start each turn. Inferred, not run. The release
    problems: #4 "Sign-in to an engine, and engine CLIs that change" (the
    HTTP 401 of an old bearer; v0.1.14, v0.1.54, v0.1.177) and #12 "Memory
    and the number of processes" (v0.1.110, v0.1.118, v0.1.180).
  - Source: research section "Changes up to `54a74441f`", item 2, and the
    flag table of 3.1.
  - The same idea as P1215 in
    [`engine-process-lifecycle.md`](engine-process-lifecycle.md) and
    P1216 in [`acp-core.md`](acp-core.md). The main session decides if
    they merge.
- **P1220 (plan, step 4 and step 9, with P613). The reasoning option is
  read from the session for each engine. Discovery of variants is a
  separate capability.** The core looks for the reasoning option in the
  config options of each session, for every adapter
  (`config-options.ts:41-44` has the four ids). The flag
  `discovery_lists_variants` says only if discovery can give the list
  before the first turn.
  - Follows the reference for the channel: the variant goes as
    `session/set_config_option` (`mistral-vibe.test.ts:141-181`).
  - Judgment call. In the reference one flag, `modelVariants`, means "the
    engine has variants" and also turns on the row. So when vibe-acp 3.1.2
    added a `thinking` option, the picker showed no row until a driver
    change (`mistral-vibe.ts:14-17`, `:188`; commit `872c5e3ab`). The
    release problem: #4 "Sign-in to an engine, and engine CLIs that
    change". The fix of the reference is a flag, as our rule asks, so we
    can keep the reference.
  - Source: research section "Changes up to `54a74441f`", item 1, and 3.5.
- **P1206 (plan, step 9, with P103 and P962). A local model host gets
  its key only after it proves who it is, at discovery and at turn
  time.** A local host is a typed record with its address, its platforms
  and a check that runs with no key. The adapter gets the key of a host
  only from a check of the same start or turn.
  - Follows the reference for discovery: the first request to Rapid-MLX
    has no key. Only after a 401, and only with `RAPID_MLX_API_KEY` set,
    it checks the shape of `/health` and then asks with the key. A
    platform other than macOS never asks port 8000
    (`server/drivers/local-inject.ts:241-261`, `:391-392`; commits
    `165c591ab`, `bc215cdec`).
  - **Problem in the reference:** the check runs only in discovery, for
    one host. At turn time `hostApiKey` gives `RAPID_MLX_API_KEY` to the
    adapters with no check (`local-inject.ts:133-141`). The other hosts
    send their key on the first discovery request to any program on their
    port (`:247`). Inferred from the code, not run. The first commit
    (`04520d622`) sent the key to any program on port 8000, and a fix came
    two commits later. The release problem: #5 "A secret or an access
    right in the wrong place" (v0.1.19, v0.1.92, v0.1.101).
  - Source: research section "Changes up to `54a74441f`", item 4, and 4.4.
- **P1205 (plan, step 9 and step 12). Each MCP call of an engine maps to
  a server and a tool by the names that the driver gave the engine.** The
  driver keeps the map from the name that it gave each server to the
  server of our own. It turns each tool event into `ToolRef { server, tool
  }` one time. One function decides if the images of a call go to the chat
  or stay with the model. The fake ACP CLI of step 9 has a test that runs
  this rule through the core.
  - Follows the reference for the rule: the screenshots of the app's own
    `computer` and `browser` servers, mounted in this turn, stay out of
    the chat (`server/mcp-tool-images.ts:41-61`; `core.ts:767`, `:1023`;
    commits `7c2ed6857`, `02451863a`).
  - **Problem in the reference:** the ACP core finds such a call by the
    title `mcp__<server>__<tool>`, with the name that the core sent. ACP
    does not fix a format for a title. Copilot gets `browser` and
    `computer` under new names (`copilot.ts:229-243`, `:257`). So for
    Copilot the check probably does not match, and a picture of the
    person's screen still reaches the chat. Inferred, not run. No test runs
    the rule through the core. The release problem: #5 "A secret or an
    access right in the wrong place" ("Web pages no longer get owner
    access", v0.1.113; "each bot reaches only its own AI account's
    sign-in", v0.1.181).
  - Source: research section "Changes up to `54a74441f`", item 5, and
    3.9.6.
  - The same idea as P1204 in [`acp-core.md`](acp-core.md). The main
    session decides if they merge.
- **P1225 (new facts for P61, step 9). Two more keys show that a deny
  list needs an update for each new key.** The core of the reference
  deletes each key of its lists that the adapter does not name. The range
  added `OMB_BOAT_SIGN_IN` and `OMB_CARTESIA_API_KEY` to the workspace list
  (`server/credential-env.ts:22`, `:27`; commits `2576853d6`,
  `2bfb07681`). A new key that nobody adds to the list reaches each engine
  process. P61 (an allow list) closes this. No new rule: this adds
  evidence to P61. The release problem: #5 ("Cloud secrets over a pipe,
  not the environment", v0.1.92; secrets "no longer visible to a Codex
  bot's shell commands", v0.1.101).
  - Source: research section "Changes up to `54a74441f`", item 6, and 3.6.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". It covers the commits from `b73c43d5e` (the tag
v0.1.192) to `eb9059671` (the tag v0.1.193). Each line of the reference
here is at `eb9059671`. The numbers of the problems follow the order of the
table in section 5 of `docs/research/changelog.md`.

- **P1331, adapter part (plan, step 9, `bot-engine`, with P623). An empty end of a turn
  asks the adapter for the state of its sign-in.** This is part of P1331 of
  [`recovery-and-pausing.md`](recovery-and-pausing.md) (with its `Driver` part in
  [`driver-contract.md`](driver-contract.md)), so it gets one P-number.
  This part adds the typed source of the state. The ACP core of step 9
  gives an adapter one optional function: after a turn that ended with
  nothing said, it returns `SignInLost` or nothing. With `SignInLost` the
  turn ends with the typed stop reason "auth required" and the setup
  flag, not with "empty turn". The adapter gets the state from a typed
  source with a version: an error code of the engine that a test fixture
  of that CLI version holds, or a sign-in status command of the CLI. Each
  word pattern is data of the adapter, with the CLI version that it was
  seen on.
  - Kind: follows the reference for the core and the stop reason
    (`server/drivers/acp/turn-state.ts:180-182`, `core.ts:500`,
    `driver-hooks.ts:59`; `cd3cb098f4`). Better than the reference for the
    source.
  - **Problem in the reference:** Kimi finds the lost sign-in by the words
    of the error ("authentication required", and not "mcp") and by the
    revoked mark in the private token file of the CLI
    (`kimi-expired.ts:8-16`, `kimi.ts:45-65`, kimi-code 2.5.2). A new
    wording or a new file layout makes the check silent, and the turn
    ends as "empty turn" again. The release problem: #4 "Sign-in to an
    engine, and engine CLIs that change" ("An expired Claude sign-in is
    recognised", v0.1.153; "a brief sign-in hiccup is no longer reported
    as signed out", v0.1.177).
  - Importance: medium.
- **P1323, driver part (plan, step 9, with the usage store of P378 to P383).** This is
  part of P1323 of [`usage-and-budgets.md`](usage-and-budgets.md), so it gets
  one P-number. **The token
  count of an engine with no usage in its reply is a capability of the
  driver, with bounds that the core owns.** A driver states where its
  usage comes from: the reply, a usage update, or a log of the CLI. For a
  log, the core gives the adapter a reader with a byte limit, a time limit
  and no links. The core reads it before the turn settles.
  - Kind: judgment call. The reference reads the private session log of
    Kimi, `wire.jsonl`, with these bounds: only the appended bytes, at
    most 32 MiB, no links, a session id of `[\w-]+`, and a wait of up to
    2 s for the end record inside the turn (`kimi-usage.ts:13-36`, `:67`;
    `core.ts:1286`, `:1321`; `7dc7efbdba`). Before, each Kimi turn was
    booked with 0 tokens. After a Stop it books nothing (`18dc199a03`).
    So a stopped turn shows 0 tokens. The release problem: #13 "Usage and
    cost numbers corrected" ("count cache reads in a turn's input",
    v0.1.92; "Cached input is counted", v0.1.170). The log is private to
    the CLI, so it is also #4. We may book the tokens of a stopped turn
    when the log has them. The author decides.
  - Importance: medium.
- **P1324 (plan, step 9, a field of the record of P609). The minimum
  version of an engine is data of the adapter, and the core checks it at
  each `initialize`.** The core reads the version that the engine
  reports in `initialize` and compares it with the minimum of the
  adapter. An older engine ends the turn with a typed setup refusal that
  names the version. A version with no `x.y.z` is "not known" and the
  status shows it. It does not pass in silence.
  - Kind: better than the reference.
  - **Problem in the reference:** the core checks no minimum version
    (`version-probe.ts:20-31` is not called by the core). Only the
    Antigravity adapter checks one, in two places
    (`antigravity-acp.ts:541`, `antigravity.ts:271-272`,
    `antigravity-runtime.ts:232-248`; `ac1c8436d6`). A version string with
    no `x.y.z` passes (`antigravity-runtime.ts:236-238`). The other
    engines run until a call fails. The release problem: #4 ("recover
    after upgrading", v0.1.54; "failed on Codex 0.160", v0.1.101).
  - Importance: medium.
- **P1325 (plan, step 9). The `clientInfo` of `initialize` is one constant:
  the name of our app.** No adapter can change it.
  - Kind: follows the reference (`driver-hooks.ts:12`, `core.ts:1084`;
    `f17564b6d2`). Before, the reference gave the name of another editor
    to an old Antigravity runtime, to get models that runtime keeps for
    that editor. Then it removed that. The release problem: #6 "A feature
    added, then removed or reversed".
  - Importance: low.
- **P1326 (plan, step 9, with P103). The app never opens the token file of
  an engine CLI.** A sign-in check looks only at the presence, the size
  and the time of the file, or runs a status command of the CLI. A CLI
  that needs a sign-in method gets one only when a key is set or the file
  exists.
  - Kind: better than the reference. The reference does this for Gemini
    and Antigravity (`gemini.ts:14-27`, `antigravity-acp.ts:333-337`;
    `4c8aa6709a`, `ab2fba1369`).
  - **Problem in the reference:** in the same release, Kimi still parses
    the token values of its CLI, and now reads them again after each empty
    turn (`kimi.ts:34-43`, `:45-65`). So the rule depends on the engine.
    The release problem: #5 "A secret or an access right in the wrong
    place" (Credentials in "process arguments", v0.1.19; secrets "no longer
    visible to a Codex bot's shell commands", v0.1.101).
  - Importance: medium.

### New facts at `eb9059671` for proposals that exist

- **P623:** the Kimi adapter now maps the error `-32000` "Authentication
  required" to `invalid_credentials`, and an empty turn with the revoked
  mark to `auth_required` (`kimi-expired.ts:12-16`, `kimi.ts:609-613`).
  This closes P623 in part, for a Kimi turn. The device sign-in controller
  was not read again. See P1331 of
  [`recovery-and-pausing.md`](recovery-and-pausing.md).
- **P61 and P1225:** the train `52e796a492` made
  `stripWorkspaceCredentialEnv` compare names without case
  (`server/credential-env.ts:58-62`), but the ACP core still deletes keys
  by their exact name (`core.ts:341-343`). See P1328 in
  [`acp-core.md`](acp-core.md).

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`, the tag v0.1.195. The main session gives the P-numbers. "The
steering engine" (the engine of `server/drivers/acp/grok.ts`) and the
Cursor ACP engine are removed in v0.1.194 (commit `08555d2757`). "The SDK
coding engine" is the new engine in `server/drivers/grok-build/`.

- **P1427 (steps 9 and 10, with P1423 of
  [`driver-contract.md`](driver-contract.md) and the plan of the approval
  levels). An engine that checks its own actions never runs at the level
  Ask.** The runtime refuses Ask on it with a typed refusal, and the level
  picker shows why: the engine checks its own actions and shows no cards.
  A bot that moves to such an engine from Ask goes to the engine's nearest
  level only when the person chooses it.
  - Problem in the reference: at Ask the SDK coding engine runs exactly as
    at Auto. Its policy reads only "full access or not"
    (`server/drivers/grok-build/driver.ts:62-66`), but
    `supportsApprovalMode(_, "ask")` is true for each driver
    (`packages/phone-protocol/src/approval-mode.ts:22-26`). The backend
    sends no signal that Ask shows no card. Only a document page of the
    reference says it, and it adds that the never-run list does not cover
    the SDK's shell (`docs/grok-build.md:45`, `:54-55`). The person who
    chooses Ask expects a card before an action. The release problem: "The
    approval model changed" (changelog section 5; v0.1.55, v0.1.74,
    v0.1.109). Same class as P616.
  - Importance: medium.

- **P1428 (step 9, a field of the record of P609). An engine's own picture
  tool is a capability with its off switch.** The record has
  `own_image_tool: Option<{ tools, turn_off }>`, where `turn_off` is the
  env or the arguments that turn the tool off. A contract test checks that
  a driver with the field obeys `no_engine_images` for each turn.
  - Problem in the reference: the engine with a picture tool is chosen by
    name (`shared/engine-images.ts:36`, `:40`). At `26a102f16` the branch
    at `:40` names a removed kind (`server/harness/registry.ts:140-142`).
    The SDK coding engine has an image tool in its SDK
    (`server/drivers/grok-build/acp-updates.ts:111-114`), but it is not in
    that list, and it has no `applyTurnEnv`. So `noEngineImages`
    (`server/contracts.ts:141-143`) does not turn it off. A picture from a
    turn that no person started is made under the person's account, and
    then `engineImages.land` drops it (`server/index.ts:6369`;
    `server/engine-images.ts:78-84`). The release problems: "A feature
    added, then removed or reversed" (v0.1.194: the picture rule of
    `1e6e057382` names an engine that the same release removed), and
    "Usage and cost numbers corrected" (v0.1.178: background work counts
    only its own cost). A judgment call for the second one.
  - Importance: low. Whether the SDK can turn its image tool off is not
    verified.

- **P1429 (step 4, `bot-protocol`, with P610). The `updatedAt` of a bundled
  model list is not after the build time.** A check at build refuses a
  bundled list whose `updatedAt` is later than the build time. The loader
  orders the bundled, cached and fetched lists by `updatedAt`, and refuses
  a fetched list that is more than a small tolerance ahead of the clock.
  - Problem in the reference: the schema allows an `updatedAt` up to 24 h
    in the future (`server/model-manifest/schema.ts:33-34`, `:84`, `:89`),
    but the loader keeps the bundled list over an older disk copy
    (`server/model-manifest/manifest.ts:115-116`). A bundled stamp ahead
    of the clock beat a list that was written one minute before, and the
    wiring test failed. Commit `5c499fe7cd` moved the stamp back
    (`server/model-manifest/model-manifest.json:3`). Such a stamp can also
    hold installs on the bundled copy for up to a day. The release
    problem: "Tests that fail by chance, and a red main branch" (v0.1.77,
    v0.1.99, v0.1.133).
  - Importance: low.

### Proposals that the range changes (v0.1.195)

- **P609:** stronger. The SDK coding engine is a whole new engine written
  as one `AcpSupport` record and a bridge process
  (`server/drivers/grok-build/driver.ts:124-193`). The core changed by one
  argument (`authMeta(env, instanceId)`, `server/drivers/acp/core.ts:231`).
  Two of its facts are outside the record: the patch
  `localComputerMcp = false` (`driver.ts:203-204`) and the reviewer list
  (`approval-mode.ts:45`). See P1423 of
  [`driver-contract.md`](driver-contract.md).
- **P612:** the judgment call keeps its reason, but its example is
  overtaken by v0.1.195: "only the steering engine names the offered
  models (`grok.ts:156-169`)" is removed code. No remaining adapter was
  checked for a refusal that names the offered models (not verified). The
  rest of P612 stands.
- **P613:** the example of a live effort option with a restart when the
  engine refuses it (`grok.ts:464-484`) is removed code (overtaken by
  v0.1.195 as an example). Whether a remaining engine changes effort live
  is not verified. Keep the three-value flag only if one of our adapters
  needs the live value.
- **P616:** new example of the same class: Ask on the SDK coding engine
  promises a card that the engine never shows. See P1427.
- **P618:** the note on the line drift of `grok.ts:250` and `:251` is
  overtaken by v0.1.195: the file is removed.
- **P619:** the steering engine (`grok.ts:95-103`) leaves the problem
  list. Kimi and Qwen stay (not checked again at `26a102f16`).
- **P622:** new rules by driver name for the SDK coding engine:
  `server/engine-limits.ts:109`, `server/engine-memory.ts:57`,
  `shared/limit-backup.ts:2`, `server/suggested-reply/light-model.ts:57`,
  `server/perf/perf-report.ts:21`, `server/config.ts:1105`, and the
  picture rule `shared/engine-images.ts:36`, `:40`, `:44`.
- **P623:** the steering engine (`grok.ts:72-84`) leaves the evidence.
  Kimi stays (`kimi.ts:84-96`, not checked again).
- **P962:** the steering engine (`grok.ts:247`, `:251`) leaves the
  problem. Kimi stays as the one adapter that writes a key with no file
  mode (not checked again).
- **P1324:** new facts. The Antigravity adapter has two thresholds now. A
  found or saved CLI is chosen at 1.5.0 or later (`servesAcp`,
  `server/drivers/antigravity-runtime.ts:201`, `:319`, `:333`), then
  refused below 1.5.1 (`servedHere`, `:302-305`; `:284`). So a person's
  own CLI at 1.5.0 is chosen and then refused with the words of the
  Classic runtime (`:293`), with no `missing` mark, while the updater uses
  1.5.1 (`:243-245`; `server/engine-updates-host.ts:53`). Read from the
  code, not run. This supports P1324: one minimum, in one place. The cited
  `antigravity-acp.ts:541`, `antigravity.ts:271-272` and
  `antigravity-runtime.ts:232-248`, `:236-238` are `:540`, `:280-281`,
  `:284-300`, `:288-290`.
- **P1325:** the removed engine of `grok.ts` was the one engine that read
  `initialize._meta.clientType` (`grok-signals.ts:6-9` at `eb9059671`). No
  adapter sets `initializeMeta` now. The proposal stands.
- **P615:** the cited `quiet-status.ts:323-326` and `:348` are `:325-328`
  and `:350`.
- **P1326:** the cited `antigravity-acp.ts:333-337` is `:332-336`.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The research file has the changes in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference here is at
`2bd09a761d`, the tag v0.1.197. The main session gives the P-numbers. "The
steering engine" (the engine of `server/drivers/acp/grok.ts`) returns in
v0.1.196 (commit `9364a21d41`), with the same code as at `eb9059671`. Its
lines move: old 15-273 by +1, old 274-630 by +5, old 631-636 by +7, old
637-659 by +8.

- **P1606 (step 9, with P619 and P103). An adapter never writes a file in a
  home that the person owns.** When an engine mode needs a config file,
  the adapter writes it only in the engine home that the app owns for the
  instance. It uses a TOML library that keeps the format of the file (for
  example `toml_edit`, MIT or Apache-2.0). When the instance uses the
  person's own home, the mode is off, and the capability says so. P619 is
  about what an engine reads from the person's files. P1606 is about what an
  adapter writes into them.
  - Problem in the reference: the steering engine's driver enables the
    engine's steer by a write into the engine's `config.toml`. At each
    turn of a signed-in account, it adds `follow_up_behavior = "steer"`
    (`server/drivers/acp/grok.ts:394-419`, called at `:643`). It finds the
    place with a TOML reader written by hand
    (`server/drivers/acp/grok-follow-up.ts:75-113`).
    The CLI has no flag or env for it (`grok.ts:374-376`). When `GROK_HOME`
    is not set, that file is the person's own `~/.grok/config.toml`
    (`grok.ts:34-36`; `server/env-path.ts:215-217`). So the app changes how
    the person's own CLI behaves outside the app. The release problem:
    "The person's own engine config reaches the bots" (changelog section
    5: v0.1.104, v0.1.170, v0.1.175), here in the other direction.
  - Importance: medium.

### Proposals that the range changes (v0.1.197)

- **P609:** stronger. The patch `localComputerMcp = false` after `create`
  (`driver.ts:203-204` at `26a102f16`) is gone. The SDK coding engine now
  sets `localComputerFullAccessOnly: true` in its record
  (`server/drivers/grok-build/driver.ts:170-171`). The return of the
  steering engine needs about 20 lists by name outside the driver (P1423
  of [`driver-contract.md`](driver-contract.md)).
- **P611 (new facts):** a model config file can start a read of the list.
  The hook `modelConfigMtimeMs` (`server/drivers/acp/core.ts:127`) gives
  the time of one file, and a fresh saved list is read again when that
  file is newer (`server/startup-model-catalog.ts:161-162`). Follows the
  reference: the saved `checkedAt` is the time when the read began
  (`:152-155`). Problem in the reference: OpenCode checks only its global
  `opencode.json` (`server/drivers/acp/opencode-go.ts:793`), but its own
  permission reader lists other files that OpenCode reads
  (`opencode-go.ts:605-627`). An edit there leaves a list up to 6 hours old
  (`startup-model-catalog.ts:14`). Add to P611: an adapter declares all
  its config inputs (paths and env names), and the cache keeps a
  fingerprint of them. No row of changelog section 5 fits this exactly,
  so it is a judgment call. It also depends on how OpenCode reads its
  files, which is not verified.
- **P612:** its example is live again: the steering engine names the
  models that a sign-in offers (`grok.ts:157-170`). The note of v0.1.195
  is overtaken.
- **P613:** its example is live again: the effort option of the steering
  engine with a restart when the engine refuses it (`grok.ts:469-489`).
  Devin is a second example of a variant select that holds effort levels
  (P1607 of [`decision-model.md`](decision-model.md)).
- **P618:** the lines `grok.ts:250` and `:251` are now `:251` and `:252`.
- **P619:** the steering engine is back in the problem list
  (`grok.ts:96-104`). It also writes the person's config (P1606).
- **P622 (new rules by driver name):** `devinVariantEfforts` checks
  `driverKind !== "devinAgent"` (`server/decider/turn-effort.ts:66`,
  commit `9dcbc4ac10`). The list "shares our workspace" moved from
  `server/workspace.ts:16-18` to `shared/recovery-compatibility.ts:2-4`,
  and the window reads it too (commit `43859390f0`). The return of the
  steering engine adds `grokAgent` to the lists of item 1 of the research
  file of the driver contract, and the picture rule
  `shared/engine-images.ts:40` is live again.
- **P623:** the steering engine is back in the evidence (`grok.ts:73-85`).
- **P962:** the steering engine is back in the problem
  (`grok.ts:248`, `:252`): it writes an `api_key` into `config.toml` with
  no file mode, while `ensureGrokSteer` writes the same file at mode 0600
  (`grok.ts:410-414`).
- **P1325:** the steering engine sets `initializeMeta` again:
  `clientType: "extension"` (`server/drivers/acp/grok-signals.ts:6-9`;
  `grok.ts:537`). The proposal stands.
- **P1428:** "the branch at `:40` names a removed kind" is overtaken. The
  branch is live again (`shared/engine-images.ts:40`). The steering engine
  is now a live example with both the reader and the off switch in its
  record (`grok.ts:636`, `:642-644`), while the choice of its tool list is
  still by name. The rest of P1428 stands: the SDK coding engine's image
  tool is not in the list and has no off switch.

## Changes from the update to `68e42e6e61` (v0.1.198), batch 23

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`, the tag v0.1.198. The range adds no proposal to this file.

### Proposals that the range changes (v0.1.198)

- **P963:** the cited lines of `server/startup-model-catalog.ts` move. The
  `WeakSet` is `:85-89` (cited `:84-88`), the write of `checkedAt` is
  `:126` (cited `:124`), and the fresh-list check is `:224-225` (cited
  `:154-155`). The proposal stands. The file changes only for the queue of
  a small box (commit `8520873f20`), and that change does not touch the
  unconfirmed mark.
- **P611 (new facts of v0.1.197):** the config time check is
  `startup-model-catalog.ts:225` (cited `:161-162`). The stamp of the read
  start is `:215-218` (cited `:152-155`). The fresh limit of 6 hours is
  `:15` (cited `:14`). The facts stand.
- **P1428 and the retired table:** `RETIRED_DRIVERS` is now
  `server/harness/registry.ts:142-144` (cited `:140-142`). It holds only
  `cursorAgent`.

## Changes from the update to `741b0e8684` (after v0.1.198)

The research file has the changes in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684` (upstream main on 2026-12-07). The main session gives the
P-numbers. The new proposals P1708 and P1710 are in
[`acp-core.md`](acp-core.md), because they change the core.

### New proposals (after v0.1.198)

- **P1709 (step 4). Each source of a model list fails alone, and the probe
  of a CLI help is kept for its CLI version.** The model list of an engine
  is a merge of its sources: the CLI's own catalog, the custom models of
  the engine config, and the local models. A source that fails gives no
  rows. The other sources still give theirs, and the list records which
  source failed. The answer of a help probe is kept with the path and the
  version of the CLI, so a read does not start the CLI again until the CLI
  changes.
  - Kind: better than the reference.
  - **Problem in the reference:** commit `da5d00b65c` reads the Droid
    catalog from `droid exec --help`, with a limit of 15 s
    (`server/drivers/acp/droid.ts:121-130`). `resolveModels` awaits that
    probe outside its `try` (`:133`, `:135-154`). So a failed probe also
    drops the custom models of the person and the local models (`:155`).
    The probe cache keeps only a probe with one argument
    (`server/cli-probe-cache.ts:147`), so each model read starts the CLI
    again. Read from the code, not run. The release problems: "The same
    work done two times" and "One slow part blocks the others" (changelog
    section 5): on a small box the start-time reads wait in one queue
    (`server/startup-model-catalog.ts:129-132`).
  - Why: a local model that the person set up must not leave the picker
    because a help text did not load.
  - Source: `droid.ts:121-156`; `server/cli-probe-cache.ts:147`;
    `server/drivers/acp/droid-catalog.ts:23-44`.
  - Importance: low.
  - Related: P963, P611.
- **P1711 (step 9). The picker offers a variant only when the session can
  take it.** The variants that a model list shows for a model come from
  the same source that the turn checks: the effort option of the session.
  When the list comes from another source (a help text, a manifest), the
  adapter declares the config option that takes the variant, and the
  engine layer checks that option once after the session opens. A variant
  that the session cannot take is not shown.
  - Kind: better than the reference.
  - **Problem in the reference:** Droid now shows the effort values of
    the help text as variants (`server/drivers/acp/droid-catalog.ts:25-30`,
    `:39-40`; `modelVariants`, `droid.ts:223-224`). The turn applies a
    variant only through an effort option of the session, and throws when
    the session offers none (`server/drivers/acp/session-model-controls.ts:88-95`;
    `server/drivers/acp/core.ts:1254-1259`). So a CLI whose help lists
    efforts but whose session has no effort option fails each turn with a
    variant. Read from the code, not run. The release problem: "Sign-in to
    an engine, and engine CLIs that change" (changelog section 5): the help
    format is that of CLI 1.27.0 (`droid-catalog.ts:1-3`).
  - Why: a choice in the picker that always fails the turn is worse than
    no choice.
  - Importance: low.

### Proposals that the range changes (after v0.1.198)

- **P612:** its example in the reference is weaker now. On the
  `session/set_model` channel, the core confirms the model from the
  request, not from the reply (`server/drivers/acp/core.ts:1231`;
  `server/drivers/acp/session-model-controls.ts:69-71`, commit
  `da5d00b65c`). P1708 in [`acp-core.md`](acp-core.md) says what a
  confirmation is on that channel. The proposal stands.
- **The rows of the matrix (section 3.1):** MiniMax Code is a new ACP
  engine with `selectModel`, `modelVariants`, `images` and
  `resolveModelsOnCreate: false`, and with no `credentialEnv`
  (`server/drivers/acp/minimax-code.ts:85-128`). Droid now sets
  `modelVariants` (`droid.ts:223-224`). The proposals that turn these
  flags into data of an adapter stand.
- **P107 (in [`acp-core.md`](acp-core.md)):** MiniMax Code is a new
  example in the reference of what P107 asks for. The adapter sets the
  mode on each turn and stops the turn unless the reply of the engine
  echoes it (`minimax-code.ts:115-126`).

## Changes from the update to `551b3a887f` (v0.1.199 and after)

The research file has the changes in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f` (upstream main on 2026-12-08). The main session gives the
P-numbers. The new proposal P1750 is in [`acp-core.md`](acp-core.md),
because it changes the core.

### New proposals (v0.1.199 and after)

- **P1749 (step 9, with P621). Discovery keeps a model list that the
  engine sends after `session/new`.** The one discovery client of P621
  keeps each `config_option_update` of the discovery session. It reads
  the session id from the reply of `session/new` before it reads the next
  line of the same output. An adapter can declare a wait for a larger list,
  as data with a limit. That wait is part of the limit of the whole read.
  - Kind: better than the reference.
  - **Problem in the reference:** the reader keeps an update only when
    `sessionId` is set (`server/drivers/acp/custom-model-catalog.ts:182`).
    The code sets it only after the `session/new` request resolves
    (`:264`). An update in the same output chunk as that reply is read
    before that, so discovery drops it. Kiro then waits the full 5 s and
    keeps a list of one model (`:265-268`, `server/drivers/acp/kiro.ts:63`).
    Inferred from the code, not run. The release problem: "Engine sign-in
    and engine CLIs that change" (changelog section 5): kiro-cli sends its
    list late (commit `4a7269dd54`).
  - Why: the time when the engine writes a line must not change what the
    picker shows.
  - Source: `custom-model-catalog.ts:43-45`, `:180-186`, `:200-214`,
    `:262-269`.
  - Importance: low. The wait applies only to a list of at most one model.

### Proposals that the range changes (v0.1.199 and after)

- **P1324:** new facts. The Antigravity adapter now has three version
  gates. The prompt steer starts at 1.5.0
  (`server/drivers/antigravity-acp.ts:834`, commit `db1507639c`).
  `servesAcp` also uses 1.5.0 (`server/drivers/antigravity-runtime.ts:201`).
  The minimum is 1.5.1 (`:284`). A version with no `x.y.z` does not steer
  (`antigravity-acp.ts:842-843`). The same version passes the minimum
  check (`antigravity-runtime.ts:288-289`). This supports P1324: one place
  for the version rules of an engine. The lines
  `antigravity-acp.ts:540` and `antigravity.ts:280-281` of `741b0e8684`
  are `:544` and `:287-288`.
- **P1214:** the cited `antigravity.ts:202-204` is `:208-210`, and
  `:205` is `:211`. The text did not change.
- **P621:** the discovery client has a new data option, `lateCatalogMs`
  (`custom-model-catalog.ts:43-45`). P1749 adds to P621. The cited lines
  move: `:99-117` is `:102-120`, `:165-171` is `:172-178`, `:221-229` is
  `:245-253`, `:251-284` is `:279-312` and `:303` is `:331`. `:12-16` does
  not change.
- **P107 (in [`acp-core.md`](acp-core.md)):** the cited `kiro.ts:117-125`
  is `:123-131`. The text did not change.

## Changes from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`, the tag v0.1.201 (2026-12-10). The tag v0.1.200 is
`a475ee0999`. The main session gives the P-numbers. P1790 and P1791
are in [`acp-core.md`](acp-core.md), because they change the core.

### New proposals (v0.1.200 and v0.1.201)

- **P1792 (step 9, extends P1711 to effort levels, with P613). An effort
  level goes to the engine only on an option that the session offers, and
  the turn checks the echo.** What is new over P1711: the check of the
  echo on each turn, and the notice "effort not applied". The adapter declares the config option that takes the effort
  (for example `reasoning_effort`). The engine layer offers the levels of
  an engine only after a session of that engine version shows the option.
  At each turn it sets the value, reads the `currentValue` of the reply,
  and records the effort that the engine reports. When the engine refuses
  the option or does not echo it, the turn runs, and the turn record and
  the status say "effort not applied". The picker then hides the levels
  for that engine version.
  - Kind: better than the reference.
  - **Problem in the reference:** Hermes declares five fixed levels
    (`server/drivers/acp/hermes.ts:424`). It sends the effort on each turn
    and does not read the reply (`hermes.ts:485-487`). It treats the
    errors `-32601` and `-32602` as "an older build" and runs the turn at
    the engine's own effort, with no notice (`hermes.ts:488-490`). But
    `-32602` "Invalid params" is also the answer to a value that the
    engine does not take, as in the fake CLI
    (`server/testing/fake-acp-cli.ts:1437-1443`). That a real Hermes
    answers a bad value so is not verified. The commit message says that
    the released Hermes 1.0.0 stores an option that it does not know and
    does not apply it. So the person can choose "high" in the picker and
    get the default with no sign. Hermes discovery reads only
    `models.availableModels` of `session/new` (`hermes.ts:347-348`), so it
    never sees whether the session offers `reasoning_effort`. The core's own variant path checks the
    echo and fails the turn when the value differs
    (`server/drivers/acp/core.ts:1254-1258`). The effort path of an adapter
    has no such check. The release problem: #4 "Sign-in to an engine, and
    engine CLIs that change" ("recover after upgrading", v0.1.54; "failed
    on Codex 0.160", v0.1.101).
  - Why: a choice in the picker that does nothing is worse than no
    choice. The person cannot see that the effort did not apply.
  - Options: (a) offer the levels only after a session shows the option,
    and check the echo (this proposal). (b) Keep a fixed list per adapter,
    and add a notice when the echo differs. (b) still offers levels on a
    build that ignores them.
  - Source: `hermes.ts:424`, `:482-492`; `hermes.test.ts:786-816`;
    `core.ts:1254-1258`; `server/turn-route.ts:95-96`.
  - Importance: low.
  - Related: P613, P1711.

### Proposals that the range changes (v0.1.200 and v0.1.201)

- **P609:** stronger. Qoder is a new engine as one `AcpSupport` record of
  data and small hooks, with no new hook in the core
  (`server/drivers/acp/qoder.ts:59-107`). The core changed only in how it
  passes `credentialEnv` to the box (`core.ts:353`, `:529`, `:1422`).
- **P613:** a fourth effort channel: an adapter sends the effort itself in
  `configureSession`, as a config option, on each turn, with `""` to reset
  a pooled session (`hermes.ts:482-492`). See P1792.
- **P619:** Qoder is a new engine that reads the person's config. Its
  folder is `~/.qoder` unless `QODER_CONFIG_DIR` or `QODER_CLI_HOME` is
  set (`qoder.ts:33-35`). It loads MCP servers and a start mode from the
  person's settings (`qoder.ts:11-13`). The adapter answers with a mode on
  each turn and refuses a tool selection
  (`shared/tool-scope-support.ts:10-11`). The release problem: #15 "The
  person's own engine config reaches the bots" (v0.1.104, v0.1.170,
  v0.1.175).
- **P621 and P1749:** the discovery client has a new data option,
  `allowEnv` (`custom-model-catalog.ts:35-36`, `:230`). The cited lines
  after `:34` move by +2. P621: `:102-120` is `:104-122`, `:172-178` is
  `:174-180`, `:245-253` is `:247-255`, `:279-312` is `:281-314`, `:331`
  is `:333`. P1749: `:43-45` is `:45-47`, `:180-186` is `:182-188`, `:182`
  is `:184`, `:200-214` is `:202-216`, `:262-269` is `:264-271`, `:264` is
  `:266`, `:265-268` is `:267-270`. `kiro.ts:63` does not move. The texts
  stand.
- **P622 (new rules by driver name):** Qoder is in 6 tables keyed by the
  driver kind or the instance id in the backend:
  `server/drivers/builtIn.ts:50`; `server/instance-fleets.ts:45`, `:84`;
  `server/engine-versions.ts:33`; `server/engine-memory.ts:61`;
  `server/runtime/capabilities.ts:38`; `shared/tool-scope-support.ts:10-11`.
  Its token is also in 4 lists keyed by the env name
  (`server/credential-env.ts:113`; `server/bot-box/broker-env.ts:34`;
  `server/bot-box/env.ts:52`, `:67`). Those belong to P1790 in
  [`acp-core.md`](acp-core.md), not to P622.
  Qoder is not in the list of drivers with a command allow list
  (`server/index.ts:1073-1076`). MiniMax Code is not in it either.
- **P623 and P1331:** Qoder maps `-32000` to `invalid_credentials` only
  when the message has the words "authentication (is) required"
  (`qoder.ts:47-52`). A new wording of the CLI makes the check silent. The
  release problem: #4.
- **P1324:** new facts. Qoder pins 1.1.107 as the target and the minimum
  (`server/engine-versions.ts:33`). The core does not check it at
  `initialize`. The Antigravity line `antigravity.ts:287-288` of
  `551b3a887f` is `:290-291`.
- **P1326:** Qoder follows the rule. Its sign-in check looks only at the
  token in the env and the presence of `.auth/user` (`qoder.ts:37-39`).
- **P1214:** the cited `antigravity.ts:208-210` and `:211` do not move.
