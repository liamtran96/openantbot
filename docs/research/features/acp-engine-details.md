# ACP engines in detail: what differs from one engine to the next

The record of how each ACP engine of the reference project differs from
the others. The aim is one list of differences, and for each one a choice:
is it a **capability flag** of a driver (behaviour), or is it **data** (a
list, a string, a number)?

The rows are in [`../reference-features.md`](../reference-features.md):
`2026-08-15-opencode-go-integration.md`, `plans/opencode-go-integration.md`,
`opencode-go.md`, `2026-10-22-deepseek-harness-engine.md`,
`opencode-variants.md`, `pi-shell-timeouts.md`, `qwen-models.md`,
`cline.md`, `copilot-engine.md`, `custom-acp-models.md`, `kimi-models.md`,
`grok-steering.md` (login, models and thinking only), and the
`requirements/` and `design/` files of issue 1688. The crate that gets the
port is `bot-engine`: step 9 of [`../../plan/README.md`](../../plan/README.md)
(the ACP driver) and step 4 (the registry and its model lists).

- **Reference commit:** ten commits. Updated on 2026-12-11 to commit
  `3597bf62b6`, the tag v0.1.201.
  - `3597bf62b6` (the tag v0.1.201, 2026-12-10): the changes of the
    section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", which
    reads the ACP part of `551b3a887f..3597bf62b6`, and its table of moved
    lines.
  - `551b3a887f` (upstream main, 2026-12-08, after v0.1.199): the changes
    of the section "Changes up to `551b3a887f` (v0.1.199 and after)".
  - `741b0e8684` (upstream main, 2026-12-07, after v0.1.198): the changes
    of the section "Changes up to `741b0e8684` (after v0.1.198)", which
    reads four commits of `68e42e6e61..741b0e8684`, and its table of moved
    lines.
  - `2bd09a761d` (the tag v0.1.197): the changes of the section "Changes
    up to `2bd09a761d` (v0.1.197)", which reads the range
    `26a102f16..2bd09a761d`, and its table of moved lines.
  - `26a102f16` (the tag v0.1.195): the changes of the section "Changes up
    to `26a102f16` (v0.1.195)", which reads the range
    `eb9059671..26a102f16`, and its table of moved lines.
  - `eb9059671` (the tag v0.1.193): the changes of the section "Changes up
    to `eb9059671` (v0.1.193)" and each statement that a change corrects.
    Its item 6 gives the lines at `eb9059671` of the cited lines that the
    range moved. The commits from `54a74441f` to `b73c43d5e` are not read
    for this file.
  - `54a74441f` (2026-12-01, the tag v0.1.190): the changes of the section
    "Changes up to `54a74441f` (v0.1.190)" and each statement that a change
    corrects. Its item 7 gives the lines at `54a74441f` of the cited lines
    that the range moved. The other line numbers stay at their commit.
  - `fa1a92378` (2026-11-30): the changes of the section "Changes up to
    `fa1a92378` (after v0.1.187)" and each statement that a change
    corrects. v0.1.188 has no tag and no release.
  - `238f2c67e` (2026-11-29): the changes of the section "Changes up to
    `238f2c67e` (v0.1.187)" and each statement that a change corrects.
    That commit is the version commit of v0.1.187, which has no tag and no
    release. The newest release is v0.1.186 (tag `70eb44c1a`). This file
    had no section for v0.1.186, so one subagent read the changes from
    `42f86aefd` to `238f2c67e` on the files that this file cites.
  - `42f86aefd` (2026-11-27): all the other parts. It includes release
    v0.1.184. Each other line number is at that commit.
- **Method:** a workflow of eight subagents, one for each group of files.
  Each subagent read its files completely and gave a file and a line for
  each fact. The lead checked 34 key claims against the code. All 34 agree.
  Section 2.2 lists the checks.
- **Earlier research that this file builds on:**
  [`engines-and-accounts.md`](engines-and-accounts.md) (the engine list,
  sign-in flows, keys and the UI of the AI page),
  [`acp-core.md`](acp-core.md) and [`acp-adapter.md`](acp-adapter.md) (the
  generic ACP core and the Cursor adapter),
  [`tool-selection.md`](tool-selection.md), [`turn-limits.md`](turn-limits.md),
  [`usage-and-budgets.md`](usage-and-budgets.md) and
  [`harness-upgrades.md`](harness-upgrades.md). This file does not analyze
  the generic core again. It adds only the detail of each engine.
- **Border with this batch:** [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)
  owns steering into a running turn, warm engines, background work after a
  turn and MCP loading. Section 3.11 gives only pointers to them.

## 1. In short

**Terms.**

- **ACP** (Agent Client Protocol): JSON-RPC 2.0 over the standard input and
  output of a child process. The client sends `initialize`, `session/new`
  or `session/load`, then `session/prompt`.
- **The core:** `server/drivers/acp/core.ts`. One generic ACP client for all
  ACP engines.
- **An adapter:** one object of type `AcpSupport` that the core takes
  (`core.ts:96-277`). It holds all that is specific to one engine. Its
  fields are of three kinds:
  - a **capability flag**: a boolean or a small enum that turns on a
    behaviour of the core, for example `modelVariants: true`.
  - **data**: a string, a number or a list, for example
    `engineTools: 24` or `credentialEnv: ["DEEPSEEK_API_KEY"]`.
  - a **hook**: a function that the core calls at a fixed point, for
    example `isAuthenticated`.
- **A model list** (a "catalog" in the code): `{default, options}`. Each
  option has an `id`, a `label` and optional fields such as `provider`,
  `custom`, `contextWindow` and `variants` (`server/contracts.ts:543-564`).
- **Discovery:** a short ACP session that the app opens only to read the
  model list of an engine. It sends no prompt.
- **A passthrough id:** a model id, for example `agent-default`, that means
  "keep the model that the engine has now". The app sends no switch for it.
- **An effort level:** one value of a fixed scale (`none`, `low`, `medium`,
  `high`, `xhigh`, `max`, `ultra`) that the app knows.
- **A variant:** an opaque reasoning choice that the engine names for one
  model, for example `default` or `custom/Deep_mode`. The app does not know
  the values in advance.
- **The selection channel:** how a driver tells the engine which model to
  use: an argument on the command line, the ACP call `session/set_model`, or
  the ACP call `session/set_config_option` with a config id such as
  `model`.
- **A usage-limit scope:** how far a usage limit reaches: the whole engine,
  or a list of models. A **hold** keeps the limited models from new turns
  until the limit resets.
- **A status log:** a log file of the engine that the app reads while the
  engine sends nothing over ACP.
- **The model manifest:** `server/model-manifest/model-manifest.json`. One
  JSON file with the fixed model lists of five engines.
- **The steering engine:** the ACP engine whose files have a name that
  `AGENTS.md` does not let us write in prose. This file writes its driver
  kind as `<steering>Agent` and its CLI as `<steering-cli>`. Its files are
  named only inside quoted paths.
- **OpenCode Go:** not a second engine. It is the model prefix
  `opencode-go/` on the one OpenCode driver (`driverKind: "opencodeGo"`).
  All the "Go" names in the code are aliases of the OpenCode ones
  (`server/drivers/acp/opencode-go.ts:320`, `:816`, `:853-855`;
  `shared/opencode-model-id.ts:33-35`).
- **DeepSeek Harness:** the CLI `dsh`, run as `dsh --profile acp`
  (`server/drivers/acp/deepseek.ts:1-2`).
- **Pi:** not an ACP engine. It has its own RPC and its own driver
  (`server/drivers/pi*.ts`). This file has it only for the limits of its
  shell timeout (section 3.9.9).

**The main facts.**

1. Each ACP engine is one adapter object of about 30 fields on one core.
   Most differences between engines are data. About 25 are capability
   flags, and about 20 are hooks (section 3.1).
2. Five places give a model list: a fixed list in code or in the model
   manifest, a discovery session, a CLI command of the engine, a public
   HTTP list, and a config file of the person. OpenCode merges three of
   them (section 3.3).
3. A failed model read keeps the last list and marks it "unconfirmed" with
   a reason: `failed`, `signedOut` or `timedOut`. It counts as signed out
   only when the engine's own error classifier says so
   (`server/drivers/acp/model-catalog.ts:48-51`;
   `server/drivers/acp/custom-model-catalog.ts:72-77`). At `fa1a92378` an
   OpenCode read with no Go model keeps the Go models of the last good list
   while a Go login is on file, and marks the list unconfirmed
   (`opencode-go.ts:259-276`) (changed after v0.1.187).
4. Three selection channels exist. Twelve adapters set `selectModel`, and
   so use `session/set_config_option`, mostly with the config id `model`. The app checks
   that the engine confirms the switch before it sends the prompt, and
   fails the turn if not (`server/drivers/acp/session-model-controls.ts:93-120`).
5. Reasoning has two shapes. Two engines have a fixed list of effort
   levels (Cline and the steering engine). Nine engines have variants that
   the engine reports for each model (`modelVariants: true`). At `54a74441f`
   ten engines have them: Mistral Vibe is the new one
   (`server/drivers/acp/mistral-vibe.ts:188`) (changed in v0.1.190). A saved
   choice has an effort or a variant, never both
   (`server/config.ts:252-258`; `server/member-turn.ts:4-14`).
6. Each engine checks its sign-in in its own way: a file read, a CLI
   command, an empty ACP session, or nothing. Some fail open and some fail
   closed (section 3.2). P499 already proposes one rule.
7. The core deletes each key of its two lists of provider and app keys
   that is not in the adapter's `credentialEnv`, from any source
   (`core.ts:333-343`). A key that is not on those lists, for example
   `VENICE_API_KEY`, passes.
8. Three adapters narrow a usage limit to a list of models: OpenCode,
   Cline and Antigravity (`limitFacts`). The others hold the whole engine
   (`core.ts:1384`). At `238f2c67e` OpenCode narrows any limit whose
   provider it knows to the models of that provider, not only a Go limit
   (`opencode-go.ts:788-807`) (changed in v0.1.187).
9. Only OpenCode and Qwen have a status log. So the 2-minute stop of a turn
   that waits out a usage limit in silence works only for them
   (`server/drivers/acp/quiet-status.ts:348`). The other engines get the
   5-minute stop of an engine with no sign of life.
10. The app installs DeepSeek Harness at version `0.2.2-rc.1`
    (`server/engine-versions.ts:37`). Its approval plugin needs
    `0.2.2-rc.2` (`server/drivers/acp/deepseek.ts:316`). So the copy that the
    app installs never gets "Approve for me", but the UI offers it by the
    driver name (`packages/phone-protocol/src/approval-mode.ts:41-46`).
11. At least 15 rules of this feature choose by a driver name, not by a
    flag. Section 3.12 lists them. `AGENTS.md` forbids this for our code.
12. Issue 1688 added one model to a fixed list with a 1M context window.
    The first change was code (commit `ad3ed7608`). Later the lists moved
    to the model manifest, a JSON file with a schema (commit `5f245f96d`).
    The context window comes from the engine report first, then the list,
    then a pattern table (`server/context-budget.ts:7-13`).

**What this file adds to the done research files.**

- [`engines-and-accounts.md`](engines-and-accounts.md) has the sign-in
  flows and the keys at the level of all engines. This file adds, for each
  ACP engine, what proves a sign-in, what the login command is, which keys
  the process gets and which keys it loses (sections 3.2 and 3.6).
- [`acp-adapter.md`](acp-adapter.md) has the Cursor adapter. This file adds
  the other eight ACP adapters and a matrix of all flags (section 3.1).
- [`tool-selection.md`](tool-selection.md) and
  [`turn-limits.md`](turn-limits.md) have the retry at 128 tools. This file
  adds only the data of each engine for it (section 3.7.3).
- New in this file: the model list of each engine, the selection channel,
  reasoning levels, usage-limit scopes, the status log, the model manifest
  and issue 1688.

## Changes up to `238f2c67e` (v0.1.187)

From `42f86aefd` to `238f2c67e`, the commits of the table change this
feature. Each line number in this section is at `238f2c67e`. "Tag" says if
the commit is in a release (`git tag --contains`). No commit of the table
is in v0.1.186, so each one is "after v0.1.186".

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| An OpenCode usage limit holds only the models of the provider that hit it. The provider is the Go subscription when the refusal names Go (a capital "Go" and a limit word) or the failing model is a Go model, else the prefix of the failing model. The failing model comes from the OpenCode log row when the turn stopped in silence. A limit that names no provider, or a provider with no known model, still holds the whole engine. A full Go meter holds the Go models as a model hold, so the instance's other providers carry on. The user doc now says the same | `645566fe8` (#4878), `2624b5105` | after v0.1.186 | `server/drivers/acp/opencode-go.ts:782`, `:788-807`; `server/drivers/acp/quiet-status.ts:96-99`, `:356-357`; `server/drivers/acp/core.ts:244`, `:1384`; `server/limit-resets.ts:166-173`; `server/host/limit-takeover.ts:62`, `:281`; `docs/opencode-go.md:72-76` | 1 (point 8), 2.2 (checks 6 and 7), 3.7.1, 3.12, 4 (the scope of a usage limit), 6.3, 8.1 (P614) |
| The hint after a Claude Code shell call that hit its time limit now says that the outcome is unknown: "if it changes anything outside this shell (a merge, a push, a deploy, a payment, a sent message, any API write) its outcome is UNKNOWN and it may already have taken effect. Check the real state first (read it back from the service) and run it again only if that shows it did not happen." A whole-disk `find /` does not get this sentence | `e9b81c01e` (#7979) | after v0.1.186 | `server/shell-timeout-hint.ts:9-11`, `:17-23`; tests `server/shell-timeout-hint.test.ts:20-32` | 2.1, 3.9.9 (point 3), 8.1 (P624) |
| Pi gives the agents server the start time of the other engines (`agentsStartupMs()`: the larger of 20 s and the time of the other built-ins). Each other local command server keeps 8 s. A custom server cannot set its own time | `696a3bfb6`, `87fdf2c5d` | after v0.1.186 | `server/drivers/pi-mcp-servers.ts:49`; `server/drivers/pi-mcp-extension.ts:21`, `:85`, `:107`, `:230`, `:247`; `server/drivers/chat-mcp-tools.ts:83`, `:93-100` | 2.1, 3.9.9 |

The subagent checked these commits of the range and found no change to a
statement of this file:

- `a1980a5fb`, `bd35f3e68`: the Claude usage reply lists a model's own
  weekly limit, and the usage panel now reads it. The OpenCode Go meter of
  section 3.7.4 is the same. Its lines moved: the URL is at
  `server/plan-usage.ts:130` and the credential read at `:844`.
- `f44b41d31`: an Antigravity session that Google cannot decode becomes
  broken, and the next turn starts a new session. See
  [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md).
- `3ce9cc7bf`, `c2c82f1d8`, `e13241a68`, `d781994b3`: the Claude driver.
  See [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md).
- `e428b1023`, `34a6d3105`: one more sentence in the prompt of the default
  bot, about skills. See [`skills.md`](skills.md). The shell text of the
  system prompt moved to `server/system-prompt.ts:299-303`.
- `718d02334`, `0695b1fd8`, `c3227876e`, `70b62c8c4`: skills.
- `c92fe0490`: the licence of connected servers. It does not change the
  empty values that the desktop writes for the OpenCode and DeepSeek keys
  (`server/routes/config.ts`).
- `1eeba78a5`, `b01e838f0`, `2cf09aa76`, `ed020447b`, `ef128bc16`,
  `4a6da7d49`, `c0e06e60e`, `197d6e589`, `41d5e8626`, `99ba60a52`,
  `a957f83cc`, `88c29487a`, `a15f6ab26`, `e6eca8ac1`, `d184bc6f9`,
  `8e2e3223c`, `7101f691a`, `e1cc6a290`: other parts of `server/index.ts`
  and the UI.

**The scope of an OpenCode limit** (`645566fe8`, `2624b5105`).

1. The quiet watch reads an OpenCode log row with `providerID` and
   `modelID`, and keeps `<provider>/<model>` (`quiet-status.ts:96-99`). The
   stop of a quiet usage limit carries it as `acpUsageLimitModel`
   (`:356-357`).
2. The core passes that model to `limitFacts`, before the session model
   (`core.ts:1384`).
3. `openCodeLimitFacts` (`opencode-go.ts:788-807`):
   1. A free-model limit: as before, the model and the free models of its
      provider (`:801-806`).
   2. Else the provider is `opencode-go` when the text matches
      `GO_NAMED_LIMIT` or the model starts with `opencode-go/`. Else it is
      the prefix of the model (`:791-792`).
   3. No provider: `{limit: "engine"}` (`:793`).
   4. Else each known model of that provider, and for Go the paid models
      of the price list (`:795-797`). With no model: `{limit: "engine"}`.
      The comment: "the account is held rather than a wrong model guessed"
      (`:798-799`).
4. `GO_NAMED_LIMIT` is `GoUsageLimitError`, or a capital "Go" and, within
   60 characters, "usage", "weekly", "monthly", "5-hour", "daily" or
   "hourly" and "limit" (`:782`). The comment: "never a lowercase 'go to
   ...'".
5. The takeover asks `holdScope` when the clock blocks an engine
   (`limit-takeover.ts:281`). `holdScope` answers `model` only when no
   refusal holds the engine, the meter of the engine has the driver
   `opencode`, and a model is named (`limit-resets.ts:166-173`). This is a
   check of a driver name. Then the conversation moves to a model of the
   same instance that is not held.
6. The commit text: Zen's free-tier holds, the engine hold for a limit
   with no known provider, and the hold isolation between OpenCode
   instances do not change.

## Changes up to `fa1a92378` (after v0.1.187)

This file was read at `238f2c67e` before, so no commit between that read
and this section is missing. From `238f2c67e` to `fa1a92378` (2026-11-30),
the commits of the table change this feature. Each line number in this
section is at `fa1a92378`. No tag contains these commits: v0.1.188 has no
tag and no release. So each one is "after v0.1.187".

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| Kimi sends `session/set_mode` on each session and each turn, before the prompt. The mode is the advertised mode for the level (`default`, `ask` or `normal`), else `default`. The reason: kimi-code 2.4.1 runs the `default_permission_mode` of its `config.toml` ("yolo" or "auto" run shell commands with no permission request), but it reports `default`. Only the error -32601 (no `session/set_mode`) lets the turn continue. Each other refusal fails the turn before the prompt | `fdfc74268`, `6a5acb610` | after v0.1.187 | `server/drivers/acp/kimi.ts:585-600`; `server/drivers/acp/session-modes.ts:13-21`; tests `server/drivers/acp/kimi-approval-mode.test.ts:59-95` | 3.9.3 |
| Mistral Vibe sends `session/set_mode` with the exact id `ask` on each session and each turn, at each level. The reason: vibe-acp 3.1.2 opens each session in the `default_agent` of its `config.toml`, which is "accept-edits" when not set, and writes files with no permission request. Vibe does not use the shared mode aliases, because a custom Vibe agent named `default` can have any policy. When Vibe advertises modes and `ask` is not one of them, a Full turn keeps Vibe's own agent, and each other level fails the turn before the prompt. Only the error -32601 lets the turn continue | `bae9eba4f`, `fc42144d7`, `bd97a0fbd` | after v0.1.187 | `server/drivers/acp/mistral-vibe.ts:202-221`; tests `server/drivers/acp/mistral-vibe-approval-mode.test.ts:58-125` | 3.1 (Mistral Vibe has no column), new text here. The level table is in [`approval-levels.md`](approval-levels.md) 3.8 |
| Qwen at Ask, and with no level, passes `--approval-mode default`. The reason: Qwen Code 0.24 and later, with no flag and no `tools.approvalMode` setting, starts in `auto`, and its classifier then allows actions with no request | `889dfa9ae` | after v0.1.187 | `server/drivers/acp/qwen.ts:199-208`; tests `server/drivers/acp/approval-matrix.test.ts:38`, `qwen-approvals.test.ts:8-9`, `qwen-catalog.test.ts:247` | 3.9.7 |
| An OpenCode model list read that has no `opencode-go/` model keeps the Go models of the last good list while a Go login is on file. The read is then marked unconfirmed, so that the next start reads the list again. The reason: the shared background service of OpenCode 2 can answer before its refresh of the list reaches the Go provider | `b86489f07`, `e4a8ebbca` | after v0.1.187 | `server/drivers/acp/opencode-go.ts:241-276`, `:318-323`; test `server/drivers/acp/opencode-go.test.ts:820-847` | 1 (point 3), 3.3.3 (OpenCode, item 3) |
| The local-model inject of Droid, Hermes and OpenCode writes the engine config file with mode 0600, and calls `chmod` 0600 on a file that exists. Each of these files holds the key of the local host | `9d238a0a2` | after v0.1.187 | `server/drivers/acp/droid.ts:46-53`, `:84`, `:97`; `server/drivers/acp/hermes.ts:86-93`; `server/drivers/acp/opencode-go.ts:456-461` | 4.4 |

These commits of the range change no statement of this file:

- `83d9c9c67`: the Muse Code driver starts its CLI through the shared
  launcher, not `cmd.exe /c`. This file does not describe Muse Code.
- `712b7a455`, `7d44583f8`: the shared ACP turn state reads tool-call markup
  in the reply text. This file does not describe that markup. See
  [`acp-core.md`](acp-core.md).

**The mode call of Kimi and Mistral Vibe** (`kimi.ts:589-600`,
`mistral-vibe.ts:206-221`, `core.ts:1215-1240`).

1. The core calls the adapter's `configureSession` on each turn, after
   `session/new` or `session/load` and after the model switch, before
   `session/prompt` (`core.ts:1215-1240`).
2. Kimi chooses the mode with `selectAdvertisedMode`. For each level but
   Edits, the aliases are `default`, `ask` and `normal`
   (`session-modes.ts:13-21`). With no advertised modes, the mode is
   `default` (`kimi.ts:590`).
3. Mistral Vibe always asks for `ask` (`mistral-vibe.ts:207`). It checks
   the advertised list first, because "vibe-acp 3.1.2 answers
   session/set_mode for a mode it does not offer (`disabled_agents`) with
   success and keeps its own" (`:208`).
4. The adapter sends `session/set_mode`. The error -32601 means that the
   engine has no such method, and the turn goes on in the engine's own
   mode. Any other error fails the turn before the prompt, with the text
   "Kimi rejected mode ..." or "Mistral Vibe rejected mode ..."
   (`kimi.ts:597-598`; `mistral-vibe.ts:218-219`).
5. Neither adapter sets `sessionScopedApproval`. So a failed mode call does
   not close the session as `approval-unconfirmed` (`core.ts:1216`,
   `:1391-1392`). Hermes, which sets it, sends `session/set_mode` only when
   the reported mode differs (`hermes.ts:450`, `:470-472`). Kimi and Vibe
   send it each time, because the reported mode is not true.
6. A one-shot turn passes no advertised modes. So Kimi sends `default` and
   Vibe sends `ask` with no check (`core.ts:1459-1470`).

**The partial OpenCode list** (`opencode-go.ts:241-276`, `:318-323`).

1. `storedGoLogin` is true when `OPENCODE_AUTH_CONTENT` or an `auth.json`
   has an `opencode-go` entry with a `key`, `access` or `refresh`
   (`:241-257`).
2. After a read that gives a list, and when a last good list exists for the
   CLI path, `withHeldGoModels` runs (`:318-319`). It keeps the list when
   no Go login is on file, or when the list has a Go model (`:267-268`).
3. Else it adds the Go models of the last good list that the new list does
   not have. It marks the merged list unconfirmed, and returns it
   (`:269-275`). The merged list becomes the last good list (`:323`).
4. The mark is a `WeakSet` entry for that object
   (`server/startup-model-catalog.ts:84-88`). The startup cache writes
   `checkedAt: 0` only for an object in the set (`:124`). Commit
   `e4a8ebbca` moved the mark from the partial list to the merged copy,
   because "The startup cache checks the exact catalog object it is
   handed".
5. Open risk, from the code, not run: `resolveModels` returns
   `mergeLocalInject(catalog, environment)` (`opencode-go.ts:800`).
   Outside a test, `mergeLocalInject` makes a new object
   (`server/drivers/local-inject.ts:414-418`). The instance list stores and
   writes that new object (`server/drivers/acp/model-catalog.ts:38`, `:43`,
   `:53`), and it is not in the set. So the startup cache can get the time
   of the read, not 0. OpenCode opens its list through
   `openStartupModelCatalog` (`core.ts:356-362`), and a later start skips
   the engine read while the saved time is less than 6 hours old for the
   same build (`server/startup-model-catalog.ts:154-155`). So the merged
   list can stand, which is the result that the text of `e4a8ebbca` says
   it prevents: "the partial-plus-held list could still stand for hours".
   The 3-hour refresh timer of OpenCode can read sooner
   (`opencode-model-refresh.ts`, not read again). The test writes the
   cache from the result of `discoverOpenCodeModels` directly, so it does
   not see this (`opencode-go.test.ts:836-837`).
6. Also from the code, not run: the merged copy has no entry in the price
   map `catalogPrices` (`opencode-go.ts:58`, `:273`). So for that list,
   `openCodeLimitFacts` finds no paid Go models and no free models from
   prices (`:841`, `:848`), and `isFreeOpenCodeModel` falls back to the
   name pattern (`:85-90`).

**The config files with a key** (`9d238a0a2`).

1. Droid puts a custom model with its `apiKey` into `~/.factory/settings.json`
   (`droid.ts:88-97`). Hermes puts a provider block with its `api_key` into
   `config.yaml` (`hermes.ts:39-50`, `:85`; `:39-62` at `741b0e8684`, see
   "Changes up to `741b0e8684`", item 3). OpenCode puts the provider
   `apiKey` into `opencode.json` (`opencode-go.ts:440`).
2. Each write passes `mode: 0o600`, then calls `chmodSync(path, 0o600)` and
   ignores its error. The comment: "the mode applies only when the write
   creates it, so an existing file is chmodded too" (`droid.ts:46-53`;
   `hermes.ts:86-93`; `opencode-go.ts:456-461`).
3. The write and the `chmod` are two steps. A file that exists with a wider
   mode holds the new key in that mode until the `chmod` runs.
4. Droid does not write over a `settings.json` that does not parse: it
   throws (`droid.ts:70-74`). OpenCode still writes `{ $schema }` and its
   provider over an `opencode.json` that does not parse
   (`opencode-go.ts:415-420`).
5. The commit does not change Kimi or the steering engine. Kimi writes `api_key`
   into `config.toml` with no file mode (`kimi.ts:434`, `:456`, `:458`).
   The steering engine also writes `api_key` into its `config.toml` with no file
   mode (`grok.ts:247`, `:251`). Only its staged write sets 0600
   (`grok.ts:408`). (At `741b0e8684`: `grok.ts:248`, `:252`, staged
   `:413`.)

## Changes up to `54a74441f` (v0.1.190)

This section reads the range `fa1a92378..54a74441f`. The commit
`54a74441f` is the tag v0.1.190, of 2026-12-01. This file was read at
`fa1a92378` before, so no commit between that read and this section is
missing. Each line number in this section is at `54a74441f`. Each commit
of the range is in v0.1.190. The numbers of the problems follow the order
of the table in section 5 of [`changelog.md`](../changelog.md): #1 is "A
turn or a wait that does not end", and #17 is "The updater loops, sticks or
breaks the window".

These adapter files have no diff in the range: `kimi.ts`, `grok.ts`,
`grok-sign-in.ts`, `opencode-go.ts`, `opencode-probe.ts`, `droid.ts`,
`hermes.ts`, `qwen.ts`, `deepseek.ts`, `cline.ts`, `copilot.ts`,
`custom.ts`, `session-model-controls.ts`, `session-modes.ts`,
`model-catalog.ts`, `custom-model-catalog.ts`, `config-options.ts` and
`quiet-status.ts`. Also `server/startup-model-catalog.ts` and
`server/model-manifest/` have no diff. So the facts of the sections "Changes
up to `fa1a92378`" and "Changes up to `238f2c67e`" about these files still
hold. `server/drivers/acp/core.ts` changed in place: each net change
replaces lines one for one, so a line of `core.ts` that was right at
`fa1a92378` is right at `54a74441f`.

1. **Mistral Vibe offers its reasoning levels as variants.** vibe-acp
   3.1.2 gives its reasoning as the session option `thinking` (`off`,
   `low`, `high`, `xhigh`, `max`). Before, the adapter dropped that option,
   so the picker had no reasoning row for Mistral Vibe. Now the adapter
   sets `modelVariants: true`. Discovery still reads no variants, so the
   list comes only from a turn.
   - Commit: `872c5e3ab`.
   - Lines: `server/drivers/acp/mistral-vibe.ts:14-17` (the vendor fact in
     the header), `:187-188`; test `mistral-vibe.test.ts:141-181`.
   - Sections it changes: 1 (point 5, now ten engines), 3.1 (the flag
     table, row `modelVariants`), 3.5 (a new item for Mistral Vibe). The
     lines of `mistral-vibe.ts` in the section "Changes up to `fa1a92378`"
     moved by 3 (item 7).
   - Problems: it fixes one case of #4 (sign-in to an engine, and engine
     CLIs that change): a CLI release added an option that the adapter did
     not read. The fix is a capability flag, as row "Engine CLIs change" of
     section 7 of `changelog.md` asks.
2. **Antigravity starts a new process when its MCP bearer changes.** The
   adapter now sets `restartOnMcpChange: true`. The vendor fact in the
   comment: "session/resume in a live process keeps the MCP registrations
   it opened first, so a rotated app bearer is still sent (HTTP 401)
   alongside the new one until the process is replaced".
   - Commit: `be32e53f6`.
   - Lines: `server/drivers/antigravity.ts:202-204`. The core uses a pooled
     session again only when its session key is the same
     (`core.ts:945`, `:953-954`). The session key holds the MCP servers with
     their bearer. Else the core closes the old session with `"contract"`
     and starts a new process (`:959-970`). The same flag also stops a
     leaving process with `retireChild`, not with a plain tree stop
     (`core.ts:422`).
   - Sections it changes: 3.1 (the flag table, row `restartOnMcpChange`).
   - Problems: it fixes one case of #4 and of #5 (a secret or an access
     right in the wrong place): an old bearer stayed in a live engine
     process. It can add to #12 (memory and the number of processes):
     Antigravity is a cold start of about 1 GB (`antigravity.ts:205`). A
     bearer that changes each turn now gives a new process each turn.
     Inferred, not run.
3. **The permission card takes its text from the earlier tool-call
   updates of the same turn.** ACP lets a `session/request_permission`
   carry only the id of the call. The vendor facts in the comment: "Mistral
   Vibe 3.1.2 sends the toolCallId alone; Kimi Code 2.4.1 drops kind and
   rawInput" (`server/drivers/acp/tool-call-details.ts:1-4`). So the card
   read "tool" with no command. Net result of the two commits:
   1. Each turn has a new `ToolCallDetails` (`core.ts:1023`). It keeps
      `title`, `kind`, `rawInput`, `locations` and `content` for each
      `toolCallId`, at most 256 calls (`tool-call-details.ts:5-6`, `:15-23`).
   2. A `tool_call` starts the record of its id again. A
      `tool_call_update` changes only the fields that it sends with a value
      (`core.ts:753`, `:771`; `tool-call-details.ts:14-20`).
   3. Only the summary of the card and its `Reason:` line read the merged
      record (`core.ts:592`, `:603-604`). A question keeps its own text
      (`:592`).
   4. The tool name, the MCP title, the shell grant, the sandbox flag and
      the session key read the request alone (`core.ts:593`, `:600-602`,
      `:677-680`). The tool name does not read the record, because it
      drives the automatic verdict, saved grants and the decision log
      (commit text of `a52947e7b`).
   - Commits: `6e082e4cb`, `a52947e7b`.
   - Sections it changes: 3.9.2 (DeepSeek, "Permission cards"). DeepSeek's
     own merge runs before the core reads the request (`core.ts:569`), so
     its merged fields still feed the policy (`deepseek.ts:388-398`).
   - Problems: it fixes, in part, #4 (a CLI that sends a minimal request).
     Open risk, from the code,
     not run: on the path that answers alone, a request with no `rawInput`
     passes the safety floor, because `acpAnswersAlone` is true for an empty
     list (`core.ts:587`; `server/drivers/permission-command.ts:58-61`,
     `:69-74`). That path is the legacy `fullAuto` with no approval mode,
     and the `allowsAlone` hook of Antigravity. The card also offers "Allow
     for this session" (`core.ts:684`), but with no `rawInput` and no
     `allow_always` option the driver keeps no grant (`core.ts:593`, `:636`;
     `permission-command.ts:130-134`).
4. **Rapid-MLX is a sixth local model host, on a Mac only.** Discovery
   asks `http://127.0.0.1:8000/v1` only when the platform is `darwin`.
   Its first request has no key. Only after a 401, and only when
   `RAPID_MLX_API_KEY` is set, it checks the shape of the `/health` answer
   and asks again with the key. It lists only records with
   `owned_by: "rapid-mlx"` and the capability `text`.
   - Commits: `04520d622`, `e69543a17`, `165c591ab`, `bc215cdec`.
   - Lines: `server/drivers/local-inject.ts:26`, `:216-221`, `:240-261`,
     `:391-392`.
   - Sections it changes: 4.4 (files that hold the key of a local host).
     The adapters that write such a file can now get the Rapid-MLX key too:
     `hostApiKey` returns `RAPID_MLX_API_KEY` (`local-inject.ts:133-141`).
     The line of `mergeLocalInject` in the section "Changes up to
     `fa1a92378`" moved (item 7).
   - Problems: #5. The first commit sent the key to any program on port
     8000. `165c591ab` fixed that for discovery. Open risk, from the code,
     not run: at turn time an adapter takes the key from `hostApiKey` with
     no `/health` check. The other hosts still send their key on the first
     discovery request (`local-inject.ts:247`).
5. **The app's own screenshots stay out of the chat.** Before, each image
   of an MCP tool result went to the last reply of the turn. Now the core
   drops the images of a call to the app's own `computer` or `browser`
   server, or to `agents` with the tool `shared_computer`, when the app
   mounted that server in this turn. The engine still gets the image.
   - Commits: `7c2ed6857`, `02451863a`.
   - Lines: `server/mcp-tool-images.ts:41-61`; `core.ts:767`, `:1023`;
     `server/drivers/acp/turn-state.ts:47`, `:49`, `:98`;
     `server/drivers/acp/tool-items.ts:26`.
   - Sections it changes: 3.9.6 (Copilot). The ACP core finds such a call
     by a title `mcp__<server>__<tool>`, with the server name that the core
     sent. Copilot gets `browser` and `computer` under new names
     (`copilot.ts:229-243`, `:257`). Inferred, not run: for Copilot the
     check does not match, and the screenshots still reach the chat. ACP
     does not fix a format for a title, so other engines can miss the check
     too. No test runs the rule through the core.
   - Problems: #5, in part: a picture of the person's screen reached the
     chat, where other people can see it.
6. **Two more keys are deleted from each engine process.** The workspace
   list of keys now has `OMB_BOAT_SIGN_IN` and `OMB_CARTESIA_API_KEY`. The
   core deletes each key of that list that the adapter does not name in
   `credentialEnv` (`core.ts:338-343`).
   - Commits: `2576853d6`, `2bfb07681`.
   - Lines: `server/credential-env.ts:22`, `:27`. `OPENCODE_PROVIDER_ENV`
     is now `:102-113`.
   - Sections it changes: 3.6 (item 2).
   - Problems: #5. It shows again that a deny list needs an update for each
     new key (P61).
7. **Lines that moved.** The range moved these cited lines. The facts that
   they support do not change. The left column is the line that this file
   cites, at the commit of its section.

   | File | Cited | At `54a74441f` | Where this file cites it |
   |---|---|---|---|
   | `server/drivers/acp/mistral-vibe.ts` | `:202-221`, `:206-221`, `:207`, `:208`, `:218-219`; 227 lines | `:205-224`, `:209-224`, `:210`, `:211`, `:221-222`; 230 lines | "Changes up to `fa1a92378`", 2.4 |
   | `server/drivers/local-inject.ts` | `:414-418`; read range 409-443 | `:444-448` (the test return at `:446`, the new object at `:448`); 438-473 | "Changes up to `fa1a92378`" (the partial OpenCode list, item 5), 2.4 |
   | `server/drivers/pi-mcp-extension.ts` | `:85`, `:90-91`, `:107`, `:607-615` | `:93`, `:100-101`, `:119`, `:629-642` (the default at `:638`, the block at `:639-641`); 799 lines | 3.9.9, 4.2, 7, 8.1 (P624), "Changes up to `238f2c67e`" |
   | `server/context-budget.ts` | `:7-13` | `:8-14` | 1 (point 12), 2.2, 3.10, 4.2, 8.1 (P610) |
   | `server/host/limit-takeover.ts` | `:205`, `:281` | `:209` (`withOfferedReasoning`), `:280` (`holdScope`) | 3.7.2, "Changes up to `238f2c67e`" |
   | `server/config.ts` | `:237-250`, `:252-258`, `:738-739`, `:820-822`, `:820-864`, `:1106-1131`, `:1128-1131` | `:221-234`, `:236-242`, `:702-703`, `:786-788`, `:786-830`, `:1072-1096`, `:1092-1095` | 1, 3.5, 3.6, 3.12, 4.1, 4.2, 4.3, 8.1 |
   | `server/contracts.ts` | `:543-564` | `:544-565` | 1, 4.1 |
   | `server/credential-env.ts` | `:100-112` | `:102-113` | 3.6, 9.1 |
   | `server/routes/config.ts` | `:596`, `:601` | `:626` (DeepSeek), `:631` (OpenCode) | 3.6, 8.1 (P617) |
   | `server/routes/tasks.ts` | `:375-380` | `:383-388` | 3.5 |
   | `server/system-prompt.ts` | `:296-300`, `:299-303` | `:305-309` | 3.9.9 |
   | `server/index.ts` | `:2562-2576` | the refusal is at `:2576`. The other lines of `index.ts` were not mapped | 3.5, 8.1 (P613) |
   | `src/components/ModelPicker.tsx` | `:43`, `:50-53`, `:72-74`, `:135-136`, `:338`, `:345-348`, `:454-478`, `:789-799`, `:825-836`, `:995-1014`; 1017 lines | `:41`, `:48-51`, `:67-69`, `:129-130`, `:327`, `:334-337`, `:438-462`, `:756-766`, `:792-803`, `:951-970`; 972 lines | 3.5, 5.2, 8.1 (P613) |
   | `src/lib/engine-rail.ts` | `:17-22` | `:23-28` | 5.2 |
   | `src/components/keys/key-catalog.ts` | `:29-71`, `:86-220`, `:118-127`, `:120-122`, `:123-126`, `:289-296`; 296 lines | `:30-72`, `:87-227`, `:119-128`, `:121-123`, `:124-127`, `:296-303`; 303 lines | 2.1, 3.9.2, 3.12, 5.3, 8.1 (P622) |
   | `src/locales/en.json` | `:1749`, `:3426`, `:3444-3447`, `:3641-3642`, `:3881`, `:4204` | `:1798`, `:3497`, `:3515-3518`, `:3713-3714`, `:3948`, `:4272` | 5.1, 5.2, 5.3, 5.4 |

   The states of the picker in 5.2 are at `en.json:3486-3487`, `:3670`,
   `:3674`, `:3677` and `:3679`. Most of the cited lines of `en.json`,
   `config.ts` and `ModelPicker.tsx` were already wrong at `fa1a92378`,
   because the sections cite them at `42f86aefd`.

**A model pick in a conversation.** Commit `26032f807` removed the control
"Apply model changes to". Each pick in a conversation now changes only that
conversation, for the owner too (`ModelPicker.tsx:453`). The bot keeps the
last pick of its owner as `newThreadModel`, and a new conversation starts
on it (`server/routes/tasks.ts:221-222`; the commit text). Item 5 of
section 3.5 stays true: the route saves the choice of one conversation. The
problem: #6. The scope control was styled three times in the range
(`23469da11`, `6e7c59a5e`, `23c39f0ed`), then removed.

These commits of the range change no statement of this file:

- Tests only: `9500ff2e8` (the card tests stop each fake ACP process),
  `702161edc` (a fixed clock for the Antigravity start line), `24797ab15`,
  `b57f40e4d`. Problem #10 (tests that fail by chance).
- Added and reverted in the range, so not recorded: `63292208c`,
  `a7adf58a4`, `982dc636c`, `da551afba` and `d863a4b5e`, taken back by
  `5e834000d` ("Revert #7853 from the train"). They named the tools that a
  session leaves out to fit the Antigravity CLI. See
  [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md) (P598).
  Problems #6 and #11 (the size of the tool list).
- Tool lists of the Gemini engines: `3fa9bc914`, `dcb1fdc11`, `6d28d7a72`,
  `8ad9b18ed`. Our own MCP over HTTP: `abc3a6176`, `19f7c6d43`,
  `af71d3169`. The legacy SSE address of a remote MCP server: `eb5eabc5f`.
- The Pi MCP extension as a full MCP Apps client: `e5843ea27`,
  `ec39f5a5f`. They moved the Pi lines of item 7 and change no Pi fact of
  section 3.9.9.
- The chat engine: `05f3a389a` (the replay keeps a stable start for the
  prompt cache). It moved `context-budget.ts` by one line.
- The order of the backup engines: `8db3a211b`. See
  [`recovery-and-pausing.md`](recovery-and-pausing.md).
- Codex: `512d24d38`, `8f34cdf1a`, `9a8edf9b2`, `19250eabb`, `c5be420bb`,
  `7fb0a141b`. See [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md).
- Claude endpoints: `d5d7a454f`, `f8bc11d08`, `028b3bcab`. See
  [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md).
- The GLM provider of the chat driver: `1f9de187b`, `c871e6b2d`. It moved
  `engine-rail.ts`. The documents: `606f16e1c`, `11cdbfc3e`, `a25aea895`
  (`docs/custom-engines.md`).
- Engine process records: `81c25e30c`. See
  [`engine-process-lifecycle.md`](engine-process-lifecycle.md).
- The window and the locales: `23469da11`, `6e7c59a5e`, `23c39f0ed`,
  `defe7413a`, `eea031166`, `1630040f7`, `11810af78`, `6ff367809`,
  `6effbbe0c`, `b0723dafe`, `ffbe1c518`, `bb562342a`, `6638665dc`. They
  moved the lines of `en.json` and `key-catalog.ts` of item 7.
  `shared/settings-places.ts:54` (3.9.2) did not move.

## Changes up to `eb9059671` (v0.1.193)

This section reads the range `b73c43d5e..eb9059671`. The commit
`eb9059671` is the tag v0.1.193. `b73c43d5e` is the tag v0.1.192. Each
commit of this section is first in v0.1.193 (`git tag --contains`). Each
line number in this section is at `eb9059671`. The numbers of the
problems follow the order of the table in section 5 of
[`changelog.md`](../changelog.md), as in the section "Changes up to
`54a74441f`". The mark "(changed in v0.1.193)" shows a statement that this
section changed in place.

The 48 commits from `54a74441f` to `b73c43d5e` are not read for this file.
They belong to the catch-up batch. A search of them
(`git log 54a74441f..b73c43d5e`) finds no change to `core.ts`,
`driver-hooks.ts`, `turn-state.ts`, `kimi.ts`, `gemini.ts`,
`antigravity.ts`, `antigravity-acp.ts`, `antigravity-runtime.ts`,
`credential-env.ts`, `chat-notices.ts` or `procs.ts`. So each file of this
section was the same at `b73c43d5e` as at `54a74441f`.

1. **Kimi: a lost sign-in ends the turn as "signed out", not as an empty
   turn.**
   - Commit: `cd3cb098f4` (2026-12-02). The commit also links one shared
     sign-in folder for engines whose tokens rotate, on a Team Cloud. That
     part belongs to the engine homes and is not in this file.
   - The vendor fact, from the code comment: kimi-code 2.5.2 answers a
     prompt whose sign-in its provider refused with `-32000`
     "Authentication required: …". A turn that fails in another way on
     the way to a refresh ends as `end_turn` with no reply, and the stored
     sign-in then holds the "revoked" mark: a token file with both tokens
     empty (`server/drivers/acp/kimi-expired.ts:1-3`, `kimi.ts:32-33`).
   - `classifyKimiError` gives `invalid_credentials` for code `-32000`
     with a message that starts with "authentication required" and does
     not hold the word "mcp". A refusal about an MCP server's sign-in is
     that server's (`kimi-expired.ts:8-16`).
   - `kimiSignInRefused(env)` is true when a token file holds the revoked
     mark and no token file holds a token (`kimi.ts:45-65`). It reads the
     token values, as `kimiTokenHeld` does (`kimi.ts:34-43`).
   - The adapter now sets `classifyError`, `describeAccountError`,
     `accountErrorText` and the new hook `signInLost`
     (`kimi.ts:609-613`). `signInLost` gives nothing for a turn on a local
     model (`KIMI_MODEL_BASE_URL`).
   - The new hook: `signInLost?(env)` in `driver-hooks.ts:59`. The core
     passes it to `endTurn` (`core.ts:500`). An empty `end_turn` with a
     lost sign-in ends with `stopReason: "auth_required"`, `setup: true`
     and the new notice "Kimi's sign-in has expired. Sign in again in
     Settings → AI." (`turn-state.ts:180-182`, `chat-notices.ts:94`).
   - `describeAccountError` may now return nothing (`core.ts:248`).
   - Sections it changes: 3.1 (the rows `classifyError` and the hooks),
     3.2 (item 3) and 3.9.3.
   - Problems: it fixes one case of #4. The release problem has the same
     shape as "An expired Claude sign-in is recognised" (v0.1.153). The
     check still reads the words of the error and the private token file
     of the CLI. A new wording or a new file layout of the CLI makes it
     silent. It closes P623 in part, for a Kimi turn only.
2. **Kimi: its tokens are counted in Spending and Usage.**
   - Commits: `7dc7efbdba` (2026-12-03) and `18dc199a03` (2026-12-03).
   - The vendor fact, from the code comment: Kimi Code 2.4.1 to 2.8.1
     answers `session/prompt` with a stop reason only. Its `usage_update`
     has the context size only. The tokens of each model call are in the
     session log of the CLI,
     `<data root>/sessions/<workspace>/<session>/agents/<agent>/wire.jsonl`
     (`server/drivers/acp/kimi-usage.ts:1-6`). Before, each Kimi turn
     was booked with 0 tokens (the commit text).
   - The new hook `promptTokens?(env, sessionId)` (`driver-hooks.ts:49`).
     Kimi sets it (`kimi.ts:634`). The core starts the watch before the
     prompt (`core.ts:1286`) and emits `thread.token-usage.updated` with
     the result before the turn settles (`core.ts:1321`).
   - The bounds of the read:
     - only the bytes that the prompt appended (`kimi-usage.ts:67`);
     - at most 32 MiB of appended bytes. A larger append is not read
       (`:17`, `:67`);
     - no file or folder through a link (`lstat`, `:36`);
     - a session id that matches `^[\w-]+$` (`:13`);
     - a wait of up to 40 times 50 ms for the `turn.ended` record of the
       main agent (`:26-32`). This wait is inside the turn, before it
       settles.
   - The input of a step is `inputOther + inputCacheCreation +
     inputCacheRead`. The steps of subagents are added. A sum of 0 gives
     no usage, because Kimi writes zeros for a provider that reported
     none (`kimi-usage.ts:99-114`, `:121-133`).
   - After a Stop, the turn books nothing: the core emits the tokens only
     when the turn has not settled (`core.ts:1321`, `18dc199a03`).
   - Sections it changes: 3.1 (the hooks) and 3.9.3.
   - Problems: it fixes one case of #13. The source is a private log of
     the CLI, so it is also a case of #4.
3. **Antigravity runs only Google's Antigravity CLI, 1.5.1 or later.**
   - Commit: `ac1c8436d6` (2026-12-02).
   - The packaged runtime 1.4.3 ("Classic", `agy_acp_server`) is no
     longer installed, kept or started. Its name now means the CLI
     (`server/drivers/antigravity-runtime.ts:8-11`, `:218`).
   - `ANTIGRAVITY_MIN_VERSION` is 1.5.1 (`antigravity-runtime.ts:232`).
     `refuseAntigravityTooOld` throws a setup error when the
     `agentInfo.version` of `initialize` is older (`:245-248`). The
     adapter calls it after `initialize` (`antigravity-acp.ts:541`) and
     before each session setup (`antigravity.ts:271-272`). A version
     string with no `x.y.z` in it passes (`:236-238`;
     `acp/version-probe.ts:20-24`).
   - An install has no fallback: a failure of the CLI install is thrown
     (`antigravity-runtime.ts:281-298`).
   - The Classic sign-in file is not read or converted. So the accounts
     of the Classic runtime must sign in with Google again (the commit
     text).
   - Section it changes: 3.1 (the Antigravity rows stay true). This file
     has no Antigravity section of its own. See
     [`engines-and-accounts.md`](engines-and-accounts.md).
   - Problems: #4. It is also a case of #6: the Classic runtime and the
     card to switch from it are removed.
4. **Antigravity gives the app's own name to the runtime.**
   - Commit: `f17564b6d2` (2026-12-02).
   - Before, a runtime older than 1.5.1, or of a version that was not
     known, got the name of another editor from Google's list in
     `clientInfo`, because such runtimes offer some models only to those
     editors (the commit text). Now each ACP engine gets one constant,
     `ACP_CLIENT_INFO` (`driver-hooks.ts:12`; `core.ts:1084`;
     `antigravity-acp.ts:538`). The hook `clientInfo` is removed.
   - The update switch of the CLI is now `AGY_CLI_DISABLE_AUTO_UPDATE:
     "true"`, the value that the CLI's docs name. With `"1"`, the
     interactive mode still updated itself (`antigravity-acp.ts:299-302`).
   - Section it changes: 3.1 (the hook count).
   - Problems: #6 (a workaround added, then removed) and #4 (a vendor
     value).
5. **Gemini CLI and Antigravity: the app never opens their stored Google
   sign-in.**
   - Commits: `4c8aa6709a` and `ab2fba1369` (2026-12-02).
   - Gemini: before, the app parsed `~/.gemini/oauth_creds.json` (the
     tokens and the expiry) to decide if the CLI was signed in, and each
     new session asked for the API-key method first, with or without a
     key. Now the file is only looked for (`gemini.ts:14-20`). The
     method is `gemini-api-key` when `GEMINI_API_KEY` is set,
     `vertex-ai` when `GOOGLE_API_KEY` is set, `oauth-personal` when the
     file exists, else none (`gemini.ts:24-27`). So a turn with no key
     and no sign-in never starts the browser sign-in of the CLI.
   - Antigravity: the token file of a profile is checked with
     `access(R_OK)`, not read (`antigravity-acp.ts:333-337`).
   - Kimi does the opposite in the same release: it reads its token
     values (item 1).
   - Problems: it fixes one case of #5 and one of #4.
6. **Lines that moved.** The range moved these lines that the section
   "Changes up to `54a74441f`" and the marks "at `54a74441f`" cite. The
   facts do not change.

   | File | At `54a74441f` | At `eb9059671` |
   |---|---|---|
   | `server/drivers/acp/core.ts` | `:338-343`, `:422`, `:592`, `:593`, `:600-602`, `:603-604`, `:569`, `:587`, `:636`, `:684`, `:753`, `:767`, `:771`, `:945`, `:953-954`, `:1023`; 1538 lines | `:339-344`, `:417`, `:587`, `:588`, `:595-597`, `:598-599`, `:564`, `:582`, `:631`, `:679`, `:748`, `:762`, `:766`, `:943`, `:951-952`, `:1021`; 1533 lines |
   | `server/drivers/acp/turn-state.ts` | `:47`, `:49`, `:98` | `:48`, `:50`, `:99` |
   | `server/drivers/antigravity.ts` | `:202-204`, `:205` | `:197-199`, `:200` |
   | `server/credential-env.ts` | `:102-113` | `:109-120` |

   The rule for other lines of `core.ts` at `54a74441f`: lines 67 to 373
   moved by +1, 381 to 847 by -5, 855 to 882 by -4, 921 to 1050 by -2,
   1074 to 1254 by +11, 1280 to 1332 by +7, 1351 to 1510 by -6. The
   `kimi.ts` lines after line 42 moved by +23 (to line 583), and the
   `driver-hooks.ts` lines after line 49 by +10. Lines `:22` and `:27`
   of `credential-env.ts` did not move.

These commits of the range change no statement of this file:

- `52e796a492` (a train of pull requests). Its ACP part keeps a retry of
  the core open to a Stop while it prepares. See
  [`acp-core.md`](acp-core.md). Its `credential-env.ts` part makes
  `stripWorkspaceCredentialEnv` compare names without case and adds
  `stripProviderCredentialEnv` (`credential-env.ts:58-68`). The ACP core
  does not call either. It still deletes the keys of both lists by their
  exact name (`core.ts:341-343`). Problem #5.
- `fae1b3d895` and `3ef5c5b61e`: their read files are not ACP engine
  files. See [`harness-upgrades.md`](harness-upgrades.md).

## Changes up to `26a102f16` (v0.1.195)

This section reads the range `eb9059671..26a102f16` (batch 20). The range
holds the tags v0.1.194 and v0.1.195. Each line number in this section is
at `26a102f16`. Four readers read the commits of the range, and the lead
checked the key claims against the code. "The steering engine" (this
file's name for the engine of `server/drivers/acp/grok.ts`) and the
Cursor ACP engine are removed. "The SDK coding engine" is the new engine
in `server/drivers/grok-build/`.

1. **The steering engine and the Cursor ACP engine are removed** (commit
   `08555d2757`, v0.1.194). (changed in v0.1.196: the steering engine
   is back. See item 1 of "Changes up to `2bd09a761d`".) Their column of the matrix of section 3.1,
   subsection 3.9.4, and each citation of `grok.ts`, `grok-*.ts`,
   `cursor.ts` and `cursor-release.ts` now describe code at `eb9059671`
   only. The lines of this file that are about removed code: 923, 927,
   1023-1042, 1053, 1059, 1065, 1067-1068, 1119-1120, 1149-1163, 1285, 1337, 1391,
   1669-1682, 1809-1810, 1938-1939, 1970, 1987, 2113, 2146, 2256, 2272,
   2334, 2345, 2380, 2442, 2497-2498. The other columns stand. A saved
   instance of a removed kind stays listed as unavailable, with a reason
   that names the new engine (`server/harness/registry.ts:139-143`). This
   is the release problem "A feature added, then removed or reversed"
   (changelog section 5).
2. **The flags and hooks of the SDK coding engine** (commit `b9f47c2692`,
   `server/drivers/grok-build/driver.ts:124-193`). New entries for the
   table of section 3.1:

   | Field | The SDK coding engine | Line |
   |---|---|---|
   | `shareProcess` | true: one bridge for all threads | `driver.ts:135` |
   | `coldStartCost` | `"expensive"` | `:136` |
   | `ownMcpOverHttp` | `"advertised"` | `:134` |
   | `steer` | a prompt steer with the capability `grokBuild.steer` | `:137-141` |
   | `askTool` | none | - |
   | `requireAuthenticationBeforeSpawn`, `authFailure` | true, `"fail"` | `:168-170` |
   | `images` | true | `:131` |
   | `install.docsUrl` | the vendor's SDK page | `:133` |
   | `localComputerMcp` | set to `false` after `create` | `:203-204` |

   - Its approval policy: at Full access the SDK's sandbox and reviewer
     are off. At each other level the reviewer is on, and the sandbox is on
     except on Windows (`driver.ts:62-66`; flags `:76-84`; fixed for the
     process, `server/drivers/grok-build/agent-host.ts:15-22`). Ask and
     Auto run in the same way. The level Ask is still offered
     (`packages/phone-protocol/src/approval-mode.ts:22-26`).
   - The engine's own reviewer is a list of driver names, now with
     `grokBuild` (`approval-mode.ts:45`).
   - The settings layers that a turn loads: always `team` and `mdm`;
     `user` and `plugins` only when the bot takes the person's own MCP
     setup and has no tool selection; `project` only at Full access with no
     tool selection (`driver.ts:68-74`).
   - After the change: `ownMcpOverHttp` is true for OMP and OpenCode, and
     `"advertised"` for Antigravity and the SDK coding engine.
     `shareProcess` is true for Mistral Vibe, OpenCode and the SDK coding
     engine. `effortLevels` is set only by Cline (not checked again).
3. **Antigravity is told not to hold a turn open** (commits `48ded2b7d6`,
   `2e921f6962`). It sets `promptNote` and `quietConnection: "unknown"`
   (`server/drivers/antigravity.ts:71-72`, `:227-228`; the fields are in
   `QuietHints`, `server/drivers/acp/quiet-status.ts:400-410`). The note
   asks the model to set no timers, sleeps or schedules in a turn, and to
   stop each background command before it replies. The quiet notice then
   says "a connection open", not "waiting on its model"
   (`server/chat-notices.ts:119-120`). These are fields of the adapter, not
   a check of its name. The 15-minute guard still ends such a turn.
4. **Antigravity finds the CLI that the person installed** (commit
   `5cbdc1c515`). Two thresholds: a found or saved CLI is chosen at 1.5.0
   or later (`servesAcp`, `server/drivers/antigravity-runtime.ts:201`,
   `:319`, `:333`), and then refused below 1.5.1 (`servedHere`, `:302-305`;
   `ANTIGRAVITY_MIN_VERSION`, `:284`). So a CLI at 1.5.0 is chosen and
   then refused with the Classic-runtime words (`:293`), with no `missing`
   mark. The updater uses 1.5.1 (`:243-245`). This is read from the code,
   not run. `engines-and-accounts.md` has the order of the search.
5. **A version probe that could not answer is asked again** (commit
   `3c0165e0a9`). A failed or timed-out `--version` probe is not kept
   (`server/drivers/antigravity-runtime.ts:190-194`). Only a probe that
   answered is kept, also when it printed no version (`:195-197`). There
   is no hold: a CLI that keeps failing costs up to 5 s for each candidate
   at each resolve (`:71`, `:183-199`, `:223-234`). No turn is retried, so
   no work of a turn runs two times.
6. **The model list** (commit `5c499fe7cd`). `updatedAt` is now
   `2026-12-03T05:00:00Z` (`server/model-manifest/model-manifest.json:3`).
   The schema allows a stamp up to 24 h in the future
   (`server/model-manifest/schema.ts:33-34`, `:84`, `:89`). The loader
   keeps the bundled list over an older disk copy
   (`server/model-manifest/manifest.ts:115-116`), and drops a download
   older than the current list (`:144-146`). A bundled stamp ahead of the
   clock beat a list written a minute before, and the wiring test failed.
   The SDK coding engine adds a manifest entry `grokBuild` with the
   default `auto` (`schema.ts:12`, `:20`, `:94`).
7. **The picture tool of an engine is chosen by name** (commit
   `1e6e057382`). `engineImageTool` checks `driverKind === "codex"` and
   `driverKind === "grokAgent"` (`shared/engine-images.ts:33-42`). At
   `26a102f16` the second branch names a removed kind, so it is dead
   (`server/harness/registry.ts:140-142`). (changed in v0.1.196: the branch is live
   again, `9364a21d41`. See item 2 of "Changes up to `2bd09a761d`".) The SDK coding engine has an
   image tool in its SDK (`server/drivers/grok-build/acp-updates.ts:111-114`),
   but it is not in `engineImageTool`, and it has no `applyTurnEnv`. So
   `noEngineImages` (`server/contracts.ts:141-143`) does not turn its tool
   off. A picture from a turn that no person started is made, and then
   `engineImages.land` drops it (`server/index.ts:6369`;
   `server/engine-images.ts:78-84`).
8. **MiniMax** (commit `03369a9ec0`): its version pin (mmx-cli 1.0.28) is
   removed from `ENGINE_VERSIONS` and the install no longer offers the
   CLI (`server/drivers/minimax.ts:110-114`). `engines-and-accounts.md`
   has the key.
9. **Usage of the removed engines.** The read of the steering engine's
   plan usage is removed with it. The SDK coding engine has no usage read
   at `26a102f16` (`server/plan-usage.ts:14`; `server/engine-limits.ts:38`,
   `:41`, `:109`). A read for it was added and removed inside v0.1.194
   (commits `08555d2757`, `1851bae26a`).

Cited lines that move by `26a102f16`. The code of each row is the same at
the new line:

| Cite in this file | Line at `26a102f16` |
|---|---|
| `quiet-status.ts:348` (lines 158, 933, 1556) | `:350` (the usage-limit stop is `:355-360`) |
| `quiet-status.ts:96-99` (line 229) | `:98-101` |
| `quiet-status.ts:323-326` (lines 1559, 2298) | `:325-328` |
| `quiet-status.ts:357` (line 1906); `:325` (line 1950) | `:359`; `:327` |
| `antigravity.ts:202-205` (lines 417, 428) | `:207-210` |
| `antigravity-runtime.ts:8-11`; `:218`; `:232`; `:236-238`; `:245-248`; `:281-298` (item 3 of "Changes up to `eb9059671`") | `:8-12`; `:270`; `:284`; `:288-290`; `:297-300`; `:344-363` |
| `antigravity-acp.ts:541`; `:538`; `:299-302` | `:540`; `:537`; `:298-301` |
| `antigravity.ts:271-272` | `:280-281` |
| `server/instance-fleets.ts:69-87` (line 2473) | `:69-88`; the first entry is `grokBuild` (`:70`). `:27-57` (line 1913) stays; the first entry is `grokBuild` (`:28`) |
| `pi-mcp-extension.ts:93`; `:100-101`; `:119`; `:629-642`; `:85`; `:90-91`; `:107`; `:607-615` | `:103`; `:110-111`; `:129`; `:640-653`; `:103`; `:110-111`; `:117`; `:640-653` |
| `server/routes/tasks.ts:383-388` | `:398-403` |
| `server/config.ts:252-258`; `:349-350` | `:253-259`; `:351-352` |
| `shared/settings-places.ts:54` | `:56` |

The lines of `approval-mode.ts:41-46`, `server/system-prompt.ts:296-309`
and `server/workspace.ts:16-18` do not move. `workspace.ts:16-18` is still
a list of driver names.

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the commits of the range `26a102f16..2bd09a761d`
(batch 21) that change this feature. The range holds the tags v0.1.196 and
v0.1.197. Each line number in this section is at `2bd09a761d`. Three
readers read the commits, and the lead checked the key claims against the
code. "The steering engine" is this file's name for the engine of
`server/drivers/acp/grok.ts`. Its product name is now "Grok (SuperGrok)".

1. **The steering engine returns** (commit `9364a21d41`, first in
   v0.1.196). Commit `08555d2757` (v0.1.194) deleted it. The restored
   files are the deleted files:
   - `grok-follow-up.ts`, `grok-sign-in.ts` and `grok-signals.ts` are the
     same, byte for byte, as at `08555d2757^`.
   - `grok.ts` at `08555d2757^` is the same as at `eb9059671`. So each
     fact of this file about the steering engine is true again. Item 1 of
     the section of v0.1.195 now stands only for the Cursor ACP engine.
     The lines that it lists for the steering engine describe live code
     again. For example, the rows of section 3.1 at lines 1257, 1269 and
     1271-1272, and the steer files at lines 2014-2015.
   - `grok.ts` has 667 lines (659 at `eb9059671`). The lines move: old
     1-14 stay, old 15-273 by +1, old 274-630 by +5, old 631-636 by +7,
     old 637-659 by +8. For example, `effortLevels` is now `grok.ts:519`,
     `askTool` is `:512`, `ownMcpOverHttp: "advertised"` is `:522`, and
     the steer `GROK_STEER` is `:377-387`.
   - The display name is "Grok (SuperGrok)" (`grok.ts:513`, `:523`).
   - The Cursor ACP engine stays removed. Its retired reason is "Cursor is
     now part of Grok Build. Set up Grok Build in Settings → AI, then
     choose it for this bot." (`server/harness/registry.ts:141`).

   This is the release problem "A feature added, then removed or reversed"
   (changelog section 5): the engine is gone for two releases.
2. **The picture tools of the steering engine** (new in `grok.ts`, 14
   lines). Commit `1e6e057382` (v0.1.194) wrote
   `server/drivers/acp/grok-media.ts`, but a merge (`8cb875b29d`) dropped
   the file, so no tag before v0.1.196 had it. It is back now:
   - `toolMedia` (`grok.ts:636`) reads the pictures of a finished
     `ImageGen` or `ImageEdit` tool call through `grokToolImages`
     (`server/drivers/acp/grok-media.ts:93-100`). A video gives nothing.
     Pictures in the content come first. Else the reader reads
     `rawOutput.path` (`:96-99`). An http link is never fetched.
   - `readEngineImage` reads a file only when all of these are true
     (`grok-media.ts:38-61`):
     - the path is absolute, and the extension is `.jpg`, `.jpeg`, `.png`
       or `.webp`;
     - `lstat` says a regular file, not a link;
     - the real path is in a folder named `images`, inside one of the real
       roots;
     - the size is from 1 byte to `IMAGE_MAX_BYTES`.

     The comment says: "a path in a tool's output is the engine's word,
     not a permission" (`:35-36`). The root is `<GROK_HOME>/sessions`
     (`grok.ts:636`).
   - `applyTurnEnv` sets `GROK_IMAGE_GEN`, `GROK_IMAGE_EDIT` and
     `GROK_VIDEO_GEN` to `"false"` when the turn has `noEngineImages`
     (`grok.ts:275-277`, `:642-644`). The comment names `grok-build`
     1.0.45: an env switch outranks `config.toml` and the account's remote
     defaults.
   - The picture rule by name of item 7 of the section of v0.1.195 is live
     again: `driverKind === "grokAgent"` gives the tools `image_gen` and
     `image_edit` (`shared/engine-images.ts:40`).
3. **How the steering engine enables its steer** (`grok-follow-up.ts`,
   113 lines, not changed). The engine reads `[ui] follow_up_behavior`
   from its `config.toml`. `initialize` does not report it, and
   `GROK_CONFIG` cannot set it (`grok.ts:374-376`, `grok` 1.0.89). So the
   driver writes the engine's `config.toml` at each turn of a signed-in
   account (`ensureGrokSteer`, `grok.ts:394-419`, called at `:643`):
   1. A small TOML reader (`readGrokFollowUp`,
      `grok-follow-up.ts:75-113`) looks for the key. It knows `[ui]`
      tables, dotted keys, an inline `ui = { ... }`, strings and comments.
   2. A line that the reader cannot place, or a multi-line string, makes
      the result "unclear" (`:94`, `:96`). Then the driver writes nothing.
   3. When the key is not there, the driver adds `follow_up_behavior =
      "steer"` under `[ui]`, or a new `[ui]` table at the end
      (`grok.ts:404-409`).
   4. It writes a staged file at mode 0600 with the flag `wx`, then renames
      it (`grok.ts:410-414`). On an error it removes the staged file, and
      the engine keeps its default "queue" (`:415-418`). A read error other
      than ENOENT writes nothing (`:399-402`).

   The steer is on only when the file says `"steer"` (`grok.ts:377-387`).
   A folded prompt answers `cancelled` with `_meta.completionKind:
   "removedFromQueue"` (`grok.ts:386`). When `GROK_HOME` is not set, the
   home is the person's own `~/.grok` (`grok.ts:34-36`;
   `server/env-path.ts:215-217`). So the driver
   changes the person's own CLI setting outside the app. This was the
   same at `eb9059671`.
4. **The SDK coding engine can control this computer at Full access**
   (commit `b1eed9b1cb`, v0.1.196). The row `localComputerMcp` of the
   table of item 2 of the section of v0.1.195 changes:

   | Field | The SDK coding engine | Line |
   |---|---|---|
   | `localComputerMcp` | `"full-access"`, from `localComputerFullAccessOnly: true` in the support record. The patch after `create` is gone | `server/drivers/grok-build/driver.ts:170-171`; `server/drivers/acp/capabilities.ts:17` |

   The core refuses a turn that mounts this computer below Full access
   (`server/drivers/acp/core.ts:861-863`).
   [`driver-contract.md`](driver-contract.md) has the contract.
5. **A changed `opencode.json` reads the OpenCode model list again at
   start** (commit `cb418fb010`). This changes item 1 of section 3.3:
   - A new hook `modelConfigMtimeMs(environment)`
     (`server/drivers/acp/core.ts:127`, passed at `:363`) gives the time
     of the engine's model config file.
   - Only OpenCode sets it. It gives the `mtimeMs` of the global
     `opencode.json`, or `undefined` when the file cannot be read
     (`server/drivers/acp/opencode-go.ts:791-797`).
   - A saved list that is fresh (the same build, less than 6 hours old) is
     still used with no engine read, but only when the config time is not
     after the saved `checkedAt` (`server/startup-model-catalog.ts:161-162`).
   - The saved `checkedAt` is now the time when the read began. So an edit
     during a read still counts as newer at the next start (`:152-155`).
   - Only that one file is checked (`opencode-go.ts:793`). The permission
     reader of the same adapter lists other files that OpenCode reads:
     `config.json` and `opencode.jsonc` in the global folder,
     `OPENCODE_CONFIG`, project files, `~/.opencode` and
     `OPENCODE_CONFIG_DIR` (`opencode-go.ts:605-627`). An edit of one of
     them does not start a read. This depends on how OpenCode itself reads
     its files (not verified against OpenCode).
   - The app writes `opencode.json` itself when it adds a local model
     server (`opencode-go.ts:411-414`). That write also starts a read at
     the next start.
6. **Devin's variants are its effort ladder for the effort decider**
   (commit `9dcbc4ac10`). Devin reports the `thought_level` of each model
   as model variants (row `modelVariants` of section 3.1). The decider now
   uses the variants whose ids are effort names as the levels, and the turn
   start puts the chosen effort into the variant
   (`server/decider/turn-effort.ts:63-81`; `server/index.ts:7669`). The
   gate is the driver name `devinAgent` (`turn-effort.ts:66`).
   [`decision-model.md`](decision-model.md) has the detail.
7. **A custom ACP engine can set its own version command** (commit
   `9f2894e7fb`). [`acp-core.md`](acp-core.md) has it. The cause is an
   engine whose `cli` holds its arguments, for example `mcode.cmd acp`
   (`docs/custom-engines.md:94-97`, a document page of the reference).
8. **The backup list of driver names moves** (commit `43859390f0`). The
   list "shares our workspace" of `server/workspace.ts:16-18` is now
   `shared/recovery-compatibility.ts:2-4`. `server/workspace.ts:16` only
   re-exports it. The server and the window read the same list.
   [`recovery-and-pausing.md`](recovery-and-pausing.md) has the change.

Cited lines of the section of v0.1.195 that move by `2bd09a761d`:

| Cite at `26a102f16` | Line at `2bd09a761d` |
|---|---|
| `server/harness/registry.ts:139-143`; `:140-142` | `:139-142`; `:140-142` holds only `cursorAgent` now |
| `server/drivers/grok-build/driver.ts:124-193`; `:168-170` | `:124-195`; `:168-169` |
| `server/drivers/grok-build/driver.ts:203-204` | removed (item 4) |
| `server/instance-fleets.ts:69-87` | `:70-89`. The default fleet has `grok` again (`:29`, `:72`) |
| `server/workspace.ts:16-18` | `shared/recovery-compatibility.ts:2-4` (item 8) |

Not verified:

- The file mode that `config.toml` keeps after `ensureGrokSteer` renames
  its staged copy over it (`grok.ts:410-414`). The rename replaces the
  file, so the mode is likely 0600.
- Which other OpenCode config files OpenCode itself reads (item 5). The
  list comes from the permission reader of the adapter.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies the notes that batches 20 to 22 left for this file.
Each line number is at `68e42e6e61`, the tag v0.1.198.

1. **Antigravity remembers where each staged skill came from** (commit
   `00fe3defab`, v0.1.198). The adapter copies a skill file into the
   skills folder of the engine before a turn. Now it also keeps a map from
   the staged `SKILL.md` path to the source file
   (`server/drivers/antigravity-skills.ts:12-23`, called at `:98`).
   - The map lives in the memory of the process. It holds 500 entries at
     most (`:12`). A new entry past that limit drops the oldest (`:19-23`).
   - The skill-use counter reads the map, so a skill that the engine reads
     from its staged copy counts as a use of the library skill
     (`server/host/skill-usage-host.ts:3`, `:46`).
   - Only Antigravity stages skills this way. The map is data of the
     adapter, not a check of an engine name.
2. **The start-time model read waits in a queue on a small box** (commit
   `8520873f20`). A turn whose model is not in the saved list moves the
   read of its engine to the front. Item 1 of the section of v0.1.198 of
   [`acp-core.md`](acp-core.md) has the detail. This changes the open risk
   at line 339 only in its line: the fresh-list check is now
   `server/startup-model-catalog.ts:224-225`.
3. **The quiet notices move by one line.** A new notice is at
   `server/chat-notices.ts:12`. So the quiet notices of item 3 of the
   section of v0.1.195 are now `chat-notices.ts:120-121`.
4. **The steering engine is live again in section 3.** Item 1 of the
   section of v0.1.197 says so. This batch adds the mark "changed in
   v0.1.196" to the marks of v0.1.194 at the matrix of section 3.1, at its
   flag rows and at subsection 3.9.4.

Cited lines that move by `68e42e6e61`:

| Cite | Line at `68e42e6e61` |
|---|---|
| `server/startup-model-catalog.ts:154-155` (line 339) | `:224-225` |
| `server/startup-model-catalog.ts:161-162` (item 5 of the section of v0.1.197) | `:225` |
| `server/chat-notices.ts:119-120` (item 3 of the section of v0.1.195) | `:120-121` |
| `server/harness/registry.ts:139-142`, `:141` (the retired table and the Cursor reason) | `:141-144`, `:143` |

## Changes up to `741b0e8684` (after v0.1.198)

This section reads four commits of `68e42e6e61..741b0e8684`:
`da5d00b65c` (#8630, Droid), `38138f8d0e` (#8638, MiniMax Code),
`33d60c78b6` (#8826, Hermes) and the `server/drivers/acp/` part of
`1257c5152e` (#8664, Devin). Each line number is at `741b0e8684` (upstream
main on 2026-12-07, after the tag v0.1.198). Paths without a folder are in
`server/drivers/acp/`. The changes of the core are in
[`acp-core.md`](acp-core.md), section "Changes up to `741b0e8684` (after
v0.1.198)".

1. **Droid lists the whole model catalog of the installed CLI** (commit
   `da5d00b65c`).
   - `builtInModels` runs `droid exec --help` with a limit of 15 s
     (`droid.ts:121-130`). The help needs no sign-in. The commit message
     says that CLI 1.27.0 lists 61 models. Before, the list had 10 fixed
     models.
   - `parseDroidHelpModels` (`droid-catalog.ts:23-44`) reads the rows
     `<id>  <name>` under "Available Models:". The row with " (default)"
     gives the default (`:36-38`, `:43`). The rows under "Model details:"
     give the effort values of each model that supports reasoning
     (`:25-30`). The parser joins the two parts by the model name, not by
     the id (`:39`). The format is the help text of CLI 1.27.0 (`:1-3`).
   - When the help lists no model (an older CLI), the parser returns
     `null`, and the adapter uses the 10 fixed models (`droid.ts:127`,
     `:180-195`).
   - A failed probe rejects (`droid.ts:126`). `resolveModels` awaits the
     probe outside its `try` (`:133`, `:135-154`). So a failed probe also
     drops the custom models of the person's `settings.json` and the local
     models (`mergeLocalInject`, `:155`). The start-time read then keeps
     the saved list (`server/startup-model-catalog.ts:206-207`, `:216-218`,
     `:229`). Read from the code, not run.
   - The probe cache keeps only a probe with exactly one argument
     (`server/cli-probe-cache.ts:147`). `["exec", "--help"]` has two, so
     each model read starts the CLI again.
   - `modelVariants` is now true (`droid.ts:223-224`). The effort values
     of the help become the variants of each model. The core sends a
     picked variant through the effort config option of the session
     (`core.ts:1254-1259`). When the session offers no such option,
     `variant()` throws "<engine> does not advertise variant <id> for this
     model" (`session-model-controls.ts:88-95`). The picker reads the
     variants from the help, and the check reads them from the session. So
     a CLI whose help lists efforts but whose session has no effort option
     fails each turn with a variant. Read from the code, not run.
   - `configureSession` (`droid.ts:230-240`) sets the mode on each session:
     `normal`, or `auto-high` at Full access (`:177-178`, `:231-232`). It
     sets the model through the config option `model` when the session
     offers it, else through `session/set_model` (`:235-239`).
     `applySetting` does not read the reply (`:159-173`). The model check of
     the core then compares the request with itself on the `set_model`
     path ([`acp-core.md`](acp-core.md), item 2 of the new section).
   - A turn with no model gets `MODELS.default`, `claude-opus-5`
     (`droid.ts:233`, `:182`). It does not get the default of the help or
     of the person's settings.
   - Test: `droid-catalog.test.ts` (201 lines).
2. **MiniMax Code is a new built-in ACP engine** (commit `38138f8d0e`,
   `minimax-code.ts`, 130 lines). It is not the MiniMax chat engine
   (`server/drivers/minimax.ts`, driver kind `minimax`).
   - The CLI is `mcode acp`, npm `@minimax-ai/code`, checked against 0.8.2
     (`minimax-code.ts:1-13`). The version pin is 0.8.2, with the minimum
     0.8.2 (`server/engine-versions.ts:32`). The install needs Node
     (`minimax-code.ts:93-102`). The default fleet and the product fleet
     have the instance `minimaxCode` (`server/instance-fleets.ts:44`, `:82`).
     The runtime table gives it `resume: true`
     (`server/runtime/capabilities.ts:37`).
   - **Sign-in.** `initialize` offers no auth method, so
     `pickAuthMethod` returns `null` and `authFailure` is `continue`
     (`:109-111`). The engine counts as signed in when one of these is true
     (`:62-65`):
     - `config.yaml` of the data folder has `minimaxModelSource:
       minimax_api_key` and a nonempty `apiKey` under `minimax_api`. A
       regular expression reads the text (`:39-49`).
     - A file named `auth.json`, `auth-state.json` or `credentials.enc` is
       under `<data dir>/auth`, at most four folders down (`:32-33`,
       `:51-60`). The check reads names only, so an expired sign-in counts
       as signed in. Read from the code, not run.
   - The data folder is `$MINIMAX_DATA_DIR`, else `~/.minimax` (`:35-37`).
     No engine home entry names it (a grep of `server/engine-homes/`). A key
     in the environment does not count (`:9`; test
     `minimax-code.test.ts:87`). The record has no `credentialEnv`, so the
     core deletes `MINIMAX_API_KEY` (`server/credential-env.ts:92`;
     `core.ts:341-344`).
   - **Errors.** The error -32000 with "authentication required" or
     "mcode login" is `invalid_credentials` (`:73-78`). Another account
     refusal names the plan and the balance (`:80-83`).
   - **Models.** The static list has only `agent-default`, which keeps the
     model that the person chose in the CLI (`:22-24`). The live list
     comes from the shared discovery session (`:67-71`).
     `resolveModelsOnCreate` is `false`, because each fleet has this
     instance (`:105-106`). `selectModel` uses the option `model`
     (`:107`). `modelVariants` is true (`:108`): the session offers
     `thinkingEffort` with the category `thought_level` (`:11-13`).
     `images` is true (`:91`).
   - **Approval.** The CLI opens each session in the mode `auto` (`:11-12`,
     `:28`). `configureSession` sets `permissionMode` on each turn:
     `default` (Ask), or `bypassPermissions` at Full access (`:30-31`,
     `:115-116`). It throws unless the reply echoes the value in its
     `configOptions` (`:117-125`). So the levels Auto and Edits also run as
     Ask (test `minimax-code.test.ts:118-129`), and a reply with no echo
     stops the turn before the prompt (`:131-137`).
   - **Tools.** A tool selection is refused for this engine
     (`shared/tool-scope-support.ts:8-9`; the core check is in
     [`acp-core.md`](acp-core.md), item 3 of the new section). The reason:
     the CLI also loads the servers of its own user `mcp.json` and of the
     workspace `.mcp.json`. The adapter does nothing to turn them off (no
     `mcp` in `minimax-code.ts`). So off a Team Cloud, a turn with no tool
     selection gets the MCP servers that the person set up in the CLI, and
     the tool list of the turn grows by an unknown number. Read from the
     code, not run. The path of the user `mcp.json` is not in the adapter.
   - The adapter sets no `restartOnMcpChange` and no `steer`.
3. **Hermes writes its local provider only inside the section
   `providers:`** (commit `33d60c78b6`).
   - Before, `upsertHermesProvider` looked for the host line in the whole
     `config.yaml`. A key such as `ollama:` under another section was
     replaced (the new test in `server/drivers/local-inject.test.ts`).
   - Now it finds the line `providers:` (`hermes.ts:42`). The section ends
     at the next line that starts with a character that is not a space and
     not `#` (`:48-49`). The host is looked for only inside the section
     (`:50-51`). The block replaces the old host block (`:55-59`), or goes
     in after the header (`:53-54`). A header that ends in `\r` gives a
     block with `\r` line ends (`:52`).
   - With no header, a new `providers:` section goes at the end of the file
     (`:43-45`).
   - Risk: the header must match `^providers:[ \t\r]*$` (`:42`). A header
     with a comment after it, or with a value on the same line such as
     `providers: {}`, does not match. Then the adapter appends a second
     top-level `providers:` key. Read from the code, not run. What Hermes
     does with two equal keys is not verified.
   - The write did not change: mode 0600 and a `chmod`, not atomic
     (`hermes.ts:85-90`). The caller is `resolveTurnModel` (`:425-429`).
4. **Devin's Windows install command runs in a new PowerShell** (commit
   `1257c5152e`). The command is now `powershell -NoProfile
   -ExecutionPolicy Bypass -Command "irm https://static.devin.ai/cli/setup.ps1 | iex"`
   (`devin.ts:122`), with a test in `devin.test.ts`. The same commit adds
   the Windows install folder of Devin to the search path; that part is
   outside `server/drivers/acp/`.
5. **The flag rows of section 3.1 at `741b0e8684`** (a grep of
   `server/drivers/acp/` for each key; the grep can miss a value that is not
   set as `key: value`):
   - `images: true`: 8 adapters, MiniMax Code among them.
   - `modelVariants: true`: 11 adapters (Command Code, Copilot, custom,
     DeepSeek, Devin, Droid, Kiro, MiniMax Code, Mistral Vibe, OMP,
     OpenCode), plus Antigravity.
   - `resolveModelsOnCreate: false`: 9 adapters, MiniMax Code among them.
   - `selectModel`: 12 adapters, MiniMax Code among them. Droid has none.
   - `credentialEnv`: 10 adapters. MiniMax Code is not one of them.
6. **Two more rules that choose by a driver name** (section 3.12):
   - The core refuses a tool selection when `TOOL_SCOPE_SUPPORT` gives
     `"none"` for its driver kind (`core.ts:852`).
   - The list of engines that run the turns of each thread in their own
     processes names `minimaxCodeAgent` (`server/engine-memory.ts:58`).

Cited lines that move by `741b0e8684` (the line is the line of this file):

| Line | Cite | At `741b0e8684` |
|---|---|---|
| 360 | `hermes.ts:39-50`, `:85` | `:39-62`, `:85` (item 3) |
| 366, 2367 | `hermes.ts:86-93` | `:85-90` |
| 376-377 | `grok.ts:247`, `:251`; staged write `grok.ts:408` | `:248`, `:252`; `:413` |
| 802, 2792 | `server/drivers/grok-build/driver.ts:62-66`; flags `:76-84` | `:72-75`; `:86-94` |
| 811 | `driver.ts:68-74` (settings layers) | `:78-84` |
| 988 | `driver.ts:170-171` (`localComputerFullAccessOnly`) | `:194-195` |
| 1303 (check 17) | `grok.ts:251`, `:404-409` | `:252`, `:413` |

The lines of `grok-build/driver.ts` move because of commit `c432fe4df9`
(#8660), which this section does not read. The policy and the settings
layers did not change in their text.

### Facts from the other readers of batch 24

The lead added these facts from the reports of the other readers of
this batch, and checked each cited line at `741b0e8684`.

1. **The full-access flag is part of the MiniMax Code spawn
   fingerprint** (`38138f8d0e`, found by the approvals reader). The
   adapter does not set `sessionScopedApproval` (no match in
   `server/drivers/acp/minimax-code.ts`). So the core puts
   `turnConfig.fullAuto` into the fingerprint
   (`server/drivers/acp/core.ts:925`). Inferred: a change between Ask and
   Full access starts a new session process for this engine.

2. **How Devin signs in** (found by the reader of the engines gap).
   - Devin counts as signed in when `WINDSURF_API_KEY` has a value, or when
     a `credentials.toml` file exists (`server/drivers/acp/devin.ts:43-46`,
     `:137`). The driver does not read the file. A file with an old or
     bad login still counts as signed in.
   - With a key, Devin picks an `authenticate` method that the CLI offers
     (`:48-52`). The key goes in `_meta.api_key` of that request, not in
     argv, logs or events (`:55-58`). The core sends it at the first turn
     of a session (`server/drivers/acp/core.ts:1096-1111`). The one-shot
     path passes the same method and meta (`:1429-1430`).
   - Model discovery uses the same method and meta (`devin.ts:63-66`).
   - An `authenticate` failure does not stop the turn
     (`authFailure: "continue"`, `devin.ts:136`).

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads three commits of `741b0e8684..551b3a887f`:
`db1507639c` (#8991, Antigravity), `e042fc2031` (#9019, comment text) and
`4a7269dd54` (#9106, Kiro). The tag v0.1.199 (`e096d48b4c`) is between
`741b0e8684` and `551b3a887f`. Each line number is at `551b3a887f`
(upstream main on 2026-12-08). Paths without a folder are in
`server/drivers/acp/`. The changes of the core are in
[`acp-core.md`](acp-core.md), section "Changes up to `551b3a887f` (v0.1.199
and after)".

1. **Antigravity steers into the running turn** (commit `db1507639c`).
   - The support record has `steer: ANTIGRAVITY_STEER`
     (`server/drivers/antigravity.ts:231`). The steer is a prompt steer with
     the new hook `supported` (`antigravity.ts:93`, `steer.ts:30-32`).
   - So the adapter now reports `queueing: true`
     (`capabilities.ts:20`). Before this commit, Antigravity had no steer.
   - `antigravitySteersWithPrompt` (`server/drivers/antigravity-acp.ts:839-845`)
     reads the result of `initialize`. It returns true only when both of
     these are true:
     - the agent name is "Antigravity ACP Server", the native CLI
       (`:809-811`, `:840`).
     - the version is `x.y.z` and is 1.5.0 or later (`:834`, `:844`).
   - The packaged `agy_acp_server` never steers. The comment says that its
     1.5.2 restarts the reply on a second prompt and stops answering Stop
     (`:836-838`). The test checks the name "antigravity-acp" at version
     1.5.2 (`server/drivers/antigravity-native-cli.test.ts`, the case
     "steers with a second prompt from 1.5.0 on").
   - A version with no release number does not steer. The comment says
     that the CLI can queue such a steer and run it as a separate turn
     after this one (`:836-837`).
   - The comment of the record (`antigravity.ts:91-92`) says this: the
     running prompt ends, and the steer's own prompt ends the run.
   - The fake mode `agy-steer` does this. A steer answers the running
     prompt `end_turn` at once and becomes the open prompt
     (`server/testing/fake-acp-cli.ts:972-978`). Only the last reply carries
     the usage of the run (the comment at `:135-136`).
   - Tests: a CLI at 1.5.7 steers, and a second steer after the end is
     "refused". A CLI that reports the version "test" refuses the steer,
     and the message waits for the next turn.
   - The header of `antigravity-acp.ts` credits t3code at `167c6ee632`
     for this method (`:23-25`). The header names the MIT License (`:4-5`).
   - The version gates of the adapter are now three: 1.5.0 for the steer
     (`antigravity-acp.ts:834`), 1.5.0 for `servesAcp`
     (`server/drivers/antigravity-runtime.ts:201`) and 1.5.1 for the minimum
     (`:284`). See P1324 in
     [`../../plan/acp-engine-details.md`](../../plan/acp-engine-details.md).
2. **Antigravity reads newer error formats** (commit `db1507639c`,
   `server/drivers/antigravity-turn-outcome.ts`).
   - `API_ERROR` now takes an HTTP status line, for example "502 Bad
     Gateway", where a gRPC status name stood (`:42-44`).
   - `QUOTA_EXHAUSTED`, `RESET_TIMESTAMP`, `RESET_DELAY` and `RETRY_DELAY`
     also match the JSON body form, for example `"reason":
     "QUOTA_EXHAUSTED"` (`:47-48`, `:55-58`).
   - `RESETS_IN` reads "Resets in 4m42s." (`:59-60`). `resetAtFrom` tries
     it after `RESET_DELAY` and `RETRY_DELAY` (`:141`).
   - An HTTP status of 500 or more is a temporary server failure, not a
     usage limit (`:204-207`). The test checks a 502 this way.
   - The header credits t3code at `167c6ee632`
     (`AntigravityTurnOutcome.ts:24-28`, `:54-67`) for these forms
     (`:22-25`).
3. **Commit `e042fc2031`** changes only the comment at
   `antigravity-acp.ts:838` and a test comment. No line that this file cites
   changes.
4. **Kiro waits for its full model list** (commit `4a7269dd54`).
   - The commit message says this: kiro-cli answers `session/new` with its
     cached model only. It sends the full list later in a
     `config_option_update`.
   - Before this commit, discovery stopped the process before that update.
     So the picker showed only Auto.
   - The new option `lateCatalogMs` (`custom-model-catalog.ts:43-45`)
     applies when `session/new` lists at most one model (`:265-268`).
     Discovery then waits for the first update with more models.
   - `largerCatalog` (`:200-214`) ends when such an update arrives, when
     the time ends, or when discovery fails. With no larger list, discovery
     uses the reply of `session/new` (`:267`).
   - The first larger list stays, also when a smaller update follows
     (`:184`). The variant read of the current model uses that list
     (`:286`).
   - Kiro sets 5 s (`kiro.ts:58-64`). No other engine sets it.
   - Kiro has `resolveModelsOnCreate: false` (`kiro.ts:113`). So no
     startup read runs, and a turn does not wait for discovery
     (`core.ts:352`, `:357-365`, `:847`). The wait makes only a picker
     refresh longer.
   - Inferred from the code, not run: the reader keeps an update only when
     `sessionId` is set (`custom-model-catalog.ts:182`). The code sets it
     after `session/new` resolves (`:264`).
     An update in the same output chunk as that reply comes before that. So
     discovery drops it and waits the full 5 s.
   - Tests: `kiro.test.ts` has two cases. The fake sends the late list
     after `FAKE_ACP_LATE_MODELS_MS` (`fake-acp-cli.ts:1201-1214`).
5. **The problems of changelog section 5 in this range.**

   | Problem | Found | Lines |
   |---|---|---|
   | A turn or a wait that does not end | Not found. The Kiro wait has a limit of 5 s, inside the 60 s of discovery. The steer prompt has the idle limit of a prompt | `custom-model-catalog.ts:200-214`, `core.ts:1029` |
   | The same work done twice or lost | Not found. The packaged server, which restarts its reply, does not steer | `antigravity-acp.ts:836-845` |
   | Engine sign-in and engine CLIs that change | Yes. Antigravity 1.5.0 takes a steer. Newer builds write quota errors as JSON. Kiro sends its list late | items 1, 2 and 4 |
   | The size of the tool list of one turn | Not found in these files. See "For other files" in the report | none |
   | Usage and cost numbers | Not verified. The core sends the usage of each reply. The host keeps the last one. See the core section | `core.ts:1313-1317` |
   | The person's own engine config reaching the bots | Not found | none |
   | One slow part blocking the others | Not found. A turn does not wait for the Kiro read. With no saved list, Kiro starts from its fixed list. The read runs from the refresh route | `core.ts:847`, `model-catalog.ts:28`, `server/routes/instances.ts:433` |
   | A change to the approval model | Not found | none |

6. **Cited lines that move.** These lines of this file were right at
   `741b0e8684`. The new line is checked by its text.

   | Cite | At `551b3a887f` |
   |---|---|
   | `antigravity.ts:204` (`restartOnMcpChange`), table 3.1 | `:210` |
   | `antigravity.ts:280-281` (the version check before a session) | `:287-288` |
   | `antigravity-acp.ts:540` (the check after `initialize`) | `:544` |
   | `antigravity-acp.ts:537` (`clientInfo`) | `:541` |
   | `antigravity-acp.ts:298-301` (`AGY_CLI_DISABLE_AUTO_UPDATE`) | `:302-305` |
   | `antigravity-acp.ts:336` (`access(R_OK)`) | `:340` |
   | `custom-model-catalog.ts:128-310` (`discoverAcpModels`) | `:131-338` |
   | `custom-model-catalog.ts:20-48` (the options) | `:20-51` |
   | `custom-model-catalog.ts:72-77`, `:103`, `:124` | `:75-80`, `:106`, `:127` |
   | `custom-model-catalog.ts:251-284` (the survey loop) | `:279-312` |
   | `custom-model-catalog.ts:279-283` | `:307-311` |
   | `custom-model-catalog.ts:12-16` (limits) | no change |

7. **The paid plan check of the SDK coding engine** (commit `c432fe4df9`,
   #8660, before this range). Batch 24 did not read this commit. These
   lines are checked at `551b3a887f`. The files did not change in this
   range.
   - The provider snapshot has two new fields. `paidPlanRequired` is
     `"login"` or `"api-key"`. `reasonCode` is a code for the desktop app
     (`server/contracts.ts:409-415`).
   - `planRefusal` reads a plan refusal from an error
     (`server/drivers/grok-build/driver.ts:27-34`). The codes are
     `plan_required`, `PRO_USER_ONLY` and `FREE_TIER_UPGRADE_REQUIRED`
     (`server/drivers/grok-build/account.ts:15-22`).
   - The snapshot asks the account of the key for its plan
     (`driver.ts:200-212`). On "required", it reports
     `authenticated: false`, with `paidPlanRequired` and a message
     (`:205-209`).
   - `PlanVerdicts` keeps an answer for 5 minutes per instance and key
     (`server/drivers/grok-build/plan.ts:19`, `:37-53`). It keeps a hash of
     the key, not the key (`:33-35`). An "unknown" answer is not kept.
   - A model read notes "paid", "required" or "rejected" with no second
     request (`driver.ts:159-169`). A sign-in that succeeds on a Free
     account ends as failed with `plan_required` (`driver.ts:255-261`).
   - Problem: "Engine sign-in and engine CLIs that change". The vendor
     refuses Free accounts for all apps through its SDK (the comment at
     `plan.ts:1-3`). Not run.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the ACP part of the range `551b3a887f..3597bf62b6`. The
tag v0.1.200 is `a475ee0999`, and the tag v0.1.201 is `3597bf62b6`
(2026-12-10). Each line number is at `3597bf62b6`. Paths without a folder
are in `server/drivers/acp/`. The changes of the core are in
[`acp-core.md`](acp-core.md), section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". The commits are:

- `c241ac559c` (#9056, v0.1.200): Qoder is a new built-in ACP engine.
- `0b5415795b` (#7778, v0.1.201): Hermes offers reasoning effort levels.
- `b63feddff4` (#9132, v0.1.200): Antigravity can read its own cut-short
  tool output.
- `8eaaa78b87` (#9239, v0.1.201): a test of the core only. See the core
  section, item 4.

In short: the core now has 18 adapters in `server/drivers/acp/`. Hermes
sends an effort level on each turn. Antigravity may read one more folder
of its own profile.

1. **Qoder, a new ACP engine** (commit `c241ac559c`).
   - The adapter is `qoder.ts` (107 lines). It runs `qodercli --acp`
     through `createAcpDriver`, like MiniMax Code (`qoder.ts:25`, `:59-107`).
     The header records the facts of `@qoder-ai/qodercli` 1.1.107, checked
     on 2026-12-07 (`qoder.ts:1-13`).
   - The driver kind is `qoderAgent`. The built-in instance id is
     `qoderCli`, so a saved custom engine with the id `qoder` keeps its own
     driver (`server/instance-fleets.ts:45`, `:84`; `qoder.test.ts:65-74`).
   - The pinned version is 1.1.107, which is also the minimum
     (`server/engine-versions.ts:33`). The core does not check it at
     `initialize`.
   - Install: `npm install -g @qoder-ai/qodercli` on each platform, and it
     needs Node (`qoder.ts:67-76`).

   Sign-in:
   1. Two sign-ins satisfy the CLI: `qodercli login`, which keeps the
      account in `<config dir>/.auth/user`, or a token in
      `QODER_PERSONAL_ACCESS_TOKEN` (`qoder.ts:7-8`).
   2. The config folder is `$QODER_CONFIG_DIR`, else `.qoder` under
      `$QODER_CLI_HOME`, else `.qoder` under the home folder
      (`qoder.ts:33-35`).
   3. `isAuthenticated` is true when the token is set and not blank, or when
      the file `.auth/user` exists. It does not open the file
      (`qoder.ts:37-39`). The test shows that the other files of `.auth`
      do not count (`qoder.test.ts:76-98`).
   4. The CLI offers one method, `qodercli-login`, which only reuses a login
      from a terminal. The adapter sends no `authenticate`
      (`pickAuthMethod: () => null`) and continues on a failure
      (`qoder.ts:84-86`).
   5. Signed out, `session/new` fails with `-32000` "Authentication
      required" (`qoder.ts:5-6`). `classifyQoderError` maps `-32000` to
      `invalid_credentials` only when the message has the words
      "authentication required" or "authentication is required"
      (`qoder.ts:47-52`; `qoder.test.ts:115-121`). The note then tells the
      person to run `qodercli login` or set the token (`qoder.ts:28`,
      `:54-57`).

   Models:
   1. The fixed list has one entry, `agent-default` ("Qoder default"). It
      leaves the session on the model that the person chose in Qoder
      (`qoder.ts:22-24`).
   2. The live list comes from the shared discovery, with `agent-default`
      first (`passthrough`) and an exit grace of 1 s (`qoder.ts:41-45`).
   3. The list is not read at create (`resolveModelsOnCreate: false`). It
      comes from the start-time cache, and it is read again when a person
      picks the engine (`qoder.ts:80-81`). The test checks that create
      starts no process (`qoder.test.ts:123-127`).
   4. The model goes as the config option `model`. `agent-default` sends no
      model call (`qoder.ts:82`; `qoder.test.ts:157-163`).
   5. Each model with levels has a `reasoning_effort` option (category
      `thought_level`). The adapter sets `modelVariants`, so the levels are
      variants of the model (`qoder.ts:10-11`, `:83`;
      `qoder.test.ts:100-107`).
   6. Pictures: `images: true` (`qoder.ts:65`).

   Approval mode on each turn:
   1. The session option `mode` has the values `default`, `acceptEdits`,
      `auto`, `dontAsk` and `yolo` (`qoder.ts:10`).
   2. The adapter sends `yolo` when `fullAuto` is true, else `default`
      (`qoder.ts:91`). The core sets `fullAuto` only for the level Full
      (`core.ts:860`).
   3. It sends `session/set_config_option` for `mode` on each turn, because
      the settings of Qoder can open a session on another mode
      (`qoder.ts:11-12`, `:94`).
   4. It reads `currentValue` of `mode` from the reply. When the value is
      not the one sent, the turn stops before the prompt
      (`qoder.ts:95`, `:101-102`; `qoder.test.ts:140-146`).
   5. A sign-in refusal of this call keeps its ACP code, so the turn ends
      with `auth_required` and the sign-in note (`qoder.ts:96-98`;
      `qoder.test.ts:148-155`). Each other error becomes "Qoder rejected
      permission mode" (`qoder.ts:99`).
   - `acceptEdits` is not used. The level Edits is not offered for Qoder
     (`packages/phone-protocol/src/approval-mode.ts:24`).

   Tools and keys:
   - Tool selection is `"none"`, because Qoder also loads MCP servers from
     its own settings (`shared/tool-scope-support.ts:10-11`;
     `qoder.ts:13`). A saved selection is refused (`qoder.test.ts:166-170`).
   - `credentialEnv` is `QODER_PERSONAL_ACCESS_TOKEN` (`qoder.ts:78`). The
     token is now on the list of provider keys, so the core deletes it from
     the env of each other ACP engine (`server/credential-env.ts:113`;
     `core.ts:341-344`).
   - The bot box admits each `QODER_` name by prefix, but the token only
     into a spawn whose adapter declares it (`server/bot-box/env.ts:52`,
     `:65-67`, `:104-108`). See the core section, item 1.
   - The system text goes at the start of the prompt text
     (`qoder.ts:104`).

   Tables keyed by the driver kind or the instance id that the commit
   changed (6): `builtIn.ts:50`; `server/instance-fleets.ts:45`, `:84`;
   `server/engine-versions.ts:33`; `server/engine-memory.ts:61`;
   `server/runtime/capabilities.ts:38` (`resume: true`);
   `shared/tool-scope-support.ts:10-11`. Qoder is in each of these that
   names MiniMax Code. Lists keyed by the env name of the token (4):
   `server/credential-env.ts:113`; `server/bot-box/broker-env.ts:34`;
   `server/bot-box/env.ts:52`, `:67`. It is not in the list of drivers that take a command allow
   list (`server/index.ts:1073-1076`). MiniMax Code is not in it either.
2. **Hermes sends a reasoning effort on each turn** (commit `0b5415795b`).
   - The adapter declares `effortLevels: ["none", "low", "medium", "high",
     "xhigh"]` (`hermes.ts:424`). The capabilities pass the list on
     (`capabilities.ts:15`). The test checks the list
     (`hermes.test.ts:806-816`).

   The flow in `configureSession`, after the mode and the model:
   1. The effort is the turn's effort, or `""` when the turn has none
      (`hermes.ts:485`).
   2. The adapter sends `session/set_config_option` with `configId:
      "reasoning_effort"` and that value, on each turn (`hermes.ts:487`).
      An empty value resets a pooled session to the default of Hermes
      (`:482-484`).
   3. On the error `-32601` or `-32602`, the turn runs at the effort of the
      engine (`hermes.ts:488-490`). The comment says that an older build
      refuses the option.
   4. On each other error (a timeout, a transport failure), the turn fails
      with "Hermes rejected effort" (`hermes.ts:490-491`). The reason: the
      effort of the turn before could still be active.
   5. The test sends `high`, then a turn with no effort, and sees the
      values `high` and `""` (`hermes.test.ts:786-797`). A second test
      shows that a refusal does not fail the turn (`:799-803`).
   - The adapter does not read the reply. So it does not know if Hermes
     applied the value. The commit message says that the released Hermes
     1.0.0 stores an option that it does not know and does not apply it.
     Not verified with a real Hermes.
   - The core's own variant path checks the echo of a variant
     (`core.ts:1254-1258`). Hermes has no `modelVariants`, so that path
     does not run for it. There is no second send of the effort.
   - When a Hermes bot has an effort and a turn is simple, the route can now
     lower the effort to `low`, because the list has `low`
     (`server/turn-route.ts:95-96`, `:129-131`).
   - Now three adapters set `effortLevels`: Cline, the steering engine and
     Hermes (`cline.ts:118`, `grok.ts:519`, `hermes.ts:424`).
3. **Antigravity may read the full output of a tool result that it cut
   short** (commit `b63feddff4`).
   - The reason, from the commit message: Antigravity saves a long tool
     result to `brain/<session>/.system_generated/steps/<N>/output.txt`
     under its profile and tells the model to read it. The read went
     through `fs/read_text_file`, and the core refused it. So the model
     tried again until the loop guard stopped the turn.

   The flow:
   1. `clientReadRoots` now gets `{ instanceId, sessionId }`
      (`server/drivers/antigravity.ts:228-231`).
   2. `antigravitySessionOutputDirectory` returns no folder when the session
      id is null, when it has a character other than a letter, a digit, `_`
      or `-`, or when the profile does not exist
      (`server/drivers/antigravity-profile-paths.ts:8-9`).
   3. Else it returns `<realpath of the profile>/antigravity-acp/brain/<session
      id>/.system_generated` (`:10`).
   4. The read roots are the folders of the staged skill files and that
      folder (`antigravity.ts:229-230`).
   5. The core's path rules then apply (`client-path.ts:9-36`). See the core
      section, item 2.
   - The test writes the output of two sessions and a notes file in the
     `brain` folder of the session. Only the output of the current session
     is read. The other session's output, the notes file and a write into
     the output are refused, and the file does not change
     (`server/drivers/antigravity.test.ts:865-871`, `:888-891`,
     `:968-972`).
   - The token file `acp_token.json` stays outside each root (the test at
     `:887`, `:967`).
   - The root is the whole `.system_generated` folder of the session, not
     only `steps/<N>/output.txt`. What else Antigravity keeps there is not
     verified.
4. **Other commits on the adapters** (one line each).
   - `4110a54ce2` (#9111): the SDK coding engine adds the hook
     `reportedFailure`. A corrupt saved checkpoint ends the turn with a
     message and marks the session broken
     (`server/drivers/grok-build/driver.ts:189-198`).
   - `42a90fbdc0` (#8874) and `b0b1bb2148` (#9130): the bridge of the SDK
     coding engine. See the core section, item 6.
   - `a02dbd270e` (#9125): the capability `steerImages`. See the core
     section, item 5.
5. **The problems of changelog section 5 in this range.**

   | Problem | Found | Lines |
   |---|---|---|
   | #1 A turn or a wait that does not end | Yes, fixed. Before `b63feddff4`, a refused read made Antigravity try again until the loop guard stopped the turn | item 3 |
   | #4 Sign-in to an engine, and engine CLIs that change | Yes. Qoder finds a lost sign-in by the words of an error. Hermes runs at its own effort when a build refuses the option. Antigravity's folder layout is a fact of its CLI | `qoder.ts:47-52`; `hermes.ts:488-490`; `antigravity-profile-paths.ts:6-11` |
   | #5 A secret in the wrong place | Not in a release. The commit message says that a state of the pull request gave the Qoder token to each boxed engine, and that review fixed it before the merge. The read root is for one session only and read only | `server/bot-box/env.ts:65-67`; item 3 |
   | #9 The approval model changed | Not found in the adapter. Qoder confirms the mode on each turn. What Qoder does at the level Auto is not verified | `qoder.ts:91`, `:101-102`; `core.ts:860` |
   | #10 Tests that fail by chance | Yes, fixed in a test | `server/acp-shutdown.e2e.test.ts:35`, `:74` |
   | #11 The size of the tool list | Yes. Qoder loads MCP servers from its own settings, so a tool selection is refused | `shared/tool-scope-support.ts:10-11` |
   | #15 The person's own engine config reaches the bots | Yes. Qoder reads `~/.qoder` by default, with its own MCP servers and its own mode | `qoder.ts:9`, `:11-13`, `:33-35` |
   | The others | Not found | none |

6. **Cited lines that move.** The new line is checked by its text.

   | Cite (at `551b3a887f`) | At `3597bf62b6` |
   |---|---|
   | `server/drivers/antigravity.ts:231` (`steer`), table 3.1 and item 1 of the section of `551b3a887f` | `:234` |
   | `antigravity.ts:287-288` (the version check before a session) | `:290-291` |
   | `antigravity.ts:229` (`sanitizeToolPayload`) | `:232` |
   | `antigravity.ts:274` (`skipsAuthenticate`) | `:277` |
   | `antigravity.ts:210` (`restartOnMcpChange`), `:93` (`ANTIGRAVITY_STEER`) | no change |
   | `custom-model-catalog.ts` after `:34`: `:131-338`, `:20-51`, `:43-45`, `:200-214`, `:279-312`, `:307-311` | +2: `:133-340`, `:20-53`, `:45-47`, `:202-216`, `:281-314`, `:309-313`. `:12-16` does not move |
   | `hermes.ts:450` (the steer) | `:451`. The mode check is `:468-470` |
   | `server/drivers/grok-build/driver.ts:27-34`, `:159-169`, `:200-212`, `:205-209`, `:255-261` (item 7 of the section of `551b3a887f`) | `:29-36`, `:161-171`, `:212-224`, `:217-221`, `:267-273` |
   | `server/system-prompt.ts:305-309` (at `54a74441f` and `551b3a887f`), section 3.9.9 | `:322-326`: `BASH_MAX_TIMEOUT_MS` is `:322`, and the text for long commands is `:325-326`. These lines hold the text only. The hook that adds the hint after a timeout is `server/index.ts:5402` (`PostToolUseFailure`) |
   | `server/index.ts:1069-1072` (the drivers with a command allow list), section 3.12 | `:1073-1076` |

7. **Statements of this file that are wrong at `3597bf62b6`.** Each one has
   a note at its line.
   - Table 3.1: `effortLevels` is also set by Hermes. `modelVariants`,
     `images`, `resolveModelsOnCreate`, `selectModel`, `credentialEnv` and
     `classifyError` are also set by Qoder. The steer of Antigravity is
     `antigravity.ts:234`.
   - Section 3.9.9: the lines of `server/system-prompt.ts` hold only the
     text of the shell limits (`:322-326`). The hint of a shell timeout is
     wired in `server/index.ts:5402`.

## 2. Files read completely

Paths are in the reference project. Each subagent wrote its notes to
`.research/<group>.md` in this worktree. Git does not track that folder.

### 2.1 The groups

| Group | Files read completely (lines) | Read in ranges |
|---|---|---|
| `opencode-code` | `server/drivers/acp/opencode-go.ts` (855; 867 at `238f2c67e`, the diffs of `645566fe8` and `2624b5105` and lines 786-815 read again), `opencode-go.test.ts` (1849, in five ranges that cover all of it), `opencode-model-refresh.ts` (181), `opencode-probe.ts` (286), `opencode-typed-model.ts` (45), `opencode-release.ts` (48), `opencode-unreached.ts` (19), `opencode-background.ts` (53), `opencode-background.test.ts` (56), `opencode-cloud.test.ts` (140), `opencode-refresh.test.ts` (268), `opencode-price-holds.test.ts` (302), `opencode-acknowledged-holds.test.ts` (60), `shared/opencode-model-id.ts` (35) | `core.ts` (grep of hook points) |
| `opencode-host` | `docs/superpowers/plans/2026-08-15-opencode-go-integration.md` (93), `docs/plans/opencode-go-integration.md` (312), `docs/opencode-go.md` (86), `docs/verification/opencode-variants.md` (112), `server/drivers/agents-tool-limit.ts` (4), `server/tool-count-limit.ts` (138), `server/key-hint.ts` (37), `src/components/model-picker-reasoning.ts` (62) | `server/config.ts` (40, 248-260, 340-352, 400-412, 730-742, 770-866, 886-900, 1060-1075, 1095-1135), `server/credential-env.ts` (75-112), `server/routes/config.ts` (110-120, 144-152, 530-670), `server/plan-usage.ts` (1-30, 114, 120-185, 236-275, 850-935, 967-969, 1025-1039), `server/index.ts` (1066-1072, 1370-1395, 1488-1536, 2550-2612, 2645-2655, 7532-7545, 8305-8320, 9592-9602, 9688-9698, 10412-10430, 11578-11590, 11640-11660), `server/contracts.ts` (60-90, 285-298), `server/member-turn.ts` (1-15), `server/routes/tasks.ts` (262-290, 375-380), `electron/workspace-credentials.mjs` (1-40), `electron/credential-patch.mjs` (1-30), `src/state/store.tsx` (210-220, 494-502, 1326-1362, 2125-2160, 2636-2660) |
| `device-login-engines` | `server/drivers/acp/grok.ts` (659), `grok-sign-in.ts` (63), `grok-catalog.test.ts` (113), `grok-device-auth.test.ts` (229), `grok-sign-in.test.ts` (118), `grok-session.test.ts` (266), `kimi.ts` (587), `kimi-device-auth.test.ts` (258), `kimi-model-selection.test.ts` (86), `docs/verification/grok-steering.md` (126), `docs/verification/kimi-models.md` (31) | `core.ts` (105-150, 872-890, 1084-1102, 1196-1215, 1350-1358), `server/model-manifest/model-manifest.json` (90-140), `server/model-manifest/schema.ts` (1-40), `server/drivers/device-auth.ts` (the diff from `fcce0b6de`) |
| `deepseek` | `server/drivers/acp/deepseek.ts` (431), `deepseek.test.ts` (598), `dsh-approval-plugin.ts` (140), `dsh-approval-plugin.test.ts` (214), `docs/superpowers/plans/2026-10-22-deepseek-harness-engine.md` (418), `server/deepseek-variants.e2e.test.ts` (94) | `core.ts` (hook points), `config-options.ts` (41-66), `server/engine-versions.ts` (1-45), `failure-words.ts` (1-60), `server/runtime/capabilities.ts` (1-45), `server/runtime/level.ts` (1-30), `packages/phone-protocol/src/approval-mode.ts` (15-55), `server/config.ts` (712-720, 776-782, 1078-1118), `server/credential-env.ts` (1-20, 77-115), `server/engine-homes/layout.ts` (50-66), `server/env-path.ts` (385-400), `src/components/EngineSetup.tsx` (545-556, 620-630), `src/components/keys/key-catalog.ts` (118-127) |
| `cline-copilot-qwen` | `server/drivers/acp/cline.ts` (229), `cline-models.ts` (80), `cline.test.ts` (343), `copilot.ts` (282), `copilot.test.ts` (395), `qwen.ts` (242), `qwen-catalog.test.ts` (251), `qwen-approvals.test.ts` (25), `docs/verification/cline.md` (101), `docs/verification/copilot-engine.md` (97), `docs/verification/qwen-models.md` (53) | `core.ts` (105-125, 186-195, 205-222, grep hits), `server/env-path.ts` (217-219), `server/drivers/local-inject.ts` (71-77, 106-108, 132-138), `quiet-status.ts` (65-85) |
| `custom-and-model-plumbing` | `server/drivers/acp/custom.ts` (55), `custom.test.ts` (129), `custom-model-catalog.ts` (310), `custom-model-catalog.test.ts` (289), `model-catalog.ts` (83), `model-catalog.test.ts` (70), `session-model-controls.ts` (187), `session-model-controls.test.ts` (150), `session-modes.ts` (76), `session-modes.test.ts` (107), `config-options.ts` (121), `config-options.test.ts` (48), `config-decode.ts` (13), `capabilities.ts` (23), `api-key-account.ts` (12), `driver-hooks.ts` (134), `docs/verification/custom-acp-models.md` (84), `docs/requirements/issue-1688-requirements.md` (18), `docs/design/issue-1688-design.md` (33), `server/model-context-window.ts` (17), `server/model-manifest/bundled.ts` (28), `server/model-manifest/schema.ts` (118) | `core.ts` (86-277, 305-372, 514-540, 582-590, 730-738, 922-940, 978-983, 994-1004, 1036-1042, 1064-1140, 1196-1290, 1322-1330, 1374-1390, 1418-1462), `server/context-budget.ts` (1-25), `server/contracts.ts` (540-566), `model-manifest.json` (24-40), `server/startup-model-catalog.ts` (grep), commit `ad3ed7608` |
| `ui` | `src/components/EngineSetup.tsx` (842), `ModelPicker.tsx` (1017, in three ranges), `model-picker-reasoning.ts` (62), `CloudEngineSignIn.tsx` (240), `keys/key-catalog.ts` (296), `keys/KeyPanels.tsx` (242), `src/lib/model-choices.ts` (55), `src/lib/built-in-instances.ts` (8) | `src/state/config-status.ts` (1-40, 60-92, 190-200), `EngineSetup.test.ts` (254-310), `EngineSetup.refresh.test.ts` (73-92), `ModelPicker.test.ts` (107-290, 366-390), `CloudEngineSignIn.test.ts` (96-142), one fact each from `effort-levels.ts`, `engine-sign-in.ts`, `DeviceSignIn.tsx`, `engine-rail.ts`, `EngineLibrary.tsx`, `local-model-probe.ts` |
| `pi-and-changelog` | `docs/verification/pi-shell-timeouts.md` (42), `server/shell-timeout-hint.ts` (22; 29 at `238f2c67e`, read again completely), `shell-timeout-hint.test.ts` (40; 54 at `238f2c67e`, read again completely), `server/drivers/pi-mcp-extension.ts` (762; 766 at `238f2c67e`, only the diff of `696a3bfb6` read again), `pi-catalog.ts` (46), `pi-model-id.ts` (5), `server/instance-fleets.ts` (87), `server/drivers/pi-agent-dir.ts` (144), `server/host/limit-takeover.ts` (360) | `server/config.ts` (186-200, 237-262, 300-312, 438-446, 650-679, 710-745, 1040-1227), `limit-takeover.test.ts` (11-35, 555-590), `quiet-status.ts` (1-60, 315-370), `quiet-watch.ts` (18-82), `server/drivers/engine-errors.ts` (13-18), `server/drivers/pi.ts` (66-85, 205-235), `server/automatic-recovery.ts` (34-43), `server/limit-failover.ts` (21-31), `server/workspace.ts` (16-18), `server/system-prompt.ts` (296-300) |

Paths in the table without a folder are in `server/drivers/acp/`.

### 2.2 The checks of the lead

The lead read these lines at `42f86aefd`. Each one agrees with the report
of its subagent.

| # | Claim | Lines |
|---|---|---|
| 1 | OpenCode reserves 24 tools for itself | `opencode-go.ts:708-709` |
| 2 | The core default of own tools is 32, and the learned limit is keyed by instance and model | `core.ts:889-893` |
| 3 | OpenCode turns off the person's Claude instructions with one env var | `opencode-go.ts:715-718` |
| 4 | OpenCode turns off project config only in folders that the app owns | `opencode-go.ts:721-722` |
| 5 | The local-model inject writes `{ $schema }` over an `opencode.json` that does not parse | `opencode-go.ts:375-380`, `:416` |
| 6 | A non-free limit on an `opencode-go/` model holds only the Go models. At `238f2c67e` a limit of any known provider holds only that provider's models (`opencode-go.ts:788-807`) (changed in v0.1.187) | `opencode-go.ts:782-787` |
| 7 | The user doc says a Go limit holds the whole account. At `238f2c67e` the doc says a limit holds the provider it comes from (`docs/opencode-go.md:72-76`) (changed in v0.1.187) | `docs/opencode-go.md:72-74` |
| 8 | The learned tool limit lives in memory, 500 entries at most | `server/tool-count-limit.ts:82-98` |
| 9 | DeepSeek Harness is pinned to `0.2.2-rc.1` | `server/engine-versions.ts:37` |
| 10 | The approval plugin needs `0.2.2-rc.2` | `deepseek.ts:316`, `:368` |
| 11 | Native review and the levels of each engine are lists of driver names | `approval-mode.ts:22-26`, `:41-46` |
| 12 | `modelSwitchNeedsAsk` is in the same file | `approval-mode.ts:33-39` |
| 13 | The steering engine's sign-in probe fails open | `grok-sign-in.ts:50-62` |
| 14 | Kimi's sign-in check fails closed | `kimi.ts:43-50` |
| 15 | A device sign-in with no `failureReason` reports `exited` | `server/drivers/device-auth.ts:148` |
| 16 | No ACP adapter sets `failureReason` | grep of `server/drivers/acp/` |
| 17 | The steering engine writes `config.toml` with no file mode, but stages it with 0600 elsewhere | `grok.ts:251`, `:404-409` |
| 18 | Kimi writes `config.toml` with no file mode | `kimi.ts:455`, `:457` |
| 19 | Qwen writes `{}` plus its rows over a settings file that does not parse | `qwen.ts:108-122`, `:146` |
| 20 | Copilot counts any failure that is not a login refusal as signed in | `copilot.ts:117-124` |
| 21 | Cline counts a bad provider file as signed out | `cline.ts:50-60` |
| 22 | Only OpenCode and Qwen set `statusLog` | `opencode-go.ts:692`, `qwen.ts:239` |
| 23 | The usage-limit stop needs a logged signal | `quiet-status.ts:348` |
| 24 | The desktop writes an empty value for the OpenCode key and the DeepSeek key, not for the provider keys | `server/routes/config.ts:596`, `:601`. No `providerKeys` in `electron/` |
| 25 | "Shares the workspace" is a list of driver names | `server/workspace.ts:16-18` |
| 26 | The thinking option is found by four ids and two categories | `config-options.ts:41-44` |
| 27 | Discovery limits: 8 s, 60 s, 8 MiB, 1 MiB, 128 models | `custom-model-catalog.ts:12-16` |
| 28 | The core deletes each provider key that is not in `credentialEnv`, after the instance env | `core.ts:333-343` |
| 29 | Claude Opus 5.5 has `contextWindow: 1000000` in the manifest | `model-manifest.json:25-36` |
| 30 | The context window order: report, list, pattern, 128,000 | `server/context-budget.ts:7-13` |
| 31 | Cline keeps one model list for the whole process | `cline-models.ts:56` |
| 32 | `auth_required` with credit or quota words is not a sign-out | `server/host/limit-takeover.ts:89-93` |
| 33 | Pi sets 120 s and blocks a timeout outside (0, 900] | `server/drivers/pi-mcp-extension.ts:607-615` |
| 34 | The UI gives Codex sign-in texts to an unknown driver, and asks Cline for an explicit sign-in | `src/components/DeviceSignIn.tsx:37-44`; `src/components/EngineLibrary.tsx:12-20` |

The lead also read `server/index.ts:1386-1392` (the model refresh of each
`opencodeGo` instance by name), `server/config.ts:1128-1131` (keys injected
by name), `server/member-turn.ts:4-14` (the 409 for a variant),
`server/drivers/pi.ts:205-214` (an empty Pi list after 15 s) and
`server/host/limit-takeover.ts:186-190` (the backup checks).

### 2.3 Lines that did not change

`git diff --stat fcce0b6de 42f86aefd` is empty for all OpenCode, DeepSeek,
Cline, Copilot and Qwen files of this feature. So the lines that
`acp-core.md` and `engines-and-accounts.md` cite in them still hold. The
files that changed are in section 9.2.

### 2.4 The read of the update to `fa1a92378`

One subagent (group `acp-engines`) read each diff of its commits
completely. Its notes are in `.research/acp-engines.md`.

- Read completely at `fa1a92378`: `server/drivers/acp/mistral-vibe.ts`
  (227), `mistral-vibe-approval-mode.test.ts` (126), `kimi.ts` (605),
  `kimi-approval-mode.test.ts` (96), `qwen.ts` (244),
  `qwen-approvals.test.ts` (25), `approval-matrix.test.ts` (125),
  `session-modes.ts` (76), `droid.ts` (223), `hermes.ts` (487),
  `opencode-go.ts` (912).
- Read in ranges: `opencode-go.test.ts` (818-848), `qwen-catalog.test.ts`
  (the diff only), `core.ts` (150-160, 255-272, 1160-1250, 1380-1400,
  1450-1475), `server/startup-model-catalog.ts` (80-160),
  `server/drivers/acp/model-catalog.ts` (1-90),
  `server/drivers/local-inject.ts` (409-443), `docs/approval-levels.md`
  (1-120, 380-430, and a search of the rest).

### 2.5 The read of the update to `54a74441f`

Five subagents read the commits of `fa1a92378..54a74441f` for six research
files. Their notes are in `.research/` of this worktree:
`acp-permission-and-tools.md`, `tool-screenshots.md`, `codex.md`,
`local-and-endpoints.md` and `ui-and-locales.md`. Each read the whole diff
of its commits, except `enterprise/`. The writer of this section checked
each line of the section "Changes up to `54a74441f`" with
`git show 54a74441f:<path>`.

- Read completely at `54a74441f`: `server/drivers/acp/tool-call-details.ts`
  (32), `server/drivers/acp/tool-items.ts` (28),
  `server/mcp-tool-images.ts` (61).
- Read in ranges at `54a74441f`: `server/drivers/acp/core.ts` (410-425,
  493-525, 554-690, 700-800, 885-972, 1015-1025), `mistral-vibe.ts` (1-20,
  185-226), `server/drivers/antigravity.ts` (195-206), `deepseek.ts`
  (378-400), `copilot.ts` (225-258), `server/drivers/local-inject.ts`
  (20-28, 133-142, 214-262, 384-394, 438-450),
  `server/drivers/pi-mcp-extension.ts` (90-121, 625-645),
  `server/drivers/permission-command.ts` (55-75, 128-136),
  `server/credential-env.ts` (18-30, 98-115), `server/context-budget.ts`
  (1-25), `server/host/limit-takeover.ts` (86-94, 186-232, 278-282),
  `server/config.ts` (the net diff, and the anchors of item 7),
  `server/routes/config.ts`, `server/routes/tasks.ts` and
  `server/system-prompt.ts` (the net diffs), `src/lib/engine-rail.ts`
  (22-29), `src/components/keys/key-catalog.ts` (119-128, 294-303),
  `src/components/ModelPicker.tsx` (38-72, 125-132, 320-341, 436-463, and
  the grep anchors of item 7), `src/locales/en.json` (a search of each
  quoted text).
- Net diffs of `fa1a92378..54a74441f`: each file of item 7, and the
  adapter files that the section names as unchanged (no diff).

## 3. How it works

### 3.1 The differences: a matrix of flags and data

Each row is one way that ACP engines differ. "F" marks a capability flag
(or an enum), "D" marks data, "H" marks a hook (a function). The last
column is our choice for the port: what becomes a flag of our `Driver`, and
what becomes data of an adapter. Paths are in `server/drivers/acp/`.

(changed in v0.1.194: the column "Steering engine" is code at `eb9059671`
only; the engine is removed. See "Changes up to `26a102f16`", items 1 and 2.
Changed in v0.1.196: the engine is back, and the column is live code again.
See "Changes up to `2bd09a761d`", item 1.)

| Difference | OpenCode | DeepSeek | Kimi | Steering engine | Cline | Copilot | Qwen | Custom | Our choice |
|---|---|---|---|---|---|---|---|---|---|
| Sign-in check | key, `auth.json` or any model listed (`opencode-go.ts:736-741`) | a key in env, `.credentials.yaml` or `.env` (`deepseek.ts:121-128`) | a token file with tokens (`kimi.ts:25-50`) | `auth.json` exists, then `<steering-cli> models` two times (`grok-sign-in.ts:13-62`) | `CLINE_API_KEY` or a saved OAuth token (`cline.ts:57-60`) | an empty `session/new` probe (`copilot.ts:133-141`) | none (`qwen.ts:231`) | none (`custom.ts:33`) | F: the kind of check (none, file, CLI, probe). D: paths and words |
| Check that cannot finish | n/a | signed out | signed out | signed in | signed out | signed in for 15 s | n/a | n/a | P499: one `Unknown` state |
| ACP `authenticate` method | none (`:734`) | none (`deepseek.ts:414`) | none (`kimi.ts:579`) | `cached_token`, then the vendor's web login method (`grok.ts:651`) | the saved OAuth provider (`cline.ts:132-135`) | none (`copilot.ts:220`) | none | none | D: a list of method ids |
| `authFailure` | `continue` | `continue` | `continue` | `fail` | `fail-request` | `continue` | `continue` | `continue` | F: enum of three |
| Refuse a turn before spawn when signed out | no | no | no | no | yes (`cline.ts:142`) | no | no | no | F |
| Static model list | empty (`opencode-go.ts:53`) | three models (`deepseek.ts:46-53`) | manifest, four models | manifest, three models | `cline-default` (`cline.ts:14-15`) | `auto` (`copilot.ts:18-19`) | empty (`qwen.ts:13`) | `agent-default` (`custom.ts:22`) | D |
| Live model list | discovery session plus CLI plus provider lists (section 3.3.3) | own discovery session (`deepseek.ts:202-313`) | manifest plus `config.toml` (`kimi.ts:494-537`) | manifest plus `config.toml` (`grok.ts:94-154`) | public HTTP list (`cline-models.ts:6`) | shared discovery (`copilot.ts:127-131`) | the person's `settings.json` (`qwen.ts:22-90`) | shared discovery (`custom-model-catalog.ts:124`) | F: the source kind. D: URL, path, options |
| Read the list at create | yes | no (`deepseek.ts:410`) | yes | yes | yes, only when signed in (`cline.ts:143-145`) | no (`copilot.ts:208-210`) | yes | no (`custom.ts:28`) | F: `resolveModelsOnCreate` |
| Selection channel | config option `model` (`opencode-go.ts:700`) | config option `model` (`deepseek.ts:402`) | config option `model`, plus `-m` that the CLI ignores (`kimi.ts:561-567`) | `-m` on argv plus `session/set_model` (`grok.ts:541-555`, `:607-624`) | `provider` option, then `model` option or `set_model` (`cline.ts:168-180`) | config option `model`, `auto` confirms unset (`copilot.ts:211`) | config option `model` (`qwen.ts:230`) | config option `model`, legacy `set_model` allowed (`custom.ts:29`) | F: enum of the channel. D: the config id |
| Model no longer offered | free model or the catalog default, with a notice (`opencode-go.ts:701-705`) | catalog default, then current (`deepseek.ts:419-425`) | turn fails, "did not switch to" | turn fails with the list of offered models (`grok.ts:156-169`) | turn fails (`cline.ts:148-150`) | `auto`, with a notice (`copilot.ts:213-217`) | turn fails (`qwen.ts:184-187`) | no fallback, so the switch fails | F: fallback or fail |
| Reasoning | variants from the engine (`opencode-go.ts:706`) | variants: off, low, high, max (`deepseek.ts:11-14`, `:403`) | none | fixed `low`, `medium`, `high` (`grok.ts:513-514`) | fixed `none` to `xhigh` (`cline.ts:118`) | variants from the engine (`copilot.ts:212`) | none | variants (`custom.ts:30`) | F: `modelVariants`. D: `effortLevels` |
| How effort reaches the engine | config option | config option | n/a | live config option, restart if refused (`grok.ts:464-484`) | `--thinking` on argv, so a new process (`cline.ts:119`) | config option | n/a | config option | F: enum of the channel |
| Keys that reach the process | `OPENCODE_API_KEY` and ten provider keys (`opencode-go.ts:699`) | `DEEPSEEK_API_KEY` (`deepseek.ts:400`) | none, and it deletes `MOONSHOT_API_KEY`, `KIMI_API_KEY`, `KIMI_MODEL_*` (`kimi.ts:569-574`) | none, and it deletes `XAI_API_KEY` (`grok.ts:631-634`) | `CLINE_API_KEY` (`cline.ts:121`) | none, and it deletes server `GH_TOKEN`, `GITHUB_TOKEN`, `COPILOT_ALLOW_ALL` (`copilot.ts:200-206`) | none | none | D: `credentialEnv` |
| Usage-limit scope | free models of one provider, Go models, or the engine (`opencode-go.ts:776-795`) | engine | engine | engine | ClinePass models, or the engine (`cline.ts:183-187`) | engine | engine | engine | H, returns typed data |
| Writes into the person's engine config | `opencode.json` (`opencode-go.ts:361-418`) | no | `config.toml` (`kimi.ts:402-460`) | `config.toml` (`grok.ts:187-253`) | no | no | `settings.json` (`qwen.ts:92-150`) | no | P103: never |
| Status log | yes, one shared file (`opencode-go.ts:692`) | no | no | no | no | no | yes, debug log (`qwen.ts:239`) | no | F plus D: path and parser |
| New process when tools change | no | yes (`deepseek.ts:405-407`) | no | no | yes (`cline.ts:120`) | yes (`copilot.ts:218`) | yes (`qwen.ts:229`) | no | F: `restartOnMcpChange` |
| Engine's own tools | 24 (`opencode-go.ts:709`) | default 32 | default 32 | default 32 | default 32 | default 32 | default 32 | default 32 | D: a number |
| System text | in the prompt text | in the prompt text (`deepseek.ts:427-428`) | in the prompt text (`kimi.ts:584`) | in the prompt text (`grok.ts:655-656`) | n/a | in the prompt text (`copilot.ts:226`) | in the prompt text (`qwen.ts:234`) | n/a | F: in the prompt or in setup |
| Install | npm `@opencode/cli`, or a pinned build (`opencode-go.ts:680-690`; `opencode-release.ts`) | npm `@deepseek-ai/dsh` (`deepseek.ts:349-356`) | curl, PowerShell or npm (`kimi.ts:549-558`) | curl, no Windows (`grok.ts:520-528`) | npm `cline` (`cline.ts:110-115`) | npm `@github/copilot` (`copilot.ts:193-198`) | curl or PowerShell script (`qwen.ts:218-225`) | none | D |
| Sign-in command | `opencode auth login` | none (a key) | `kimi login` | `<steering-cli> login` | `cline auth` | `copilot login` | none | none | D |

The capability flags that the core reads, with their default and the
engines that set them, were found by a grep of `name:` at the start of a
line in `server/drivers/` (section 9.1 says why the grep can miss one):

| Flag | Default | Set by | Lines |
|---|---|---|---|
| `access` | `subscription` (`core.ts:323`) | `custom`: custom, Hermes, Qwen, OMP | `custom.ts:21`, `qwen.ts:211` |
| `images` | true unless `false`. Native image input only when `true` (`capabilities.ts:13-14`) | true: 8 engines, Cline and Copilot among them. At `741b0e8684` 8 adapters by a grep, MiniMax Code among them (changed after v0.1.198: see "Changes up to `741b0e8684`", item 5). At `3597bf62b6` 9 adapters by a grep, Qoder among them (changed in v0.1.200) | `cline.ts:108`, `copilot.ts:191` |
| `effortLevels` | none | Cline, the steering engine | `cline.ts:118`, `grok.ts:514` (changed in v0.1.194: only Cline. Changed in v0.1.196: the steering engine again, `grok.ts:519`. Changed in v0.1.201: also Hermes, `hermes.ts:424`, see the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 2) |
| `modelVariants` | false | custom, Antigravity, OMP, Kiro, Devin, Command Code, DeepSeek, Copilot, OpenCode. At `54a74441f` also Mistral Vibe (`mistral-vibe.ts:188`) (changed in v0.1.190). At `741b0e8684` also Droid and MiniMax Code (changed after v0.1.198: see "Changes up to `741b0e8684`", item 5). Changed in v0.1.200: also Qoder (`qoder.ts:83`), see the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 1 | `capabilities.ts:16` |
| `resolveModelsOnCreate` | read at create | `false`: custom, Mistral Vibe, OMP, Kiro, Copilot, Devin, DeepSeek, Command Code. At `741b0e8684` also MiniMax Code (changed after v0.1.198: see "Changes up to `741b0e8684`", item 5). Changed in v0.1.200: also Qoder (`qoder.ts:81`) | `core.ts:351`, `:356-363` |
| `selectModel` (its presence) | the model goes on argv | 12 engines. At `741b0e8684` 12 adapters by a grep, MiniMax Code among them (changed after v0.1.198: see "Changes up to `741b0e8684`", item 5). At `3597bf62b6` 13 adapters by a grep, Qoder among them (changed in v0.1.200) | `session-model-controls.ts:8-16` |
| `authFailure` | required | `fail`: Antigravity, the steering engine. `fail-request`: Cline. `continue`: the others | `core.ts:1096-1102` |
| `requireAuthenticationBeforeSpawn` | false | Antigravity, Cline | `core.ts:876-887` |
| `skipAuthenticateWhenAuthenticated` | false | Cursor | `core.ts:1086-1103` (changed in v0.1.194: Cursor is removed; no user) |
| `sessionScopedApproval` | false | Antigravity, Kiro, Devin, Hermes | `core.ts:306-308` |
| `resumeMethod` | `load` | `resume`: Antigravity, DeepSeek | `core.ts:1132` |
| `restartOnMcpChange` | false | Cline, Copilot, Hermes, Command Code, Cursor, Qwen, DeepSeek. At `54a74441f` also Antigravity (`server/drivers/antigravity.ts:204`) (changed in v0.1.190) | `core.ts:422`, `:954` |
| `mcpServersFromLaunch` | false | Copilot | `core.ts:1133`, `:1176` |
| `shareProcess` | false | Mistral Vibe, OpenCode | `core.ts:939` (changed in v0.1.194: and the SDK coding engine) |
| `ownMcpOverHttp` | false | true: Cursor, OMP, OpenCode. `advertised`: Antigravity, the steering engine | `core.ts:209` (changed in v0.1.194: true for OMP and OpenCode; `advertised` for Antigravity and the SDK coding engine) |
| `engineTools` | 32 | OpenCode 24 | `core.ts:893` |
| `steer` | none | custom (when its config asks), Hermes, Devin, OpenCode, the steering engine | `capabilities.ts:20` (changed in v0.1.194: the steering engine is removed; the SDK coding engine has a prompt steer. Changed in v0.1.196: the steering engine is back. Changed after v0.1.199: also Antigravity, a prompt steer from CLI 1.5.0 (`server/drivers/antigravity.ts:231`; `:234` at `3597bf62b6`), see the section "Changes up to `551b3a887f` (v0.1.199 and after)", item 1) |
| `askTool` | none | the steering engine | `capabilities.ts:19` (changed in v0.1.194: removed with the engine; no ACP user. Changed in v0.1.196: the steering engine again, `grok.ts:512`) |
| `credentialEnv` | none: every provider key is deleted | 11 engines, DeepSeek, Cline and OpenCode among them. At `741b0e8684` 10 adapters by a grep; MiniMax Code sets none (changed after v0.1.198: see "Changes up to `741b0e8684`", item 5). At `3597bf62b6` 11 adapters by a grep: Qoder sets `QODER_PERSONAL_ACCESS_TOKEN`, and the core now also lets that key into the bot box (changed in v0.1.200, see the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", item 1) | `core.ts:338-343` |
| `classifyError` (hook) | a discovery error is `failed` | Antigravity, Cursor, Devin, OpenCode, Copilot, Command Code. At `eb9059671` also Kimi (`kimi.ts:609`) (changed in v0.1.193). Changed in v0.1.200: also Qoder (`qoder.ts:88`) | `core.ts:353` |
| `limitFacts` (hook) | `{limit: "engine"}` | Antigravity, Cline, OpenCode | `core.ts:1384` |
| `statusLog` (hook plus data) | none | OpenCode, Qwen | `core.ts:215` |

`server/drivers/acp/driver-hooks.ts:9-63` adds 16 optional hooks. The
steering engine and Antigravity set most of them. The custom engine sets
none (`custom.ts:18-34`). At `eb9059671` it has 17 hooks
(`driver-hooks.ts:14-73`): `clientInfo` is removed, and `promptTokens`
(`:49`) and `signInLost` (`:59`) are new. Kimi sets both new hooks
(`kimi.ts:613`, `:634`) (changed in v0.1.193).

`acpCapabilities` (`capabilities.ts:4-23`) maps an adapter to the
capabilities that the rest of the app sees. For all ACP engines it says:
no model switch inside a session, all MCP kinds, the context as a "meter"
and a strict resume. It reads only `images`, `effortLevels`,
`modelVariants`, `askTool` and `steer` from the adapter.

### 3.2 Flow: the sign-in check of each engine

[`engines-and-accounts.md`](engines-and-accounts.md) sections 3.10 and
3.11 have the device sign-in flow. These are the checks that say "signed
in" or "signed out" in the status of each engine.

1. **OpenCode.** Signed in when one of these is true (`opencode-go.ts:736-741`):
   - `OPENCODE_API_KEY` is set.
   - `auth.json` has an entry with a `key`, an `access` or a `refresh`
     (`:440-463`). The app looks in the XDG data folder first, even on
     macOS, then in the folder of the OS (`:425-438`).
   - Any model can be listed, because the free Zen models need no login
     (`:292-310`). The answer is kept 30 s (`:59`).
   With no own key or login and only free models, the status gets
   `freeFallback: true` (`:470-479`, `:842-847`). A change of the size or
   the time of `auth.json` starts a new process, because a running
   `opencode acp` does not read the file again (`:647-657`).
2. **DeepSeek Harness.** Signed in when a key is in `DEEPSEEK_API_KEY`, in
   `$DSH_HOME/.credentials.yaml` (two layouts) or in `$DSH_HOME/.env`
   (`deepseek.ts:83-128`). A file that cannot be read means no key. There
   is no `authenticate` call (`:414-416`). A turn with no key still starts
   `dsh`, and `dsh` refuses it.
3. **Kimi.** Signed in when a token file in `<home>/credentials/` holds a
   token (`kimi.ts:25-50`). The file name has two forms: one for each region
   (`:25-27`). A file with both tokens empty is a revoked login. Any read
   error means signed out (`:47-49`). Sign-out deletes the files, because
   the CLI has no logout command (`:65-72`). At `eb9059671` the check is
   `kimi.ts:28-43` and `:66-74`. A turn that ends with nothing said reads
   the files again: when a token file holds the revoked mark and no file
   holds a token, the turn ends as `auth_required`, not as an empty turn
   (`kimi.ts:45-65`, `:613`) (changed in v0.1.193).
4. **The steering engine.** The turn gate checks only that `auth.json`
   exists (`grok.ts:37-39`). The status runs `<steering-cli> models`
   (`grok-sign-in.ts:13-62`):
   1. The app reads only the output words. It never reads the token.
   2. The first "not authenticated" does not count, because the CLI
      refreshes an old token in the same call. Only a second one counts
      (`:25-30`).
   3. The call has 8 s. A killed call is `unknown`. The answer is kept
      5 minutes, and an old answer comes back at once while a new call
      runs (`:36-62`).
   4. Only `signed-out` gives false (`:56-61`).
5. **Cline.** Signed in when `CLINE_API_KEY` is set, or the saved provider
   in `providers.json` is an OAuth provider with a token (`cline.ts:22-60`).
   A file over 256 KiB, a wrong version or a bad field means signed out
   (`:32-52`). Cline refuses the turn before it starts the process
   (`:142`).
6. **Copilot.** The app opens an empty session with no prompt
   (`copilot.ts:133-141`):
   1. Signed out only when the error is a login refusal: code `-32000` and
      a login phrase, not an MCP error (`:148-173`).
   2. Any other failure counts as signed in for 15 s (`:117-124`).
   3. Signed in is kept 5 minutes, signed out 60 s. A caller waits at most
      3 s, then gets the last answer or "signed in" (`:25-31`, `:142-145`).
   4. Open risk: Copilot CLI 1.0.105 lists models with an invalid token,
      so the probe cannot see a bad token (`docs/verification/copilot-engine.md:93-95`).
7. **Qwen and the custom engine.** No check: always signed in
   (`qwen.ts:231-233`, `custom.ts:31-33`).

Edge cases:

- The login commands get no API key: `XAI_API_KEY` and `MOONSHOT_API_KEY`
  are removed (`grok-device-auth.test.ts:71-72`, `kimi-device-auth.test.ts:109-110`).
- A stored `auth.json` of the steering engine reads as signed in, but a
  new sign-in still runs the login, because the stored login can be the
  one that a turn just refused (`grok-device-auth.test.ts:115-123`).
- The shared device controller now gives each failure a code (`timed_out`,
  `expired`, `exited`, `failed`, `cancelled`, `not_installed`). An adapter
  can map the CLI words to a code with `failureReason`. No ACP adapter does
  this, so each failed login of the steering engine and of Kimi is
  `exited` (`server/drivers/device-auth.ts:148`).
- The device prompt differs. Kimi prints a code that lives 600 s and can
  send a new code. The CLI gives up after 900 s (`kimi-device-auth.test.ts:35`,
  `kimi.ts:74-75`). The steering engine prints no lifetime. Both get the
  same 15-minute limit of the controller (`server/drivers/device-auth.ts:140-141`).
- The steering engine refuses a page link with an extra query. Kimi removes
  the extra query from the link that it shows (`grok-device-auth.test.ts:43`,
  `kimi-device-auth.test.ts:57-60`).

### 3.3 Flow: the model list

#### 3.3.1 The shared state of one instance

`acpModelCatalog` (`model-catalog.ts:5-83`) holds the live list of one
instance. The core makes it at `core.ts:348-353`.

1. **Start.** With `resolveModels` and `resolveModelsOnCreate: false`, the
   list starts from the saved startup cache. Else it starts from the fixed
   list (`model-catalog.ts:27-28`). The saved cache is
   `DATA_DIR/providers/engine-models/<instanceId>.json`
   (`server/startup-model-catalog.ts:18-21`). It is fresh for 6 hours and
   for the same build (`:14`, `:155`).
2. **Read.** A non-empty result replaces the list and clears the problem
   (`model-catalog.ts:39-47`).
3. **Read cut short.** A read that ran out of time keeps the variants of an
   earlier read for the models that it did not reach. The cache gets
   `checkedAt: 0`, so the next start reads again (`:40-44`, `:73-79`).
4. **Read failed or empty.** The list stays, and it is marked
   "unconfirmed" with a reason: `timedOut`, `signedOut` or `failed`
   (`:48-51`). `signedOut` comes only when the engine's own
   `classifyError` says `invalid_credentials`
   (`custom-model-catalog.ts:72-77`). Without the hook, it is `failed`.
5. **Write.** Each read writes the startup cache (`model-catalog.ts:53`).
6. **Two refreshes.** A read that runs is shared. A "fresh" request waits
   for a running read that was not fresh, then reads again (`:63-69`).
7. **After a sign-in.** A device or browser sign-in refreshes the list
   (`core.ts:367-368`).

An engine with a fixed list and no `resolveModels` is never
"unconfirmed" (`model-catalog.ts:61-62`).

#### 3.3.2 Shared discovery

`discoverAcpModels` (`custom-model-catalog.ts:128-310`) serves the custom
engine, Copilot, Cursor, Devin, Mistral Vibe, OMP, Kiro and Command Code.

1. Make a temporary folder as the working folder (`:134`).
2. Start the engine and send `initialize` with no file system and no
   terminal (`:221-229`).
3. If the adapter has `authMethod`, call `authenticate` (`:230-236`).
4. Send `session/new` with no MCP servers (`:237`).
5. Read the model option (`:241`). No option: "The ACP agent did not
   advertise any models. The previous catalog was kept." (`:242`).
   (changed after v0.1.199: with `lateCatalogMs`, a list of at most one
   model waits for a larger `config_option_update`. Only Kiro sets it, to
   5 s. The function is now `:131-338`. See the section "Changes up to `551b3a887f` (v0.1.199 and after)", items 4 and 6.)
6. For each model, switch to it and read its reasoning option. Use
   `session/set_config_option` when the option has a config id, else
   `session/set_model` (`:251-284`). The response or a later
   `config_option_update` confirms the switch (`:172-178`).
7. Delete the session if the engine says it can. Else call the adapter's
   `forgetSession`. Stop the process (grace, then a kill of the process
   tree). Remove the folder (`:296-306`).

Limits: 8 s for one request, 60 s in all, 8 MiB of output, 1 MiB for one
line, 128 models, 200 characters for an id or a label (`:12-16`, `:103`,
`:111`).

Security:

- Each request from the engine is refused during discovery
  (`:165-171`).
- An id must match a strict pattern with no `..` (`:99-105`). A label with
  a control character or a bidi control falls back to the id (`:107-117`).
- The error text of the engine is cut to 500 characters and never goes to
  the person (`:50-60`).

Per-engine options are mostly data (`:20-48`): the passthrough id,
`custom`, `variants`, `variantLimit`, `maxModels`, `default`,
`clientCapabilitiesMeta`, `exitGraceMs` and the time limits. Three are
hooks: `authMethod` with `authMeta`, `label`, and `forgetSession`.
(changed after v0.1.199: `lateCatalogMs` is a new data option, and the
options are `:20-51` at `551b3a887f`.)

A second survey loop, `surveyModelVariants` (`config-options.ts:98-121`),
serves OpenCode and Antigravity. DeepSeek and OpenCode each have their own
small JSON-RPC client for discovery (`deepseek.ts:202-313`,
`opencode-probe.ts:164-286`). So the reference has three discovery clients
and two survey loops.

#### 3.3.3 The list of each engine

1. **OpenCode** (`opencode-go.ts:242-285`):
   1. Run, at the same time, a discovery session and
      `opencode models --verbose`. Only OpenCode 1 has the second one. It
      adds names, the context window, prices and variants (`:106-176`,
      `:240-241`).
   2. The session list wins. The verbose data joins it by id (`:266-272`).
   3. With neither, use the last good list for that CLI path, else an
      empty list (`:276-279`). At `fa1a92378`, a list with no Go model
      also gets the Go models of the last good list while a Go login is on
      file, and is marked unconfirmed (`opencode-go.ts:318-319`,
      `:259-276`) (changed after v0.1.187).
   4. Each half gets one retry, because two processes in a new home can
      race to make the database (`:256-261`).
   5. The probe runs in a git folder that the app owns, because OpenCode
      files each session under the project of its folder
      (`opencode-probe.ts:84-103`). OpenCode 2.2 keeps every session in the
      person's history, so the probe deletes the sessions that it opened. A
      ledger file lists them (`:121-158`).
   6. Refresh: `opencode models --refresh` (75 s) on OpenCode 1. OpenCode 2
      does not have it, so the app waits 10 s for the engine's own refresh
      (`opencode-go.ts:213-223`, `:248-252`). A changed set of ids starts a
      new process (`:280-290`).
   7. A timer refreshes every 3 hours, and checks every 10 minutes
      (`opencode-model-refresh.ts:35-36`, `:162-181`).
   8. For Venice, the app reads the provider's own list and gives it to
      OpenCode through `OPENCODE_CONFIG_CONTENT`. It drops models that need
      an encrypted prompt (`opencode-model-refresh.ts:23-33`).
   9. A model that the person types (`typed::provider/model`) is declared
      the same way, only under a provider that the list already has
      (`opencode-typed-model.ts:31-45`).
   10. Default: a free model first, because "OpenCode 2 with a key picks a
       paid model on its own" (`opencode-go.ts:84-98`).
2. **DeepSeek Harness.** Three fixed models. The live list comes only on
   Refresh, because a cold start took about 120 s (`deepseek.ts:18-21`,
   `:410`). Its own client switches to each model to read its levels
   (`:202-313`). Above 128 models it reads only the current one (`:196`).
   The time limit is 60 s, and an env var can change it (`:184-194`). The
   picker id is `provider/model`. The engine takes a JSON pair, so the
   adapter splits on the first slash (`:55-75`).
3. **Kimi and the steering engine.** The fixed list is in the model
   manifest (`model-manifest.json:96-140`). Each adapter adds the models of
   the engine's own `config.toml` (`kimi.ts:494-537`, `grok.ts:94-154`).
   Only the steering engine reads a default from that file.
4. **Cline.** One fixed entry, "Cline default (configured)", plus a public
   list of free and ClinePass models (`cline-models.ts:6`). The fetch has
   3 s. On a failure it keeps the last list, which starts as a bundled list
   (`:56`, `:63-79`). An empty tier replaces the old one, because "Cline can
   end one" (`:76-77`). The list is read only when signed in
   (`cline.ts:143-145`).
5. **Copilot.** Shared discovery, with a label that adds the price
   multiplier: "Claude Haiku 4.5 · 0.33x" (`copilot.ts:38-47`). Copilot
   keeps each ACP session in a folder of its own, so the adapter deletes
   the folder of the discovery session (`:73-88`). It is not read at
   create, because any `copilot` on the PATH would start
   (`:208-210`).
6. **Qwen.** The routes of the person's `~/.qwen/settings.json`
   (`qwen.ts:22-90`). Rows for images, voice or fast use only are skipped
   (`:50`). Two routes with one id get an opaque id from a hash, with no
   host or key in it (`:58-73`). A bad address or two routes that cannot
   be told apart fail the read (`:45`, `:74-76`).
7. **Custom.** Shared discovery with the passthrough `agent-default`, all
   models marked `custom` (`custom-model-catalog.ts:124`).

### 3.4 Flow: the model at turn time

1. The adapter's `resolveTurnModel` maps the saved id to the engine id, for
   example the DeepSeek JSON pair (`deepseek.ts:418`).
2. With `selectModel`, `pickSessionModel` runs
   (`session-model-controls.ts:137-187`):
   1. A pooled process that lacks a model of the list is stale: the turn
      fails and a new process starts. It never runs another model
      (`:164-166`).
   2. A model that the session does not offer runs the adapter's
      `fallbackModel`, if it has one. The person sees one notice for each
      session: "<name> no longer offers <wanted>, so this conversation uses
      <fallback>." (`:170-185`).
   3. Without `fallbackModel`, the saved model stays, with no notice
      (`session-model-controls.test.ts:143-149`).
3. `select` sends the switch (`:93-120`):
   - No switch for no model, the passthrough id, or the current model.
   - The legacy `session/set_model` only when `allowLegacy` is set (only the
     custom engine).
   - Else `session/set_config_option {configId, value}`.
   - If the engine does not confirm, the turn fails: "<name> did not switch
     to <m> (still <x>)" (`:115-118`).
4. With a variant: `session/set_config_option` with the variant, and
   "did not apply variant" if it is not confirmed (`core.ts:1244-1250`).
5. Before the prompt, the turn fails if the model, the variant or the mode
   changed (`core.ts:1273-1281`).

Engine detail:

- **The steering engine** puts `-m` between `agent` and `stdio`, because
  CLI 1.0.6 takes `-m` first as a TUI option (`grok.ts:541-555`). It still
  sends `session/set_model`, because the session starts on the default of
  `config.toml` (`:573`, `:607-624`). A model that the account does not
  offer gives a plain sentence with the offered models. It is final for
  routines, and the process stops (`:156-169`, `:615-618`). The model and
  the effort are not in the process contract, so a change does not start a
  new process (`:453-458`).
- **Kimi** CLI 2.5.3 ignores `-m` for ACP, so the config option does the
  work, and the app checks the result (`kimi.ts:1-2`,
  `docs/verification/kimi-models.md:3-7`).
- **Cline** sets the `provider` option first, then the `model` option. The
  ACP agent lists only the models of its provider, but runs a model that it
  did not list (`cline.ts:168-174`). Cline 3.0.74 refuses the `provider`
  option while `CLINE_PROVIDER` is set, so the adapter renames that
  variable (`:17-18`, `:124-126`).
- **Copilot** CLI 1.0.105 leaves the current value unset on Auto. So an
  unset value confirms only `auto` (`copilot.ts:2-6`, `:211`).
- **OpenCode** with a key and no saved model: the adapter sends a free
  model, because OpenCode would pick a paid one (`opencode-go.test.ts:1616-1640`).

### 3.5 Flow: reasoning levels

1. **Two shapes.** A saved choice has `effort` (a fixed level) or
   `variant` (an opaque id), never both (`server/config.ts:252-258`). The
   save route refuses both: "choose either a model variant or an effort
   level" (`server/index.ts:2562-2576`).
2. **Effort levels.** The model's own list first, then the instance's, then
   the adapter's (`packages/phone-protocol/src/effort-levels.ts:10-16`).
   "Default" sends nothing. "None" sends a level (`src/components/ModelPicker.tsx:50-53`).
3. **Variants.** With `modelVariants`, the app finds the reasoning option by
   the ids `effort`, `reasoning_effort`, `thought_level` or `thinking`, or
   the categories `thought_level` or `thinking` (`config-options.ts:41-44`).
   The values stay as the engine gives them. A test fixture uses the
   unusual id `thinking` on purpose, "so a driver hardcoded to the ID
   `effort` cannot pass" (`docs/verification/custom-acp-models.md:15-20`).
4. **The live list.** Each turn reports the engine's current choices in the
   event `session.model-variants` (`core.ts:996-1001`). The window uses that
   list first, then the list of the catalog
   (`src/components/model-picker-reasoning.ts:20-28`).
5. **Save.** `PATCH /api/bots/{bot}/tasks/{thread}` saves the choice of one
   conversation (`server/routes/tasks.ts:375-380`). The route checks only
   the flag, not the value (`server/index.ts:2601-2607`).
6. **Turn.** A saved variant on an engine with no `modelVariants` gives
   409 `unsupported_model_variant` (`server/member-turn.ts:4-14`). A
   variant that the model does not offer fails before the prompt
   (`opencode-go.test.ts:1463-1468`).
7. **While the bot works,** the reasoning row is the only change that the
   picker allows. It applies from the next turn
   (`model-picker-reasoning.ts:37-45`).

Engine detail:

- **The steering engine:** a fixed list, because its levels differ by
  model and its CLI checks a level only when it uses it. One of its models
  refuses `xhigh` (`grok.ts:513-514`). It changes the level live and checks the reply. If
  the engine refuses, it starts again with `--reasoning-effort` on the
  command line (`:464-484`). A cleared level needs a new process
  (`grok-session.test.ts:209-220`).
- **Cline:** a fixed list sent as `--thinking`, because Cline 3.0.74 has no
  ACP effort option (`cline.ts:117-119`). So each change needs a new
  process.
- **OpenCode** names a model's levels only after that model is selected. So
  the probe selects each model in turn, with a budget of 8 s
  (`opencode-probe.ts:14`, `:111-119`).
- **Kimi and Qwen:** no reasoning choice (`kimi.ts:539-585`,
  `qwen.ts:208-240`).
- **Mistral Vibe** (at `54a74441f`, changed in v0.1.190): vibe-acp 3.1.2
  gives its reasoning as the session option `thinking`, with the values
  `off`, `low`, `high`, `xhigh` and `max`. A session starts on the level of
  the chosen model (`mistral-vibe.ts:14-17`). The adapter sets
  `modelVariants: true` (`:188`). Discovery reads no variants, because a
  switch to each model "is slow and can time out" (commit `872c5e3ab`). So
  the list comes only from the event `session.model-variants` of a turn.
  The choice goes out as `session/set_config_option` with
  `configId: "thinking"` (`mistral-vibe.test.ts:141-181`).
- **Pi** (not ACP) maps `none` to `off` and `ultra` to `max`
  (`server/drivers/pi.ts:77-79`).

### 3.6 Flow: keys and the environment of the engine process

1. The core starts from the environment of the server, then adds the
   instance's own environment (`core.ts:333-337`).
2. It deletes each key of `PROVIDER_CREDENTIAL_ENV` and
   `WORKSPACE_CREDENTIAL_ENV` that is not in the adapter's `credentialEnv`,
   from any source (`core.ts:338-343`). The reason in the code: "Foreign
   provider keys would flip billing off the CLI's login". At `54a74441f`
   the workspace list also has `OMB_BOAT_SIGN_IN` and
   `OMB_CARTESIA_API_KEY`, so the core deletes these two keys too
   (`server/credential-env.ts:22`, `:27`) (changed in v0.1.190).
3. The adapter's `transformEnv` runs last (`core.ts:344`).
4. The server puts saved keys into the environment of an instance by the
   driver name (`server/config.ts:1106-1131`): `DEEPSEEK_API_KEY` only for
   `deepseekAgent`, and `OPENCODE_API_KEY` with the provider keys only for
   `opencodeGo`.

Edge cases:

- **The custom engine** has no `credentialEnv`. So a provider key that the
  person puts in the custom instance's own environment is deleted too
  (`core.ts:333-343`, `custom.ts:18-34`). No test covers this case
  (`custom.test.ts:111-122` tests only a key of the server).
- **OpenCode provider keys.** The person can save up to 20 keys by their
  env name (`server/config.ts:820-864`). The name must end in `_API_KEY`,
  `_KEY` or `_TOKEN`. Names of the app and of other engines are refused.
  OpenCode reads ten provider keys from the server environment
  (`server/credential-env.ts:100-112`). On a Cloud home, a hosted team, a
  managed desktop or an open sign-in list, the adapter removes those keys
  unless the instance set them itself, "where every bot would bill the
  operator's key" (`opencode-go.ts:322-355`).
- **Where the keys are stored.** On the desktop, the main OpenCode key and
  the DeepSeek key go to the OS store, and `config.json` gets an empty value
  (`server/routes/config.ts:596`, `:601`). The OpenCode provider keys stay
  as plain text in `config.json`. The UI saves them with a plain
  `PUT /api/config` (`src/components/keys/KeyPanels.tsx:23`), and
  `electron/` has no `providerKeys`.
- **The status shows** `{configured, last4}` and the names of the provider
  keys, to admins only (`server/index.ts:11585`, `server/key-hint.ts:4-15`).
  The old plan said only `configured`
  (`docs/plans/opencode-go-integration.md:114-115`).

### 3.7 Flow: usage limits

#### 3.7.1 The scope of a limit

1. The core sees a usage limit through `acpUsageLimit` or a quota code with
   limit words. It calls the adapter's `limitFacts`, or uses
   `{limit: "engine"}` (`core.ts:1384`).
2. `modelControls.usageLimit` maps the engine's model ids back to the
   picker's ids (`session-model-controls.ts:71-82`).
3. **OpenCode** (`opencode-go.ts:776-795`):
   - A free-model limit holds that model and the free models of the same
     provider that the list offers. The paid models stay.
   - Another limit on an `opencode-go/` model holds all Go models.
   - Any other limit holds the engine.
   - At `238f2c67e`: a limit that names Go, or comes from a Go model, holds
     the Go models. A limit from another provider holds the known models
     of that provider. Only a limit with no known provider holds the
     engine (`opencode-go.ts:788-807`, commits `645566fe8`, `2624b5105`)
     (changed in v0.1.187).
   The hold uses the model that the engine reported at the start of the
   turn, not the saved id (`opencode-acknowledged-holds.test.ts:43-53`).
   A sibling model is held only when its current price is confirmed free
   (`opencode-price-holds.test.ts:218-271`).
4. **Cline** reads "reached your ... limit" and the time to the reset, and
   adds one minute because "Cline rounds the wait down"
   (`cline.ts:64-87`). A ClinePass limit holds only the ClinePass models
   and the default, so the free models keep running (`:183-187`).
5. **Copilot** gives "Check its Copilot plan and premium request
   allowance", with no reset time (`copilot.ts:175-178`).
6. **The others** hold the whole engine.

Doc drift: `docs/opencode-go.md:72-74` says that a Go limit holds the whole
account. The code holds only the Go models (`opencode-go.ts:782-787`). At
`238f2c67e` the doc and the code agree: "A limit holds the provider it
comes from" (`docs/opencode-go.md:72-76`) (changed in v0.1.187).

#### 3.7.2 Signed out or out of credit

ACP engines stop a turn as `auth_required` for an account with no credit or
no plan too. The host counts such a stop as a sign-out only when the error
words are not about credits or quota (`server/host/limit-takeover.ts:89-93`).
The tests use the words of the steering engine
(`limit-takeover.test.ts:572-579`). So a change of words in a CLI changes
the result.

The backup engine (v0.1.166, v0.1.175) is in
[`recovery-and-pausing.md`](recovery-and-pausing.md). For ACP engines, two
facts:

- The backup's model must be in its list (`limit-takeover.ts:190`). Pi
  returns an empty list after 15 s (`server/drivers/pi.ts:212`). Whether
  that empty list replaces the stored list of Pi is not traced (section
  9.1).
- The backup gets the chosen effort or variant only if it offers it
  (`limit-takeover.ts:205`; `limit-takeover.test.ts:73-100`).

#### 3.7.3 The retry at 128 tools

[`turn-limits.md`](turn-limits.md) (P130) has the retry. The data of each
engine:

- `engineTools` is the number of the engine's own tools. OpenCode says 24,
  because "OpenCode 1.18.27's build agent lists 13 tools of its own". All
  others use the core default 32 (`opencode-go.ts:708-709`, `core.ts:893`).
- The MCP budget is `max(0, limit - engineTools)`
  (`server/tool-count-limit.ts:117-120`).
- The app learns the limit from the English words of the refusal
  (`server/tool-count-limit.ts:55-80`). It keeps it for each instance and
  model, in memory, 500 at most, until the server stops (`:82-98`).
- `server/drivers/agents-tool-limit.ts` is not the tool count. It is a
  time limit of 960 s for one tool call. Only Codex and Pi use it
  (`agents-tool-limit.ts:4`; P134).

#### 3.7.4 The usage meter of OpenCode Go

1. The app reads `https://opencode.ai/zen/go/v1/usage` with an 8 s limit
   (`server/plan-usage.ts:114`, `:129-130`).
2. The credential order is the saved key, `OPENCODE_AUTH_CONTENT`, then
   `auth.json`. OpenCode 2 keeps its logins in its own database, so only
   the saved key works there (`:857-883`).
3. 403 means a key without Go. The app shows an OK row with no plan
   (`:1032-1033`).
4. With no key and no login there is no row (`:914-922`).
5. The rolling window goes into the slot of a 5-hour window, the weekly one
   into `weekly`, and the monthly one into an extra line (`:239-258`).

### 3.8 Flow: a quiet engine

The timers of all ACP engines are in [`turn-limits.md`](turn-limits.md) and
[`engine-process-lifecycle.md`](engine-process-lifecycle.md). The parts
that differ by engine:

1. A driver with `statusLog {path, parse, shared?}` lets the app read the
   engine's log while ACP is quiet (`core.ts:215`). Only OpenCode (one log
   for all processes) and Qwen (one debug log for each session) have one
   (`opencode-go.ts:692`, `qwen.ts:239`).
2. Qwen needs `QWEN_DEBUG_LOG_FILE=1`, because "Qwen says nothing over ACP
   while it retries or compresses" (`qwen.ts:235-238`).
3. The stop of a turn that waits out a usage limit, after 2 minutes, needs
   a signal from that log (`quiet-status.ts:348`). The watch sets that
   signal only from lines of the log (`quiet-watch.ts:23-49`). So an engine
   with no log that waits in silence gets the 5-minute stop of an engine
   with no open request and no CPU use (`quiet-status.ts:323-326`), or the
   15-minute guard (`:14-23`). It waits 5 minutes, not 2.
4. OpenCode 1.18.27 sleeps the whole retry-after of a provider (5 hours,
   five times) and sends nothing (`opencode-go.test.ts:1017-1037`). This was
   the case that led to v0.1.132 (commit `b3eefc4f2`).
5. Discovery and probes have their own limits: OpenCode probe 20 s,
   reasoning survey 8 s, `models --verbose` 20 s, refresh 75 s, Venice list
   10 s, DeepSeek discovery 60 s, Cline list 3 s, Copilot sign-in wait 3 s,
   steering engine sign-in 8 s, Pi list 15 s.

### 3.9 Each engine: what the matrix does not say

#### 3.9.1 OpenCode

- **Error classes** come from codes first, then from English words in a
  `-32603 APIError` (`opencode-go.ts:765-814`). "Rate limit exceeded" is not
  a quota, because OpenCode retries a 429 itself (`:769`). "User not found."
  is how OpenRouter refuses an unknown key (`:772-773`).
- **A prompt that never reached a model** (`ECONNREFUSED`,
  `provider.no-route`) can run again on another engine with no risk of a
  double action (`opencode-unreached.ts:10-19`).
- **Account texts** name the provider (Zen, Go, other) and the place
  (Cloud or local). They have at most 160 characters, because
  `server/index.ts` keeps only the first 160 characters of a chat error
  (`opencode-go.ts:617-645`; `opencode-go.test.ts:538-553`).
- **Permissions.** With Full access, `OPENCODE_PERMISSION` allows 17 names
  one by one, because "a wildcard alone leaves OpenCode's more-specific
  external-directory and read rules in place" (`opencode-go.ts:727-732`).
  Otherwise only the attachments folder and the bot's own folder are open
  outside the working folder (`:492-501`, `:586-615`).
- **The pinned build** is version 2.3.2, with a SHA-256 for each of eight
  platforms, and `OPENCODE_DISABLE_AUTOUPDATE=1` for the app's own copy
  (`opencode-release.ts:14-47`). Old programs of 1.x and 2.2.5 stay usable
  (`:26-37`).
- **The person's config (v0.1.170).** The adapter sets
  `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1` (`opencode-go.ts:715-718`, commit
  `c29e9bf51`). It does not set `OPENCODE_DISABLE_CLAUDE_CODE`, because that
  also drops the `.claude/skills` folders where the app puts bot skills.
  The person's global OpenCode config, plugins and MCP servers still load
  (`opencode-go.ts:560-581`; `opencode-probe.ts:162-163`).
- **The test of v0.1.170** checks only the env var, not that the person's
  `CLAUDE.md` stays unread (`opencode-go.test.ts:412-422`).

#### 3.9.2 DeepSeek Harness

- **The approval plugin** is code that runs inside `dsh`
  (`dsh-approval-plugin.ts:26-140`). The adapter writes it to
  `<DATA_DIR>/engines/dsh/` and loads it with `--patch` only for
  `dsh >= 0.2.2-rc.2` (`deepseek.ts:315-379`):
  1. It sets the `workspace-write` sandbox in every mode, Full access too
     (`dsh-approval-plugin.ts:32-34`).
  2. In "Approve for me", it adds the bot's memory folder as writable
     (`:35-39`, `:56-61`). It asks the session's own model to review each
     request to leave the sandbox (`:63-80`).
  3. Its parse of the answer is strict (`:82-136`). A deny, a parse
     failure or an error goes to the person's card (`:44-49`).
  4. The policy text is adapted from DeepSeek Harness (MIT)
     (`dsh-approval-plugin.ts:138`). A port needs a `NOTICE` credit. The
     policy text names the data folder of the reference product (`:15`),
     so a port must not copy that name.
- **The pin is below the plugin.** The app installs `0.2.2-rc.1`
  (`server/engine-versions.ts:37`). So the copy that the app installs never
  loads the plugin (`deepseek.test.ts:251-258`). The UI still offers
  "Approve for me" by the driver name
  (`packages/phone-protocol/src/approval-mode.ts:41-46`;
  `server/runtime/level.ts:16-18`). Without the plugin, `dsh` asks the
  person for each escalation (`docs/approval-levels.md:400`), so the
  result is not unsafe.
- **The version check** runs `dsh --version` before each start
  (`deepseek.ts:362-373`; `server/cli-version-probe.ts:15-30`).
- **Permission cards.** `dsh` sends only the call id in the request. The
  adapter builds the card from the tool-call updates that it recorded
  (`deepseek.ts:380-399`). At `54a74441f` the core does a similar merge for
  every ACP engine, but only for the text of the card. The DeepSeek merge
  runs first, so its `kind: "execute"` and `rawInput` still feed the tool,
  the shell grant and the safety floor (`core.ts:569`, `:585-602`) (changed
  in v0.1.190). Item 3 of the section "Changes up to `54a74441f`" has the
  detail.
- **Minimum Node** is 24.9.0 (`deepseek.ts:342-343`).
- **The keyless text** says "Settings → AI → Providers" (`deepseek.ts:347`).
  The key rows are under "Other services" (`shared/settings-places.ts:54`).
  The engine card can show a key row too, so the text may be right.
- **One DeepSeek key** serves the engine and the voice feature
  (`src/components/keys/key-catalog.ts:120-122`). The key has no test.
- **Plan against code.** The plan of 2026-10-22 shipped in its core. The
  key check, the keyless text and the key row changed shape. The approval
  plugin, the restart when tools change, the Node minimum and the Windows
  `dsh.cmd` parse came later. The fake `fake-dsh-cli.ts` and the real-CLI
  check of task 5 are not in the repository.

#### 3.9.3 Kimi

- The home is `$KIMI_CODE_HOME`, else `~/.kimi-code` (`kimi.ts:21-23`).
- To use a local model, the adapter writes a provider block and a model
  block into the person's `config.toml` (`kimi.ts:402-460`). It sets
  `KIMI_MODEL_*` env vars too, because "ACP `session/new` checks auth
  against `default_model`, not `-m`" (`:462-487`).
- Kimi 0.36+ refuses `openai_legacy` as a wire protocol (`kimi.ts:438`).
- Images are off (no `images` flag).
- At `fa1a92378` the adapter sends `session/set_mode` before each prompt,
  with `default` for each level, because kimi-code 2.4.1 runs the mode of
  its `config.toml` but reports `default`. A refusal other than -32601
  fails the turn (`kimi.ts:585-600`) (changed after v0.1.187).
- At `eb9059671` the adapter maps the error `-32000` "Authentication
  required" to `invalid_credentials` and names an expired sign-in
  (`kimi-expired.ts:8-21`, `kimi.ts:609-613`). It reads the tokens of each
  turn from the session log of the CLI, `wire.jsonl`
  (`kimi-usage.ts:1-6`, `kimi.ts:634`). Before, each Kimi turn was booked
  with 0 tokens (changed in v0.1.193).

#### 3.9.4 The steering engine

(changed in v0.1.194: this engine is removed, commit `08555d2757`. This
subsection is a record at `eb9059671`. See "Changes up to `26a102f16`", item 1.
Changed in v0.1.196: the engine is back, commit `9364a21d41`. See "Changes up to `2bd09a761d`", item 1.)

- It runs the vendor CLI on a subscription login, not on an API key
  (`grok.ts:1-2`). It deletes `XAI_API_KEY`, because "A leaked API key
  silently flips the ... subscription to pay-as-you-go" (`:631-634`).
- The failure words of the login map to five sentences, one of them for a
  CLI that is too old for `--device-auth` (`grok.ts:58-68`).
- Images need `agentVersion` 1.0.25 or later (`grok.ts:255-261`).
- The system text goes in front of the prompt, because
  `--append-system-prompt` does not reach the stdio agent (`grok.ts:655-656`).

#### 3.9.5 Cline

- The adapter reads `providers.json` and never writes it
  (`cline.ts:22-52`; `cline.test.ts:96`).
- A saved key of a non-OAuth provider goes to `CLINE_API_KEY`, "never
  another account's key" (`cline.ts:128-129`).
- A hash of `providers.json` is part of the process contract, so a change
  starts a new process (`cline.ts:131`).
- "No access to ClinePass subscription models" gives a fixed text with a
  link (`cline.ts:89-98`).

#### 3.9.6 Copilot

- The token order is `COPILOT_GITHUB_TOKEN`, `GH_TOKEN`, `GITHUB_TOKEN`,
  then the stored login (`copilot.ts:23-24`).
- The adapter renames the MCP servers `browser` and `computer`, because
  Copilot refuses those names with HTTP 400 on each turn
  (`copilot.ts:229-243`).
- The login phrases were not taken from the real CLI
  (`docs/verification/copilot-engine.md:93-95`).
- Open risk at `54a74441f`, from the code, not run: the core keeps the
  screenshots of the app's own `computer` and `browser` servers out of the
  chat. It finds such a call by the original server name in an
  `mcp__<server>__<tool>` title (`core.ts:1023`;
  `server/mcp-tool-images.ts:41-61`). Copilot gets these two servers under
  other names (`copilot.ts:229-243`). So for Copilot the check probably does
  not match, and the screenshots still reach the chat. Item 5 of the
  section "Changes up to `54a74441f`" has the detail (changed in v0.1.190).

#### 3.9.7 Qwen

- Approval levels map to flags of the CLI: Edits to
  `--approval-mode auto-edit`, Auto to `--approval-mode auto` (an LLM
  reviewer), and `fullAuto` to `--yolo`, even at Ask (`qwen.ts:199-206`;
  `qwen-approvals.test.ts:13`). At `fa1a92378` Ask, and no level, pass
  `--approval-mode default`, because Qwen Code 0.24+ with no flag starts in
  `auto` (`qwen.ts:199-208`) (changed after v0.1.187).
- To use a local model, the adapter writes a row and the host key into the
  person's `~/.qwen/settings.json` (`qwen.ts:92-150`).
- The settings path ignores `QWEN_HOME`, but the log path uses it
  (`server/env-path.ts:211-219`; `qwen.ts:195`).
- The route id code is adapted from QwenLM/qwen-code `acpModelUtils.ts`
  (Apache-2.0) (`qwen.ts:56-57`). A port needs a `NOTICE` line.
- The free Qwen OAuth route cannot be chosen (`qwen-catalog.test.ts:166-174`).

#### 3.9.8 Custom

- The config is `{"driver": "customAcp", "config": {"cli": "my-agent acp",
  "steer": true}}`. `cli` is a whole command line (`custom.ts:1-7`).
- A blank `cli` gives a hint, not an ENOENT (`custom.ts:15-16`, `:43`,
  `:47`).
- The person's display name replaces "Custom (ACP)" in the texts
  (`custom.ts:48-53`; `custom.test.ts:103-109`).
- Only this engine accepts the legacy ACP model state and
  `session/set_model` (`session-model-controls.ts:12-13`, `:99-110`).

#### 3.9.9 Pi: the shell timeout (not ACP)

1. Pi 1.5 takes the shell `timeout` in seconds, with no default
   (`docs/verification/pi-shell-timeouts.md:3-6`).
2. The app's Pi extension sets 120 s when the call has no timeout. It
   blocks a value outside (0, 900] before the command runs, with the text
   "Shell timeout must be in seconds, greater than 0 and at most 900. Use
   90 for 90 seconds, not 90000." (`server/drivers/pi-mcp-extension.ts:90-91`,
   `:607-615`).
3. Claude Code is different: milliseconds, a 2-minute default and a 24-hour
   cap. There the app adds a hint after a timeout, through a
   `PostToolUseFailure` hook (`server/shell-timeout-hint.ts:3-22`;
   `server/system-prompt.ts:296-300`). At `238f2c67e` the hint says first
   that the outcome of a command that changes something outside the shell
   is unknown, and that the bot must check the real state before it runs
   the command again. A whole-disk `find /` does not get this sentence
   (`server/shell-timeout-hint.ts:9-11`, `:17-23`; `server/system-prompt.ts:299-303`;
   commit `e9b81c01e`) (changed in v0.1.187).
   (At `3597bf62b6`: `server/system-prompt.ts` holds only the text, with
   the 2-minute default and the cap: `BASH_MAX_TIMEOUT_MS` is `:322`, and
   the text for long commands is `:325-326`. The hook is wired in
   `server/index.ts:5402`. See the section "Changes up to `3597bf62b6`
   (v0.1.200 and v0.1.201)", item 6.)
4. At `238f2c67e` the Pi extension gives the agents server
   `agentsStartupMs()` to start (at least 20 s). Each other local command
   server keeps 8 s (`server/drivers/pi-mcp-servers.ts:49`;
   `server/drivers/pi-mcp-extension.ts:85`, `:107`; commits `696a3bfb6`,
   `87fdf2c5d`) (changed in v0.1.187).
5. A running Pi keeps the extension that it loaded at start
   (`pi-shell-timeouts.md:40-42`).
6. Pi turns run with their own `PI_CODING_AGENT_DIR`. Only `auth.json` (a
   link), `models.json` (a copy) and nine settings keys come from the
   person's folder (`server/drivers/pi-agent-dir.ts:1-19`, `:115-144`,
   commit `4aba61196`, v0.1.175). This is the only allow list of the
   person's files among these engines.

### 3.10 Model lists in data: issue 1688 and the manifest

1. **Issue 1688** asked for Claude Opus 5.5 in the Claude list, with a 1M
   context window, before `claude-opus-5`, with no change of the default
   (`docs/requirements/issue-1688-requirements.md:1-13`). Claude is not an
   ACP engine. The issue matters here for the shape of a model entry.
2. **The first change** (commit `ad3ed7608`, 2026-09-23) added one line to
   `STATIC_CLAUDE_MODELS` in `server/drivers/claude.ts` and a pattern in
   `server/model-context-window.ts`. The design asked for `contextWindow`
   on the row too (`docs/design/issue-1688-design.md:9`). The commit did not
   add it.
3. **Now** the lists of Claude, Cursor, the steering engine, Kimi and
   Antigravity are in `server/model-manifest/model-manifest.json` (commit
   `5f245f96d`, "a new model lands by editing one JSON file"). The rows of
   Opus 5.5 have `contextWindow: 1000000` (`model-manifest.json:25-36`).
4. **A manifest entry** (`server/model-manifest/schema.ts:49-57`): `id` (a
   pattern for each engine, at most 160 characters, not `default`), `name`,
   `aliases?`, `status` (`current` or `legacy`), `contextWindow?`,
   `minCliVersion?`, `variants?`. An engine has `{default, models}`, 1 to
   200 models, no duplicate ids, and a `current` default (`:58-71`). Prices
   are a separate record with a source and dates (`:74-80`, `:95`).
5. **The load** is strict: a bad manifest fails at start
   (`server/model-manifest/bundled.ts:6-7`). Only `current` models are
   offered. A `legacy` model stays valid in a saved bot (`:10-23`).
6. **The context window** is the engine report, then the list's
   `contextWindow`, then the pattern table, then 128,000
   (`server/context-budget.ts:7-13`). ACP discovery never sets
   `contextWindow` (`custom-model-catalog.ts:279-283`). OpenCode 1 gives it
   through `models --verbose` (`opencode-go.ts:142-147`), and Pi through its
   RPC (`server/drivers/pi-catalog.ts:21-29`).
7. **The manifest schema file** credits T3 Code (MIT)
   (`server/model-manifest/schema.ts:1-3`). A port of it needs that credit.

### 3.11 Pointers to other features

- Steering into a running turn, background work after a turn (the OpenCode
  fork and delete, `opencode-background.ts`), warm engines and MCP loading
  (the Cline native MCP file, the Copilot `--additional-mcp-config`, the Pi
  extension): [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md).
- The steering engine's files for steering and signals: `grok.ts:369-414`,
  `:575-606`, `grok-follow-up.ts`, `grok-signals.ts`.
- The backup engine: [`recovery-and-pausing.md`](recovery-and-pausing.md).
- The tool scope of each engine (`shared/tool-scope-support.ts:8`):
  [`tool-selection.md`](tool-selection.md).
- The approval levels of each engine: [`approval-levels.md`](approval-levels.md).

### 3.12 Rules that choose by a driver name

`AGENTS.md` says: "Engine behaviour is gated by capability flags on the
driver, never by a driver's name." The reference has these name checks in
the parts of this feature. P507 and P113 already ask for flags. This list
adds the ones that they do not name.

| Rule | Lines |
|---|---|
| The levels Edits and Custom, and native review | `packages/phone-protocol/src/approval-mode.ts:22-26`, `:41-46` |
| "Shares our workspace" for a backup | `server/workspace.ts:16-18` |
| Keys put into the environment of an instance | `server/config.ts:1106-1131` |
| Model refresh when the provider-key policy changes | `server/index.ts:1386-1392` |
| The list of drivers that take a command allow list | `server/index.ts:1069-1072` |
| The usage meter of a plan | `server/plan-usage.ts:139` |
| The texts of a device sign-in, with Codex as the default | `src/components/DeviceSignIn.tsx:37-44` |
| The xAI key in place of the steering engine's CLI | `src/components/EngineSetup.tsx:40-42` |
| Cline is ready only with an explicit sign-in | `src/components/EngineLibrary.tsx:15-17` |
| Typed model ids | `src/lib/model-choices.ts:37-39` |
| A tool selection refused at the turn when the support table gives `"none"` (at `741b0e8684`, commit `38138f8d0e`) (changed after v0.1.198) | `server/drivers/acp/core.ts:852`; `shared/tool-scope-support.ts:8-9` |
| Engines that run the turns of each thread in their own processes (at `741b0e8684`, now with `minimaxCodeAgent`) | `server/engine-memory.ts:58` |
| Variants shown as models | `src/lib/model-choices.ts:10-22` |
| Variant labels | `src/components/model-picker-reasoning.ts:9-17` |
| Local models offered | `src/components/local-model-probe.ts:23-26` |
| The tiles of the Cloud page | `src/components/CloudEngineSignIn.tsx:19-48` |
| The key row of an instance (by instance id) | `src/components/keys/key-catalog.ts:289-296` |
| A full usage meter holds only some models when the meter's driver is `opencode` (at `238f2c67e`, commit `645566fe8`) (changed in v0.1.187) | `server/limit-resets.ts:166-173` |

## 4. The data

### 4.1 Types

**The adapter, `AcpSupport`** (`server/drivers/acp/core.ts:96-277`). The
fields that this feature uses, by kind:

- Identity and install, data: `driverKind`, `displayName`, `access`,
  `defaultCli`, `nativeSource`, `loginNote`, `install` (command for each OS,
  npm package, docs link, sign-in command, `needsNode`, `settings`,
  `standalone`), `minNodeVersion`, `spawnArgs`.
- Sign-in: `pickAuthMethod` (hook), `authFailure` (enum),
  `isAuthenticated` (hook), `requireAuthenticationBeforeSpawn`,
  `skipAuthenticateWhenAuthenticated` (flags), `deviceSignIn` or
  `browserSignIn` (data records).
- Models: `models` (the fixed list), `resolveModels` (hook),
  `resolveModelsOnCreate` (flag), `selectModel` (data), `fallbackModel`
  (hook), `resolveTurnModel` (hook), `effortLevels` (data),
  `modelVariants` (flag).
- Keys: `credentialEnv` (data), `transformEnv`, `applyTurnEnv` (hooks).
- Limits and errors: `engineTools` (number), `classifyError`, `limitFacts`,
  `describeAccountError`, `promptUnreachedModel` (hooks), `statusLog`
  (path, parser, `shared`). At `eb9059671` also `signInLost` and
  `promptTokens` (hooks) (changed in v0.1.193).
- Process: `shareProcess`, `restartOnMcpChange`, `resumeMethod`,
  `mcpServersFromLaunch`, `ownMcpOverHttp` (flags), `spawnFingerprint`,
  `buildPromptText` (hooks).

**The selection of a model in a session, `AcpModelSelection`**
(`session-model-controls.ts:8-16`):

| Field | Meaning |
|---|---|
| `configId` | the config id of the model option, mostly `"model"` |
| `agentDefault?` | the passthrough id |
| `allowLegacy?` | accept the legacy `models` state and `session/set_model` |
| `unsetIds?` | ids that a switch confirms by leaving the current value unset |

**A model option** (`server/contracts.ts:543-564`): `id`, `label`,
`custom?`, `loaded?`, `provider?`, `contextWindow?`, `variants?` (each
`{id, label}`, `packages/phone-protocol/src/runtime-events.ts:12-15`),
`effortLevels?`, `orgBlocked?`, `needsCliUpdate?`, `local?`. A list is
`{default, options}`.

**A manifest entry**: section 3.10, item 4.

**The state of a model list, `AcpModelCatalog`** (`model-catalog.ts:5-16`):
`models`, `accountModels` (the ids that the account offers, or null),
`unconfirmed`, `unreadable` (`failed`, `signedOut` or `timedOut`),
`refresh`.

**A saved model choice, `ModelSelection`** (`server/config.ts:252-258`;
`src/state/store.tsx:214-219`): `instanceId`, `model` (at most 500
characters), `effort?` or `variant?`. A variant is not empty, has at most
256 characters, no space at either end and no control character
(`server/contracts.ts:82-86`).

**The live reasoning choices, the event `session.model-variants`**
(`runtime-events.ts:12-20`, `:50`): `{model, variants: {options,
currentValue?}}`.

**The scope of a usage limit** (`opencode-go.ts:782`; `server/contracts.ts:63-79`):
`{limit: "engine" | "model", limitModels?: string[]}`. At `238f2c67e` a
quiet usage-limit stop of OpenCode also carries `acpUsageLimitModel`, the
model that failed (`quiet-status.ts:357`; `core.ts:1384`) (changed in
v0.1.187). A refusal of a turn
has the scope `engine`, `model` or `credits`.

**The discovery options, `AcpDiscoveryOptions`**
(`custom-model-catalog.ts:20-48`): section 3.3.2.

**An engine entry of the default fleet** (`server/instance-fleets.ts:27-57`):
only `{driver}`. The ids are `opencodeGo`, `deepseek`, `kimi`,
`githubCopilot`, `qwen`, `cline`, `pi`, `omp`, the steering engine and
others. The custom engine has no entry. An instance has
`{driver, displayName?, environment?, enabled?, hidden?, access?, config?}`.
`config` has no type for each driver (`server/config.ts:237-250`).

### 4.2 Limits and constants

| Value | Number | Lines |
|---|---|---|
| Discovery: one request, all, output, one line, models | 8 s, 60 s, 8 MiB, 1 MiB, 128 | `custom-model-catalog.ts:12-16` |
| Kiro discovery: wait for a larger list after `session/new` (added after v0.1.199) | 5 s | `server/drivers/acp/kiro.ts:63`, `custom-model-catalog.ts:265-268` at `551b3a887f` |
| Discovery: length of an id or a label | 200 characters | `custom-model-catalog.ts:103`, `:111` |
| Startup model cache is fresh | 6 hours | `server/startup-model-catalog.ts:14` |
| OpenCode probe, reasoning survey | 20 s, 8 s | `opencode-probe.ts:13-14` |
| OpenCode `models --verbose`, `models --refresh`, wait for self-refresh | 20 s, 75 s, 10 s | `opencode-go.ts:199`, `:217`, `:60-61` |
| OpenCode "can run" answer kept | 30 s | `opencode-go.ts:59` |
| OpenCode scheduled refresh, check | 3 hours, 10 minutes | `opencode-model-refresh.ts:35-36` |
| Venice list: time, size, models | 10 s, 4 MB, 2000 | `opencode-model-refresh.ts:37-39` |
| OpenCode provider keys | 20. Name `^[A-Z][A-Z0-9_]{0,59}_(?:API_KEY\|KEY\|TOKEN)$`. Value 1 to 4096 printable characters | `server/config.ts:820-822` |
| OpenCode own tools | 24 (default 32) | `opencode-go.ts:709`; `core.ts:893` |
| OpenCode account text | at most 160 characters | `opencode-go.test.ts:538-553` |
| OpenCode Go usage request | 8 s | `server/plan-usage.ts:114` |
| DeepSeek discovery | 60 s, env override, survey up to 128 models | `deepseek.ts:184-196` |
| DeepSeek kill grace | 1 s | `deepseek.ts:227` |
| Steering engine sign-in probe: time, fresh | 8 s, 5 minutes | `grok-sign-in.ts:36-62` |
| Steering engine live effort switch | 15 s | `grok.ts:477` |
| Copilot sign-in: signed in, signed out, not proven, wait | 5 minutes, 60 s, 15 s, 3 s | `copilot.ts:25-31` |
| Copilot discovery exit grace | 2 s | `copilot.ts:90-92` |
| Cline list fetch | 3 s | `cline-models.ts:7` |
| Cline `providers.json` | 256 KiB | `cline.ts:32` |
| Cline reset time | plus 60 s | `cline.ts:76-77` |
| Kimi device code | 600 s printed, CLI stops at 900 s | `kimi-device-auth.test.ts:35`; `kimi.ts:74-75` |
| Device sign-in controller | 15 minutes | `server/drivers/device-auth.ts:140-141` |
| Learned tool limits | 500 in memory | `server/tool-count-limit.ts:82` |
| Tool-limit value accepted | 1 to 10,000 | `server/tool-count-limit.ts:79` |
| Model hold of a usage limit | at most 6 hours | `server/host/limit-takeover.ts:28` |
| Usage-limit wait stop, no-signs stop | 2 minutes, 5 minutes | `server/drivers/engine-errors.ts:14`; `quiet-status.ts:325` |
| Pi shell timeout | default 120 s, maximum 900 s | `pi-mcp-extension.ts:90-91` |
| Pi model list | 15 s, then an empty list | `server/drivers/pi.ts:212` |
| Manifest: models of one engine, aliases, context window | 1 to 200, 20, 100,000,000 | `server/model-manifest/schema.ts:49-71` |
| Context window default | 128,000 | `server/context-budget.ts:7-13` |

### 4.3 Environment variables

| Variable | Engine | What |
|---|---|---|
| `OPENCODE_API_KEY` | OpenCode | The main key. The server env wins over the file (`server/config.ts:738-739`) |
| `OPENCODE_CONFIG_CONTENT` | OpenCode | Declares typed models and Venice models (`opencode-typed-model.ts:7-29`) |
| `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1` | OpenCode | Keeps out the person's Claude instructions (`opencode-go.ts:718`) |
| `OPENCODE_DISABLE_PROJECT_CONFIG=1` | OpenCode | Only in folders that the app owns (`opencode-go.ts:722`) |
| `OPENCODE_DISABLE_MODELS_FETCH=1` | OpenCode | During a list read that does not refresh (`opencode-go.ts:251-252`) |
| `OPENCODE_DISABLE_AUTOUPDATE=1` | OpenCode | Only for the app's own copy (`opencode-release.ts:24-25`) |
| `OPENCODE_PERMISSION` | OpenCode | The permission rules of a turn (`opencode-go.ts:727-732`) |
| `OPENCODE_AUTH_CONTENT` | OpenCode | A login given as text (`opencode-go.ts:450`) |
| `DEEPSEEK_API_KEY`, `DSH_HOME` | DeepSeek | The key and the home (`deepseek.ts:77-128`, `:400`) |
| `KIMI_CODE_HOME`, `KIMI_MODEL_*` | Kimi | The home, and a local model (`kimi.ts:21-23`, `:462-487`) |
| `XAI_API_KEY` (deleted) | the steering engine | `grok.ts:631-634` |
| `CLINE_API_KEY`, `CLINE_DIR`, `CLINE_DATA_DIR`, `CLINE_PROVIDER_SETTINGS_PATH`, `CLINE_PROVIDER` (renamed) | Cline | `cline.ts:17-31`, `:121-129` |
| `COPILOT_GITHUB_TOKEN`, `GH_TOKEN`, `GITHUB_TOKEN`, `COPILOT_HOME`, `COPILOT_ALLOW_ALL` (deleted) | Copilot | `copilot.ts:23-24`, `:49-52`, `:200-206` |
| `QWEN_DEBUG_LOG_FILE=1`, `QWEN_HOME`, `QWEN_RUNTIME_DIR` | Qwen | `qwen.ts:190-197`, `:235-238` |
| `PI_CODING_AGENT_DIR` | Pi | The app's own agent folder (`server/drivers/pi-agent-dir.ts:115-144`) |

### 4.4 Files on disk

| File | Owner | Written by the app |
|---|---|---|
| `DATA_DIR/providers/engine-models/<instanceId>.json` | the app | The startup model cache (`server/startup-model-catalog.ts:18-21`) |
| `DATA_DIR/providers/opencode/live-models.json` | the app | The Venice list. Atomic, errors ignored (`opencode-model-refresh.ts:41-74`) |
| `DATA_DIR/providers/opencode/discovery/` | the app | A git folder for probes, with a ledger of probe sessions (`opencode-probe.ts:84-158`) |
| `DATA_DIR/engines/dsh/approval-preset.mjs` and two patch files | the app | Atomic, only when changed (`deepseek.ts:319-335`) |
| `~/.config/opencode/opencode.json` | the person | A local model, with its API key. Mode 0600 at `fa1a92378`, and a `chmod` of a file that exists (`opencode-go.ts:456-461`) (changed after v0.1.187). A file that does not parse is lost (`opencode-go.ts:361-418`) |
| `~/.factory/settings.json` (Droid) | the person | A local model, with its API key. Mode 0600 and a `chmod` at `fa1a92378` (`droid.ts:46-53`). A file that does not parse stops the write (`droid.ts:70-74`) (changed after v0.1.187) |
| `<HERMES_HOME>/config.yaml` | the person | A local host, with its API key. Mode 0600 and a `chmod` at `fa1a92378` (`hermes.ts:86-93`) (changed after v0.1.187) |
| `~/.<steering>/config.toml` | the person | A local model, with its API key. No file mode (`grok.ts:187-253`) |
| `~/.kimi-code/config.toml` | the person | A local model, with its API key. No file mode (`kimi.ts:402-460`) |
| `~/.qwen/settings.json` | the person | A local model and the host key. Mode 0600. A file that does not parse is lost (`qwen.ts:92-150`) |
| `<tmp>/<p>-cline-mcp-*/<hash>.json` | the app | MCP servers for one thread, mode 0600 (`cline.ts:195-215`) |
| `<tmp>/<p>-copilot-mcp-*/<hash>.json` | the app | MCP servers for one thread, mode 0600 (`copilot.ts:250-264`) |
| `server/model-manifest/model-manifest.json` | the code | The fixed lists of five engines |

## 5. The UI

[`engines-and-accounts.md`](engines-and-accounts.md) section 5 has the
views and texts of the set-up card, the engine library and the key rows.
This section adds only what differs by engine, and how the window decides.

### 5.1 The set-up card (`src/components/EngineSetup.tsx`)

- **The sign-in widget** comes from the server field
  `authentication.method`: device code, browser, browser with PKCE, or a
  pasted code (`EngineSetup.tsx:687-690`, `:777-790`). This is a flag from
  the server.
- **The texts of a device sign-in** come from the driver name. An unknown
  driver gets the Codex texts (`src/components/DeviceSignIn.tsx:37-44`). A
  test relies on this with a fake driver kind (`EngineSetup.test.ts:287`).
- **"Prefer a terminal?"** shows `install.signInCommand` for device-code
  engines that are not Codex (`EngineSetup.tsx:782-787`).
- **The steering engine** with no CLI and no terminal of the server shows
  an xAI key row instead (`EngineSetup.tsx:40-42`, `:590-603`).
- **A key engine** (`access === "api"`) that is available but not signed in
  shows "The provider rejected the saved key." (`EngineSetup.tsx:623-627`;
  `src/locales/en.json:3881`). DeepSeek Harness has its own CLI, so it is
  only "no key yet", not "rejected" (`:623-624`).
- **The model list notes** come from `modelsUnconfirmed` and
  `modelsUnreadable` (`EngineSetup.tsx:572-585`). The texts
  (`src/locales/en.json:3444-3447`):
  - "{name} hasn't listed its models yet. These may be out of date."
  - "{name}'s model list could not be read. These may be out of date."
  - "{name} isn't signed in, so its model list could not be read."
  - "{name} took too long to list its models. These may be out of date."
- **Install.** After `POST /api/instances/{id}/install`, an engine that is
  still not available gives "The installer finished, but the provider is
  not usable yet." (`EngineSetup.tsx:173-179`). When another copy of
  OpenCode does not start, the card says that OpenCode now uses the copy
  that the app installed (`EngineSetup.refresh.test.ts:81-92`).
- **No time limit** on the calls of install and sign-in
  (`EngineSetup.tsx:173`, `:404`, `:417`). P503 has this.

### 5.2 The model picker (`src/components/ModelPicker.tsx`)

- **Effort row or variant row.** The flag `capabilities.modelVariants`
  shows a variant row in place of the effort row (`ModelPicker.tsx:72-74`).
  The effort levels come from `offeredEffortLevels` (section 3.5).
  "Default" and "None" stay two choices (`:50-53`).
- **Variant states.** A saved variant that is not in the list shows
  "Saved variant is unavailable. Choose another or use the session
  setting." when the engine reported its list, else "Saved variant has not
  been checked in this session." (`ModelPicker.tsx:135-136`;
  `src/locales/en.json:3641-3642`). "Use session setting" leaves the
  variant unset.
- **Variant labels.** OpenCode's `default` shows as "OpenCode default".
  The chat engine has fixed labels for its ids
  (`model-picker-reasoning.ts:9-17`). Every other engine shows the label
  of the engine.
- **Refresh.** When `modelsUnconfirmed` is true, opening the picker calls
  `POST /api/instances/{id}/refresh-models` (`ModelPicker.tsx:345-348`;
  `src/state/store.tsx:3214-3219`; `src/lib/engine-rail.ts:17-22`).
  Errors are not shown (`ModelPicker.tsx:338`).
- **Five models** show first, then "Show all" (`ModelPicker.tsx:43`,
  `:825-836`). A search field shows with more than five models or for
  OpenCode, which takes a typed `provider/model` id
  (`ModelPicker.tsx:789-799`; `src/lib/model-choices.ts:37-55`).
- **States.** "Loading {name} models…", "No model providers are
  available.", "No local models found", "Setup required", "Sign-in
  required", "{count} models will appear after setup."
  (`src/locales/en.json:3415-3416`, `:3598-3608`).
- **A switch of engine** can ask to drop the level to Ask: "Switch model
  with Ask permissions?" (`ModelPicker.tsx:454-478`, `:995-1014`;
  `src/locales/en.json:3426`). The rule is a list of driver names
  (`approval-mode.ts:33-39`).
- **While the bot works,** the picker is locked, except for the reasoning
  row (`model-picker-reasoning.ts:37-45`).

### 5.3 Keys (`src/components/keys/`)

- The key catalog is data: one record for each key with its env name,
  placeholder, link, pattern, test and config patch
  (`key-catalog.ts:29-71`, `:86-220`).
- The OpenCode key writes `opencodeGo.apiKey`. It has no test and no
  pattern (`key-catalog.ts:123-126`). The DeepSeek key has no test
  (`:120-122`).
- **OpenCode provider keys** have their own panel
  (`KeyPanels.tsx:11-105`): "write-only" (a code comment): the server returns names, never keys, and
  gives the keys only to OpenCode. The name is upper-cased.
  The value must have no space. A remove sends `""`. The hint: "Save a key
  for any provider OpenCode supports, under the name OpenCode reads it
  from, such as VENICE_API_KEY for Venice." (`src/locales/en.json:4204`).
- **The key row of an engine** is found by the instance id
  (`key-catalog.ts:289-296`). So a second instance of the same engine has
  no key row.

### 5.4 The Cloud first page (`src/components/CloudEngineSignIn.tsx`)

- The tiles are a fixed list: Claude and Codex always, OpenCode when an
  instance exists ("Free models, no account needed."), the steering engine
  only when available (`CloudEngineSignIn.tsx:19-48`;
  `src/locales/en.json:1749`).
- OpenCode shows before it is installed, because "The server installs
  OpenCode's own build here" (`CloudEngineSignIn.tsx:41-44`).
- An engine that runs on a key says "Runs on your API key."
  (`CloudEngineSignIn.tsx:64-65`).

## 6. The tests

### 6.1 How the tests are built

- Most driver tests run the real adapter against the shared fake ACP CLI
  `server/testing/fake-acp-cli.ts`. Env vars choose its behaviour, for
  example `FAKE_ACP_MODELS`, `FAKE_ACP_MODEL_STICKS`,
  `FAKE_ACP_TOOL_LIMIT`, `FAKE_ACP_EXIT_ON_MODEL` and
  `FAKE_ACP_REJECT_LIVE_LOAD_DSH` (`opencode-refresh.test.ts:36-50`;
  `kimi-model-selection.test.ts:66-76`; `server/testing/fake-acp-cli.ts:6`).
- Discovery tests write a small `.mjs` fake for each test, with `HOME` set
  to a temporary folder (`custom-model-catalog.test.ts:24-77`).
- DeepSeek discovery uses an inline fake `dsh` (`deepseek.test.ts:376-417`).
- The approval plugin is imported from a temporary file and driven with a
  fake context (`dsh-approval-plugin.test.ts:21-72`).
- Recorded vendor texts with versions are test data: OpenCode 1.18.27 and
  2.0.20 errors (`opencode-go.test.ts:429-445`), the steering engine CLI
  1.0.25 sign-in words (`grok-sign-in.test.ts:33-46`), Kimi 2.4.1 device
  output (`kimi-device-auth.test.ts:30-38`), Claude Code 2.1.296 timeout
  text (`shell-timeout-hint.test.ts:5-6`).

### 6.2 What the tests guarantee

- A failed or empty model read keeps the old list (`model-catalog.test.ts:44-69`.
  `custom-model-catalog.test.ts:128-131`).
- A read cut short keeps all models and the old variants, and is read
  again at the next start (`model-catalog.test.ts:25-42`).
- `signedOut` comes only from the engine's classifier
  (`custom-model-catalog.test.ts:282-288`).
- Hostile ids and labels from an engine never pass
  (`custom-model-catalog.test.ts:190-223`).
- A switch that the engine does not confirm sends no prompt
  (`kimi-model-selection.test.ts:66-76`; `qwen-catalog.test.ts:226-250`;
  `session-model-controls.test.ts:50-54`).
- A retired model falls back with one notice for each session, or keeps
  the model when the adapter has no fallback
  (`session-model-controls.test.ts:143-149`; `copilot.test.ts:380-386`).
- A model added after the process started fails the turn, and the next
  turn starts a new process (`deepseek.test.ts:536-548`;
  `opencode-go.test.ts:1143-1155`).
- A variant that the model does not offer fails before the prompt
  (`opencode-go.test.ts:1463-1468`). Two conversations keep their own
  variants (`:1528-1545`).
- The retry at 128 tools runs once, then fails with a plain message
  (`opencode-cloud.test.ts:99-140`).
- The OpenCode limit scope holds only the right models
  (`opencode-go.test.ts:497-527`; `opencode-price-holds.test.ts:218-271`).
- Copilot's sign-in probe shares one call, and times out to the last
  answer (`copilot.test.ts:134-191`).
- The steering engine's sign-in fails open, and a second "signed out" is
  needed (`grok-sign-in.test.ts:62-74`).
- Each provider key of the server is removed from a custom engine
  (`custom.test.ts:111-122`).
- The DeepSeek plugin goes to a person's card for every deny or failure,
  exactly one time (`dsh-approval-plugin.test.ts:172-213`).

### 6.3 What the tests do not cover

- That the person's `CLAUDE.md` stays unread by OpenCode. The test checks
  only the env var (`opencode-go.test.ts:412-422`).
- A key in the custom instance's own environment (section 3.6).
- That the pinned DeepSeek version meets the plugin minimum.
- Copilot's login phrases against the real CLI
  (`docs/verification/copilot-engine.md:93-95`).
- The 2-minute usage-limit stop for an engine with no status log.
- That `docs/opencode-go.md` agrees with the Go limit scope. At `238f2c67e` the doc agrees with the code, but still no test compares them (changed in v0.1.187).
- The DeepSeek keyless text against the real place of the key row.

## 7. Ours compared

What we have now: `bot-engine` has only `lib.rs`. `bot-protocol` has
`event.rs`, `ids.rs` and `message.rs`. The plan has the registry in step 4
and the ACP driver in step 9, with the custom adapter first (P102). We have
no model list type, no reasoning type and no adapter record yet.

| Part of the reference | Reference files | Our crate and module | Step | State |
|---|---|---|---|---|
| The adapter record and its flags | `server/drivers/acp/core.ts:96-277`, `capabilities.ts`, `driver-hooks.ts` | `bot-engine`, `acp/adapter.rs` | 9 | Not planned (P609) |
| The model option and list | `server/contracts.ts:543-564` | `bot-protocol`, `model.rs` | 4 | Not planned (P610) |
| The model manifest and its schema | `server/model-manifest/` | `bot-engine`, `models/manifest.rs`, and a JSON file in the crate | 4 | Not planned (P610) |
| The live state of a model list, the startup cache | `model-catalog.ts`, `server/startup-model-catalog.ts` | `bot-engine`, `models/catalog.rs` | 4, 9 | Not planned (P611) |
| Discovery | `custom-model-catalog.ts`, `config-options.ts` | `bot-engine`, `acp/discovery.rs` | 9, a later PR (P102) | Not planned (P621) |
| The selection channel and its check | `session-model-controls.ts` | `bot-engine`, `acp/model_select.rs` | 9 | Not planned (P612) |
| Reasoning: effort or variant | `server/config.ts:252-258`, `effort-levels.ts`, `member-turn.ts` | `bot-protocol`, `model.rs` | 4 | Not planned (P613) |
| The keys of the engine process | `core.ts:333-343`, `server/credential-env.ts` | `bot-engine`, `acp/env.rs` | 9 | P61, P508 |
| Usage-limit scope | `limitFacts` in each adapter, `session-model-controls.ts:71-82` | `bot-protocol` (the type), `bot-engine` (each adapter) | later | P470 (P614) |
| The retry at 128 tools | `server/tool-count-limit.ts`, `core.ts:889-893` | `bot-engine`, `acp/tool_limit.rs` | 9 | P130 (P620) |
| The status log | `quiet-status.ts`, `quiet-watch.ts` | `bot-engine`, `acp/quiet.rs` | 9 | Not planned (P615) |
| The DeepSeek plugin and version gate | `deepseek.ts:315-379`, `dsh-approval-plugin.ts` | none | none | Out of plan (P616 for the rule) |
| The OpenCode adapter | `opencode-*.ts` | `bot-engine`, `acp/adapters/opencode.rs` | later | Not planned |
| The set-up card, picker and key panels | `src/components/EngineSetup.tsx`, `ModelPicker.tsx`, `keys/` | `bot-desktop`, `ui/src/features/` | 7, later | Step 7 has one key field |
| The Pi shell timeout | `server/drivers/pi-mcp-extension.ts:607-615` | none | none | Out of plan (P624) |

Where we differ by design:

1. We have no HTTP routes (D10). The routes that save a variant or refresh
   a model list become Tauri commands.
2. We have one person (D10). The OpenCode rule that removes provider keys
   on a Cloud home or a hosted team (`opencode-go.ts:322-355`) has no use.
3. Our adapters take no driver name in any rule (`AGENTS.md`). Section 3.12
   lists the rules that we must turn into flags.

## 8. Where we can be better

Each proposal is T-numbered. The main session gives the P-numbers. A
proposal that is better than the reference starts with "Problem in the
reference:", or says that it is a judgment call. A proposal that only
follows the reference says so.

### 8.1 The proposals

- **P609 (decision and plan, step 9, `bot-engine`). An ACP adapter is one
  record of data, a small set of capability flags, and a few named
  hooks.** Follows the reference: `AcpSupport` is such a record
  (`core.ts:96-277`). The flags of our first version, from the matrix of
  section 3.1: the kind of sign-in check, `auth_failure` (three values),
  `refuse_before_spawn`, the model source, `read_models_at_create`, the
  selection channel, `model_variants`, the effort channel, the fallback
  policy, `restart_on_tool_change`, `resume_method`, the system text
  place, and the status log. The data: the static list, `credential_env`,
  `engine_tools`, the limits and the texts. The hooks: the sign-in check,
  the error classifier and the limit scope. Better, a judgment call: the
  record is a Rust struct with enums, so a flag with three values cannot
  hold a fourth. Source: section 3.1, `capabilities.ts:4-23`,
  `driver-hooks.ts:9-63`.
- **P610 (plan, step 4, `bot-protocol` and `bot-engine`). The model list is
  data in one JSON file with a schema, and each entry has its context
  window.** Follows the reference at `42f86aefd`: the model manifest with
  `id`, `name`, `aliases`, `status`, `contextWindow`, `minCliVersion` and
  `variants`, a strict load that fails at start, and only `current` models
  offered (`server/model-manifest/schema.ts:49-71`; `bundled.ts:6-23`).
  The context window order follows `server/context-budget.ts:7-13`.
  - Better, a judgment call: start with the file. The reference first
    added the model of issue 1688 in code, without the context window on
    the row (commit `ad3ed7608`), and moved the lists to the file later
    (commit `5f245f96d`). That was work done two times.
  - A port of the schema credits T3 Code (MIT) in `NOTICE`
    (`schema.ts:1-3`).
- **P611 (plan, steps 4 and 9, `bot-engine`). The live model list of an
  instance keeps the last good list, says why it may be old, and reads a
  sign-out only from the driver's classifier.** Follows the reference
  (`model-catalog.ts:35-54`; `custom-model-catalog.ts:72-77`). A failed or
  empty read keeps the list. It marks the list `Unconfirmed { reason }`,
  with `Failed`, `SignedOut` or `TimedOut`. The startup cache is fresh for
  6 hours. This rule is the reference's answer to "Sign-in to an engine,
  and engine CLIs that change" (v0.1.177, v0.1.178): a brief failure does
  not count as signed out.
  - Better, a judgment call: the list is one value that the instance owns,
    not a module map keyed by the CLI path (P109 has the OpenCode case,
    `opencode-go.ts:55-57`). With one owner, the race of a late read needs
    no generation counter (`opencode-go.ts:665-672`).
- **P612 (plan, step 9, `bot-engine`). The selection channel is one enum,
  and a switch is confirmed before the prompt.** Follows the reference
  (`session-model-controls.ts:93-120`): `Argv`, `SetModel` (legacy) or
  `ConfigOption { config_id, unset_ids, agent_default }`. A switch that the
  engine does not confirm fails the turn with no prompt. A driver states
  what it does with a model that the session no longer offers: `Fallback`
  (with one notice for each session) or `Fail`.
  - Better, a judgment call: the refusal is a typed value with the offered
    models, for every engine. Today only the steering engine names the
    offered models (`grok.ts:156-169`). The others give "did not switch to
    <m> (still <x>)" as a plain `Error` (`session-model-controls.ts:115-118`).
    `AGENTS.md` asks for typed refusals.
- **P613 (plan, step 4, `bot-protocol`, extends the types of step 2). Reasoning is one type:
  `Reasoning::Effort(level)` or `Reasoning::Variant(id)`.** Follows the
  reference in meaning (`server/config.ts:252-258`): effort levels for each
  model with a fallback to the engine, opaque variants from the session,
  and "Default" (send nothing) apart from "None"
  (`effort-levels.ts:10-16`; `ModelPicker.tsx:50-53`).
  - Better, a judgment call: the reference refuses both at once at run
    time, with a 400 at save (`server/index.ts:2562-2576`) and a 409 at the
    turn (`server/member-turn.ts:4-14`). Our type cannot hold both. Also
    check a saved variant against the last list that the engine reported,
    at save time (`server/index.ts:2601-2607` checks only the flag).
  - The effort channel is a flag of the driver. It has three values: a
    config option, a live option with a restart if the engine refuses it
    (the steering engine, `grok.ts:464-484`), or a command-line argument
    that needs a new process (Cline, `cline.ts:117-119`).
- **P614 (new facts for P470 and P500, later step). A driver returns the
  scope of a usage limit as a typed value, and says itself whether a stop
  is a sign-out or a lack of credit.** Follows the reference for the scope
  (`opencode-go.ts:776-795`; `cline.ts:183-187`): `Engine` or
  `Models(Vec<ModelId>)`, keyed to the model that the engine reported.
  - **Problem in the reference:** an ACP `auth_required` stop counts as a
    sign-out unless English words say credits or quota
    (`server/host/limit-takeover.ts:89-93`). A change of words in a CLI
    moves a bot with no credit into the sign-in path, or the reverse. The
    release problem: "Sign-in to an engine, and engine CLIs that change"
    (v0.1.177, v0.1.178), and section 6, "A bot at a usage limit" (v0.1.166,
    v0.1.175).
  - Also: `docs/opencode-go.md:72-74` says a Go limit holds the whole
    account, but the code holds only the Go models (`opencode-go.ts:782-787`).
    A test of the feature page against the code (P121, D19) would find it.
    At `238f2c67e` the doc and the code agree again, after `645566fe8`
    (`docs/opencode-go.md:72-76`) (changed in v0.1.187).
- **P615 (plan, step 9, `bot-engine`, with P133). A driver states if it has a
  status log, and a test shows what each engine gets without one.**
  Follows the reference: the status log is an optional capability with a
  path and a parser (`core.ts:215`; `opencode-go.ts:692`; `qwen.ts:239`).
  A judgment call: the difference is small. With a log, a turn that waits
  out a usage limit in silence stops after 2 minutes. Without a log, it
  stops after 5 minutes, when the engine has no open request and no CPU
  use (`quiet-status.ts:323-326`, `:348`; `quiet-watch.ts:23-49`). This is
  the area of "A turn or a wait that does not end" (v0.1.132). The record
  of the flag lets the window say why a turn stopped late.
- **P616 (new facts for P113, steps 9 and 10). The app offers a feature that
  needs an engine version only when the installed engine has that version.
  A test checks each pinned version against the minimum of each feature.**
  - **Problem in the reference:** the app installs DeepSeek Harness
    `0.2.2-rc.1` (`server/engine-versions.ts:37`). Its approval plugin
    needs `0.2.2-rc.2` (`deepseek.ts:316`). The UI offers "Approve for me"
    by the driver name (`approval-mode.ts:41-46`). So on the app's own
    copy, the promise of the level depends on a version that the app does
    not install. The release problems: "The approval model changed" and
    "Sign-in to an engine, and engine CLIs that change" (v0.1.101).
  - Better: the snapshot of the engine has the features of its version.
    The pin and the feature minimum are data in one place. Also: read the
    version once for each file identity (path, size, time), not before each
    start (`deepseek.ts:362-373`; `server/cli-version-probe.ts:15-30`).
- **P617 (new facts for P19, step 6). All keys of one engine have one place
  of storage.**
  - **Problem in the reference:** on the desktop, the main OpenCode key and
    the DeepSeek key go to the OS store (`server/routes/config.ts:596`,
    `:601`). The OpenCode provider keys stay as plain text in `config.json`
    (`src/components/keys/KeyPanels.tsx:23`; no `providerKeys` in
    `electron/`). The release problem: "A secret or an access right in the
    wrong place" (v0.1.19, v0.1.92).
  - Better: P19 puts every key in the keychain. This adds the provider
    keys of an engine to that rule, and a test that no saved key is in a
    settings file.
- **P618 (new facts for P103, step 9). New facts on writes into the
  person's engine config.**
  - **Problem in the reference:** the OpenCode local-model inject reads
    the person's `opencode.json` with a plain `JSON.parse`. A file with
    comments does not parse, and the app writes `{ $schema }` plus its
    provider over it (`opencode-go.ts:375-380`, `:416`). The JSONC parser of
    the same file is not used there (`:503-530`). The release problem: "A
    file written over after a failed read" (v0.1.103, v0.1.151).
  - Line drift: P103 cites `grok.ts:250`. At `42f86aefd` it is `grok.ts:251`.
- **P619 (new facts for P504, step 9). Pi's agent folder is the model for
  the allow list in the reference itself.** Pi turns run with
  `PI_CODING_AGENT_DIR` in the data folder, and only `auth.json`,
  `models.json` and nine settings keys come from the person's folder
  (`server/drivers/pi-agent-dir.ts:1-19`, `:115-144`).
  - **Problem in the reference:** OpenCode blocks only the Claude
    instructions and the project config of the app's folders. The person's
    global OpenCode config, plugins and MCP servers still load into bot
    turns and into the model probe (`opencode-go.ts:560-581`;
    `opencode-probe.ts:162-163`). Kimi, the steering engine and Qwen read
    the person's own config files (`kimi.ts:494-502`, `grok.ts:95-103`,
    `qwen.ts:22-28`). The release problem: "The person's own engine config
    reaches the bots" (v0.1.104, v0.1.170, v0.1.175).
- **P620 (new facts for P130, step 9). The data of the retry at 128
  tools.** Follows the reference: `engine_tools` is data of each adapter
  (OpenCode 24, default 32), and the learned limit is keyed by instance and
  model (`opencode-go.ts:708-709`; `core.ts:889-893`;
  `server/tool-count-limit.ts:82-98`). Better, a judgment call: keep the
  learned limit in the store with an expiry. The reference forgets it at
  each restart, so the engine refuses the first turn after a restart one
  time again.
- **P621 (plan, step 9, the later discovery PR, `bot-engine`). One
  discovery client and one survey loop.** Follows the limits and the
  security rules of the reference (`custom-model-catalog.ts:12-16`,
  `:99-117`, `:165-171`, `:221-229`, `:303`). Better, a judgment call: the
  reference has three discovery clients (the shared one,
  `opencode-probe.ts:164-286`, `deepseek.ts:202-313`) and two survey loops
  (`custom-model-catalog.ts:251-284`, `config-options.ts:98-121`). One
  client gives one set of limits and one set of tests.
- **P622 (new facts for P507, steps 4, 9 and the UI steps).** Section 3.12
  lists 15 rules that choose by a driver name. P507 and P113 name some of
  them. The new ones: `server/workspace.ts:16-18`,
  `server/config.ts:1106-1131`, `server/index.ts:1386-1392`,
  `server/plan-usage.ts:139`, `src/lib/model-choices.ts:10-22`, `:37-39`,
  `src/components/model-picker-reasoning.ts:9-17`,
  `src/components/local-model-probe.ts:23-26`,
  `src/components/CloudEngineSignIn.tsx:19-48` and
  `src/components/keys/key-catalog.ts:289-296`. A judgment call: the rule
  of `AGENTS.md`. The UI gives Codex texts to an unknown driver
  (`DeviceSignIn.tsx:42`), which is a wrong text, not a failure.
- **P623 (new facts for P503, step 9). A driver maps the words of a failed
  login to a typed outcome.**
  - **Problem in the reference:** the device controller has outcome codes,
    but no ACP adapter sets `failureReason`. So an expired or refused login
    of the steering engine or of Kimi is recorded as `exited`
    (`server/drivers/device-auth.ts:148`; `grok.ts:72-84`; `kimi.ts:84-96`).
    The release problem: "Sign-in to an engine, and engine CLIs that
    change".
- **P624 (later, the Pi step if it comes). The shell timeout of an engine is
  data: its unit, its default and its maximum.** Follows the reference for
  Pi: 120 s, at most 900 s, refused before the command runs
  (`pi-mcp-extension.ts:607-615`). A judgment call: one place for this
  policy, where the reference has two files with two methods (block before
  for Pi, a hint after for Claude Code, `server/shell-timeout-hint.ts:3-22`).
  At `238f2c67e` the hint of Claude Code also says that the outcome of the
  stopped command is unknown and must be checked before a second run
  (`server/shell-timeout-hint.ts:9-11`, commit `e9b81c01e`) (changed in
  v0.1.187).
- **P625 (new facts for P508, step 9). A key that the person puts in a
  custom instance's own environment reaches that engine.** A judgment
  call: the reference deletes every listed provider key that is not in
  `credentialEnv`, even one that the person set on the instance on purpose
  (`core.ts:333-343`; `custom.ts:18-34`). A bring-your-own agent often
  needs such a key. Keep the removal of the server's keys.
- **P1427 to P1429 (v0.1.195).** No level Ask on an engine that checks its own
  actions (P1427). An engine's own picture tool as a capability with its off
  switch (P1428). A bundled model list with no `updatedAt` after the build
  time (P1429). Reasons: items 2, 6 and 7 of "Changes up to `26a102f16`
  (v0.1.195)". The plan file has each one.

### 8.2 The problems of `changelog.md` section 5 in this feature

| Problem | What the reference does here | Proposal |
|---|---|---|
| Sign-in to an engine, and engine CLIs that change (v0.1.14, v0.1.54, v0.1.101, v0.1.177, v0.1.178, v0.1.182) | Each adapter pins vendor facts to versions in comments: OpenCode 1.18.27 to 2.3.2, the steering engine CLI 1.0.0 to 1.0.89, Kimi 0.29.1 to 2.5.3, Cline 3.0.70 and 3.0.74, Copilot 1.0.103 and 1.0.105, Qwen 0.24, `dsh` 0.2.1 to 0.2.3. Only the steering engine (images, tool scope) and DeepSeek (plugin) check a version at run time. The brief sign-in failure of v0.1.177 and v0.1.178 is handled by fail-open checks (the steering engine, Copilot) and by "a failed model read is not a sign-out" (`custom-model-catalog.ts:72-77`). Kimi, Cline and DeepSeek still fail closed. At `eb9059671` Antigravity also checks a version at run time: it refuses a runtime older than 1.5.1 (`antigravity-runtime.ts:232-248`). Kimi finds a lost sign-in by the words of the error and by its token file (`kimi-expired.ts:8-16`, `kimi.ts:45-65`) (changed in v0.1.193) | P499, P611 (follows the reference), P614, P616, P623 |
| A feature added, then removed or reversed (v0.1.194) | Two ACP engines removed and one SDK engine added in one release. The picture rule of `1e6e057382` names the removed kind one day after it was written (`shared/engine-images.ts:40`). The usage read of the new engine was added and removed in the same release | P1428, and P1435 of [`../../plan/engines-and-accounts.md`](../../plan/engines-and-accounts.md) |
| The approval model changed (v0.1.54, v0.1.55, v0.1.74, v0.1.109) | At `26a102f16` the SDK coding engine runs Ask as Auto, and Ask is still offered (`server/drivers/grok-build/driver.ts:62-66`; `approval-mode.ts:22-26`) | P616, P1427 |
| The size of the tool list (v0.1.101) | One retry with smaller MCP lists, learned from the words of the refusal, in memory. `engineTools` 24 for OpenCode, 32 for the others | P130, P620 |
| The person's own engine config reaches the bots (v0.1.170) | OpenCode sets `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1`. Its global config, plugins and MCP servers still load. Pi has its own agent folder (v0.1.175) | P103, P504, P618, P619 |
| Usage and cost numbers corrected (v0.1.170) | At `eb9059671` Kimi reads its tokens from the session log of its CLI (`kimi-usage.ts`). Before, each Kimi turn was booked with 0 tokens (changed in v0.1.193). Not in the other files. The OpenCode Go meter reads percent windows, and puts a rolling window into a 5-hour slot (`server/plan-usage.ts:239-258`) | P378 to P383 |
| A turn or a wait that does not end (v0.1.132) | The 2-minute usage-limit stop and the 5-minute no-signs stop came in commit `b3eefc4f2`. The first works only with a status log, so the others wait 5 minutes. Discovery and probes have limits (section 3.8) | P615 (follows the reference) |
| A file written over after a failed read (v0.1.103, v0.1.151) | Qwen and OpenCode write over a config file of the person that does not parse | P103, P618 |
| A secret in the wrong place (v0.1.19, v0.1.92, v0.1.101) | OpenCode provider keys are plain text on the desktop. The steering engine and Kimi write local-model keys into the person's config with no file mode | P19, P103, P617 |
| Section 6: a bot at a usage limit (v0.1.166, v0.1.175) | Three adapters narrow the limit to models. The `auth_required` stop is sorted by words | P614 |

## 9. Not verified

The update to `26a102f16` (v0.1.195):

- What the UI shows at the level Ask for the SDK coding engine. `src/` was
  not read.
- Whether a remaining ACP adapter names the offered models on a refused
  model (P612), or changes effort live (P613).
- The Antigravity CLI at 1.5.0 (item 4) is read from the code, not run.
- Whether the SDK of the SDK coding engine can turn off its image tool.

### 9.1 Facts that no subagent confirmed

- The flag table of section 3.1 comes from a grep of `name:` at the start
  of a line. A value set through a spread or a computed object would not
  show.
- Whether a gate above the ACP driver refuses a Kimi turn when the status
  says signed out. Only `core.ts:876-887`, `:1086-1100` and `:1355-1356`
  were read.
- Whether `isAuthenticated` of the steering engine gets an environment
  that `transformEnv` already changed. The probe accepts "You are using
  XAI_API_KEY" as signed in, but turns delete that key
  (`grok-sign-in.ts:10-17`; `grok.ts:632-634`).
- How the core sends the OpenCode `default` variant, and whether it clears
  the override as `docs/verification/opencode-variants.md:17-19` says.
- How the store writes the model choice of a conversation to disk after
  `server/routes/tasks.ts:379`.
- Whether every caller of the usage reader passes `process.env`, so that
  the saved OpenCode key reaches it (`server/plan-usage.ts:264-268`).
- The vendor facts in the header of `deepseek.ts` (`:1-25`), and what `dsh`
  does after the plugin gives a request to the next responder.
- Whether the Providers page shows an inline DeepSeek key row, so that the
  keyless text is right (`src/components/EngineSetup.tsx:553-556`).
- Copilot: the read-only mount of the `@FILE` path on Linux bot boxes and
  the Windows stop timeout (`docs/verification/copilot-engine.md:42-43`,
  `:79-82`). Not in `copilot.ts`.
- The Qwen bearer reuse and the HTTP 401 after a turn
  (`docs/verification/qwen-models.md:28-33`).
- Whether Kimi has a reasoning option over ACP at all. The adapter declares
  none.
- The script files named by the verification documents
  (`scripts/verify-kimi-models.ts`, `scripts/verify-qwen-models.ts`,
  `scripts/verify-pi-shell-timeouts.ts`, the native e2e tests of Cline and
  Copilot, `server/custom-acp-models.e2e.test.ts`).
- `pi-usage.ts`, and how the omp driver differs from Pi.
- Which keys `OPENCODE_PROVIDER_ENV` holds beyond the ten names read at
  `server/credential-env.ts:100-112`.
- Whether `DATA_DIR` is a temporary folder in the test runner. Two test
  files write under it (`deepseek.test.ts:192`;
  `opencode-price-holds.test.ts:30-37`).
- Whether the empty model list of a Pi read that times out replaces the
  stored list, and so makes a chosen Pi backup `unknown-model`.
- Whether leaving Kimi and the steering engine out of the fleet additions
  for an old saved fleet is on purpose (`server/instance-fleets.ts:69-87`).
- From the update to `54a74441f`, read in the code and not run:
  - which ACP engines give an MCP call the title `mcp__<server>__<tool>`,
    and so whether the app's own screenshots stay out of the chat for
    Copilot and for the other engines (item 5);
  - that an Antigravity bot whose MCP bearer changes each turn now starts
    a new process each turn (item 2);
  - that an adapter sends the Rapid-MLX key at turn time to any program on
    port 8000 (item 4);
  - whether a caller still reaches the path that answers alone with a
    request that has no `rawInput` (item 3);
  - that the reasoning row of Mistral Vibe shows only after its first turn
    (item 1, from the commit text);
  - the lines of `server/index.ts` other than the one in item 7. The range
    changed `index.ts`, so its other cited lines can be wrong.

### 9.2 Lines of the done research files that are now wrong

| File | Says | At `42f86aefd` |
|---|---|---|
| [`acp-adapter.md`](acp-adapter.md) | `driver-hooks.ts:9-59`, 15 hooks | `driver-hooks.ts:9-63`, 16 hooks. The new one is `replyFailure` (`:46-49`) |
| [`acp-adapter.md`](acp-adapter.md) | `authenticateFailed` at `driver-hooks.ts:123-129` | `:127-133` |
| [`acp-adapter.md`](acp-adapter.md) | discovery `custom-model-catalog.ts:125-300`, temp folder `:131`, initialize `:218-226`, `session/new` `:227`, refused requests `:162-167`, `session/delete` `:286`, stop `:82-92` | `:128-310`, `:134`, `:221-229`, `:237`, `:165-171`, `:296`, `:85-95`. Commit `e1f1140f6` added `authMethod` and `authMeta` |
| [`acp-adapter.md`](acp-adapter.md) | `capabilities.ts:4-10` (`EngineCapabilities`), with no folder | Right for `server/runtime/capabilities.ts`. A second file with the same name, `server/drivers/acp/capabilities.ts:4-23`, maps an adapter to its capabilities. Give the full path |
| [`engines-and-accounts.md`](engines-and-accounts.md) | lines of `grok.ts` at `140172d88` | One line later after line 21, three lines later after line 581 (an import, an export rename and `REMOTE_MCP_STARTUP_MS`) |
| [`../../plan/acp-core.md`](../../plan/acp-core.md) (P103) | `grok.ts:250` | `grok.ts:251` |
| [`engine-process-lifecycle.md`](engine-process-lifecycle.md) | section 9: the 5-minute stop of v0.1.132 is "likely" | Commit `b3eefc4f2` (in v0.1.131 to v0.1.132) added `DEFAULT_LIMIT_QUIET_MS = 2 * 60_000` and `DEFAULT_NO_SIGNS_STOP_MS = 5 * 60_000` |
| [`../../comparison.md`](../../comparison.md) | "DeepSeek ... Generic" approval | DeepSeek has its own approval plugin for `dsh >= 0.2.2-rc.2` (`deepseek.ts:315-379`) |
