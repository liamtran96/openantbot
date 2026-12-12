# Plan: The approval levels

The proposals from the research file
[`../research/features/approval-levels.md`](../research/features/approval-levels.md)
(batch 4, reference commit `ed8cb7278`; updated on 2026-11-30 with the
commits from `238f2c67e` to `fa1a92378`, and the commits from `ed8cb7278`
to `238f2c67e` are not read; updated on 2026-12-02 to `54a74441f`, the
tag v0.1.190, with the commits from `fa1a92378` to `54a74441f`; updated on
2026-12-03 to `eb9059671`, the tag v0.1.193, with the commits from
`b73c43d5e` to `eb9059671`, and the range `54a74441f..b73c43d5e` is not
read). The lines
of `server/index.ts`, `server/auto-approve.ts` and
`server/drivers/acp/mistral-vibe.ts` in this file are at `54a74441f`. The
steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- Updated on 2026-12-05 to commit `26a102f16`, the tag
  v0.1.195. Only what the range `eb9059671..26a102f16` changes was updated.
  The section "New proposals from the update to `26a102f16` (v0.1.195)"
  has P1503 and P1504.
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
  - Source: `server/index.ts:4746-4821`, `:6424-6573`, `server/auto-approve.ts:97-128`.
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
    `server/index.ts:6437-6442`). The release problem: "The approval model
    changed" (v0.1.55, v0.1.109).
  - Kind: better than the reference, which decides in about six places.
    This is the proposal of the last row of section 7 of
    [`changelog.md`](../research/changelog.md).
  - Source: `server/auto-approve.ts:97-128`, `server/index.ts:6439-6457`,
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
    `src/lib/approval-mode-options.ts:50-83`, `server/index.ts:1071-1074`.
  - Related: P57.
  - **Deferred on 2026-12-12 to step 10. D28 puts no capability field in step 3 (D22).**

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
    (`server/index.ts:6283-6285`, `:6511-6514`). The release problem: "State
    lost at a restart or a crash" (v0.1.115, v0.1.120).
  - Kind: better than the reference, which sends the event first.
  - Source: `server/index.ts:6296-6300`, `:6526`.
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
  - Source: `server/routes/bot-patch.ts:538-578`, `server/index.ts:3061-3062`,
    `electron/approval-trusted-mode.cjs:49-124`.
- **P118 (step 10). A choice: are questions (`ask_user`, the question card)
  in step 10 or later?** A question uses the same path, but it has words as
  its answer and other UI.
  - Source: `packages/phone-protocol/src/ask-question.ts:11-18`,
    `server/host/ask-cards.ts:164-183`.
  - New fact (update to `54a74441f`): the question guard is part of the
    level path, not only of the question card. `autoVerdict` reads a
    question tool by its bare name past any MCP prefix, before Full
    (`server/auto-approve.ts:63-65`, `:73-75`, `:113-117`). Before
    `64bdbcdf4` (in v0.1.190), Full answered
    `mcp__<server_with_underscore>__ask_user` with no card. So step 10
    needs at least the guard, also when the question card waits for a
    later step. `ask-question.ts` and `ask-cards.ts` have no diff from
    `fa1a92378` to `54a74441f`.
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
  - Source: `approval-mode.ts:74`, `server/auto-approve.ts:4`, `:113-117`,
    `server/host/question-routing.ts:63-69`, `docs/approval-levels.md:352-354`.
- **P121 (step 10). A test keeps the feature page equal to the code** (D19).
  - Why: the document of the reference disagrees with its code in at least
    four places.
  - Source: `docs/approval-levels.md:77`, `:223`, `:230-231`, `approval-mode.ts:24`.

## New facts for proposals that exist

- **P44:** the reference sweeps only peer cards and computer cards at
  start, not engine permission cards (`server/index.ts:9428-9433`).
- **P45:** the HTTP route answers 200 for an answer that cannot reach the
  engine, and the voice path answers 409 (`server/routes/bot-messages.ts:669`,
  `server/index.ts:4866-4869`).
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
not read yet. Each line of the reference here is at `fa1a92378`, except
the lines of `mistral-vibe.ts`, which are at `54a74441f`. No commit
of these proposals is in a release yet (v0.1.188 has no tag). Note of
2026-12-02: these commits are now in the tag v0.1.190. The main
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
      files with no request (`server/drivers/acp/mistral-vibe.ts:205-208`).
    - Qwen Code 0.24+ with no flag started in `auto`, where its
      classifier allows actions with no request
      (`server/drivers/acp/qwen.ts:199-202`).
    - The shared list of mode aliases also chose a custom Vibe agent
      named `default` before `ask` (commit `fc42144d7`;
      `mistral-vibe.ts:206-207`). Kimi and Hermes still use that list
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
    `mistral-vibe.ts:217-222`). In our design the runtime gets a typed
    refusal, not a thrown text (`AGENTS.md`).
  - **Problem in the reference:** with the error -32601 (the engine has no
    `session/set_mode`), the turn goes on in the engine's own mode
    (`kimi.ts:597`; `mistral-vibe.ts:221`). On an engine that runs the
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
    keeps its own agent (`mistral-vibe.ts:212-214`, commit `bd97a0fbd`).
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

## New proposals from the update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". Each line of the reference here is at
`54a74441f`. The commits from `fa1a92378` to `54a74441f` are first in the
tag v0.1.190 (v0.1.188 and v0.1.189 have no tag). The commits from
`ed8cb7278` to `238f2c67e` are not read yet: they belong to the catch-up
batch. The main session gives these proposals their P-numbers.

- **P1186 (step 10, `bot-core`). A lower level stops and closes the
  approvals of each running turn of the bot.** When the person moves a
  bot from Full or Custom to Ask while it works, the runtime reads each
  running turn of the bot from its own turn rows: each thread, each room
  thread and each routine run. It stops each one and closes its open
  cards, in one transaction with the new level.
  - Follows the reference at `54a74441f`:
    the server stores Ask first (`server/index.ts:3436`), and
    `stopBotForEmergencyApprovalDowngrade` then stops each room turn of the
    bot and runs `closeOpenApprovals` on each room
    thread (`:8599-8633`, `:8619-8629`).
  - The problem that the reference fixed in v0.1.190: commit `8c0b3a33d`
    lets one bot run turns in more than one room thread at the same time
    (`roomTurnBlocked`, `:4150-4153`). The old lookup gave the first room
    turn only, so without the fix a downgrade would leave the other room
    threads running at Full. The reference still has the lookup of one
    turn (`activeGroupTurnForBot`, `:4433`), and the bot PATCH route gets
    it (`:11961`). Whether an approval path still uses it is not
    verified.
  - The release problem: "'Busy' and races between bots" (section 5 of
    `../research/changelog.md`). No release note names this case.
- **P1191 (steps 10 and 14, the Codex adapter). "The host is the
  sandbox" is an input of the level mapping of Codex.** When the bot box
  (step 14) runs the engine and refuses the mount calls of the sandbox of
  Codex, the adapter asks Codex for its `externalSandbox` turn policy. At
  Ask it uses the strictest asking policy of Codex, `untrusted`. Full does
  not change.
  - Follows the reference: `namedApprovalParams(mode, boxed)`
    (`server/drivers/codex-approval-config.ts:61-82`; the policy at `:76`,
    the turn sandbox at `:80`), with `boxed` true when the bot box has a
    seccomp filter (`server/drivers/codex-mcp-mount.ts:44-47`).
  - The problem that the reference fixed in v0.1.190 (commit
    `512d24d38`): in the box, the bubblewrap of Codex failed each command
    with "bwrap: Failed to make / slave: Operation not permitted" (from
    the commit text). The release problem: "Sign-in to an engine, and
    engine CLIs that change".
  - The adapter states the mapping as data, as P959 asks, so a test can
    check each level with and without the box.
- **P1194 (step 10, the Codex adapter). A turn with `externalSandbox`
  starts only when Codex confirms that policy.** Judgment call.
  - **Problem in the reference:** for an `externalSandbox` turn,
    `withResolvedSandbox` checks only that the thread resolved
    `workspace-write`. It does not compare the sandbox of the turn with
    what Codex reports, and it returns the parameters with no change
    (`server/drivers/codex-approval-config.ts:84-97`, `:91-96`). So a
    Codex that ignores the turn policy is not caught. No release problem
    of section 5 names this. The nearest theme is "A secret or an access
    right in the wrong place", so the author can keep the reference.
  - Ours: when Codex does not report the requested turn policy, the turn
    is a typed refusal before the prompt, as for the sandbox of the thread
    (`:93-95`). Whether Codex reports the policy of a turn is not
    verified.

**New facts for proposals that exist:**

- **P118.** See the new fact under P118 above (the question guard of the
  level path, `server/auto-approve.ts:113-117`).
- **P120.** Point 2 ("Full never answers a question") follows the
  reference at `54a74441f` for each MCP prefix whose server name has `_`
  (`server/auto-approve.ts:74`, `:113-117`). A server name that holds
  `__` still hides the tool. P972 of [`approval-cards.md`](approval-cards.md)
  proposes one parser.
- **P119.** The emergency downgrade now covers each room thread of the bot
  (`server/index.ts:8619-8629`). At `ed8cb7278` a lower level through the
  HTTP route did not stop the turn (research section 3.9). The route file
  `server/routes/bot-patch.ts` changes in the range and was not read
  again.
- **P959.** Mistral Vibe 3.1.2: the mode handling does not change at
  `54a74441f`. The header says it was "re-checked against 3.1.2 on
  2026-11-30" (`server/drivers/acp/mistral-vibe.ts:2`).

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`. The range `54a74441f..b73c43d5e` is not read yet for this
feature. P1298 to
P1305 are in [`custom-mcp-servers.md`](custom-mcp-servers.md), and P1306 is in
[`approval-cards.md`](approval-cards.md).

- **P1307 (step 10, `bot-core`, the decision function, with P120). A form
  that an MCP server asks for always reaches a person.** The request type
  has a flag "only a person answers". A form of an MCP server sets it. No
  level, no teammate and no Chief answers such a card. The decision
  function reads the flag, so one rule covers each path.
  - **Problem in the reference:** the commit says "Full access still never
    answers it: only the person does." (`fae1b3d895`, v0.1.193). The
    Claude card has `requiresExplicitApproval: true`
    (`server/drivers/claude-elicitation.ts:88-89`). But each question card
    goes through `questionRouting.notAsked` (`server/index.ts:6434-6435`).
    At Full, in work that another bot handed on, it answers with "Not
    asked: ..." and reads only the level and the text of the question
    (`server/host/question-routing.ts:63-69`). For a form with one
    question, a flat text becomes the answer
    (`packages/phone-protocol/src/ask-question.ts:401-403`). So the server
    can get the "Not asked" text as the value of a form field (derived, not
    run). The release problems: "A secret or an access right in the wrong
    place" and "The approval model changed" (section 5 of
    `../research/changelog.md`). Research section 8 point 14 already names
    two rules for questions.
  - Done when: a test at Full, in handed-on work, opens a one-field form
    and shows that the card waits for the person.
- **P1308 (steps 10 and 16, `bot-engine`). An MCP form becomes a question
  card.** When an MCP server asks for a form, the adapter shows a question
  card for a flat schema: string, number, integer, boolean and string enum
  fields, at most the question limit. It declines a nested shape, a field
  whose name or format looks like a secret, a `writeOnly` field, a limit
  that the card cannot check and an unsafe pattern. The person can decline
  the card. An answer that does not fit the schema is sent as a refusal,
  never as a partial accept. A URL form is declined with a notice.
  - Follows the reference (change 8, "Fixes #5367"):
    `server/drivers/mcp-elicitation-form.ts:9`, `:33-37`, `:40-60`,
    `:67-121`, `:155-171`, `:177-211`;
    `server/drivers/claude-elicitation.ts:56-91`, `:109-131`;
    `server/request-card.ts:24`. Before, each form was declined, so a
    server tool that needed a form failed. No release problem of section 5
    names this.
  - The decline is a typed answer of the `Driver` trait, so each adapter
    maps it in one place.

**New facts for proposals that exist:**

- **P120.** Point 3 is the same choice for an MCP form. If the author
  chooses the reference's rule for questions, P1307 still keeps a form from
  that rule (derived: the reference answers it in handed-on work at Full).
- **Rule 5 of `autoVerdict`.** A remembered MCP tool now also allows a
  generic ACP request that names the tool only in its summary (change 7;
  `server/index.ts:6441-6452`). P1306 of
  [`approval-cards.md`](approval-cards.md) proposes a key from the request
  fields only.

**Corrections of our documents.** The research file corrects section 3.4
rule 5 and section 3.11 point 4 (see its section "Changes up to
`eb9059671`").

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)", changes 9 to 12. Each line of the reference here
is at `26a102f16`. The main session gives the P-numbers.

- **P1503 (step 10, `bot-core`, the level rule, with P114). A thread that
  goes back to the model of its bot never gets a wider level than its own.**
  When the own level of the thread does not exist on the engine of the bot,
  the thread takes the widest level that the engine has and that is within
  its own level (`Ord` of P114). With no such level, it takes Ask. The
  thread keeps its own grants. A wider level needs a person.
  - **Problem in the reference:** since v0.1.194 the thread takes the
    level of the bot, with no compare of the two levels
    (`packages/phone-protocol/src/approval-mode.ts:119-126`;
    `server/store.ts:2069`; commit `36b4e3337b`). `levelWithin` exists
    (`approval-mode.ts:10-11`) but is not called. So a thread at Edits on
    Claude, whose bot is at Full on Codex, comes back at Full. The path
    `healThreadModel` does this with no person, when the model of the thread
    is not available (`server/index.ts:2678-2687`). The thread also takes
    the `alwaysAllow` of the bot (`approval-mode.ts:125`). Derived, not
    run: the test covers only Custom to Full
    (`server/thread-model.test.ts`). The release problem: "The approval
    model changed" (section 5 of `../research/changelog.md`; v0.1.109
    "Bots start with Full access, on every engine", and v0.1.194 for this
    change).
  - Options:
    - (a) Follow the reference: the level of the bot, where its engine has
      it.
    - (b) This proposal: the narrower supported level, else Ask.
  - Done when: a test moves a thread at Edits back to a bot at Full on an
    engine with no Edits, and the thread is at Ask.
- **P1504 (steps 3 and 10, `bot-engine`, with P113 and P961). A driver
  states if it raises approval requests. An engine that raises none does
  not offer Ask.** The capability is a field of the driver, not a list of
  names. On such an engine the picker offers only the levels that the
  engine can keep. Ask on it is a typed refusal that says why. Local
  computer control reads the same capability.
  - **Problem in the reference:** the SDK coding engine raises no approval
    requests (`server/drivers/grok-build/driver.ts:62-66`, `:170-171` at
    `68e42e6e61`; commit `b9f47c2692`, v0.1.194). Ask and Auto start the same bridge,
    with the reviewer of the SDK on (`driver.ts:64-65`;
    `server/drivers/acp/core.ts:860` at `68e42e6e61`). On Windows, Ask also has no
    sandbox (`driver.ts:65`). But `supportsApprovalMode` still offers Ask
    (`approval-mode.ts:22-26`). So a person who picks Ask gets no card, and
    the safety floor sees no request (derived, not run). The reference knows
    the gap: it lets the engine control the local computer at Full access
    only, because "nothing could ask the person" (`driver.ts:170-171`;
    `server/contracts.ts:302-304`; `server/local-routing.ts:16-19`; commit
    `b1eed9b1cb`, v0.1.196). The
    only list that names the engine is the list of reviewers
    (`approval-mode.ts:45`). The release problem: "The approval model
    changed" (section 5 of `../research/changelog.md`; v0.1.55, v0.1.74,
    and v0.1.194 for this engine).
  - Options:
    1. Follow the reference: Ask on such an engine means "the reviewer of
       the engine decides".
    2. This proposal: the capability, and no Ask on such an engine.
    3. The capability, and Ask stays, with a line on the picker that says
       that the engine decides alone.
  - Done when: a fake driver without the capability refuses a turn at Ask
    with a typed refusal.

## New facts at `26a102f16` for proposals that exist

- **P115.** The fail-closed points of Claude are now in
  `server/drivers/claude-asks.ts`: a late ask (`:51`), the 15-minute deny
  (`:46`, `:62`), the withdrawn call (`:61`) and the drain (`:69-91`). The
  proxy `server/permission-proxy.ts` and its test are deleted, so the source
  line of P115 names files that are gone. The case "the broker dies" no
  longer exists. The proposal stays.
- **P119.** The Claude mode is still an option of the query when it starts
  (`server/drivers/claude.ts:676-680`, `:855-859`). Whether a changed mode
  starts a new process at `26a102f16` was not verified.
- **P113.** The removed driver kinds left the name lists
  (`approval-mode.ts:24`, `:45`), and the SDK coding engine joined the list
  of reviewers. P1504 adds one more capability to P113.
- **P1307.** It still holds. The line `server/index.ts:6434-6435` is now
  `:6427`. The card of a Claude form is at
  `server/drivers/claude-elicitation.ts:72-91` (`requiresExplicitApproval`
  at `:81`), and its answer path at `:98-112` still does not check who
  answered.
- **P120.** The release note of v0.1.195 says that Claude's questions now
  reach the person at Full (`claude.ts:814-815`). This is point 2 of P120
  for Claude.
- **The department bridge.** No level crosses a hop that only the
  department bridge allowed (`server/host/delegated-level.ts:36-46`;
  `server/host/spawn-level.ts:40`). This is a new rule for the delegated
  level of step 14. No proposal of this file is wrong after it.

**Corrections of our documents.** The research file corrects sections 3.1,
3.3, 3.6, 3.8 and 3.16 (see its section "Changes up to `26a102f16`").

## New facts at `68e42e6e61` (v0.1.198), batch 23

- **P113.** The xAI CLI engine is back (commit `9364a21d41`, v0.1.196).
  `grokAgent` is again in the `edits` list and in the list of reviewers
  (`packages/phone-protocol/src/approval-mode.ts:24`, `:45`), and in the
  host command allowlist (`server/index.ts:1071-1074`). So the fact of
  `26a102f16` that the removed kinds left the lists is true only for
  `cursorAgent`. Each list still names drivers, so P113 stays.
- **P1504.** The capability that P1504 asks for now exists in part. It
  has the value "full-access" (`server/contracts.ts:302-304`), from
  `localComputerFullAccessOnly` (`server/drivers/grok-build/driver.ts:170-171`;
  `server/drivers/acp/capabilities.ts:17`). But it gates only local
  computer control. Ask is still offered (`approval-mode.ts:22-26`).
  The ACP core refuses a turn that controls the host below Full
  (`server/drivers/acp/core.ts:861-864`).

### New proposals of batch 23

- **P1655 (steps 3 and 10, `bot-engine`, with P1504). The local computer
  capability is an enum, and each reader handles each value.** A reader
  that wants a yes or no calls one function with the level, as
  `localComputerAllowed` does.
  - **Problem in the reference:** the capability became
    `boolean | "full-access"` (commit `b1eed9b1cb`, v0.1.196). Five host
    readers use `localComputerAllowed` (`server/local-routing.ts:16-19`;
    `server/index.ts:5962`, `:6015`, `:7792`, `:9833`, `:12210`). But the
    harness list still compares with `true`
    (`server/harness/registry.ts:736`). So it reports no local computer for
    the SDK coding engine, also at Full (derived, not run). This is a
    judgment call. No problem of section 5 of
    `../research/changelog.md` names it.
  - Options:
    1. Follow the reference: a boolean field plus a separate flag.
    2. This proposal: one Rust enum, matched in full, so the compiler
       finds each reader.
  - Done when: a test of the engine list shows local control at Full
    for a fake driver with the "full access only" value.
  - Related: P1657 in docs/plan/agent-tools.md, P1601 in
    docs/plan/driver-contract.md, P1504 here. P1657 records the design of
    the reference as a decision, and P1655 adds the full enum match that
    finds the reader of the harness list. So merge P1657 into P1655.
    P1655 repeats P1601, so the author can decide P1655 and P1601 as one.

## Update to `741b0e8684` (after v0.1.198)

The research file has the changes in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`. The main session gives the P-numbers for P1720.

### New facts for the proposals that exist

- **P1655.** The reference fixed the reader that P1655 names by hand. The
  engine list now sends "full-access" to the window
  (`server/harness/registry.ts:736-739`; commit `93a473ee5d`). So the
  problem "the harness list still compares with `true`" is gone at
  `741b0e8684`. The same commit adds a second function on the same value,
  `stickyLocalBlockedByApproval` (`server/local-routing.ts:22-29`), and a
  check in `PATCH /api/bots/:id` (`server/routes/bot-patch.ts:655-675`).
  The proposal stays: the reference found the wrong reader late and
  fixed it with no help from the type. A full enum match finds each
  reader at compile time.
- **P1504.** Lines that moved: `server/drivers/grok-build/driver.ts:194-195`
  (the security comment and the flag), `:72-76` (the policy),
  `server/contracts.ts:303-305`, `server/local-routing.ts:17-20`. New
  fact: below Full, a sticky "This computer" on such an engine is
  skipped, and the turn takes the Auto path of places
  (`server/index.ts:8013-8016`). Ask is still offered
  (`packages/phone-protocol/src/approval-mode.ts:22-26`).
- **P115.** One more fail-closed point of Claude: an ask whose signal is
  already aborted gets the "ended" answer at once, with no card
  (`server/drivers/claude-asks.ts:51`; commit `b31aa2c54f`). Before, the
  abort listener was added too late and never ran (`:64`), so the card
  waited for the 15-minute timer, or until the end of the turn for a
  question. The reference now does what P115 asks for this case.

### New proposals

- **P1720 (steps 10 and 14, `bot-core`, with P1655). A place that the
  level does not allow is a typed state that the person sees, the same on
  each turn path.** One function of the runtime takes the engine
  capability, the level of the turn (the own level of the thread when it
  has one) and the source of the place. It gives one of: use the place,
  use the Auto path and tell the person why, or refuse with a typed
  reason. The direct turn, the room turn and the bot settings route call
  it. When a change of level makes a stored place not allowed, the
  runtime writes the change and its event in one transaction, and the
  window shows a line that says so.
  - **Problem in the reference:** commit `93a473ee5d` adds the rule in
    three places, and they differ.
    - The direct turn skips a sticky "This computer" in silence and takes
      the Auto path (`server/index.ts:8013-8016`).
    - The room turn calls the same check with no place source
      (`index.ts:9831`), so a place that the person pinned is skipped too.
      The room branch has no Auto path, so the turn runs with no computer
      (derived, not run).
    - `PATCH /api/bots/:id` clears the stored place with the level of the
      bot only (`server/routes/bot-patch.ts:655-669`). The turn uses the
      level of the thread (`approvalModeForTurn`, `index.ts:8013`), so a
      thread below Full on a bot at Full keeps the place stored and skips
      it at each turn.
    - No event and no line tell the person that the place was skipped or
      cleared.
    The release problem: "The approval model changed" (section 5 of
    `../research/changelog.md`). A level now also decides the place.
  - Options:
    1. Follow the reference: skip in silence at the turn, clear at the
       route.
    2. This proposal: one function, one typed result, a line for the
       person.
  - Done when: a test with a fake driver with the "full access only"
    value runs a direct turn and a room turn below Full with a stored
    "This computer". Both get the same typed result, and the event log
    has the line for the person.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the changes in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. This update has no new proposal here. P1753 in
[`approval-cards.md`](approval-cards.md) covers the new rule for a deny.

### New facts for the proposals that exist

- **P1720.** No change of the rule. The lines moved: the direct turn
  skip `server/index.ts:8013-8016` is now one line, `:8012`. The room
  turn skip `:9831` is now `:9830`, still with no place source.
- **P1504.** The sticky skip below Full is now at `server/index.ts:8012`.
  Ask is still offered (`packages/phone-protocol/src/approval-mode.ts:22-26`).
- **P1503.** It still holds. `followBotModel` takes the level of the bot
  on its engine, else Ask (`server/store.ts:2061-2080`, `:2069`).
  `botLevelOnItsEngine` checks that the engine has the level, but it does
  not compare it with the own level of the thread
  (`approval-mode.ts:119-126`).
- **P112.** The chat gate now uses the source of an answer: a deny with
  the source "user" counts as a gate refusal, like a safety floor block
  (`server/drivers/openai-chat.ts:849`; commit `9ad7c8677e`). This is one
  more place that reads the result of a decision on its own.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The main session gives the P-number for P1794.

### New facts for the proposals that exist

- **P117.** A second client can now raise a bot to Full. The owner's
  paired phone may send `approvalMode` and `acknowledgeLocalAuto`
  (`server/request-auth.ts:678-687`, `server/routes/bot-patch.ts:131-135`,
  commit `372ee8c9fb`). A move to or from Custom still needs the
  packaged desktop app (`bot-patch.ts:614-623`). The comment on Auto with
  "This computer" still says that only the desktop's warning dialog sends
  `acknowledgeLocalAuto` (`:643-644`), but that field is now on the
  phone's list. P117 still holds, and the reference moves away from it.
  A raise to Full also leaves no record: the route's list of changes
  that loosen a bot has no `approvalMode` (`bot-patch.ts:714-741`), so
  no console warning and no 409 apply to it (`:743-750`), and the route
  writes no decision row. This holds for each client, the phone
  included. The server reads the phone as the owner
  (`server/request-auth.ts:870`, `:92-94`, derived, not run).
- **P120 and the reach of Full.** Since v0.1.199, `attach_file` at Full
  reads any readable file outside the bot's folders on an unboxed
  self-hosted install (`server/index.ts:1807`, `:10919`, `:13011`,
  `server/bot-attachment.ts:73-77`, `:322-332`, commit `00ad8bb789`). The
  reach is checked again before the file is published
  (`index.ts:13014-13015`). If we copy it, the list of what Full gives
  must name it.
- **P1720 and P1504.** No change of the rule. The direct turn skip
  `server/index.ts:8012` is now `:8001`. The room turn skip `:9830` is now
  `:9826`.
- **P1503.** It still holds. `followBotModel` is now
  `server/store.ts:2055-2074` (commit `fc7eb31a5b`). A routine model now
  ignores a grant that is only for the bot's main thread
  (`server/routine-input.ts:29-32`, commit `cb448ef3c0`). So the
  reference now separates "the bot's own level" from "the main thread's
  grant" in one more place.
- **P112.** `chat-tool-approval.ts` and `openai-chat.ts` have no commit in
  the range.
- **P120 and the reach of Full (2).** Full access now also lets a bot add
  a routine script, or change its code or args, with no card
  (`server/routine-requests.ts:984-988`, commits `8f23bf6eab`,
  `01b5742ee3`). Full is the level of the asking conversation, also for a
  routine of a teammate (`server/index.ts:3043-3044`, `:3052-3053`,
  `server/direct-apply.ts:44`). The list of what Full gives must name it
  too.
- **P1794.** A level can now travel from a webhook's turn. A teammate
  thread that gets a Chief's Full that way can add a routine script with
  no card (derived, not run).

### New proposals

- **P1794 (steps 10 and 14, `bot-core`, the delegated level, with
  P120). Work that an outside event started never hands a level down,
  on every install, and a conversation that holds outside text says so
  in its record.**
  - **Problem in the reference:** since `fc917b752e` (v0.1.201) the
    lineage keeps no mark on a conversation. The new header: "The
    conversation keeps no mark: a person's own line there runs at their
    own level, whatever the event left in it"
    (`server/host/outside-lineage.ts:1-6`). The removed comment gave the
    reason for the old rule: "its engine reads those words as context,
    whoever typed last". Also, `handsNoLevel` is now always false off a
    Cloud (`outside-lineage.ts:86`, `:136`). Before, the mark held
    off a Cloud too, and "the record only stops a level travelling". The
    delegated level of a Chief reads `handsNoLevel`
    (`server/host/delegated-level.ts:51`). So on a desktop, work that a
    webhook's turn hands to a teammate can take the level of a Chief
    (derived from the code, not run). The runtime record takes a Chief's
    level only for a person's or a routine's origin
    (`server/runtime/level.ts:31-32`), but `apply` saves the level on the
    thread with no such check (`delegated-level.ts:63-69`). The release problems: "A secret
    or an access right in the wrong place" and "The approval model
    changed" (section 5 of `../research/changelog.md`). The rule also
    went one way in v0.1.196 (a mark for good, in one save, commit
    `5ccd26e9ad`) and the other way in v0.1.201: the theme "A feature
    added, then removed or reversed".
  - Reason: a level that came from a person must not reach work that
    words from outside started. A record of where text came from is
    data in the store. The runtime can test it, and it does not end when
    a turn ends.
  - Options:
    1. Follow the reference: confinement holds for the turn of the event
       on a Team Cloud only. A level travels from a webhook's turn on a
       desktop.
    2. This proposal: the runtime stores an `outside_content` flag on a
       conversation in the transaction that writes the outside text. A
       hand-off from a conversation with the flag carries no level. A
       person's own turn there keeps the person's level, as in the
       reference, and the window shows the flag.
    3. The old reference: the flag confines each later turn too.
  - Files of the reference: `server/host/outside-lineage.ts` (161 lines),
    `server/host/delegated-level.ts:45-60`, `server/index.ts:3026-3034`,
    `:3057`, the diff of `fc917b752e` for the removed `mark` and
    `settle`.
  - Done when: a test with a fake driver and an in-memory store runs a
    turn that an outside event starts, hands work from it to a teammate
    under a Chief at Full, and the teammate keeps its own level. The
    event log has the flag on the conversation.
