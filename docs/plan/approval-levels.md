# Plan: The approval levels

The proposals from the research file
[`../research/features/approval-levels.md`](../research/features/approval-levels.md)
(batch 4, reference commit `ed8cb7278`; updated on 2026-11-30 with the
commits from `238f2c67e` to `fa1a92378`, and the commits from `ed8cb7278`
to `238f2c67e` are not read). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 10, 12, 14.
- **State:** all open.
- **The main finding:** the reference has five levels (`ask`, `edits`,
  `auto`, `full`, `custom`), and Full is the default. It has three orders
  of the levels. An unknown stored level becomes Full, not the Ask that its
  comment promises: the load deletes the value, and then the default
  applies (`packages/phone-protocol/src/approval-mode.ts:74`, `:85-102`,
  `server/store.ts:351-354`).

## Proposals

- **P110 (step 10). Add `bot-core` to the crates of step 10.**
  - Why: the decision and the state of a waiting request belong to the
    runtime (`AGENTS.md`). In the reference, the server decides and
    answers, not the drivers.
  - Source: `server/index.ts:4741-4818`, `:6438-6587`, `server/auto-approve.ts:94-123`.
- **P111 (step 10). Correct D8.** There are five levels. `custom` is not in
  the order, and only Codex offers it. Full is the default. The level is
  the permission mode of the engine, and the server adds a small set of
  grants.
  - Source: `approval-mode.ts:5`, `:22-26`, `:74`, `server/auto-approve.ts:1-4`.
- **P112 (step 10). One pure decision function in `bot-core`:**
  `decide(level, request, grants, floor, can_show_card)` gives `Allow`,
  `Ask` or `Deny`, each with its reason. A driver only maps the level to
  the mode of its engine.
  - **Problem in the reference:** The decision runs in about six places,
    each with its own inputs. So one request can get two answers: a command
    that the floor cannot read gets a card in the central handler, but the
    chat gate refuses it (`server/safety-floor-gate.ts:97-100`, `:155-177`;
    `server/index.ts:6451-6456`). The release problem: "The approval model
    changed" (v0.1.55, v0.1.109).
  - Kind: better than the reference, which decides in about six places.
    This is the proposal of the last row of section 7 of
    [`changelog.md`](../research/changelog.md).
  - Source: `server/auto-approve.ts:94-123`, `server/index.ts:6453-6471`,
    `server/safety-floor-gate.ts:98-177`, `server/drivers/permission-command.ts:29-32`.
- **P113 (steps 3 and 10). The levels that a driver supports, and a native
  reviewer, are capabilities.** No code checks a driver name. This applies
  to each list of driver names in the reference.
  - **Problem in the reference:** The levels of an engine and its reviewer
    are lists of driver names, and an unknown engine gets every level but
    Edits and Custom. Two rules disagree: the delegated level can pass Auto
    to an engine with no reviewer, but the runtime cap does not
    (`packages/phone-protocol/src/approval-mode.ts:22-26`, `:41-45`;
    `server/auto-approve.ts:58`; `server/runtime/level.ts:16-19`). The
    release problem: "The approval model changed" (v0.1.55, v0.1.74).
  - Kind: better than the reference (the rule of `AGENTS.md`).
  - Source: `approval-mode.ts:22-26`, `:41-45`, `server/runtime/capabilities.ts:57-65`,
    `src/lib/approval-mode-options.ts:50-83`, `server/index.ts:1067-1070`.
  - Related: P57.
- **P114 (step 10). One ordered level type.** `Ask < Edits < Auto < Full`
  with `Ord`, and `Custom` outside the order. An unknown stored value
  becomes Ask with a typed warning, and the store keeps the raw value.
  - **Problem in the reference:** The load deletes an unknown stored level,
    and an unset level then runs at the default, Full. So a damaged or newer
    value gives Full access, not the Ask that the comment promises
    (`server/store.ts:352-353`, `:522-523`;
    `packages/phone-protocol/src/approval-mode.ts:86-87`, `:102`). The code
    also has three orders of the levels (`approval-mode.ts:9-11`, `:48`;
    `server/auto-approve.ts:38`). The release problem: "A file written over
    after a failed read" (v0.1.103, v0.1.151) and "The approval model
    changed" (v0.1.109, v0.1.167).
  - Kind: better than the reference: one order instead of three, and the
    bug above is fixed.
  - Source: `approval-mode.ts:9-11`, `:47`, `server/auto-approve.ts:38`,
    `server/runtime/level.ts:13-28`, `server/store.ts:351-354`, `:521-524`.
- **P115 (step 10). "Fail closed" in the "done when".** A test shows that a
  dead path, the time limit and a request after the turn end each deny.
  - Kind: follows the reference. Its tests cover the dead path and the late
    request. No test of the reference covers the time limit of 15 minutes.
  - Source: `server/permission-proxy.ts:31-37`, `:74-82`,
    `server/permission-proxy.test.ts:393-405`, `server/drivers/claude.test.ts:3829`,
    `:4514`.
- **P116 (step 10). The window gets `request.opened` after the card is
  stored,** in one transaction with its event.
  - **Problem in the reference:** The server sends `request.opened` to the
    window before it stores the card. A crash or a failed write between the
    two leaves the window with a request that has no stored card
    (`server/index.ts:6298-6300`, `:6525-6528`). The release problem: "State
    lost at a restart or a crash" (v0.1.115, v0.1.120).
  - Kind: better than the reference, which sends the event first.
  - Source: `server/index.ts:6311-6315`, `:6540`.
- **P117 (step 10). A raise to Full or Custom only through a Tauri
  command,** in one transaction. No other path can raise a level.
  - **Problem in the reference:** Full access applies from any client that
    can reach the API. Outside the packaged desktop, on a local server, a
    request with no session is the owner, so the shell of a bot can raise a
    bot to Full (`server/routes/bot-patch.ts:548-549`, `:558-560`;
    `server/request-auth.ts:112`). The release problem: "A secret or an
    access right in the wrong place" (v0.1.113, v0.1.130).
  - Kind: better than the reference, where Full applies "from any client
    that can reach this API", and a grant takes five steps.
  - Source: `server/routes/bot-patch.ts:538-578`, `server/index.ts:3055-3056`,
    `electron/approval-trusted-mode.cjs:49-124`.
- **P118 (step 10). A choice: are questions (`ask_user`, the question card)
  in step 10 or later?** A question uses the same path, but it has words as
  its answer and other UI.
  - Source: `packages/phone-protocol/src/ask-question.ts:11-18`,
    `server/host/ask-cards.ts:164-183`.
- **P119 (step 10 or 12). Each driver states if a change of level applies
  during a turn.** The picker then says exactly when it applies.
  - **Problem in the reference:** The picker says that a change applies
    "from its next step where its AI allows it, otherwise from its next
    turn", and the person cannot tell which. The Claude CLI gets its mode
    when the turn starts, so a lower level does not apply to that turn,
    except through the desktop's emergency downgrade
    (`src/locales/en.json:3689`; `server/contracts.ts:134-136`;
    `server/drivers/claude.ts:923-927`, `:952`;
    `packages/phone-protocol/src/approval-mode.ts:105-108`). The release
    problem: "The approval model changed" (v0.1.129).
  - Kind: better than the reference, whose text says "from its next step
    where its AI allows it, otherwise from its next turn".
  - Source: `server/contracts.ts:132-136`, `server/drivers/claude.ts:1142-1192`.
- **P120 (steps 10 and 14). The default level, and what Full never does.**
  1. The default of a new bot: Full, as the reference, or Ask.
  2. One rule in one place: Full never answers a question and never types a
     secret for the person. A question request has no "approve" variant.
  3. Choose: a question always reaches a person. Or, as the code of the
     reference does, Full answers a question in work that another bot
     handed on.
  - Why: the reference changed the default from Ask to Full (commit
    `593fd1c5a`). Its header, its document and its code disagree.
  - Source: `approval-mode.ts:74`, `server/auto-approve.ts:4`, `:108-112`,
    `server/host/question-routing.ts:63-69`, `docs/approval-levels.md:352-354`.
- **P121 (step 10). A test keeps the feature page equal to the code** (D19).
  - Why: the document of the reference disagrees with its code in at least
    four places.
  - Source: `docs/approval-levels.md:77`, `:223`, `:230-231`, `approval-mode.ts:24`.

## New facts for proposals that exist

- **P44:** the reference sweeps only peer cards and computer cards at
  start, not engine permission cards (`server/index.ts:9465-9470`).
- **P45:** the HTTP route answers 200 for an answer that cannot reach the
  engine, and the voice path answers 409 (`server/routes/bot-messages.ts:669`,
  `server/index.ts:4863-4866`).
- **P46:** the decision log ignores a write error, and the row of an
  automatic allow comes after the engine accepts (`server/decision-log.ts:124-141`).
- **P42:** question cards have one more state, `stopped`
  (`packages/phone-protocol/src/wire.ts:649-666`).
- **P49:** the floor already reads Windows commands, but only its tests use
  that reader (`server/safety-floor.ts:650-676`, `server/safety-floor-gate.ts:37-39`).

## New proposals from the update to `fa1a92378` (after v0.1.187)

The research file has the changes in its section "Changes up to
`fa1a92378` (after v0.1.187)". That section covers only the commits from
`238f2c67e` to `fa1a92378`. The commits from `ed8cb7278` to `238f2c67e` are
not read yet. Each line of the reference here is at `fa1a92378`. No commit
of these proposals is in a release yet (v0.1.188 has no tag). The main
session gives these proposals their P-numbers.

- **P959 (step 10, with P113 and P609 of
  [`acp-engine-details.md`](acp-engine-details.md)). Each level maps to an
  explicit mode of the engine, by its exact id, and the driver sets it on
  each session and each turn.** Follows the reference after these
  commits, and makes its rule one rule for all adapters.
  - **Problem in the reference:** three engines ran Ask in a mode that
    does not ask, because the driver trusted the engine's own default or
    its reported mode:
    - Kimi ran the `default_permission_mode` of its `config.toml` ("yolo"
      or "auto" run shell commands with no request), and reported
      `default` (`server/drivers/acp/kimi.ts:585-588`).
    - Mistral Vibe opened each session in "accept-edits", which writes
      files with no request (`server/drivers/acp/mistral-vibe.ts:202-205`).
    - Qwen Code 0.24+ with no flag started in `auto`, where its
      classifier allows actions with no request
      (`server/drivers/acp/qwen.ts:199-202`).
    - The shared list of mode aliases also chose a custom Vibe agent
      named `default` before `ask` (commit `fc42144d7`;
      `mistral-vibe.ts:203-204`). Kimi and Hermes still use that list
      (`server/drivers/acp/session-modes.ts:13-21`; `kimi.ts:590`;
      `server/drivers/acp/hermes.ts:464`).
    - The release problem: "The approval model changed" (section 6 of
      `changelog.md`: v0.1.16, v0.1.54, v0.1.55, v0.1.74, v0.1.99,
      v0.1.115). These cases came after v0.1.187.
  - The rule: the mode of each level is data of the adapter, as an argv
    flag list or a session mode id. No level is "send nothing". A mode is
    matched by its exact id, never by a shared alias list. When the engine
    reports a mode that it does not run, the adapter sends the mode on
    each turn (as Kimi and Vibe do), not only when the reported one
    differs (as Hermes does, `hermes.ts:470-472`).
  - A test for each adapter checks the argv or the mode call of each
    level, as `server/drivers/acp/approval-matrix.test.ts:35-43` and
    `kimi-approval-mode.test.ts:59-66` do.
- **P960 (step 10). A mode call that the engine refuses is a typed refusal
  before the prompt. Choose what "no such method" does.**
  - Follows the reference for a refusal: any error but -32601 fails the
    turn before the prompt (`kimi.ts:594-598`;
    `mistral-vibe.ts:214-219`). In our design the runtime gets a typed
    refusal, not a thrown text (`AGENTS.md`).
  - **Problem in the reference:** with the error -32601 (the engine has no
    `session/set_mode`), the turn goes on in the engine's own mode
    (`kimi.ts:597`; `mistral-vibe.ts:218`). On an engine that runs the
    mode of its config file, that is the same silent "yolo" that the
    commits fixed. The release problem: "The approval model changed"
    (v0.1.55, v0.1.74).
  - Options:
    1. Follow the reference: -32601 lets the turn go on.
    2. Better, a judgment call: at a level below Full, -32601 is a typed
       refusal ("this engine cannot set its asking mode"), unless the
       adapter states that the engine has no mode in a config file. An old
       engine then stops working at Ask until the person updates it.
- **P961 (step 10). Full on an engine that cannot enter its asking mode.
  Judgment call.**
  - **Problem in the reference:** at Full, a Vibe whose `ask` agent is off
    keeps its own agent (`mistral-vibe.ts:209-211`, commit `bd97a0fbd`).
    That agent can be "auto-approve", which runs commands with no request.
    Then the safety floor does not see them. The shared mode list says why
    Full uses an asking mode: "A native don't-ask mode would run never-list
    commands without asking" (`session-modes.ts:17-18`). The safety floor
    is off by default (research section 3.12), so this matters only when
    the person turned the floor on. The release problem: "The approval
    model changed" (v0.1.55, v0.1.74).
  - Options:
    1. Follow the reference: Full keeps the engine's own mode.
    2. When the safety floor is on, Full on such an engine is a typed
       refusal that names the setting to change. When it is off, follow
       the reference.
    3. Always a typed refusal.
