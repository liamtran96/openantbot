# Plan: The desktop shell

The proposals from the research file
[`../research/features/desktop-shell.md`](../research/features/desktop-shell.md)
(batch 12, reference commit `42f86aefd`). The section "Update to `68e42e6e61` (v0.1.198), batch 23" adds facts at `68e42e6e61`. The section "Update to `741b0e8684` (after v0.1.198), batch 24" adds facts at `741b0e8684`. The section "Update to `551b3a887f` (v0.1.199 and after), batch 25" adds facts at `551b3a887f`. The section "Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26" adds facts at `3597bf62b6` and the proposals P1859 and P1860. The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project. Our desktop is Tauri 2 (`crates/bot-desktop`). Under
decision D10 the core runs in the same process as the window.

- **Steps:** P660, P661 and P665 go to step 7. P664 goes to step 6, and
  P666 to step 9. P663 (chat links) goes after step 11, and P662 (the tray)
  with the routines of step 15. P667 and P668 are later.
- **State:** all open. Decide P660 first, with P26: it says how the core
  recovers from a crash, and it blocks PR 7.3.
- **The main finding:** the reference runs its server as a child process of
  Electron. A supervisor restarts a crashed server at 1 s, 2 s and 4 s, then
  shows a native box (`electron/server-supervisor.mjs:11-14`, `:40-46`).
  The start can wait minutes with no message to the person, because each
  try has its own probe time and stop wait
  (`electron/server-boot-probe.mjs:5-7`, `electron/main.mjs:293`). Under D10
  our core runs in the process of the window, so most of the supervisor,
  the port search and the identity probe have no place.

## Proposals

Decide P660 first: it refines D10 and blocks PR 7.3 with P26.

### P660. Decide how the core recovers from a crash (before step 7, with P26)

- Kind: a decision. Option a is better than the reference. Option b follows
  the reference.
- **Problem in the reference:** the supervisor gives up after three tries,
  at 1 s, 2 s and 4 s, and shows a native box "The bot server stopped". Only
  a quit and a new start clear it (`electron/server-supervisor.mjs:11`,
  `:40-46`, `electron/main.mjs:327-333`). A child that does not stop blocks
  each new child (`electron/server-supervisor.mjs:57-58`,
  `electron/main.mjs:1183-1188`). The recovery is not tested on Windows: the
  only end-to-end fixture refuses win32 (`scripts/verify-server-recovery.mjs:222`).
  An interrupted turn is not sent again
  (`docs/verification/desktop-server-recovery.md:45`). The release problem:
  "State lost at a restart or a crash" ("recover the embedded server after a
  crash", v0.1.74, and v0.1.165).
- How the reference works:
  1. `watch(proc)` throws while a child is still owned
     (`electron/server-supervisor.mjs:70-71`).
  2. A new start is scheduled only when the child that exited was ready.
     A child that dies in its first start is not restarted by this path
     (`:82`, test `electron/server-supervisor.node-test.mjs:249-256`).
  3. The budget resets after 60 s of stable uptime (`:12`, `:77`).
  4. In an always-on home it waits 5 minutes and starts again with a full
     budget (`:14`, `:40-43`).
  5. A crash refuses the pending approval-mode requests of the desktop
     (`electron/main.mjs:1168`, `electron/approval-trusted-mode.cjs:365-371`).
- Option a (recommended): keep D10. The core runs in the process. P90
  catches a panic of one turn task and ends that turn as failed. The
  recovery of turns at the next start (changelog.md section 7,
  `server/runtime/runtime.ts:109-158`) takes the place of the supervisor.
  - Why: we remove the port search, the identity probe, the lease hand-off
    between parent and child, and the stuck-child case. These are the parts
    that failed in the release history.
  - Cost: a panic outside a turn task closes the window. The next start
    recovers the turns.
- Option b: follow the reference. The core runs as a child process (a Tauri
  sidecar). A Rust supervisor restarts it at 1, 2 and 4 s. It resets the
  budget after 60 s of stable uptime. It never starts a second child, and it
  shows a dialog at the end.
- Changes: D10 (add the cost of one process and the recovery rule), P26,
  PR 7.3.

### P661. A bounded start that the person can see (step 7)

- Kind: better than the reference.
- **Problem in the reference:** the start of the server can wait about 7
  minutes with no listening line. It can wait about 25 minutes when each
  child prints the line and never answers. The sum (inference from the
  constants): each try costs its probe time and at most the 9.5 s stop
  wait, so 6 x (60 s + 9.5 s) + 2 x 2.5 s = 422 s, and 6 x (240 s + 9.5 s)
  + 5 s = 1,502 s (`electron/server-boot-probe.mjs:5-7`,
  `electron/desktop-ports.mjs:2`, `electron/main.mjs:293`, `:1183-1209`).
  The splash leaves after 10 s (`electron/startup-screen.mjs:78`), and the
  person sees the error page only at the end. The restore of the
  organization, the start place and the updater wait behind the server
  (`electron/main.mjs:2962`, `:3024-3037`). The release problems: "A turn or
  a wait that does not end" (v0.1.15, v0.1.123) and "One slow or stuck part
  blocks all the others" (v0.1.114).
- What:
  1. The window opens at once with a "starting" state.
  2. The root builds the parts with one time limit for the whole start. P88
     gives each part its own limit.
  3. At the limit, the window shows which part did not start, with the path
     of the log.
  4. The window never waits for an optional part.
- Tauri part: the start state is a Tauri event after `Builder::setup`. No
  splash window is needed, because the UI loads from disk and needs no
  server.
- Changes: PR 7.3 and PR 7.5, with P88 and P89.

### P662. The tray and the close rules (later, with the routines of step 15)

- Kind: follows the reference. Judgment call for the step: before the
  routines, no work runs while the window is closed, so a hidden window has
  no use.
- What the reference does:
  1. On Windows a close of the main window hides it in the tray, when the
     shutdown has not started and a tray exists (`electron/main.mjs:1956-1961`).
  2. The tray has a fixed Windows GUID, so the notification-area setting
     stays after a restart (`electron/system-tray.mjs:3-6`). Its menu has
     Open and Quit. A click or a double-click opens the window (`:18-26`).
  3. On Linux the tray has only Open and Quit, and a close quits the app
     (`electron/main.mjs:44`). A lending indicator borrows the one tray icon
     (`electron/system-tray.mjs:33-58`).
  4. macOS has no tray and never quits on close.
  5. Before the start ends, an empty window set does not quit (issue #2028,
     `electron/window-all-closed.mjs:3-18`,
     `electron/window-all-closed.node-test.mjs:49`).
  6. A hidden start (at login, after a quiet update) runs with no window
     (`electron/main.mjs:2805`).
  7. A close of the splash on Windows hides the app. On other platforms it
     quits (`electron/startup-screen.mjs:47-52`).
- Tauri part: the `tray-icon` feature of `tauri`,
  `WindowEvent::CloseRequested`, `RunEvent::ExitRequested` and
  `api.prevent_exit()` (API names not verified).

### P663. Chat links with one typed parser (after step 11)

- Kind: better than the reference.
- **Problem in the reference:** the link is checked in two places: a prefix
  check in main and a strict parse in the page (`electron/chat-link.mjs:6-16`,
  `src/lib/thread-refs.ts:158-207`). A pending link has no time limit and no
  notice when the page never loads or never hydrates
  (`electron/main.mjs:196-215`, `src/hooks/use-external-chat-links.ts:16`).
  Each of the three holding places keeps one link only, so a newer link
  replaces an older one. Copy link gives no "Copied" and no error
  (`src/components/SidebarThreadRow.tsx:437-440`). The release problem: "A
  turn or a wait that does not end" (v0.1.15, v0.1.123), for the wait
  (inference). The two-place parse is a judgment call.
- What the reference does that we keep:
  - `openmausbot://thread/<id>?bot=<owner>` and `openmausbot://bot/<owner>`
    (`src/lib/thread-refs.ts:125-127`, `:186-207`).
  - The owner is strict: a named owner never falls through to the thread of
    another bot (`src/lib/thread-refs.ts:218-231`).
  - A link only navigates. It never sends, stops or makes anything
    (`electron/chat-link.mjs:1-3`).
  - A thread that is not loaded is asked from the server as an exact pair,
    and a 404 shows "That thread is no longer here."
    (`src/components/ThreadRefs.tsx:109-126`).
- What:
  1. One parser in Rust makes an enum
     `ChatLink { Thread { thread, owner }, Bot { owner } }` from the URL. It
     uses the rules of the reference: one encoding only, `bot` is the only
     query key, an id has 256 characters at most and no control characters
     (`src/lib/thread-refs.ts:119-123`).
  2. The window gets only a parsed link.
  3. A held link expires and shows a notice.
  4. Copy link shows "Copied" or an error.
- The scheme name needs a decision. It is the product name, and `AGENTS.md`
  forbids the name of the reference.
- Tauri part: `tauri-plugin-deep-link`, and the deep-link path of
  `tauri-plugin-single-instance` for Windows and Linux (license and API not
  checked).

### P664. A desktop file that cannot be read is never written over (step 6)

- Kind: better than the reference.
- **Problem in the reference:** a corrupt `environments.json`, or one of a
  newer version, reads as an empty list with no warning. The next save writes
  over it (`electron/environments-file.mjs:13-23`,
  `electron/environments.cjs:292-302`). A test pins this behaviour
  (`electron/environments.node-test.mjs:228-229`). The release problem: "A
  file written over after a failed read" (v0.1.103, v0.1.107, v0.1.151).
- What: the rule of changelog.md section 7 ("`save` takes a value that only
  a successful `load` can make") applies to each file of `bot-desktop` too.
  For data that only looks nice, such as the window size
  (`electron/window-state-file.mjs:11-17`), a failed read may give the
  default, but the code states that choice.
- Changes: step 6. Related: P22, P547.

### P665. Commands only for our own page (step 7, PR 7.4)

- Kind: follows the reference. It answers the release problem "A secret or
  an access right in the wrong place" ("Web pages no longer get owner
  access", v0.1.113).
- What the reference does:
  1. One preload gives the full bridge only to the local origin. Another
     origin gets only the `REMOTE_SAFE` keys (`electron/preload.cjs:65-66`,
     `:95-122`).
  2. A call that changes state from a remote page needs a real click
     (`electron/preload.cjs:175-216`).
  3. Main checks each sender again and fails closed until the local origin
     is known (`electron/local-origin.cjs:12-48`,
     `electron/environments.cjs:56-73`).
  4. A contract test keeps the bridge paths of two releases
     (`electron/bridge-contract.json`,
     `electron/preload-contract.node-test.mjs:29-40`).
- What: `capabilities/default.json` names the window `main` and no remote
  URL. A test checks that the capability file gives no command to a remote
  URL. When we add a command, we add it to a capability by name. Our window
  loads no remote page now, so this is a test and a rule, not new code.

### P666. Find the engine CLIs on the PATH of the login shell (step 9)

- Kind: follows the reference, with one change. Judgment call.
- **Problem in the reference:** the first call of `augmentedPath()` returns
  before the login-shell probe ends (`server/env-path.ts:118-125`). A CLI on
  a PATH that only the rc files make (nvm, for example) is not found at the
  first engine check (inference). The desktop has a second probe that keeps
  a failed result for the life of the process (`electron/shell-path.mjs:12-30`,
  inference). The release problem: none proven.
- What the reference does:
  1. The PATH order: folders that the app registered, `OMB_EXTRA_PATH`, the
     inherited PATH, the last login-shell PATH, known folders that exist,
     then the fallback folders of the app last, so the person's own copy
     wins (`server/env-path.ts:127-139`).
  2. The probe runs `$SHELL -l -i -c 'printf "__OMB_PATH__%s__OMB_END__"
     "$PATH"'`, detached. It kills the process group with SIGKILL after 5 s,
     reads at most 1 MiB, and uses the answer only after exit 0 with both
     markers (`server/env-path.ts:142-200`).
  3. It is skipped under tests, in sealed fixtures, on Windows, and when the
     home programs are not trusted (`:121`).
- What: one probe in `bot-engine`, the same as the reference. An engine
  check that does not find a CLI waits for the probe (at most 5 s) and looks
  again. A failed probe can run again.
- Note: `engine-process-lifecycle.md` read `server/env-path.ts` only from
  line 222. This probe is new research.

### P667. A list of host capabilities with the full key set (later)

- Kind: judgment call.
- What the reference does: it has no capability object. The plan
  `docs/superpowers/plans/2026-08-31-05-headless-harness.md` wanted a
  `HostAdapter` with `HostCapabilities`, but `server/host-adapter.ts` was
  never made. The server learns that it has a desktop only from a grant over
  the private utility-process port (`server/desktop-computer.ts:2-6`,
  `:26-47`). Screen preview and dictation have no server-side check
  (`README.md:380-387` is the only source).
- What: when we add computer control, `bot-core` gets a struct of
  capabilities with one field for each capability and no default value.
  `bot-desktop` and `bot-cli` each make it. A test lists all the fields, so
  a new capability cannot default to "supported" (the rule of the plan,
  `docs/superpowers/plans/2026-08-31-05-headless-harness.md:85`).

### P668. One restart policy for a server (later, if `bot-cli` gets a service)

- Kind: better than the reference.
- **Problem in the reference:** the systemd unit has `Restart=always` and
  `RestartSec=3` (`server/service-unit.ts:52-53`). `serve` has its own policy
  that stops after five crashes in a row (`server/restart.ts:9`, `:33-35`).
  systemd then starts it again each 3 s, so a crash loop never ends
  (inference). The release problem: "Memory and the number of processes"
  (v0.1.165, "EAGAIN"), by inference.
- What: if we write a service file, only one layer restarts. Either systemd
  with `StartLimitBurst`, or our own policy and `Restart=no`.

## New facts for open proposals

Each fact goes to the plan file of its proposal when the author decides it.

- **P87 (one shutdown), `docs/plan/composition-root.md`:** the reference
  stops the server with `proc.kill()` and a 9.5 s race, with no second
  signal and no tree kill (`electron/main.mjs:293`, `:342-358`). The
  computer-control driver and the companion stop at the same time, with
  2.5 s (`:3055`, `:3091-3097`). A second SIGINT forces the exit
  (`:3059-3067`). The lease is released at `will-quit` and at `exit`
  (`:3122`, `:3124`), and `release()` throws while a child still holds a
  child lease (`electron/data-dir-lease.mjs:739`).
- **P90 (catch a panic), `docs/plan/composition-root.md`:** after a crash the
  reference refuses the pending approval-mode requests of the desktop
  (`electron/approval-trusted-mode.cjs:365-371`). An interrupted turn is not
  sent again (`docs/verification/desktop-server-recovery.md:45`). Our panic
  handler can do the same: end the turn as failed and refuse its pending
  approvals.
- **P93 (one copy), `docs/plan/composition-root.md`:** the order in
  `second-instance` is: read the links in the command line first, then show
  the tray window, then the last focused window, then a new window
  (`electron/main.mjs:219-225`, `:250-263`, `electron/single-instance.mjs:1-9`).
  On Windows and Linux a chat link comes by this path.
- **P94 (updater rules), `docs/plan/composition-root.md`:**
  - The lock is also released before the relaunch of a Linux package
    install (`electron/updater.mjs:106-111`).
  - The AppImage patch writes the new file over the old one with an atomic
    rename, and waits for the old process to release the lease
    (`scripts/patch-appimage-updater.mjs:1-44`). `release.yml:426-515` does
    not run its smoke test.
  - After an elevated install the state can stay "installing", with only a
    message after 2 minutes (`electron/updater-coordinator.mjs:264-273`,
    `:291`).
  - Linux has no quiet install on quit (`electron/updater.mjs:33`,
    `:230-231`, `:240`).
- **P546 (the lease as a file lock), `docs/plan/environments-and-flags.md`:**
  the Windows liveness probes of the lease are synchronous `execFileSync`
  calls on the main process: `wmic` and `tasklist` with 5 s, PowerShell with
  15 s (`electron/data-dir-lease.mjs:165-167`, `:394`, `:417-420`, `:450`,
  `:459-462`). One probe can freeze the window for up to 15 s (inference).
- **The switch of environment, `docs/plan/environments-and-flags.md`:** the
  switch pauses the supervisor and resumes it in `finally`. `resume()` does
  not bring back a dropped restart (`electron/server-supervisor.mjs:104-114`).
  If no child is left, a revive tries at 1, 2 and 4 s and never forces a
  lease (`electron/environment-switch.mjs:89-105`). The readiness check of
  the switch is a stub, `probeReady: async () => "ready"`
  (`electron/main.mjs:1596`).
- **P41 (Windows process test), `docs/plan/README.md` notes:** the only
  end-to-end recovery fixture refuses win32
  (`scripts/verify-server-recovery.mjs:222`).

## Changes to `docs/decisions.md` after the author decides

1. D10: add the outcome of P660: how the core recovers from a crash, and the
   cost of one process. Reference: `electron/server-supervisor.mjs:11-14`,
   `:40-46`, `:57-58`, `:70-83`, `electron/main.mjs:327-333`.
2. Only if P663 is accepted: a new decision for the name of the link scheme,
   because of the naming rule of `AGENTS.md`. Reference:
   `electron/main.mjs:2851`, `electron-builder.yml:5-7`.

## Proposals from the changes up to `fa1a92378` (after v0.1.187)

The main session gives these proposals their P-numbers. Each line number
below is at `fa1a92378`. Each commit below is in the tag v0.1.190
(changed in v0.1.190: this line first said that no commit below was in a
release). The research file has the section "Changes up to `fa1a92378`
(after v0.1.187)".

- **P980 (step 7, PR 7.3 and PR 7.4, with P660 and P665). The window gets
  its rights from the core with no message that can be lost.**
  - Kind: follows the result of the reference, by D10.
  - **Problem in the reference:** main posts the mutation token to the
    server child at `spawn` (`electron/main.mjs:1154`). The child adds its
    listener only when its module has loaded (`server/index.ts:1472-1475`).
    So the token could be lost, and after an update the window showed the
    pairing screen for its own local server (message of `82b9c9d86`). The
    fix posts the token again when the child is ready
    (`electron/main.mjs:1174-1181`). No test covers it. An acknowledged
    handover came in `d1f469ec8` and went out in `2d8c4bc59`, and the
    reference keeps it open as a "possible follow-up". The fix is in the
    tag v0.1.190 (changed in v0.1.190: this line first said "in no
    release yet"). No row of `changelog.md` names it yet. It is near "The
    updater loops, sticks or breaks the window" (a blank window after an
    update, v0.1.137). This is a judgment call.
  - New fact (changed in v0.1.190, lines at `54a74441f`): the same race
    lost the computer grant. Then each bot on "This computer" failed with
    `serverError.computer.desktopOnly` (message of `845a68d28`). The fix
    posts the grant again at `ready` too (`electron/main.mjs:1181`), with a
    test that reads the source text of `main.mjs`
    (`electron/local-computer-grant.node-test.mjs:61-68`). The phone
    credential key goes to the same listener of the child
    (`server/index.ts:1474-1480`), but main still posts it only at `spawn`
    (`electron/main.mjs:788-796`, `:1157`). So the reference fixed the same
    race two times, one message at a time, and one message is still open
    (inference, no test). This makes option b stronger: one start message
    with all rights, and the parent waits for its answer.
  - What: under D10 the core is built in the process of the window before
    the window gets its first command. There is no token to send and no
    listener to wait for. PR 7.4 adds a test: the first command of the
    window after the start succeeds, with the fake driver.
  - If the core ever runs in a separate process (P668, or a server of
    `bot-cli`): option a follows the reference (post again when ready).
    Option b, better than the reference: the child answers each token, and
    the parent waits for the answer with a time limit, as `d1f469ec8` did
    (5 s, the outcome `owner-auth-unavailable`).
- **P981 (step 6, with P664). No write after a failed read, also from a task
  that no person starts.**
  - Kind: better than the reference.
  - **Problem in the reference:** a read error of `desktop-prefs.json`
    gives the defaults (`electron/desktop-prefs.mjs:97-101`), so a saved
    `analytics: false` reads as no choice for that launch. At each launch
    main sends the stage `started` (`electron/main.mjs:2804`). With no
    saved choice and a last version of 0.1.113 or later, the launch may
    send (`electron/launch-analytics.mjs:47-52`). It then asks for the
    install id (`:83-85`, `:110`), and `analyticsId()` saves the defaults
    and a new id over the file (`electron/desktop-prefs.mjs:127-134`). So
    a read error of one moment, such as a locked file, loses the choices of
    the file for good, with no person action. The local page can set the
    opt-out again from its own storage (`src/lib/analytics.ts:64-73`), but
    the launch stages before it loads still go out. Before `3ed8c1b0c`, a
    write at start after a failed read came only from the sync of the
    product-updates answer with a signed-in Cloud account
    (`electron/desktop-prefs.mjs:267-270`, `electron/updates-consent.mjs:156-160`).
    This comes from a read of the code. The test of a broken read uses a
    write that fails too (`electron/desktop-prefs.node-test.mjs:46-50`).
    The release problem: "A file written over after a failed read"
    (v0.1.103, v0.1.107, v0.1.151).
  - What: the rule of P664 covers each write, also a value made on first
    use. Such a value is made only after a successful load, or when the
    file does not exist. A test: a file that does not parse, then the call
    that makes the value, then the file has the same bytes.
- **P982 (later, only if the author adds usage analytics). Count use only
  with the rules of the reference.**
  - Kind: follows the reference. Our plan has no analytics (the row
    `analytics.md` of `docs/research/reference-features.md` is "not
    planned").
  - The rules (`3ed8c1b0c`):
    1. A build that is not packaged, a smoke test and CI send nothing, and
       each page reads the switch as off (`electron/launch-analytics.mjs:38-40`,
       `electron/desktop-prefs.mjs:226-233`).
    2. One random id for each install, made on first use, never the id of
       another feature. A switch off deletes it, and a switch on makes a new
       one (`electron/desktop-prefs.mjs:117-134`).
    3. Only the page of this computer gets the id
       (`electron/desktop-prefs.mjs:234-238`, `electron/preload.cjs:848-849`).
    4. A day counts only while a window is visible and not minimized, and
       at most once for each local day (`electron/desktop-active.mjs:20-41`).
  - **Problem in the reference:** no page of the desktop app sent an event,
    because posthog-js 1.415 drops a user agent with `bot/`, and the user
    agent of the app has `OpenMausBot/<version>` (`src/lib/analytics.ts:106-108`).
    The same filter was the only thing that kept the development runs
    silent (message of `3ed8c1b0c`). The fix adds a test with the real
    library and the real user agent
    (`src/lib/analytics.desktop-wire.test.ts:88-133`). No theme of
    `changelog.md` section 5 has this problem, so this is a judgment call.
  - What: if analytics comes, the silence of test runs is its own rule
    with its own test, and a test sends through the real library.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line number
below is at `54a74441f`. The research file has the section "Changes up to
`54a74441f` (v0.1.190)". The range also changes P980 (a new fact, above).

- **P1234 (the first step that adds a poll to the window, judgment call).
  One poll helper of the window that stops while the window is hidden.**
  - Kind: better than the reference. No problem of `changelog.md` section
    5 matches, so this is a judgment call. The author can keep the
    reference.
  - **Problem in the reference:** each poll of the window decides for
    itself if it runs while the window is hidden. The reference fixes them
    one at a time. In this range the Settings page of saved servers
    (`src/components/ConnectedWorkspacesSettings.tsx:46-55`), the server
    update row (`src/components/ServerUpdateRow.tsx:74-87`) and the phone
    button of the sidebar (`src/components/SidebarPhoneButton.tsx:139-148`)
    each got their own check of `visibilityState`. The notice queue moved
    from a poll each 1 s to a `MutationObserver`
    (`src/components/notice-dialogs.ts:44-82`). A shared clock came only
    now (`src/lib/shared-clock.ts`, commit `2f8dffd9b`).
  - What: `crates/bot-desktop/ui` gets one hook for a poll. It takes the
    interval and the read. It does not run while the window is hidden, and
    it reads one time when the window shows again. Each poll of the window
    uses it, and a lint or a review rule refuses a bare `setInterval` in a
    component.
  - Our window has no poll now. This is a rule for the first poll.

## Update to `68e42e6e61` (v0.1.198), batch 23

The facts are in the research file, section "Changes up to `68e42e6e61`
(v0.1.198), batch 23". Each line number here is at `68e42e6e61`. This
update has no new proposal, and no proposal becomes wrong. It does not map
the older citations of this plan.

- **P94 (updater rules), `docs/plan/composition-root.md`:** before an
  update restarts the server, the updater of the shell ("Update all" or
  the quiet install) takes a restart hold on the server
  (`server/restart-hold.ts:6`, `:11`, `:56-70`;
  `server/routes/update-check.ts:65-75`). The server gives the hold only
  while no work runs, and then refuses each new turn with 409 and the code
  `restarting` (`server/restart-hold.ts:79-81`). A hold that is not renewed
  ends after 10 minutes. Under D10 an update of ours restarts the window
  and the core together, so the same rule fits as one step in the core:
  "wait until no turn runs, then refuse new turns with a typed refusal
  until the restart". The other limits of the hold (what the busy count
  leaves out, and no listener of `onRestart`) are in
  [`../research/features/headless-server.md`](../research/features/headless-server.md).
- **Composition (for the author):** the server of the reference imports
  modules of its shell in 38 files that are not tests, for example
  `server/drivers/phone-proxy.ts:2` and `server/routes/phone-screen.ts:1`
  (`electron/android-transport.mjs`, since `868c74cf8c`). Our rule that
  `bot-cli` is the only composition root already keeps this out.

## Update to `741b0e8684` (after v0.1.198), batch 24

The facts are in the research file, section "Changes up to `741b0e8684`
(after v0.1.198)". Each line number here is at `741b0e8684`. This update
has no new proposal, and no proposal becomes wrong.

- **T9 (one restart policy):** the systemd unit now has
  `ExecReload=/bin/kill -HUP $MAINPID` (`server/service-unit.ts:52`,
  `4632e41b01`). So `Restart=always` is at `:53`. The problem of T9 does
  not change.
- **P94 (updater rules), the batch 23 note above:** the restart hold does
  not change (`server/restart-hold.ts`,
  `server/routes/update-check.ts:53-74`). The update routes in the list of
  mutating routes are now at `server/request-auth.ts:715-718`, and the
  count of work at `server/index.ts:672`.
- **For a later phone relay (no proposal):** the reference now gives the
  relay origin of its Mac companion a 30 s deadline for the request head
  and a 300 s deadline for the request body
  (`companion/src/e2e/origin.ts:52-53`, `:57-92`; `3a4334f7eb`). Before,
  only its server relay had them. If we add a relay or a companion, each
  origin that does not listen gets the same deadlines from the first
  version.
- **Text that a turn reads (no proposal):** the reference now masks the
  VNC password in the failure text of a Local VM update, and clips that
  text to 300 characters (`server/desktop-updates.ts:83-110`;
  `6655208abd`). The text goes into the note of a turn (`:50-52`, `:225`).
  The rule of `AGENTS.md` already applies to us: redact keys before text
  reaches disk. The same rule applies to text that reaches a turn.

## Update to `551b3a887f` (v0.1.199 and after), batch 25

The facts are in the research file, section "Changes up to `551b3a887f`
(v0.1.199 and after)". Each line number here is at `551b3a887f`. This
update has no new proposal, and no proposal becomes wrong.

- **P94 (updater rules), `docs/plan/composition-root.md`:** the reference
  now has a third update route, for the AI command-line apps that the
  person installed: GET `/api/updates/clis` and POST
  `/api/updates/clis/:key` (`server/routes/update-check.ts:87-98`;
  `74723688cc`, in v0.1.199). It has the same gate as the engine updates
  (`mayUpdateEngines`, `:58-60`, `:89`) and is in the list of mutating
  routes that a local program may not call
  (`server/request-auth.ts:718`). A Cloud home or a hosted workspace gets
  no CLI route (`server/routes/update-check.ts:139`). One update runs at a time. It waits until no bot
  runs a turn on that AI, holds new starts of the AI at its gate, and
  closes the idle processes of the AI first, because on Windows they hold
  the program open (`server/cli-updates.ts:1-7`, `:381-394`). If our
  updater ever updates an engine CLI that the person installed, P94 gets
  the same three rules: one gate for all update routes, no update while a
  turn runs on that engine, and the idle engine processes stop before the
  files change.
- **P94, the lines of batch 24:** the update routes in the list of
  mutating routes are now at `server/request-auth.ts:717-720`. The restart
  hold is at `server/routes/update-check.ts:58-79`, and the count of work
  at `server/index.ts:671`. The restart hold does not change
  (`server/restart-hold.ts` has no diff in the range).
- **T9 (one restart policy):** no change. `server/service-unit.ts` has no
  diff in the range.
- **Text that a turn reads (no proposal):** the `VNC_PW` argument of the
  Local VM container is now at `server/container-computer.ts:803-804`
  (`affd470475`, after v0.1.199). The mask of `server/desktop-updates.ts`
  does not change.
- **For a later "own places" design (no proposal):** with the flag
  `allPlaces`, the desktop of the reference opens one session of the owner
  on each own server, keeps its token in memory only, and signs it out
  when the place is off, the window is signed out there, the server is no
  longer the person's alone, or the app quits
  (`docs/feature-flags.md:63`). If we add more than one place, a token
  that our desktop gets for another place also stays in memory only, and
  has the same four ends.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

The facts are in the research file, section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". Each line number here is at `3597bf62b6`. This
update adds P1859 and P1860. No older proposal becomes wrong.

- **P661 (a bounded start):** since v0.1.200, a server that stops with
  exit 78 (a person must choose) ends the start after one try. No other
  port and no second pass is tried (`electron/main.mjs:1175`). The bound
  of 7 or 25 minutes stays for the other failures, and for a stop of kind
  74, which the desktop tries again as before. So the problem of P661
  stays.
- **P664 (no write over a file that cannot be read):** the desktop reads
  `registry-stop.json` strictly and never writes it
  (`electron/registry-recovery.mjs:28-56`). The server writes the field
  `failed` only after a good read of the record
  (`server/registry-recovery-env.ts:41-42`). The reference follows the
  rule of P664 here.
- **T9 (one restart policy):** the systemd unit of the reference now has
  `RestartPreventExitStatus=78` after `Restart=always`
  (`server/service-unit.ts:53-55`; `fc7eb31a5b`). If `bot-cli` gets a
  service, the unit must not start again a core that stopped for a
  choice of the person.
- **Note of batch 25, `listen-url.json` (no proposal):** the server
  writes its real loopback address and pid to a file of mode 0600 in its
  data folder. A token-only MCP client uses only that file, never a probe
  of ports (`server/listen-url.ts:17-39`, `scripts/mcp-base-url.ts:122-134`).
  Under D10 our core has no separate port search, so we need this file
  only if `bot-cli serve` can move its port.

### New proposals

- **P1859 (step 7, with PR 7.3; follow the reference). A start that stops to
  keep the data safe is a state of the window, with choices bound to that
  stop.**
  - Kind: follow the reference, adapted to D10.
  - The reference: when the store cannot load safely, the server writes a
    stop record with an id, a reason and the offered choices, and exits
    with 78 or 74 (`server/registry-start.ts:22-30`,
    `server/registry-stop.ts:38-41`). The desktop shows a page with one
    button for each choice. A press is accepted only with the random token
    of that page, for the current stop, while no server runs
    (`electron/registry-recovery.mjs:227-241`). The choice reaches one
    start only, with the stop id, and the server applies it only when the
    id and the choice match the record (`:247-255`,
    `server/registry-recovery-env.ts:22-32`). After exit 78, the desktop
    does not try other ports and does not move to the default folder
    (`electron/main.mjs:1175`, `:2945`).
  - What: our core runs in the process of the window (D10), so no exit
    code and no environment variable is needed. The store open returns a
    typed refusal `StoreStop { id, reason, choices }` (the rule of
    `AGENTS.md`: "the runtime returns typed refusals"). The root does not
    start the other parts, and the window shows the stop. A choice is a
    Tauri command that carries the stop id. The core applies it only when
    the id is the id of the current stop and the stop offers the choice.
    It then opens the store again. The command is accepted only from our
    own page (P665).
  - Why: the same guards as the reference (one stop, one choice, one
    try), with no file between two processes for the hand-off.
  - Test: with the in-memory store and a fake damaged registry, check
    that a choice with an old stop id changes nothing, and that a second
    command with the same id after success changes nothing.
  - Source: `electron/registry-recovery.mjs:173-283`,
    `server/registry-recovery-env.ts:1-53`, `server/registry-start.ts:43-64`.
- **P1860 (step 7, with P661). The window shows why the start stopped, also
  when the data folder cannot be written, and a failed start never changes
  the saved place.**
  - Kind: better than the reference.
  - **Problem in the reference:** for a folder that is read-only or full,
    the server exits with 74 (`server/registry-stop.ts:27`, `:38-41`). It
    may fail to write the stop record there, and it then exits with no
    record (`server/registry-start.ts:27`). The desktop then finds no stop
    (`electron/registry-recovery.mjs:267`, `:270`). The person gets the
    usual error page with no reason. If the folder is a non-default local
    place, main also moves the app to the default folder and saves that
    as the active place (`electron/main.mjs:2945-2947`). The same move
    occurs after each other start failure, for example a slow start that
    passes the probe time. So the person can find the app on another
    folder, with other bots, and not know why. From a read of the code;
    nobody ran it. No theme of section 5 of `changelog.md` names this
    exactly. This is a judgment call; the author can keep the reference.
  - What:
    1. The core gives the reason of a stop to the window in memory, from
       the typed refusal of P1859. A failed write of a record does not hide
       the reason.
    2. A failed start never writes the saved active place. If we add a
       fallback to the default folder, it is for this run only, and the
       window says which folder it shows and why.
  - Test: a fake store open that fails with "read-only" and a data folder
    that refuses writes. Check that the window state has the reason, and
    that the saved active place did not change.
  - Source: `server/registry-start.ts:22-30`,
    `electron/registry-recovery.mjs:264-275`, `electron/main.mjs:2944-2965`.
