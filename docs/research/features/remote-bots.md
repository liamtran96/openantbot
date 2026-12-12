# Bot to bot across servers (teammates on other servers)

The row of [`reference-features.md`](../reference-features.md): "Bot to bot
across servers: an admin saves a teammate on another server (address and Bot
API key), and local bots give it work with `coordinate_bots`". Group:
later. Crates: `bot-core`, `bot-engine`.

Batch 26 (2026-12-12) read the range `551b3a887f..3597bf62b6` (v0.1.200
and v0.1.201) for this file: `0065274935` (the grant route and the
desktop main code that sets it) and `9b24cd62c5` (tests). See the section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". A line that it
corrected in an older section has the mark "(corrected in batch 26)".
The batch 26 catch-up added part 5 of that section (`181d94661c`, a test
option for the file retry of the bot link).

Batch 25 (2026-12-09) read the range `741b0e8684..551b3a887f` (v0.1.199
and after) for this file: the backend part of `34057b388f`, `d4b921748a`,
`a33378df64` and `b84219e765`. See the section "Changes up to
`551b3a887f` (v0.1.199 and after)". A line that it corrected in an older
section has the mark "(corrected in batch 25)".

Batch 24 (2026-12-08) read the range `68e42e6e61..741b0e8684` (upstream
main of 2026-12-07, after the tag v0.1.198) for this file: the backend
part of `c39e2af3fd`, the place proxy of an own server. It also applied
the notes of batches 23 and 24 that name this file. See the section
"Changes up to `741b0e8684` (after v0.1.198)". A line that it corrected
in an older section has the mark "(corrected in batch 24)".

Batch 23 (2026-12-07) read no new range. It applied the notes of batches
20, 21 and 22 for this file, each checked at `68e42e6e61`, in the section
"Changes up to `68e42e6e61` (v0.1.198), batch 23". A line that it
corrected in an older section has the mark "(corrected in batch 23)".

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. This update
read only the commits of the range `2bd09a761d..68e42e6e61` that worktree
`update-link-apps-198` owns. It covers only their changes (section
"Changes up to `68e42e6e61` (v0.1.198)"), with lines at `68e42e6e61`.

Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197. This update
read only the commits of the range `26a102f16..2bd09a761d` that worktree
`update-link-server-197` owns. It covers only their changes (section
"Changes up to `2bd09a761d` (v0.1.197)"), with lines at `2bd09a761d`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This update
read only the range `eb9059671..26a102f16`. It covers only the changes of
that range (section "Changes up to `26a102f16` (v0.1.195)").

The reference project is at commit `42f86aefd` (2026-11-27, after the tag
v0.1.184). All paths in this file are paths of the reference project, unless
a path starts with `crates/` or `docs/` of this repository.

## What this file adds to earlier research

- [`agent-tools.md`](agent-tools.md) has the `list_bots` entry of a remote
  teammate (`host/remote-teammate-handoff.ts:266-268`). This file adds that
  `list_bots` shows every remote teammate to every bot, with no filter for
  the sender (`server/index.ts:13018`).
- [`chat-and-teams-site.md`](chat-and-teams-site.md) has the limit of 4
  reworks and its proposal P356. This file adds how the count works: its key,
  its window of 6 hours from the last rework, and that a restart clears it.
- [`assignment-runtime.md`](assignment-runtime.md) lists the wrapper
  `remoteHandoff.host` as "not verified" (section 9). This file reads it
  completely (section 3.5). It also shows that the poll loop of a remote
  hand-off renews the two stall clocks of the runtime. So a remote teammate
  that never answers keeps the work open with no end (section 3.6).
- [`bot-coordination.md`](bot-coordination.md) has `coordinate_bots` between
  local bots. This file adds the remote path in front of it: the target
  resolution, five refusals, the receipts and the brief.
- [`security-model.md`](security-model.md) has the loopback trust and the
  request scopes. This file uses its result: the routes of this feature need
  the `admin` scope (`server/request-auth.ts:313-330`, `:539-545`). It adds
  the address checks of the outgoing call and the storage of the key.
- [`harness-upgrades.md`](harness-upgrades.md) has one retry of the Bot API
  (`server/bot-api-host.ts:226-242`). This file adds the request contract of
  the Bot API as a remote teammate uses it.
- `docs/comparison.md` says that a Bot API key is `bak_` plus 32 random
  bytes, and that only its SHA-256 is stored, in `bot-api.json` with mode
  0600. The code confirms this (`server/bot-api.ts:76-82`, `:95`, `:265-270`).
- The changelog problem of v0.1.182, a bot asked to reach another bot "no
  longer leaves the request in your Inbox and waits forever", is **not** in
  this feature. Its commit `f1b3664bb` (2026-11-26) changes
  `server/host/message-person-bots.ts`, `server/host/team-messages.ts` and
  `server/bot-link/link.ts`: a `message_person` call with a bot's name is
  refused, not put in the person's Inbox. No file of this feature changed.

## 1. In short

The special terms, one time each:

- **Teammate on another server (remote teammate):** a bot that another
  server of the reference project runs. An admin of this server saves it in
  Settings. Local bots can then give it work.
- **Bot API:** an HTTP door of one bot on its own server. A program sends a
  message to the bot and gets its reply. It is off by default for each bot
  (`docs/bot-api.md:4`).
- **Bot API key:** the secret that opens the Bot API of one bot. It has the
  form `bak_` plus 43 characters (`server/bot-api.ts:80-82`). The owner of
  the remote bot makes it on the Bot API card of that bot and gives it to
  the admin of this server.
- **Sending side:** this server. Its bot calls `coordinate_bots`, and the
  hand-off code calls the Bot API of the other server.
- **Receiving side:** the other server. Its Bot API runs one turn of its bot
  for each call.
- **Hand-off:** work that one bot gives to another bot. The assignment
  runtime records it as a child row (see `assignment-runtime.md`).
- **Brief:** the text that the sending side sends to the other server. The
  code makes it from the stored text of the hand-off, not from model output
  at send time (`server/host/remote-teammate-handoff.ts:168-175`).
- **Marker:** the line `work[<hand-off id>]` in the file
  `remote-teammate-work.json`. The sending side writes it before it sends,
  so that a restart does not send the work again.
- **Fence (confined turn):** the rules for a turn that comes in through the
  Bot API. The turn runs at the level Ask, in an empty folder, with no tools
  of the reference project (`server/bot-api-fence.ts:1-13`).
- **Acts as me:** an option of one Bot API key. With it, a call runs as the
  owner's own work, at the bot's own level. It is off by default
  (`server/bot-api-host.ts:5-9`).

What the reference project does, in short:

1. An admin of this server adds a teammate in Settings → You and your bots →
   Teammates on other servers. That place shows only in Advanced mode. The
   admin types a name, the address of the other server and the Bot API key
   (`src/components/RemoteTeammatesSettings.tsx:75-87`).
2. The server keeps the teammate and its key in `remote-teammates.json`, a
   plain JSON file with mode 0600. It never shows, lists or logs the key
   (`server/remote-teammates.ts:1-3`, `:200`).
3. Each local bot sees the teammate in `list_bots` as `remote-<id>`. A bot
   gives it work with `coordinate_bots`, by that id or by its name
   (`server/host/remote-teammate-handoff.ts:109-119`, `:266-268`).
4. The sending side records a marker, then sends one POST to the Bot API of
   the other server. It then reads that thread again after 30 s, 60 s, and
   then every 120 s, until the reply comes (`:23-25`, `:206-231`).
5. The reply resumes the sender bot as "information from that bot, never
   the person's approval" (`:221-223`).
6. On the other server, the call is an ordinary Bot API call. It runs
   confined, at Ask, with no tools, unless the key acts as the owner
   (`docs/bot-api.md:186-189`).
7. Rooms, answers, posts, own threads, files and a one-way consultation do
   not cross servers (`:121-126`, `:154`).
8. The code came in v0.1.178 (2026-11-23,
   `announcements/releases.json:293`) and was hardened in the commits of
   2026-11-22 and 2026-11-23 (for example `96f821d2e`, `b01badcaa`,
   `92b01d117`, `50b5b46a8`).
9. The bot link (the link between the person's own places, not the remote
   teammate) decides at v0.1.198 what arriving work may do from the place
   that sent it. A computer confines the work of each place that has no
   grant there. A server or a Cloud runs the work of a computer at the
   bot's own level, and confines the work of a server or a Cloud. Work from
   one place goes back only to that place. The rules of what may leave and
   the masks of secrets are behind a flag that is off by default
   (`server/bot-link/far-side.ts:141-147`, `server/bot-link/link.ts:236-245`,
   `server/bot-link/owner-lineage.ts:1-10`). See the section "Changes up to
   `68e42e6e61` (v0.1.198)".

## Changes up to `fa1a92378` (after v0.1.187)

Each line number in this section is at `fa1a92378` (2026-11-30, upstream
main), unless it names `238f2c67e`. This file was read before at
`42f86aefd`. The commits from `42f86aefd` to `238f2c67e` are not read yet.
v0.1.188 has no tag and no release, so the Tag of each row is "after
v0.1.187".

Two of the rows are not about the remote teammate. They are about the bot
link: the link between the person's own computer and the person's Cloud
(`server/bot-link/`). (Corrected in batch 23: since v0.1.196 the bot link
also links an own server and a computer, and one place can hold several
links. See "Changes up to `2bd09a761d`".) This file says that the bot link is not in this
feature (see "What this file adds to earlier research"). No research file
of ours covers the bot link. The rows of `own-home.md` for it in
[`reference-features.md`](../reference-features.md) are "not planned". The
lead assigned the two bot-link commits to this file, so the rows are here
and change none of sections 3 to 8. The third row is from a commit that is
not in the list of this file. A `git diff` of the files that this file
cites found it.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The bot link saves the acknowledgments ("done" frames) of one received batch with one write, not one write for each. A run of "done" frames is saved before the next frame of another type is taken, after a frame that throws, and before `receive` returns. At `238f2c67e`, each new acknowledgment wrote and synced the whole `bot-link.json` | `bfd445a68`, `5c0ae8e24` | after v0.1.187 | `server/bot-link/ack-batch.ts:1-2`, `:8-30`; `server/bot-link/link.ts:539`, `:576-579`, `:964`; `server/atomic.ts:53-67`; tests `server/bot-link/link-ack-persistence.test.ts:72-86`, `:117-145` | none of 3 to 8 (the bot link, see "What this file adds to earlier research") |
| When a save fails, the batch tries again at once, at most one time for each acknowledgment that changed work. It stops at the first save that works. Each failure is logged as "bot link: done failed (...)". `receive` does not throw, so the exchange still gets its answer. This behaviour without a retry was already there at `238f2c67e` (`link.ts:964-970` at that commit) | `bfd445a68`, `5c0ae8e24` | after v0.1.187 | `server/bot-link/ack-batch.ts:10-18`; `server/routes/bot-link.ts:211`, `:219`; tests `server/bot-link/link-ack-persistence.test.ts:147-209` | none of 3 to 8 (the bot link) |
| The Bot API also defuses a caller's `<attached-file` tag, not only `<attached-image`. A caller can upload no file, so a stored upload's contents never reach the confined turn. The function is now `withoutAttachmentTags` | `c6e6a5b1a` | after v0.1.187 | `server/bot-api.ts:275-279`, `:282-291`, `:295-297`; `server/bot-api-host.ts:15`, `:171`; test `server/bot-api.test.ts:177-187` | 3 (the receiving side: what the prompt of a call has) |

**The batch, step by step** (`server/bot-link/ack-batch.ts:8-30`):

1. `receive(peer, frames)` gives each frame to `receiveFrames`, with
   `take` and `save` (`server/bot-link/link.ts:964`).
2. For each frame, a frame that does not parse, or that is not "done",
   first flushes the count (`ack-batch.ts:22`).
3. A "done" frame for work of this peer that is done and has no `ackedAt`
   sets `ackedAt` in memory and adds 1 to the count
   (`link.ts:576-579`, `ack-batch.ts:11`). A second "done" for the same
   work, or one for work of another peer, adds nothing (test
   `link-ack-persistence.test.ts:88-102`, `:178-195`).
4. A flush calls `save()` up to "count" times and stops at the first
   success (`ack-batch.ts:12-18`). `save()` writes the whole state with a
   temporary file, an fsync and a rename (`link.ts:206`,
   `server/atomic.ts:53-67`).
5. The `finally` block flushes at the end, also when a later frame throws
   (`ack-batch.ts:29`, test `:229-238`).

So 1, 100 or 500 acknowledgments in one batch give one write, one fsync and
one rename (test `:72-86`). One exchange carries at most 500 frames
(`link.ts:973`). The second commit only moves `receiveFrames` to its own
file. `link.ts` had 999 lines at `238f2c67e`, and a test of the reference
fails for a new file over 1,000 lines
(`scripts/testing/file-size-ratchet.test.ts:1-5`).

**A crash, or a save that fails.** What is lost and what crosses again:

1. The Cloud calls `link.receive` before it answers the exchange
   (`server/routes/bot-link.ts:211`, `:219`). The computer drops its own
   sent frames only after an answer (`server/bot-link/dial.ts:217`). It
   takes the frames of the Cloud and then moves its `ack` forward
   (`dial.ts:227-228`). The outbox of each side is in memory only
   (`link.ts:207`, `:223-228`).
2. A crash during a batch, before the last flush: the other side gets no
   answer or no `ack`. On the next session each side empties its outbox
   (`link.ts:912`) and sends again each result that is done and has no
   `ackedAt` (`link.ts:916`). With one save for each acknowledgment, only
   the results after the crash point went again. Now each result of the
   batch goes again.
3. A requester that gets a result with no waiting entry sends "done"
   again and settles nothing (`link.ts:550-557`). So the result is not
   given to the bot two times. It crosses the link again, and the working
   side offers its returned files again (`link.ts:447`, `:449-461`).
4. All save attempts fail: the batch logs and returns. The exchange gets
   its answer, and the requester drops its "done". `ackedAt` is only in
   memory. Nothing tries again. The next save of any other change writes
   it (test `:147-163`, `:178-195`). A crash before that gives step 2 for
   these results. The working side keeps a result with no `ackedAt` for 30
   days, not 7 (`link.ts:43`, `:45`, `:598`).
5. When the disk fails for each attempt, a batch of N new acknowledgments
   writes the whole state N times, in one synchronous loop
   (`ack-batch.ts:15-17`, test `:178-195`).

The readers checked these commits: `bfd445a68` and `5c0ae8e24` (the two
rows of the bot link). They change nothing of the remote teammate. Other
commits change files that this file cites, for other features, and only
move lines: `8b02e5d87` adds one line at `server/request-auth.ts:324` (a
route to clear notifications). The changes of `server/index.ts` and
`src/locales/en.json` from `238f2c67e` to `fa1a92378` have no line about
remote teammates or the Bot API.

## Changes up to `54a74441f` (v0.1.190)

Each line number in this section is at `54a74441f` (2026-12-01, the tag
v0.1.190), unless it names another commit. This file was read before at
`42f86aefd`, and the section above read `238f2c67e..fa1a92378`. The
commits from `42f86aefd` to `238f2c67e` are still not read: they belong
to the catch-up batch. The version commits of 0.1.188 and 0.1.189 have no
tag and no release, so the Tag column says "v0.1.190".

No file of the remote teammate changed: `server/host/remote-teammate-handoff.ts`,
`server/remote-teammates.ts`, `server/routes/remote-teammates.ts`,
`server/bot-api.ts`, `server/bot-api-host.ts`, `server/bot-api-fence.ts`,
`src/components/RemoteTeammatesSettings.tsx`, `BotApiCard.tsx`,
`docs/bot-api.md` and their tests have no net diff from `fa1a92378` to
`54a74441f`. The changes below come from shared files.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A thread that a Bot API call opened gets its title only from the bot's own model, never from the title model of the server (`threadTitles.model`). The same rule holds for a Cloud guest thread and a thread of the bot link. The title also checks the usage cap of the bot | `0897f8978` (see [`threads.md`](threads.md)) | v0.1.190 | `server/index.ts:7383-7393`, `:7390`, `:7392` | 3.8 (what a confined turn can use) |
| A new hook path, `POST /hooks/<wh_id>/github`, reads the body before it checks the caller (an HMAC over the body). The Bot API door still runs first (`:115`), so the receiver of a remote teammate does not change | `08f12726e`, `8d1ef0d69` | v0.1.190 | `server/webhook-ingress.ts:104-115`, `:119-150`, `:9` | 3.8 (line numbers only) |
| A stop of a requester now ends the request first, then each assignment that it handed on, down the tree. The detail texts do not change: "Stopped by user", "Stopped with the request it was for". They are now named constants | `72a70d1e1`, `1fc1e3602` (see [`assignment-runtime.md`](assignment-runtime.md)) | v0.1.190 | `server/runtime/runtime.ts:711`, `:720-733`, `:798-804`; `server/runtime/types.ts:64-73` | 3.6 (order of a stop only) |
| A backup also leaves out `boat-sign-in.json`. `remote-teammates.json` is still left out, and `remote-teammate-work.json` is still in the backup | `2576853d6` | v0.1.190 | `server/workspace-backup-policy.ts:48-50`; test `server/workspace-backup-policy.test.ts:95-96` | 4.1, 4.2 (line numbers only) |

**What the title rule means for a remote teammate.** On the receiving
server, a call of a remote teammate runs as a confined Bot API turn
(section 3.8). Before `54a74441f`, its thread title used the bot's model
only. At `54a74441f` the server can have a separate title model
(`cfg.threadTitles?.model`), but `confined` is true for a Bot API thread
(`botApiThread(bot.threadId)`, `server/index.ts:7390`). So the text of
the remote caller never goes to the title model of the server. This
keeps the rule "a confined turn uses only its own engine".

**Lines that moved.**

- `server/webhook-ingress.ts` has 254 lines (238 before). The door is at
  `:104-115`. `MAX_WEBHOOK_BODY_BYTES` is still `:9`.
- `server/workspace-backup-policy.ts`, from `fa1a92378`: the comment and
  the rule for `remote-teammates.json` `:41-42` → `:49-50`, the function
  `:37` → `:43`, its end `:58` → `:66`. The test lines `:84-85` →
  `:95-96`.
- `server/runtime/runtime.ts`, from `fa1a92378`: "turns never overlap"
  `:405` → `:404`, the stall comment `:656` → `:655`.
  `server/runtime/types.ts:382` (`stallMs`) → `:394`.
- `shared/settings-places.ts` has 115 lines. `:61` does not move.
- `src/components/settings/settings-index.ts:221` → `:222`.
  `PlacePages.tsx:172` does not move.

The other commits of the range change no fact of this file. A Cloud
home now proxies a goals route (`server/places/place-proxy.ts:68`). That
is the Cloud home, not a remote teammate.

## Changes up to `eb9059671` (v0.1.193)

Each line number in this section is at `eb9059671` (2026-12-03, the tag
v0.1.193), unless it names another commit. This update read the range
`b73c43d5e..eb9059671`. The commits from `54a74441f` to `b73c43d5e` are
not read for this file. So a line move below gives the line at
`b73c43d5e` and at `eb9059671`, and it does not say which commit before
`b73c43d5e` moved a line. The version commits of 0.1.191 and 0.1.192 are
in the part that is not read, so the Tag column says "v0.1.193".

Only one file of the remote teammate changed: `server/remote-teammates.ts`,
one line. `server/host/remote-teammate-handoff.ts`,
`server/routes/remote-teammates.ts`, `server/bot-api.ts`,
`server/bot-api-host.ts`, `server/bot-api-fence.ts`,
`server/webhook-ingress.ts` and `docs/bot-api.md` have no diff from
`b73c43d5e` to `eb9059671`. The test file
`server/host/remote-teammate-handoff.test.ts` changes only its `afterEach`
(`6ccb8a9922`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The sending side loads Undici from the default export of the module: `(await import("undici")).default`. Before, it took the named exports `Agent` and `fetch`. The commit text says: "Fix Undici Agent loading in the split server bundle", "Fixes #8286". The checked DNS lookup, the two agents and the time limits do not change | `52e796a492` | v0.1.193 | `server/remote-teammates.ts:66`, `:70-71` | 4.3 (how the agents load) |
| A backup also leaves out the sealed mailbox store and its key (`legacyMailboxCredentialPath`). `remote-teammates.json` is still left out, and `remote-teammate-work.json` is still in the backup | `52e796a492` | v0.1.193 | `server/workspace-backup-policy.ts:44-46`, `:55`, `:59`; test `server/workspace-backup-policy.test.ts:102-103` | 4.1, 4.2 (line numbers only) |
| A failed turn can carry the usage limit of its engine (`usageLimit`), and a requester that resumes waits for the reset. This is the runtime of all assignments, not only the remote ones. The stop texts do not change | `c08ab31bbb` (see [`assignment-runtime.md`](assignment-runtime.md)) | v0.1.193 | `server/runtime/runtime.ts:637-638`; `server/runtime/types.ts:94`, `:121`; `server/runtime-coordinator.ts:713-725` | 3.6 (line numbers only) |
| The list of places has a new place "continue-after-limit". The place of the remote teammates moves one line | `c08ab31bbb` | v0.1.193 | `shared/settings-places.ts:56`, `:62` | 5.1 (line number only) |

**What the Undici change means for a remote teammate.** Each call to a
remote teammate goes through `teammateFetch`, and the import is in the
`try` of `callRemote` (`server/remote-teammates.ts:250-262`). So if the
import fails, the `catch` gives the result `unreachable` (`:263-266`), and
the person sees "<name>'s server could not be reached" (section 3.6). The
runtime does not try an `unreachable` call again (section 3.6). This
update did not run the old bundle. So it is not verified that each call
failed in the split bundle before this commit. The commit text says only
that the Agent did not load.

**What did not change.**

- The coordination text of a turn now also holds the department directory
  (`departmentDirectoryPrompt`, `server/index.ts:8134`, commit
  `a2a929da57`). The coordination part is still left out of a Bot API turn
  (`coordinationPrompt && !apiFenced`, `server/index.ts:8238`; `apiFenced`
  at `:8214`). So the department directory is not in the prompt of a
  turn that a remote teammate starts on the receiving side. The tools that
  such a turn keeps were not read for this update.
- The routes of the remote teammates still need the `admin` scope. The
  Team Cloud commits of the range add client routes for departments
  (`server/request-auth.ts:440`, `:512`, `:515-516`). None of them is a
  route of this feature.
- The title of a Bot API thread still uses only the bot's own model
  (`server/index.ts:7386`, `:7388`).

**Lines that moved.** `server/index.ts` has 15152 lines (15153 at
`b73c43d5e`).

| What | `54a74441f` | `b73c43d5e` | `eb9059671` |
|---|---|---|---|
| Import of the webhook ingress | 483 | 483 | 484 |
| Import of `createRemoteTeammateRoutes` | 646 | 646 | 647 |
| `outsideLineage` | 2751 | 2747 | 2748 |
| `remoteHandoff` is made | 3836 | 3832 | 3833 |
| `host: remoteHandoff.host(` | 3858 | 3854 | 3855 |
| The title gate `threadTitleGate` | 7383 | 7379 | 7379 |
| `botApiThread` in the title gate (`confined`) | 7390 | 7386 | 7386 |
| `ownOnly` of the title | 7392 | 7388 | 7388 |
| `botApi` and `canConfine` | 9333 | 9329 | 9325 |
| `listenWebhookIngress` | 9346 | 9342 | 9339 |
| `reportName` | 9413 | 9409 | 9406 |
| "withheld" | 9414 | 9410 | 9407 |
| `botApiRetry` | 11904 | 11900 | 11899 |
| `remoteHandoff.agents()` | 12991 | 12987 | 12986 |
| `EXTERNAL` | 13447 | 13443 | 13442 |
| `linkSourceProblem` | 13448 | 13444 | 13443 |
| `endTurn` | 13587 | 13583 | 13582 |
| `rootId` | 13590 | 13586 | 13585 |
| `handoffContext` | 13591 | 13587 | 13586 |

Other files:

- `server/workspace-backup-policy.ts`: the rule for `remote-teammates.json`
  `:50` → `:55`, and the rule for `boat-sign-in.json` is at `:53`. The
  test lines `:95-96` → `:102-103`.
- `server/runtime/runtime.ts` has 989 lines. Lines after 636 move by 2:
  `cancel` `:711` → `:713`, `stopRequester` `:720-733` → `:722-737`, and
  the stop texts `:791`, `:803` at `b73c43d5e` → `:793`, `:805`. "Turns
  never overlap" stays at `:404`, and the stall of a root at `:360-365`.
- `server/runtime/types.ts`: the stop texts stay at `:64-70`. `stallMs`
  is at `:379` (the type) and `:399` (the default, 4 hours).
- `server/runtime-coordinator.ts`: `TURN_STALL_MS` stays at `:42`.
- `shared/settings-places.ts` has 117 lines. `:61` → `:62`.
- `server/request-auth.ts` has 798 lines (786 at `b73c43d5e`). The client
  allow list is at `:323`, and `requiredScope` at `:564-570`.

The other commits of the range change no fact of this file.

## Changes up to `26a102f16` (v0.1.195)

Each line number in this section is at `26a102f16` (2026-12-05, the tag
v0.1.195), unless it names another commit. This update read the range
`eb9059671..26a102f16` (the tags v0.1.193 to v0.1.195). It did not read
older commits.

No file of the sending side changed. `server/remote-teammates.ts`,
`server/host/remote-teammate-handoff.ts` and
`server/routes/remote-teammates.ts` have no diff in the range. The
receiving side changed: the Bot API takes an image and gives back the files
of a reply (release v0.1.194: "Bot API: send an image with a message, and
download the files a reply attached").

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A Bot API call can carry one image: `image` with `mime` (`image/jpeg` or `image/png`) and `base64`, at most 5 MiB of bytes. The server checks the bytes against the type, stores them as an upload and adds an image tag after the framed words of the caller | `a4f3367465` | v0.1.194 | `server/bot-api-host.ts:34`, `:38-47`, `:150`, `:220-224`, `:253` | 3.8, 4.4 |
| The body limit of a Bot API POST is now 7,121,580 bytes (about 6.8 MiB), not 256 KiB. Other hooks keep 256 KiB. The server reads the body before it checks the rate limit | `a4f3367465` | v0.1.194 | `server/bot-api-host.ts:386`, `:399-402`; `server/webhook-ingress.ts:9`, `:32`, `:37`, `:44` | 3.8 (step 1.5) |
| A 200 answer can carry `attachments`: at most 8 images or files that the bot added to its reply. A GET with `message_id` and `attachment_index` gives the bytes of one of them, only for the latest API reply, and only when the thread is not busy and has no card | `a4f3367465` | v0.1.194 | `server/bot-api-host.ts:134-139`, `:152-155`, `:358-378`; `shared/bot-api.ts:23`, `:26` | 3.8, 4.4 |
| A GET on a thread that a key opened as the owner gives 403 when the key no longer acts as the owner. Before, only a POST into that thread was refused | `a4f3367465` | v0.1.194 | `server/bot-api-host.ts:109`, `:209`, `:357` | 3.6, 3.8 |
| A retry in the app takes the image of a caller's line only from the attachment record of that line, never from its text | `a4f3367465` | v0.1.194 | `server/bot-api-host.ts:141-147`, `:290-291` | 3.8 (the fence only) |
| The bot link splits `link.ts` into `link-peers.ts` (the peers, their record on disk, the outbox) and `link-files.ts` (the file spool and its retries). The commit says "No behaviour change". This is the bot link, not the remote teammate | `1c68b23155` | v0.1.195 | `server/bot-link/link.ts` (762 lines), `server/bot-link/link-peers.ts` (164), `server/bot-link/link-files.ts` (133) | none of 3 to 8 (line numbers of the bot-link rows only) |
| The in-place proxy of a place keeps its sessions, live streams and file names for each place key: `cloud`, or `s` and the 8-hex peer key of an own server. Only My Cloud is accepted. A request that names another key gets 404 `place_unsupported` and is never forwarded (corrected in batch 24: since `c39e2af3fd` the key of an own server is forwarded while the desktop gave a session for it; see "Changes up to `741b0e8684` (after v0.1.198)"). A remote teammate (`remote-<id>`) is not a place | `799411de9d` | v0.1.195 | `shared/place-ids.ts:11-14`, `:19`, `:22`, `:40`; `server/places/place-proxy.ts:24-26`, `:95-110`, `:433`, `:444-453`; `server/bot-link/protocol.ts:10` | none |
| A backup also leaves out the key of the hosted connector of the other bot product. `remote-teammates.json` is still left out, and `remote-teammate-work.json` is still in the backup | `6a8becb46a` | v0.1.194 | `server/workspace-backup-policy.ts:55`, `:56-58`; test `server/workspace-backup-policy.test.ts:103-104` | 4.1, 4.2 (line numbers only) |

**What the new Bot API means for a remote teammate.**

1. The sending side still sends only `{message, thread?, wait}`
   (`server/remote-teammates.ts:228`). It sends no image.
2. The sending side keeps only `reply` and `thread` of a 200 answer
   (`parseAnswer`, `server/remote-teammates.ts:309-315`). So the files of
   a remote reply are dropped, and the sender bot is not told. A reply that
   has only a file gives `reply: ""`, and the hand-off completes as a
   success with an empty reply (`remote-teammate-handoff.ts:221-223`).
3. A 403 maps to `refused` (`server/remote-teammates.ts:304-306`). A read
   with `refused` is not tried again (`remote-teammate-handoff.ts:236-237`).
   So when the owner turns "Acts as me" off while a remote hand-off that
   opened as the owner runs, the next read fails the node with "<name>'s
   server refused the call" and the text of the other server
   (`remote-teammate-handoff.ts:182`). Before `a4f3367465` the read got the
   reply. No test of the reference checks the GET 403. The test of the
   POST 403 is `server/bot-api-host.test.ts:658-660`.
4. `threadState` still gives a reply with no outcome
   (`server/bot-api-host.ts:192-197`). So a failed remote turn can still
   look like an empty reply (section 3.6, P673).

**The map of the bot link split.** The rows "Changes up to `fa1a92378`"
cite `link.ts` at `fa1a92378`. The same lines were at the same numbers at
`eb9059671` (checked by content). At `26a102f16` they are:

| What | `fa1a92378` | `26a102f16` |
|---|---|---|
| `KEEP_ACKED_MS` (7 days) | `link.ts:43` | `link-peers.ts:15` |
| `KEEP_RESULTS_MS` (30 days) | `link.ts:45` | `link-peers.ts:17` |
| `pending`, in memory | `link.ts:191` | `link.ts:145` |
| `save` (the whole state) | `link.ts:206` | `link-peers.ts:49` |
| `linkOf`, the outbox in memory | `link.ts:207` | `link-peers.ts:51` |
| `send` | `link.ts:223-228` | `link.ts:162-167` |
| `returned` | `link.ts:447` | `link.ts:269` |
| `dispatchResult` up to its retry | `link.ts:449-461` | `link.ts:271-283` |
| `accept`, a second hand-off starts nothing | `link.ts:476-480` | `link.ts:298-302` |
| `take` | `link.ts:539` | `link.ts:361` |
| the peer check of `take` | `link.ts:540` | `link.ts:362` |
| `hello` saves only a change | `link.ts:546` | `link.ts:368` |
| `result` with no waiting entry | `link.ts:550-557` | `link.ts:372-379` |
| `done` sets `ackedAt` | `link.ts:576-579` | `link.ts:398-401` |
| `cancel` calls `cancelDirect` | `link.ts:586` | `link.ts:407` |
| the keep rule of `prune` | `link.ts:598` | `link-peers.ts:110` |
| the outbox is emptied at a session | `link.ts:912` | `link.ts:695` |
| a `cancel` is sent again | `link.ts:915` | `link.ts:698` |
| results with no `ackedAt` are sent again | `link.ts:916` | `link.ts:699` |
| `receive` | `link.ts:964` | `link.ts:746` |
| the bytes of one exchange, at most 500 frames | `link.ts:973` | `link-peers.ts:156-157` |

`link.ts` re-exports `SPOOL_KEEP_MS`, `SPOOL_MAX_BYTES` and `FileTransfer`
(`link.ts:47`). The moved code reads the link's state through an accessor
(`link.ts:134-138`). This update found no change of behaviour.

**Lines that moved.** `server/index.ts` has 15151 lines (15152 at
`eb9059671`).

| What | `eb9059671` | `26a102f16` |
|---|---|---|
| Import of the webhook ingress | 484 | 485 |
| Import of `createRemoteTeammateRoutes` | 647 | 648 |
| `outsideLineage` | 2748 | 2749 |
| `remoteHandoff` is made | 3833 | 3831 |
| `host: remoteHandoff.host(` | 3855 | 3853 |
| The title gate `threadTitleGate` | 7379 | 7372 |
| `botApiThread` in the title gate (`confined`) | 7386 | 7379 |
| `ownOnly` of the title | 7388 | 7381 |
| The department directory in the coordination text | 8134 | 8127 |
| `apiFenced` | 8214 | 8207 |
| `coordinationPrompt && !apiFenced` | 8238 | 8231 |
| `botApi` and `canConfine` | 9325 | 9318 |
| `listenWebhookIngress` | 9339 | 9332 |
| `reportName` | 9406 | 9399 |
| "withheld" | 9407 | 9400 |
| `botApiRetry` | 11899 | 11897 |
| `remoteHandoff.agents()` | 12986 | 12985 |
| `EXTERNAL` | 13442 | 13442 |
| `linkSourceProblem` | 13443 | 13443 |
| `endTurn` | 13582 | 13581 |
| `rootId` | 13585 | 13584 |
| `handoffContext` | 13586 | 13585 |

Other files:

- `server/bot-api-host.ts` has 493 lines. `threadState` is at `:192-197`
  (busy at `:195`), with `latestApiReply` at `:186-190`. The thread check
  of a POST is at `:207`, the new thread at Ask at `:235`, the start of
  the turn at `:253`, the 202 for a card at `:275` and the 200 at `:277`.
  The checks of the door: off `:331-332`, wrong key `:336-337`, plan
  `:341-342`, GET `:353-382`, rate limit `:399-402`, 50 pending
  `:404-408`. `CANNOT_CONFINE` is at `:108`, `COULD_NOT_ANSWER` at
  `:105`, and `retry` at `:283`.
- `server/bot-api-host.test.ts` has 787 lines. The card test is at
  `:341-363`, the `working` test and the 409 at `:364-382`, and the
  refused retry that gives `{reply: ""}` at `:773-786`.
- `server/bot-api.e2e.test.ts`: the test that a confined turn has no
  `coordinate_bots` moves by 2 (its check `:206` → `:208`).
  `server/bot-api.test.ts`: the test of the `<attached-file` tag moves by
  1 (`:182` → `:183`), and the prompt tests after it by 4 (`:206` →
  `:210`).
- `server/request-auth.ts` has 830 lines. The client allow list is at
  `:339`, and `requiredScope` at `:587-594`. No route of this feature is
  in the new client rules.
- `shared/settings-places.ts` has 125 lines. The place of the remote
  teammates is at `:65`. It still has no `only` field. The new place
  "Office network" has one (`:39`).
- `server/workspace-backup-policy.ts`: the rule for
  `remote-teammates.json` stays at `:55`. The mailbox rule is at `:60`.
  The test lines `:102-103` → `:103-104`.
- `server/runtime/runtime.ts`: `progress()` `:659` → `:657`, "turns never
  overlap" `:404` → `:407`, `cancel` `:713` → `:711`, `stopRequester`
  `:722-737` → `:720-735`, the stop texts `:793`, `:805` → `:791`, `:803`.
  The root stall stays at `:360-365`. `server/runtime/types.ts` and
  `TURN_STALL_MS` (`server/runtime-coordinator.ts:42`) do not move.

**Lines that moved in the engine and settings files.** The reader of
the engine files mapped each line of these files that this file cites,
from `eb9059671` to `26a102f16`. It used `git diff` and checked each
line that did not change by its text. Use the new line only where the
citation was at `eb9059671`. A citation at an older commit stays
correct for that commit.

| File | At `eb9059671` | At `26a102f16` |
|---|---|---|
| `server/bot-api-host.ts` | `:226-242` | `:293-309` |
| `server/bot-api-host.ts` | `:15` | `:18` |
| `server/bot-api-host.ts` | `:171` | `:213` |
| `server/bot-api-host.ts` | `:286-292` | `:353-382` |
| `server/bot-api-host.ts` | `:153` | `:195` |
| `server/bot-api-host.ts` | `:146-155` | `:192-197` |
| `server/bot-api-host.ts` | `:263-318` | `:330-408` |
| `server/bot-api-host.ts` | `:31-36` | `:38-47` |


## Changes up to `2bd09a761d` (v0.1.197)

Each line number in this section is at `2bd09a761d` (the tag v0.1.197),
unless it names another commit. This update read only the commits of the
range `26a102f16..2bd09a761d` that this worktree owns. `git tag --contains`
gives v0.1.196 as the first tag of each of them. One reader read
`server/bot-link/link-state.ts` (90 lines) and `server/host/person-names.ts`
(68 lines) completely. It read the diff of `9165ea9c54` and the parts of
`link.ts`, `link-peers.ts`, `routes/bot-link.ts`, `protocol.ts`, `dial.ts`,
`link-files.ts`, `far-side.ts` and `linked-roster.ts` that the rows below
cite. The lead checked the key rows against the code.

No file of the remote teammate changed. `server/remote-teammates.ts`,
`server/host/remote-teammate-handoff.ts` and
`server/routes/remote-teammates.ts` have no diff in the range. The bot link
changed: one place can now hold several links (`9165ea9c54`, PR #8652,
"Bot link: one place can hold several links (server side)"). So the scope
line of the section "Changes up to `fa1a92378`", "the link between the
person's own computer and the person's Cloud", is now too narrow. The bot
link now also links an own server and a computer.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| Each linked place can have a link of its own, with its own side (`dialer` or `acceptor`), address, token, account, `sleeps` and `via: "tunnel"`. Before, one `role` was for the whole place | `9165ea9c54` | v0.1.196 | `server/bot-link/link-state.ts:26-37`; `server/bot-link/link-peers.ts:49` (`roleOf`) | bot-link rows |
| `bot-link.json` keeps `v: 2`. The first link keeps the old top-level fields. Every other link goes under a new optional `links` record, by place key, with `kind` and `environmentId`. `readState` adds them to `peers` and drops one whose `environmentId` is not its `place.id` or whose key is already in `peers`. `storedState` writes them back. A missing `kind` is stored as `server` for a dialer and `computer` for an acceptor | `9165ea9c54` | v0.1.196 | `link-state.ts:38-56`, `:67-77`, `:79-86`, `:82` | bot-link data |
| A place kind: `cloud`, `server` or `computer`. A place sends its kind in `hello.place.kind` only to a peer that reads level 3 (`PROTOCOL_LEVEL = 3`). The receiver strips the kind before it stores the place: "the kind a hello carries is that place's own claim, so it is neither kept nor acted on". The kind that counts is the kind that this place recorded when it made the link (`kindOf`) | `9165ea9c54` | v0.1.196 | `server/bot-link/protocol.ts:46-51`, `:56-60`; `server/bot-link/link.ts:188`, `:379-381`; `link-peers.ts:57-58` | bot-link rows |
| The limits count each side apart: 10 places that this place asks, and 10 places that ask it (`PEERS_MAX`). A Cloud takes 20 places that ask it (`CLOUD_PEERS_MAX`). An 11th dialer link is refused with "This place already links as many places as it can" | `9165ea9c54` | v0.1.196 | `protocol.ts:35-38`; `link.ts:713`, `:735` | bot-link rows |
| The record limit (`PEER_RECORDS_MAX = 1000`) and the spool limit (2 GiB) now count for each place. Spool folders are named `<8-hex key>-<hash>` or `other-<hash>`. The sweep removes the oldest bytes of a place while that place has more than the limit, "so no place's bytes push out another's". A dropped link removes its own spool | `9165ea9c54` | v0.1.196 | `link-peers.ts:19-20`, `:123-133`; `server/bot-link/link-files.ts:11-14`, `:106-127`, `:129-131`; `link.ts:479` | bot-link rows |
| `PUT /api/bot-link` (the switch, loopback app only) takes a new body `{on: true, kind: "server" \| "computer", origin, token, name, peer, environmentId, via?}`. The route needs `environmentId === peer.id` and an address that passes `linkOriginAllowed`: https anywhere, plain http only to loopback, a `*.ts.net` name or 100.64.0.0/10. A Cloud link still needs `cloudOriginAllowed` (https, or http to loopback). `{on: false, peer?}` ends one dialer link by key, or all of them | `9165ea9c54` | v0.1.196 | `server/routes/bot-link.ts:38`, `:174-180`, `:184`, `:188-189`; `protocol.ts:118-135` | bot-link rows |
| `POST /api/bot-link/pair` (owner only) takes an optional `kind: "computer" \| "server"` of the place that asks. It gives 409 when this place already dials that place. `DELETE` unpairs the acceptor links of any place | `9165ea9c54` | v0.1.196 | `routes/bot-link.ts:47`, `:203-207`, `:213`, `:216`; `link.ts:747-750` | bot-link rows |
| A new gate `single()`: "this place is still one person's own". When it is false, `stillOwn()` unpairs every acceptor link and revokes its session. The route asks it before a pair, before each sync or file request, and again after a held exchange. The wiring is `!sharedMembership() && !HOSTED_WORKSPACE && (CLOUD_PERSONAL \|\| ownHome.takesMove())`. `takesMove` is `oneOwner(known) && !known.guests` | `9165ea9c54` | v0.1.196 | `routes/bot-link.ts:69-71`, `:94-98`, `:210`, `:226`, `:272`; `server/index.ts:3845`; `server/own-home.ts:51`; e2e `server/bot-link-own.e2e.test.ts:7-38` | bot-link rows |
| The well-known descriptor says `botLink: 3` when `botLink.accepts()` is true and the place is not a Team Cloud | `9165ea9c54` | v0.1.196 | `server/environment.ts:145`; `server/index.ts:12398`, `:12433`; `server/host/bot-link-host.ts:197` | bot-link rows |
| One dialer for each dialer link. A dialer that is not a Cloud has `sleeps: false`: it never parks on a 503 "asleep". `wanted(person, peer)` wakes only the dialer of that peer ("Security: work for another place never wakes this one"). Only traffic for its own peer ends a held exchange early. File transfer is kept for each peer, and "a link of its own never falls back to the first link's transfer, which would send its files to another place" | `9165ea9c54` | v0.1.196 | `server/bot-link/dial.ts:139-140`, `:146-148`, `:211`, `:310`, `:343-362`; `link.ts:144-147` | bot-link rows |
| `dropPeer` ends one link and keeps the others. For a dialer link that was not told, it writes the target into `bot-link-ended.json`. Since `34057b388f` only a Cloud link does this (corrected in batch 25: see "Changes up to `551b3a887f`", part 5). `endDial` drops one dialer link, or calls `off` when it is the only link. `off` revokes the session of every peer, not only on an acceptor | `9165ea9c54` | v0.1.196 | `link.ts:459-461`, `:465-484`, `:487-491`, `:495-517` | bot-link rows |
| `role()` of the place gives `dialer` when the place dials any peer, then `acceptor` when a place asks it, else null: "one that asks any place answers `dialer`, so what limits work from the places it asks (far-side.ts) holds for a place that is also asked" | `9165ea9c54` | v0.1.196 | `link.ts:673-675` at `2bd09a761d`, `:719` at `68e42e6e61`; users `server/index.ts:1405`, `server/host/linked-roster.ts:92`, `:109` | bot-link rows |
| `GET /api/bot-link` adds `links[]`: key, role, kind, environmentId, name, online, bots, seenAt, and for a dialer its address, account, `asleep` and `needsPairing`. It shows no token | `9165ea9c54` | v0.1.196 | `link.ts:688-696`; `routes/bot-link.ts:119-125` | bot-link rows |

**The data of the bot link at `2bd09a761d`** (`server/bot-link/link-state.ts`,
read completely):

1. `workSchema` (`:7-16`): a hand-off that this place took from another
   place. It keeps `peer` (its result goes only there), `root`, `from`,
   `person?`, `at`, `child?` (the assignment here), `done?` and `ackedAt?`.
2. `peerSchema` (`:17-25`): `place`, `bots`, `sessionId?` ("the one
   session that may use this computer's link"), `seenAt`, and the new
   `kind?`.
3. `ownLink` (`:28-35`) and `linkSchema` (`:37`): the fields of a link of
   its own, as in the first row of the table.
4. `stateSchema` (`:38-56`): `v: 2`, the `role` of the first link, `self`,
   the address, token, account and `sleeps` of the first link, `peers`,
   `threads`, `work` and the new optional `links`.
5. `endedSchema` (`:88`): at most 10 entries `{origin, token, at}`. Each
   one is a link that was turned off while its other side could not be
   told (`:89-90`).
6. The record is written with mode 0600 (`link-peers.ts:47`), and so is
   `bot-link-ended.json` (`link-peers.ts:142`). Each dialer link keeps its
   token in clear text in that record (`link-state.ts:30`).

**Problems of section 5 of `changelog.md` in this code.**

1. **"A secret or an access right in the wrong place", for one link
   against another.** The commit guards three paths. A link of its own
   never uses the transfer of the first link (`link.ts:146-147`). Work for
   one place wakes only the dialer of that place (`dial.ts:147-148`). The
   status shows no token (`link.ts:688-696`).
2. **The limits of far work are kept for each place, not for each link.**
   `linkLimits.cloud()` is `Boolean(CLOUD_HOME) || botLink.link.role() ===
   "acceptor"` (`server/index.ts:1405`). A far turn runs limited only
   while `off()` is true, and `off()` is `!commandsLent && !deps.cloud()`
   (`server/bot-link/far-side.ts:111`, `:115`). The reason in the code:
   "work from a computer runs in its own place, so nothing is limited
   here" (`:75-77`). So a place whose links are all acceptor links
   runs the work of every place that asks it with no limit. The switch can
   now dial a place as `kind: "computer"` (`routes/bot-link.ts:38`), and a
   test links a place as a computer
   (`server/bot-link/multi-link.test.ts:365-368`). A desktop passes the
   two gates of the asked side: `owner` (`server/own-home.ts:30-34`) and
   `single` (`ownHome.takesMove()`, `:51`). So a desktop that only another
   place asks runs that place's hand-offs with its shell and its approval
   level, also when "lend commands" is off. The rule `cloud()` was the
   same at `26a102f16`. This update did not check whether the app offers
   this path (the UI is out of scope). Plan P1587.
3. **One bad row turns every link off.** `readState` parses the whole
   record with one `safeParse` (`link-state.ts:67-69`), and `links` is a
   part of `stateSchema` (`:55`). One `links` entry that fails `linkSchema`
   (for example a fourth `kind` from a newer version, or no
   `environmentId`) makes `load()` return null (`link-peers.ts:44-46`).
   Then the place starts with `state` null (`link.ts:142`), so every link
   is off. The next `turnOn` or `pair` makes a new record
   (`link.ts:715`, `:736`) and `save()` writes it over the old file
   (`link-peers.ts:47`). So the other links and their tokens are lost.
   This is the problem "A file written over after a failed read". The
   check of `environmentId` drops only its own entry (`link-state.ts:73`),
   which is the correct shape. Plan P1588.
4. **An older version drops the other links.** The comment says it: "A
   version that does not know them drops them as it reads and keeps the
   first link" (`link-state.ts:53-54`). Its next save writes the record
   without them. It sends no `bye` and writes no entry in
   `bot-link-ended.json`. The tokens stay valid on the other side until
   `LINK_EXPIRES_MS` (30 days, `protocol.ts:32`). No test of an older
   version shows this. Plan P1589.
5. **The spool limit is for each place.** 30 links (10 dialer and 20
   acceptor on a Cloud, `protocol.ts:35-38`) can keep up to 60 GiB of
   bytes that wait (`link-files.ts:14`, `:119-126`). Plan P1590.
6. **An end that was not told can be forgotten.** `writeEnded` keeps the
   last 10 entries (`link-peers.ts:142`, `link-state.ts:88`). A place can
   hold 10 dialer links (`protocol.ts:36`), and older untold ends add to
   them. So the oldest untold end can drop out, and its place is never
   told. Plan P1591. Since `34057b388f` only a Cloud link writes an
   entry, and a server keeps one Cloud link (corrected in batch 25: see "Changes up to `551b3a887f`", part 5).
7. **A server that stops on one bad event.** Not seen. One link no longer
   ends the held exchange of another (`dial.ts:139-140`).
8. **Names from untrusted input.** The name in a hello is still
   `placeSchema` (`trim().min(1).max(120)`, `protocol.ts:53-54`). The
   roster calls each far place that is not a Cloud "on this computer"
   (`linked-roster.ts:106-107`, `:105-106` at `68e42e6e61`). So a bot reads a linked server as a
   computer.
9. **The trust of a local caller.** The switch is `local(auth)`:
   `auth.kind === "loopback" && auth.trust !== "service" && !CLOUD_HOME &&
   !HOSTED_WORKSPACE` (`server/index.ts:3845`). Its comment says "The app
   on this computer: the only caller of the switch"
   (`routes/bot-link.ts:74-75`). The check `environmentId === peer.id`
   (`:188`) compares two fields of the same body, so it proves nothing
   against that caller. `via: "tunnel"` is only a label: a test sends
   `via: "tunnel"` with `http://100.64.0.1:8787`
   (`multi-link.test.ts:408-410`). So on a self-hosted server with the
   default owner loopback trust, a bot's shell can turn on a dialer link to
   a place that it chooses. Each hello then sends the bot roster of this
   place there (`link.ts:188`). This is the known risk of P99 in
   [`../../plan/security-model.md`](../../plan/security-model.md). It is
   not new in kind, but now up to 10 such links can exist beside the
   person's own (`link.ts:713`).
10. **A short place key.** `peerKey` is the first 8 hex characters of the
    SHA-256 of the place id (`protocol.ts:10`), so 32 bits. Two places
    with the same key make `turnOn` replace a link (`link.ts:708-714`).
    With 30 links the chance is low. A judgment call: no proposal.

**Lines that moved** (from `26a102f16` to `2bd09a761d`). These are the
citations of the map of the bot-link split in the section "Changes up to
`26a102f16`":

| Name | At `26a102f16` | At `2bd09a761d` |
|---|---|---|
| `link.ts` size | 762 lines | 835 lines |
| `link-peers.ts` size | 164 lines | 178 lines |
| `link-files.ts` size | 133 lines | 147 lines |
| `pending` | `link.ts:145` | `:156` |
| `save` (now writes `storedState`) | `link-peers.ts:49` | `:47` |
| `linkOf` | `link-peers.ts:51` | `:61` |
| `send` | `link.ts:162-167` | `:173-178` |
| `returned`, `dispatchResult` | `link.ts:269`, `:271-283` | `:280`, `:282-294` |
| `accept` | `link.ts:298-302` | `:309-313` |
| `take` and its peer check | `link.ts:361`, `:362` | `:372`, `:373` |
| a hello saves only a change | `link.ts:368` | `:381` |
| `result`, `done`, `cancel` | `link.ts:372-379`, `:398-401`, `:407` | `:385-392`, `:411-414`, `:420` |
| the keep rule of `prune` | `link-peers.ts:110` | `:120` |
| outbox emptied, cancel and results sent again | `link.ts:695`, `:698`, `:699` | `:764`, `:767`, `:768` |
| `receive` | `link.ts:746` | `:815` |
| the 500-frame exchange | `link-peers.ts:156-157` | `:170-171` |
| re-export, accessor | `link.ts:47`, `:134-138` | `:49`, `:140-148` |
| `KEEP_ACKED_MS`, `KEEP_RESULTS_MS` | `link-peers.ts:15`, `:17` | no change |

Other cited files move by fixed amounts. `server/index.ts`: lines 717 to
916 move by +1, and lines from 7669 move by +1.
`server/workspace-backup-policy.ts`: lines from 48 move by +6 (a change
of another worktree). `server/host/outside-lineage.ts`: lines 8 to 148 move
by +1, and lines from 149 move by +7. Section 9 gives `link.ts:145` at
`26a102f16` for `pending`. It is now `:156`.

## Changes up to `68e42e6e61` (v0.1.198)

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. This update read only the commits of the
range `2bd09a761d..68e42e6e61` that worktree `update-link-apps-198` owns.
`git tag --contains` gives v0.1.198 as the first tag of each of them.

No file of the remote teammate changed. `server/remote-teammates.ts`,
`server/host/remote-teammate-handoff.ts` and
`server/routes/remote-teammates.ts` have no diff in the range. The bot link
changed: commit `2bd1249da9` (PR #8769, "Bot link: what arriving work may
do depends on where it came from") replaces the one role of the place with
a rule for each source, and adds rules for what may leave.

**Two terms.**

- **Self kind:** what this place is, from how its server runs:
  `"cloud"` on a Cloud home, `"computer"` when the desktop app started the
  server (`OMB_DESKTOP_PARENT=1`), else `"server"`
  (`server/index.ts:753`, `:1403`).
- **Source kind:** what the place that sent the work is, as this place
  recorded it when the link was made (`server/bot-link/link.ts:722-724`,
  `server/bot-link/link-peers.ts:57-58`).

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| One rule decides if arriving work runs confined: no known source, confined; on a computer, confined unless that place has a grant; on a server or a Cloud, work from a computer runs at the bot's own level, and work from a server or a Cloud is confined unless that place has a grant | `2bd1249da9` | `server/bot-link/far-side.ts:141-147`; matrix test `server/bot-link/far-side-places.test.ts:27-37` | bot-link rows |
| `off()` reads the self kind, the source kind and the grant for each place (`:185-189`). The old rule (`!commandsLent && !cloud()`) stays only for a caller with no self kind (`:186`). The server always gives a self kind (`server/index.ts:1403`) | `2bd1249da9` | `far-side.ts:166-191`; `server/index.ts:1403` | bot-link rows |
| The grant on a computer comes from the desktop over its private parent port: `on` for the person's Clouds, and `places` with a key `s<8 hex>` for each own server. Only a plain `true` counts, and only keys of that form (`:242-250`). The desktop sends a server's key only from that server's own grant (`electron/link-commands-fact.mjs:7-8`, `:30-35`) | `2bd1249da9` | `far-side.ts:179-183`, `:242-250` | bot-link rows |
| The grant on a server or a Cloud is a new file `bot-link-commands.json`, mode 0600, `{v: 1, places: {<8 hex>: {at}}}`. A file that does not parse reads as no grants (`:21`). A failed write throws and keeps the old grants (`:24-27`, `:39`) | `2bd1249da9` | `server/bot-link/link-grants.ts:14-16`, `:18-44` | 4 (new data) |
| A grant ends with its link. `linked(peer)` forgets the grant each time a place is paired, or turned on at a new address (`link.ts:775`, `:793`; `server/host/bot-link-host.ts:110`). At start and at each change of the directory, the grants of places that are no longer linked go (`bot-link-host.ts:155`, `:198`) | `2bd1249da9` | test `far-side-places.test.ts:315-322` | bot-link rows |
| The lines that a confined turn and its sender read name the place and the kind of this place, for example "Running commands on this server is off for work from Office". The name of the far place is cut to letters, digits, spaces and `._'-`, at most 60 characters (`:51`). The old words stay for work from a Cloud on a computer (`:55`) | `2bd1249da9` | `far-side.ts:47-65` | 3.8 (the lines only) |
| A turn that a far room member's words started gets the root `link-from-<8 hex>-<uuid>`, which names that member's place. With no known place it is `link-here-<uuid>`, and that is confined (`:126`, `:134`, `:210`). A hand-off whose id starts with `from-`, `here-` or `room-` is dropped at accept, so a place cannot make its work look like another place's (`:129`; `link.ts:350-351`) | `2bd1249da9` | `far-side.ts:123-139`; `server/index.ts:3845` (`farSide: speaker.home?.place ?? ""`) | bot-link rows |
| **Work from one place does not go on to a third place.** With two or more linked places, a hand-off whose root came from place A goes only back to A. This rule is always on (`link.ts:236-245`). It is checked when a bot calls `coordinate_bots` (`link.ts:580`, with `context.notOwners`) and again when each hand-off leaves (`:256-259`). A room member of another place takes no turn for the words of a far member (`server/host/bot-link-rooms.ts:205-208`) | `2bd1249da9` | `server/bot-link/owner-lineage.ts:23` (the text); tests `server/bot-link/link-crossing.test.ts:141-217` | bot-link rows |
| **What may leave, behind a flag.** With `features.placesWorkTogether` on (off by default, `server/config.ts:214`, `docs/feature-flags.md:62`), a hand-off does not leave when a webhook, a guest, a Bot API key, an outside runtime or a relay started its turn (`owner-lineage.ts:15`, `:57-74`). While someone other than the owner can sign in, nothing leaves (`:51`). Work with no known start (a routine's, a continuation's) leaves as before (`:9-10`) | `2bd1249da9` | `owner-lineage.ts:1-85`; `server/index.ts:1403` (`linkLineage`), `:13584` (`notOwners`) | bot-link rows |
| **Masks behind the same flag.** With the flag on, the brief, `doneWhen`, a person's quote and each result pass through `redactSecretsInText` before they cross. The text then says that something was masked, and the sending bot is told (`MASKED`, `MASKED_TOLD`, `link.ts:55-56`). The mask is applied before the text is cut to the frame size | `2bd1249da9` | `link.ts:229-235`, `:263-271`, `:584-586`; test `link-crossing.test.ts:219-262` | bot-link rows |
| `acceptRefusal(bot, peer)` asks the rule for that place: a bot whose engine always has a shell refuses work from a place that may not run commands here, with the line of that place | `2bd1249da9` | `far-side.ts:212`; `link.ts:375` | bot-link rows |

**What the person can turn on now.**

1. On a computer: "Let Clouds run commands on this computer" for every
   Cloud of the person, and the grant of each own server, both from the
   desktop (`electron/link-commands-fact.mjs:4-6`).
2. On a server or a Cloud: no route sets a grant. No code calls `set` on
   the grant file: `git grep` of `commands.set` in `server/`, `shared/` and
   `electron/` finds only `electron/places-together.mjs:553`, which is the
   switch of the Clouds on a computer, not this file. So work from another server or Cloud is
   always confined there now (no longer true at `3597bf62b6`: the owner sets a grant with
   `GET`/`PUT /api/bot-link/commands` (corrected in batch 26: see "Changes up to `3597bf62b6`", part 1)). The line that the bot reads still says "the
   person can let … run commands on this server in Settings"
   (`far-side.ts:57`).

**Problems of section 5 of `changelog.md` in this code.**

1. **"A secret or an access right in the wrong place": P1587 is fixed for a
   computer.** A desktop now confines the work of every place that asks it,
   unless that one place has a grant (`far-side.ts:145`). The role of the
   place no longer decides it. Test: `far-side-places.test.ts:41-63`.
2. **The source kind is a claim made one time, and `computer` is the widest
   kind on a server.** On a server or a Cloud, work from a `computer`
   source runs at the bot's own level (`far-side.ts:146`). The kind comes
   from two bodies:
   - the switch `PUT /api/bot-link` with `kind: "computer"` for a dialer
     link (`server/routes/bot-link.ts:38`, `:191-192`; `link.ts:758`,
     `:773`).
   - the pair body for a place that asks. With no `kind`, it is
     `computer` (since `34057b388f` only on a Cloud, for a caller that
     says no level (corrected in batch 25: see "Changes up to `551b3a887f`", part 5)) (`routes/bot-link.ts:47`, `:216`; `link.ts:790-791`;
     `link-peers.ts:58`). A test keeps this default: "a server or a Cloud
     runs its work" (`far-side-places.test.ts:302-313`).

   At `2bd09a761d` a headless server that dials any place had
   `role() === "dialer"`, so `cloud()` was false, and it had no desktop to
   lend commands, so all far work ran confined
   (`server/bot-link/far-side.ts:111`, `:115` at `2bd09a761d`). At
   `68e42e6e61` the same server runs the work of a place that it dials as
   `kind: "computer"` with no limit. The switch admits each loopback caller
   whose trust is not `service` (`server/index.ts:3845`, `local`). So a
   bot's shell on a self-hosted server with the default owner loopback
   trust can link a place that it chooses as a computer, and that place's
   hand-offs then run here with the shell and the bot's level. This is
   wider than the risk of v0.1.197 (only the roster left). No code of the
   app in `electron/` or `src/` calls the switch with a `kind` or the pair
   route with a `kind` (no longer true at `551b3a887f`: the app pairs
   servers with a kind (corrected in batch 25: see "Changes up to `551b3a887f`", part 5)) (`git grep` of `api/bot-link`: only
   `electron/bot-link-main.mjs`, which pairs a computer with its Cloud).
   Plan P1636 and P99.
3. **Two tests of "someone else signs in here".** The gate `single()` of the
   link and the lineage rule (`server/index.ts:3845`,
   `single: () => botLink.accepts()` at `:1403`) use
   `ownHome.takesMove()`, which counts only sessions with the audience
   `guest` (`server/own-home.ts:51`; `server/sessions.ts:436-439`). The
   speaker labels of `b560c267e2` count a guest and also any device that
   may only chat and is not shared to the person's own devices
   (`server/sessions.ts:464-467`). The reference itself says that such a
   device "may be anyone's" (`server/own-home.ts:36-37`). So on a
   self-hosted server, a phone paired to chat only for another person
   turns the labels on, but the links stay on. With the flag on, the
   lines of that person cross as the owner's work: the `guest` test of the
   lineage is `cloudGuestDriven` (`server/index.ts:1403`), which is false
   on each place that is not a Cloud (`server/host/outside-lineage.ts:83`; `:87` at `3597bf62b6`, the same rule (corrected in batch 26: see "Changes up to `3597bf62b6`", part 4),
   `home: Boolean(CLOUD_HOME)` at `server/index.ts:2744`). Plan
   P1640.
4. **What is on by default.** Only two rules are always on: the confinement
   of arriving work, and "back only to the place it came from". The rules
   of what may leave and the masks need `features.placesWorkTogether`.
   Off, "a computer linked to My Cloud sends as it always has"
   (`docs/feature-flags.md:62`). The receiving side fails closed for an
   unknown source (`far-side.ts:144`). The sending side fails open for an
   unknown start (`owner-lineage.ts:9-10`).
5. **A file written over after a failed read.** `bot-link-commands.json`
   reads as no grants when it does not parse, and the next `set` writes
   over it (`link-grants.ts:21`, `:25`). This only removes grants, so the
   damage is that work runs confined. No proposal.
6. **A turn or a wait that does not end.** Not seen. A hand-off that may
   not leave ends at once with `{ok: false}` (`link.ts:259`). A room turn
   that may not go writes a note and returns
   (`server/host/bot-link-rooms.ts:207-208`).
7. **The short place key.** A grant is kept by the 8-hex key
   (`link-grants.ts:15`). Item 10 of the section "Changes up to
   `2bd09a761d`" holds: two places with the same key would share a grant.
   The desktop uses the same hash (`electron/bot-link-address.mjs:8`,
   `server/bot-link/protocol.ts:10`).

**Lines that moved** (from `2bd09a761d` to `68e42e6e61`). Only
`link.ts`, `far-side.ts`, `bot-link-host.ts` and `server/index.ts` of the
cited files change. `link-state.ts`, `link-peers.ts`, `link-files.ts`,
`dial.ts`, `protocol.ts`, `routes/bot-link.ts`, `linked-roster.ts`,
`own-home.ts` and `multi-link.test.ts` do not change.

| Name | At `2bd09a761d` | At `68e42e6e61` |
|---|---|---|
| `link.ts` size | 835 lines | 887 lines |
| `state` at load | `link.ts:142` | `:158` |
| transfer of each peer | `link.ts:144-147` | `:160-163` |
| `pending` | `link.ts:156` | `:172` |
| `send` | `link.ts:173-178` | `:189-194` |
| hello with the kind | `link.ts:188` | `:204` |
| `returned`, `dispatchResult` | `link.ts:280`, `:282-294` | `:318`, `:320-332` |
| `accept` | `link.ts:309-313` | `:348-353` |
| `take` and its peer check | `link.ts:372`, `:373` | `:412`, `:413` |
| the kind of a hello is not kept | `link.ts:379-381` | `:419-421` |
| `result`, `done`, `cancel` | `link.ts:385-392`, `:411-414`, `:420` | `:425-432`, `:451-454`, `:460` |
| `dropPeer`, `endDial`, `off` | `link.ts:459-461`, `:465-484`, `:487-491`, `:495-517` | `:499-501`, `:505-524`, `:527-531`, `:535-557` |
| `role()` | `link.ts:673-675` | `:717-719` |
| `status` | `link.ts:688-696` | `:738-746` |
| `turnOn`, the limit of 10 | `link.ts:708-714`, `:713`, `:715` | `:758-764`, `:763`, `:765` |
| `pair` | `link.ts:735`, `:736` | `:786`, `:787` |
| `unpair` | `link.ts:747-750` | `:799-802` |
| outbox emptied, cancel and results sent again | `link.ts:764`, `:767`, `:768` | `:816`, `:819`, `:820` |
| `receive` | `link.ts:815` | `:867` |
| `far-side.ts` size | 160 lines | 255 lines |
| the old reason "work from a computer runs in its own place" | `far-side.ts:75-77` | gone |
| `off()` | `far-side.ts:111`, `:115` | `:185-189` |
| `bot-link-host.ts` size; the stand-in wrapper | 200 lines; `:73-82` | 209 lines; `:77-86` |
| `botLink: 3` in `bot-link-host.ts` | `:197` | `:206` (`accepts`) |
| `linkLimits` | `server/index.ts:1405` | `:1403` |
| the host with `single` and `local` | `server/index.ts:3845` | `:3845` |
| the descriptor | `server/index.ts:12398`, `:12433` | `:12396`, `:12431` |

Other lines of `server/index.ts` that this file cites at `2bd09a761d`:
lines 862 to about 2650 move by -2, lines from about 2700 to 7482 do not
move, and lines from about 7494 move by -1 or -2. So 485, 648, 2749, 3831,
3853 and 7372 to 7381 stay. The others move by -2 (`apiFenced`
`:8206`, `coordinationPrompt && !apiFenced` `:8230`, `botApi` `:9317`,
`listenWebhookIngress` `:9331`, `reportName` `:9398`, `botApiRetry`
`:11896`, `remoteHandoff.agents()` `:12984`, `EXTERNAL` `:13441`,
`linkSourceProblem` `:13442`, `endTurn` `:13580`, `rootId` `:13583`).
`handoffContext` is now `:13584` and has the new field `notOwners`.
`server/index.ts` has 15150 lines.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. Batch 23 read no new range for this file.
It applied the notes of batches 20, 21 and 22 that name this file, and it
checked each one against the code at `68e42e6e61`. Most notes were
already in this file. The facts below are the rest. The files of the
remote teammate and `server/bot-api-host.ts` have no diff from `26a102f16`
to `68e42e6e61`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The page of this computer can read the models of a My Cloud bot: `GET /api/places/:key/models`. Only the app's own window gets an answer, and only a GET. The proxy reads `${origin}/api/instances` on the place with the owner session, `redirect: "error"` and a time limit. It keeps the background header when the page sends it | `339aad71f2` | v0.1.198 | `shared/place-ids.ts:35-41`; `server/places/place-proxy.ts:270-272` (`ownWindow`), `:375-391`, `:453`, `:457`, `:463` | none (the place proxy, not the remote teammate) |
| The answer is built again field by field. It keeps only engines that are ready there (`state: "available"`, not `authenticated: false`), no engine with a `policy`, and no model with `orgBlocked` or `needsCliUpdate`. At most 100 engines, 2,000 models and 50 variants. A custom icon must be a PNG, JPEG or WebP data URL of at most 200,000 characters. The comment says that "this page gets none of" the account, the plan, the CLI path or what to install | `339aad71f2` | v0.1.198 | `server/places/place-models.ts:1-5`, `:9-11`, `:38-42`, `:45-58`, `:60-81`, `:83-85` | none |
| The page sets the model of a conversation through the forward of `PATCH /api/bots/:id/tasks/:tid` that exists. No other setting of the bot goes through. The e2e test checks that the answer has no token and no address of the place | `339aad71f2` | v0.1.198 | `server/places/place-proxy.ts:12-13`, `:56`; tests `server/places/place-proxy.e2e.test.ts:109-123`, `server/places/place-proxy.test.ts` (five new cases) | none |
| Only My Cloud is accepted, as at `26a102f16`. The set `ACCEPTED` is now `server/places/place-proxy.ts:30` (`:24-26` at `26a102f16`). (Corrected in batch 24: `c39e2af3fd` removes `ACCEPTED`. See "Changes up to `741b0e8684` (after v0.1.198)".) | `339aad71f2` | v0.1.198 | `server/places/place-proxy.ts:30`, `:459` | none (line only) |
| At each start, `settle` marks the threads that outside work ran in. It now writes all marks in one batched save of the bots. A failed save keeps the marks in memory, and the next save of the bots writes them. Before, a failed save threw out of the start. (Removed by `fc917b752e`: the conversation keeps no mark (corrected in batch 26: see "Changes up to `3597bf62b6`", part 4).) | `5ccd26e9ad` | v0.1.196 | `server/host/outside-lineage.ts:149-153`; `server/save-batch.ts:41-52` | none (the lineage that refuses outside work, section 3.4) |

**Lent computers are not in this feature.** A note of batch 20 gave the
route of a lent computer to this file (`40d92c8e76`, v0.1.194). A lent
computer is the person's computer that a Cloud uses for its internet or
its Chrome. It is not a remote teammate and not the bot link. The facts
are for [`bot-box.md`](bot-box.md). Two lines moved: the open Chrome door
closes at `server/host/browser.ts:323` (`:318-322` at `26a102f16`), and
the typing session of a turn is noted at `server/index.ts:7581`.

**A server can now receive a moved bot (`3d5fd40849`, v0.1.198).** The
create route asks `arrivalRefusal` for a bot that arrives by a move, and
refuses it with a 409 (`server/routes/bots-create.ts:131-132`). Moves are
not planned, so this file records only the fact.

**Lines of the text that a refused outside turn reads.** Section 3.4
cites `server/host/outside-lineage.ts:12` for the text
`OUTSIDE_STAYS_HERE`. At `68e42e6e61` the comment is `:12` and the text is
`:13`.

## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684` (upstream main,
2026-12-07, after the tag v0.1.198), unless it names another commit. Batch
24 read the backend part of one commit for this file: `c39e2af3fd` (PR
#8774, "Places: a bot on your own server opens in place (behind a flag)").
It changes `server/places/place-proxy.ts`, `server/user-errors.ts`, one row
of `docs/feature-flags.md`, and two test files. Its other parts are in
`electron/` and `src/` (the desktop shell and the UI). They were not read
(backend only).

No file of the remote teammate changed. `server/remote-teammates.ts`,
`server/host/remote-teammate-handoff.ts`, `server/routes/remote-teammates.ts`,
`server/bot-api.ts`, `server/bot-api-host.ts` and `server/bot-link/` have no
diff in the range. The place proxy is not the remote teammate and not the
bot link. It is here because the older sections of this file record it.

**Term.** **Place proxy (in place):** a bot of another place of the
person (My Cloud, or an own server) opens in the window of this computer.
The page talks only to this computer's server. That server forwards the
request to the place with an owner session that the desktop app opened
there (`server/places/place-proxy.ts:1-5`).

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| The proxy now forwards the key of an own server (`s` and 8 hex), not only `cloud`. The set `ACCEPTED` is gone. `setSession` keeps a session for each valid place key and refuses only a value that is not a key | `c39e2af3fd` | `server/places/place-proxy.ts:500-510`; key format `shared/place-ids.ts:11-19` | none (the place proxy) |
| The security rule moves to the desktop: "this server cannot tell whose a server is; the desktop app can (electron/own-places.mjs)". The key of a server is forwarded only while the desktop main process gave a session for it over the private port | `c39e2af3fd` | `place-proxy.ts:19-22`, `:142-151` (`openmausbot:place-session`), `:519-528` | none |
| A server key with no session gets 404 `place_unsupported` and is never forwarded. My Cloud with no session still gets 503 `place_closed` | `c39e2af3fd` | `place-proxy.ts:487-492` | none |
| A session can carry a `name`: what the person calls that server. The parser keeps it only for a place that is not `cloud`, trimmed and cut to 80 characters | `c39e2af3fd` | `place-proxy.ts:87-88`, `:96`, `:149-150`; test `server/places/place-proxy.test.ts:578-582` | none |
| Three refusals name the server: `unsupportedAt`, `offlineAt` and `signInAt` ("{place} can't be reached right now"). The proxy keeps the last name of each server in a map that outlives the session, so a conversation still on the screen is told about that server, never about My Cloud. The HTTP status and the `code` do not change | `c39e2af3fd` | `place-proxy.ts:90-95`, `:268-270`, `:298-301`, `:506`; `server/user-errors.ts:128-130` | none |
| A new function `spent`: when an own server answers 401 to the current session, the proxy aborts the live streams of that place and deletes its session and its kept file names at once. The page gets 502 `place_signin` one time, then 404 `place_unsupported` until the desktop opens a new session. My Cloud keeps its session after a 401, as before | `c39e2af3fd` | `place-proxy.ts:284-291`; calls `:395`, `:414`, `:446`, `:459`; tests `place-proxy.test.ts:549-576`, `server/places/place-servers.e2e.test.ts:195-225` | none |
| `allPlaces` (Off): a bot on an own server can open in this computer's window. The app opens one owner session there ("This computer's window" in that server's Devices), keeps its token in memory only, and signs it out when the place is turned off, when the window is signed out there, when the server stops being the person's alone, or when the app quits | `c39e2af3fd` | `docs/feature-flags.md:63` | none |
| An end-to-end test runs three real servers with the fake engine and no network. Each session works only on its own server. A server that adds a member stops being the person's own, and its session goes. Another server at a saved address never gets the session | `c39e2af3fd` | `place-servers.e2e.test.ts:1-5`, `:190-192`, `:227-237`, `:239-257` | none |

**A refused session, step by step** (`place-proxy.ts:284-291`,
`:356-399`):

1. The page asks for a bot of an own server. The proxy forwards it with
   the session that the desktop gave (`:378-386`).
2. The server answers 401, because the person removed "This computer's
   window" in its Devices, or signed out.
3. `spent` sees a 401 for the session that is still current and for a
   place that is not `cloud` (`:287`). It aborts each live stream of that
   place and deletes the session and the file names (`:288-290`).
4. The page gets 502 `place_signin` with the server's name (`:311-313`).
5. The next request for that key finds no session and gets 404
   `place_unsupported` (`:491`). The proxy sends nothing.
6. The desktop opens a new session when the page asks again. The test does
   this with `openInPlace(..., { fresh: true })`
   (`place-servers.e2e.test.ts:203-208`). That code is in `electron/` and
   was not read.

**Problems of section 5 and 6 of `changelog.md` in this code.**

1. **A feature reversed (section 6).** At `799411de9d` (v0.1.195) the set
   `ACCEPTED` refused the key of an own server "until this server can tell
   that server is the person's own". `c39e2af3fd` removes the set and
   trusts the desktop for that fact (`place-proxy.ts:19-22`). This is the
   step that the comment of v0.1.195 planned, not a reversal by mistake.
2. **State lost at a restart.** The sessions and the names are in memory
   only (`place-proxy.ts:267-270`). After a restart of this computer's
   server, each server key gets 404 until the desktop sends its session
   again. The comment says that a session lives "in this process's memory
   only" on purpose (`:3-4`). The e2e test does not restart this
   computer's server. See "Not verified".
3. **A turn or a wait that does not end.** The read before a stream has
   the limit `REQUEST_MS` (90 s, `:39`, `:443`). The open of the stream
   `/api/events` on the place has only the abort of the page and of a new
   session (`:454`). This was so for My Cloud before the commit. Now it is
   also so for an own server. See "Not verified".
4. **The same work done two times, or lost.** Not seen. The proxy does
   not send a request again after a 401. The page decides that.
5. **A secret or an access right in the wrong place.** The token of a
   server goes only to the origin of its own session (`:378-386`), and each
   session is its own server's (`place-servers.e2e.test.ts:190-192`). The
   name of a server reaches the page only in the text of a refusal, cut to
   80 characters. The `asleep` refusal has no named form, so an own server
   that answers 503 with the header `x-omb-cloud-power: asleep` is said as
   "My Cloud is asleep" (`:90-95`, `:307-309`; `server/user-errors.ts:125`).

**A note of batch 23, applied.** In a limited link turn (work from another
place that may not run commands here), a connected-app call that changes
something is refused with the line `appWriteRefusal`
(`server/index.ts:14202`; `server/bot-link/far-side.ts:87-89`, the line of
each place at `:62`). Each app counts as read-only for such a turn. The
route `POST /api/internal/connectors/request` is in the set of routes that
such a turn may not reach (`far-side.ts:76`, `:80`). The function came in
`eea5751fc7` (v0.1.181). This is the bot link, not the remote teammate.

**Lines that moved.** `server/places/place-proxy.ts` has 533 lines (501 at
`68e42e6e61`). The rows of the section "Changes up to
`68e42e6e61` (v0.1.198), batch 23" move: `ownWindow` `:270-272` →
`:294-296`, the models read `:375-391` → `:403-421`.

`server/index.ts` still has 15150 lines, but other commits of the range
move its lines from 453 to about 8077 by -1 (by `git diff -U0`, each
cited line checked by its text). So the cites of the section "Changes up
to `68e42e6e61` (v0.1.198)" move: 485 → 484, 648 → 647, 753 → 752,
860-866 → 859-865, `linkLimits` 1403 → 1402, 2744 → 2743, 2749 → 2748,
3831 → 3830, the host with `single` and `local` 3845 → 3844, 3853 →
3852, the title gate 7372-7381 → 7371-7380, and 7581 → 7580. The lines
from 8078 do not move: `apiFenced` `:8206`, `botApi` `:9317`,
`handoffContext` `:13584`, the descriptor `:12396`, `:12431`. No other
cited file of this feature changed in the range.

### Notes from other groups and worktrees (checked at `741b0e8684`)

- A routine moves to My Cloud only when all its bots move. `botIds` is in
  `ROUTINE_FIELDS` (`server/cloud-send-kinds.ts:42`). The send list skips a
  routine while one of its bots stays (`:160`). The receiver refuses a
  routine with 409 when one of its bots is not there yet (`:331`).

## Changes up to `551b3a887f` (v0.1.199 and after)

Each line number in this section is at `551b3a887f` (upstream main,
2026-12-08), unless it names another commit. The tag v0.1.199 is
`e096d48b4c`. It is in the range. Batch 25 read the backend part of four
commits for this file: `34057b388f`, `d4b921748a`, `a33378df64` and
`b84219e765`. Their other parts are in `electron/`, `src/`, the locales and
`scripts/`. They were not read (backend only).

No file of the remote teammate changed. `server/remote-teammates.ts`,
`server/host/remote-teammate-handoff.ts`, `server/routes/remote-teammates.ts`,
`server/bot-api.ts` and `server/bot-api-host.ts` have no diff in the range.
The bot link changes a lot. Three of the four commits are bot-link commits.
The fourth adds one route to the place proxy.

**Terms.**

- **Dialer and acceptor:** the place that asks is the dialer. The place
  that answers is the acceptor. Each place records the kind of the other
  place: `cloud`, `server` or `computer`.
- **Protocol level:** the version of the link protocol that a place reads.
  It is 1, 2 or 3 (`PROTOCOL_LEVEL = 3`). The header `x-omb-bot-link`
  carries it.
- **One-time pairing (invite):** a sign-in that My Cloud makes for one
  server of the person. It ends after 10 minutes or after one use.
- **Fixed-term session:** a sign-in with a set end that never renews.

### 1. `34057b388f` (PR #8931, v0.1.199): this computer links each own server

The desktop app now links each server of the person. The feature is behind
the flag `features.placesWorkTogether`, and the desktop list of places is
behind `allPlaces`.

| Change | File and line |
|---|---|
| The pair route needs `kind` on a server and on a computer. A Cloud needs it too when the caller says level 3 or more. Else the answer is 400 with the text `KIND_OWED`. A Cloud still takes a pairing with no kind and no level as a computer's: "as apps from before places had kinds send it" | `server/routes/bot-link.ts:51-57`, `:64`, `:349`; test `server/bot-link/multi-link.test.ts:435-459` |
| The switch `PUT /api/bot-link` takes a new body `{tunnel: "up" \| "down", peer}`. The app sends "up" when the SSH tunnel is up and the server behind it answered as the linked server. It sends "down" when the tunnel is down | `routes/bot-link.ts:45-46`, `:278-282` |
| A link with `via: "tunnel"` must have an http address on this computer (loopback). Else the answer is 400 | `routes/bot-link.ts:310` |
| A dialer of a tunnel link waits until the app says "up". It waits again after a restart, because `released` is in memory only | `server/bot-link/dial.ts:82-85`, `:362-366` |
| Before each new session to a server or a computer, the dialer asks `/.well-known/openmausbot/environment` with no sign-in and a 10 s limit. When another identity answers, the dialer sets `changed` and `needsPairing` and sends nothing. A Cloud link has no such check | `dial.ts:206-212`, `:223`, `:397` |
| The end of a link to a server or a computer sends no `bye` and writes no entry in `bot-link-ended.json`. The app tells that place with the owner's own sign-in (`DELETE /api/bot-link/pair?computer=`). Only a Cloud is told by this place. The comment says why: "what answers there may not be the place the link was made with" | `routes/bot-link.ts:160-177`, `:171`; `:335-341` |
| `GET /api/config` now lists `placesWorkTogether` in its features | `server/index.ts:11583` |
| `link.dials()` gives `tunnel` and `dialed` for each dialer link. `identityOf(peer)` is new | `server/bot-link/link.ts:735` |

An end-to-end test pairs the desktop with a server as kind `computer`. The
server takes it as a computer's link, so work from the desktop runs there
at the bot's own level (`server/bot-link-servers.e2e.test.ts`, read in
the diff only).

### 2. `d4b921748a` (PR #8993, v0.1.199): each own server links My Cloud itself

The desktop app gets a one-time pairing from My Cloud and gives it to the
server. The server then links My Cloud by itself, so the two work
together while the computer is closed.

1. **My Cloud makes the one-time pairing.** `POST /api/bot-link/pair` with
   `invite: true` works only on a Cloud, only for `kind: "server"`, and only
   for the owner's own sign-in (`routes/bot-link.ts:353-361`). The answer
   is `{invite, place, expiresInMs}`. The sign-in has the user id
   `bot-link-invite:<server id>` (`:74-75`) and ends after `INVITE_MS`
   (10 minutes, `server/bot-link/protocol.ts:24`;
   `server/host/bot-link-host.ts:178-179`).
2. **The owner's own sign-in.** `ownersOwn` refuses a script token, a
   fixed-term session, a sign-in from a share link, a move-in, a link
   session and an invite. It refuses a caller on loopback too
   (`routes/bot-link.ts:179-183`).
3. **The invite does one thing.** `linkSessionRefusal` lets an invite ask
   only `POST /api/bot-link/pair` (`routes/bot-link.ts:81-86`). The server
   applies it to each request (`server/index.ts:12531`). The invite still
   carries all the scopes of the owner (`bot-link-host.ts:179`). Only the
   user id prefix limits it. Link sessions use the same pattern.
4. **The invite is spent when it arrives.** The route adds it to `used`,
   revokes it and removes it from `minted` before it reads the body. A
   second use gets 403 (`routes/bot-link.ts:325-334`). The revoke is
   saved (`server/sessions.ts:869-876`), so a later use fails at sign-in
   with 401 (test `server/bot-link-mesh.e2e.test.ts:162`). The invite must
   pair `kind: "server"` with the same server id (`routes/bot-link.ts:350`).
5. **In-memory lists.** `used` and `minted` are in memory
   (`routes/bot-link.ts:185-193`). `DELETE` of the pair route ends each
   invite of that server that was not used (`:337-339`). After a restart
   of My Cloud, `DELETE` cannot find them. Such an invite then stays valid
   until its 10 minutes end.
6. **Fixed-term sessions.** A session has the new field `fixedTerm`
   (`sessions.ts:93-94`). `issue` takes `expiresInMs`. The end is the
   smallest of the normal life, the maximum age and `expiresInMs`
   (`:690-692`). `renew` refuses a fixed-term session (`:781`).
7. **The server links My Cloud.** `GET` and `PUT /api/bot-link/dial` work
   only on a server and only for the owner's own sign-in
   (`routes/bot-link.ts:210-215`). `PUT {on: true, origin, invite, name,
   cloud, account?}` asks the pair route of the Cloud with the invite, with
   a 30 s limit and no redirect (`:233-235`). The place that answers must
   have the Cloud id that the app read with no sign-in. Else the server
   sends a `bye` with the new token and keeps nothing (`:241-245`). Then
   the server turns the link on as `kind: "cloud", dialed: true` (`:246`).
   It keeps one Cloud link: the route ends each other Cloud link
   (`:248-250`). `PUT {on: false}` ends it. A third body passes the app's
   word on the sleep of the Cloud (`:217-222`).
8. **https only, except a test switch.** The address of the Cloud must be
   https. Plain http to loopback is allowed only when
   `OMB_TEST_LOOPBACK_CLOUD === "1"` (`routes/bot-link.ts:67-69`). The
   switch is in shipped code. `scripts/control-omb.ts:181` passes it to a
   child server. The box test failed on main until `66d931cf01` added the
   name to its list (`server/bot-box/env.test.ts:58`).
9. **A dialed server always holds the sending rules.** The record keeps
   `dialed` on a link (`server/bot-link/link-state.ts:38`, `:53`).
   `heldToOwner(flag, dials)` is true when the flag is on, or when a
   dialer link is `dialed`. When the record cannot be read, it is true
   (`server/bot-link/owner-lineage.ts:50-56`). The lineage uses it
   (`server/index.ts:1401`). So a server that the app linked to My Cloud
   sends only its owner's own work there, with secrets masked, even with
   its flag off (test `server/bot-link/link-crossing.test.ts:141-176`).
10. **Descriptor.** The well-known descriptor says `botLinkInvite: 1` on a
    Cloud home, and `botLinkDial: 1` on a server that no desktop app
    runs (`server/environment.ts:145`;
    `packages/phone-protocol/src/environment.ts:52-57`). Since `0065274935` it also says
    `botLinkCommands: 1` on a server or a Cloud that no desktop app runs (`server/environment.ts:152`) (corrected in batch 26: see "Changes up to `3597bf62b6`", part 1).
11. **Each side confines the other.** The end-to-end test runs a real
    server, a stand-in My Cloud and the desktop main code. A bot on My
    Cloud gives work to a bot on the server, and that turn runs with
    `restricted: true`. The other way, the turn on My Cloud runs with
    `restricted: true` too. A secret in a result does not reach the other
    bot (`server/bot-link-mesh.e2e.test.ts:109-204`).

### 3. `a33378df64` (PR #9088, after v0.1.199, in no tag yet): the level survives a restart

Before this commit, a server that restarted read each linked place as
level 1 until that place spoke again. So the first hello left out the kind
(level 3) and the look of the bots (level 2) (`link.ts:197-205`).

- The record keeps `level` for each place (`link-state.ts:25-26`).
- A live entry starts at the stored level, or at 1
  (`server/bot-link/link-peers.ts:61`).
- `setLevel` saves the record when the level changes (`link.ts:840-846`).
  The callers are the acceptor route (`routes/bot-link.ts:410`) and the
  dialer (`dial.ts:269`).
- Test: `multi-link.test.ts:659-673`.

This fixes the problem "State lost at a restart" of section 5 of
`changelog.md` for the level. A link that is made again starts at level
1, because `turnOn` writes a new entry with no level (`link.ts:759-772`).
An older version drops the unknown field when it reads the record,
because the zod objects of `link-state.ts` are not strict.

### 4. `b84219e765` (PR #8980, v0.1.199): a new bot on an own server

Behind `allPlaces`. The place proxy gets one more route:
`POST /api/places/<key>/bots`.

- It forwards to `POST /api/bots` of that server only, with its own
  session, with no query (`server/places/place-proxy.ts:19-21`,
  `:366-377`, `:434-444`).
- The body may have only `name`, a string of at most 80 characters.
  Each other body is refused whole with 400 `place_unsupported`, never
  trimmed (`:91-94`, `:440`).
- The key `cloud` is refused with 404. A new bot on My Cloud is made on
  its own page (`:510-511`).
- Only `POST` is allowed (`:519`). Only the app's own window may ask
  (`:303-305`, `:508`).
- The answer has the ids of the page (`server:nova`). It does not show
  the token or the address (test `server/places/place-proxy.test.ts:578-645`).
- The path helpers are `placeBotsPath` and `placeOfBotsPath`
  (`shared/place-ids.ts:42-48`).
- The wait has the normal limit of 90 s (`REQUEST_MS`,
  `place-proxy.ts:41`). The request has no request id. If the limit ends
  after the server made the bot, the page gets 502 `place_offline`, and a
  second try makes a second bot. That is not verified (see section 9).

### 5. What these changes do to the older sections

1. **P1636 is narrower, not closed.** Item 2 of "Changes up to
   `68e42e6e61`" says that the pair body with no `kind` gives `computer`.
   That is now true only on a Cloud, for a caller with no level header.
   A server and a computer refuse it (`routes/bot-link.ts:349`). Three
   paths stay open:
   - The switch with `kind: "computer"` still admits each loopback caller
     whose trust is not `service` (`routes/bot-link.ts:273`;
     `server/index.ts:3843`, `local`). This is P99.
   - The owner's app may pair with any kind. The desktop pairs with a
     server as `computer`, so its work runs there at the bot's own level
     (`server/bot-link/far-side.ts:146`).
   - The record keeps no kind for a computer. A missing kind reads as
     `computer` on the acceptor side (`link.ts:793`; `link-peers.ts:58`).
     So a place that paired with no kind before the upgrade still reads as
     a computer.
   The same item says "No code of the app in `electron/` or `src/` calls
   the switch with a `kind` or the pair route with a `kind`". That is now
   wrong. The main code of the app pairs with `kind: "server"` and
   `invite: true` (`server/bot-link-mesh.e2e.test.ts:155`), and with
   `kind: "computer"` (the e2e test of item 1).
2. **P1591 changes.** Only a Cloud link writes an untold end now
   (`routes/bot-link.ts:165-177`). A server keeps one Cloud link
   (`:248-250`), and the switch ends the Cloud link before it makes another
   (`:305-306`). So the drop of the oldest of 10 entries is much harder to
   reach. The end of a server or a computer link keeps nothing here. The
   far place keeps its acceptor entry until it is told, or until
   `LINK_EXPIRES_MS` (30 days, `protocol.ts:36`; `link.ts:468-474`). This
   side deletes its token, so no one here can use that entry.
3. **The row "dropPeer ... writes the target into `bot-link-ended.json`"**
   of the table of `9165ea9c54` is now true only for a Cloud link.
4. **The place proxy is in memory only.** No change: the sessions and the
   names are in memory (`place-proxy.ts:276-282`).

### 6. Lines that moved

Each line was checked by its text at `551b3a887f`.

- `server/routes/bot-link.ts` grew by about 114 lines. The switch body is
  now `:35-50` (cited `:38`). The pair body is `:51-57` (cited `:47`). The
  check `environmentId === peer.id` is `:308` (cited `:188`). The kind of
  the switch is `:313-314` (cited `:191-192`). The owner check of the pair
  route is `:334` (cited `:202`, `:214`). The pair call with `kind` is
  `:363` (cited `:216`).
- `server/bot-link/protocol.ts`: `LINK_EXPIRES_MS` is `:36`. `PEERS_MAX`
  and `CLOUD_PEERS_MAX` are `:40-42`. `cloudOriginAllowed` is `:124`,
  `linkOriginAllowed` `:130`.
- `server/bot-link/link.ts`: `dials()` `:735`, `turnOn` `:759`, the kind
  of a pairing `:793`, `turnOff` `:807`, `setLevel` `:840`.
- `server/index.ts`, from `741b0e8684`. Lines 477 to 12342 move by -1.
  Lines 12343 to 14184 move by +53. Commit `2501e7f04d` moves about 300
  lines into `server/routes/`, so lines after 14185 move by other values:
  - `DESKTOP_MANAGED` `:752` → `:751`. `linkLimits` and `linkLineage`
    `:1402` → `:1401`. `home: Boolean(CLOUD_HOME)` `:2743` → `:2742`.
  - `remoteHandoff` `:3830` → `:3829`. The host of the link with
    `single`, `local` and `owner` `:3844` → `:3843`. `remoteHandoff.host`
    `:3852` → `:3851`.
  - `botApiThread(bot.threadId)` `:7378` → `:7377`. The typing session
    `:7580` → `:7579`. `departmentDirectoryPrompt` is at `:8125`.
    `apiFenced` `:8206` → `:8205`. The coordination text `:8230` →
    `:8229`.
  - `canConfine` `:9317` → `:9316`. `listenWebhookIngress` `:9331` →
    `:9330`. The remote teammate routes `:9347` → `:9346`. `reportName`
    `:9398` → `:9397`.
  - The descriptor `:12396` → `:12449` and `:12431` → `:12484`.
    `remoteHandoff.agents()` `:12984` → `:13037`. `linkSourceProblem`
    `:13442` → `:13495`, and the room refusal "Coordination needs a room
    you are a member of" is `:13499`. `handoffContext` `:13584` →
    `:13637`.
  - The relay with `linkAppWriteRefused` `:14202` → `:14254`.
- `server/config.ts`: `placesWorkTogether` is at `:215` (cited `:214`).
- `server/cloud-send-kinds.ts` gets two lines at `:42-43`
  (`379ab3015c`). `ROUTINE_FIELDS` is `:44`, the send list `:162`, the
  409 of the receiver `:333`.
- `server/request-auth.ts` changes only at `:711-718`. The cited lines
  `:313-330`, `:324` and `:440` do not move.

### Notes from other groups and worktrees (checked at `551b3a887f`)

- Security, batch 25 (`bot-box.md`): the test switch
  `OMB_TEST_LOOPBACK_CLOUD` lets a server dial My Cloud over plain http to
  loopback (`routes/bot-link.ts:67-69`; `scripts/control-omb.ts:181`).
  Applied in item 8 of part 2.
- Store, batch 25 (`C-server.md`): `placesWorkTogether` is in the
  features of `GET /api/config` (`server/index.ts:11583`). Applied in
  part 1. That group filed VS41 in
  [`../../plan/environments-and-flags.md`](../../plan/environments-and-flags.md)
  for test switches in shipped code.
- Security, batch 25 (`security.md`): the summary of the four commits.
  Applied in parts 1 to 4.
- Engines, batch 24 (`approvals.md`): a limited link turn cannot write
  through an app (`linkAppWriteRefused`, `far-side.ts:87`). The relay that
  calls it moved to `server/index.ts:14254`.
- Security, batch 25, and Team, batch 24: the device-link protocol of
  `electron/device-link-protocol.mjs`. Refused: it is in `electron/`,
  outside the backend.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line number in this section is at `3597bf62b6` (the tag v0.1.201,
2026-12-10), unless it names another commit. Batch 26 read the range
`551b3a887f..3597bf62b6` for this file. The tag v0.1.200 (`a475ee0999`)
is in the range. Batch 26 read two commits for this file:

- `0065274935` (PR #9008): "Places work together (S10)". The backend
  part, and the main-process files of the desktop app that it changes
  (`electron/place-commands.mjs`, `bot-link-main.mjs`,
  `own-server-links.mjs`, `server-cloud-links.mjs`,
  `places-together.mjs`, `preload.cjs`). For this commit only, these
  main-process files count as backend. The Settings page (`src/`) was not
  read.
- `9b24cd62c5` (PR #9192): tests only.

No file of the remote teammate changed. `server/remote-teammates.ts`,
`server/host/remote-teammate-handoff.ts`, `server/routes/remote-teammates.ts`,
`server/bot-api.ts` and `server/bot-api-host.ts` have no diff in the range.

**Terms.**

- **Grant:** the person lets one other place run commands here. Work from
  that place then runs at the bot's own level, with the shell. With no
  grant, the work runs confined (`server/bot-link/far-side.ts:141-147`).
- **Grant file:** `bot-link-commands.json` in the data folder of a server
  or a Cloud (section 4.6). The place that keeps the grant is the place
  that the grant lets in.

### 1. `0065274935`: the owner sets a grant on a server or a Cloud

Before this commit, no route set a grant on a server or a Cloud (item 2
of "What the person can turn on now" in "Changes up to `68e42e6e61`").
Now one route reads and sets it.

| Change | File and line |
|---|---|
| A new path `COMMANDS_PATH = "/api/bot-link/commands"` | `server/bot-link/protocol.ts:23-24` |
| `GET` gives `{places: [{key, kind, id, name, on}]}`: each place linked here now as a `server` or a `cloud`. A place linked as a `computer` is never listed, because its work runs at the bot's own level with no grant. The answer has no address and no sign-in | `server/routes/bot-link.ts:212-215`, `:224` |
| `PUT {peer, on}` sets one grant. `peer` is the 8-hex key of the place, with or without the `s` of the app's key, and the body is strict | `routes/bot-link.ts:65-66`, `:226-231` |
| The refusals, in order: 403 when this place is not a server or a Cloud, or has no grant file (`:221`); 403 for each sign-in that is not the owner's own (`:222`, `ownersOwn` at `:185-188`); 403 `NOT_OWN` when someone else can sign in here, and that also ends each link (`:223`, `stillOwn` at `:131-135`); 405 for each method but `GET` and `PUT` (`:225`); 400 for a bad body (`:226-227`); 404 when the place is not linked here now as a server or a Cloud (`:229`); 500 when the file cannot be written (`:230`) | `routes/bot-link.ts:219-232` |
| The route is not behind a flag on the server. It is wired for each server and Cloud that has the link (`:283`, `:286`) | `server/host/bot-link-host.ts:175` |
| The descriptor says `botLinkCommands: 1` on a server or a Cloud that no desktop app runs, and not on a Team Cloud | `server/environment.ts:152`; `packages/phone-protocol/src/environment.ts:58-60`; test `server/remote-sessions.test.ts:241` |

**The consent model.** The question of the task was: who asks, where the
answer is kept, whether it survives a restart, and what the default is
when the flag is off.

1. **Who asks.** The desktop app, in Settings, in the row of the switch:
   "each off until the person turns it on there, after one sentence in
   that row says what it allows" (`docs/feature-flags.md:62`;
   `docs/multi-device.md:24`). The sentence is in the page (`src/`, not
   read). Main does not ask. The server does not ask: it takes the `PUT`
   of the owner's own sign-in with no other check (`routes/bot-link.ts:226-231`).
2. **The click.** The preload sends "turn on" only during a user
   activation of the local page. "Turn off" needs no click
   (`electron/preload.cjs:769`). A page of another place gets an empty
   list (`:767`).
3. **Which places.** Main picks the places and the keys itself. The page
   gives only `"cloud"` or a server key. Main uses only a server that
   this computer's link holds now and that links My Cloud, and only when
   the Cloud there is the My Cloud that this computer's own link proved
   (`electron/place-commands.mjs:77-85`, `:117-120`). Before each request
   to a server, main asks its identity with no sign-in, and checks the
   id and `botLinkCommands` (`:61-68`). It asks My Cloud only when the
   Admin said just now that it is awake (`:70-75`;
   `electron/bot-link-main.mjs:102-104`).
4. **The switches.** Two for each server that links My Cloud: "Let My
   Cloud run commands on {server}" (kept on the server) and "Let {server}
   run commands on My Cloud" (kept on My Cloud) (`place-commands.mjs:1-4`,
   `:121-123`). A third row, "Let your Clouds run commands on this
   computer", is the older lending switch of the computer
   (`electron/places-together.mjs:621-627`). There is no switch for the
   work of this computer on a server: the app pairs with each server as
   `kind: "computer"` (`electron/own-server-links.mjs:133`), so that work
   already runs there at the bot's own level (`far-side.ts:146`).
5. **Where the answer is kept.** On the place that it lets in, in
   `bot-link-commands.json`, mode 0600, as `{at}` for each key
   (`server/bot-link/link-grants.ts:14-16`, `:34-40`). The file keeps no
   sign-in, no session and no person: only the time. No event or log
   line is written when a grant is set. A failed write logs one line and
   answers 500 (`link-grants.ts:26`; `routes/bot-link.ts:230`).
6. **After a restart.** The grant survives, because it is a file that is
   read at start (`link-grants.ts:23`). At start, each grant of a place
   that is no longer linked goes (`server/host/bot-link-host.ts:155`,
   `:199`).
7. **When a grant ends.** When the link of that place ends: each end calls
   `directoryChanged`, which runs `endGrants` (`server/bot-link/link.ts:523`,
   `:558`; `bot-link-host.ts:110`, `:155`). When that place is paired
   again, `linked(peer)` forgets the grant, so the person must turn it on
   again (`link.ts:779`, `:797`; `bot-link-host.ts:110`).
8. **The default.** Off for each place (`link-grants.ts:5`). The test
   lists each place with `on: false` until the owner sets it
   (`server/bot-link/link-dial.test.ts:349-365`). Turning "My places work
   together" on never sets a grant (`docs/multi-device.md:24`).
9. **With the flag off.** The app offers no switch:
   `commands()` is null unless `placesWorkTogether` and `allPlaces` are
   both on (`bot-link-main.mjs:274-276`), and then the page gets an empty
   list and a set throws (`places-together.mjs:615-636`). The server
   route does not read the flag. A grant that was set while the flag was
   on stays while its link stays. The server's own link to My Cloud ends
   when the switch or a flag is off (`docs/feature-flags.md:62`, "a link
   it made while on ends"), and that end removes the grant on the server
   (item 7). "What arriving work may do does not depend on it"
   (`docs/feature-flags.md:62`).

**What a grant changes.** The e2e test turns on the grant of My Cloud on
the server. A hand-off from a bot of My Cloud then runs on the server with
no `restricted` mark. When the grant is off again, the next hand-off runs
with `restricted: true` (`server/bot-link-mesh.e2e.test.ts:205-222`).

**Who may not set it.** The tests refuse: no sign-in, a script token, a
Bot API key, a share link (a guest's or the owner's own), a move-in, a
fixed-term session, a link session and a one-time pairing. With a guest
link open, the owner is refused too, for `GET` and for `PUT`
(`link-dial.test.ts:367-391`; `bot-link-mesh.e2e.test.ts:225-265`). A
computer answers 403. An unknown key and the key of a computer get 404
(`link-dial.test.ts:393-411`).

**Status lines for Settings (main only).** `own-server-links.mjs` keeps
why the last pairing of each server failed (`refusedAs`, `:72`,
`:212-214`). `status(key)` gives `linked`, `held` (the SSH tunnel is
down), `pairing`, or the reason (`:246-252`). `server-cloud-links.mjs`
keeps what each server said last of its link to My Cloud (`seen`, `:59`;
`status`, `:215`). It clears this when the switch or the flag is off
(`:163`). Both are in memory only. Main tells the page when a status
changes (`bot-link-main.mjs:211-213`). The page gets `link` and `cloud`
words for each server, never an address (`bot-link-main.mjs:267-273`;
`places-together.mjs:526`).

**A cache of 20 s.** Main keeps the last read of all switches for
`COMMANDS_FRESH_MS = 20_000` while the set of linked places is the same.
One read runs at a time. A set clears the cache
(`place-commands.mjs:41`, `:108-115`, `:129-131`). One read asks My Cloud
and then each server, one after another. Each server costs an identity
check (10 s limit, `:55`). A server that fails that check is not asked
again (`:63-64`). A server that answers it and then stalls on the grant
request costs 20 s more (`:46`).

### 2. `9b24cd62c5`: the secret scans of two e2e tests

The two place e2e tests scan every file under the test folder for a
session token. A running server can remove its own file (for example the
record of a finished process) between the list and the read. The
`ENOENT` failed the test, and the retry of vitest ran on the state of the
first try. The commit skipped a file that was removed. In the same range
`181d94661c` replaced that helper with one shared scan: a look that meets
a removed file is made again, up to 20 times, and only the last look
skips what is gone (`server/testing/file-scan.ts:1-3`, `:55-60`). The
tests call it at `server/places/place-new-bot.e2e.test.ts:121` and
`server/places/place-servers.e2e.test.ts:179`. No behaviour of the
product changes.

### 3. What these changes do to the older sections

1. **"On a server or a Cloud: no route sets a grant"** (item 2 of "What
   the person can turn on now", section "Changes up to `68e42e6e61`") is
   no longer true. Part 1 gives the route.
2. **P1636 is the same.** The app pairs with each own server as
   `computer` (`own-server-links.mjs:133`). So the work of this computer
   needs no grant there, and the new Settings has no switch for it. Only
   the work of a server or a Cloud needs a grant.
3. **The descriptor** of item 10 of part 2 of "Changes up to
   `551b3a887f`" now also has `botLinkCommands` (`server/environment.ts:152`).
4. **Problems of section 5 of `changelog.md` in this commit.**
   - A secret or an access right in the wrong place: the "ask first"
     step is in the app only. The server takes a `PUT` of the owner's own
     sign-in from any page of the owner (`routes/bot-link.ts:226-231`).
     The grant file and the log keep no record of who set it
     (`link-grants.ts:38`). Plan P1895.
   - A turn or a wait that does not end: not seen. Each request has a
     limit (`place-commands.mjs:46`, `:55`). A Settings read with many
     unreachable servers waits for each one in turn, about 10 s for each,
     and up to 30 s for a server that answers the identity check and then
     stalls (`:46`, `:55`, `:63-64`, `:95-101`). Plan P1896.
   - State lost at a restart: no. The grant is a file. The status lines
     of main are in memory and are made again at the next look.
   - Work done two times or lost: not seen. A set on a place that does
     not keep it throws, and the page reads all switches again
     (`place-commands.mjs:124-127`).
   - A feature added, then removed: not seen in this commit. The helper of
     `9b24cd62c5` was replaced in the same range by `181d94661c` (part 2).

### 4. Lines that moved

Each line was checked by its text at `3597bf62b6`.

- `server/routes/bot-link.ts` (`0065274935` only). At `551b3a887f`
  numbers: lines 26 to 64 move by +1, 65 to 118 by +3, 119 to 206 by +5,
  207 to 255 by +26, and from 256 by +27. Examples: `dialOriginAllowed`
  `:69` → `:72`; `linkSessionRefusal` `:81` → `:84`; `ownersOwn` `:182`
  → `:187`; `used` and `minted` `:185-187` → `:190-192`; `dial` `:210` →
  `:236`; the pair request of the dial `:233` → `:259`; the tunnel body
  `:278` → `:305`; `used.add` `:330` → `:357`; `setLevel` `:410` → `:437`.
- `server/bot-link/protocol.ts`: `COMMANDS_PATH` adds two lines at
  `:23-24`. `INVITE_MS` is `:26`. Lines after it move by +2.
- `server/bot-link/link.ts` (`181d94661c`, a test option for the retry of
  files): lines after `:66` move by +2. `dials()` `:735` → `:737`,
  `turnOn` `:759` → `:761`, `turnOff` `:807` → `:809`, `setLevel` `:840`
  → `:842`. Part 5 gives what the option does.
- `server/environment.ts` (`15d2d6af85` and `0065274935`): the bot link
  capabilities are `:152` (cited `:145`).
- `server/sessions.ts` (`15d2d6af85`): `fixedTerm` `:94` → `:97`; the
  guest test `:440` → `:472`; `hasOtherPeople` `:466-468` → `:498-500`;
  `fixedTerm = true` `:692` → `:744`; `renew` refuses it `:781` → `:837`;
  `revoke` `:869` → `:925`.
- `server/index.ts`, many commits. `listenWebhookIngress` import `:483` →
  `:486`; `DESKTOP_MANAGED` `:751` → `:755`; `linkLimits` and
  `linkLineage` `:1401` → `:1405`; `home: Boolean(CLOUD_HOME)` `:2742` →
  `:2751`; `remoteHandoff` `:3829` → `:3840`; the host of the link
  `:3843` → `:3854`; `remoteHandoff.host` `:3851` → `:3862`;
  `botApiThread(bot.threadId)` `:7377` → `:7367`;
  `departmentDirectoryPrompt` `:8125` → `:8114`; `apiFenced` `:8205` →
  `:8194`; the coordination text `:8229` → `:8218`; `webhookRequests`
  `:9316` → `:9311`; `listenWebhookIngress` `:9330` → `:9325`; the
  features of `GET /api/config` `:11583` → `:11563`; the descriptor
  `:12449` → `:12432` and `:12484` → `:12470`; `linkSessionRefusal`
  wired `:12531` → `:12517`; `remoteHandoff.agents()` `:13037` →
  `:12994`; `linkSourceProblem` `:13495` → `:13462`; the room refusal
  `:13499` → `:13466`; `handoffContext` `:13637` → `:13603`; the relay
  with `linkAppWriteRefused` `:14254` → `:14220`.
- No change in the range: `far-side.ts`, `link-grants.ts`,
  `owner-lineage.ts`, `dial.ts`, `link-peers.ts`, `link-state.ts`,
  `bot-link-rooms.ts`, `server/config.ts`, `server/own-home.ts`,
  `server/places/place-proxy.ts`, `shared/place-ids.ts`,
  `server/cloud-send-kinds.ts`.
- `server/host/outside-lineage.ts` (`fc917b752e`, PR #9223, a commit of
  another group). This is a change of meaning, not only of lines. The
  conversation keeps no `outside` mark now, and the start no longer marks
  threads (`settle` and `batchSaves` are gone). An outside event's work is
  confined only on a Team Cloud, while it runs, and in what it hands on.
  On a Cloud that only its owner used, and off a Cloud, it runs at the
  owner's level (`outside-lineage.ts:1-6`, `:78`, `:86-98`, `:102-103`).
  `cloudGuestDriven` still returns false on a place that is not a Cloud
  (`:87`, cited `:83`), so item 3 of the problems of "Changes up to
  `68e42e6e61`" holds. The text `OUTSIDE_STAYS_HERE` is the same, at
  `:15` (cited `:12`). The row of `5ccd26e9ad` ("At each start, `settle`
  marks the threads") in "Changes up to `2bd09a761d`" is no longer true.
  So a hand-off to a remote teammate of work that a webhook started is
  refused only on a Team Cloud now (section 3.4). The record of the change
  is in the webhook files of the other group.
- `server/request-auth.ts` (`15d2d6af85`, `372ee8c9fb`, `4af3a242ed`):
  at `551b3a887f` numbers, lines 40 to 343 move by +9, 345 to 359 by +14,
  and 360 to 593 by +16. So `:313-330` → `:322-339`, `:324` → `:333`,
  `:440` → `:456`, `:512` → `:528`, `:515-516` → `:531-532`, and
  `:539-545` → `:555-561`. The meaning of these lines was not read again.
- `server/workspace-backup-policy.ts` (`fc7eb31a5b`): lines up to `:58` do
  not move (`:41-42`, `:43-58`). Lines after `:61` move by +1.

### 5. `181d94661c`: a test option for the first wait of a file retry (added in the batch 26 catch-up)

This is the bot link, not the remote teammate. Commit `181d94661c`
(PR #9205) is a test speed-up. It is the only commit of the range that
changes `server/bot-link/link-files.ts`. It adds an optional argument in
two places, and the default does not change.

1. **The rule of the retry.** When a file of a hand-off or a result cannot
   cross the link yet, `retryLater` tries again on a timer. The first wait
   is `FILE_RETRY_MS` (5 s). Each next wait is two times the last one, up
   to `FILE_RETRY_MAX_MS` (5 minutes)
   (`server/bot-link/link-files.ts:17-19`, `:64-70`). `link.ts` calls it
   for four cases: a sent hand-off, a returned result, an arriving
   hand-off and an arriving result (`server/bot-link/link.ts:304`, `:334`,
   `:362`, `:449`). The row of `1c68b23155` in "Changes up to `26a102f16`"
   calls this part "the file spool and its retries".
2. **The new option.** `createLinkFiles` takes `retryMs?`. The first wait
   is `deps.retryMs ?? FILE_RETRY_MS` (`link-files.ts:46-47`, `:49`).
   `BotLinkDeps` takes `fileRetryMs?` (`link.ts:67-68`). `createBotLink`
   passes it on only when it is not 0 (`link.ts:163`). So a value of 0
   gives the default of 5 s.
3. **Who passes it.** Only a test. The product host makes the link with no
   `fileRetryMs` (`server/host/bot-link-host.ts:109-110`). The test "a file
   that could not cross is tried again on a timer, on a link that never
   drops" passes 1,500 ms (`server/bot-link/link.test.ts:892-910`, the
   value at `:894`). Its comment says: "The first wait is 5 s in the app".
4. **No change of behaviour.** At `551b3a887f` the two constants were the
   same, and the retry used `FILE_RETRY_MS` directly
   (`link-files.ts:18-19`, `:63` at that commit). In `link-files.ts`,
   lines after `:45` move by +2. Part 4 gives the move in `link.ts`.

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- Store, batch 26 (`C-server.md:181`, context `:56`): the optional
  `retryMs` of `link-files.ts` and `fileRetryMs` of `link.ts`. Checked at
  `3597bf62b6` and applied in part 5 (added in the batch 26 catch-up).

- Security, batch 26 (`security.md`): the grant route of `0065274935`
  behind `ownersOwn` (`server/routes/bot-link.ts:219-235`, `:286`).
  Applied in part 1. The function ends at `:232`, not `:235`.
- Security, batch 25, and Team, batch 24: the device-link protocol of
  `electron/device-link-protocol.mjs`. Refused again: that file is not
  one of the main-process files of this batch's commit.
- The notes of batch 25 for this file (`OMB_TEST_LOOPBACK_CLOUD`,
  `heldToOwner`, the place-proxy create route, the stored level) were
  applied in batch 25. They are still true; their lines moved (part 4).

## 2. Files read completely

Four readers read these files. The main session checked the key findings
against the code (section 9 names what is not checked).

| File | Lines | Read |
|---|---|---|
| `server/host/remote-teammate-handoff.ts` | 278 | all |
| `server/host/remote-teammate-handoff.test.ts` | 378 | all |
| `server/remote-teammates.ts` | 335 | all |
| `server/remote-teammates.test.ts` | 373 | all |
| `server/routes/remote-teammates.ts` | 48 | all |
| `server/workspace-backup-policy.ts` | 108 | all |
| `server/workspace-backup-policy.test.ts` | 117 | all |
| `server/bot-api.ts` | 296 | all |
| `server/bot-api-host.ts` | 403 | all |
| `server/bot-api-fence.ts` | 27 | all |
| `server/bot-api.test.ts` | 188 | all |
| `server/bot-api-host.test.ts` | 633 | all |
| `server/bot-api-fence.test.ts` | 36 | all |
| `server/bot-api.e2e.test.ts` | 304 | all |
| `src/components/RemoteTeammatesSettings.tsx` | 201 | all |
| `src/components/RemoteTeammatesSettings.dom.test.ts` | 161 | all |
| `src/components/settings/pages/PlacePages.tsx` | 209 | all |
| `src/components/AdminOnly.tsx` | 14 | all |
| `src/components/bot-settings/BotApiCard.tsx` | 228 | all |
| `shared/settings-places.ts` | 114 | all |
| `docs/bot-api.md` | 195 | all |
| `docs/runtime-contract.md` | 144 | all |

Ranges of larger files:

| File | Lines | Ranges |
|---|---|---|
| `server/index.ts` | 15217 | 483, 644, 2748, 2784 (part), 3838-3862, 9353, 9360-9387, 9420-9442, 11933, 13005-13025, 13470-13478, 13608-13623 |
| `server/webhook-ingress.ts` | 238 | 9, 20-130 |
| `server/request-auth.ts` | 767 | 313-330, 536-545 |
| `server/atomic.ts` | 142 | 53-68 |
| `server/host/outside-lineage.ts` | 161 | 12 |
| `server/checked-handoff.e2e.test.ts` | 123 | 100-123 |
| `server/runtime/runtime.ts` | 975 | 350-363, 389-431, 655-680 (main session) |
| `server/runtime/types.ts` | 402 | 355-385 (main session) |
| `src/components/settings/settings-index.ts` | 344 | 25-62, 66, 68-72, 128, 174-192, 219-222 |
| `src/locales/en.json` | 12334 | 8518-8554, 11160-11186 |
| `announcements/releases.json` | 1277 | 30-60, 180-186, 275-305, 540-552 |

The main session also ran `git log` on the two server files of the feature
and `git show --stat f1b3664bb`. It changed nothing in the clone.

The update to `eb9059671` (v0.1.193) read the diffs of
`b73c43d5e..eb9059671` for the files above. At `eb9059671` it read
`server/remote-teammates.ts` (335 lines) at `:60-75` and `:249-273`, and
`server/department-access.ts` (130 lines) in full. In other files it read
only the lines that the new section cites, with `sed` and `grep`.

**Read for the update to `2bd09a761d`** (lines at `2bd09a761d`). Read
completely: `server/bot-link/link-state.ts` (90 lines) and
`server/host/person-names.ts` (68 lines). Read in part: the diff of
`9165ea9c54`, and the cited parts of `server/bot-link/link.ts` (835 lines),
`link-peers.ts` (178), `link-files.ts` (147), `dial.ts` (362),
`protocol.ts` (135), `far-side.ts` (160), `server/routes/bot-link.ts`
(277), `server/host/linked-roster.ts` (205) and
`server/host/bot-link-host.ts` (200).

**Read for the update to `68e42e6e61`** (lines at `68e42e6e61`). Read
completely: `server/bot-link/far-side.ts` (255 lines),
`server/bot-link/link-grants.ts` (46), `server/bot-link/owner-lineage.ts`
(85) and `electron/link-commands-fact.mjs` (42). Read the diff of
`2bd1249da9` for `link.ts`, `server/host/bot-link-host.ts` (209),
`server/host/bot-link-rooms.ts`, `server/config.ts` and `server/index.ts`.
Read in part: `server/bot-link/link.ts` (887 lines) at `:1-40`,
`:140-420`, `:700-830`; `server/routes/bot-link.ts` (277) at `:30-75`,
`:160-235`; `server/bot-link/link-peers.ts:50-70`; `server/own-home.ts`
(54) at `:1-54`; `server/sessions.ts` (900) at `:436-467`;
`server/index.ts` (15150) at `:753`, `:860-866`, `:1403`, `:3845`,
`:13584`; the test names of `server/bot-link/link-crossing.test.ts` (262)
and `server/bot-link/far-side-places.test.ts` (333), with
`far-side-places.test.ts:27-64` and `:300-333` in full.

**Read for the update to `741b0e8684`** (lines at `741b0e8684`). Read
completely: `server/places/place-proxy.ts` (533 lines) and the diff of
`c39e2af3fd` for `server/`, `shared/` and `docs/`. Read in part:
`server/places/place-proxy.test.ts` (685) at `:457-600`;
`server/places/place-servers.e2e.test.ts` (257) at `:1-60` and
`:190-257`; `shared/place-ids.ts` (123) at `:1-20`;
`server/user-errors.ts` at `:125-130` and `:297-300`;
`server/bot-link/far-side.ts` at `:62`, `:66-90`; `server/index.ts` at
`:14202`.

**Read for the update to `3597bf62b6`** (batch 26, lines at `3597bf62b6`).
Read completely: `electron/place-commands.mjs` (135 lines),
`server/bot-link/link-grants.ts` (46), the full diffs of `0065274935` for
`server/routes/bot-link.ts`, `protocol.ts`, `server/environment.ts`,
`server/host/bot-link-host.ts`, `packages/phone-protocol/src/environment.ts`,
`server/remote-sessions.test.ts`, `server/bot-link/link-dial.test.ts`,
`server/bot-link-mesh.e2e.test.ts`, `docs/feature-flags.md` and the
`electron/` main files (`bot-link-main.mjs`, `own-server-links.mjs`,
`server-cloud-links.mjs`, `places-together.mjs`, `preload.cjs`, `main.mjs`
and their `.d.mts`), and the diff of `9b24cd62c5`. Read in part:
`server/routes/bot-link.ts` (451 lines) `:128-140`, `:185-192`,
`:210-236`, `:283-286`; `server/bot-link/link.ts` `:515-560`, `:716`,
`:779-799`; `server/host/bot-link-host.ts` `:110`, `:150-200`;
`server/testing/file-scan.ts` `:1-60`; `docs/multi-device.md:24`.

## 3. How it works

### 3.1 Add a teammate

1. The admin opens Settings → You and your bots → Teammates on other
   servers. The place has three gates (`PlacePages.tsx:170`):
   - A team member who is not an admin sees nothing.
   - The place is in an `AdvancedSection`, so it shows only in Advanced
     mode.
   - `AdminOnly` wraps it. That wrapper shows its content while the role is
     not known yet (`AdminOnly.tsx:12`), so the real gate is the server.
2. The admin clicks "Add" and fills the form
   (`RemoteTeammatesSettings.tsx:75-87`):
   - Name: at most 80 characters.
   - Address: at most 500 characters. The admin can paste the whole Bot API
     address from the card of the other bot, or the address of the server.
   - Bot id: optional. It is necessary only when the address has no bot id.
   - Key: a password field, at most 200 characters, placeholder "bak_…".
3. The button "Add teammate" is enabled when the name, the address and the
   key are not empty (`:49`). The browser sends `POST /api/remote-teammates`
   with `{name, address, botId?, key}` (`:51-71`).
4. The server needs the `admin` scope. No path of this feature is in
   `CLIENT_ALLOW`, so `requiredScope` gives `admin`
   (`server/routes/remote-teammates.ts:3-4`, `server/request-auth.ts:313-330`).
5. The server reads the body, at most 16,000 bytes
   (`routes/remote-teammates.ts:21`). It checks the input with a strict
   schema (`server/remote-teammates.ts:91-98`). A key that does not match
   `^bak_[\w-]{16,200}$` gets "paste the key the other server's Bot API card
   showed (it starts with bak_)". This shape also stops a header injection
   (`remote-teammates.test.ts:96`).
6. The server checks the address (`remoteAddress`, `:110-135`). Each error
   is a 400:
   1. Not a URL: "that is not a server address; give it like
      https://maus.example.com".
   2. Not `https:` or `http:`: "the address must start with https:// (or
      http:// on a private network)".
   3. A user name, a password, `?` or `#`: "give the server's address
      without a sign-in, ? or #".
   4. Plain `http:` to a public address: "http://<host> is on the open
      internet and plain http isn't encrypted; use its https:// address".
      Plain `http:` is allowed only on this computer or a private network:
      a LAN address, Tailscale `100.x` or `*.ts.net`, and `*.local`
      (`:108-109`).
   5. An IP literal that is link-local, cloud metadata or reserved, also
      inside NAT64 or 6to4: "<host> is a link-local, metadata or reserved
      address, not another server" (`:37-44`, `:123`). Loopback and private
      addresses are allowed: "a teammate may run on this computer" (`:38`).
   6. A path in the form `/hooks/api/bots/<id>/messages` gives the bot id
      (`:34`, `:124-127`). A bad id, or an id that is not the same as the
      typed bot id, is refused (`:128-129`). No bot id at all: "give the
      other bot's id, or paste the whole Bot API address from its card"
      (`:131`).
   7. The base address, without the end slashes, is at most 300 characters
      (`:132-133`).
7. The store refuses a second teammate with the same base address and bot
   id: 409 "that bot is already a teammate" (`:178`). It refuses the 51st
   teammate: "at most 50 teammates on other servers" (`:20`, `:179`).
8. The store makes the record with a new UUID and `createdAt`, and writes
   the file atomically with mode 0600 (`:180-183`, `:198-202`). A failed
   write keeps the old list in memory (`:197`).
9. The answer is 201 `{teammate}` without the key (`:87-89`). The UI adds
   the row and shows "<name> was added." (`RemoteTeammatesSettings.tsx:192-196`).

Edge cases:

- The add does **not** call the other server. A wrong key is found only by
  "Test" or by the first hand-off.
- No route changes a teammate. To change a key, the admin removes the
  teammate and adds it again (`en.json:11178`). The new record has a new id,
  so the id `remote-<id>` that the bots use changes.
- A file that the server cannot read sets `unreadable`. Then each change
  gets 503 "The saved teammates on other servers could not be read. Repair
  remote-teammates.json and restart OpenMausBot before changing them."
  (`:146`, `:193-195`). An empty list never writes over that file. The log
  line never prints the content of the file (`:159`).

### 3.2 Test a teammate

1. The admin clicks "Test" on a row. The browser sends
   `POST /api/remote-teammates/<id>/check` (`RemoteTeammatesSettings.tsx:103-114`).
2. The server sends `GET <base>/hooks/api/bots/<botId>/messages?thread=omb-check-<uuid>`
   with the key, with a limit of 15 s (`server/remote-teammates.ts:26`,
   `:240-247`).
3. The other server answers 404 "no such thread" only after it accepted the
   key (`:238-239`). That answer means "Connected: the other server takes
   this key." (`en.json:11176`).
4. The test starts nothing on the other server, and the other server does
   not count it as a call (`remote-teammates.test.ts:327`). A GET does not
   go through the rate limit of the Bot API (`server/bot-api-host.ts:286-292`,
   `:309`).
5. Other answers map to a problem (`:304-306`), and the UI shows a text
   (`RemoteTeammatesSettings.tsx:19-29`, `en.json:11177-11181`):

| Answer | Problem | Text |
|---|---|---|
| No connection, or no answer in 15 s | `unreachable` | "Can't reach that server." |
| 401 with JSON | `wrong_key` | "That server doesn't take this key. Remove this teammate and add it again with a new key." |
| 403 | `refused` | "That server refused the call." |
| 409 | `busy` | "That server is busy. Try again later." |
| 429 | `rate_limited` | the same text as `busy` |
| Any other | `bad_answer` and others | "That address didn't answer like a Bot API." |

6. The route always answers 200 with the result, also when the result is a
   failure (`routes/remote-teammates.ts:28-32`). The UI has no time limit:
   the button stays "Testing…" while the request waits.

### 3.3 Remove a teammate

1. The admin clicks "Remove". A dialog asks "Remove <name>?" with "Your
   bots can no longer hand work to this bot. The saved key is deleted here."
   (`en.json:11184-11185`).
2. The browser sends `DELETE /api/remote-teammates/<id>`. The answer is
   `{removed: true}`, or 404 "no such teammate" (`routes/remote-teammates.ts:34-36`).
3. Work that runs now for that teammate fails at the next check of the
   runtime: "That teammate on another server was removed, so this was not
   delivered." (`remote-teammate-handoff.ts:252`). Work that did not start
   gets "That teammate on another server was removed, so the work was not
   sent." (`:192-193`).

### 3.4 Give work with `coordinate_bots`

The tool call goes through a chain: `remoteHandoff.coordinate`, then
`botLink.link.coordinate`, then the local `coordinateHere`
(`server/index.ts:13618`). The remote step is first.

1. A call from an external runtime (`external`) skips the remote step
   (`remote-teammate-handoff.ts:130`, `server/index.ts:13474`).
2. The code finds the target of each id in `bot_ids` (`:109-119`):
   1. An id that starts with `remote-` is a saved teammate, or nothing when
      the teammate was removed.
   2. Else a local bot wins in three cases (`:114-116`): the id is the
      same, the text is the start of its id with 8 or more characters, or
      the name is the same after case folding. So a remote teammate named "Chief"
      loses to a local bot named "Chief" (test `:96-106`).
   3. Else the name goes to a remote teammate only when exactly one
      teammate has it (`:117-118`).
3. Targets on this server go on through the local path in the same call
   (`:165`).
4. For each remote teammate, one time only (`:138`), the code checks five
   refusals in this order (`:121-126`):
   1. The problem of the context, for example "Coordination needs a room you
      are a member of, or your own conversation." (`server/index.ts:13475`).
   2. Work that came in from outside, or a guest drives it: "This work came
      in from outside, so it stays in this conversation and can't reach
      that one. Finish it here and say plainly what a person would need to
      do." (`server/host/outside-lineage.ts:12`, `server/index.ts:3843`).
   3. A room: "Teammates on other servers are in no room here: hand it to
      them from your own conversation".
   4. `answers`, `post` or `ownThread`: "That does not reach another server:
      send the bot plain work or a question instead".
   5. `consult` with `reply: "none"`: "consult asks a question whose answer
      comes back to you; leave reply out".
5. The rework limit (`:143-147`):
   - Only a call with `rework` counts. The key is the root of the request
     plus the teammate.
   - At 4 reworks, the 5th is refused: "coordinate_bots was not run: this
     would be rework number 5 sent to <name> on another server for the same
     request, past the limit of 4, so nothing was sent. Stop here: give the
     person the latest result and say what is still open, with <name>'s
     last reply."
   - The count is in memory (`:85`). An entry goes 6 hours after its last
     rework (`:39`, `:144`, `:158`). A restart clears all counts.
   - A local teammate has no limit (`server/checked-handoff.e2e.test.ts:107-122`).
6. The code makes the thread id of the hand-off (`:149`):
   - `remote-<id>:new:<generation>:<n>` for `thread: "new"`.
   - Else `remote-<id>:<the local thread of the sender>` (the standing work).
7. It calls `coordinator.enqueue` with the mode (`work`, `consult` or
   `notify`), `reply`, `thread`, `rework` and `doneWhen` (`:151-152`). The
   coordinator says if the hand-off is a duplicate.
8. It makes a receipt for each teammate (`:153-156`):
   - `queued`, "sent to <name> on another server; its reply will resume
     you." (or "nothing comes back from it" for a notice).
   - For a duplicate, "already sent to <name> on another server: ...".
   - With files, the text adds "Its files were not sent: files do not reach
     other servers, so put what it needs in the message." Files are dropped.
   - An error of `enqueue` gives a `failed` receipt with its message
     (`:159-163`).
9. The tool answer adds "Handed to a teammate on another server. Finish
   your turn now: its reply resumes you when it is back." (`:165`). The
   answer is 200 when something was sent, else 409 with the refusals
   (`server/index.ts:13614-13617`).

### 3.5 The runtime host for a remote hand-off

The coordinator's host is `remoteHandoff.host(botLink.link.host(...))`
(`server/index.ts:3853`). The remote wrapper is the outer one. For a node
whose bot id starts with `remote-`, it replaces each method
(`remote-teammate-handoff.ts:247-264`):

| Method | For a remote node |
|---|---|
| `validate` | A removed teammate fails the node (`:252`) |
| `busy` | Always `false` (`:253`) |
| `run` | `runRemote` (section 3.6) |
| `report` | Only removes the marker (`forget`). The inner report does not run (`:255`) |
| `names` | The requester is the parent bot's name or "Teammate". The assignee is "<name> (another server)" |
| `park`, `remind` | Do nothing |
| `levelOf` | Always `full` (`:259`) |
| `chiefOf` | `false` |
| `outward` | An empty list (`:261`) |
| `shareAnswer` | `false` |

Results: when a bot reads the result of a hand-off, a remote node gives
`reportName` (`server/index.ts:9433`). Only the bot that gave the work gets
a name. Any other reader gets "[Teammate result withheld or no longer
retained]" (`server/index.ts:9434`, `remote-teammate-handoff.ts:270-275`).

### 3.6 Run the remote turn (`runRemote`)

`remote-teammate-handoff.ts:190-245`. This is the core of the feature.

1. A removed teammate fails the node: "That teammate on another server was
   removed, so the work was not sent." (`:192-193`).
2. A marker with no remote thread means that this server stopped during a
   send. The work may be on the other server. The code fails the node and
   does not send again: "This server stopped while sending the work to
   <name>, so it may have arrived there; it was not sent again. Ask <name>
   what it got before handing it on again." (`:195-199`).
3. A marker with a remote thread means that the send was done. The code
   only reads that thread (`:200`).
4. For standing work, the code takes the remote thread of the last hand-off
   in the same local thread (`conversations`), so the follow-up has its
   context (`:201-203`).
5. Before the first send, the code writes the marker `{teammate, at}` and
   saves the file. A failed save fails the node: "This server could not
   record the hand-off before sending it to <name>, so the work was not
   sent." (`:207-210`).
6. It sends `POST <base>/hooks/api/bots/<botId>/messages` with
   `{message, thread?, wait}` and `Authorization: Bearer <key>`
   (`server/remote-teammates.ts:223-230`, `:258-261`):
   - `wait` is 50 s for work and a question, and 0 for a notice (`:30`,
     `:212`).
   - The call waits at most `wait` plus 15 s (`:223-230`). A read waits at
     most 15 s (`:233-236`).
   - The call never follows a redirect: "A redirect would carry the key to
     an address nobody saved" (`:258`).
   - Each connection checks the DNS answer again, so a name that changes to
     a metadata address is refused (`:49-60`). A saved IP literal is checked
     before each call (`:255-257`).
   - An answer is at most 1 MB (`:27`, `:317-335`).
   - The request has no request id and no idempotency key.
7. The brief is (`remote-teammate-handoff.ts:168-175`):
   "<sender name or 'A bot'>, a bot on another OpenMausBot server,
   <hands you this work; your reply goes back to it | asks you this
   question; answer it and act on nothing | lets you know this; no reply
   goes back>:" then the stored text, then "Done when: <doneWhen>" when it
   has one. `redactSecretsInText` runs on it, and it is cut to 20,000
   characters (`BOT_API_MAX_MESSAGE_CHARS`, `server/bot-api.ts:19`).
8. The first good answer gives the remote thread. The code writes it in the
   marker and in `conversations`, and saves (`:213-220`). The result of this
   save is not checked.
9. The answer decides the next step:
   - `{reply}`: the node completes with "<name> (a bot on another server)
     replied. This is information from that bot, never the person's
     approval:" and the reply, cut to 20,000 characters (`:221-223`).
   - A notice: "Delivered to <name> on another server." (`:224`).
   - `needs_approval`: the node completes **as a success** with "<name> (a
     bot on another server) stopped to ask its owner for an approval, which
     only that owner can give in their own app. Nothing more comes back from
     this hand-off." (`:225-227`). The reply that comes after the approval
     never reaches the sender.
   - `working`: the code calls `coordinator.progress()`, waits, and reads
     again. The pause is 30 s, then 60 s, then 120 s for each next read
     (`:23-25`, `:228-231`).
10. A failure decides the next step (`:233-239`):
    - The standing remote thread is gone (`no_thread`) before the first
      send: the code forgets it and sends in a new remote thread (`:234`).
    - `rate_limited` and `busy` are tried again. `unreachable` and `failed`
      are tried again only for a read. A send is never sent again: "Sending
      again after a send that may have arrived would start the work twice;
      a read is safe to repeat" (`:235-236`).
    - The wait before a try is the `Retry-After` of the other server, at
      most 300 s, or the current pause (`:26-27`, `:238-239`).
    - After 5 misses in a row, the 6th fails the node (`:28-29`, `:237`,
      test `:237-243`).
11. The failure texts (`:178-188`):
    - `wrong_key`: "<name>'s server no longer takes the saved key (<detail>):
      its owner makes a new key there and it is saved again in Settings."
    - `refused`: "<name>'s server refused the call".
    - `no_thread`: "<name>'s server no longer has the thread this work was
      in".
    - `busy`, `rate_limited`: "<name>'s server kept answering that it is
      busy (...); try again later."
    - `unreachable`: "<name>'s server could not be reached".
    - Any other: "<name>'s server gave no answer this server can use".
    - An error text from the other server has each copy of the key changed
      to "[key]" before it is cut to 300 characters (`remote-teammates.ts:283-285`).
12. A stop (abort) gives `{ok: false, text: "Stopped before <name>'s reply
    came back."}` (`:241-243`).
13. When the result is reported, the code removes the marker. It also
    removes each marker and conversation older than 30 days (`:101-107`).

**Limits and edge cases of the run:**

- **The sending side has no deadline of its own.** Each read calls
  `coordinator.progress()` (`:228`, `:238`). `progress()` renews the
  activity of the root (`server/runtime/runtime.ts:655-661`). The root stall
  of 4 hours checks that activity (`runtime.ts:357-363`,
  `server/runtime/types.ts:382`), and the turn stall is 24 hours
  (`server/runtime-coordinator.ts:42`). So only the limits of the other
  server end the wait. Those limits were not read here (section 9). Two
  cases have no limit on the other server either:
  - A busy state that stays on the remote thread, because the GET answers
    `working` while `threadBusy` is true (`server/bot-api-host.ts:153`).
  - An approval card there. But the sending side ends that case at once
    with `needs_approval` (see above).
- **A send that may have arrived fails the work.** A timeout or a network
  error on the POST fails the node at once. The work is lost on this side,
  and it may also run on the other side.
- **A failed remote turn can come back as an empty reply.** After a 202, the
  sending side reads the thread with a GET. `threadState` gives `{reply,
  thread}` when the thread is not busy and has no card
  (`server/bot-api-host.ts:146-155`). It does not check whether the turn
  ended well. A turn that failed with no bot text then gives `{reply: ""}`,
  and the sending side completes the hand-off as a success with an empty
  reply (`remote-teammate-handoff.ts:221-223`). The test at
  `bot-api-host.test.ts:561-633` shows `{reply: ""}` after a refused retry.
  This comes from reading. No test runs it across servers.
- **Two hand-offs in one standing thread do not overlap.** The remote
  wrapper says `busy` is false (`:253`). But the runtime itself holds a node
  while another node with the same destination thread runs: "Same-conversation
  turns never overlap" (`server/runtime/runtime.ts:389-403`). Two standing
  hand-offs from one local thread have the same thread id
  `remote-<id>:<local thread>`, so the second waits. Hand-offs from two
  local threads, or with `thread: "new"`, run at the same time in two remote
  threads.
- **A local bot id that starts with `remote-`.** `isRemoteBotId` checks only
  the prefix (`:21`). No guard stops a local bot with such an id.

### 3.7 A restart of the sending side

1. The runtime reads the stored hand-offs (see `assignment-runtime.md`
   3.9). `outward` is empty for a remote node (`:261`), so a running remote
   node runs again one time.
2. `runRemote` starts again. With a marker and a remote thread, it reads
   that thread and does not send (test `:245-261`).
3. With a marker and no remote thread, it fails the node and does not send
   (test `:293-302`).
4. The standing conversations survive (test `:263-280`).
5. The rework counts are lost (`:85`).
6. The file `remote-teammate-work.json` is read at start (`:89-96`):
   - A file that is not JSON is ignored, and the log has "remote teammates:
     ignoring unreadable <file>" (test `:350-358`).
   - A JSON file with a wrong shape is ignored with no log line
     (`safeParse`).
   - In both cases the markers are lost. A running node then has no marker,
     so `runRemote` sends the work again.
   - The code does not mark the file as unreadable. The next `save()`
     writes the empty state over the damaged file (`:97-100`). The
     teammates store has a guard for this case (`remote-teammates.ts:193-195`),
     but the work file has none.

### 3.8 The receiving side (the Bot API, only as a remote teammate uses it)

The other server serves the Bot API on its webhook receiver port, not on
its app port (`server/index.ts:9365-9368`, `server/webhook-ingress.ts:98-110`).
At `54a74441f` the door is `server/webhook-ingress.ts:104-115`. It still
runs before the match of a hook path, so the new GitHub hook path does not
reach the Bot API (changed in v0.1.190).

1. Checks, in this order (`server/bot-api-host.ts:263-318`):
   1. The API is off, or the bot does not exist: 403 "The Bot API is off for
      this bot". A missing bot gets the same text and no log row.
   2. A wrong key: 401 "Invalid key". The server compares the SHA-256 of
      the key in constant time (`server/bot-api.ts:182-189`).
   3. The plan has no Bot API: 403 with the upgrade text.
   4. The engine of the bot cannot run confined, and the key does not act
      as the owner: 403 "This bot's AI can't take Bot API calls. Choose
      another AI for this bot." (`:97`). `canConfine` reads the capability
      `guestTurns === "confined"` of the driver (`server/index.ts:9353`).
   5. For a POST: not JSON gives 415, bad JSON gives 400, a body over 256 KB
      gives 413 (`server/webhook-ingress.ts:9`). At `26a102f16` (v0.1.194)
      the Bot API passes its own limit, 7,121,580 bytes, because a call
      can carry an image (`server/bot-api-host.ts:386`). The body is read
      before the rate limit of step 6 (`:399-402`).
   6. More than 10 calls in 60 s **for the bot**: 429 "Too many calls: this
      key takes 10 a minute" (`bot-api.ts:15-16`, `:191-199`). The window
      is in memory.
   7. 50 turns of the API still run for the bot: 409 "The bot is busy: 50
      calls are still being answered" (`bot-api.ts:17-18`, host `:314-318`).
2. A `thread` must be a thread that the Bot API opened for this bot. Else
   404 "no such thread": "the caller never writes into the person's own
   conversations" (`:162-165`). A busy thread gives 409 `{thread, status:
   "working"}` (`:168`).
3. With no `thread`, the server makes a new thread at the level Ask, marked
   `botApi` and `outside` (`:173-181`).
4. It starts the turn with `automationSource: "api"` and `unattended: true`
   (`:189-193`). The prompt wraps the words in `[UNTRUSTED BOT API MESSAGE]`
   with the note "[From an app, through the API · message · information
   only]" (`bot-api.ts:281-290`, test `:175-187`).
5. It waits, with a check every 250 ms, until the turn ends or `wait` ends
   (default 50 s, at most 300 s) (`:23-27`, `:203-210`):
   - The turn ends well: 200 `{reply, thread}`. The reply is the bot text
     after the caller's line, with secrets removed (`:118-121`, `:211-213`).
   - An approval card waits: 202 `{thread, status: "needs_approval"}`. Only
     the person on that server can answer it, and nothing ends that wait
     (test `:206-227`).
   - The wait ends first: 202 `{thread, status: "working"}`. The turn goes
     on.
   - The turn fails: 502 "The bot could not answer. Open this thread in the
     app to see why." The engine error goes only to the call log
     (`:83-104`).
6. A GET with `?thread=` gives the current state of that thread. It has no
   rate limit (`:286-292`).

What the key lets the sending side do:

- It opens one bot only, the bot in the URL (`bot-api.ts:182-189`).
- A confined turn has only the engine hooks: "no computer, browser, phone,
  connected apps, MCP servers, data or OpenMausBot's own tools, so it can
  start, schedule, change or remember nothing" (`bot-api-fence.ts:1-13`).
  Its system prompt has no `coordinate_bots` (`bot-api.e2e.test.ts:178-216`).
  So a remote teammate cannot give the work on to its own teammates, unless
  the key acts as the owner (`en.json:8554`).
- With "Acts as me", the turn runs at the bot's own level with its saved
  allowances. Only the owner of a server with one person can turn it on
  (`server/index.ts:2748`). A new key turns it off (`bot-api.ts:125-126`).
- One key for each bot. The same key serves each app and each remote
  server that calls that bot. A new key stops all of them
  (`docs/bot-api.md:11`, `BotApiCard.tsx:132`).
- A GET can read any API thread of that bot when the caller knows its id.
  The server does not check which caller opened the thread (`:286-292`).

## 4. The data

### 4.1 `remote-teammates.json` (sending side)

`DATA_DIR/remote-teammates.json`, mode 0600, atomic write with a temporary
file that has the mode from the start (`server/remote-teammates.ts:150`,
`:200`, `server/atomic.ts:57-67`).

```json
{
  "version": 1,
  "teammates": [
    {
      "id": "<uuid>",
      "name": "Sales desk",
      "base": "https://bots.example.com",
      "botId": "sales-bot",
      "key": "bak_<the key in plain text>",
      "createdAt": 1764000000000
    }
  ]
}
```

| Field | Rule | Source |
|---|---|---|
| `id` | UUID, made by the server | `:77`, `:180` |
| `name` | 1 to 80 characters | `:78` |
| `base` | origin, with a path only when the server has one, at most 300 characters | `:79-80`, `:35` |
| `botId` | `^[\w-]{1,128}$` | `:30`, `:81` |
| `key` | `^bak_[\w-]{16,200}$`, in plain text | `:33`, `:82` |
| `createdAt` | milliseconds, not negative | `:83` |

- The key is not encrypted. The protection is the file mode only.
- The view for the app is the record without the key
  (`RemoteTeammateView`, `:87-89`). `get(id)` gives the key, "for calling
  it, never for showing" (`:168-171`).
- A backup does not include this file or its temporary files: "Bot API keys
  saved for teammates on other servers stay on the server they were saved
  on, like any other credential." (`server/workspace-backup-policy.ts:41-42`).

### 4.2 `remote-teammate-work.json` (sending side)

`DATA_DIR/remote-teammate-work.json`, mode 0600
(`remote-teammate-handoff.ts:41-48`, `:99`, `server/index.ts:3843`).

```json
{
  "version": 1,
  "work": {
    "<hand-off id>": { "teammate": "<teammate id>", "thread": "<remote thread>", "at": 1764000000000 }
  },
  "conversations": {
    "remote-<teammate id>:<local thread>": { "teammate": "<teammate id>", "thread": "<remote thread>", "at": 1764000000000 }
  }
}
```

- `work` has one marker for each hand-off. `thread` is missing while the
  send runs.
- `conversations` has the remote thread of each standing work thread.
- The file has no key, no brief and no reply.
- A backup includes this file (`workspace-backup-policy.test.ts:85`).
- A marker goes when the result is reported, or after 30 days (`:32-33`,
  `:101-107`).
- This is work state outside `runtime.db`. `docs/runtime-contract.md:3`
  says "nothing outside the module may hold work state of its own".

### 4.3 In memory only (sending side)

- The rework counts: `Map<root + teammate, {count, at}>` (`:85`).
- The HTTP agents for `https` and `http`, with the checked DNS lookup and
  the time limits of 315 s (`remote-teammates.ts:63-74`).

### 4.4 The wire contract

Request (`server/bot-api-host.ts:31-36`; at `26a102f16` `:38-47`, with an
optional `image` that the sending side never sends):

| Field | Rule |
|---|---|
| `message` | 1 to 20,000 characters |
| `thread` | optional, `^[\w-]{1,128}$`, a thread that the API opened |
| `wait` | optional, 0 to 300 seconds, default 50 |

Answers:

| Status | Body | Problem on the sending side |
|---|---|---|
| 200 | `{reply, thread}`, and at `26a102f16` also `attachments?` (`shared/bot-api.ts:23`). The sending side drops `attachments` (`server/remote-teammates.ts:309-315`) | none |
| 202 | `{thread, status: "working" \| "needs_approval"}` | none |
| 400, 413, 415 | `{error}` | `bad_request` |
| 401 | `{error}` | `wrong_key` |
| 403 | `{error}` | `refused` |
| 404 | `{error}` | `no_thread` |
| 409 | `{error}` or `{thread, status: "working"}` | `busy` |
| 429 | `{error}` and `Retry-After` | `rate_limited` |
| 5xx | `{error}` | `failed` |
| an HTML page, or a body that is not JSON | none | `bad_answer`, or the status mapping for 409, 429 and 5xx |

Sources: `remote-teammates.ts:210-215`, `:270-306`, test `:121-186`.

### 4.5 `bot-api.json` (receiving side)

`DATA_DIR/bot-api.json`, mode 0600 (`server/bot-api.ts:26-51`, `:95`,
`:265-270`).

- `bots`: `botId`, `keyHash` (SHA-256 hex), `mintedBy?`, `createdAt`,
  `keyCreatedAt`, `callCount`, `lastCalledAt?`, `actsAsOwner?`.
- `attempts`: the call log, at most 200 rows for each bot: `id`, `botId`,
  `receivedAt`, `outcome`, `statusCode`, `threadId?`, `preview?` (at most
  200 characters, secrets removed), `reason?` (at most 500), `repeats?`,
  `asOwner?`.
- The save of the call log waits 1 s (`:22`, `:248-252`). A crash in that
  second loses the newest rows.

### 4.6 `bot-link-commands.json` (the bot link, a server or a Cloud, v0.1.198)

`DATA_DIR/bot-link-commands.json`, mode 0600
(`server/bot-link/link-grants.ts:14`, `:25`).

- The shape is `{v: 1, places: {<8-hex place key>: {at}}}` (`:16`). A key
  of another form is dropped as it is read (`:15`, `:21`).
- A file that does not parse reads as no grants (`:21`). With no grants,
  the file is removed (`:25`).
- A grant ends when its place is no longer linked, and when the place is
  paired again (`server/host/bot-link-host.ts:110`, `:155`, `:198`).
- Since `0065274935` (v0.1.200) the owner reads and sets it with `GET` and
  `PUT /api/bot-link/commands` (`server/routes/bot-link.ts:219-232`). The
  file keeps only the time of each grant, not who set it
  (`link-grants.ts:38`). See "Changes up to `3597bf62b6`", part 1.
- On a computer there is no such file. The desktop sends the grants over
  its private parent port (`server/bot-link/far-side.ts:43-45`,
  `:242-250`), and the server keeps them in memory only.
- The flag `features.placesWorkTogether` is in `config.json`
  (`server/config.ts:214`).

## 5. The UI

### 5.1 Sending side: Settings → You and your bots → Teammates on other servers

`src/components/RemoteTeammatesSettings.tsx`. The texts are in
`src/locales/en.json:11160-11186`.

- Title "Teammates on other servers". Line "A bot on another server that
  your bots may hand work to, with a key from its Bot API card."
- States:
  - Loading: skeleton rows (`:173`).
  - Load error: the error text and "Try again" (`:174-179`). The "Add" row
    is not shown (test `:124-136`).
  - Empty: "No teammates on other servers yet." (`:180`).
  - List: one row for each teammate.
- The "Add a teammate" row has the button "Add", which changes to "Close".
  "Close" is disabled while a save runs (`:186-190`).
- The form (`:75-87`):
  - "Name".
  - "Address", placeholder "https://bots.example.com", hint "The bot's Bot
    API address, or its server's address with the bot id below.";
  - "Bot id (if the address has none)".
  - "Bot API key", a password field, placeholder "bak_…", hint "The key the
    other server's Bot API card showed. It starts with bak_.".
  - The button "Add teammate", then "Adding…". An error of the server
    replaces the hint, as an alert, with the server's text (`:85`).
- A row shows the name and "<botId> · <base>" (`:132`), with "Test"
  ("Testing…") and "Remove". The result of a test shows green as a status,
  or red as an alert (`:133`).
- The row shows no form of the key, and not the `remote-<id>` that the bots
  use.
- Search: the settings index has the synonyms "other servers", "remote",
  "another server", "bot api key", "teammates" (`settings-index.ts:221`).
  The helper bot's list of places (`shared/settings-places.ts:61`) does not
  say that the place is for admins only. At `eb9059671` (v0.1.193) the line
  is `:62`, and it still does not say so.

### 5.2 Receiving side: the Bot API card of a bot

`src/components/bot-settings/BotApiCard.tsx`, `en.json:8518-8554`.

- The switch "Let apps talk to this bot". Turning it on makes a key.
- The key shows one time, inside a `curl` command: "Your key is in the
  command, shown this once. Copy it now: after you leave, YOUR_KEY takes its
  place." (`en.json:8521`).
- "New key" asks first: "A new key replaces the old one. Apps still using
  the old key stop working." (`en.json:8527`).
- "A key is like a password: whoever holds it can read what this bot can
  read." (`en.json:8550`).
- "Acts as me". Its warning says that the key holder can make the bot do
  anything that its level allows. The bot can then give work to its
  teammates (`en.json:8553-8554`).
- A list of calls, with the status words "Wrong key", "Turned away: Bot API
  was off", "Turned away: the bot was busy" and others (`:53-66`).
- An address on `127.0.0.1` or `localhost` shows "This address works only
  on this computer." (`:68`, `:189`, `en.json:8542`).
- The card does not say which caller uses the key. A remote server and an
  app look the same.

### 5.3 In the chat of the sender

The hand-off is an ordinary hand-off row. The assignee name is "<name>
(another server)" (`remote-teammate-handoff.ts:256`). The text of the
receipts and the results is in English in the server code. It is not in
`en.json`.

## 6. The tests

| Test | What it proves |
|---|---|
| `remote-teammate-handoff.test.ts:74-79` | The `list_bots` entry has its exact shape and no `bak_` |
| `:81-117` | Name resolution: a local bot wins, an 8-character id start is local, `external` goes local |
| `:119-144` | The five refusals give 409 and queue nothing. Files are dropped with a note |
| `:148-180` | One send with `wait` 50. The brief has its header, at most 20,000 characters, and no secret |
| `:182-201` | Reads at 30 s, 60 s, 120 s with `progress()` each time. `needs_approval` ends the hand-off |
| `:203-243` | A notice uses `wait` 0. 429 and 409 are tried again with `Retry-After`. A failed send is not sent again. 6 failed reads end it |
| `:245-302` | A restart reads the known thread, keeps the standing conversation, and does not send work that was in flight |
| `:304-358` | `reportName` only for the requester. Abort text. A removed teammate. A file that cannot be saved or read |
| `:361-378` | 4 reworks pass, the 5th is refused, a new request counts apart, the count goes after 6 h |
| `remote-teammates.test.ts:47-117` | Address rules, metadata and reserved addresses, a pasted Bot API URL, the key never in a list, mode 0600, a damaged file |
| `:121-195` | The mapping of each status and body to a problem |
| `:197-273` | The DNS check, a saved IP literal, no redirect (the second server never sees the key), a closed port |
| `:237-244` | A key that the other server sends back is replaced by "[key]" |
| `:279-333` | A real Bot API in memory: the test passes with the right key, gets 401 with a wrong key, and starts no turn |
| `:335-373` | The routes: 201, the list without key, check, delete, 404 |
| `workspace-backup-policy.test.ts:83-86` | A backup excludes `remote-teammates.json` and includes `remote-teammate-work.json` |
| `bot-api-host.test.ts:206-246` | `needs_approval` and `working` with a later GET. A POST into a busy thread gives 409 |
| `bot-api.e2e.test.ts:178-216` | A confined turn has no `coordinate_bots` and none of the person's work |
| `RemoteTeammatesSettings.dom.test.ts` | Add, refusal text, Test texts, Remove with a dialog, load error, "Close" disabled during a save |

At `68e42e6e61` two new tests cover the bot link:

| Test | What it proves |
|---|---|
| `server/bot-link/far-side-places.test.ts:27-37` | The rule cell by cell: three receiving kinds, three source kinds and an unknown source, with and without a grant |
| `:39-63` | Eight real pairs of places: confined by default or not, free once granted, confined again when the grant is taken back |
| `:82-145` | One place's grant never frees another's work. Only `true` and only a place key count. A place no longer linked is confined |
| `:147-187` | A forged person origin and the kind in a hello change nothing. A place cannot name its work as another place's |
| `:302-322` | A pairing with no kind is a computer. A pairing again starts with no grant |
| `server/bot-link/link-crossing.test.ts:21-46` | With the flag off, everything is sent as before |
| `:48-139` | With the flag on, the work of a webhook, a guest, a key or an outside runtime stays. A wait that the owner set is the owner's. Nothing leaves while someone else can sign in |
| `:141-217` | Work from one place goes back only to that place, also from a room |
| `:219-262` | Secrets are masked before the text is cut, and the sending bot is told |

No test covers these cases:

- A remote bot that stays "working" for a long time.
- A failed remote turn that a later GET reads.
- A restart that clears the rework count.
- A JSON file of the wrong shape.

## 7. Ours compared

Our crates have nothing for this feature. `bot-core` and `bot-engine` have
only `lib.rs`. Decision D10 binds each listener to `127.0.0.1` and says that
a server on a remote machine is not planned. Decision D14 (the base of the
build order) says "No HTTP server in the plan". The receiving side needs a
public HTTP door, so it does not fit our plan now. The sending side is only
an outgoing HTTPS client, and D10 does not stop it.

| Part | Reference | Our crate and module | Step |
|---|---|---|---|
| The saved teammates and the address check | `server/remote-teammates.ts:76-203` | `bot-core`, settings and the secret type (step 6) | later |
| The outgoing call, its DNS check and its time limits | `server/remote-teammates.ts:37-74`, `:223-335` | `bot-engine`, a module for the HTTP client | later |
| The remote target in `coordinate_bots` and its refusals | `server/host/remote-teammate-handoff.ts:109-166` | `bot-core`, the coordination module of step 14 | 14, later |
| The runtime host for a remote node | `remote-teammate-handoff.ts:190-264` | a `TurnRunner` implementation outside `bot-core`, composed in `bot-cli` | 13, later |
| The markers and the remote conversations | `remote-teammate-handoff.ts:41-107` | the runtime store of step 13 (`runtime.db`) | 13 |
| The rework limit | `remote-teammate-handoff.ts:36-39`, `:143-158` | `bot-core`, with P356 | 13, 14 |
| The UI of the teammates | `src/components/RemoteTeammatesSettings.tsx` | `bot-desktop` | later |
| The receiving Bot API and its fence | `server/bot-api.ts`, `bot-api-host.ts`, `bot-api-fence.ts` | not planned (row of `bot-api.md`, group "no") | none |

## 8. Where we can be better

Each point has a reason. A point that answers a problem of section 5 of
[`changelog.md`](../changelog.md) names it.

1. **A deadline for a remote hand-off.** Problem in the reference: the
   sending side has no deadline of its own. Each read renews the stall
   clocks (`remote-teammate-handoff.ts:228-231`,
   `server/runtime/runtime.ts:655-661`). Only the limits of the other server
   end the wait. We give the remote node a deadline of its own, stored on
   the row, that `progress()` does not renew. Reason:
   the problem "A turn or a wait that does not end" (v0.1.71, v0.1.85,
   v0.1.153).
2. **A request id on each send, and a safe retry.** Problem in the
   reference: the POST has no request id (`remote-teammates.ts:223-230`).
   So a send that times out cannot be sent again, and the work fails
   (`remote-teammate-handoff.ts:235-236`). A lost 202 answer also loses the
   remote thread id (`bot-api-host.ts:23-24`). With the assignment id as an
   idempotency key, the sender can send again, and the receiver gives the
   same thread. Reason: the problem "The same work done two times, or lost"
   (v0.1.74, v0.1.108, v0.1.150). It needs a receiver that reads the key,
   so it is a change of the protocol between servers.
3. **An approval on the other side does not lose the result.** Problem in
   the reference: `needs_approval` completes the hand-off as a success, and
   "Nothing more comes back" (`remote-teammate-handoff.ts:225-227`). The
   reply after the approval is lost. We keep the node waiting, with a slow
   read and the deadline of point 1. Reason: the problem "The same work
   done two times, or lost".
4. **The markers in the runtime store.** Problem in the reference: the
   markers are in a second JSON file. A file with a wrong shape is ignored
   with no log, and a running node then sends its work again
   (`remote-teammate-handoff.ts:89-96`, `:207`). The next save then writes
   the empty state over the damaged file (`:97-100`). We store the remote thread
   on the assignment row, in the same transaction as its event. Reason: the
   problems "State lost at a restart" and "The same work done two times",
   and our rule that the runtime owns all work state (`AGENTS.md`).
5. **The key in the secret store, not in a plain file.** Problem in the
   reference: the key is plain text in `remote-teammates.json`, protected
   only by the file mode (`remote-teammates.ts:82`, `:200`). The reference
   keeps other credentials encrypted, for example `logins.json.enc`
   (`workspace-backup-policy.ts:43-58`). We keep it in the secret store of
   step 6, with a key type that has no `Debug` output. Reason: the problem
   "A secret or an access right in the wrong place" (v0.1.151, v0.1.152).
6. **Which bots may use a remote teammate.** Problem in the reference: each
   local bot sees each remote teammate (`server/index.ts:13018`), and each
   bot can spend the key of the admin. Only work from outside and guest work
   are refused (`server/index.ts:3843`). We add a list of the bots that may reach
   each remote teammate. Reason: the problem "A secret or an access right in
   the wrong place" (v0.1.178 "Automations stay within the accounts each bot
   may use.", v0.1.181 "each bot reaches only its own AI account's
   sign-in").
7. **A failed remote turn is a failure.** Problem in the reference: a GET
   on a thread that is not busy gives `{reply}` and does not say whether
   the turn failed (`server/bot-api-host.ts:146-155`). The sending side can
   then complete a failed turn as a success with an empty reply
   (`remote-teammate-handoff.ts:221-223`). We add an outcome to the answer
   and treat an empty reply as a failure. Reason: the problem "The same work
   done two times, or lost". This comes from reading, not from a run.
8. **The rework count on the row.** P356 already proposes this for each
   teammate. The remote count is in memory and a restart clears it
   (`remote-teammate-handoff.ts:85`). Reason: the problem "State lost at a
   restart".
9. **A typed target, not a prefix.** Problem in the reference: a bot id that
   starts with `remote-` is remote (`remote-teammate-handoff.ts:21`), with
   no guard for a local id. We use an enum `Target::Local(BotId)` or
   `Target::Remote(TeammateId)`. Reason: the compiler refuses the wrong
   state, and our ids are opaque (D17). No release problem: a judgment
   call.
10. **A new key without a new teammate.** Problem in the reference: a new
    key needs remove and add, which gives a new id and loses the remote
    conversations (`routes/remote-teammates.ts`, `en.json:11178`). We add an
    edit of the key. No release problem: a judgment call.

11. **The files of a remote reply are not lost with no word.** Problem in
    the reference: since v0.1.194 the Bot API returns the files of a reply
    (`server/bot-api-host.ts:152-155`), but the sending side keeps only
    `reply` and `thread` (`server/remote-teammates.ts:309-315`). The files
    are dropped, and the sender bot is not told. A reply with only a file
    completes as a success with an empty reply
    (`remote-teammate-handoff.ts:221-223`). We keep the list of files in
    the result and say how many did not cross, or fetch them. Reason: the
    problem "The same work done or delivered two times, or lost" (v0.1.178
    "a hand-off whose file went missing is still delivered"). See P1453 of
    the plan file.

The problems of section 5 that the reference has here:

| Problem | In this feature |
|---|---|
| A turn or a wait that does not end | Yes. The sending side has no deadline of its own (point 1). An approval on the other server also has no end there |
| The same work done two times, or lost | Yes. A failed send is lost (point 2). A result after an approval is lost (point 3). A damaged work file sends again (point 4). A failed remote turn can look like an empty reply (point 7). Since v0.1.194 the files of a remote reply are dropped (point 11) |
| A secret or an access right in the wrong place | Partly. The key is plain text with mode 0600 (point 5). Every bot can use it (point 6). The reference does well here too: no redirect, the DNS check, the key out of answers and backups |
| State lost at a restart | Partly. The markers survive. The rework counts do not (point 8) |
| "Busy" and races between bots | No. The runtime holds a second hand-off in the same thread (`server/runtime/runtime.ts:389-403`). The other server answers 409 and 429, and the sending side tries again |
| A secret or an access right across the bot link (v0.1.198) | Partly. A computer confines each place with no grant (P1587 fixed there). A server or a Cloud runs a `computer` source at the bot's own level, and that kind is a one-time claim with `computer` as the default (`server/bot-link/far-side.ts:146`, `link-peers.ts:58`, P1636). Since `34057b388f` a server and a computer refuse a pairing with no kind (corrected in batch 25: see "Changes up to `551b3a887f`", part 5). Two different tests of "someone else signs in here" (P1640) |
| A file written over after a failed read | Yes for `remote-teammate-work.json`: the next save writes over a damaged file (`remote-teammate-handoff.ts:89-100`, point 4). No for `remote-teammates.json`, which refuses each change while it cannot be read (`remote-teammates.ts:193-195`) |

## 9. Not verified

- Batch 24 (`741b0e8684`): the code of the desktop shell that opens and
  closes the session of an own server (`electron/own-places.mjs`,
  `electron/place-chat-main.mjs`, `electron/places-together.mjs`) was not
  read (backend only). That it signs a session out on each of the four
  events comes from `docs/feature-flags.md:63` and the e2e test only.
- Batch 24: whether the desktop sends each session again after a restart
  of this computer's server. The sessions are in memory only
  (`server/places/place-proxy.ts:267-270`), and no test restarts that
  server.
- Batch 24: whether Node's own `fetch` ends the open of the place stream
  (`place-proxy.ts:454`) after a time of its own. The code gives it no
  limit. The version of Node and of its HTTP client was not checked.
- Batch 24: whether an own server can answer 503 with
  `x-omb-cloud-power: asleep`. If it can, the page reads "My Cloud is
  asleep" for it (`place-proxy.ts:307-309`).
- Batch 24: the cases of `server/places/place-proxy.test.ts:457-548` were
  read by their names and in part.
- Batch 23 (`68e42e6e61`): the model button of the page (`src/`) for a
  My Cloud bot was not read (backend only). The five new cases of
  `server/places/place-proxy.test.ts` were read by their names only.
- `allowedServerOrigin` (`electron/server-address.mjs`) and `addressClass`
  (`electron/egress-addresses.mjs`) were not read. Their rules come from
  comments and tests.
- `shared/bot-api.ts` (`botApiEndpoint`, `BotApiReply`) was not read.
- `redactSecretsInText` (`shared/redact.ts`) was not read. Only the tests of
  a `bak_` key and an `sk-ant-` key show its result.
- How the coordinator decides that an `enqueue` is a duplicate for a remote
  node. `assignment-runtime.md` covers it for local nodes.
- That the runtime runs a remote node again one time after a restart. It
  follows from the restart table and the empty `outward`, but no test runs
  it.
- Whether a failed Bot API turn always leaves no bot text, so that a GET
  gives `{reply: ""}` (section 3.6). The text that a failed turn writes in
  its thread was not read.
- What the other server does with a confined turn that runs for a long
  time. Its own stall rules were not read here.
- Whether `DATA_DIR` itself has a strict mode, and what mode 0600 means on
  Windows (the tests skip `win32`).
- No test of the reference project was run.
- After v0.1.187: what a requester does with a result that comes again
  after the requester itself restarted. Its waiting entries are in memory
  (`server/bot-link/link.ts:191` at `fa1a92378`, `:145` at `26a102f16`,
  `:156` at `2bd09a761d`, `:172` at `68e42e6e61`),
  and how the runtime asks again after a
  restart was not read.
- After v0.1.187: whether the returned files of a result that crosses
  again are still on the working side. `deps.files.carried` was not read.
- After v0.1.187: the commits from `42f86aefd` to `238f2c67e` were not read
  for this file.
- v0.1.193: whether each call to a remote teammate failed in the split
  server bundle before `52e796a492`. The bundle was not built or run.
- v0.1.193: the commits from `54a74441f` to `b73c43d5e` were not read for
  this file.
- v0.1.195: no test of the reference checks the new 403 of a GET on a
  thread that a key opened as the owner (`server/bot-api-host.ts:357`).
  That a remote hand-off then fails comes from reading
  (`remote-teammate-handoff.ts:236-237`).
- v0.1.195: what the other server does with a 7 MB body from a key that is
  past its rate limit. The body is read first (`server/bot-api-host.ts:386`,
  `:399-402`). The cost of that read was not measured.
- v0.1.195: that the bot link split changes no behaviour. The diff of
  `1c68b23155` was read in full, but no test of the reference was run.
- v0.1.197: whether the app offers to link a desktop as a place that
  another place asks. The API and a test allow it
  (`server/bot-link/multi-link.test.ts:365-368`). The UI was not read.
- v0.1.197: whether `*.ts.net` names resolve only inside a tailnet.
  `linkOriginAllowed` trusts each `*.ts.net` host over plain http
  (`server/bot-link/protocol.ts:132`).
- v0.1.197: whether a personal Cloud can have guest sessions. `single`
  does not check guests there (`server/index.ts:3845`).
- v0.1.197: `dial.ts` and `link-files.ts` were read as diffs and in the
  cited parts, not completely. No test of the reference was run.
- v0.1.198: whether any app screen sets the grant file
  `bot-link-commands.json` on a server or a Cloud. No code in `server/`,
  `shared/` or `electron/` calls its `set`. `src/` was not searched for it.
  Answered in batch 26: since `0065274935` the route `PUT /api/bot-link/commands` calls it,
  and the desktop's Settings reaches it through main (see "Changes up to `3597bf62b6`", part 1).
- v0.1.198: whether a person can reach the switch with `kind` from the app.
  `git grep` of `api/bot-link` in `electron/` and `src/` finds only the
  pairing of a computer with its Cloud (`electron/bot-link-main.mjs:23`).
- v0.1.198: whether the terminal sign-in of the CLI makes a
  session that `hasOtherPeople` counts (`server/sessions.ts:464-467`). If
  so, the speaker labels turn on for the owner's own script token.
- v0.1.198: whether a backup carries `bot-link-commands.json` or
  `bot-link.json`. `server/workspace-backup-policy.ts` names neither, and
  how it picks files was not read again.
- v0.1.198: how `bot-link-rooms.ts` writes the stand-in line `relayed`, and
  which line `lastLine` reads in a room with a far member
  (`server/index.ts:1403`). Read from the diff only.
- v0.1.198: no test of the reference was run.
- Batch 25: a second bot when `POST /api/places/<key>/bots` passes its
  90 s limit after the server made the bot (`place-proxy.ts:41`,
  `:434-444`). The check that `POST /api/bots` has no request id was a
  grep of `server/routes/bots-create.ts` only. Whether the page tries
  again (`src/lib/place-chat.ts:106`) was not read (UI).
- Batch 25: a crash of the server between the pairing on My Cloud and its
  own `turnOn` (`routes/bot-link.ts:233-246`). My Cloud then keeps an
  acceptor entry with no dialer. A new pairing of the same server
  replaces the entry and revokes its old session (`:363-366`), but no
  test runs the crash.
- Batch 25: the main code of the app that brokers the pairing
  (`electron/server-cloud-links.mjs`, `electron/own-server-links.mjs`) and
  the tests `server/bot-link/link-dial.test.ts` (read by the test names
  only) and `server/bot-link-servers.e2e.test.ts` (read in the diff only).
- Batch 25: whether the app tells each server when a link to it ends
  (`DELETE /api/bot-link/pair?computer=`). The server side keeps nothing
  to tell it later (`routes/bot-link.ts:160-177`).
- Batch 26: the sentence that the Settings row shows before a grant turns
  on, and whether the page of My Cloud (not the desktop) offers the same
  switches. The page (`src/`) was not read. The server route takes a
  `PUT` of the owner's own sign-in from any page
  (`server/routes/bot-link.ts:226-231`).
- Batch 26: whether a grant on My Cloud for a server goes when the
  server ends its link while My Cloud sleeps. The grant goes with the
  acceptor entry (`server/host/bot-link-host.ts:155`), and that entry
  stays until My Cloud is told or 30 days pass (`protocol.ts:38`). The
  server has deleted its token, so no work comes over that entry. No test
  runs this case.
- Batch 26: what `fc917b752e` does to the remote teammate in full
  (section 3.4). Only `server/host/outside-lineage.ts` was read, as a
  diff; the index wiring of the new deps was not read.
- Batch 26: no test of the reference was run.
