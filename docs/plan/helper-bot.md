# Plan: The helper bot and the helper model

The proposals from the research file
[`../research/features/helper-bot.md`](../research/features/helper-bot.md)
(batch 12, reference commit `42f86aefd`). The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project. `<HELPER>` is the default name of the helper bot,
and `OMB_<HELPER>` is the reference setting with that name in it.

- **Steps:** the helper bot has no step. P638 adds a new step after step
  15, with P640 and P643. P636 and P637 go to step 15 with P209, and P637
  also changes step 3. P639 goes to the cap step of P381. P642 is later.
  P1178 (the update to v0.1.190) goes to the step of P209, with P641.
- **State:** all open. Decide P637 first: it changes the request type of a
  background call, which step 3 makes. Then decide P638, because it says
  if we have a helper bot at all.
- **Update of 2026-12-05:** updated on 2026-12-05 to commit `26a102f16`,
  the tag v0.1.195. The update covers only the range
  `eb9059671..26a102f16`. It has no new proposal. New facts are at the end
  of this file.
- **Check of 2026-12-07 (batch 23):** the notes of batch 20 were checked
  at commit `68e42e6e61`, the tag v0.1.198. There is no new proposal. The
  lines that moved are in the section "Lines at `68e42e6e61` (batch 23)"
  at the end of this file.
- **Update of 2026-12-12 (batch 26):** the research file has the section
  "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". No core file of
  the helper bot changed. One new proposal, P1885 (a one-shot call sends
  only our own short system prompt). The new facts are in the section
  "Update to `3597bf62b6` (v0.1.200 and v0.1.201)" at the end.
- **Update of 2026-12-09 (batch 25):** the research file has the section
  "Changes up to `551b3a887f` (v0.1.199 and after)". No core file of the
  feature changed. There is no new proposal. The new facts are in the
  section "Update to `551b3a887f` (v0.1.199 and after)" at the end of this
  file.
- **The main finding:** the helper bot and the helper model are two parts
  with no relation in the code (`server/side-jobs.ts` does not read
  `defaultBot`).
  - The **helper bot** is a normal bot record with the mark `defaultBot`.
    The server makes it once for each place and each member of a Team
    Cloud. On a new installation it is the first bot and the Chief of
    Staff (`server/store.ts:2249-2253`). It can be renamed, recoloured and
    hidden, never deleted
    (`packages/phone-protocol/src/default-bot.ts:4-5`).
  - The **helper model** writes the **side jobs**: small model calls
    outside a turn, such as summaries, memory upkeep and skill review. A
    side job runs on the bot's own engine when that engine has a one-shot
    text call. A person can name one other engine in `config.json` as
    `helper` for the bots whose engine has no such call. It is off by
    default, and each bot has a switch `helperModel`
    (`server/side-jobs.ts:1-2`).

## Proposals

- **P636 (plan, step 15 with P209, `bot-core`). Titles use the background
  service, on the bot's own engine only, and they book usage.** A thread
  title goes through the same background service as the side jobs. It runs
  only on the bot's own engine, never on the helper model. It books one
  usage row, and the cap gate checks it.
  - **Problem in the reference:** a title passes no usage callback
    (`server/thread-title-generate.ts:32`). A search for `onUsage` in
    `server/` (not the tests) finds it only in `server/side-jobs.ts:178`,
    `:192`, `:241`. So each title on a paid engine is spent and never
    counted. The title gate has no usage-cap check
    (`server/index.ts:7381-7393`), but the docs of the reference say that
    caps stop titles (`docs/usage-caps.md:55-56`). The release problem:
    "Usage and cost numbers corrected" (v0.1.90, v0.1.178).
  - Why: follows the reference, which keeps titles on the own engine for
    privacy: "On the bot's own engine, which already saw the requests, so
    nothing new reaches OpenAI" (`server/index.ts:12292`). Better than the
    reference: one path, so a title books and is capped like each other
    background call.
  - Options:
    - a. Titles go through the background service (this proposal).
    - b. Titles keep their own path, and only add a usage callback and the
      usage-cap check.
    - c. Follow the reference: no booking.
  - Must keep: a title never uses the helper model. A bot whose engine has
    no one-shot call gets no generated title, as in the reference
    (`server/index.ts:7384`).
  - Source: `server/thread-title-generate.ts:5-6`, `:14-45`;
    `server/index.ts:7381-7393`, `:7520`, `:10725`, `:3845`, `:12292`;
    `server/routes/tasks.ts:424-447`; `docs/usage-caps.md:55-56`.
  - **v0.1.190 (2026-12-02 note):** the reference fixed the problem line
    above. A title is the side job `thread-title`, it books one row, and
    the gate checks the caps of its bot (`server/side-jobs.ts:44`,
    `:177-179`, `:189`; `server/index.ts:7383-7394`, `:7387` at
    `54a74441f`). So option a now follows the reference, and option c
    ("no booking") no longer describes the reference. Two parts of this
    proposal are now differences from the reference, and the author
    decides them:
    - "Must keep: a title never uses the helper model." The reference now
      lets the helper write a title for a bot whose engine has no
      `generateText` (`server/side-jobs.ts:350-355`), and the old refusal
      at `server/index.ts:7384` is gone. Follow the reference, or keep
      titles off the helper. If titles may use the helper, P641 lists
      eight jobs, not seven. Problem in the reference: the helper now
      also reads the first request and the first reply of each thread of
      such a bot, and the docs still name three jobs
      (`docs/memory.md:268-273` at `54a74441f`). The release problem: "A
      secret or an access right in the wrong place". This is a judgment
      call that goes with P641: when P641 shows each job, the person can
      see that titles are one of them.
    - The model of a title on the own engine. The reference now uses the
      model of the conversation with no small-model fallback
      (`server/side-jobs.ts:348`). Before, Claude used its small model
      (`server/drivers/claude.ts:1782`). Option a: follow the reference
      (the model of the conversation). Option b: the quick model of the
      engine, with the fallback of P209. Problem in the reference: a
      title on a Claude bot that runs a large model costs as much for
      each token as a turn of that model. The release problem: none. This
      is a judgment call, close to "Usage and cost numbers corrected".
    - Follow the reference also in this: a title waits for the first reply
      and uses it, or the request alone after 30 s
      (`server/host/thread-titles.ts:4`, `:31-58`). A confined thread
      (a guest, the Bot API, a link, a spoken turn, a live call) stays on
      the own engine (`server/index.ts:7389-7392`).
    - New sources: `server/side-jobs.ts:307-356`;
      `server/index.ts:7383-7394`, `:7524-7532`, `:10702-10707`, `:3850`,
      `:12263-12269`; `server/routes/tasks.ts:433-459`;
      `server/thread-title-generate.ts:6`, `:16`, `:20-33`;
      `server/host/thread-titles.ts` (all at `54a74441f`).
- **P637 (plan, step 3 and the step of P209, `bot-core`). A background call
  cannot be made without a deadline, and the wait for a slot has its own
  limit.** The request type of a background call holds a deadline. The
  deadline stops the call and kills the engine process. The wait for a slot
  has a separate limit, with a typed refusal "busy". A slot is released
  when the deadline passes, not when the engine answers.
  - **Problem in the reference:**
    - The representative and the skill burger give only `timeoutMs` and no
      signal (`server/index.ts:2762`, `:11922`). The HTTP runtime does not
      read `timeoutMs` (`server/drivers/openai-chat.ts:981-988`). So the
      10 s of the skill burger becomes the idle timer of the runtime: 180 s
      by default on the OpenAI-compatible driver
      (`server/drivers/openai-compat.ts:17-23`).
    - The skill burger waits for a slot with no limit, because a waiter
      leaves the queue only on an abort (`server/job-slots.ts:47-53`), or
      when its `onWait` callback throws (`:63-68` at `238f2c67e`).
    - A title that gave up still holds its slot until the engine call ends
      (`server/thread-title-generate.ts:12-13`).
    - The queue has 3 slots for all bots (`server/job-slots.ts:92-94` at
      `238f2c67e`), so
      three stuck calls stop the titles, memory and summaries of each bot.
    - Memory upkeep and skill review start their timer before the slot
      wait, so a full queue gives "did not answer in time" with no model
      call (`server/memory-upkeep.ts:221-243`,
      `server/skill-review.ts:476-481`).
    - The release problems: "A turn or a wait that does not end" (v0.1.132,
      v0.1.153) and "One slow or stuck part blocks the others" (v0.1.114,
      v0.1.177).
  - Why: better than the reference. It extends P209 (the timer starts after
    the slot) and P254 (each wait has a limit) to all callers. One caller of
    the reference already has the better form: the setup suggestions pause
    the timer during the slot wait (`server/setup-suggestions.ts:259-264`).
  - Options:
    - a. The deadline is a required field of the request type (this
      proposal).
    - b. A default deadline for each job kind in the service, with no field.
    - c. Follow the reference.
  - If the author accepts it, extend the D8 item "Driver contract", or the
    decision of P209: a background call is a typed request with a required
    deadline (`server/contracts.ts:608-620`, `server/job-slots.ts:47-79` at
    `238f2c67e`).
  - Source: `server/index.ts:2762`, `:11922`; `server/job-slots.ts:47-79`,
    `:92-94` (both at `238f2c67e`); `server/drivers/openai-chat.ts:257-272`, `:981`;
    `server/drivers/openai-compat.ts:17-23`;
    `server/thread-title-generate.ts:12-13`, `:24-30`;
    `server/memory-upkeep.ts:221-243`; `server/skill-review.ts:476-481`;
    `server/setup-suggestions.ts:259-264`.
  - **v0.1.190 (2026-12-02 note):** for titles, the reference now has the
    better form. The deadline of a title covers the wait for a slot, and
    a title that times out in the queue leaves it and never calls the
    engine (`server/thread-title-generate.ts:20-24`, `:33` at
    `54a74441f`). The bullet "A title that gave up still holds its slot
    until the engine call ends" stays true for a started call (`:8`). The
    other bullets do not change. Their lines at `54a74441f`: the
    representative `server/index.ts:2765`, the skill burger `:11893`, the
    text call of the HTTP runtime `server/drivers/openai-chat.ts:933-946`
    (it still does not read `timeoutMs`), `askModel`
    `server/memory-upkeep.ts:227-249`.
  - **Deferred on 2026-12-12 to the step of P209. Step 3 makes no type for a background call.**

- **P638 (plan, new step after step 15, `bot-core`, `bot-desktop`). A step
  for the helper bot.** The step makes the helper bot of the place: the
  mark `defaultBot`, the "made once" record, the adoption of an old first
  bot, the refusals of delete and archive, hide and demote, the prompt
  paragraph and the welcome card. The bot row, its mark and the "made once"
  record are written in one transaction. Its tools come from steps 12 and
  14, and the brief from step 15.
  - **Problem in the reference:** `createDefaultBot` saves the bot, then
    saves the mark with a second `patchBot`
    (`server/default-bot.ts:101-107`). Each one is a synchronous write of
    the bots file (`server/registry-store.ts:123-131`). The ledger
    `default-bot.json` is written only after the function returns
    (`server/default-bot.ts:137`). The store has a `settle` option that
    finishes a new record "before its one save" (`server/store.ts:1269-1270`,
    `:1312`), and this code does not use it. A stop between the writes can
    leave a bot with no mark and no ledger entry.
    - On a new installation, the next start adopts that bot, because it is
      named `<HELPER>` and it is the oldest bot
      (`server/default-bot.ts:78-84`).
    - On an installation with older bots, the oldest bot is not a starter,
      so the next start makes a second helper bot. No test covers this.
    - The release problems: "The same work done or delivered two times, or
      lost" (v0.1.74, v0.1.108) and "State lost at a restart or a crash"
      (v0.1.165).
  - Why: follows the reference for the behaviour. Better than the
    reference: one transaction, as `AGENTS.md` asks for each state change.
  - Options:
    - a. A new step after step 15 (this proposal).
    - b. Put the helper bot in the step of the bot profile (P406, after
      step 16).
    - c. No helper bot: the first bot is a plain Chief.
  - What the step follows, all from the reference:
    - One helper bot for each place, made once. A deleted one is never made
      again (`server/default-bot.ts:11-13`, `:126`).
    - When two bots have the mark, the oldest one stays (`:119-121`).
    - The first bot of a new place is the helper bot and the Chief
      (`server/store.ts:2249-2253`). On a place with a Chief, it comes
      beside the Chief (`server/default-bot.ts:128`).
    - The intro with four fixed asks (`:18`, `:39-51`), and a follow-up
      from a text table, never from a model
      (`server/helper-followup.ts:52-60`).
    - The prompt paragraph (`server/system-prompt.ts:81-87`; at `238f2c67e`
      `:81-90`, with the app map of P902).
    - Hide from the sidebar with `sidebarHidden`. A rename or a move shows
      it again (`packages/phone-protocol/src/default-bot.ts:38-48`).
  - Source: `server/default-bot.ts:98-139`; `server/store.ts:1269-1270`,
    `:1312`, `:2249-2253`; `server/registry-store.ts:123-131`;
    `server/default-bot.test.ts:35-264`.
- **P639 (plan, the cap step of P381, `bot-core`). A background call checks
  the caps of the bot that it writes for.** The cap gate gets the bot id of
  the job. A bot at its own cap gets no background call. A summary at the
  cap uses the excerpt summary and never fails the turn.
  - **Problem in the reference:** the gate of a side job gives no bot id:
    `usageCapGate.assertTurn(undefined, true)` (`server/index.ts:5054`). So
    the cap of one bot never stops its side jobs, and a bot over its own cap
    still makes background calls that are booked to it. With "person
    waiting" true, a server cap stops side jobs only when its `stops` is
    `everything` (`docs/usage-caps.md:55-56`). The release problem: none.
    This is a judgment call, close to "Usage and cost numbers corrected".
  - Why: one rule for the cost of a bot. The author can keep the reference.
  - Options:
    - a. Check the caps of the bot (this proposal).
    - b. Follow the reference: only the server caps and the spend limit.
  - Must keep: the compaction summary falls back to the excerpt summary at
    the cap (`server/compaction-summary.ts:63-64`, `:80`).
  - Source: `server/index.ts:5054`; `server/host/usage-cap-gate.ts:31-43`;
    `server/side-jobs.ts:165-169`; `docs/usage-caps.md:55-56`.
  - **v0.1.190 (2026-12-02 note):** the reference does this for titles
    only. A title gives its bot id with "person waiting" false, so each
    reached cap of the server and of the bot stops it, whatever `stops`
    says. The other side jobs still give no bot id and "person waiting"
    true (`server/side-jobs.ts:177-178`; `server/index.ts:5063`, `:7387`;
    `server/usage-caps.ts:259-261`, all at `54a74441f`). So the problem
    line is still true for all side jobs except titles, and the reference
    now has two rules for one question: the cap of a bot stops its titles
    but not its memory upkeep. This proposal gives one rule: each
    background call gives its bot id, and a table of jobs says if a
    person waits for it. The choice of the reference for titles is a data
    point for option a.
- **P640 (decision, the step of P638, `bot-core`). One check in the store
  protects the helper bot.** The store refuses delete and archive of a bot
  with the mark, with one typed refusal. Each path goes through it: the
  route, the settings tool, a team setup plan and a move. Only "demote"
  (`defaultBot: null`) clears the mark.
  - **Problem in the reference:**
    - Delete is refused in three places (`server/index.ts:8887`,
      `server/store.ts:1415-1419`, `server/team-setup-requests.ts:231`).
    - Archive is refused at the route and in the settings tool
      (`server/default-bot.ts:30`, `server/routes/bot-patch.ts:147-148`,
      `server/app-settings/registry-bots.ts:244`), but not in the store:
      `patchBot` has no check (`server/store.ts:1462-1464`).
    - The move to My Cloud copies `hidden` from the record that arrives,
      with no check of the mark (`server/cloud-send-kinds.ts:280`, `:308`).
      It is not verified that this path can archive a helper bot.
    - The release problem: none. This is a judgment call.
  - Why: less code, and a new path cannot skip the check. The author can
    keep the reference.
  - Options:
    - a. One check in the store (this proposal).
    - b. Follow the reference: checks at the route and the tools.
  - If the author accepts it: a new decision in `docs/decisions.md`
    (`server/store.ts:1415-1419`, `:1462-1464`,
    `server/default-bot.ts:20-31`, `server/cloud-send-kinds.ts:280`, `:308`).
- **P641 (decision, the step of P209). The helper setting lists each job
  that sends text to the helper, and Settings shows both switches.** The
  type of the helper setting names the jobs that it can write. The
  Settings page shows them, and each bot has a visible switch
  `helperModel`.
  - **Problem in the reference:** the docs tell the person that the helper
    reads the text of three jobs: memory upkeep, skill review and the
    summary (`docs/memory.md:266-271`, `:295-309`). The code lets it write
    seven: also the setup choices, the answer of the representative to a
    teammate, the status reply and the skill burger
    (`server/side-jobs.ts:44`, `:322-326`). No screen shows the setting or
    the switch of each bot (`docs/memory.md:290-293`, `:304-309`). No
    component of the window reads `helperModel` (only
    `src/state/store.tsx:333` and `src/lib/bot-duplicate.ts`). The release
    problem: none. This is a judgment call, close to "A secret or an access
    right in the wrong place", because text reaches a second provider.
  - Why: the person can see where the text goes. The author can keep the
    reference.
  - Options:
    - a. A list of jobs in the setting, and a Settings page (this
      proposal).
    - b. Follow the reference: the file and the API only. Our docs page
      names all seven jobs.
  - Follow the reference in all else:
    - off by default (`server/side-jobs.ts:1-2`);
    - the own engine always writes when it can (`:322-326`);
    - the setting is in the file only, and a settings request cannot set it
      (`:17-18`, `server/config.ts:402`);
    - the environment wins, and a model id that is not valid turns the
      helper off (`server/side-jobs.ts:29-40`);
    - the switch of each bot fails closed
      (`packages/phone-protocol/src/wire.ts:258-259`);
    - Duplicate sends the switch in the create request
      (`src/lib/bot-duplicate.ts:1`, `:16-26`);
    - a backup can only turn it off (`shared/team-backup.ts:146-147`).
  - If the author accepts it: a new decision in `docs/decisions.md` for the
    helper model (`server/side-jobs.ts:1-2`, `:17-44`, `:296-327`,
    `packages/phone-protocol/src/wire.ts:258-259`,
    `docs/memory.md:262-333`).
  - Source: `server/side-jobs.ts:1-2`, `:44`, `:322-326`;
    `docs/memory.md:262-333`.
  - **v0.1.190 (2026-12-02 note):** the code lets the helper write eight
    jobs now: also the thread title (`server/side-jobs.ts:44`, `:350-355`
    at `54a74441f`). The docs still name three
    (`docs/memory.md:264-335` at `54a74441f`). A second setting now sends
    text to another engine: `threadTitles.model` in `config.json`. It has
    no Settings row, but `PATCH /api/config` can set it
    (`server/config.ts:355-360`, `server/routes/config.ts:158-169`). The
    per-bot switch does not stop it: see P1178 below.
- **P642 (later, if we build decide and extract). Their calls book usage.**
  Each call of the decide and extract models books one usage row with its
  own trigger.
  - **Problem in the reference:** no code books these calls. The decider
    keeps only `inputTokens` in its own log
    (`server/decider/index.ts:323-340` at `238f2c67e`), and it imports only `monthKey`
    from the ledger (`server/decider/log.ts:7`). The extractor is built
    with no data folder, so it keeps nothing (`server/index.ts:785`). Paid
    OpenRouter and Gemini calls do not show in usage or budgets. The
    release problem: "Usage and cost numbers corrected" (v0.1.90,
    v0.1.178).
  - Why: better than the reference. It is later, because the plan has no
    decide or extract tools.
  - Source: `server/decider/index.ts:323-340` (at `238f2c67e`);
    `server/decider/log.ts:7`;
    `server/extractor/index.ts:1-4`; `server/index.ts:785`.
  - **v0.1.190 (2026-12-02 note):** a third job of the decide model,
    `turnEffort`, chooses the reasoning level of a person's direct turn.
    It is off unless `decider.jobs.turnEffort` is `true`. It waits at most
    1.5 s before the turn, and nothing books it
    (`server/decider/turn-effort.ts:7-8`, `:45-61`;
    `server/decider/index.ts:77-81`; `server/index.ts:7679`, all at
    `54a74441f`). The log row with `inputTokens` is at
    `server/decider/index.ts:339`, `:349`. If we build `turnEffort`, its
    calls book too.
- **P643 (choice, the step that adds `helperModel`). A bad value of the
  switch.** The reference reads a `"false"` or `0` that a person typed in
  `helperModel` as "never", and the bot keeps working
  (`packages/phone-protocol/src/wire.ts:258-259`). A typed `bool` field in
  our store cannot hold such a value.
  - Option a: a typed `bool`. A bad value fails the load of the record.
  - Option b: read the raw value, and map each value that is not absent or
    `true` to "never", as the reference does.

## New facts for open proposals

Each fact goes to the plan file of its proposal when the author decides it.

- **[P209](memory.md)** (background calls as a driver capability):
  - The lines moved. `server/side-jobs.ts` has 331 lines now (315 in
    `memory.md`). The raw summary is at `:307-308` (was `:291-292`). The
    switch check is at `:323`.
  - The checks by driver kind are `quickModel` at `server/side-jobs.ts:148`
    (not for the Claude driver) and `lightModelFor` at
    `server/suggested-reply/light-model.ts:49-59` (a `switch` on the driver
    kind).
  - Skill review also starts its timer before the slot wait
    (`server/skill-review.ts:476-481`). The setup suggestions pause the
    timer during the wait (`server/setup-suggestions.ts:259-264`).
  - The capability has three values, not two: a one-shot call, a slow
    one-shot call that starts an agent process (Codex, ACP), or none. The
    five jobs that someone waits on need the first
    (`server/side-jobs.ts:99-106`). Codex: "Never generateText, or titles
    and compaction would each start a Codex process"
    (`server/drivers/codex.ts:1423-1424`).
  - v0.1.190: six jobs need the first value, with `thread-title`
    (`server/side-jobs.ts:107-109` at `54a74441f`). A text call also
    takes `maxOutputTokens` and `finalTextOnly`
    (`server/contracts.ts:609-627`).
- **[P251](context.md)** (each model call books its own usage):
  - The drivers differ on a failed call. Claude books before it checks
    `is_error` (`server/drivers/claude.ts:1832-1839`). The HTTP runtime
    books before the check of the body error
    (`server/drivers/openai-chat.ts:315-330`). Codex and ACP book only when
    the call has no error (`server/drivers/codex-background-text.ts:168-176`,
    `server/drivers/acp/background-text.ts:120`). A call that timed out
    books nothing on any driver.
  - The permission review of Claude books nothing: `reviewPermission` is
    the same function as `generateText`, called with no `onUsage`
    (`server/drivers/claude.ts:1940`, `server/contracts.ts:667`).
  - Titles and the engine check book nothing (P636,
    `server/thread-title-generate.ts:32`, `server/engine-check.ts:36-65`).
    v0.1.190: titles book now (`server/side-jobs.ts:189` at `54a74441f`).
    Only the engine check books nothing.
  - A one-shot call cannot count a conversation again: each one runs in a
    new process or request with no saved session
    (`server/drivers/codex-background-text.ts:108`,
    `server/drivers/claude-background.ts:24`,
    `server/drivers/acp/background-text.ts:227`,
    `server/drivers/openai-chat.ts:985`).
- **[P323](notifications.md)** (the tools of the helper bot return a typed
  refusal): the two tools are listed only when `OMB_<HELPER>` is exactly
  `"1"` (`server/drivers/agents-catalog-profile.ts:48-63`,
  `server/chief-level.ts:30-37`). The server checks again on each call
  (`server/drivers/agents-catalog-profile.ts:5-6`). The helper bot of a
  member has them only when the member is an owner or an admin
  (`server/chief-level.ts:17-25`).
- **[P381](usage-and-budgets.md)** (the cap gate): side jobs give no bot id
  (P639, `server/index.ts:5054`). Titles skip the usage caps (P636,
  `server/index.ts:7381-7393`). v0.1.190: titles give their bot id and
  "person waiting" false, so each reached cap stops them
  (`server/index.ts:5063`, `:7387` at `54a74441f`). The other side jobs
  do not change.
- **[P247](context.md)** (the context step): the idle fold of the harness
  goes through the side job `compaction` (`server/index.ts:5186-5188`,
  `:6960`). So the helper writes it for Codex, ACP, Pi and Muse Code bots
  when the helper is set.

## Corrections to research files that are done

These go into the record pull request of batch 12, not into this plan.

- `context.md`, `memory.md`, `usage-and-budgets.md`: their line numbers of
  `server/side-jobs.ts` come from a copy with 315 lines. Now: the raw
  summary is at `:307-308`, the switch at `:323`, the list of jobs at
  `:44`, and `quickModel` at `:148`.
- `threads.md` section 3.8: the title prompt does not ask for "3 to 6
  words" now. It asks for "at most 48 characters" in the language of the
  request (`server/thread-title.ts:49`, `server/thread-title.test.ts:129`).
  A title that is made again has 30 s, not 10 s
  (`server/thread-title-generate.ts:6`). v0.1.190: each title has 30 s,
  and a live-call title has 10 s (`server/thread-title-generate.ts:6`,
  `:16` at `54a74441f`). The prompt line is at `server/thread-title.ts:51`.
  A title is now a side job, it is booked, and it waits for the first
  reply (`server/host/thread-titles.ts`).
- `usage-and-budgets.md` asked if a failed side-job call books usage. It
  does on Claude and HTTP, and it does not on Codex and ACP (see P251
  above).

## Proposals of the update to v0.1.187

The update read the reference from `42f86aefd` to `238f2c67e` (v0.1.187).
The main session gives the P-numbers.

- **P902 (plan, the step of P638, `bot-core`). The prompt paragraph of the
  helper bot says where to find the places of the app.** The reference
  adds one fixed sentence for skill questions to the paragraph of the
  helper bot. Choose what our paragraph carries.
  - **Problem in the reference:** the persona says "You know the app", but
    the prompt names only the places of the skills
    (`server/system-prompt.ts:81`, `:84`). The commit message of
    `e428b1023` says that a one-line skills question took 518 seconds and
    37 tool calls before the sentence came. A "how do I" question about
    another part of the app has no map. The settings tool already lists
    each real place of the app (action `places`,
    `server/app-settings/places.ts:37-39`). The release problem: none.
    This is a judgment call.
  - Why: one line that names the list of places covers each part of the
    app. The list comes from stored data, not from a hand-written sentence.
    The author can keep the reference.
  - Options:
    - a. Follow the reference: one fixed sentence for skill questions.
    - b. One line that tells the helper bot to read the list of places
      before it answers a "how do I" question.
    - c. Both.
  - Must keep: only a bot with the mark gets the line, and the line is in
    the stable half of the prompt. The persona is not in the list of
    volatile sections (`server/system-prompt.ts:49-50`, `:86-90`).
  - Source: `server/system-prompt.ts:81-90`;
    `server/app-settings/places.ts:37-39`; commits `e428b1023`,
    `34a6d3105`.

## Proposals of the update to v0.1.190

The update read the reference from `fa1a92378` to `54a74441f` (v0.1.190).
The commits from `238f2c67e` to `fa1a92378` are not read yet for this
feature. The main session gives the P-numbers.

- **P1178 (decision, the step of P209 with P641, `bot-core`). One switch
  keeps the text of a bot on its own engine.** When a bot has the switch
  `helperModel` off, no background text of that bot goes to an engine
  other than its own: not to the helper, and not to a title model. Both
  settings stay off by default.
  - **Problem in the reference:** for a title, `find` returns the engine
    of `threadTitles.model` (`server/side-jobs.ts:317-323` at
    `54a74441f`) before it checks `helperModelAllowed` (`:350`). So a bot
    with `helperModel: false`, for example a bot that runs on a local
    model, still sends its first request and its first reply to the title
    engine. The docs of the reference tell the person to use the switch
    for a bot on a local model (`docs/memory.md:297-311` at `54a74441f`). Only a
    confined thread stays on the own engine
    (`server/index.ts:7389-7392`). The release problem: "A secret or an
    access right in the wrong place" (6 of 6 periods, for example
    v0.1.101 and v0.1.181). This case came with v0.1.190 (the commit
    `0897f8978`).
  - Why: the person has one switch for "this bot's text stays here", and
    it covers each background call. Better than the reference: one check
    before the choice of any other engine.
  - Options:
    - a. The switch covers each engine that is not the bot's own (this
      proposal).
    - b. Follow the reference: the switch covers only the helper. Our docs
      page says that the title model is not covered.
  - Follow the reference in all else: a confined thread never leaves the
    own engine, the title model is off by default, and the title model
    must pass the policy and the hosted check
    (`server/side-jobs.ts:317-323`, `server/index.ts:7389-7392`).
  - Source: `server/side-jobs.ts:310-356`; `server/index.ts:7383-7394`;
    `server/config.ts:355-360`; `server/routes/config.ts:158-169`;
    `server/side-jobs.test.ts:224-265` (all at `54a74441f`); commits
    `0897f8978`, `32c7393b3`.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the reference from `b73c43d5e` to `eb9059671` (v0.1.193).
The commits from `54a74441f` to `b73c43d5e` are not read for this
feature. Each line of the reference here is at `eb9059671`, unless it
names another commit.

- **P1291 (decision, the step of P209 with P637, `bot-engine`). A
  background call never reads the person's own engine setup.** Each
  one-shot call of each driver runs with the isolation flags of its
  engine, and no setting turns them off. The driver states the files of
  the person that it keeps out, and a test checks the list.
  - **Problem in the reference:** the Claude one-shot call is isolated
    (`--strict-mcp-config`, `--setting-sources project`) unless
    `OMB_CLAUDE_INHERIT_USER_CONFIG` asks for the person's own setup
    (`server/drivers/claude-background.ts:20-28`). The commit
    `3ef5c5b61e` (v0.1.193) found that a boxed bot can write
    `~/.claude/settings.json` in the HOME of the server, and that a
    call that loads it runs its `apiKeyHelper` and its hooks ("seen with
    Claude Code 2.1.321", `:33-36`). The fix makes the call always
    isolated when the bot box hardens the reads of the server (`:38-40`,
    `server/drivers/claude.ts:1784`, `server/bot-box/box.ts:446`). So the
    fix closes that escalation. With the box off, a bot already runs with
    the HOME of the server, and the setting is an opt-in of the person.
    So the isolation of a background call now has two inputs: the setting
    and the state of the box. The release problem: none. This is a
    judgment call, close to "The person's own engine config reaches the
    bots" (v0.1.104, v0.1.170, v0.1.175).
  - Why: one rule for each engine, with no switch, is simpler to test
    than a rule that depends on the box. It goes with the row "The
    person's own engine config reaches the bots" of `changelog.md`
    section 7 (a list of allowed variables for each engine process). The
    author can keep the reference.
  - Options:
    - a. Always isolated (this proposal).
    - b. Follow the reference: an opt-in to the person's own setup, which
      the box turns off.
  - Source: `server/drivers/claude-background.ts:12`, `:14-40`;
    `server/drivers/claude.ts:1774-1784`; `server/bot-box/box.ts:443-446`;
    commit `3ef5c5b61e`.
- **P1292 (decision, the step of P638, `bot-core`). One function says
  that departments do not apply to a helper bot.** The department of a
  bot comes from one function of the store. It gives "no department" for
  a bot with the mark. Each department rule (access, links between
  departments, default groups, defaults of new bots, the directory in the
  prompt) reads the department only through it.
  - **Problem in the reference:** the departments of v0.1.193 leave out
    the helper bot with a separate check in each place:
    `server/department-access.ts:62`,
    `packages/phone-protocol/src/departments.ts:187`,
    `server/default-groups.ts:17`, `server/team-mentions.ts:92`, and the
    checks of `server/host/personal-reach.ts:39`, `:47`. One rule has no
    such check: `departmentDirectoryPrompt` builds the directory for each
    bot that speaks, the helper bot too
    (`server/section-context.ts:404-462`, `server/index.ts:8134`). No leak
    was found, because the helper bot of a member has no department and
    its peers are bots that the member may chat with. But a new rule can
    forget the check. The release problem: none. This is a judgment call,
    close to "A secret or an access right in the wrong place".
  - Why: one place to read, and a new department rule cannot skip it. It
    is the same form as P640 (one check in the store).
  - Options:
    - a. One function (this proposal).
    - b. Follow the reference: a check in each rule, and a test for each.
  - Must keep, from the reference: no department widens who sees a
    member's helper bot (`server/department-access.ts:1-9`,
    `server/bot-visibility.ts:275-280`).
  - Source: the lines above; commits `a2a929da57`, `6a6b2e588c`,
    `81bd2fee98` (v0.1.193).

### New facts for proposals that exist (v0.1.193)

- **P637.** The lines moved: the representative `server/index.ts:2762`,
  the skill burger `:11888`. `askModel` stays at
  `server/memory-upkeep.ts:227-249`, and the timeouts at `:27`, `:29`.
  The other bullets do not change.
- **P638.** The store lines: `settle` `server/store.ts:1256`, `:1299`; the
  seed `:2241-2245`. Department defaults never reach the helper bot,
  because it is made through the store, not through `POST /api/bots`
  (`server/routes/bots-create.ts:150-152`, `server/store.ts:2244`).
- **P639.** The spend check of the side jobs is at `server/index.ts:5060`,
  and the cap check of a title at `:7383`. The side jobs do not change in
  the range.
- **P640.** The delete refusals are at `server/index.ts:8874` and
  `server/store.ts:1406`. `patchBot` is at `server/store.ts:1449-1451`,
  still with no check of the mark.
- **P636, P1178.** The title gate is at `server/index.ts:7379-7390`, with
  `confined` at `:7386` and the title model at `:7388`.
- **P323.** The prompt paragraph of a member's helper bot that can reach
  team bots is at `server/host/personal-reach.ts:106-109`. The
  coordination text now ends with the department directory
  (`server/index.ts:8134`). See P1292.

### Corrections to research files that are done (v0.1.193)

- `engine-turn-lifecycle.md` and `turn-limits.md` cite
  `server/drivers/claude-background.ts`. It has 52 lines now, with
  `backgroundIsolated` at `:32-40` (commit `3ef5c5b61e`). This goes to
  the record pull request, not to this plan.

## New facts from the update to `26a102f16` (v0.1.195)

The update read the range diff of `eb9059671..26a102f16` for the files
that this feature cites. No owned commit changes the helper bot or the
helper model. The research file has the section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`. No new proposal.

- **P637 (the request type of a background call).** A new side job,
  "side-question" (the `/btw` question), runs on the chat's own engine and
  never waits in the queue (`server/side-jobs.ts:43-46`, `:119`). It does
  not go to the helper model. The SideJob type has ten values now
  (`server/side-jobs.ts:46`). Its callers and its deadline were not read.
- **The Claude one-shot call.** In v0.1.195 it runs through the Claude
  Agent SDK, not `claude -p` with flags (`server/drivers/claude.ts:1653-1658`;
  `server/drivers/claude-background.ts:13-28`; commit `963b643762`). The
  isolation rule, the model rule, the 60 s limit and the empty folder do
  not change (`server/drivers/claude-background.ts:3`, `:36-38`;
  `server/drivers/claude.ts:1647`, `:1649-1650`, `:1655-1656`).
- **A summary with nothing to do** is now logged as "skipped", not
  "failed" (`server/warm-summary.ts:46`, `:155`;
  `server/host/warm-summary-host.ts:208`).
- **P323.** The prompt paragraph of a member's helper bot is at
  `server/host/personal-reach.ts:124-128`. The department directory line
  is at `server/index.ts:8127`.

### Corrections to research files that are done (v0.1.195)

- `engine-turn-lifecycle.md` and `turn-limits.md` cite
  `server/drivers/claude-background.ts`. At `26a102f16` it has 38 lines:
  `backgroundCallOptions` replaces `backgroundCallArgs` (`:13-28`),
  `backgroundIsolated` is at `:36-38`, and `spawnBackgroundCall` is gone
  (commit `963b643762`). This goes to the record pull request, not to
  this plan.

## Lines at `68e42e6e61` (batch 23)

The research file has the checks in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". The cites of this plan stay correct
for the commit where they were made. At `68e42e6e61` they are here.

| Cite in this plan | At `68e42e6e61` | Used by |
|---|---|---|
| `server/drivers/openai-chat.ts:981-988`, `:933-946` (the text call) | `:968-984` | P637 |
| `server/drivers/openai-chat.ts:257-272` (the idle timer) | `:220-235` | P637 |
| `server/drivers/openai-chat.ts:315-330` (books before the body error) | `:281-296` | P251 (new facts) |
| `server/drivers/openai-chat.ts:985` (one user message) | `:977` | P251 (new facts) |
| `server/drivers/claude.ts:1832-1839` (books before `is_error`) | `:1662-1677` | P251 (new facts) |
| `server/drivers/claude.ts:1782` (the model) | `:1647` | P636 |
| `server/drivers/claude.ts:1774-1784` | `:1643-1655` | P1291 |
| `server/drivers/codex.ts:1423-1424` ("Never generateText") | `:1416-1417` | P209 (new facts) |
| `server/drivers/agents-catalog-profile.ts:48-63` | `:54-71` | P323 (new facts) |
| `server/drivers/claude-background.ts:12`, `:14-40` | `:7`, `:13-38` | P1291 |
| `server/index.ts:8127` (the department directory line, at `26a102f16`) | `:8126` | P323 |

The other files of the section "New facts from the update to
`26a102f16`" did not change: `server/side-jobs.ts`,
`server/warm-summary.ts`, `server/host/warm-summary-host.ts`,
`server/host/personal-reach.ts` and `server/bot-box/box.ts`.

## Notes from batch 24 (up to `741b0e8684`)

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line here is at `741b0e8684`
(upstream `main` of 2026-12-07, after the tag v0.1.198). No new proposal.

- **P902 (the prompt paragraph and the places of the app).** The
  reference now has a fourth form. Every bot, not only the helper bot,
  has `app_settings about` (`server/drivers/agents-app-settings-tool.ts:10`,
  `:15`; a core tool, `server/drivers/agents-tool-groups.ts:36`). It
  answers from the table "Where a question goes" of the docs skill and
  from the docs pages of the same version, with up to 4 Settings entries
  and 3 places of the app (`server/self-help.ts:43-53`, `:119-137`;
  `server/app-settings/host.ts:22-23`, `:254-257`). The persona paragraph
  did not change. So a new option for P902:
  - d. Follow the new reference: an `about` action of our settings tool
    for every bot, which reads the shipped docs of this version and never
    the data folder (`server/self-help.ts:9-10`). The prompt paragraph of
    the helper bot then needs no map.
- **P637 (a background call is a typed request with a deadline).** The
  skill review now makes up to 5 calls of the side job `skill-review`
  inside one 3-minute signal that starts before the first slot wait
  (`server/skill-review.ts:25`, `:46`, `:708-727`;
  `server/index.ts:5280`). So the problem "the timer starts before the
  slot wait" of P637 now covers up to 5 slot waits in one review.
- **P639 (a background call checks the caps).** One skill review can now
  book up to 5 calls (derived from the loop, not run). A person can also
  start a review at once with `/refine` (`server/skill-review.ts:861-882`,
  `server/routes/bot-messages.ts:352-353`).
- **Lines that moved** since the table "Lines at `68e42e6e61` (batch 23)":
  `server/drivers/openai-chat.ts:968-984` is now `:971-987`, `:220-235`
  is `:223-238`, `:281-296` is `:284-299`, `:977` is `:980`. The
  representative is `server/index.ts:2762`. The `claude.ts`,
  `codex.ts`, `agents-catalog-profile.ts` and `claude-background.ts` lines
  of that table did not move.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line here is at `551b3a887f`.
`server/side-jobs.ts`, `server/job-slots.ts`, `server/default-bot.ts`,
`server/chief-level.ts` and `server/skill-review.ts` have no diff in the
range, so P636 to P641, P643, P902, P1178, P1291 and P1292 do not change.
No new proposal.

- **P642 (decide and extract book usage).** The effort decision now has
  a time limit that a person can set: 1.5 s by default, 5 s on Workers
  AI, and 50 ms to 30 s with `decider.timeouts.turnEffortMs`
  (`server/decider/index.ts:26`, `:28`, `:97-102`;
  `server/decider/config.ts:13`, `:71`; commit `d7ece5d3b3`). Nothing
  books it, as before. If we build `turnEffort`, its limit is a field of
  the typed request of P637, and its call books a row. The log row with
  `inputTokens` is now `server/decider/index.ts:351`, `:361`.
- **P251 (each model call books its own usage).** The Claude CLI no
  longer makes its own title call on a new turn session, because the
  server gives the session a title (`server/drivers/claude.ts:1016`,
  `server/drivers/claude-sdk.ts:21-23`; commit `3da8392808`). The
  one-shot call of the side jobs sets no title
  (`server/drivers/claude-background.ts:13-27`). If the CLI names that
  session too, each Claude side job makes a second call. This is not
  verified. Ours: the one-shot call of a driver states each model call
  that it makes, and a test with a fake CLI counts them.
- **Lines that moved** since "Notes from batch 24": the representative
  `server/index.ts:2762` → `:2761`, the skill review `:5280` → `:5279`,
  the skill burger `:11893` → `:11892`, `runClaudeOnce`
  `server/drivers/claude-sdk.ts:133-219` → `:136-222`. The lines of
  `server/drivers/openai-chat.ts` (`:971-987`, `:223-238`, `:284-299`,
  `:980`) and of `server/drivers/claude.ts` (`:1644-1683`, `:1762-1763`)
  did not move.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line here is at `3597bf62b6`.
`server/side-jobs.ts`, `server/default-bot.ts`, `server/skill-review.ts`,
`server/thread-title-generate.ts` and `server/drivers/claude-sdk.ts` have
no diff in the range. So P636, P638 to P641, P643, P902, P1178, P1291 and
P1292 do not change.

- **P251 (each model call books its own usage).** The open question of
  batch 25 has an answer. Claude Code 2.1.337 named every SDK session,
  one-shot calls included, with a model call of its own. Since v0.1.200
  the reference turns it off with `CLAUDE_CODE_DISABLE_TERMINAL_TITLE=1`
  for each Claude process (`server/drivers/claude-session-naming.ts:1-5`,
  `server/drivers/claude.ts:126`; commit `03a0dc19fc`). So up to v0.1.199
  each Claude side job made a second call that nobody read. The note of
  batch 25 stays: the one-shot call of a driver states each model call
  that it makes, and a test with a fake CLI counts them.
- **P637 (a background call is a typed request with a deadline).** The
  queue now checks the signal of a job after the job gets its slot and
  before it starts (`server/job-slots.ts:75`; tests
  `server/job-slots.test.ts:74-105`; commit `048a7c9ca9`). Ours: the
  semaphore of `bot-core` checks the cancel token after it gives the
  permit and before it calls the engine, and gives the permit back at
  once. This follows the reference. A test cancels a job in the hand-over
  between two jobs.
- **P642 (decide and extract book usage).** No change. The fold summary
  is still not booked (`server/side-jobs.ts:337`).
- **Lines that moved** since "Update to `551b3a887f`": the representative
  `server/index.ts:2761` → `:2770`, the skill review `:5279` → `:5270`,
  the skill burger `:11892` → `:11872`, `generateReview`
  `server/drivers/claude.ts:1644-1683` → `:1643-1682`, `generateText`
  `:1762-1763` → `:1761-1762`, `backgroundCallOptions`
  `server/drivers/claude-background.ts:13-27` → `:17-31`, the `/refine`
  check `server/routes/bot-messages.ts:352-353` → `:363-364` (a message
  with a page from the browser is not a `/refine`, `72ec5f7865`). The idle timer
  of the OpenAI-compatible driver (`server/drivers/openai-compat.ts:17-23`
  in the research file, section 8) is now `:21-27`.

### New proposal of batch 26

- **P1885 (plan, the step of P209 with P637, `bot-engine`). A one-shot call
  sends only our own short system prompt, and turns off each side call of
  the engine CLI that we do not read.**
  - Kind: follows the reference.
  - What the reference does: since v0.1.200 a one-shot Claude call has
    the system prompt "You complete one text task for an app. Follow the
    request exactly and reply with only what it asks for."
    (`server/drivers/claude-background.ts:11`, `:26`). Before, it sent the
    default agent prompt of Claude Code, "about 2,500 tokens"
    (`:9-10`), on each title, summary and side job. A test keeps the
    prompt under 200 bytes (`server/drivers/claude-background.test.ts:8-9`).
    The same commit turns off the naming call of the CLI
    (`server/drivers/claude-session-naming.ts:3-5`).
  - What: the one-shot request of the driver has its own system prompt,
    a constant in `bot-engine`. Each caller's prompt carries its own
    instructions. A capability flag of the driver says that it can replace
    the system prompt. A test checks the size of the constant. The driver
    sets each switch that stops a side call of the CLI, with the CLI
    version in the comment.
  - Why: the cost of a side job is the size of its prompt. A title that
    pays 2,500 tokens for a prompt it never uses is the problem "Usage and
    cost numbers corrected" of `changelog.md` section 5.
  - Source: research file, section "Changes up to `3597bf62b6`", items 1
    and 2.
