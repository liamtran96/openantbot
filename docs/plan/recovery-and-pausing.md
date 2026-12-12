# Plan: Recovery and pausing

The proposals from the research file
[`../research/features/recovery-and-pausing.md`](../research/features/recovery-and-pausing.md)
(batch 8, reference commit `83d18e3af`; updated on 2026-11-28 to commit
`e1cc6a290`, after the tag v0.1.186, on 2026-12-01 to commit
`54a74441f`, the tag v0.1.190, on 2026-12-03 to commit `eb9059671`,
the tag v0.1.193, and on 2026-12-05 to commit `26a102f16`, the tag
v0.1.195). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 3, 9, 13 and 15, and a new step "Recovery and pausing" after
  the cap step of P381 and the notifications step of P314 (P469).
- **State:** all open. The update to `26a102f16` adds P1417 and P1418.
- **The main finding:** the reference gives a turn to a backup model only
  when it can prove that the first engine did no work. The driver throws
  `TurnNotStartedError` only after its process stopped, and `nothingRan`
  reads the rows of the turn. The holds, the moves, the sign-in waits and
  the pauses are in JSON files, and a failed save is only logged. The
  incident ledger and the turn budget of each Chief are in memory only
  (`server/contracts.ts:40-79`; `server/drivers/acp/core.ts:1362-1380`;
  `server/turn-outcome.ts:144-151`; `server/limit-failover.ts:152-158`;
  `server/host/chief-notices.ts:80-87`).

## Proposals

- **P453 (plan, step 3, `bot-engine`, amends P55). `NotStarted` carries a
  reason.**
  - `NotStarted { reason }` has these reasons:
    - `Transient`.
    - `SignInRefused`.
    - `UsageLimit { resets_at: Option<…>, scope: Engine | Model | Credits }`.
  - A hold at the start (a "known" refusal) is a separate refusal of the
    runtime, not of the driver.
  - **Problem in the reference:** The take-over finds the reason of a
    refusal with `instanceof` checks in a long `catch`. A new kind of
    refusal can fall through, and no compiler stops it
    (`server/index.ts:8371-8431`; `server/contracts.ts:40-79`). The release
    problem: none; this is a judgment call.
  - Why: follows the reference. It has one base class,
    `TurnNotStartedError`, with two subclasses for a refused sign-in and a
    usage limit, and a `known` flag. Better than the reference: one enum
    that the take-over must match. The reference reads `instanceof` in a
    long `catch`, and it mixes the "known" holds of the runtime into the
    errors of the driver.
  - Source: `server/contracts.ts:40-79` (`:53` and `:67` extend the base);
    `server/index.ts:8299`, `:8371-8431`;
    `server/drivers/claude-auth-recovery.ts:85-95`.
  - **Partly decided on 2026-12-12 (D28): step 3 has a bare `not_started`. Add the reasons with their first reader (the recovery step or step 9).**

- **P454 (plan, step 3, `bot-engine`, new facts for P55 and P60).
  `Err(NotStarted)` only after the engine process stopped.** The doc comment
  of `send_turn` says it. The contract test of P60 checks it with the fake
  driver: a `NotStarted` with a live process fails the test. Decide what
  "stopped" means when sessions share one process. P104 keeps one process
  for each thread in step 9, so this decision can wait for a shared process.
  - Why: follows the rule of the reference. Two engines must not work on
    one turn. The reference keeps the rule in comments in each driver.
    `server/drivers/acp/core.ts:1370` counts a shared process as stopped
    with no kill (`session.host.links.size > 0`).
  - Source: `server/drivers/acp/core.ts:1362-1380` (`:1370`);
    `server/drivers/claude-auth-recovery.ts:85-95`;
    `docs/verification/automatic-recovery.md:11-17`.
  - **Partly decided on 2026-12-12 (D28): the rule is in the doc comment of `send_turn`. The test goes to step 9: the fake driver has no process.**

- **P455 (plan, new step "Recovery and pausing", `bot-core`). The backups of
  a bot.**
  - A bounded type `Backups` holds at most 5 `ModelSelection`. It has no
    duplicate and not the main model of the bot. Its constructor refuses
    each case with a typed error.
  - One backup for the installation, `automatic_recovery: { enabled,
    backup }`. "Enabled" needs a backup.
  - Two readers:
    - `startup_backups`: the list of the bot, else the installation backup.
    - `chosen_backups`: the list of the bot, then the installation backup.
  - A backup must keep the workspace and each tool capability.
  - **Problem in the reference:** The server accepts a duplicate backup with
    no error, and it accepts the main model in the backup list. Only the UI
    stops this (`server/routes/bot-patch.ts:254-275`;
    `src/components/bot-panel/BackupAis.tsx:26`). The release problem: none;
    this is a judgment call.
  - Why: follows the reference. Better than the reference: the server drops
    a duplicate with no error and accepts the main model in the list. Only
    the UI stops it. The limit of 5 is in three places.
  - **What the reference does now** (`e1cc6a290`, commit `248379166`,
    v0.1.186): the server runs `recoveryCapabilityError` when it saves a
    new entry of the list of a bot, and refuses with 400
    (`server/routes/bot-patch.ts:259-279`). So the bullet "A backup must
    keep the workspace and each tool capability" is now also a check at
    save in the reference. An entry saved before the check stays (`:262`,
    `:275`). The "Problem in the reference" of this proposal is not
    repaired: a duplicate is still dropped with no error, and the main model
    is still accepted (`:272`). The installation backup still has no such
    check. P789 takes the new check. The block is now
    `server/routes/bot-patch.ts:255-287`.
  - Source: `server/automatic-recovery.ts:10-43`;
    `server/routes/bot-patch.ts:254-275`;
    `server/cloud-send-kinds.ts:250-253`;
    `src/components/bot-panel/BackupAis.tsx:26`; `server/config.ts:259-263`.
  - New facts (v0.1.190): for a model or credits limit, the reference now
    weighs the backups that the person chose first, in the person's order.
    Then it adds the default model of the same AI, only when the person
    chose any backup (`server/host/limit-takeover.ts:220-223`, commit
    `8db3a211b`). The reader `chosen_backups` must say if that default
    model is part of its result. P1004 asks the author.
- **P456 (plan, new step, `bot-core`, tables in the store of step 8, with
  P249). The holds in the store.**
  - Use tables for these:
    - the engine holds.
    - the model holds.
    - the sign-out holds.
    - the notice marks of each stretch.
    - the moves to go back.
  - The runtime writes a hold and its event in one transaction.
  - A move has one row for each thread, with no cap. P249 writes the move
    and the model change in one transaction.
  - **Problem in the reference:** A failed save of a hold is only logged, so
    a restart can forget the hold (`server/limit-resets.ts:365-389`;
    `server/host/limit-takeover.ts:125-133`). The list of moves keeps 500
    rows, and a thread past 500 never goes back to its own engine
    (`server/limit-failover.ts:117`). The release problem: "State lost at a
    restart or a crash" (v0.1.107, v0.1.165).
  - Why: follows the rules of the reference:
    - a model hold of at most 6 hours.
    - a guessed hold of 1 hour.
    - a sign-out recheck after 1 hour.
    - a 30-day stretch, with a repeat each 24 hours.
    - going back at the next turn.

    Better than the reference: it has four JSON files, and a failed save is
    only logged or swallowed. The file of moves keeps 500 rows, and a thread
    past 500 never goes back. This is the problem "State lost at a restart".
  - New fact at `e1cc6a290` (commit `645566fe8`, after the tag v0.1.186):
    a block of the engine clock now has a scope. `holdScope` gives "model"
    when only the OpenCode meter holds a named model, else "engine"
    (`server/limit-resets.ts:163-173`), and an OpenCode limit can hold a
    list of models of one provider (`server/drivers/acp/opencode-go.ts:793-798`).
    A move by a model-scope hold records no `meter` mark
    (`server/host/limit-takeover.ts:265`). So the table of holds and the
    table of moves need the scope (P790). The cited
    `server/limit-resets.ts:365-389` is now `:377-401`.
  - Source: `server/limit-resets.ts:110`, `:365-389`;
    `server/host/limit-takeover.ts:28-35`, `:125-133`;
    `server/limit-failover.ts:117`, `:152-158`;
    `server/limit-notices.ts:106`.
- **P457 (decision, new step). No account rotation at a usage limit.**
  Another sign-in to the same subscription never takes over a limit. A key
  that bills each use can. Another sign-in can take over a sign-out.
  - Why: follows the reference. The reference says that rotating accounts
    "breaks its terms and can get the accounts closed".
  - Source: `server/limit-failover.ts:18-31`;
    `server/host/limit-takeover.ts:183-184`.
- **P458 (plan, steps 13 and 15, `bot-core`, amends P165, with P381). One
  admission gate with a typed refusal for a pause.**
  - The refusal enum of the admission has `Held { by: Bot | Department |
    All }`, next to `CapReached` (P381) and `Busy`. Each entry point calls
    one function: a message, a hand-off, a routine, a room turn and a
    resend.
  - The runtime saves the pause in the store before the state in memory
    changes.
  - A pause that the runtime cannot read is a typed error, not "nothing
    paused".
  - Step 15 adds this: the runtime cancels a due run of a held bot quietly.
  - **Problem in the reference:** A damaged pause file reads as "nothing
    paused", so each paused bot starts again
    (`server/host/bot-holds.ts:53-54`). A pause changes the memory before
    the save (`server/host/bot-holds.ts:81-100`). Seven places check the
    pause, each in its own way (`server/index.ts:1657`, `:3846`, `:5002`,
    `:7443`, `:11371`; `server/routines.ts:1142-1144`). The release problem:
    "State lost at a restart or a crash" (v0.1.165, v0.1.180).
  - Why: follows the behaviour of the reference: the 409 `bot_held`, the
    hand-off text "Do not retry", the room skip and `newlyHeld`. Better than
    the reference: it checks the pause in at least seven places.
    `server/host/bot-holds.ts` changes memory before the save, and it reads
    a damaged file as "nothing paused".
  - Source: `server/host/bot-holds.ts:53-54`, `:81-100`;
    `server/routes/bot-holds.ts:53-56`; `server/index.ts:1657`, `:3846`,
    `:5002`, `:7443`, `:9496-9502`, `:11371`;
    `server/routines.ts:1142-1144`.
- **P459 (plan, new step, `bot-core`). The incident ledger in the store,
  and the retry limit enforced.**
  - These go into the store: the count of each thread in the hour, the time
    of the last report, and the turns of each Chief in the hour.
  - The retry endpoint refuses a third retry with a typed refusal.
  - **Problem in the reference:** A restart sets the incident counts to 0,
    and the retry endpoint does not read them. So a crash loop gets new
    reports and new retries after each restart
    (`server/host/chief-notices.ts:80-87`; `server/index.ts:13701-13732`).
    The release problem: "State lost at a restart or a crash" (v0.1.74,
    v0.1.165).
  - Why: follows the limits of the reference: 2 retries, a mute from the
    6th incident in an hour, 6 Chief turns in an hour, and one automatic
    retry. Better than the reference:
    - the ledger and the budget are in memory. A restart resets them, and
      the check "finished since it was reported" loses its time.
    - the endpoint does not read the ledger. Only the prompt stops a third
      retry.

    This is the problem "The same work done two times".
  - New facts at `e1cc6a290` (v0.1.186). The problem stays: the endpoint
    still does not read the ledger, and the ledger is still in memory.
    - A Chief's retry of an idle thread whose bot is busy elsewhere or at
      its capacity goes into the steer queue (`server/host/chief-notices.ts:166-172`,
      commits `579b341aa`, `d84b29142`). `retryRefusal` runs when the retry
      is queued (`:150-151`). Nobody checked if it runs again when the
      queue starts the retry. See P792.
    - A retry of the Chief's own failed request goes out through
      `coordinate_bots` (`:153-161`, commits `1254fb66c`, `e5b6e12df`), so
      it is a new assignment under the admission of that tool.
    - The cited lines are now `server/host/chief-notices.ts:101-108`
      (about), `:131-141`, and `server/index.ts:13706-13737`.
  - Source: `server/host/chief-notices.ts:80-87`, `:110-120`;
    `server/incidents.ts:67-123`; `server/index.ts:13701-13732`.
- **P460 (decision, new step). The rule of the mute.** In the code of the
  reference, muted incidents also count, so a loop that keeps failing stays
  muted. The document of the reference says that the mute ends when the
  hour passes.
  - Option a: follow the code. It is safer against a storm.
  - Option b: count only the reports that the Chief got. It follows the
    document.
  - Why: the code and the document differ. The author decides.
  - Source: `server/incidents.ts:114-121`; `docs/team-incidents.md:42-44`.
- **P461 (plan, new step, `bot-core`). The replay rule as one function.**
  `may_replay` is true only for "before accept". It reads the state of the
  driver protocol and never the error text. `nothing_ran` reads the rows of
  the turn. The take-over, the resend between bots, the room resend and the
  sign-in resume all use these two functions.
  - Why: follows the reference. It is the guard against work done two
    times.
  - Source: `server/resume-recovery.ts:1-42`;
    `server/turn-outcome.ts:144-151`; `server/index.ts:8373-8374`.
  - New facts (v0.1.190): `nothingRan` still decides the resend between
    bots (`server/host/peer-limit-resend.ts:147`). A turn for which it is
    false now gives the asking bot a note in place of silence (`:125-131`,
    commit `e496e74cf`). See P998. A Codex resume that another app's writer
    lock refuses rebuilds one time, and only when `mayReplay` is true
    (`server/drivers/codex.ts:1283`, commit `9a8edf9b2`). See P1026.
    `classifyResumeFailure` did not change.
- **P462 (plan, new step, `bot-core`). The sign-in resume keeps a failed
  resend.**
  - A wait for a sign-in is a row in the store.
  - When a send fails, or the thread is busy, the wait stays inside the
    24-hour window.
  - **Problem in the reference:** The sign-in resume removes a wait after
    one try, also when the send fails. That turn is then never sent
    (`server/host/sign-in-resume.ts:119-134`, `:183-194`). The release
    problem: "The same work done or delivered two times, or lost" (v0.1.108,
    v0.1.178) and "Sign-in to an engine, and engine CLIs that change"
    (v0.1.153, v0.1.178).
  - Why: follows the reference: a 24-hour window, rechecks from 15 s to 5
    minutes, a stop after 5 reads, and only `unsent` turns. Better than the
    reference: it removes a wait after one try, also when the send fails,
    and it drops the wait of a busy thread.
  - Source: `server/host/sign-in-resume.ts:18-23`, `:119-134`, `:183-194`.
- **P463 (decision). Do not port the old quota card or the environment
  switch `OMB_QUOTA_SWITCH`.**
  - Why: less code. The card answers only cards of an earlier version. The
    switch is an environment variable that `config.json` cannot change, and
    D10 keeps settings out of the code. The choice of backups by the person
    is the switch.
  - Source: `server/quota-switch.ts:87-89`, `:305-396`;
    `server/quota-switch.test.ts:42-48`, `:89`.
- **P464 (plan, the table "The problems of the reference, and the
  proposals").** Change these rows:
  - "Sign-in to an engine, engine CLIs that change: P10, P11. No other": add
    P453, P462, P467 and P470 (`server/drivers/claude-auth-recovery.ts:23-50`,
    `server/host/limit-takeover.ts:89-93`, `server/drivers/acp/grok.ts:254-260`).
  - "The same work done two times, or lost": add P454, P459 and P461
    (`server/drivers/acp/core.ts:1370-1380`,
    `server/host/chief-notices.ts:110-120`, `server/turn-outcome.ts:144-151`).
  - "State lost at a restart": add P456, P458, P459 and P462
    (`server/limit-failover.ts:117`, `server/host/bot-holds.ts:53-54`,
    `server/host/chief-notices.ts:80-87`,
    `server/host/sign-in-resume.ts:183-194`).
  - "Busy and races between bots": add P458 (`server/index.ts:7443`,
    `:11919`).
  - "A turn or a wait that does not end": add P465 (`server/index.ts:11919`).
  - Why: the table must name each proposal that answers a problem.
- **P465 (plan, new step, `bot-core`). A time limit on the stop of a
  pause.** The stop of the running turns of a paused bot has a limit. The
  runtime reports a turn that does not stop in time, and the pause stays.
  - **Problem in the reference:** The stop of a pause waits for each
    interrupt with no time limit, so one stuck engine holds the pause
    (`server/index.ts:11919`; `src/lib/bot-pause.ts:29-35`). The release
    problem: "One slow or stuck part blocks all the others" (v0.1.114) and
    "A turn or a wait that does not end" (v0.1.151).
  - Why: better than the reference. It awaits each interrupt with no limit,
    and the client waits up to 60 s. "One slow or stuck part blocks the
    others" is a problem of the reference.
  - Source: `server/index.ts:11919`; `src/lib/bot-pause.ts:29-35`.
- **P466 (plan, step 9, `bot-engine`). An internal error retires the
  process.** A JSON-RPC -32603 marks the session as failed. The driver ends
  the turn one time and never sends an accepted prompt again. The next turn
  starts a new process and loads the session. The driver rebuilds a lost
  session one time from the stored conversation.
  - Why: follows the reference.
  - New fact at `e1cc6a290`: the -32603 path is unchanged. Next to it, the
    reference has a set of broken sessions that are never loaded again, and
    the next turn rebuilds from the recovery text
    (`server/drivers/acp/core.ts:1127`, `:1387`). Two triggers are new: an
    image refusal by a text-only model (`:1353`, commit `e60bfef8a`,
    v0.1.186) and an Antigravity media part that cannot be decoded
    (`server/drivers/antigravity-turn-outcome.ts:48`, `:192`, commit
    `f44b41d31`, after the tag). Our ACP driver needs this set next to
    "retire the process" (P780 of `engine-turn-lifecycle.md`). The cited
    `core.ts:1150-1181` and `:1390-1400` are now about `:1118-1195` and
    `:1386-1395`.
  - Source: `server/drivers/acp/rpc-error.ts:35-36`;
    `server/drivers/acp/core.ts:1150-1181`, `:1390-1400`;
    `server/drivers/acp/acp.test.ts:3195-3231`.
- **P467 (plan, step 9, `bot-engine`). Picture input is a capability from
  the handshake of the engine.** The driver accepts images when
  `initialize` says so. A known exception is a runtime that says "no" but
  accepts images. The adapter computes this capability from the version
  that the runtime reports, not from the driver name. A turn with images on
  a runtime with no image input fails with a plain message.
  - Why: follows the reference. `AGENTS.md` gates engine behaviour by
    capability flags. D22 adds the `Capabilities` struct with the first
    step that reads a flag, and this is such a flag.
  - New fact at `e1cc6a290` (commit `e60bfef8a`, v0.1.186): the handshake
    is not enough. A runtime that says it takes images can run a model
    whose provider refuses images (Z.ai GLM: "messages.content.type is
    invalid, allowed values: ['text']"). The reference learns "text only"
    for each `[instance, model]` from that refusal, in memory, at most 500
    keys (`server/mcp-text-only.ts:41-50`; `server/drivers/acp/core.ts:891-893`,
    `:1353`). Then it removes the images from MCP tool results and adds a
    note to the prompt. See P793.
  - Source: `server/drivers/acp/core.ts:1108-1116`;
    `server/drivers/acp/grok.ts:254-260`;
    `docs/verification/provider-recovery.md:17-22`.
- **P468 (plan, new step, `bot-desktop`). The UI of recovery and pausing.**
  - The "Backup AIs" card in the bot panel, with no switch and at most 5.
  - The installation backup in Settings, in Advanced, for admins.
  - The `recovery:` and `notice:` status lines, with "Sign in" on a setup
    notice.
  - "Pause bot", "Pause department" and "Pause every bot" in the menus,
    with no confirmation dialog. The label changes from the state on the
    server.
  - The "Paused" mark on the row.
  - Why: follows the reference and `DESIGN.md`: a status mark on its row,
    one home for each setting, and no confirmation dialog.
  - Source: `src/components/bot-panel/BackupAis.tsx`;
    `src/components/AutomaticRecoverySettings.tsx`;
    `src/components/StatusActivityRow.tsx:21-35`;
    `src/components/SidebarBotMenu.tsx:213-221`; `DESIGN.md:52-55`, `:64`,
    `:293`. The proposal list of the batch gave `DESIGN.md:51-52` and `:285-299`. Line 51 is
    about the thread pill, and lines 285-299 are the full table of
    components. The rules are at the corrected lines.
  - New facts (v0.1.190): the usage beside the model can be one ring in
    place of bars, as a setting. A click on the ring opens the spending
    page (`src/components/EngineUsage.tsx:233-234`, `:254-256`;
    `server/app-settings/registry.ts:171`). A failed turn whose stream
    dropped shows a line beside Retry that says to send only the work that
    remains (`src/components/FailedTurnFix.tsx:26-29`). See P1005.
- **P469 (plan, "Gaps that have no step").** Add this line: "Recovery and
  pausing has no step yet. The engine part goes to steps 3 and 9 (P453,
  P454, P466, P467, P470). The pause gate goes to steps 13 and 15 (P458). A
  new step after P381 and P314 has the rest (P455 to P457, P459 to P463,
  P465, P468)." The new step must come after these:
  - step 13, because the runtime owns the work state.
  - step 14, because incidents need `coordinate_bots` and a Chief.
  - step 15, because a pause and a reset act on routines.
  - P381, because the take-over runs the spend gate again.
  - P314, because "{who} hit a problem" is a notification.
  - Why: the plan must say where each researched feature goes. The spend
    gate in the take-over and the notification of an incident force the
    order.
  - Source: `server/index.ts:8450` (the spend gate);
    `server/host/chief-notices.ts:181-192` (the notification);
    `server/routines.ts:1142-1144` (routines);
    `server/index.ts:13701-13732` (the tool of the Chief needs a team).
- **P470 (plan, step 9 and the new step, `bot-engine`). Limit reports and
  refusal frames are driver capabilities.** A driver says if its engine
  reports plan usage, if a meter is only shown, and how it marks a refused
  sign-in or a usage limit. The runtime reads only these flags.
  - **Problem in the reference:** The limit reports are read through lists
    of engine names and through frame shapes of given CLI versions. A CLI
    update can break the detection (`server/limit-resets.ts:22`, `:25-26`;
    `server/drivers/claude-auth-recovery.ts:23-24`). The release problem:
    "Sign-in to an engine, and engine CLIs that change" (v0.1.101,
    v0.1.153).
  - Why: better than the reference. `AGENTS.md` gates engine behaviour by
    capability flags, never by the name of a driver. The reference has lists
    by engine name, and frame shapes that are tied to CLI versions.
  - At `e1cc6a290` the problem is larger. `holdScope` decides the scope of
    a hold by `usage?.driver === "opencode"` (`server/limit-resets.ts:172`,
    commit `645566fe8`, after the tag). Grok tells a provider's throttle
    from the plan's quota by words (`server/drivers/acp/grok-signals.ts:39`,
    commit `c7b2af0bb`, v0.1.186). `usageMeter: false` now applies to Claude
    and Antigravity by name (`server/plan-usage.ts:163`,
    `server/engine-limits.ts:107-108`, commit `95cf3d4c7`). The flags that
    this proposal needs grow: "the meter covers only some models" and "the
    engine can report a provider's short throttle".
  - Source: `server/limit-resets.ts:22`, `:25-26`;
    `server/drivers/claude-auth-recovery.ts:23-24`, `:35-36`.

### New proposals from the update to `e1cc6a290` (v0.1.186)

The main session gives these proposals their P-numbers.

- **P789 (plan, new step "Recovery and pausing", `bot-core`, with P455).
  Each backup is checked when it is saved, on every list.** The bounded
  type `Backups` and the installation backup run the same capability check
  as the take-over: the same kind of workspace and each tool flag of the
  main engine (`server/automatic-recovery.ts:34-43`). A change of the main
  model checks the list again.
  - **Problem in the reference:** v0.1.186 says that "bot settings refuse
    a backup AI that could never take over the bot's work" (commit
    `248379166`, `server/routes/bot-patch.ts:259-279`). The installation
    backup does not get this check (`server/routes/config.ts:194-201`), so
    an installation backup that can never take over is saved and then
    skipped at the limit. The release problem: section 6 row "A bot at a
    usage limit" (v0.1.166, v0.1.175: with no usable backup, the bot "stops
    at the limit").
  - Options for an entry saved before the check:
    - a. Follow the reference: keep it, and refuse only new entries.
    - b. Keep it with a typed state "cannot take over" that the window
      shows, so a skip is never silent.
  - New facts (v0.1.190): the order of the list now holds at a model or
    credits limit. The default model of the same AI comes after the
    person's entries (`server/host/limit-takeover.ts:220-223`). See P1004.
- **P790 (plan, new step, `bot-core`, with P456 and P470). A hold has a
  scope that the clock knows.** A hold is `Hold { scope, until }`, and the
  scope is the account, a set of models, one model, credits or a sign-out.
  The take-over reads the scope, and does not infer it. A driver capability
  says if a usage meter covers the whole account or only some models. A
  model-scope hold lets other models of the same engine take over. The row
  of a move keeps the scope, so going back waits for the right thing.
  - **Problem in the reference:** until `645566fe8` (after the tag
    v0.1.186, issue #4878), each OpenCode limit held the whole engine, so a
    full Go meter moved a conversation off the instance although a Zen or
    OpenRouter model of the same instance could run it
    (`server/host/limit-takeover.ts:211`). The fix decides the scope by the
    driver name (`server/limit-resets.ts:172`). The release problem:
    section 6 row "A bot at a usage limit".
- **P791 (plan, step 9, `bot-engine`). A provider's short throttle is a
  rate limit, not a usage limit.** Follows the reference (commit
  `c7b2af0bb`, v0.1.186). The typed failure of the driver has `RateLimited`
  (retry soon, no hold, no take-over, no notice) and `UsageLimit` (a hold,
  a take-over, one notice). For Grok the reference tells them apart by the
  words `rate_limit_error`, "semaphore timeout" and "too many requests"
  (`server/drivers/acp/grok-signals.ts:39`, `:44-47`). Our adapters take
  the kind from structured fields where the engine gives them, and from
  words only behind a capability flag. That part is a judgment call: no
  release problem names it.
  - New facts (v0.1.190): commit `09800c87c` agrees with this proposal.
    "HTTP 429: retry after 400 seconds" is now `rate_limited`, and "HTTP
    429: weekly limit reached; retry after 400 seconds" stays `quota`
    (`server/drivers/retry.ts:110-117`; tests
    `server/drivers/retry.test.ts:6-28`). The reference still decides by
    words and numbers in the text.
- **P792 (plan, new step, `bot-core`, with P459). A Chief's retry resumes
  the Chief, and a queued retry is checked again when it starts.**
  - Follows the reference: a retry of the Chief's own failed request is a
    new hand-off in the same thread with the same mode, so the result wakes
    the Chief (`server/host/chief-notices.ts:153-161`, commits
    `1254fb66c`, `e5b6e12df`, v0.1.186). The text that opens it is a fixed
    sentence and the quoted note (`AGENTS.md`: text that opens a delegated
    turn is built from stored data). A retry of a thread whose bot is busy
    elsewhere is queued, not refused (`:166-172`, commits `579b341aa`,
    `d84b29142`).
  - **Problem in the reference:** the refusal checks run when the retry is
    queued (`:150-151`). Nobody found a second check when the queue starts
    the retry. Then a thread that finished a run, or that a person wrote
    in, after the retry was queued can run the same work again. Inferred,
    not verified. The release problem: "The same work done or delivered two
    times, or lost" (v0.1.83, v0.1.181).
  - Our runtime checks "finished since reported" and "someone wrote since"
    in the transaction that starts a queued retry, and the stored ledger
    counts queued and hand-off retries.
- **P793 (plan, step 9, `bot-engine::acp`, with P467). A model that reads
  text only is a learned capability in the store.** Follows the reference
  in its behaviour (commit `e60bfef8a`, v0.1.186): a typed refusal kind
  `ImageContent` marks the `[instance, model]` as text only, the session is
  never loaded again, MCP tool results lose their images, the prompt gets a
  note, and a routine does not retry the failure
  (`server/drivers/acp/core.ts:891-893`, `:1353`;
  `server/routine-recovery.ts:82`). Better, a judgment call: the reference
  keeps the learned set in memory, at most 500 keys (`server/mcp-text-only.ts:41-50`),
  so after a restart the first turn with an MCP image fails one more time.
  Inferred. No row of section 5 of `changelog.md` names it.

## New facts for proposals that exist

- **P55:** P453 adds the reason to `NotStarted`, and P454 adds the rule
  "only after the process stopped" to the doc comment of `send_turn`.
- **P60:** the contract test also checks that the fake driver returns
  `NotStarted` only after its process stopped (P454).
- **P165:** the refusal enum of the admission gets `Held` (P458), next to
  `CapReached` of P381.
- **P249:** the rows of P456 for the moves to go back are the "record to go
  back" that P249 writes in one transaction.

## Notes

Each T of the batch has a P-number. This note has no P-number because it is
outside `docs/plan/` and `docs/decisions.md`. Three rows of
`docs/comparison.md` are out of date (section 1 of the research file):

- line 207: only a backup that the person chose takes over (since v0.1.166,
  `server/host/limit-takeover.ts:193-197`).
- line 246: the webhook path of a pause is now traced. The runtime cancels a
  due run quietly (`server/routines.ts:1142-1144`).
- line 311: add the automatic retry and the limits
  (`server/host/chief-notices.ts:269-278`, `server/incidents.ts:67-71`).

## Cited lines at `e1cc6a290`

The proposals above cite the reference at `83d18e3af`, unless a line gives
`e1cc6a290`. The code of these cites moved by `e1cc6a290`. The new lines
have the same code, unless the row says that the code changed. A script
compared each cited block at `83d18e3af` with the file at `e1cc6a290` and
found the one place where the same block is now. The cites that this table
does not name have the same lines at `e1cc6a290`, or their path was not
found at `83d18e3af`.

| Cite at `83d18e3af` | Line at `e1cc6a290` |
|---|---|
| `server/contracts.ts:40-79` | `:41-80` |
| `server/drivers/acp/core.ts:1362-1380` | `:1358-1376` |
| `server/host/chief-notices.ts:80-87` | `:101-108` |
| `server/index.ts:8371-8431` | `:8384-8444` |
| `server/index.ts:8299` | `:8312` |
| `server/drivers/acp/core.ts:1370` | `:1366` |
| `server/routes/bot-patch.ts:254-275` | `:255-287` (the code changed, see P455) |
| `server/limit-resets.ts:365-389` | `:377-401` |
| `server/host/limit-takeover.ts:125-133` | `:128-136` |
| `server/host/limit-takeover.ts:183-184` | `:186-187` |
| `server/index.ts:1657` | `:1658` |
| `server/routines.ts:1142-1144` | `:1142-1144` (the same lines; one line of the block changed) |
| `server/index.ts:13701-13732` | `:13706-13737` (the code changed, see P459) |
| `server/index.ts:8373-8374` | `:8386-8387` |
| `server/host/limit-takeover.ts:89-93` | `:92-96` |
| `server/drivers/acp/grok.ts:254-260` | `:255-261` |
| `server/drivers/acp/core.ts:1370-1380` | `:1366-1376` |
| `server/host/chief-notices.ts:110-120` | `:131-141` |
| `server/index.ts:7443` | `:7456` |
| `server/index.ts:11919` | `:11924` |
| `server/drivers/acp/core.ts:1150-1181` | `:1144-1175` |
| `server/drivers/acp/acp.test.ts:3195-3231` | `:3250-3286` |
| `server/drivers/acp/core.ts:1108-1116` | `:1102-1110` |
| `src/components/SidebarBotMenu.tsx:213-221` | `:217-225` |
| `server/index.ts:8450` | `:8463` |
| `server/host/chief-notices.ts:181-192` | `:224-235` |
| `server/host/limit-takeover.ts:193-197` | `:196-200` |
| `server/host/chief-notices.ts:269-278` | `:312-321` |

## New proposals from the update to `fa1a92378` (after v0.1.187)

The main session gives these proposals their P-numbers. The lines are at
`fa1a92378`.

- **P967 (plan, new step "Recovery and pausing" of P469, `bot-core`, with
  P456, P790 and P470). A move points to its hold, and an early end of the
  hold frees each move in the same transaction.**
  - Follows the reference: when a usage read shows that a hold is over
    before its named reset, the conversations that moved because of that
    hold go back at their next turn (commit `58a080607`,
    `server/limit-resets.ts:272-278`, `server/limit-failover.ts:141-154`).
  - Ours: a row of the moves table (P456) keeps the id of the hold that
    caused it. When the runtime ends a hold early, it changes the hold and
    each move row with that id in one transaction. A driver capability
    (P470) says that the usage meter of the engine holds the engine. The
    runtime reads only that flag, never the name of a driver.
  - **Problem in the reference:** the server frees the moves only for a
    Codex engine (`server/index.ts:8633`), although the clock ends the
    hold early for each engine whose meter holds it, Claude and OpenCode
    too (`server/limit-resets.ts:22`, `:25-26`, `:272`). So a Claude
    conversation stays on its backup until the old reset, although fresh
    usage shows that Claude has room again. A move finds its hold by
    time: the two times must be within 60 s (`HOLD_MATCH_MS`,
    `server/limit-failover.ts:73-74`, `:148`). A move at the start of a
    turn keeps the reset of the clock, which can be a later usage window
    (`server/host/limit-takeover.ts:284-287`,
    `server/limit-resets.ts:143-148`), so that move does not match. That
    last point is inferred: no test covers it. The two files are saved in
    two writes (`server/limit-failover.ts:152`,
    `server/limit-resets.ts:280`). The release problem: section 6 row "A
    bot at a usage limit" of `../research/changelog.md` (the conversation
    stays on its backup longer than it must).
  - Options:
    - a. Follow the reference: free the moves early only for an engine
      whose driver has the flag, and set the flag only on the Codex
      adapter.
    - b. Free the moves early for each engine whose meter holds it (the
      flag on each such adapter). Better, a judgment call. The cost: Claude
      can still refuse on a limit that its usage windows do not show, and
      that refusal holds the engine again (`server/limit-resets.ts:55-58`).
      Then the conversation goes back to Claude, is refused, and moves to
      the backup again. The person sees "back on Claude" and then a new
      limit notice. This can be the reason why the reference frees the
      moves early only for Codex. Inferred: the commit text gives no
      reason.
  - P965 of [`engines-and-accounts.md`](engines-and-accounts.md) gives the
    same gate by driver name as new facts for P507. That plan file points
    here for the failover itself.
  - New facts (v0.1.190): the gate by driver name did not change. It is
    now at `server/index.ts:8637`.

## New proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line in this
section is at `54a74441f`.

- **P998 (plan, new step "Recovery and pausing" of P469, `bot-core`, with
  P461). The outcome of a hand-off carries a typed limit stop.**
  - Follows the reference: a hand-off that hit a usage limit after part of
    the work is not sent again, and the asking bot hears it
    (`server/host/peer-limit-resend.ts:147`, `:125-131`, commit
    `e496e74cf`).
  - Ours: the outcome of a hand-off has the field
    `limit: Option<LimitStop>`, with
    `LimitStop { scope, ran: PartlyRan, next: NextCarrier }`.
    `NextCarrier` is `Backup(selection)` or `WaitsForReset(Option<time>)`.
    The runtime gets `next` from the same function that the take-over uses
    to choose the next backup, with all its checks. The field also lists the
    steps that ran, from the stored rows of the turn. The text that opens
    the next turn of the asking bot comes from this stored field, never from
    model output (`AGENTS.md`).
  - **Problem in the reference:** the note names a backup from
    `nextBackup()` (`server/host/peer-limit-resend.ts:127-129`). The real
    switch runs three more checks: `checkedTaskModelSwitch`, the pinned
    working folder and `policyModelRefusal` (`:203-207`). So the note can
    say "Its backup AI X takes its next work" when the next switch refuses
    X. Inferred, not tested. The note is plain text at the end of the
    outcome text (`:84-86`), and it does not say which steps ran. So the
    asking bot can do a step again, or leave a step undone. The release
    problem: "The same work done or delivered two times, or lost"
    (v0.1.83, v0.1.178).
- **P1000 (plan, step 9, `bot-engine`). A steer that comes before the engine
  accepted the prompt is held.**
  - Ours: the adapter holds a steer that comes before the engine accepted
    the prompt of the turn. After the accept, it sends the held steers in
    their order. `steer()` returns a typed outcome: `Held`, `Steered` or
    `Refused { reason }`.
  - Follows the reference in one part: no steer goes to the engine before
    the accept (`server/drivers/pi.ts:442`, `:538`, `:872`, commit
    `54588180f`).
  - **Problem in the reference:** Pi refuses each steer until its prompt is
    accepted (`server/drivers/pi.ts:538`). Pi accepts after its preflight,
    it refuses a prompt while a compaction runs (`:871`), and the driver
    waits up to 120 s for the answer (`:872`). The commit message says that
    each steer in that time goes to the next turn. So the correction of the
    person misses the turn that it was for. Before `54588180f` the same race
    lost the whole turn. The release problem: "The same work done or
    delivered two times, or lost" (v0.1.190, and v0.1.182 "a steered
    message is no longer sent twice").
- **P1004 (decision, new step "Recovery and pausing" of P469, with P455 and
  P789). The default model of the same AI is not added after the person's
  list.**
  - Ours: `chosen_backups` returns only the entries of the person. The
    window offers the default model of the same AI as one entry that the
    person adds with one click.
  - **Problem in the reference:** the person chose a list of backups. At a
    model or credits limit, the code adds the default model of the same AI
    after that list (`server/host/limit-takeover.ts:223`, doc comment
    `:196-201`). The person did not choose that model. Before `8db3a211b`
    it even came first (issue #7855, from the commit message). Whether the
    window shows this model to the person: not checked. Judgment call: no
    row of section 5 of `changelog.md` names it. It goes against the
    section 6 row "A bot at a usage limit". Since v0.1.166 only "a backup
    you chose" takes over. Since v0.1.175 a bot with no backup "stops at the
    limit".
  - Options:
    - a. Follow the reference: add the default model after the list, only
      when the person chose any backup.
    - b. Never add it. The window offers it as one entry of the list.
- **P1005 (plan, step 9, `bot-engine::acp`, with P129). A stream that ends
  with no turn end is a typed driver error.**
  - Ours: the ACP core maps a stream that ends with no turn end to
    `DriverError::StreamEnded { may_have_run }`. `may_have_run` comes from
    the turn state: a tool started or text streamed. The window shows the
    line "check what ran, then send only what remains" from this type,
    beside Retry.
  - **Problem in the reference:** the window finds a dropped stream by a
    regular expression on the English error text of the Cursor CLI
    (`src/components/FailedTurnFix.tsx:27`; the text is in
    `server/drivers/acp/cursor.test.ts:728`). A CLI that changes the words
    loses the line, and nothing reports it. The line does not know if
    anything ran (`FailedTurnFix.tsx:27-28` reads only the text). The
    release problems: "Sign-in to an engine, and engine CLIs that change"
    (v0.1.101, v0.1.178) and "The same work done or delivered two times, or
    lost" (v0.1.108, v0.1.182).
- **P1026 (plan, step 9, `bot-engine`, the Codex adapter, with P461). A
  Codex resume refused by a writer lock rebuilds once.**
  - Follows the reference: another Codex app or process can hold the
    writer lock of the thread. Then the adapter rebuilds the conversation
    one time from the stored chat, with its own notice
    (`server/drivers/codex-errors.ts:162-169`;
    `server/drivers/codex.ts:1281-1287`, `:1327`;
    `server/resume-recovery.ts:48-61`, commit `9a8edf9b2`). The rebuild runs
    only when `may_replay` of P461 is true (`codex.ts:1283`). It does not
    change P461.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`, the tag v0.1.193. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the order
of its table.

- **P1330 (plan, new step "Recovery and pausing" of P469, `bot-core` and
  `bot-engine`, with P457 and P470). How an engine instance bills is a
  typed fact, not a list of driver names.** The account side is in
  P1330 of [`engines-and-accounts.md`](engines-and-accounts.md).
  - Ours: each engine instance has `Billing::Subscription`,
    `Billing::PayPerUse` or `Billing::AccountOnly`. The adapter gives the
    kinds that it can have as a capability. The instance config chooses one
    of them. The rule of P457 reads only this value: another sign-in to the
    same subscription can take a limit only when the limited engine or the
    backup is `PayPerUse`, and never when the backup is `AccountOnly`.
  - Follows the reference in the rule: a pay-per-use key on either side is
    allowed, and two subscription sign-ins are not
    (`server/limit-failover.ts:20-28`, `:27`; commit `fd1cc25148`). The
    callers give the config of the limited engine (`server/index.ts:8419`,
    `server/host/limit-takeover.ts:187`,
    `server/host/peer-limit-resend.ts:121`).
  - **Problem in the reference:** the rule reads three lists by name: the
    subscription drivers (`shared/limit-backup.ts:2`), the account-only
    drivers (`server/limit-failover.ts:16`) and the environment keys that
    bill each use (`:14`). Antigravity was missing from the first list, so
    "a second Google account set as a backup took over" at a usage limit
    (commit `49d6fdcafa`, fixed in v0.1.193). That is the account rotation
    that the reference says "breaks its terms and can get the accounts
    closed". A new engine can repeat this. The release problem: section 6
    row "A bot at a usage limit" (v0.1.166, v0.1.193). `AGENTS.md`: engine
    behaviour is gated by capability flags, never by a driver's name.
  - Importance: medium. It guards the accounts of the person.
- **P1331 (plan, step 9 and the new step of P469, `bot-engine::acp` and
  `bot-core`, with P453, P461 and P462). A sign-in that is lost at the
  end of a turn is a typed reason, and the sign-in resume reads "nothing
  ran".** The `Driver` part is in
  [`driver-contract.md`](driver-contract.md), and the adapter part in
  [`acp-engine-details.md`](acp-engine-details.md).
  - Ours: the ACP adapter maps an empty turn whose stored sign-in is lost
    to `Outcome::Failed(NeedsSignIn)`. The adapter finds that state with
    an async check that has a time limit. The sign-in resume of P462 keeps
    such a turn when `nothing_ran` of P461 is true, not only when the
    prompt was not sent.
  - Follows the reference in the first part: an `end_turn` with no item
    asks the driver hook `signInLost`, and a lost sign-in ends the turn
    `auth_required` with `setup: true`, not `empty_turn`
    (`server/drivers/acp/turn-state.ts:178-182`;
    `server/drivers/acp/driver-hooks.ts:57-59`;
    `server/drivers/acp/kimi.ts:613`; commit `cd3cb098f4`).
  - **Problem in the reference:** the sign-in resume needs `unsent`, and
    the core sets `unsent` only when the prompt was not sent
    (`server/drivers/acp/core.ts:502`). This path always comes after the
    prompt was sent. So the person signs in again, and the turn that
    produced nothing is not sent again; the person must write it again.
    Inferred from the code, not run. The Kimi check reads its credential
    folder with synchronous calls at the end of the turn (`kimi.ts:613`).
    The release problems: 4 "Sign-in to an engine, and engine CLIs that
    change" (v0.1.178 "a brief sign-in hiccup", v0.1.193 kimi-code rotates
    its tokens) and 2 "The same work done or delivered two times, or lost"
    (v0.1.108, v0.1.178).
  - The risk of the change: the engine saw the prompt. `nothing_ran` reads
    the stored rows of the turn, so a resend repeats no stored step. A step
    that the engine did and did not report is not in the rows. The author
    decides.
  - Options:
    - a. Follow the reference: no resume for this path.
    - b. Resume it when `nothing_ran` is true.
  - Importance: medium.

## New facts from the update to `eb9059671` (v0.1.193)

- **P453 and P470:** Anthropic's spend limit of an API key is now a usage
  limit. `USAGE_LIMIT` matches "reached your specified API usage limits"
  before the `400` row (`server/drivers/retry.ts:55`, `:70`, `:75`; commit
  `a224fc748b`). The answer is HTTP 400, so only the words tell it from a
  bad request. This is one more text for the flag "how the engine marks a
  usage limit" of P470.
- **P457:** the rule changed in two ways (see P1330): a key on either side
  is allowed (`fd1cc25148`), and an Antigravity backup never takes a limit
  from another Antigravity sign-in (`49d6fdcafa`). The cited
  `server/limit-failover.ts:18-31` is `:20-28` at `eb9059671`, and
  `server/host/limit-takeover.ts:183-184` is `:186-187`.
- **P461:** the memory wrapper of the registry now throws
  `TurnNotStartedError` with the turn id of its owner when it knows it
  (`server/engine-memory.ts:937`, train Z1 `52e796a492`). The take-over
  rule did not change.
- **P456:** the cap of 500 moves is at `server/limit-failover.ts:122`.
- **For the lead:** `c08ab31bbb` adds `server/host/continue-after-limit.ts`
  and changes `server/routes/limit-resets.ts`. This group did not read
  them. Section 3.7 of the research file and P468 can change.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`, the tag v0.1.195. The problem numbers count the rows of
section 5 of [`../research/changelog.md`](../research/changelog.md) from 1,
in the order of its table. The P-numbers of this update continue from
[`usage-and-budgets.md`](usage-and-budgets.md).

- **P1417 (plan, new step "Recovery and pausing" of P469, `bot-core`, with
  P456 and P790). A hold is keyed by the account and by the person who
  owns the sign-in.**
  - **Problem in the reference:** in v0.1.194 one person's own Claude limit
    held Claude for the whole team. The v0.1.195 repair keeps no hold at
    all for a Team Cloud Claude account on each person's own subscription:
    no limit clock (`server/index.ts:6298`), no backup at the start
    (`:8280`) and no hold after a refusal (`:8360`; commit `91420a8c69`).
    Inferred from the cited lines: each later turn of the person at the
    limit starts Claude, meets the limit and only then tries a backup. The
    release problems: 16 "One slow or stuck part blocks all the others"
    (v0.1.194, v0.1.195) and section 6 row "A bot at a usage limit"
    (v0.1.166, v0.1.195).
  - Ours: the key of a hold is `(engine_instance, owner)`. `owner` is
    `Shared` for a sign-in that serves the whole team, and `Person(id)` for
    a sign-in of one person. A turn reads only the hold of the sign-in that
    would run it. So flow A (a known hold sends the turn to the backup at
    the start) works for one person, and the other people of the team keep
    the engine.
  - Importance: medium. It matters as soon as one engine instance serves
    the sign-ins of several people.
- **P1418 (plan, step 3 and the new step of P469, `bot-engine` and
  `bot-core`, with P453). An account that is not ready is a typed refusal
  of its own.**
  - **Problem in the reference:** when the move of the old team Claude
    sign-in fails, every turn of the account gets the usual "sign in with
    your own account" text, and the move is tried again at most once a
    minute (`server/engine-homes/own-claude.ts:96-107`, `:141-145`,
    `:72-74`; commit `7e4292ccca`). The person signs in, and nothing
    changes. This is a judgment call: the state can end by itself at the
    next try, and no release line names it.
  - Ours: `NotStarted { reason: AccountNotReady { retry_at } }`. The
    runtime tells an admin, not the person who wrote, and the window does
    not ask that person to sign in.
  - Importance: low.

## New facts from the update to `26a102f16` (v0.1.195)

- **P465:** a Claude Stop is now graceful. The driver sends
  `query.interrupt()` and closes the process only when the turn does not
  end in 10 s (`server/drivers/claude.ts:295-296`, `:1559-1584`; commit
  `963b643762`). `interruptTurn` does not wait for that end (`:1725`), so
  the stop loop of a pause still does not know when Claude stopped. New
  risk: after Stop, the driver hides assistant text and hidden tool results
  (`:1157-1161`, `:1282`; commit `8b015a5728`). Inferred: a paused Claude
  bot can run a tool for up to 10 s with no line in the window. This
  supports P465: the limit and the report belong in the runtime.
- **P467:** the old CLI engine (the steering engine) is gone (commit
  `08555d2757`). The image hook `acceptsUnadvertisedImages` is still in
  the ACP core (`server/drivers/acp/core.ts:132`, `:1113`), but no driver
  sets it now. The cited `server/drivers/acp/grok.ts:254-260` is deleted.
  The exception of P467 for a runtime that says "no" but accepts images
  has no case in the reference now.
- **P791:** the source of the throttle words of P791,
  `server/drivers/acp/grok-signals.ts`, is deleted (commit `08555d2757`).
  The SDK coding engine maps an SDK `RateLimitError` to an account error
  (`server/drivers/grok-build/driver.ts:154-160`), and the ACP core gives
  such an error with "rate limit", "429" or "too many requests" the usage
  limit `{ limit: "engine" }` (`server/drivers/acp/core.ts:1376`;
  `server/drivers/acp/quiet-status.ts:328`). Inferred: a short throttle of
  that engine is a usage limit again. `server/drivers/retry.ts` still
  tells the two kinds apart for other engines. This supports P791.
- **P791 and P453:** a routine is "signed out" only on the engine's own
  sign-in signal, not on a 401, a 403 or "forbidden" from a tool or a
  broker (`server/routine-recovery.ts:119-120`; commit `8c372723c1`,
  v0.1.194). A typed cause from the driver, as P453 asks, makes this rule
  a match and not a text check.
- **P470 and P1330:** the lists by name changed. `REPORTED_DRIVERS` is now
  claude, codex and opencode (`server/limit-resets.ts:22`).
  `SUBSCRIPTION_DRIVERS` adds the SDK coding engine
  (`shared/limit-backup.ts:2`). The plan usage read of the old CLI engine
  is gone (`server/plan-usage.ts:14`, `:131`). The SDK coding engine got a
  usage read in `08555d2757`, and `1851bae26a` removed it in the same
  release (from the commit subjects). Each change edits a list by name.
  This supports P470 and P1330. The cited `server/index.ts:8419` of P1330
  is `:8412`.
- **P1005:** the Cursor engine is gone (commit `08555d2757`), with
  `server/drivers/acp/cursor.test.ts`. No code in `server/` now makes the
  text "Stream ended without turnEnded". Only the regular expression of
  the window stays (`src/components/FailedTurnFix.tsx:27`). P1005 still
  holds for other ACP engines: the type comes from the turn state, not
  from a text.
- **P1331:** the cited `server/drivers/acp/core.ts:502` is `:500`.
- **P464 and P467:** they cite `server/drivers/acp/grok.ts:254-260`. That
  file is deleted in v0.1.194. The cites stay as history.
- **For the lead (no proposal):** a bot no longer shows "unavailable,
  needs setup" once its new default engine answers (`server/host/setup-recovered.ts:35`,
  `:41`). From the release note of v0.1.194: "a bot stops showing
  unavailable — needs setup once its new default AI answers".
- No proposal of this file becomes wrong or not needed in this range. None
  is overtaken by v0.1.195.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The research file has the changes in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference here is at
`2bd09a761d`, the tag v0.1.197. The main session gives the P-numbers.

- **P1602 (plan, new step "Recovery and pausing" of P469, `bot-core`,
  extends P789). The server computes the compatibility of each backup and
  sends it with the bot. The window does not run the rule.** One function
  in `bot-core` gives `Compatibility { Ok, NoWorkspace,
  MissingTools(Vec<ToolMount>) }` for a main engine and a backup, from the
  full capability record. The save of a bot's list, the save of the
  installation backup, the take-over and the bot's wire record all read
  that one result. A change of the main model computes it again for each
  saved entry. The window shows the typed reason, and it names the missing
  tools.
  - Problem in the reference: one shared check runs on two different
    capability sets. The server passes the raw adapter capabilities
    (`server/routes/bot-patch.ts:307`; `server/host/limit-takeover.ts:45`).
    The window gets a copied subset from `registry.describe`, with no
    `customMcp` (`server/harness/registry.ts:715-731`). So the window
    shows no mark for a backup that lacks the person's MCP servers, while
    the server refuses it at save and the take-over skips it
    (`shared/recovery-compatibility.ts:12-13`, `:20`;
    `server/host/limit-takeover.ts:191-192`). The skip at the limit is
    silent again for that flag. The installation backup still has no check
    (no caller in `server/routes/config.ts`). The release problem: section
    6 of the changelog, row "A bot at a usage limit" (v0.1.166, v0.1.175:
    with no usable backup the bot "stops at the limit"; v0.1.190; v0.1.193).
  - Importance: medium.

### Proposals that the range changes (v0.1.197)

- **P789:** the reference now does a part of option b. Commit `43859390f0`
  (v0.1.196) moves the rule to `shared/recovery-compatibility.ts:1-22`,
  and the Simple card marks a saved entry that cannot take over. It is a
  mark of the window only, not a typed state of the server. P1602 gives the
  server form of option b. The cited `server/automatic-recovery.ts:34-43`
  is now `:34-38`, and the list of driver names "works in files" is
  `shared/recovery-compatibility.ts:2-4`.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`, the tag v0.1.198.

### Proposals that this update changes

- **P467:** the note of v0.1.195 is overtaken by v0.1.196. The returned
  CLI engine sets `acceptsUnadvertisedImages` again
  (`server/drivers/acp/grok.ts:257-262`, `:515`, commit `9364a21d41`). So
  the exception of P467 for a runtime that says "no" but accepts images
  has a case in the reference again.
- **P464 and P467:** the cited `server/drivers/acp/grok.ts:254-260` is
  `:257-262`. The cites are current again, not history.
- **P791:** the note of v0.1.195 is half overtaken. For the returned CLI
  engine, a short throttle of a provider is a rate limit again
  (`server/drivers/acp/grok-signals.ts:37-47`). For the SDK coding
  engine, the note of v0.1.195 stays. So two engines of one vendor give
  two classes to one kind of failure. This supports P791.
- **P1602:** the copied subset of `registry.describe` is at
  `server/harness/registry.ts:722-738`. It now has `nativeImageInput`
  (commit `b376a3cea9`), and it still has no `customMcp`. The problem of
  P1602 did not change.
- **P1330:** the cited `server/index.ts:8420` (at `2bd09a761d`) is
  `:8418`.

### New facts for proposals that exist

- **P465:** a Stop can now come while a turn waits at the engine gate of
  an update (`server/engine-gate.ts:79-107`, commit `5cb1bf1b0d`). The
  gate does not end the wait. It interrupts the turn as soon as it starts
  (`:93`, `:100-102`). Inferred: the stop of a pause can start an engine
  process for a moment. This supports P465 and P1653 of the plan
  `driver-contract.md`.
- **P1418:** the text of its problem is exact. While the move is not
  done, the account refuses with `ownSignInRefusal`
  (`server/engine-homes/own-claude.ts:144-145`). A person's own chat gets
  `chat.notice.engineOwnSignIn`, which asks the person to sign in. A
  shared chat gets `engineOwnSignInShared`, which asks for a team API key
  (`own-claude.ts:72-74`; `server/chat-notices.ts:138-139`; commit
  `680813cc4b`, v0.1.194). Neither text says that the account is not
  ready. This supports P1418.

### New proposals of batch 23

None. The facts of this update fit the proposals above.

## Update to `741b0e8684` (after v0.1.198), batch 24

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`. The lead gives these proposals their P-numbers.

- **P1719 (plan, step of the backups, `bot-core`). An account with no plan
  that permits the engine is its own hold, not a sign-out.** The driver
  returns a typed account refusal `PlanRequired`. The runtime holds the
  engine with that reason, sends the next turns to a backup, and ends the
  hold when the status of the engine says that the plan is present. The
  notice tells the person to change the plan, not to sign in.
  - **Problem in the reference:** the SDK coding engine maps a plan
    refusal to `inactive_subscription` (`server/drivers/grok-build/driver.ts:171-176`).
    The ACP core settles such a turn `auth_required`
    (`server/drivers/acp/core.ts:1348`, `:1389`). The take-over then holds
    the engine as signed out (`server/host/limit-takeover.ts:94-96`,
    `:333`). That hold ends only at a new sign-in or a turn that works
    (`:167-170`). Inferred: a person who buys a plan keeps the backup until
    a turn on this engine is tried. Also, `signedOutStop` tells a sign-out
    from a plan refusal only by words of the error text (`:95`). Not
    tested. The release problem: "Sign-in to an engine, and engine CLIs
    that change".
  - Follows the reference: the status of the engine shows the plan
    refusal (`paidPlanRequired`, `grok-build/driver.ts:205-210`), and the
    backup carries on.
  - Importance: medium. It applies to each engine whose service sells
    plans.

## Update to `551b3a887f` (v0.1.199 and after), batch 25

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The lead gives the new proposal its P-number.

- **P462. New facts:** the rule of P462 still holds. A pass removes a
  wait after one try, also when `startTurn` throws
  (`server/host/sign-in-resume.ts:192-212`). The old cites `:119-134` and
  `:183-194` are now `:135-150` and `:192-212`. A refusal during the
  dispatch of the resend goes through `server/index.ts:8468` and can make
  a new wait. When `startTurn` itself throws, no new wait is made, and
  since `8dfc8b0f8d` the conversation stays marked `waiting-on-you`
  (`:199-210`). Which errors throw there was not traced.
- **P1760 (plan, step of the backups, `bot-core`). "Waits on the
  person" comes from the stored waits, not from a separate mark.**
  - **Problem in the reference:** the mark `waiting-on-you` is a field of
    the task, apart from the waits. A refused start of a person's turn
    sets the mark also when no sign-in wait is made
    (`server/index.ts:8468`). No later success clears such a mark
    (`server/host/setup-recovered.ts:43`). When the resend of a wait
    throws in `startTurn`, the wait goes and the mark stays
    (`server/host/sign-in-resume.ts:199-210`). A restart
    sets every mark to `idle` (`server/store.ts:518-521`), and the load of
    sign-in waits sets no mark again (`sign-in-resume.ts:105-124`).
    Only cards get their mark back (`server/host/person-waits.ts:171-183`).
    So the mark can stay with no wait, and a wait can stay with no mark.
    Inferred, not tested. The release problems: "A turn or a wait that
    does not end" (v0.1.153) and "State lost at a restart or a crash".
  - What: a conversation waits on the person while at least one stored
    wait row is open: a card, a question, or a sign-in wait for an engine.
    The runtime reads this state from those rows. It keeps no second flag.
    A sign-in wait is a typed row, `PersonWait::SignIn { engine }`, next
    to `PersonWait::Card`. Each change of a wait row writes the row and
    its event in one transaction. The status that teammates read follows
    the same rows.
  - Follows the reference: a signed-out turn of the person's own request
    waits on the person, and not "needs setup" (`index.ts:6643`,
    `:6666-6667`). Teammates read the status `waiting-on-user`
    (`server/peer-roster.ts:115-127`). A later successful turn on the same
    engine clears the mark of a marked conversation
    (`server/host/setup-recovered.ts:41-46`).
  - Done when: tests with a fake driver and an in-memory store show three
    things. A refused start with no wait leaves the conversation `Idle`.
    A resend that fails keeps the wait (P462) and the state. After a
    reload of the store, a saved sign-in wait still shows "waits on the
    person".
  - Importance: medium. The wrong state does not block a new turn, but a
    person and the teammates read a wrong status.
  - Related: P462 (keep a failed resend), P1719 (a plan refusal as its own
    hold).

## Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The lead gives each new proposal its P-number.

- **P1809 (plan, step of the store, `bot-core`). A limit that an
  operator or an admin sets is a stored row with its event. It is in
  force only after the transaction commits.**
  - **Problem in the reference:** state lost at a restart or a crash
    (changelog section 5, 6 of 6 periods: Delegations "survive a
    restart", v0.1.24; "keep turns waiting for capture across a restart",
    v0.1.107). The Admin's word on the limit of turns goes in force
    first. The save comes after it. When the save fails, the word stays
    in force, and the next restart loses it
    (`server/host/cloud-turn-cap.ts:285-292`). The answer then has
    `kept: false` (`:299`). The Admin is not told to send it again, and
    nothing on the home tries the save again. A home restored from an old
    copy of the data folder runs with an old word until the Admin sends
    the plan again (`docs/cloud-turn-cap.md:214-218`).
  - Why: a limit that is in force but not stored makes the home act in
    two ways before and after a restart, and nobody sees why.
  - Options:
    1. Copy the reference: in force first, save after, report
       `kept: false`.
    2. Write the row of the limit and its event in one transaction. Put
       the limit in force only after the commit. When the write fails,
       return the typed refusal `LimitRefused::NotStored` to the caller,
       and keep the old limit in force.
  - Choice: option 2. It follows our rule that every state change writes
    the row and its event in one transaction before anything acts on it.
  - Follows the reference: a switch on the machine itself wins over the
    stored word (`cloud-turn-cap.ts:253-255`). A word that the server
    cannot read changes nothing and is answered with `taken: false`
    (`:281-283`, `:299`). A workspace export does not carry the limit of
    one host (`server/workspace-backup.ts:43`).
  - Done when: a test with an in-memory store makes the write fail. The
    caller gets `NotStored`, the old limit stays in force, and the store
    has no event. A test with a good write restarts the runtime on the
    same store and finds the new limit.
  - Importance: medium. It applies to each setting that an admin sends
    over the network.
- **P1810 (plan, step of the runtime, `bot-core`). A turn stopped while
  it waits for a place names the wait it was in.**
  - **Problem in the reference:** a judgment call. A turn stopped while it
    waits at the gate always fails with "stopped while waiting for
    memory" (`server/engine-memory.ts:953`). Since `706bcccac4` the turn
    can also wait for the plan's limit or the Cloud's own limit
    (`:356-366`). The text then names the wrong cause.
  - Why: the person reads the error line to decide what to do. "Memory"
    leads them to a bigger machine when the real cause is the number of
    turns at once.
  - Options:
    1. A neutral text, "stopped before it started". It is correct but
       says less.
    2. The refusal `TurnNotStarted { cause: WaitCause, stopped_by:
       Person | NewerTurn | Shutdown }`, with `WaitCause` of P1807. The
       text is a `match` on these two fields.
  - Choice: option 2, after P1807.
  - Follows the reference: the refusal carries the turn id of the owner
    when the wrapper knows it (`engine-memory.ts:953`). A newer turn on
    the thread ends the earlier wait (`:948-950`).
  - Done when: a test stops a turn in each `WaitCause` and checks the
    text and the turn id.
  - Importance: low.
- **New facts for P1760 (the mark `waiting-on-you`):**
  `server/host/setup-recovered.ts` does not change in this range. The
  cite `setup-recovered.ts:43` still holds. The cite `index.ts:8468` is
  `:8457` at `3597bf62b6`. `server/host/sign-in-resume.ts` does not
  change, so its cites hold.
- No proposal of this file becomes wrong or not needed in this range.
