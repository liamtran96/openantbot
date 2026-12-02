# Plan: Notifications

The proposals from the research file
[`../research/features/notifications.md`](../research/features/notifications.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 10, 11, 12, 13 and 15, and a new step for notifications after
  step 14 (P314).
- **State:** all open.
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
  - Source: `server/registry-save.ts:48-64`; `server/store.ts:2008-2028`;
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
