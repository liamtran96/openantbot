# Plan: Bot to bot across servers

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. The section
"New proposals from the update to `2bd09a761d` (v0.1.197)" has P1587 to P1591,
with lines at `2bd09a761d`.

Batch 26 (2026-12-12): the range `551b3a887f..3597bf62b6` (v0.1.200 and
v0.1.201) was read for this file. The section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)" is at the end. It has P1895 and P1896.

Batch 25 (2026-12-09): the range `741b0e8684..551b3a887f` (v0.1.199 and
after) was read for this file. The section "Changes up to `551b3a887f`
(v0.1.199 and after)" is at the end. It narrows P1636 and P1591. No new
proposal.

Batch 24 (2026-12-08): the range `68e42e6e61..741b0e8684` (after
v0.1.198) was read for this file. The section "Changes up to `741b0e8684`
(after v0.1.198)" is at the end. No new proposal.

Batch 23 (2026-12-07): the notes of batches 20, 21 and 22 were applied.
The section "Corrections at `68e42e6e61` (batch 23)" is at the end. No new
proposal.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This update
covers only the range `eb9059671..26a102f16`.

The proposals from the research file
[`../research/features/remote-bots.md`](../research/features/remote-bots.md)
(batch 12, reference commit `42f86aefd`). The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** none yet. P669 decides the scope. P670 and P671 go to step 13,
  P678 to step 14, and P675 to step 6. P677 extends P356. P672, P673, P674,
  P676 and P679 wait for the step that P669 gives.
- **State:** all open. Decide P669 first. The receiving side is a Bot API
  that another server must reach, and D10 binds each listener to
  `127.0.0.1`. The sending side is only an outgoing HTTPS client.
- **The main finding:** an admin saves a teammate on another server with
  its address and a Bot API key (`server/remote-teammates.ts`). A local bot
  gives it work with `coordinate_bots` to a bot id that starts with
  `remote-` (`server/host/remote-teammate-handoff.ts:21`). The sending side
  writes a marker before each send, then reads the remote thread with a
  backoff. Each read renews the progress of the node, so only the limits of
  the other server end the wait (`remote-teammate-handoff.ts:228-231`). An
  approval on the other server completes the hand-off as a success, and
  "Nothing more comes back" (`:225-227`).

## Proposals

They are in order of importance. Decide P669 first: each other proposal waits for its answer.

### P669. A decision: the scope of this feature (`docs/decisions.md`)

- **Problem in the reference:** the feature needs two sides. The receiving
  side is a Bot API that another server must reach. The reference serves it
  on its webhook receiver port (`server/index.ts:9365-9368`,
  `server/webhook-ingress.ts:98-110`, `server/bot-api-host.ts:248-335`). Our
  D10 binds each listener to `127.0.0.1` and says that a server on a remote
  machine is not planned. Our D14 says "No HTTP server in the plan". The
  sending side is only an outgoing HTTPS client
  (`server/remote-teammates.ts:223-335`). D10 does not stop that.
- **Reason:** without this decision, each other proposal of this file has no
  step. The row of `bot-api.md` in `reference-features.md` is in the group
  "no" (not planned), so the receiving side is already out.
- **Options:**
  - (a) The whole feature stays "later". Record that the receiving Bot API
    is not planned under D10 and D14. Recommended: we have no server of our
    own that a remote bot can call, and the sending side alone can talk only
    to a server of the reference project.
  - (b) Build the sending side only, as a client of the Bot API of the
    reference project. Record that the outgoing call is permitted by D10
    and that the receiving side stays not planned.
- **Release problem:** none. This is a scope decision, not a fix.
- **Change to `docs/decisions.md`:** a new decision with "What" (option a or
  b), "Why" (D10, D14, the group "no" of the Bot API) and "References"
  (`docs/bot-api.md:138-189`, `server/host/remote-teammate-handoff.ts`,
  `server/remote-teammates.ts`, `server/bot-api-host.ts`).

### P670. A deadline for remote work that `progress()` does not renew (step 13)

- **Problem in the reference:** the sending side has no deadline of its own.
  While the other server answers "working", the loop reads again after
  30 s, 60 s, then each 120 s (`server/host/remote-teammate-handoff.ts:23-25`,
  `:228-231`). Each read calls `coordinator.progress()` (`:228`, `:238`).
  `progress()` renews the activity of the root
  (`server/runtime/runtime.ts:655-661`). The root stall of 4 hours checks
  that activity (`runtime.ts:357-363`, `server/runtime/types.ts:382`). The
  turn stall is 24 hours (`server/runtime-coordinator.ts:42`). So only the
  limits of the other server end the wait. A busy state that stays on the
  remote thread gives "working" with no end (`server/bot-api-host.ts:153`).
- **Section 5 theme:** "A turn or a wait that does not end" (v0.1.71
  "Recover a thread whose resume never answers", v0.1.85, v0.1.153 "closes
  after three, instead of waiting forever").
- **Reason:** the deadline of the hand-off is then a fact on the row that
  survives a restart, not a side effect of the activity clocks.
- **Options:**
  - (a) A general deadline on each assignment row, set at enqueue, that no
    progress renews. Remote work gets a default (for example 24 hours).
  - (b) A deadline only for remote nodes, inside the remote runner.
  - Recommended: (a). The runtime of step 13 owns all work state, and one
    rule covers local and remote work.
- **Change to `docs/plan/README.md`:** step 13 gets the proposal. The row
  "A turn or a wait that does not end" of the table "The problems of the
  reference, and the proposals" gets its P-number.

### P671. The remote thread id on the assignment row, in one transaction (step 13)

- **Problem in the reference:** the sending side keeps its "sent" markers
  and the remote conversations in a second file,
  `remote-teammate-work.json` (`server/host/remote-teammate-handoff.ts:41-48`,
  `server/index.ts:3843`). It writes the marker before the send (`:207-210`).
  At start, a file that is not JSON is ignored with a log line, and a JSON
  file with a wrong shape is ignored with no log line (`:89-96`). The code
  does not mark the file as unreadable, so the next `save()` writes the
  empty state over the damaged file (`:97-100`). A running node then has no
  marker, and `runRemote` sends the work again (`:195-210`). The result of
  the save after the first answer is not checked (`:219`).
  `docs/runtime-contract.md:3` says "nothing outside the module may hold work
  state of its own".
- **Section 5 themes:** "The same work done two times, or lost" (v0.1.74
  "prevent duplicate jobs across restarts", v0.1.108 "never append or rerun a
  queued send twice after a crash"). "State lost at a restart" (v0.1.24,
  v0.1.165). "A file written over after a failed read" (v0.1.103, v0.1.107,
  v0.1.151).
- **Reason:** one store, and the row and its event in one transaction
  (`AGENTS.md`). A failed read of the store is a typed error, and no save is
  possible after it (`changelog.md` section 7).
- **Options:**
  - (a) A field `remote_thread` (or a general "outward reference") on the
    assignment row, and a table of remote conversations in `runtime.db`.
    Recommended.
  - (b) Follow the reference: a separate file, but with the "unreadable"
    guard that `server/remote-teammates.ts:193-195` has.
- **Change to `docs/plan/README.md`:** step 13. Three rows of the problems
  table: "The same work done two times, or lost", "State lost at a
  restart", "A file written over after a failed read".

### P672. An approval on the other side does not end the hand-off (step 14, later)

- **Problem in the reference:** when the other server answers
  `needs_approval`, the sending side completes the hand-off as a success:
  "<name> (a bot on another server) stopped to ask its owner for an
  approval, which only that owner can give in their own app. Nothing more
  comes back from this hand-off." (`server/host/remote-teammate-handoff.ts:225-227`).
  The other server keeps the turn and runs it after the approval
  (`server/bot-api-host.test.ts:206-227`). The reply after the approval
  never reaches the sender.
- **Section 5 theme:** "The same work done two times, or lost" (v0.1.83
  "send each teammate result once", v0.1.178 "a hand-off whose file went
  missing is still delivered").
- **Reason:** the result comes back to the bot that asked for it.
- **Options:**
  - (a) Keep the node waiting. Read the remote thread at a slow pace,
    within the deadline of P670. Tell the sender that the work waits for an
    approval there. Recommended.
  - (b) Follow the reference, and add the text "ask again later" to the
    result.
- **Change to `docs/plan/README.md`:** the proposal of this feature, with
  the step of P669. Row "The same work done two times, or lost".

### P673. A failed remote turn is a failure, not an empty reply (later)

- **Problem in the reference:** after a 202, the sending side reads the
  thread with a GET. `threadState` gives `{reply, thread}` when the thread
  is not busy and has no card. It does not check whether the turn ended
  well (`server/bot-api-host.ts:146-155`). A turn that failed with no bot
  text gives `{reply: ""}`. The sending side then completes the hand-off as
  a success with an empty reply (`server/host/remote-teammate-handoff.ts:221-223`).
  The test `server/bot-api-host.test.ts:561-633` shows `{reply: ""}` after a
  refused retry. This comes from reading. No test runs it across servers.
- **Section 5 theme:** "The same work done two times, or lost".
- **Reason:** the sender must know that the work failed, so that it can
  report it or try again.
- **Options:**
  - (a) A typed outcome in the answer (replied, failed, waiting), and an
    empty reply counts as a failure on the sending side. Recommended.
  - (b) Only the sending side check: an empty reply is a failure.
- **Change to `docs/plan/README.md`:** with P672. Row "The same work done two
  times, or lost".

### P674. A request id on each send (later, a protocol change)

- **Problem in the reference:** the POST has only `{message, thread?,
  wait}`. It has no request id and no idempotency key
  (`server/remote-teammates.ts:223-230`, `server/bot-api-host.ts:31-36`).
  The receiver also ignores the header `idempotency-key`: the Bot API door
  returns before that code (`server/webhook-ingress.ts:77-84`, `:98-110`).
  So the sending side never sends again after a timeout or a network error
  on a send, and the work fails at once
  (`server/host/remote-teammate-handoff.ts:235-236`). A lost 202 answer also
  loses the remote thread id (`server/bot-api-host.ts:23-24`).
- **Section 5 theme:** "The same work done two times, or lost" (v0.1.108,
  v0.1.150 "A Claude turn is never sent twice").
- **Reason:** with the assignment id as the key, the sender can send again,
  and the receiver gives the same thread. A network error then does not
  lose the work.
- **Options:**
  - (a) The sending side sends the assignment id as `Idempotency-Key`, and
    our receiver (if we build one) gives the same thread for the same key.
  - (b) Follow the reference: no retry of a send.
  - The reference receiver does not read the key, so (a) helps only between
    two of our servers. With P669 option (b), only (b) is possible.
- **Change to `docs/plan/README.md`:** with P669. Row "The same work done two
  times, or lost".

### P675. The remote key in the secret store (step 6)

- **Problem in the reference:** the key is plain text in
  `remote-teammates.json`, protected only by the file mode 0600
  (`server/remote-teammates.ts:1-3`, `:82`, `:200`). The reference keeps
  other credentials encrypted, for example `logins.json.enc`
  (`server/workspace-backup-policy.ts:43-58`). It does well in other places:
  no redirect (`:258`), the DNS check on each connection (`:49-60`), the key
  out of each answer (`:87-89`, `:283-285`) and out of backups
  (`server/workspace-backup-policy.ts:41-42`).
- **Section 5 theme:** "A secret or an access right in the wrong place"
  (v0.1.151, v0.1.152 "provider keys in the encrypted store of the
  desktop").
- **Reason:** one secret store for all keys, with a key type that has no
  `Debug` output of its value (`changelog.md` section 7).
- **Options:**
  - (a) The key goes in the secret store of step 6. The settings file keeps
    only a reference. Recommended.
  - (b) Follow the reference: a file with mode 0600, and keep the other
    protections.
- **Change to `docs/plan/README.md`:** step 6 gets a note for this key
  type. Row "A secret in the wrong place".

### P676. Which local bots may reach a remote teammate (step 14, later)

- **Problem in the reference:** `list_bots` adds each remote teammate for
  each caller, with no filter for the sender (`server/index.ts:13018`). So
  each local bot can spend the key of the admin. Only work from outside and
  guest work are refused (`server/index.ts:3843`,
  `server/host/outside-lineage.ts:12`).
- **Section 5 theme:** "A secret or an access right in the wrong place"
  (v0.1.178 "Automations stay within the accounts each bot may use.",
  v0.1.181 "each bot reaches only its own AI account's sign-in").
- **Reason:** the admin decides which bots may use a key, as for the
  accounts of connected apps.
- **Options:**
  - (a) A list of the bots that may reach each remote teammate. The default
    is all bots, so the default follows the reference. Recommended.
  - (b) Follow the reference.
- **Change to `docs/plan/README.md`:** with P669. Row "A secret in the wrong
  place".

### P677. The rework count on the row, also for a remote teammate (extend P356)

- **Problem in the reference:** the remote rework count is in memory, keyed
  by the root of the request and the teammate
  (`server/host/remote-teammate-handoff.ts:85`, `:143`). A restart clears it.
  The window of 6 hours starts again at each rework, because `at` changes
  on each send (`:39`, `:144`, `:158`). The test of `:361-378` does not
  cover a restart.
- **Section 5 theme:** "State lost at a restart".
- **Reason:** P356 already proposes a stored count for each teammate. This
  adds the remote case and the window rule.
- **Options:**
  - (a) Add the remote teammate and the 6-hour window to P356. Recommended.
  - (b) No change to P356, and a separate proposal when P669 gives a step.
- **Change:** `docs/plan/chat-and-teams-site.md`, P356 (see "New facts"
  below). Row "State lost at a restart".

### P678. A typed target in `coordinate_bots` (step 14)

- **Problem in the reference:** an id that starts with `remote-` is a remote
  teammate (`server/host/remote-teammate-handoff.ts:18-21`). No guard stops
  a local bot whose id starts with `remote-`. Name resolution has three
  rules for a local win (`:109-119`).
- **Section 5 theme:** none. A judgment call. The author can keep the
  reference.
- **Reason:** the compiler refuses the wrong state, and our ids are opaque
  (D17).
- **Options:**
  - (a) `enum Target { Local(BotId), Remote(TeammateId) }` in the call
    after resolution. Recommended.
  - (b) Follow the reference: a prefix in a string id.
- **Change to `docs/plan/README.md`:** step 14 gets a note, so that the
  type has room for a later remote target. Judgment-call list of the
  problems table.

### P679. A new key without a new teammate (later)

- **Problem in the reference:** no route changes a teammate. To change the
  key, the admin removes the teammate and adds it again
  (`server/routes/remote-teammates.ts:13-36`, `src/locales/en.json:11178`).
  The new record has a new id (`server/remote-teammates.ts:180`). So the
  `remote-<id>` that the bots know changes, and the remote conversations of
  the old id are lost (`server/host/remote-teammate-handoff.ts:201-203`).
- **Section 5 theme:** none. A judgment call.
- **Reason:** a key changes more often than the teammate.
- **Options:**
  - (a) An edit of the key that keeps the id. Recommended.
  - (b) Follow the reference.
- **Change to `docs/plan/README.md`:** with P669. Judgment-call list.

## New facts for open proposals and done research

Each fact goes to the plan file of its proposal when the author decides it. The facts for done research files go into the record pull request of batch 12.

- **P356** (`docs/plan/chat-and-teams-site.md:77-84`): the remote count is
  keyed by the root of the request and the teammate
  (`server/host/remote-teammate-handoff.ts:143`). The window of 6 hours is
  counted from the last rework, not the first (`:144`, `:158`). Its source
  line `:36-38` is correct. Add `:143-158`.
- **P357** (`message_person`): the v0.1.182 fix "a bot asked to reach
  another bot no longer leaves the request in your Inbox and waits forever"
  is commit `f1b3664bb` (2026-11-26). It changes
  `server/host/message-person-bots.ts`, `server/host/team-messages.ts` and
  `server/bot-link/link.ts`. A `message_person` call with a bot's name is
  refused, not put in the person's Inbox. It is a fact for P357, not for
  this feature.
- **`assignment-runtime.md`, section 9:** the wrapper `remoteHandoff.host`
  is now read (`server/host/remote-teammate-handoff.ts:247-264`). For a
  remote node: `busy` is false, `levelOf` is `full`, `outward` is empty,
  `report` only removes the marker, and `park` and `remind` do nothing. The
  runtime still holds a second node with the same destination thread
  (`server/runtime/runtime.ts:389-403`).
- **`agent-tools.md`:** `list_bots` adds the remote teammates for each
  caller with no filter (`server/index.ts:13018`), unlike the linked bots,
  which `linkedRoster.reaches` filters.
- **`docs/comparison.md`, the Bot API row:** confirmed. The key is `bak_`
  plus 32 random bytes in base64url, and only its SHA-256 is in
  `bot-api.json` with mode 0600 (`server/bot-api.ts:76-82`, `:95`,
  `:265-270`). Add: the limit of 10 calls in 60 s is for each bot, not for
  each caller (`:191-199`), and a GET is not counted
  (`server/bot-api-host.ts:286-292`, `:309`).
- **`chat-and-teams-site.md`:** the release note of v0.1.178
  (`announcements/releases.json:294`) says "A teammate on another server
  gets at most 4 redos per request." `docs/bot-api.md` does not say it.

## Changes to `docs/decisions.md` after the author decides

1. A new decision for P669: the scope of bot to bot across servers.
   Recommended text: "The feature stays later. The receiving Bot API is not
   planned, because D10 binds each listener to `127.0.0.1` and D14 has no
   HTTP server. An outgoing call to another server is permitted by D10."
   References: `docs/bot-api.md:138-189`,
   `server/host/remote-teammate-handoff.ts`, `server/remote-teammates.ts`,
   `server/bot-api-host.ts:248-335`, `server/index.ts:9365-9368`.
2. No other decision changes. D17 already supports P678.

## Proposals from the changes after v0.1.187

From the section "Changes up to `fa1a92378` (after v0.1.187)" of the
research file. The two proposals are about the bot link: the link between
the person's own computer and the person's Cloud (`server/bot-link/`). It
is not the remote teammate of P669, and no research file of ours covers it
(the `own-home.md` rows of `docs/research/reference-features.md` are "not
planned"). They wait until the author gives the bot link a step. Until
then they have no step, and the main session adds them to the list
"Gaps that have no step" of `docs/plan/README.md`. The numbers P957 and P958 are temporary. The main
session gives the P-numbers.

The lines of `server/bot-link/link.ts` in P957 and P958 are at
`26a102f16`. Commit `1c68b23155` (v0.1.195) moved part of `link.ts` into
`link-peers.ts` and `link-files.ts`, with no change of behaviour. The map
of the old and new lines is in the research file, section "Changes up to
`26a102f16` (v0.1.195)".

### P957. One store write for the acknowledgments of one received batch (gap, then step 8 pattern)

- **Follows the reference.** The reference saves a run of "done" frames
  with one write, before the next frame of another type is taken, and
  before `receive` returns (`server/bot-link/ack-batch.ts:8-30`,
  `server/bot-link/link.ts:746`). At `238f2c67e` it wrote and synced the
  whole `bot-link.json` for each acknowledgment (`ack-batch.ts:1-2`).
- **Reason:** one exchange can carry 500 frames (`server/bot-link/link-peers.ts:156-157`). One fsync
  for each frame makes a large batch slow (`server/atomic.ts:64`).
- **Options:**
  - (a) Our bot link, when it has a step, sets the acknowledgments of one
    received batch in one SQLite transaction (step 8 store). The
    transaction commits before the side acts on a later frame of the batch
    and before it answers the exchange. This is the order of the reference
    and of the rule "write the row and its event in one transaction before
    anything acts on it" (`AGENTS.md`). Recommended.
  - (b) One write for each acknowledgment, as at `238f2c67e`.
- **Tests to copy** (`server/bot-link/link-ack-persistence.test.ts:72-145`):
  - one write for 1, 100 and 500 acknowledgments
  - no write for an empty batch, or for an acknowledgment that changes
    nothing
  - the first time of an acknowledgment is kept
  - the acknowledgments before another frame are saved before that frame
    acts.
- **Change to `docs/plan/README.md`:** none now. Add P957 to "Gaps that have
  no step". When the bot link gets a step, link P957 from it.

### P958. A failed acknowledgment write fails the exchange (gap)

- **Problem in the reference:** when each save attempt fails, `receive`
  logs and returns (`server/bot-link/ack-batch.ts:15-17`). The Cloud then
  answers the exchange (`server/routes/bot-link.ts:211`, `:219`), and the
  computer moves its `ack` forward (`server/bot-link/dial.ts:227-228`). So
  the requester drops its "done", and the working side has `ackedAt` only
  in memory (`link.ts:400`). Nothing tries the write again. Only the next
  save of another change writes it
  (`server/bot-link/link-ack-persistence.test.ts:147-163`, `:178-195`). A
  restart before that sends each of those results again (`link.ts:699`)
  with its returned files (`link.ts:269`, `:271-283`). The requester does
  not give the result to the bot two times (`link.ts:372-379`), so the cost
  is the frames and the files that cross again. Also, a disk that fails
  each time makes a batch of N acknowledgments write the whole state N
  times in one synchronous loop (`ack-batch.ts:15-17`).
- **Section 5 theme:** none. A judgment call: the author can keep the
  reference. Nothing is lost, and no bot sees a result two times, because
  a result that comes again settles nothing (`link.ts:379`). The cost is
  only frames and files that cross again, and the loop of writes on a
  failed disk. The nearest theme, for context only, is "The same work done
  or delivered two times, or lost" ("send each teammate result once",
  v0.1.83; "a result the store couldn't save is kept and retried.",
  v0.1.186).
- **Reason:** the exchange is the only thing that tells the other side to
  forget a frame. When the write fails, the other side keeps the frame and
  sends it again with the next exchange, so the state on disk and the state
  of the other side agree. There is one attempt for each batch, not one
  for each frame.
- **Options:**
  - (a) A failed write of the batch transaction (P957) makes `receive`
    return a typed refusal. Recommended. There is one mechanism for each
    direction:
    - On the Cloud, the exchange answers with an error. The computer then
      keeps its outbox and tries again with its backoff
      (`server/bot-link/dial.ts:217` runs only after a good answer).
    - On the computer, `ack` does not move forward
      (`server/bot-link/dial.ts:228`), so the Cloud sends the batch again.
    - The other side then sends the whole batch again, not only its "done"
      frames. A second arrival is safe for each frame type: `hello` saves
      only a change (`link.ts:368`), a second `handoff` starts nothing
      (`link.ts:298-302`), `result` and `done` do nothing the second time
      (`link.ts:379`, `:400`), and `bye` finds no peer (`link.ts:362`).
      `cancel` on work that is not done calls `cancelDirect` again
      (`link.ts:407`). The reference already sends a `cancel` again at each
      new session (`link.ts:698`), but the effect of a second
      `cancelDirect` was not read.
  - (b) Follow the reference: log, answer, and let a later save write it.
- **Change to `docs/plan/README.md`:** none now. Add P958 to "Gaps that have
  no step" and to the list of judgment calls when the author decides it.

## Proposals from v0.1.190 (P1165 and P1166)

From the section "Changes up to `54a74441f` (v0.1.190)" of the research
file. No file of the remote teammate changed. Each line of the reference
here is at `54a74441f`. The labels P1165 and P1166 are temporary. The main
session gives the P-numbers.

### P1165. A confined turn makes its thread title with its own model only (later, with P669)

- **Follows the reference.** A thread that a Bot API call opened gets its
  title only from the model of the bot, never from the separate title
  model of the server. The same rule holds for a Cloud guest thread and a
  thread of the bot link (`server/index.ts:7389-7392`, `0897f8978`).
- **Why:** the text of a remote caller stays on the engine that the bot
  owner chose for that bot. A title model of the server can be another
  provider, with other data rules.
- **Ours:** the title job takes the confinement of the thread as input,
  from the stored thread row. A confined thread has no choice of title
  model.
- **Source:** `server/index.ts:7383-7393`.

### P1166. One type for each way into the webhook receiver (later, with P669, better than the reference)

- **Problem in the reference:** one handler mixes three ways to check a
  caller: a secret in the path, a Bearer secret, and the new GitHub HMAC
  over the body (`server/webhook-ingress.ts:119-150`). The order is not
  the same: the first two check the caller before the body is read, but
  the GitHub path reads up to 256 KB before it checks the signature
  (`:132-139`, `:9`). The Bot API of a remote teammate is one more door on
  the same port (`:115`). A new way in is one more branch on
  `match[2] === "github"`, and a branch that forgets the order lets an
  unknown caller make the server read and hold a body. The release
  problem: "A secret or an access right in the wrong place" (v0.1.113,
  v0.1.128).
- **Ours:** each way in (Bot API, webhook secret, signed webhook) is its
  own type with `verify(headers, body_limit)`. The receiver reads the body
  only through that step. A test checks each type: an unknown caller gets
  401 before more than the header bytes are read, or, for a signed hook,
  before more than its limit is read.
- **Source:** `server/webhook-ingress.ts:9`, `:104-115`, `:119-150`.

### Notes from v0.1.190 for proposals that exist

- **P669 (the remote teammate).** The stop of a requester now ends the
  request first, then each assignment that it handed on
  (`server/runtime/runtime.ts:720-733`, `:798-804`). A remote hand-off
  under a stopped request still gets "Stopped with the request it was
  for" (`server/runtime/types.ts:66`). The proposal does not change.
- **The backup rule** (the key file stays on its server): the rule for
  `remote-teammates.json` moved to `server/workspace-backup-policy.ts:49-50`.

## New proposals from the update to `eb9059671` (v0.1.193)

From the section "Changes up to `eb9059671` (v0.1.193)" of the research
file. The range `b73c43d5e..eb9059671` changes one line of the remote
teammate. Each line of the reference here is at `eb9059671`, unless it
names another commit. P1291 and P1292 are in
[`helper-bot.md`](helper-bot.md).

### P1293. A failure on this server is not "the other server could not be reached" (later, with P669)

- **Problem in the reference:** the sending side loads its HTTP client
  (Undici) inside the `try` of `callRemote`
  (`server/remote-teammates.ts:66`, `:250-262`). Each error in that `try`
  gives the result `unreachable` (`:263-266`), and the person reads
  "<name>'s server could not be reached" (research section 3.6). The
  commit `52e796a492` (v0.1.193) fixes the load of the Agent in the split
  server bundle ("Fixes #8286"). Before the fix, a fault of this server
  was given as a fault of the other server. It is not verified that each
  call failed. The release problem: none. This is a judgment call: a wrong
  cause sends the admin to check the wrong server.
- **Ours:** the client is built when the server starts, not on the first
  call. A failure before the request leaves this server is a typed local
  error with its own text. Only a connection or a time-out of the request
  gives `unreachable`. The runtime gets each refusal as a type (`AGENTS.md`,
  "typed refusals").
- **Options:**
  - (a) Two refusals, local and remote (this proposal).
  - (b) Follow the reference: one `unreachable` for each error before an
    answer.
- **Source:** `server/remote-teammates.ts:66`, `:70-71`, `:250-266`;
  commit `52e796a492`.

### Notes from v0.1.193 for proposals that exist

- **P674 (a request id on each send).** No change. The POST still has no
  request id, and a send is still not tried again. A load failure of the
  HTTP client before the fix of `52e796a492` was also an `unreachable`
  send that failed at once (`server/remote-teammates.ts:263-266`). It is
  one more case where (a) gives no help: the request did not leave this
  server.
- **P670 (a deadline that `progress()` does not renew).** No change. The
  lines moved: `progress()` is at `server/runtime/runtime.ts:659`, the
  root stall at `:360-365`, `stallMs` at `server/runtime/types.ts:379`
  and `:399` (4 hours). `TURN_STALL_MS` stays at
  `server/runtime-coordinator.ts:42`.
- **P675 (the remote key in the secret store).** No change. The backup
  rule for `remote-teammates.json` is at
  `server/workspace-backup-policy.ts:55` (`:41-42` at `42f86aefd`,
  `:49-50` at `54a74441f`). A backup also leaves out a mailbox store and
  its key now (`:44-46`, `:59`, commit `52e796a492`). The reference still
  keeps the remote key as plain text.
- **P669 (the remote teammate).** The stop texts are at
  `server/runtime/runtime.ts:793`, `:805`, and `stopRequester` at
  `:722-737`. The Team Cloud departments of the range add a department
  directory to the coordination text of a turn
  (`server/index.ts:8134`). The coordination text is still left out of
  the prompt of a Bot API turn (`:8238`). So the department directory is
  not in the prompt of a turn that a remote caller starts. The tools of
  such a turn were not read for this update.
- **P1165 (the title of a confined turn).** No change. The lines are now
  `server/index.ts:7379-7389`, with `confined` at `:7386`.

## New proposals from the update to `26a102f16` (v0.1.195)

From the section "Changes up to `26a102f16` (v0.1.195)" of the research
file. The range `eb9059671..26a102f16` changes no file of the sending
side. It changes the Bot API of the receiving side (`a4f3367465`,
v0.1.194). Each line of the reference here is at `26a102f16`. The number


### P1453. The files of a remote reply are not lost with no word (later, with P669)

- **Problem in the reference:** since v0.1.194 a Bot API reply can carry
  `attachments`, and a GET gives their bytes
  (`server/bot-api-host.ts:134-139`, `:152-155`, `:358-378`). The sending
  side keeps only `reply` and `thread` of an answer
  (`server/remote-teammates.ts:309-315`). So the files that the remote bot
  made are dropped, and the sender bot is not told. A reply that has only
  a file gives `reply: ""`, and the hand-off completes as a success with an
  empty reply (`server/host/remote-teammate-handoff.ts:221-223`). The
  release problem: "The same work done or delivered two times, or lost"
  (section 5 of `changelog.md`), as in v0.1.178 "a hand-off whose file went
  missing is still delivered". The release v0.1.194 adds the files to the
  Bot API but not to the remote teammate.
- **Ours:** the answer type of the remote call has the list of files. The
  result that resumes the sender says how many files the remote bot
  attached and that they did not cross. A reply that is empty and has
  files is not an empty success.
- **Options:**
  - (a) Keep the list and say in the result that N files did not cross.
    Recommended: it is small, and it needs no download on the sending side.
  - (b) Also fetch each file with the GET of `message_id` and
    `attachment_index` into our attachment store, with a size limit, and
    give the files to the sender as a local hand-off gives them.
  - (c) Follow the reference: drop the files.
- **Source:** `server/bot-api-host.ts:134-139`, `:152-155`, `:358-378`;
  `shared/bot-api.ts:23`, `:26`; `server/remote-teammates.ts:228`,
  `:309-315`; commit `a4f3367465`.

### Notes from v0.1.195 for proposals that exist

- **P673 (a failed remote turn is a failure).** Not overtaken.
  `threadState` still gives a reply with no outcome
  (`server/bot-api-host.ts:192-197`, with `latestApiReply` at `:186-190`
  and `finishedReply` at `:152-155`). The test of `{reply: ""}` after a
  refused retry is now `server/bot-api-host.test.ts:773-786`. P1453 adds a
  second case of an empty reply: a reply with only a file.
- **P669 (the remote teammate).** A GET on a thread that a key opened as
  the owner now gives 403 when the key no longer acts as the owner
  (`server/bot-api-host.ts:357`). A read with `refused` is not tried again
  (`server/host/remote-teammate-handoff.ts:236-237`), so the hand-off
  fails with "<name>'s server refused the call" (`:182`). This follows the
  rule of the reference that such a key acts as nobody. No proposal.
- **P669 (the receiving side).** The Bot API takes a body of 7,121,580
  bytes, for an image (`server/bot-api-host.ts:386`), and reads it before
  the rate limit (`:399-402`). The receiving side is not planned, so this
  is a fact only.
- **P674 (a request id on each send).** No change. The POST still has no
  request id (`server/remote-teammates.ts:228`).
- **P670 (a deadline that `progress()` does not renew).** No change. The
  lines moved: `progress()` is at `server/runtime/runtime.ts:657`, the root
  stall stays at `:360-365`.
- **P675 (the remote key in the secret store).** No change. The backup
  rule for `remote-teammates.json` stays at
  `server/workspace-backup-policy.ts:55`.
- **P1165 (the title of a confined turn).** No change. The lines are now
  `server/index.ts:7372-7381`, with `confined` at `:7379`.
- **P957 and P958 (the bot link).** No change of behaviour. The lines of
  `link.ts` are corrected above.

## New proposals from the update to `2bd09a761d` (v0.1.197)

From the section "Changes up to `2bd09a761d` (v0.1.197)" of the research
file. The range `26a102f16..2bd09a761d` changes no file of the remote
teammate. It changes the bot link: one place can hold several links
(`9165ea9c54`, first tag v0.1.196). Each line of the reference here is at
`2bd09a761d`. The agent numbered the proposals of this update P1587 to
P1600. The main session gives the P-numbers. The bot link is a gap with no
step, as P957 and P958 are, so each proposal here waits for the step that
brings the link between places into the plan.

### P1587. Limit the work from another place by the link that it came over (gap, with P957)

- **Problem in the reference:** the limits of far work are decided one
  time for the whole place, from `role()` (`server/bot-link/link.ts:675` at `2bd09a761d`, `:719` at `68e42e6e61`).
  `linkLimits.cloud()` is `Boolean(CLOUD_HOME) || role() === "acceptor"`
  (`server/index.ts:1405`), and a far turn runs limited only while
  `!commandsLent && !cloud()` (`server/bot-link/far-side.ts:111`, `:115`).
  So a place that other places only ask runs their hand-offs with no
  limit: "work from a computer runs in its own place, so nothing is limited
  here" (`:75-77`). Since v0.1.196 the switch can dial a place as
  `kind: "computer"` (`server/routes/bot-link.ts:38`), and a test does it
  (`server/bot-link/multi-link.test.ts:365-368`). A desktop passes the
  gates of the asked side (`server/own-home.ts:30-34`, `:51`). Then that
  desktop runs the work of the other place with its shell and its approval
  level, also when "lend commands" is off. The rule `cloud()` was the same
  at `26a102f16`, but there it had no supported path. The release problem:
  "A secret or an access right in the wrong place" (section 5 of
  `changelog.md`), as in v0.1.113 "Web pages no longer get owner access"
  and v0.1.194, where work across the department bridge "carries nothing
  of the sender's people". This update did not check whether the app
  offers this path.
- **Ours:** each link records the kind of the far place as this place
  made the link. A far turn runs limited when the place that runs it is a
  computer, whatever other links it has, unless the person lent commands
  to that one link.
- **Options:**
  - (a) Limit by the kind of this place and the link, as above.
    Recommended: the limit then follows the link that carries the work.
  - (b) Refuse to be asked at all on a computer.
  - (c) Follow the reference: one role for the place.
- **Source:** `server/bot-link/link.ts:673-675`; `server/index.ts:1405`;
  `server/bot-link/far-side.ts:75-77`, `:111`, `:115`;
  `server/routes/bot-link.ts:38`; commit `9165ea9c54`.

### P1588. One bad link row drops one link, and a record that failed to read is never written over (gap, with P958)

- **Problem in the reference:** `readState` parses the whole record of the
  link with one `safeParse` (`server/bot-link/link-state.ts:67-69`), and
  the new `links` record is a part of that schema (`:55`). One bad entry
  (for example a fourth `kind` from a newer version) makes `load()` return
  null (`server/bot-link/link-peers.ts:44-46`), so the place starts with
  every link off (`server/bot-link/link.ts:142`). The next link that the
  person turns on makes a new record (`link.ts:715`, `:736`), and `save()`
  writes it over the file (`link-peers.ts:47`). So the other links and
  their tokens are lost, and the far places are not told. The release
  problem: "A file written over after a failed read" (section 5), as in
  v0.1.190 "Saved logins are never written over when their file can't be
  opened" and v0.1.103 "never overwrite a routines/webhooks file the server
  could not read". It is also the problem "One slow or stuck part blocks
  all the others", as in v0.1.184 "One saved key with a stray character can
  no longer take a Cloud down."
- **Ours:** the link record reads each link row apart. A bad row is
  logged and kept aside, and the other links work. A record that does not
  parse at all is moved aside before a new one is written.
- **Options:**
  - (a) Read each row apart, and keep a bad file aside. Recommended.
  - (b) Refuse to start the link until the person repairs the file.
  - (c) Follow the reference.
- **Source:** `server/bot-link/link-state.ts:55`, `:67-69`, `:73`;
  `server/bot-link/link-peers.ts:44-47`; `server/bot-link/link.ts:142`,
  `:715`, `:736`.

### P1589. A format gate for the record of several links (gap, with the data format)

- **Problem in the reference:** the record keeps `v: 2` when it adds
  `links` (`server/bot-link/link-state.ts:39`). The comment says that an
  older version "drops them as it reads and keeps the first link"
  (`:53-54`). Its next save writes the record without them
  (`server/bot-link/link-peers.ts:47`). It sends no goodbye and writes no
  untold end, so the tokens stay valid on the far places for 30 days
  (`server/bot-link/protocol.ts:32`). The release problem: "A file written
  over after a failed read" (section 5), as in v0.1.190. No test of an
  older version shows it.
- **Ours:** the record has a version that the data-format gate checks
  ([`store-and-data-format.md`](store-and-data-format.md)). A version that
  does not know a field does not write the record.
- **Options:**
  - (a) Raise the version and use the gate. Recommended.
  - (b) Follow the reference.
- **Source:** `server/bot-link/link-state.ts:39`, `:53-55`;
  `server/bot-link/link-peers.ts:47`.

### P1590. One disk limit for the files that cross, with a share for each place (gap)

- **Problem in the reference:** the spool limit of 2 GiB now counts for
  each place (`server/bot-link/link-files.ts:14`, `:119-126`). A Cloud can
  hold 10 dialer links and 20 acceptor links
  (`server/bot-link/protocol.ts:35-38`), so up to 60 GiB of bytes that wait
  can stay on its disk. The release problem: "Memory and the number of
  processes" (section 5), as in v0.1.192 "its caches are now bounded".
- **Ours:** one limit for the whole spool, with a fair share for each
  place, so that one place cannot push out the bytes of another and the
  total stays bounded.
- **Options:**
  - (a) One total limit and a share for each place. Recommended.
  - (b) Follow the reference: a limit for each place.
- **Source:** `server/bot-link/link-files.ts:11-14`, `:106-127`;
  `server/bot-link/protocol.ts:35-38`.

### P1591. An untold end is not forgotten (gap)

Batch 25: since `34057b388f` only a Cloud link writes an untold end. See
"Changes up to `551b3a887f`" at the end.

- **Problem in the reference:** `writeEnded` keeps the last 10 untold ends
  (`server/bot-link/link-peers.ts:142`, `server/bot-link/link-state.ts:88`).
  A place can hold 10 dialer links (`server/bot-link/protocol.ts:36`), and
  older untold ends add to them. So the oldest untold end can drop out,
  and that place keeps a valid token for up to 30 days. A judgment call:
  no release problem of section 5 fits, so the author can keep the
  reference.
- **Ours:** the list of untold ends has no count limit. Each entry goes
  when its place is told or when its token expires.
- **Source:** `server/bot-link/link-peers.ts:137-143`;
  `server/bot-link/link-state.ts:88-90`.

### Notes from v0.1.197 for proposals that exist

- **P957 and P958 (the bot link).** No change of behaviour. The lines move:
  `receive` is now `server/bot-link/link.ts:815`, and the 500-frame
  exchange is `server/bot-link/link-peers.ts:170-171`.
- **P99 (in [`security-model.md`](security-model.md)).** The switch of the
  link admits each loopback caller whose trust is not `service`
  (`server/index.ts:3845`). The new check `environmentId === peer.id`
  compares two fields of the same body (`server/routes/bot-link.ts:188`).
  So a bot's shell on a self-hosted server can link up to 10 places that
  it chooses. The fix is P99, not a new proposal.
- **The remote teammate (P669 to P675, P1453).** No change. No file of the
  remote teammate changed in the range.

## New proposals from the update to `68e42e6e61` (v0.1.198)

From the section "Changes up to `68e42e6e61` (v0.1.198)" of the research
file. The range `2bd09a761d..68e42e6e61` changes no file of the remote
teammate. It changes the bot link: what arriving work may do now depends
on the place that sent it, and work from one place goes back only to that
place (`2bd1249da9`, first tag v0.1.198). Each line of the reference here
is at `68e42e6e61`. The proposals of this update are
P1636 and P1640. The main session gives the
P-numbers. The bot link is a gap with no step, as P957 and P958 are.

### P1636. The kind that a link recorded never frees the work of a far place (gap, with P1587 and P99)

Batch 25: since `34057b388f` a server and a computer refuse a pairing
with no kind. The problem stays. See "Changes up to `551b3a887f`" at the
end.

- **Problem in the reference:** on a server or a Cloud, work from a place
  of the kind `computer` runs at the bot's own level, with the shell
  (`server/bot-link/far-side.ts:146`). That kind is what one request body
  said when the link was made: the switch `PUT /api/bot-link` with
  `kind: "computer"` (`server/routes/bot-link.ts:38`, `:191-192`;
  `server/bot-link/link.ts:773`), or the pair body, where no `kind` means
  `computer` (`routes/bot-link.ts:47`, `:216`; `link.ts:790-791`;
  `server/bot-link/link-peers.ts:58`; test
  `server/bot-link/far-side-places.test.ts:302-313`). The switch admits
  each loopback caller whose trust is not `service` (`server/index.ts:3845`).
  So on a self-hosted server with the default owner loopback trust, a
  bot's shell can link a place that it chooses as a computer, and the
  hand-offs of that place then run on the server with the shell and the
  bot's level. At `2bd09a761d` the same server ran all far work confined,
  because a place that dials had `cloud()` false and a headless server
  lends no commands (`far-side.ts:111`, `:115` at `2bd09a761d`). The
  release problem: "A secret or an access right in the wrong place"
  (section 5 of `changelog.md`), as in v0.1.113 "Web pages no longer get
  owner access" and v0.1.194, where work across the department bridge
  "carries nothing of the sender's people".
- **Ours:** the recorded kind of a far place never widens what its work
  may do. On a server, work from every other place, a computer too, runs
  confined until the person grants that one place there. The app pairs
  every place with the owner's own session (`server/routes/bot-link.ts:202`,
  `:214`), so the pairing cannot prove the kind, and a kind is only a
  label for the screen. The switch takes no request from a bot's shell
  (P99).
- **Options:**
  - (a) No kind widens the limits: each far place needs its own grant on a
    server. Recommended.
  - (b) Keep the exemption for a computer, but only for a link that the
    person made in the app, never for one that the switch made from a
    loopback call.
  - (c) Follow the reference. The reference chose the exemption on
    purpose: "that computer already holds admin there"
    (`server/bot-link/far-side.ts:7-8`).
- **Source:** `server/bot-link/far-side.ts:141-147`;
  `server/bot-link/link.ts:758`, `:773`, `:790-791`;
  `server/bot-link/link-peers.ts:57-58`; `server/routes/bot-link.ts:38`,
  `:47`, `:191-192`, `:216`; `server/index.ts:3845`; commit `2bd1249da9`.

### P1640. One fact for "someone else can sign in here" (gap, with P1587)

- **Problem in the reference:** the link and its sending rules ask
  `single()`, which is `ownHome.takesMove()` on a self-hosted server
  (`server/index.ts:3845`, `:1403`; `server/own-home.ts:51`). That counts
  only sessions with the audience `guest` (`server/sessions.ts:436-439`).
  The new speaker labels (`b560c267e2`) count a guest and also each device
  that may only chat and is not shared to the person's own devices
  (`server/sessions.ts:464-467`). The reference says that such a device
  "may be anyone's" (`server/own-home.ts:36-37`). So when the owner pairs a
  phone to chat only for another person, the labels name that person, but
  the links stay on, and with `features.placesWorkTogether` on, that
  person's lines leave as the owner's work, because the `guest` test of the
  lineage is false off a Cloud (`server/host/outside-lineage.ts:83`;
  `server/index.ts:2744`)
  (`server/bot-link/owner-lineage.ts:32-34`, `:51`). The release problem:
  "A secret or an access right in the wrong place" (section 5), as in
  v0.1.192 "account checks always follow the signed-in user, even when
  sharing changes mid-request" and v0.1.194 "work handed to another
  department carries nothing of the sender's people".
- **Ours:** one function in `bot-core` answers "who else can sign in
  here", from the session store. The link gate, the sending rules and the
  labels all call it, and a test checks each kind of session against all
  three.
- **Options:**
  - (a) One function for all three. Recommended.
  - (b) Follow the reference: each feature counts the people in its own way.
- **Source:** `server/own-home.ts:36-37`, `:51`;
  `server/sessions.ts:436-439`, `:464-467`;
  `server/workspace-people.ts:14-16`; `server/index.ts:860`, `:866`,
  `:1403`, `:3845`; `server/bot-link/owner-lineage.ts:32-34`.

### Notes from v0.1.198 for proposals that exist

- **P1587 (limit far work by the link).** The reference fixed it for a
  computer in `2bd1249da9`. A desktop (`OMB_DESKTOP_PARENT=1`) confines the
  work of each place that has no grant from the person, whatever role the
  place has (`server/bot-link/far-side.ts:141-147`, `:185-189`;
  `server/index.ts:753`, `:1403`; test
  `server/bot-link/far-side-places.test.ts:41-63`). The rule is option (a)
  of P1587: the kind of this place and the kind and grant of the source
  place. So P1587 now follows the reference. What stays open is the trust
  in the recorded kind on a server or a Cloud (P1636).
- **P99 (in [`security-model.md`](security-model.md)).** The impact grew.
  At v0.1.197 a link that a bot's shell made sent the roster of this place
  out. At v0.1.198 a link with `kind: "computer"` also lets the far place
  run work here at the bot's own level (P1636). The switch rule
  does not change (`server/index.ts:3845`, `local`).
- **P957 and P958 (the bot link).** No change of behaviour. The lines move:
  `receive` is now `server/bot-link/link.ts:867`. The 500-frame exchange
  stays at `server/bot-link/link-peers.ts:170-171`.
- **P1588 to P1591.** No change. `link-state.ts`, `link-peers.ts`,
  `link-files.ts` and `protocol.ts` have no diff in the range. The cited
  lines of `link.ts` move: `:142` → `:158`, `:715` → `:765`, `:736` →
  `:787`.
- **The remote teammate (P669 to P675, P1453).** No change. No file of the
  remote teammate changed in the range.

## Corrections at `68e42e6e61` (batch 23)

Batch 23 applied the notes of batches 20, 21 and 22 for this file. Each
line below is at `68e42e6e61` (the tag v0.1.198), checked by its text. No
proposal changes, and there is no new proposal.

- **P676.** The text that refuses outside work, `OUTSIDE_STAYS_HERE`, is
  now `server/host/outside-lineage.ts:13` (the cite `:12` is its
  comment). The rule does not change.
- **P957 and P958.** Their cites of `server/bot-link/link.ts` are at
  `26a102f16`. At `68e42e6e61` they are: `:269` → `:318`, `:271-283` →
  `:320-332`, `:298-302` → `:347-353` (two lines of the refused far root came in), `:362` → `:413`, `:368` → `:421`,
  `:372-379` → `:425-432`, `:379` → `:432`, `:400` → `:453`, `:407` →
  `:460`, `:698` → `:819`, `:699` → `:820`. Each line was checked by its
  text. The behaviour does not change.
- **The place proxy.** `339aad71f2` (v0.1.198) adds a read of the models
  of a My Cloud bot through the proxy, for the app's own window only
  (`server/places/place-proxy.ts:453-463`; `server/places/place-models.ts:45-85`).
  The answer is an allow list of fields. No proposal of this file covers
  the place proxy, and it is not the remote teammate.

## Changes up to `741b0e8684` (after v0.1.198)

From the section of the same name in the research file. Each line of the
reference here is at `741b0e8684`. The range changes no file of the remote
teammate and no file of the bot link. It changes the place proxy: a bot
on an own server now opens in the window of this computer, behind the
flag `allPlaces` (`c39e2af3fd`; `server/places/place-proxy.ts:19-22`,
`:500-510`; `docs/feature-flags.md:63`).

- **No new proposal.** The place proxy is not in this plan, and no
  proposal of this file covers it (see "Corrections at `68e42e6e61`
  (batch 23)"). The research file records two open points of it under
  "Not verified": the sessions are in memory only, so a restart of the
  server drops them (`place-proxy.ts:267-270`), and the open of the place
  stream has no limit of its own (`:454`). A proposal waits until a step
  of ours has a proxy to another place.
- **P669 to P675, P1453 (the remote teammate).** No change. No file of
  the remote teammate changed in the range.
- **P957, P958, P1587 to P1591, P1636, P1640 (the bot link).** No change.
  No file of `server/bot-link/` changed in the range. The cited lines of
  `server/index.ts` move by -1 for other reasons: `:1403` → `:1402`,
  `:3845` → `:3844`, `:860` → `:859`, `:866` → `:865`, `:2744` →
  `:2743`, `:753` → `:752`. The behaviour does not change.

## Changes up to `551b3a887f` (v0.1.199 and after)

From the section of the same name in the research file. Each line of the
reference here is at `551b3a887f`. The range changes no file of the remote
teammate. It changes the bot link in three commits (`34057b388f`,
`d4b921748a`, `a33378df64`) and the place proxy in one (`b84219e765`).

- **No new proposal.** Each problem that this batch found is already a
  proposal here or in another plan, or it is not verified. The parts
  below say where each one goes.
- **P1636 (the recorded kind).** Narrower, not closed. A server and a
  computer now refuse a pairing with no `kind` (`server/routes/bot-link.ts:349`).
  A Cloud still takes one from a caller with no level header as a
  computer's (test `server/bot-link/multi-link.test.ts:435-459`). The
  owner's app may pair with any kind, and the desktop pairs with a server
  as `computer`, so its work runs there at the bot's own level
  (`server/bot-link/far-side.ts:146`). A missing kind still reads as
  `computer` (`server/bot-link/link.ts:793`; `link-peers.ts:58`). The
  switch with `kind: "computer"` still admits a loopback caller
  (`routes/bot-link.ts:273`; `server/index.ts:3843`). So the problem and
  the options of P1636 stay. Option (b) now covers a real case: the
  desktop app makes such a link to each own server.
- **P1591 (an untold end).** The problem is much smaller. Only a Cloud
  link writes an untold end now (`routes/bot-link.ts:165-177`), and a
  server keeps one Cloud link (`:248-250`, `:305-306`). The end of a link
  to a server or a computer keeps nothing on this side. The far place
  keeps its acceptor entry until the app tells it or until 30 days pass
  (`server/bot-link/protocol.ts:36`; `link.ts:468-474`). This side deletes
  its token, so no one here can use that entry. "Ours" of P1591 stays: a
  list of untold ends with no count limit, for each kind of link.
- **P99 (in [`security-model.md`](security-model.md)).** No change. The
  switch is still `local(auth)` (`routes/bot-link.ts:263`, `:273`). The new
  dial route of a server takes only the owner's own sign-in, never a
  loopback caller (`routes/bot-link.ts:179-183`, `:210-215`). That is the
  shape that P99 asks for the switch too.
- **The test switch `OMB_TEST_LOOPBACK_CLOUD`.** It lets a server dial My
  Cloud over plain http to loopback (`routes/bot-link.ts:67-69`). It is in
  shipped code. VS41 in
  [`environments-and-flags.md`](environments-and-flags.md) already asks
  for test switches only in test builds. No proposal here.
- **The protocol level across a restart.** Fixed in the reference by
  `a33378df64`: the record keeps the level of each place
  (`server/bot-link/link-state.ts:25-26`; `link-peers.ts:61`;
  `link.ts:840-846`). For our step of the bot link: keep the level that a
  far place reads in its row, in the same write as its `seenAt`. Release
  problem: "State lost at a restart".
- **The one-time pairing of a server.** It is spent when it arrives, ends
  after 10 minutes and does one thing (`routes/bot-link.ts:81-86`,
  `:325-334`; `protocol.ts:24`). It carries the owner's scopes, and only
  the prefix of its user id limits it (`server/host/bot-link-host.ts:179`;
  `server/index.ts:12531`). For our step: give such a sign-in only the
  one scope that it needs, not the owner's scopes with a deny rule.
  This is a note for the step, not a proposal: no release problem
  follows from the reference's form.
- **A dialed server holds the sending rules.** `heldToOwner` is true
  when a dialer link is `dialed`, and true when the record cannot be read
  (`server/bot-link/owner-lineage.ts:50-56`). This is the fail-closed
  shape that P1587 asks for. No change to P1587.
- **The place proxy.** `b84219e765` adds `POST /api/places/<key>/bots`,
  which takes only a name of at most 80 characters and never runs for My
  Cloud (`server/places/place-proxy.ts:91-94`, `:434-444`, `:510-511`).
  A time-out after the server made the bot can make a second bot on the
  next try. That is not verified (research file, section 9). The rule of
  batch 24 stays: no place-proxy proposal until a step of ours has a
  proxy to another place.
- **P669 to P675, P1453 (the remote teammate).** No change. No file of
  the remote teammate changed in the range.
- **P957, P958, P1588 to P1590, P1640.** No change of behaviour. The lines
  of `server/routes/bot-link.ts` move by about +114 and
  `server/bot-link/protocol.ts` by +4 (`LINK_EXPIRES_MS` `:36`,
  `PEERS_MAX` `:40`, `CLOUD_PEERS_MAX` `:42`). The cited lines of
  `server/index.ts` move by -1 up to line 12342: `:752` → `:751`, `:1402`
  → `:1401`, `:2743` → `:2742`, `:3844` → `:3843`. The full move list is
  in part 6 of the research section.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

From the section of the same name in the research file
[`remote-bots.md`](../research/features/remote-bots.md). Line numbers are
at `3597bf62b6`. The range changes no file of the remote teammate. It adds
one route of the bot link: the owner of a server or a Cloud reads and sets
which of their other places may run commands there (`0065274935`,
`GET`/`PUT /api/bot-link/commands`).

- **P1587 (limit far work by its link).** The reference now has the
  shape that P1587 asks for on each place: a grant for one place, kept on
  the place that it lets in, off until the person turns it on, and
  forgotten when that link ends or is made again
  (`server/bot-link/link-grants.ts:5-7`, `:34-42`;
  `server/routes/bot-link.ts:219-232`; `server/host/bot-link-host.ts:110`,
  `:155`). No change to P1587.
- **P1636 (the recorded kind).** No change. The grant route lists only
  places of the kind `server` or `cloud` (`server/routes/bot-link.ts:214`).
  The app pairs with each own server as `computer`
  (`electron/own-server-links.mjs:133`), so the work of this computer runs
  there at the bot's own level with no grant, and Settings has no switch
  for it. Option (a) of P1636 would add that switch.
- **P1640 (one fact for "someone else can sign in here").** No change of
  the problem. `fc917b752e` (a commit of another group) rewrites
  `server/host/outside-lineage.ts`, but `cloudGuestDriven` still returns
  false on each place that is not a Cloud (`:87`, cited `:83`). So the
  `guest` test of the lineage still does not count a chat-only device of
  another person on a self-hosted server. The same commit ends the
  `outside` mark of a conversation: off a Team Cloud, work that a webhook
  started is no longer confined (`outside-lineage.ts:1-6`, `:91`).
- **P99 (in [`security-model.md`](security-model.md)).** No change. The
  new route takes only the owner's own sign-in, never a loopback caller
  (`server/routes/bot-link.ts:187-188`, `:222`). That is the shape that
  P99 asks for the switch too.

### P1895 (with P1587). A grant is a recorded act of the person, with its event

- **Problem in the reference:** the "ask first" step of a grant is only in
  the desktop app: one sentence in the Settings row, and a click that the
  preload checks before "turn on" (`electron/preload.cjs:769`;
  `electron/place-commands.mjs:13`; `docs/multi-device.md:24`). The server
  turns a grant on for any `PUT {peer, on: true}` that comes with the
  owner's own sign-in (`server/routes/bot-link.ts:226-231`). So any page
  that runs with that sign-in can turn it on with no question. The grant
  file keeps only the time (`{at}`, `server/bot-link/link-grants.ts:38`),
  not the session or the device that set it, and no event or log line is
  written when a grant changes. After the fact, the person cannot see who
  let a place run commands, or when it was turned off. The release
  problem: "A secret or an access right in the wrong place" (section 5 of
  [`changelog.md`](../research/changelog.md)). A grant lets the work of
  another place run with the shell and the bot's level
  (`server/bot-link-mesh.e2e.test.ts:205-222`).
- **Ours:** a grant change is a state change of the runtime. It writes the
  grant row and its event in one transaction (AGENTS.md), with the place,
  the value, the session id and the device label. The request to turn one
  on must also carry the id of the sentence that the person saw. The
  server refuses a request with an unknown sentence id, as a typed
  refusal. Turning one off needs no sentence. The event list shows each
  change to the person.
- **Options:**
  - (a) Row and event in one transaction, with the sentence id.
    Recommended.
  - (b) Row and event, with no sentence id: the record is kept, but the
    server still trusts each page of the owner.
  - (c) Follow the reference: the time only, and the question in the app
    only.
- **Why better:** the server checks what the app asked, and a change
  leaves a record that the person can read.
- **Crates:** `bot-core` (the grant row, the event and the refusal),
  `bot-server` (the route).
- **Source:** `server/routes/bot-link.ts:219-232`;
  `server/bot-link/link-grants.ts:14-44`; `electron/preload.cjs:769`;
  `electron/place-commands.mjs:1-13`; commit `0065274935`.

### P1896 (later, with the desktop step of the bot link). Read the grants of all places at the same time, with one limit

- **Problem in the reference:** Settings reads the grants of My Cloud,
  then of each server, one after another
  (`electron/place-commands.mjs:93-101`). A server that does not answer
  costs the identity check, with a 10 s limit (`:55`, `:63-64`). A server
  that answers it and then stalls costs 20 s more (`:46`). With three
  servers that do not answer, the switches show after about 30 s, plus
  the awake check and the request of My Cloud, and the page waits for all
  of them before it shows any switch. The wait ends, but it is long. The release problem: "A turn or
  a wait that does not end" (section 5 of
  [`changelog.md`](../research/changelog.md)), in its mild form: a screen
  that waits much longer than one request.
- **Ours:** the desktop asks each place at the same time, with one limit
  for the whole read (for example 10 s). A place that has not answered
  when the limit ends shows "unreached" in its row, and the other rows
  show at once.
- **Options:**
  - (a) All at the same time, one limit. Recommended.
  - (b) Follow the reference: one after another.
- **Crates:** the desktop shell (the main process).
- **Source:** `electron/place-commands.mjs:41-55`, `:90-115`; commit
  `0065274935`.
