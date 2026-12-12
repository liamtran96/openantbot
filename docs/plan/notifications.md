# Plan: Notifications

The proposals from the research file
[`../research/features/notifications.md`](../research/features/notifications.md)
(batch 7, reference commit `96ff84455`). Batch 24 adds the section "Batch
24: the changes up to `741b0e8684` (after v0.1.198)". Batch 25 adds the
section "Batch 25: the changes up to `551b3a887f` (v0.1.199 and after)". Batch 26 adds the section "Batch 26: the changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", with P1868. The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 10, 11, 12, 13 and 15, and a new step for notifications after
  step 14 (P314).
- **State:** all open.
- **Update of 2026-12-05:** updated to commit `26a102f16`, the tag v0.1.195.
  Only the changes of `eb9059671..26a102f16` are read. The research file
  has the section "Changes up to `26a102f16` (v0.1.195)". The range gives
  no new proposal for this file.
- **The main finding:** a notification is a short record that a bot made for
  the person: a kind (15 kinds), the bot, the exact thread, a title and a
  body. About 20 makers build one, and the central `notify()` drops a "done"
  of a quiet turn, writes the feed row and sends the frame to the windows.
  The off switch is in one builder only, the feed write is outside any
  transaction with its event, and two of the three quiet rules are in memory
  only (`packages/phone-protocol/src/notification.ts:3-37`;
  `server/notify.ts:59`; `server/index.ts:4897-4904`).

## Proposals

- **P314 (plan, new step after 14). A step "Notifications and the unread
  badge".** It holds the type and the kinds in `bot-protocol`, the policy and
  the feed in `bot-core`, the banner and the tray in `bot-desktop`. Its parts
  land in earlier steps: the approval maker in step 10, the unread fields of
  a thread in step 11, the helper bot's two tools in step 12, the wait and
  routine makers in step 15.
  - Why: part 50 has no step. The quiet rule reads who opened a thread
    (steps 12 and 14). The held "done" reads which threads wait for
    teammates (steps 13 and 14).
  - Source: `server/notify.ts:79-88`; `server/index.ts:4898`;
    `server/done-notice.ts:14-33`.
- **P315 (decision). One notification policy function in `bot-core`.** An
  enum of kinds, and a `match` with no wildcard for each table (title, lean,
  tray look, exemption). The off switch is a type rule that a maker cannot
  skip. `spend` has a typed exemption.
  - **Problem in the reference:** The off switch of a bot is read only in
    one builder, from a field of the bot record. The outside-write approval
    gives only `{id, name}`, so it notifies the person also for a bot with
    notifications off (`server/notify.ts:59`;
    `server/host/outside-writes.ts:52`). The release problem: none; this is
    a judgment call.
  - Why: better than the reference. It spreads the policy over about 10
    places. "Notifications off for a bot" is checked in one builder only, and
    the outside-write approval passes `{id, name}`, so it skips the check.
  - Source: `server/notify.ts:59`; `server/host/outside-writes.ts:52`;
    `server/index.ts:4897-4904`; the helper bot's table of kinds, lines 17-36
    (research section 3.16).
- **P316 (decision, or the step of P314). The feed row and its event in one
  transaction.** A failed write is a typed error, not a log line. Never
  delete an unread row to keep the cap. Delete only read rows past the cap.
  - Why: our rule in `AGENTS.md`. The reference keeps the newest 500 rows and
    deletes older rows in the insert, unread rows too. A failed feed write is
    logged, and the frame still goes out.
  - Source: `server/message-db.ts:294-303`, `:305-314`.
- **P317 (plan, step 11). The unread mark is saved with its cause.** The
  turn-end unread mark is saved in the same transaction as
  `turn.completed`. Read-on-open writes the thread and its feed rows in one
  transaction.
  - Why: the reference saves a turn-end `unread: true` up to one second
    later, so a crash can lose it. Read-on-open patches the thread in
    `bots.json`, then marks its feed rows in SQLite, with no shared
    transaction.
  - Source: `server/registry-save.ts:48-64` (`:86-102` at `68e42e6e61`); `server/store.ts:2008-2028`;
    `server/routes/bot-settings.ts:190-192`.
- **P318 (plan, step 13). The quiet rules are in the store.** The "done" hold
  (`owed`), the quiet-turn marks and the internal-turn marks are in the
  runtime's store, not in memory.
  - Why: the held "done" is a `Set` in memory, so a restart loses it ("state
    lost at a restart").
  - Source: `server/done-notice.ts:15`; `server/index.ts:4898`, `:7519-7522`.
- **P319 (decision, extends D17). Each notification has a key from its
  maker.** For example (thread, request id) or (wait id, status). The store
  refuses a second row with that key.
  - Why: it replaces a `Map` in memory and a scan of the messages. A repeated
    request in the reference posted a second card and notification (fixed in
    v0.1.180, commit `e68308207`).
  - Source: `server/index.ts:6432`; `server/wait-host.ts:123-124`.
- **P320 (decision, beside D20). An app event enum, separate from the turn
  events.** `notification.created` and `notifications.read`. Every read path
  sends `notifications.read`.
  - Why: in the reference "mark one" and "mark all" send no frame, so a
    second window stays old until it loads the list again.
  - Source: `server/routes/notifications.ts:57-66`; ours
    `crates/bot-protocol/src/event.rs:9-30`.
- **P321 (note under D10). The banner and its click are in Rust.** Show the
  banner and route its click from Rust (`tauri-plugin-notification`,
  `docs/comparison.md:154`). The Tauri API for the badge and the click is not
  verified.
  - Why: the reference moved its banner to the main process after a banner
    of the page lost its click.
  - Source: `electron/desktop-notifications.mjs:1-4`.
- **P322 (plan, step 15). The brief records a row as notified only when it
  notified.**
  - Why: today a retry with `notify: false` records the row, and its
    notification is lost.
  - Source: `server/host/brief.ts:383-384`, `:586-589`.
- **P323 (plan, step 12). The helper bot's tools return a typed refusal.**
  - Why: the reference route picks 403 or 400 from the first words of the
    error text.
  - Source: the helper bot's notification route, lines 42-43 (research
    section 3.16).
- **P324 (plan, step of P314). The read command takes the thread.** The
  window's read command takes the thread, not the bot flag, and returns a
  typed error.
  - Why: today `select` sends a read when `bot.unread` is set, and the unread
    thread can be another one. The window drops the errors of a read and
    shows the thread as read.
  - Source: `src/state/store.tsx:2544-2545`, `:3013`;
    `src/state/read-visible.ts:11`.
- **P325 (plan). New rows in "The problems of the reference, and the
  proposals" of [`README.md`](README.md).** The same work done two times, or
  lost: P316, P318, P319, P322. State lost at a restart: P317, P318. "Busy"
  and races between bots: P320. The left-over `/api/today` route is not
  ported.
  - Why: the table links each problem to the proposals that answer it.
  - Source: `server/index.ts:12040`; `docs/research/changelog.md` section 5.

## Proposals from the update to v0.1.187

The research file has the section "Changes up to `238f2c67e` (v0.1.187)".
The main session gives the P-numbers.

- **P904 (plan, step 11 and the step of P314, changes P324). A conversation
  that the window restores by itself stays unread.** Follow the reference
  of v0.1.182 (commits `625740715`, `f69dd4b78`, `835319212`, in v0.1.186).
  The read command of P324 takes a reason. A switch that the window makes
  by itself at start sends the reason "shown by itself", and `bot-core` then
  does not read the thread or its feed rows. The window keeps the restored
  conversation unread until the person opens or writes in a conversation.
  - Why: a reload or a start showed the last conversation again, and the
    window read its replies, also when the person did not choose to look at
    them. P324 has the read command, but no reason for a read that the
    person did not ask for.
  - The reference keeps the restored set in the memory of each page
    (`restoredUnread`, `src/state/read-visible.ts:24-27`, `:93-98`). The
    server skips the read for `seen=0` (`server/routes/tasks.ts:256-257`,
    test `server/notification-read.e2e.test.ts:43-48`).
  - Source: `src/state/read-visible.ts:33-41`, `:67-75`, `:123`, `:155`
    (at `238f2c67e`).
- **P905 (choice, no step: "Gaps that have no step" of
  [`README.md`](README.md); the step of P314 if the author builds it). Phone
  push.** The reference wakes a closed phone app for 4 kinds (`approval`,
  `question`, `sign-in`, `done`) through a hosted relay (Apple push, and
  Firebase on Android). It is on by default, with `features.phonePush` and
  `OMB_PHONE_PUSH` as the kill switch for an operator. After v0.1.186 it
  sends the push of a bot on its own Android channel when the phone lists
  that bot. We have no phone app and no relay. The author chooses:
  - a. No phone push now. Record it as a gap with no step. The notification
    policy of P315 keeps a kind list that a later push can read.
  - b. A later step after the step of P314: a module in `bot-core` that
    offers each notification to the paired phones, with the limits of the
    reference (one push for each phone, kind and conversation in 10 s; 60
    an hour, `done` at most 40; nothing older than 10 minutes; no body,
    only the bot name as the title). The flag and its variable use the one
    parser of P556.
  - Why: the reference has a full path with a hosted relay, and our plan
    has no step and no phone app. The research file read it for the first
    time in this update.
  - Source: `packages/phone-protocol/src/phone-push.ts:41-42`;
    `server/phone-push.ts:51-65`, `:78-82`, `:450`, `:487-490`;
    `server/index.ts:4692`; `cloudflare/control-plane/src/push.ts:202-206`
    (at `238f2c67e`). The document still says "Android does not have push
    yet" (`docs/phone-push.md:13-14`).
  - **Changed by v0.1.190:** the choice stays open, but option b is not
    complete. A phone can now mute single bots, and the server sends that
    phone no alert push for them (`server/phone-push.ts:378`, `:446`; see
    P1076 and P1077). The sources moved: `server/phone-push.ts:450` is now
    `:457`, `:487-490` is now `:498-503`, `:78-82` is now `:79-83`, and
    `cloudflare/control-plane/src/push.ts:202-206` is now `:255-259` (at
    `54a74441f`). The document still says "Android does not have push yet"
    (`docs/phone-push.md:13-14`, `:476`), and it also says that a mute works
    "on both platforms" (`:366`).

## Proposals from the changes up to `fa1a92378` (after v0.1.187)

The research file has the section "Changes up to `fa1a92378` (after
v0.1.187)". Each line number below is at `fa1a92378`. v0.1.188 has no tag
and no release yet. The main session gives the P-numbers.

- **P934 (plan, the step of P314, with P316). "Clear all" of the feed.**
  Follow the reference after v0.1.187 (commits `8b02e5d87`, `8fdc6d018`).
  - What the reference does: a button "Clear all" in the tray sends
    `POST /api/notifications/clear?before=<ms>`. The server clears the rows
    of the caller's own list with `at < before`, or all of them with no
    `before` (`server/routes/notifications.ts:68-75`). With one owner it
    deletes the rows. On a Team Cloud it hides them from that person only,
    with the JSON column `cleared_by` (`server/message-db.ts:112`,
    `:316-320`, `:325`). The cutoff is the newest `at` of the tray plus 1,
    a time of the server, so a row that comes later stays
    (`src/components/NotificationsPanel.tsx:171`).
  - Our port: a command `ClearFeed { before }` in `bot-core` that takes
    the caller's list, and `bot-protocol` gets the command and its event.
    The cutoff is a time of the store, never the clock of the window.
  - **Problem in the reference:** a clear sends no frame
    (`server/routes/notifications.ts:68-75`), but read-on-open does
    (`:18-25`). So another window of the same person shows the cleared rows
    until it loads the list again. No theme of `changelog.md` section 5 has
    this problem, so this is a judgment call.
  - Option a: follow the reference. The clear has no event.
  - Option b: the clear writes its rows and the event `FeedCleared {
    before }` in one transaction (our rule in `AGENTS.md`, as P316 does for
    the insert), and each window of that person removes the rows.
  - Two smaller points, each a judgment call:
    - "Clear all" clears all rows of the tray, also when the bot filter
      shows one bot (`src/components/NotificationsPanel.tsx:168`, not the
      filtered `visible` of `:140`). Option: follow the reference, or clear
      only the rows of the bot shown.
    - A bad `before` gets 400 with a plain string
      (`server/routes/notifications.ts:71`), not a `userError` as the 404 of
      `:78`. Our command returns a typed refusal.
  - Test: compare `server/routes/notifications.test.ts:74-84`, `:134-144`
    and `src/state/store.test.ts:3337-3346`, with the fake driver and the
    in-memory store: a clear with and without `before`, a clear of one
    person on a team, and a row that comes after the cutoff.
- **P935 (plan, the step of P314, with P934). The Undo of "Clear all".**
  - What the reference does: the window removes the rows at once, shows
    "Notifications cleared" with "Undo" for 6,000 ms
    (`src/components/UndoToast.tsx:7`), and sends the clear only when the
    toast ends, when the tray unmounts, or before a second clear
    (`src/components/NotificationsPanel.tsx:123-134`, `:170`). "Undo" only
    forgets the waiting cutoff and puts the rows back in the window
    (`:176-179`). The server never sees a clear that was undone.
  - **Problem in the reference:** the clear waits only in the memory of the
    window. A reload or a close of the window in the 6 s may not run the
    cleanup of the tray (`src/components/NotificationsPanel.tsx:131-134`),
    so the clear is lost and the rows come back at the next load. This
    comes from a read of the code. No test covers it. The theme is "The
    same work done or delivered two times, or lost" of `changelog.md`
    section 5: here a clear of the person is lost.
  - Option a: follow the reference. The window holds the clear for 6 s.
  - Option b: `bot-core` clears at once and keeps a mark (the time of the
    clear for each person), and "Undo" is a second command `RestoreFeed {
    before }` that removes the mark. Each command writes its rows and its
    event in one transaction. The cap of P316 then deletes rows that are
    cleared and read first. This costs one more command and one more
    column.
  - Source: `src/components/NotificationsPanel.tsx:123-134`, `:167-181`;
    `src/state/notification-feed.ts:25-30`, `:41-44`.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The research file has the section "Changes up to `54a74441f` (v0.1.190)".
Each line number below is at `54a74441f`. The commits of the section
"Changes up to `fa1a92378`" ship in this release too, so P934 and P935
now follow released behaviour. The main session gives the P-numbers.

- **P1078 (plan, the step of P314, with P319). A wait whose follow-up never
  started tells the person with a notification.**
  - **Problem in the reference:** a wait fires. The person gets the `wait`
    notification and its banner (`server/wait-host.ts:148`). Then the
    follow-up does not start in 5 tries, 60 s apart (`server/waits.ts:29`,
    `:425-428`). The server posts "{label}: its follow-up could not be
    started, so the work did not run." (`server/waits.ts:503-507`,
    `src/locales/en.json:10729`). That notice only marks the thread unread
    (`server/wait-host.ts:146`). It sends no notification, because only
    `"fired"` notifies (`:148`). So the person saw "done" on a banner, and
    sees the failure only when they open the thread. A closed phone app
    gets neither, because `wait` is not a kind of phone push
    (`packages/phone-protocol/src/phone-push.ts:44`). The nearest theme of
    `changelog.md` section 5 is "The same work done or delivered two times,
    or lost" (the follow-up retry came in v0.1.190). No release note names
    the silent notice, so this is a judgment call.
  - What the reference does: it posts one notice for each wait id and
    status. The lost follow-up reuses the status `"stopped"`, so it gets
    its own notice (`server/waits.ts:503-504`). The key of P319 (wait id,
    status) keeps this working.
  - Options:
    - a. Follow the reference. The second notice marks the thread unread
      and sends nothing.
    - b. The policy of P315 sends a notification for a `stopped` notice
      that comes after a `fired` notice of the same wait. Its body is the
      text of the notice. It uses the key (wait id, `stopped`) of P319.
    - c. Start the follow-up before the "fired" notice, so that the person
      gets one notice with the real result. The automations plan may hold
      this option for step 15 (the readers of this release raised it for
      that file). With c, b is needed only for a follow-up that fails
      later.
  - Why: the person acts on the banner. A banner that says "done" for work
    that did not run, with no banner for the correction, misleads the
    person.
- **P1076 (choice, for P905 option b). A phone registration that leaves out
  a field keeps the stored choice.**
  - **Problem in the reference:** each registration replaces the record of
    the device. An absent `mutedBots` clears the mutes
    (`server/phone-push.ts:321`). An absent `kinds` turns on all four kinds
    again (`:319`). An absent `botChannels` clears the channels of the bots
    (`:320`). The test "sends no push for a bot muted on that phone" in
    `server/phone-push.test.ts` checks the clear. So a phone app version
    or a code path that leaves out a field turns on again the alerts that
    the person turned off. No theme of `changelog.md` section 5 names this,
    so this is a judgment call.
  - Options:
    - a. Follow the reference: the registration is a full replacement.
    - b. Each choice of the phone is its own command, for example
      `SetPhoneMutes { phone, bots }`, apart from `RegisterPhone`. An absent
      field changes nothing. The command writes the set and its event in
      one transaction.
  - Why: a person who mutes a bot expects it to stay muted until they
    change it.
- **P1077 (plan, for P905 option b). Mute single bots for each paired
  phone.** Follows the reference (`38cefc094`, `b02bf13a5`).
  - What the reference does: a phone sends `mutedBots`, at most 200 bot
    ids (`packages/phone-protocol/src/phone-push.ts:38-39`, `:60-62`). The
    server sends that phone no alert push for those bots
    (`server/phone-push.ts:378`). Other phones of the same person still get
    it. A mute drops the waiting pushes of the bot at once (`:327`). Each
    attempt checks the mute again (`:446`). After a new registration with
    the relay, which is an `await`, the server reads the device again
    before it sends (`:461-469`).
  - Our port: a set of muted bot ids for each paired phone, in the store
    of `bot-core`. The mute command deletes the waiting pushes of those
    bots in the same transaction. The attempt reads the device and its
    mutes from the store right before each send, also after each `await`.
  - Why: the re-read fixes a race of "Busy" and races between bots in
    v0.1.190. Before, a phone that the person removed, or a bot that the
    person muted, during the `await` still got the push. The drop at mute
    answers "The same work done or delivered two times, or lost": an old
    push does not arrive after a mute.
- **P1079 (plan, for P905 option b, only if we run our own relay). The push
  rate limit takes all its windows in one transaction, or none.** Follows
  the reference (`e0aea1b31`).
  - What the reference does: `takeLimits` takes one from each window in one
    SQL statement, with `WHERE NOT EXISTS` (a full window) and `ON CONFLICT
    DO UPDATE`. It gives `true` only when each window took one
    (`cloudflare/control-plane/src/push.ts:360-396`). Before, it read the
    windows and then wrote them, so two requests at the same time could
    both pass the read.
  - Our port: the same check and write in one SQLite transaction.
  - Why: it fixes a race of "Busy" and races between bots. With a hosted
    relay of another party, this proposal is not needed.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the section "Changes up to `eb9059671` (v0.1.193)".
Each line number below is at `eb9059671`. The research file stops at
`54a74441f`, so the commits from `54a74441f` to `b73c43d5e` are not read
for these proposals. P1244 and P1247 are shared with
`automations.md`, and P1247 and P1250 with `question-cards.md`: one
proposal, written in each plan file.

- **P1250 (decision, the step of P314, with P318). What rests on the person
  is computed from the store at each read.** `bot-core` computes the
  "waits on the person" state of a thread from its stored cards and routine
  questions, with the 7-day window in the query. No map in memory keeps an
  old wait and applies it again.
  - **Problem in the reference:** the map `resting` is in memory
    (`server/host/person-waits.ts:54`). Each change of a bot applied each
    wait of the map again, with no check of the window. So a card older
    than 7 days marked its bot "waiting on the user" after each turn until
    a restart (commit message of `d0bc0b7d8f`). v0.1.193 checks the window
    again in two places (`:59`, `:150-154`, `:171`). The theme of
    `changelog.md` section 5 is "A turn or a wait that does not end"
    (v0.1.153: work waiting on you "closes after three, instead of waiting
    forever"). The release note of v0.1.193 says: "a question card left for
    over a week no longer keeps its bot marked as waiting on you". The fault
    was in each tag before v0.1.193 that has the window. Nobody checked the
    first tag.
  - Option a: follow the reference. A map in memory, and a check of the
    window at each read and at each change of a bot.
  - Option b: no map. One function of `bot-core` reads the store, and the
    window is a condition of its query. The activity of a thread is the
    result of that function, so no second copy can stay old.
  - Test: with a fake clock, a card older than 7 days does not mark its
    bot after a later turn, with no restart.
  - Same subject as P1250 in `question-cards.md`.
- **P1247 (plan, the step of P314 with step 15). A routine question waits on
  the person.** Follows the reference (`19fe17442e`, `3e1006ec6d`).
  - What the reference does: a report line that ends on "NEEDS INPUT:"
    rests on the person like a card (`server/host/person-waits.ts:30-49`,
    `:62-70`). It ends when the person writes, or when a later report of
    the same routine asks nothing (`:42-46`). A partial index finds these
    lines at start (`server/message-db.ts:28`, `:77`, `:558-563`). The
    report maker sends the one `question` notification
    (`server/automation-reports.ts:284`), and `person-waits` sends none
    (`person-waits.ts:128-132`). A turn that ends in that chat sends no
    `done` (`server/index.ts:6740`).
  - Our port: the function of P1250 also returns a routine question. The
    report maker gives the notification its key (P319: the run id and
    "question"). Two tests: a later plain report of the same routine ends
    the wait, and a report of another routine does not.
  - Why: `19fe17442e` first left an old question after a later plain run.
    `3e1006ec6d` fixed it on the same day (2026-12-02), so no tag has the
    fault. The second test keeps that case.
  - Same subject as P1247 in `automations.md` and P1247 in `question-cards.md`. Those two also close the wait when a later run is quiet, which the reference does not do.
- **P1244 (plan, step 15). The mark "posted" of a routine run is saved with
  the run.** When a run posts into a room or another thread, `bot-core`
  saves the mark ("posted" or "kept") in the row of the run, in the
  transaction of the post.
  - **Problem in the reference:** the marks are a `Map` in memory
    (`server/automation-reports.ts:134`). From a read of the code, with no
    test: a restart between the room post and the end of the run loses
    the mark. If the run continues after the restart and ends with no
    second room post, the closing reply can post a second copy and a
    `done` (`:176-180`, `:284`). The run record and its `report.state` are saved
    (`server/routines.ts:560-562`), but the mark is not in it. The themes
    of `changelog.md` section 5 are "The same work done or delivered two
    times" (v0.1.193: "a run that posts into a room or another thread no
    longer repeats it in the bot's chat") and "State lost at a restart"
    (v0.1.165: "a crash restarts cleanly and interrupted turns run again").
  - Option a: follow the reference. The mark is in memory.
  - Option b: the mark is a column of the run, written in the transaction
    of the post. `read` reads it from the store.
  - Why the order of the reference matters: `fc2b726eba` read the run
    after the `await` of the post, and `3d311f3d8b` moved the read before
    it (`server/index.ts:13655`, `:13708`). In option b the post and the
    mark are one transaction, so no `await` can come between them.
  - Same subject as P1244 in `automations.md`.
- **P1251 (plan, step 15). A report that waits for a busy chat still reaches
  the person.** When the chat of a waiting report is archived or closed,
  the report goes where a report with no chat goes: one `done` on the run's
  own thread.
  - **Problem in the reference:** `c08ab31bbb` makes `destination` give
    `null` for an archived or closed chat (`server/automation-reports.ts:142`).
    At the run end that sends a `done` on the run's own thread
    (`:381-385`). But a report that already waits for a busy chat (`:248`)
    then writes no line and sends no notification (`:243-246`). From a read
    of the code, with no test. The theme of `changelog.md` section 5 is
    "The same work done or delivered two times, or lost" (v0.1.186: "a
    result the store couldn't save is kept and retried.").
  - Option a: follow the reference. The report goes away.
  - Option b: the flush uses the same branch as the run end. It sends a
    `done` on the run's own thread. The run record says "quiet" only when
    the reply was quiet.
  - The subject is the report chat of an automation: see also P1248 in `automations.md`.
- **P1252 (decision, the step of P314). One rule for "the person wrote this
  line".** The end of a wait and the reminder at the end of a turn use the
  same function.
  - **Problem in the reference:** two rules. `personWrote` leaves out a
    line with `via: "api"` and an `automated` line
    (`shared/person-wait.ts:64-65`). `spokenSince` keeps them
    (`server/host/person-waits.ts:184`). From a read of the code, with no
    test: a Bot API message (`server/bot-api-host.ts:183`) comes after a
    routine question. It does not end the wait. Its turn ends with a
    `question` notification, not with `done`, and the body is the bot's
    reply (`person-waits.ts:185`). No theme of `changelog.md` section 5 names this, so
    this is a judgment call.
  - Option a: follow the reference.
  - Option b: one function in `bot-core` decides who wrote a line. Both
    rules call it.
- **P1253 (plan, step 15). Each kind of "Needs you" item has an end rule,
  with a test.** Follows the fix of the reference (`398538b44c`).
  - What the reference does: an item "{app} needs reconnect" ends when a
    later call of that app worked. The search word is the first 4 letters
    of the app (`server/today.ts:74`, `:326`). The brief reads these items
    (`server/host/brief.ts:265-266`), and each morning run notifies when an
    item is there (`:361-362`, `:382`).
  - **Problem in the reference:** before `398538b44c`, an app with a name of
    two words never matched. The commit message says that its item stayed
    in Today and the brief "forever". So each morning the brief notified
    the person about an app that worked. The theme of `changelog.md`
    section 5 is "A turn or a wait that does not end". The release note of
    v0.1.193 says: "a reconnected app with a two-word name clears from
    Today once it works again".
  - Our port: each kind of item has a typed end rule. A test for each kind
    makes an item and then ends it. For a connected app, the rule compares
    the app id of the call, not a part of its name.
  - A smaller point, a judgment call: the morning rule notifies when any
    item is there (`brief.ts:382`). This includes an item that the person
    saw on an earlier morning. Option: notify in the morning only when an item is
    new since the last morning.

## New facts for existing proposals (v0.1.193)

- **P315 (one policy function).** The rule "no second notification" now
  has one more place: `person-waits` sends nothing for a routine question,
  because the report maker sent it (`server/host/person-waits.ts:128-132`,
  `server/automation-reports.ts:284`). The report maker passes the whole
  bot to `buildNotification` (`server/index.ts:5546`), so the off switch
  of a bot holds.
- **P318 (quiet rules in the store).** Two more marks are in memory: the
  marks of a routine run (`server/automation-reports.ts:134`, P1244) and the
  map `resting` (`server/host/person-waits.ts:54`, P1250).
- **P319 (a key from each maker).** The lending lift of a check-back uses
  the key `check-back:<id>` (`server/host/cloud-lending-turns.ts:114`;
  `:115` at `68e42e6e61`), and
  an open card with the same key sends no second notification
  (`server/host/lending-lifts.ts:141-148`). This is the form of key that
  P319 proposes.
- **P322 (the brief records only what it notified).** v0.1.193 does not
  change `server/host/brief.ts` (`git diff --stat b73c43d5e eb9059671`).
  At `eb9059671` the record is at `:381-384` and the retry of `tick` at
  `:619` (P322 cites `:586-589` at `96ff84455`). The new morning repeat of P1253 is a separate case.
- **P325 (the table of problems).** New rows: "A turn or a wait that does
  not end": P1250, P1253. "The same work done or delivered two times, or
  lost": P1244, P1251. "State lost at a restart": P1244.
- **The lending lift (no proposal).** We have no lent computer, so the new
  check-back card of `19699b33f6` is a research fact only. It adds one
  source of `approval` notifications on a personal Cloud home
  (`server/host/cloud-lending-turns.ts:112-117`, `:148`; `:113-118`,
  `:149` at `68e42e6e61`,
  `server/host/lending-lifts.ts:162`).

## Corrections for our documents (v0.1.193)

- **P325 and point 16 of section 8 of the research file.** They say that
  the Today route is left over. At `eb9059671`, and also before v0.1.193,
  the module behind it is live: `needsYouNow` builds the "Needs you" items
  that the brief reads and notifies on (`server/today.ts:255-258`,
  `server/host/brief.ts:265-266`, `:361-362`, `server/index.ts:5549`).
  Only the route `/api/today` can be left over. The research file now has
  this correction. The correction is older than this range: a catch-up of
  `54a74441f` to `b73c43d5e` must check when the brief started to read
  the items.
- **The row "Automation report" of section 3.5 of the research file.** The
  lines `server/automation-reports.ts:260`, `:338` are now `:284`, `:385`.

## Facts from the update to `26a102f16` (v0.1.195)

The research file has the section "Changes up to `26a102f16` (v0.1.195)".
No commit of the range changes a maker, the feed or a quiet rule, so no
proposal changes and none is new.

- **The lines that the proposals above cite at `eb9059671`.** At
  `26a102f16`: the report maker with `routine: isScheduledRun(run)` is at
  `server/index.ts:5542-5543` (P315 cites `:5546`), the `webhooks` of the
  brief at `:5546` (cited `:5549`), the `done` gate at `:6732-6734` (cited
  `:6739-6741`), and the marks "posted" and "kept" at `:13654` and `:13707`
  (cited `:13655`, `:13708`). A Bot API line with `via: "api"` is at
  `server/bot-api-host.ts:241` (cited `:183`). The run record is at
  `server/routines.ts:559-561` (cited `:560-562`).
- **P318 and P322 (the saves).** The rollback of a failed save of
  `bots.json` is at `server/registry-save.ts:18-44` (cited `:16-25`). The
  saves that can wait are at `:57-73` (cited `:48-64`). Since v0.1.194 a
  change of one thread copies only that thread for the rollback
  (`947bc286c6`). The behaviour of P318 and P322 does not change.
- **The settings search (no proposal).** v0.1.195 adds two settings places
  for notifications and the words "test notification" and "allow
  notifications" (`shared/settings-places.ts:102-104`). The status and the
  test are in the window.

## Batch 23: the notes up to `68e42e6e61` (v0.1.198)

The research file has the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23". Each line number here is at `68e42e6e61`. No maker, no feed
route and no quiet rule changes, so no proposal changes and none is new.

- **P1078** (a wait whose follow-up never started): the lines of
  `server/wait-host.ts` do not move. Line 145 changes in place: the stored
  notice masks its parameters for the bot of the wait. The `wait`
  notification is still sent only for `"fired"` (`:148`).
- **P1620 of [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)**
  (a notification masks every saved value): it is the proposal for the
  "turn-failed" notification, which v0.1.198 masks for one bot only
  (`server/index.ts:7910`, `:8465`). Our notifications follow P1620.
- **P317, P318 and P322 (the saves).** The saves that can wait are at
  `server/registry-save.ts:86-102` (cited `:48-64` and `:57-73`), and the
  rollback of a failed save at `:33-37`. The wait is at most
  `SAVE_LATER_MAX_MS = 1_000` (`server/save-batch.ts:60`). A kill writes
  none of them (`:89-95`). The behaviour of the proposals does not change.
- **P319** (a key from each maker): the lending lift of a check-back keeps
  the key `check-back:<id>` (`server/host/cloud-lending-turns.ts:115`).

## Batch 24: the changes up to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line number here is at `741b0e8684`. No maker, no feed
route and no quiet rule changes. Phone push changes, so P905 gets new facts
and there is one new proposal, P1679.

- **P905 (phone push), option b:** a phone can now say that it is away
  (`PUT /api/push/presence`, `server/routes/phone-push.ts:45-68`;
  `cfb53c5be4`). Then its open stream no longer holds back its pushes
  (`server/index.ts:4568`). The offer still checks it in one line
  (`server/phone-push.ts:378`). Option b must now name this input too. See
  P1679.
- **P1077 (mute single bots):** the lines do not move. The mute check of
  the offer is `server/phone-push.ts:378`, of each attempt `:446`, and the
  check after the new registration `:465-467`. That last check reads the
  device and its mutes again, but not whether the phone is live or away.
- **P1076:** no change (`server/phone-push.ts:319-321` is the same).
- **The lines of the feed** (`server/message-db.ts`) moved. The table is in
  the research file, section "Changes up to `741b0e8684`", point 5.

### New proposal

- **P1679 (plan, for P905 option b). "Away" is one input of each push
  decision, and each paired phone may set it.**
  - **Problem in the reference:** until `cfb53c5be4` the server skipped the
    push for each phone with an open stream and never tried again. An
    iPhone keeps its stream open for about 25 s after it leaves the screen,
    and a suspended app longer. So each alert in that time was lost (from
    the commit message). The fix adds a flag that the phone sets on its
    open streams (`server/index.ts:4561`, `:4568`, `:12316`). Two gaps stay:
    - A phone with only the `client` scope cannot set the flag. Its call
      gets 403, because the route is not in the list of routes for
      `client` (`server/request-auth.ts:374-375`, `:596-602`, `:770-773`).
      A Team Cloud member and a pairing for chat only have only `client`
      (`server/cloud-team.ts:29`, `server/routes/share-computer.ts:97`).
      The end-to-end test pairs with `admin` and `client`
      (`server/phone-push.e2e.test.ts:85`), so it does not see this. From a
      read of the code, not run.
    - The flag is on the stream, in memory. The check after the new
      registration with the relay does not read it again
      (`server/phone-push.ts:465-467`).
    - Section 5 of `changelog.md`: "The same work done or delivered two
      times, or lost".
  - What: the core keeps one presence for each paired phone: `Present` or
    `Away`. A new stream of the phone sets `Present`. The phone command
    `SetPhoneAway { away }` sets it. It is a command of the phone for
    itself, so each scope that may register for push may call it. The
    offer of a push and each attempt read the presence, also after each
    `await`. A test pairs a phone with the lowest scope that can register
    for push and sends `SetPhoneAway`.
  - Why: the same scope rule for "register" and "away" stops the loss of
    pushes on a phone that can get them. One read of presence in each
    attempt stops a push to a phone that came back during an `await`.
  - Source: `server/routes/phone-push.ts:45-68`; `server/index.ts:4561`,
    `:4568`, `:12316`, `:14400`; `server/phone-push.ts:378`, `:449`,
    `:465-467`; `server/request-auth.ts:374-375`;
    `docs/phone-push.md:330-345`.

## Batch 25: the changes up to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line number here is at `551b3a887f`. No maker, no feed
route, no quiet rule and no phone push file changes in the range. The
"waiting-on-you" activity changes (`8dfc8b0f8d`, in v0.1.199), so P1250
gets new facts and there is one new proposal, P1748.

- **P1250 (what rests on the person is computed from the store):** the
  reference now has two sources of the one activity "waiting-on-you": an
  open card or routine question (`person-waits`), and a turn of the person
  that stopped because its AI is signed out (`sign-in-resume`,
  `server/host/sign-in-activity.ts`; `server/index.ts:6667`, `:8468`).
  To stop one source from clearing the activity of the other, it adds an
  owner set in memory (`ownedActivity`,
  `server/host/person-waits.ts:58`, `:85-91`) and two callbacks between
  the hosts (`heldElsewhere`, `:26`, `server/index.ts:4899`;
  `personWaiting`, `server/host/sign-in-resume.ts:88`,
  `server/index.ts:8624`). At start, `boot` builds the owner set again
  from the saved cards and sign-in waits (`person-waits.ts:171-183`).
  This makes option b of P1250 stronger: when the activity is the result
  of one function over all stored waits, no owner set and no callback
  between hosts is needed. The `resting` map is now at `:56`, `pastWindow`
  at `:62`, the loop at `:159` and `waiting()` at `:186-190`.
- **P1247 (a routine question waits on the person):** a patched report
  line of the routine now also ends the wait
  (`server/host/person-waits.ts:142`; `7b94f66a10`). The test of P1247
  that "a later plain report of the same routine ends the wait" also
  covers a report line that is changed, not only one that is added.
- **P1679 (away and the client scope):** still open.
  `PUT /api/push/presence` is still not in the routes of the `client`
  scope (`server/request-auth.ts:374-375`). The deny of a scope is now at
  `:772-775`. The field `away` of a stream is at `server/index.ts:4560`,
  the live rule at `:4567`, the route wiring at `:12315` and `away: false`
  at `:14381`. `server/phone-push.ts` and `server/routes/phone-push.ts` do
  not change, so their lines in P1679 stay.
- **P905, P1076, P1077:** no change. The phone push files have no diff in
  the range.
- **The switch with `seen=0`** is now at `server/routes/tasks.ts:307-308`.
  It does not change.

### New proposal

- **P1748 (plan, the step of P314, with P1250). A turn blocked by a
  signed-out engine is a stored wait on the person, of its own kind.**
  - **Problem in the reference:** until `8dfc8b0f8d` a turn of the person
    that stopped because every engine was signed out posted a sign-in
    notice but set the thread back to "idle". So the status looked like a
    thread with no work, and the person could miss the turn that must be
    resumed (from the commit message). The fix puts the same activity
    "waiting-on-you" on the thread, but the sign-in wait is not one of the
    waits that `person-waits` lists. `waiting()` returns cards and
    routine questions only (`server/host/person-waits.ts:186-190`), so the
    `needs-you` tab of the place inbox does not show a thread that waits
    on a sign-in (inference from the code; nobody ran it). And the two
    hosts must coordinate through an owner set in memory and two
    callbacks (`:58`, `:26`; `server/host/sign-in-resume.ts:85-91`,
    `:264-267`). Section 5 of `changelog.md`: "The same work done two
    times or lost".
  - What: `bot-core` stores a blocked turn of a person as a wait with the
    kind `SignIn { engine }`, next to the kinds `Card` and `RoutineAsk` of
    P1250 and P1247. The one function of P1250 returns it. The activity of
    the thread and the "Needs you" list both come from that function. A
    sign-in of the engine ends the wait in the transaction that starts
    the resumed turn.
  - Why: one stored list of waits gives one place for the status, the
    inbox and a later push rule. No host can clear a wait of another, and
    a restart needs no rebuild of an owner set.
  - Test: with the fake driver signed out, a turn of the person ends with
    the thread "waiting on you" and one `SignIn` wait in the list. A card
    answered in the same thread does not end it. A sign-in ends it, and a
    restart in between keeps it.
  - Source: `server/host/sign-in-activity.ts`;
    `server/host/person-waits.ts:26`, `:58`, `:85-91`, `:171-183`,
    `:186-190`; `server/host/sign-in-resume.ts:85-91`, `:190`, `:210`,
    `:264-267`; `server/index.ts:4899`, `:6667`, `:8468`, `:8624`.

## Batch 26: the changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". Each line number here is at `3597bf62b6`. No maker and no
feed route changes in the range. Phone push gets a switch for routine
reports, a paired phone gets its inbox, and Done now ends a routine
question (`c8201856b2`, in v0.1.200). This adds facts to P1076, P1077,
P1247 and P1679, and one new proposal, P1868.

- **P1076 (an absent field keeps the stored choice):** the new field
  `routineReports` follows the same full replacement. A registration with
  no `routineReports` turns the reports on again
  (`server/phone-push.ts:329`; the test, `server/phone-push.test.ts:276-279`).
  So the problem of P1076 now covers four fields: `kinds`, `botChannels`,
  `mutedBots` and `routineReports`. The reference lowers the risk with
  the readback: a phone sends the field only to a server whose answer
  lists it (`server/phone-push.ts:254`;
  `packages/phone-protocol/src/phone-push.ts:72`, `:92-94`). Option b of
  P1076 stays the better choice.
- **P1077 (mute single bots):** the mute check is now one function,
  `silenced`, for a muted bot and for a routine report
  (`server/phone-push.ts:174-175`). It is used at the offer (`:387`), at a
  registration to drop the waiting pushes (`:335`), before each attempt
  (`:455`) and after the registration again on a 404 of the relay
  (`:470-478`). The old lines `:327`, `:378`, `:446` and `:461-469` of
  P1077 are now these. If we build P1077, the same one function serves
  each switch of a phone.
- **P1247 (a routine question waits on the person):** Done in the inbox
  now ends a routine question. It takes `needsYou` off the report line and
  keeps the question (`server/host/place-inbox.ts:311-318`). A card, a
  sign-in, a password or an app to connect still needs its answer
  (`:316`; 409 at `server/routes/inbox.ts:42`). The row shows the
  question, kept in `automation.question`, or else the last paragraph of
  an older report (`server/host/person-waits.ts:37-38`, `:51`). Our port:
  a `DismissWait` command on a `RoutineAsk` wait ends it in the
  transaction that writes the change of the line and its event. A test:
  Done on a routine question ends the wait, and a restart does not bring
  it back. The routine side is in `docs/plan/automations.md`.
- **P1679 (away and the client scope):** still open.
  `PUT /api/push/presence` is still not in the routes of the `client`
  scope (`server/request-auth.ts:390-391`). The field `away` is at
  `server/index.ts:4580`, the live rule at `:4587`, the presence wiring at
  `:12296` and `away: false` at `:14347`. The offer of a push is at
  `server/phone-push.ts:376`.
- **P316 (the feed row and its event in one transaction):** the table
  `notification_log` is now made in its own module
  (`server/message-db-notification-schema.ts:5-26`, called at
  `server/message-db.ts:103`; `2a11ff3dfe`). The columns do not change.
- **P905 (phone push), a note for option b:** a phone paired to a Mac can
  now read and mark the inbox through the companion
  (`companion/src/routes.ts:288-291`). The server signs in that call as
  `loopback` (`server/request-auth.ts:862-870`), and the inbox gives such a
  call the viewer `owner` (`server/host/place-inbox.ts:63-66`). With Done
  on a routine question, a paired phone can now change a stored message.
  If we build a companion, the list of routes that a phone may call stays
  an explicit list, as in the reference, and each route that writes names
  the device in its event.

### New proposal

- **P1868 (plan, for P905 option b, with P315). A routine report is its own
  push kind, with the same meaning on the phone and on the desktop.**
  - Kind: better than the reference.
  - **Problem in the reference:** the phone and the desktop switches for
    routine reports mean different things. On the phone, a routine report
    is a `done` push with a mark, and the test of the `done` kind comes
    first (`server/phone-push.ts:384`, `:387`). So a phone can stop the
    reports and keep the chat replies, but it cannot get the reports
    without the chat replies. On the desktop, the switch "Scheduled
    report notifications" follows the "finished" switch until the person
    sets it, and can be on while "finished" is off (the research file,
    the section "Changes up to `238f2c67e`", the row of `4b2f021e6`). Also
    the mark is only on a `done` of a scheduled run
    (`server/notify.ts:76`; `server/index.ts:5532`, `:6722`), so the `done`
    of a run that the person started by hand counts as a chat reply. No
    theme of section 5 of `changelog.md` names this. This is a judgment
    call; the author can keep the reference.
  - What: the notification policy of P315 gives a scheduled routine report
    its own kind, `RoutineReport`, not `Done` with a mark. Each surface
    (a banner of the desktop, a later phone push) has one switch for each
    kind. A routine question stays a `Question`, and a failed run stays
    `RoutineFailed`.
  - Why: one meaning for each switch on each surface, and one test of the
    kind list instead of a kind test and a mark test.
  - Test: the policy function with the `Done` kind off and the
    `RoutineReport` kind on gives a report and no chat reply; with the
    reverse, it gives a chat reply and no report.
  - Source: `server/phone-push.ts:174-175`, `:384-387`;
    `server/notify.ts:76`; `server/index.ts:5532`, `:6722`;
    `packages/phone-protocol/src/phone-push.ts:70-73`.
