# The bot box

The record of how the reference project runs the process of a bot in a
sandbox on Linux, and of the parts around it: the list of permitted
environment variables, the egress gate, the harness gate, the credential
broker, the broker for MCP headers, the system-call filter and the
self-check.

- Reference: the reference project at commit `42f86aefd` (2026-11-27). It
  includes the release v0.1.184. Each path below is relative to its clone.
- Updated on 2026-11-29 to commit `238f2c67e` (2026-11-29), the version
  commit of v0.1.187. It is now the tag of the release v0.1.187 (changed
  after v0.1.187). When this update ran, the newest release was v0.1.186
  (tag `70eb44c1a`), and no commit of this update is in it. This file had no section for v0.1.186, and the update to v0.1.186
  did not read it, so this update read all commits from `42f86aefd` to
  `238f2c67e` that change the files this file cites. The section "Changes
  up to `238f2c67e` (v0.1.187)" lists the changes. This file is correct for
  those changes at `238f2c67e`. The other parts were read at `42f86aefd`,
  and their line numbers are from that commit, unless a line gives
  `238f2c67e`. One reader read the diffs of the range completely, and the
  changed files completely or in the ranges of section 2 (group `box`).
- Updated on 2026-11-30 to commit `fa1a92378` (2026-11-30, the upstream
  main), 112 commits after the tag v0.1.187 (`238f2c67e`). v0.1.188 has no
  tag and no release. Three commits of that range change this feature. The
  section "Changes up to `fa1a92378` (after v0.1.187)" lists them, and each
  statement marked "(changed after v0.1.187)" is at `fa1a92378`. One reader
  read the three diffs and the changed files (section 2, group `box` of the
  update to `fa1a92378`). `fa1a92378` is now in the tag v0.1.190.
- Updated on 2026-12-02 to commit `54a74441f` (2026-12-01, the tag
  v0.1.190). The section "Changes up to `54a74441f` (v0.1.190)" lists the
  changes, and each statement marked "(changed in v0.1.190)" is at
  `54a74441f`. One reader for each group of commits read the diffs
  completely, and `server/index.ts` in ranges. The box itself did not
  change: the net diff of `server/bot-box/` is two names in a test.
- Updated on 2026-12-03 to commit `eb9059671` (2026-12-03, the tag
  v0.1.193). The section "Changes up to `eb9059671` (v0.1.193)" lists the
  changes, and each statement marked "(changed in v0.1.193)" is at
  `eb9059671`. One reader read the backend diff of `3ef5c5b61e` completely,
  and the cited files of `cd3cb098f4`, `52e796a492` and three Antigravity
  commits. The commits from `54a74441f` to `b73c43d5e` are not read for
  this file.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
  section "Changes up to `26a102f16` (v0.1.195)" lists the changes of the
  range `eb9059671..26a102f16`. Only that range was read. The line numbers
  of the section "Changes up to `eb9059671`" are now at `26a102f16` (moved
  by a script). The other cites keep their commit; the new section lists
  the ones that moved in this range.
- Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198. The
  files that this file cites do not change from `26a102f16` to
  `2bd09a761d`. The section "Changes up to `68e42e6e61` (v0.1.198)" has
  the only change of the range for this file: `vm.job` runs a long command
  in the background on the cloud computer. Only that commit was read.
  Correction (batch 23): the first sentence is not true. From `26a102f16`
  to `2bd09a761d` the cited files `server/engine-homes/layout.ts`,
  `server/process-room.ts` and `server/cloud-health.ts` change. The
  section "Changes up to `68e42e6e61` (v0.1.198), batch 23" at the end of
  this file has the facts.
- Updated on 2026-12-07 (batch 23) with the notes that batches 20, 21 and
  22 left for this file. Each fact is at `68e42e6e61`. The section
  "Changes up to `68e42e6e61` (v0.1.198), batch 23" is at the end of this
  file.
- Updated on 2026-12-07 (batch 24) to commit `741b0e8684` (the upstream
  main, after the tag v0.1.198). The section "Changes up to `741b0e8684`
  (after v0.1.198)" at the end of this file has four commits of the range
  (the host of a `CONNECT`, the proxy switch of the SDK coding engine, the
  Node bridge under Electron, the hint for the browser libraries) and the
  notes of batches 23 and 24 for this file. Each fact there is at
  `741b0e8684`. Only those commits were read for this file.
- Updated on 2026-12-09 (batch 25) to commit `551b3a887f` (the upstream
  main of 2026-12-08, after the tag v0.1.199, `e096d48b4c`). The section
  "Changes up to `551b3a887f` (v0.1.199 and after)" at the end of this
  file has two commits of the range (the Local VM on the Podman service,
  and one name in the test of the environment), one commit of another
  owner that changes `env.ts`, and the notes of batches 24 and 25 for this
  file. Each fact there is at `551b3a887f`. Only those commits were read
  for this file.
- Updated on 2026-12-11 (batch 26) to commit `3597bf62b6` (the tag
  v0.1.201, 2026-12-10). The release v0.1.200 (`a475ee0999`) is inside the
  range. The section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)"
  at the end of this file has one commit (`4af3a242ed`: a signed-in member
  can use the per-bot Local VM of a bot), the note of batch 25 for this
  file, and a short list of other commits that change
  `server/bot-box/env.ts`. Each fact there is at `3597bf62b6`. Only those
  commits were read for this file.
- Updated on 2026-12-12 (the catch-up after batch 26) with the notes that
  the engines and store worktrees of batch 26 left for this file. Item 12
  of the section "Changes up to `3597bf62b6`" has the facts: the Qoder key
  and sign-in in the box, and the new server-only names. Each fact is at
  `3597bf62b6`.
- Row of [`reference-features.md`](../reference-features.md): `bot-box.md`
  (parts 11 and 57 of [`README.md`](../README.md)).
- For no step yet of [`../../plan/README.md`](../../plan/README.md).
  Section 7 of [`changelog.md`](../changelog.md) puts the allow list of
  environment variables in step 9 and one gate for memory and processes in
  step 11. This file adds facts to both. It does not propose them again.
- Seven subagents read the files in groups: `box-core`,
  `box-checks-bridge`, `env-egress`, `broker`, `limits-attachments`,
  `callers-ui` and `history`. The main session checked the key lines
  against the code (section 2, "Checked by the main session").
- Borders with other research files:
  - [`security-model.md`](security-model.md), [`safety-floor.md`](safety-floor.md),
    [`write-only-secrets.md`](write-only-secrets.md) and
    [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
    are not repeated. This file says only what the box adds to them.
  - [`github-sign-in.md`](github-sign-in.md) has the git broker
    (`server/bot-box/broker-github.ts`) and the push guard. This file did
    not read `broker-github.ts` again. It adds only the new facts of the
    push guard (section 3.6).
  - [`acp-adapter.md`](acp-adapter.md) has the credential helper of an
    unboxed bot.
  - The research file "vault-bitwarden" of this batch has the password
    manager and the `bw://` references. This file has only the broker side:
    the broker gets a plain value that the key store resolved before
    (section 3.8, step 2).
- Names: `<PRODUCT>_` is the upper-case prefix of the reference project's
  own name. `<STEERING>_` is the prefix of the steering engine. The data
  folder is the folder that holds all data of the server. `OMB_` is the
  prefix of the reference project's own settings.

## 1. In short

The **bot box** is a sandbox around each process that a bot starts: the
engine CLI, its shell commands, its MCP servers and the helper proxies of
the project (`docs/bot-box.md:3-6`). The reference project makes it with
**bubblewrap** (`bwrap`), a Linux program that starts a process in new
**namespaces**. A namespace is a kernel feature that gives a process its
own view of one resource: the mounted files, the process list, the network
or the host name. Bubblewrap runs without root through a **user
namespace**.

The box is on by default only on a **Cloud home** (a server of the
reference project on Linux, with `OMB_CLOUD_ROLE=home` or `team`). On every
other machine it is off, except when `OMB_BOT_BOX=1` is set. On macOS and
Windows it is always off (`server/bot-box/detect.ts:63-73`). So on the
desktop application, which is our product (decision D10), the reference
runs every bot without a box. At `eb9059671` the self-hosted server image
(`OMB_SERVER_IMAGE=1`) also tries the box by default, and
`OMB_BOT_BOX=required` refuses each bot spawn when the box cannot start
(`server/bot-box/detect.ts:83-88`, `box.ts:429-439`). The desktop still
has no box (changed in v0.1.193).

When the box is on, a boxed process sees this (`docs/bot-box.md:10-19`):

- The system folders, read-only.
- The HOME of the server, read-write. The **data folder** is replaced by an
  empty folder. Only the folders of the turn come back.
- A private `/tmp`, `/proc` and process list.
- A network with only a loopback interface. Three loopback ports are
  bridged to three unix sockets of the server: the **egress gate**, the
  **harness gate** and the **credential broker**.

The parts:

1. The **mount plan** (`server/bot-box/plan.ts`). A pure function makes an
   ordered list of mounts. A later mount wins over an earlier one. The
   order is the protection (`server/bot-box/plan.test.ts:87-92`).
2. The **environment allow list** (`server/bot-box/env.ts`). A boxed
   process gets only the variables on the list. The reference calls it the
   "second gate", after the strip that each driver does (`env.ts:1-3`).
3. The **egress gate** (`server/bot-box/egress-gate.ts`). An HTTP proxy that
   is the only way out to the internet. It resolves each name itself and
   connects only to public addresses.
4. The **harness gate** (`server/bot-box/harness-gate.ts`). It lets a boxed
   process reach only the server routes under `/api/internal/`.
5. The **credential broker** (`server/bot-box/broker.ts`). The real keys
   stay in the server process. The boxed process gets a random **token**
   and a base URL that points at the broker. The broker adds the real key
   and sends the request to a fixed address.
6. The **broker for MCP headers** (`server/bot-box/broker-mcp.ts`). The
   secret headers of a URL MCP server stay in the broker too. The engine
   gets a URL with no header.
7. The **system-call filter** (`server/bot-box/seccomp.ts`). A **seccomp**
   filter is a small program that the kernel runs on each system call. The
   reference refuses 34 system calls with the error `EPERM`, on x86-64 only.
   It stops a process that uses an x32 call number
   (`server/bot-box/seccomp.ts:41-44`, at `fa1a92378`) (changed after
   v0.1.187).
8. The **sign-in masks** (`server/bot-box/sign-in-masks.ts`). In the
   server's HOME, a box keeps only the sign-in file of its own engine
   account. Every other sign-in file is covered by an empty read-only file.
9. The **self-check** (`server/bot-box/self-check.ts`, `box-probe.ts`). At
   start, the server runs a probe in a real box over a fake data folder with
   secret **canary** values. A canary is a marker that must never be seen.
   Each **mutation** (a weakened box) must fail exactly the check that
   guards it.

What the reference does not do:

- The box sets no limit on memory, CPU or processes (`plan.ts:379-388`).
- The box **fails open**. When it is wanted but cannot start, or when the
  self-check fails, the bots run as before. Only a log line and a report
  for the hosting Admin show it (`detect.ts:1-4`, `box.ts:329-330`,
  `boot.ts:41-44`). At `eb9059671` it fails closed with
  `OMB_BOT_BOX=required`: a box that cannot start, or a failed check that
  must pass, refuses each bot spawn (`box.ts:429-439`, `:506-516`). The
  server image also refuses after `start-failed` (`box.ts:367-372`). A
  Cloud home, and the server image with no `required`, still fail open on
  a failed check (`box.ts:509`) (changed in v0.1.193).
- The window of the person shows nothing about the box (section 5). At
  `eb9059671` the server sends `botSandbox` in `GET /api/config` on a
  self-hosted server (`server/index.ts:11536`). This update did not read
  the window (changed in v0.1.193).

## Changes up to `238f2c67e` (v0.1.187)

From `42f86aefd` to `238f2c67e`, the 15 commits of the table (two of them
merges with no content of their own) change this feature. Each line number in this section is at `238f2c67e`. "Tag" says if
the commit is in the release v0.1.186 (`git merge-base --is-ancestor
<commit> 70eb44c1a`). No commit of the table is in it, so each row says
"after v0.1.186". `238f2c67e` is now the tag v0.1.187 (changed after
v0.1.187).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The system mounts no longer bind all of `/opt` and all of `/var/lib`. Only two browser folders under `/opt` are bound, read-only and optional: the browser of the product and `/opt/google/chrome`. A code root under `/opt` (a server from the deb package) now gets its own read-only mount. The commit text says that a real box on a self-hosted host listed 35 folders of other services under `/opt`, and `/var/lib`. `/etc` stays whole | `7af1a66f3`; `a8198ecfc` (comment only); merge `bbf782db9` | after v0.1.186 | `server/bot-box/plan.ts:211-215`, `:242`, `:247`, `:363`; `docs/bot-box.md:12`; tests `server/bot-box/plan.test.ts:68-81` | 3.3; plan P866 |
| On an isolated network, a spawn whose `engine` is `commandCodeAgent` gets `NODE_USE_ENV_PROXY=1`, so Node sends its own `fetch` through `HTTPS_PROXY`. A shared network gets no such variable. This is a gate by a driver name | `e2b5e5f9e`; merge `8f5a80c89` | after v0.1.186 | `server/bot-box/box.ts:172`; test `server/bot-box/box.test.ts:69-76` | 3.2, 7; plan P868 |
| A name lookup of a gate has a time limit and a cache, but only when `cloudHomeConfigured()` is true. It asks the name servers directly, off the thread pool of the file writes. Other hosts keep `dns.lookup` with no limit | `d98b9edc9` | after v0.1.186 | `server/browser/egress/names.ts:1-135`; `server/browser/egress/gate.ts:78-85`; `server/cloud-home.ts:56-58`; tests `server/browser/egress/names.test.ts` (12 tests) | 3.5, 4, 8 (P579), 9 |
| A `CONNECT` of the box gate tries each checked address in turn and ends in 502 after 20 s. Before, it made one connection with `autoSelectFamily` and a pinned lookup, with no limit | `d98b9edc9` | after v0.1.186 | `server/bot-box/egress-gate.ts:19-23`, `:112-119`; `server/browser/egress/gate.ts:203-273`; tests `server/bot-box/egress-gate.test.ts:90-121` | 3.5, 4, 8 (P579); plan P867 |
| An address in `198.18.0.0/15` (also inside a NAT64 or 6to4 address) is refused as `fakeIp` on a server and a Cloud host, with a text that names Fake-IP DNS. Before, the reason was `reserved`. The box rules are `host: "cloud"`, so the box gate now sends `X-Omb-Blocked: fakeIp`. The connection stays refused | `ff0915282`, `9bc95a2ac` | after v0.1.186 | `server/browser/egress/policy.ts:14`, `:24`, `:33-35`, `:133-139`; `server/bot-box/egress-gate.ts:33`, `:110`; `electron/egress-addresses.mjs:50`; tests `server/browser/egress/policy.test.ts:130-134` | 3.5 |
| With the box on, the VPS computer of a bot now works. Its stdio proxy runs on the host, outside the box, and the engine reaches it through the harness gate at `POST /api/internal/computer/mcp`. Before, every turn answered "Connection closed" | `197d6e589`, `c0e06e60e`, `31997e2e8`, `535c41dab`, `aa87f1018`, route guard in `d781994b3` | after v0.1.186 | `server/vps-computer-rpc.ts:1-224`; `server/index.ts:5817-5820`, `:12930`; `server/harness-budget.ts:13-15`; tests `server/vps-computer-rpc.test.ts:162-285` | 3.2, 3.6, 4; plan P869 |
| A scheduled turn on a Local VM waits up to 90 s for the desktop of a running container. A timeout and a failed start now give a problem text. The refusal of the Local VM under the box (`server/local-vm-box.ts`) did not change | `ed020447b` | after v0.1.186 | `server/local-vm-availability.ts:1-25`; `server/index.ts:7896-7898`, `:7971`, `:11491` | 3.15, 8 (section 5 problems) |

These commits change a file that this file cites, but not the box:
`3ce9cc7bf` and `c2c82f1d8` (the Claude driver closes a session after the
turn when a configured MCP server did not connect, so the next turn starts
a new process, `server/drivers/claude.ts:734`, `:1293`, `:1375`; boxed or
not, and the facts of section 3.8 stay true), `d93d653f0`
(`deleteAttachments` unlinks only files directly in the uploads folder,
and only these lose their box copies, `server/attachments.ts:229-236`;
section 3.12 stays true), `e13241a68` (a Claude exit by a signal names the
signal), `645566fe8` and
`2624b5105` (OpenCode usage limits), `aea459a1b` (an upload name that is a
path is refused), `670e47c53`, `8ea0c6f8a`, `e4be59b5d`, `12a8bf6e6` and
`413ce5078` (the workspace backup follows top-level links; the `box`
folder stays excluded, `server/workspace-backup.ts:47-48`), `0888baa43`,
`891d7e383` and `9f9a8cf95` (the startup log of chat MCP servers; the boxed
spawn of a configured stdio server is unchanged at
`server/drivers/chat-mcp-tools.ts:172`), `ad1765ff2` and `3d4aa2d60`
(only the text of the idle-close note of the browser), and locale commits
that add no text about the box. The line of `startBotBoxAtBoot` is now
`server/index.ts:723`, and the boxed spawn of the Claude driver is now
`server/drivers/claude.ts:1229`.

**The name lookup of the gates** (`d98b9edc9`). The comment of the new
file names the problem: `dns.lookup` runs on the four-thread pool that
file writes share, so a slow name server holds every thread and the event
log backs up (`server/browser/egress/names.ts:1-6`). The flow of one
lookup on a Cloud home:

1. `resolveTarget` returns an address literal as it is, and loopback for
   `localhost` names (`server/browser/egress/gate.ts:78-81`). Else it calls
   `lookupName` when `cloudHomeConfigured()` is true (`:84`). That is true
   when any of `OMB_CLOUD_ROLE`, `OMB_CLOUD_MACHINE_ID`,
   `OMB_CLOUD_ADMIN_URL` or `OMB_CLOUD_BOOTSTRAP_SECRET` is set
   (`server/cloud-home.ts:20`, `:56-58`).
2. The name is made lower case without a final dot (`names.ts:119`). An
   answer of the last 60 s is used again (`:81`, `:121-122`). Calls for the
   same name at the same time share one question (`:123-127`).
3. The lookup asks for IPv6 and IPv4 records at the same time, from the
   name servers directly, with a `Resolver` of 2 s and 2 tries (`:51`,
   `:100`). Each family waits at most 8 s (`:82`, `:100`).
4. Addresses found: IPv6 first only when the machine has a routable IPv6
   address (`:60-70`, `:102`). The answer is kept, at most 2,048 names
   (`:82`, `:86-90`).
5. Both families said "no such record": the system lookup runs, with the
   same 8 s limit, so the hosts file still works (`:104-108`).
6. The name servers did not answer: a new `Resolver` is made for the next
   call (`:112`). An answer of the last 15 minutes is used, and the counter
   `stale` goes up (`:81`, `:113-114`). Else the result is empty, and the
   box gate answers 502 "The name could not be resolved."
   (`server/bot-box/egress-gate.ts:90`, `:111`).

One lookup serves all gates of the process (`names.ts:134-135`). So a name
that one bot asked for is in the cache for every other bot. The policy
checks the addresses again on each call (`names.ts:5-6`). The bot box is
also on for `OMB_BOT_BOX=1` on any Linux host (section 3.1). Such a host
with no Cloud variable keeps `dns.lookup` with no limit.

**The connect of the box gate** (`d98b9edc9`). `connectChecked`
(`server/browser/egress/gate.ts:224-273`) puts the two families in turn
(`:213-222`), starts one attempt every 250 ms, goes to the next address at
once after a quick failure, and keeps the first socket that connects. With
`giveUpMs` above 0 it stops all attempts at that time (`:231-236`). The
box gate passes 20 s (`egress-gate.ts:23`, `:115`) and answers 502 on a
failure (`:116-118`). The SOCKS gate of the browser calls it with no limit
(`gate.ts:368`, `:397`). The plain HTTP path of the box gate keeps the
pinned lookup and has no connect limit (`egress-gate.ts:93-101`). An open
tunnel has no idle limit (`:120-126`).

**The VPS computer of a boxed bot** (`197d6e589` and the four commits after
it). The commit text says that the stdio proxy of the engine dials the VPS
with SSH, and in the box it has no routes and only the public-only egress
gate. The flow at `238f2c67e`:

1. `mountBotVps` gives a boxed engine `vpsComputerTools` in place of the
   stdio proxy (`server/index.ts:5817-5820`). That is the harness MCP proxy
   `computer` with `OMB_HARNESS_URL` and the harness token of the turn
   (`server/vps-computer-rpc.ts:51-66`). It also keeps the SSH alias and
   the container of the bot, and drops a child that points at another
   container (`:57-59`).
2. The engine calls `POST /api/internal/computer/mcp` through the harness
   gate. A turn with no `boxId` goes to `vpsComputerTurn` only when the
   claim of its thread has `vps` and the same generation. Else it gets 403
   "this turn has no cloud computer" (`server/index.ts:12930`).
3. Only `tools/list` and `tools/call` pass. A bot with no target gets 403
   (`vps-computer-rpc.ts:88-92`).
4. Each call of a bot waits in one queue for the earlier calls
   (`:103-104`, `:129`). It starts or uses the child, then a `tools/call`
   asks the control gate with the takes since its arrival (`:106-111`). A
   person who holds the desktop gets a tool error with the control refusal
   (`:109`).
5. The limit of one call is `COMPUTER_PROXY_TIMEOUT_MS - 5_000`, 545 s
   (`:97`, `server/harness-budget.ts:13-15`). At the limit the child is
   stopped (`:115-121`). A call with no answer also stops the child, so the
   next call starts a new one (`:124-125`). The queue slot stays until the
   child answers, after the response went back (test `:225-233`).
6. The child is `spawn(process.execPath, [vpsContainerMcp, sshAlias,
   container])` with `env: { ...process.env, ... }` (`:170-173`). It is
   not started through `spawnCli`, so it is not boxed and has the full
   environment of the server. It must finish its handshake in 30 s
   (`:18`, `:160-167`), and it stops after 10 minutes with no call (`:16`,
   `:180-184`). One child serves each bot (`:38-39`).

The test `server/vps-computer-rpc.test.ts:162-285` has 12 cases: the mount,
the order of calls, a held desktop, a take while a call waits, a turn that
ended, an unconfirmed result, the deadline, a start that fails, a bot with
no VPS, a new container, and a child that stops.

**The Local VM under the box** (`ed020447b`). `server/local-vm-box.ts` did
not change since `42f86aefd`. It throws 409 `bot_box` when the mount is
made (`server/local-vm-box.ts:21-28`; `:22-32` with the throw at `:29` at
`551b3a887f`). A search of `server/index.ts` for
`botBox`, `bot_box` and `LOCAL_VM_IN_BOX`, and of `server/` for
`boxOn|botBox\.enabled\(\)` (tests left out), found no earlier check. No
other user of `botBox.enabled()` refuses the Local VM, and
`server/agents-turn.ts` has no box check. The
mount calls are at `server/index.ts:7989`, `:8018` and `:9918`. In the path
of `:8018`, the claim runs `readyLocalVmForTurn` first (`:7897`), which can
start the container and wait up to 90 s for its desktop
(`server/local-vm-availability.ts:3`, `:16-24`). So with the box on, the
409 comes after this work, not at once. This was the same at `42f86aefd`.
Since `ed020447b`, a scheduled turn also waits for a running container in
this path (`index.ts:7897`, `:7971`, `:11505`).

## Changes up to `fa1a92378` (after v0.1.187)

This file was read at `238f2c67e` before, so it is complete up to the tag
v0.1.187. This update reads the commits from `238f2c67e` to `fa1a92378`
(2026-11-30, the upstream main). v0.1.188 has no tag and no release. Each
line number in this section is at `fa1a92378`. These commits are now in the
tag v0.1.190.

Three commits change this feature. Their author dates are 2026-11-28, but
none of them is an ancestor of the tag `238f2c67e` (`git merge-base
--is-ancestor <commit> 238f2c67e` fails). Three merges of 2026-11-29 add
them to the main line. The net diff of `server/bot-box/` from `238f2c67e`
to `fa1a92378` has only the changes of these three commits: six files, 67
lines added and 11 removed.

These commits change a file that this file cites, but not the box:
`f928e86e2` and `19ba44862` (the memory journal). The first adds
`OMB_MEMORY_JOURNAL_MAX_BYTES` to the server-only names of
`server/bot-box/env.test.ts`, and the second removes it again. The net
diff of `env.test.ts` is empty, and section 3.4 stays true. The other
files outside `server/bot-box/` that the section "Changes up to
`238f2c67e`" cites did not change from `238f2c67e` to `fa1a92378`
(`git diff --stat`).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The broker refuses a client path that leaves the path of the grant. The URL parser resolves `..` and `%2e%2e` when the broker sets the path. Before, a grant to `https://api.example/v1` reached `https://api.example/organization/admins` with the real key. Now the resolved path must be the grant path or below it. Else the broker answers 502 `bad_upstream` | `57837c9aa`; merge `48780f887` (#7905) | after v0.1.187 | `server/bot-box/broker.ts:116-129` (the check at `:125`), `:178-179`; test `server/bot-box/broker.test.ts:164-170` | 3.8, 6, 8 (P585, problems of section 5), 9 |
| The system-call filter kills each call number at or above the x32 bit (`0x40000000`). Before, the x32 number of a denied call, such as `mount` as `0x400000a5`, matched no deny entry and was allowed | `a1b649aea`; merge `36aca4b1c` (#7899) | after v0.1.187 | `server/bot-box/seccomp.ts:11-12`, `:16`, `:41-51`, `:79`; tests `server/bot-box/seccomp.test.ts:17-26`, `:28-44` | 1, 3.10, 3.11, 6, 8 (P587), 9 |
| The filter file `seccomp.bpf` is written with `writeFileAtomic` and mode `0600`. Before, `writeFileSync` set the mode only when it made a new file, so an old file kept a looser mode | `ae8c7cbde`; merge `b614b2692` (#7900) | after v0.1.187 | `server/bot-box/box.ts:232-241`, `:299`; `server/atomic.ts:53-67`; test `server/bot-box/box.test.ts:128-139` | 3.1, 4, 6, 8 (P586) |

Line moves, to map the older line numbers of this file to `fa1a92378`:

- `server/bot-box/broker.ts`: 246 lines at `238f2c67e`, 253 at
  `fa1a92378`. Lines up to 118 do not move. Each line after 119 moves by 7.
  The file did not change from `42f86aefd` to `238f2c67e`.
- `server/bot-box/seccomp.ts`: 74 lines at `238f2c67e`, 84 at `fa1a92378`.
  Lines up to 10 do not move. The older line numbers of section 3.10 are
  corrected in place.
- `server/bot-box/box.ts`: 411 lines at `42f86aefd`, 412 at `238f2c67e`,
  416 at `fa1a92378`. Most `box.ts` lines of this file are at `42f86aefd`.
  From `42f86aefd` to `fa1a92378`: lines 9 to 171 move by 1, lines 172 to
  233 move by 2, line 234 is replaced by four lines, and each line after
  234 moves by 5. For example, `:294` is now `:299`, and `:311` is now
  `:316`.

**The path of a grant** (`57837c9aa`). The commit text says that a grant
"was fixed per host, not per upstream, while its comment says otherwise".
The comment of the grant says "Upstream base URL; the client's path is
appended" (`broker.ts:24`). The flow of `upstreamUrl` at `fa1a92378`:

1. Read the upstream of the grant with the URL parser. A bad URL returns `null`
   (`broker.ts:118`).
2. Remove the trailing slashes of its path. This is `base` (`:119`).
3. With no client path, use the upstream as it is (`:120`). An MCP server
   at `/mcp` is not one at `/mcp/` (`:113-115`).
4. With a client path, set the path to `base` and the client path. The URL
   parser resolves `.`, `..` and their `%2e` forms (`:121-124`).
5. When the result is not `base` and does not start with `base/`, return
   `null` (`:125`). The request handler then answers 502
   `{"error":"bad_upstream"}` (`:178-179`).
6. Add the client query to the query of the upstream (`:127`).

Limits of the fix:

- The check is a prefix check, not a list of permitted paths. A grant that
  names only a host still reaches every path of that host (test
  `broker.test.ts:169-170`). The default upstreams of `anthropic`,
  `anthropic-token`, `gemini` and `google` name only a host. The default
  upstream of `openai` is `https://api.openai.com/v1`
  (`server/bot-box/broker-env.ts:23-27`). So the fix changes the OpenAI
  grant and each MCP grant, whose upstream is the URL of the server
  (`server/bot-box/broker-mcp.ts:49`).
- `%2f` in a client path stays one literal segment. The commit text says
  so. The test does not check it.
- A grant with `serve` (the GitHub grant) answers before `upstreamUrl`
  (`broker.ts:174-177`). This fix does not touch it.
- The helper `refuse` does not add to `stats.refused` (`broker.ts:165`).
  So a refused path is not in the count of the report.
- The commit text says that its author also checked the function
  directly, because the broker tests skip where unix sockets do not work.

**The x32 numbers** (`a1b649aea`). The x32 ABI is a Linux mode that runs
programs with 32-bit pointers on x86-64. Its call numbers are the x86-64
numbers with the bit `0x40000000` set (`seccomp.ts:11`, test
`seccomp.test.ts:19`). The architecture word is the same, so the first
check of the filter passes them. The flow of the filter at
`fa1a92378`:

1. Load the architecture word. Another architecture: `KILL_PROCESS`
   (`seccomp.ts:35-38`).
2. Load the call number (`:39`).
3. A number at or above `0x40000000`: `KILL_PROCESS` (`:41-44`, `:49-51`).
   This is true for each x32 call, also for a call that is allowed as a
   plain number (test `seccomp.test.ts:24`).
4. One of the 34 denied numbers: `EPERM` (`:46`, `:48`).
5. Else: allow (`:47`).

- The commit text says that `bwrap --unshare-user` gives `CAP_SYS_ADMIN`
  in the new user namespace. So the mount calls are the range that must
  not pass. It also says that libseccomp kills the same range. This file
  did not check libseccomp.
- The program has 4, then 1, then one for each denied call, then 3
  instructions. The jump of the guard is the number of denied calls plus 2
  (`:51`). It is one byte (`:60`). So more than 253 denied calls would
  overflow. Nothing checks it.
- The filter is still on only on Linux x86-64 (`:67-70`). The self-check
  still tests one call, `add_key`, and no x32 number
  (`server/bot-box/box-probe.ts`, no commit from `42f86aefd` to
  `fa1a92378`).
- A program built for x32 now stops in the box (`KILL_PROCESS`), and gets
  no error code. No test runs such a program.

**The mode of the filter file** (`ae8c7cbde`). The commit text says that an
old `seccomp.bpf` with a looser mode can come "by an earlier run under
another umask, a restore, or a shared data folder". It adds: "The box
re-opens that path on every spawn with no integrity check, so a writer to
the data folder could substitute a filter that allows everything."

1. `start` makes `<data folder>/box` with mode `0700` (`box.ts:293`).
2. `writeSeccompFile` calls `writeFileAtomic(file, seccompBytes(), {
   mode: 0o600 })` (`box.ts:239`).
3. `writeFileAtomic` opens a new temporary file with the mode, writes it,
   calls `fsync`, closes it and renames it over the target
   (`server/atomic.ts:57-67`).
4. Each boxed spawn still opens the path again with `openSync(seccomp,
   "r")` (`box.ts:184`). There is still no check of the content. A process
   that can write the box folder after the start can still change the
   filter. The fix stops only the case of an old file with a loose mode.

## Changes up to `54a74441f` (v0.1.190)

This update reads the commits from `fa1a92378` to `54a74441f`
(2026-12-01). `fa1a92378` and the commits after it are first in the tag
v0.1.190, because v0.1.188 and v0.1.189 have no tag. This file was read at
`42f86aefd`, then updated to `238f2c67e` and to `fa1a92378`, so no commit
before the range is unread. Each line number in this section is at `54a74441f`. The section
gives the net change of the range.

The box itself did not change. The net diff of `server/bot-box/` from
`fa1a92378` to `54a74441f` is two names on two lines of
`server/bot-box/env.test.ts`. `server/local-vm-box.ts` has no diff. The
other changes are in files that this file cites around the box.

1. **Two new server-only names in the test of the environment**
   (`2576853d6`, `2bfb07681`). `OMB_BOAT_SIGN_IN`
   (`server/bot-box/env.test.ts:14`) and `OMB_CARTESIA_API_KEY` (`:17`) are
   in the server-only set. No line moves. The set has about 308 names
   (`:9-66`), not 306. At `551b3a887f` it has 333 entries (`:9-67`) (changed after v0.1.198: see the section "Changes up to `551b3a887f`"). The box passes names from an allow list, so these
   names never reached a box. Problem of `changelog.md` section 5: none
   fixed. It is one more example of the upkeep of the `OMB_` part (P61 and
   P508 in section 8).
2. **The browser gate of a self-hosted server keeps the server's own ports
   shut inside an allow entry** (`f2aae4a25`). With `host: "server"`, an
   allow entry of the owner that covers a private range passes each port
   but the ports of the server's own listeners, which get the refusal
   `omb` (`server/browser/egress/policy.ts:145-148`; test
   `server/browser/egress/policy.test.ts:169-174`). Before, the entry
   passed each port. The commit text gives the example of a Docker network
   such as `172.18.0.0/16` that holds the address of the host.
   - `ownPort(port)` checks only the port number, not the address
     (`policy.ts:110-111`, `:146`). So each private host of an allow entry
     is refused on a port that the server listens on. A server port that
     is published under another host port number is not caught. The second
     point is an inference, and no test covers it.
   - The box gate uses the rules of `host: "cloud"` (section 3.5, point 4).
     So this fix does not change the box.
   - Problem of section 5: "A secret or an access right in the wrong place"
     (a bot's browser reached the API of the server through an allow
     entry). Fixed in v0.1.190.
3. **The Codex home of a turn has a named placement** (`9a8edf9b2`,
   `19250eabb`). `keepChatsOutOfCodexHistory` returns `"isolated"`,
   `"person"` or `"unlinked"` (`server/drivers/codex-shared-home.ts:141-143`,
   `:149-168`). Four cases keep the person's own home by design: a Team
   Cloud, a home in the data folder, no `auth.json`, or a login in the
   keyring (`:152`). A link that fails, or a home that cannot be made, gives
   `"unlinked"` and writes a note to the log (`:155-163`). The comment says:
   "Never copy or hard-link auth.json instead: Codex saves a login by
   renaming a new file over it, so the copies would split refresh tokens"
   (`:156-157`). `9a8edf9b2` also said this in the chat. `19250eabb`
   removed that notice, so the net change is the log note only. The
   fallback is the same as at `fa1a92378`. The file has 169 lines (was
   159).
   - Problem of section 5: "The person's own engine config reaches the
     bots" (v0.1.104, v0.1.170, v0.1.175). Not fixed: a turn that cannot
     link still runs in the person's own Codex home. Whether Codex reads
     the person's `AGENTS.md` there is still not verified.
4. **The compile cache of a Cloud home stays with the server**
   (`daa5d2e32`, `8e6564f32`). The server child gets
   `OMB_SERVER_COMPILE_CACHE`, not `NODE_COMPILE_CACHE`. The comment says
   that child Node processes (engine CLIs, MCP servers, bot shells) "never
   inherit it" (`server/cloud-home-start.ts:272-275`). When the file
   `desktop-entry.mjs` exists, the code-trust check of the root covers it,
   and the server child runs it (`:468`, `:503`, `:507`). Each line after
   269 moves by 2. Whether bot processes inherited `NODE_COMPILE_CACHE`
   before is not verified. Near the problem "A secret or an access right in
   the wrong place": a value for the server only does not reach the bots.
5. **A Local VM on Linux Docker gets a name for the host** (`bc9ccf459`).
   `containerRunArgs` adds `--add-host host.docker.internal:host-gateway`
   for Docker on Linux only (`server/container-computer.ts:783`; `:781`
   at `551b3a887f`, see the section "Changes up to `551b3a887f`"; test
   `server/container-computer.test.ts:1300-1313`). The name adds no reach:
   the docs say that a desktop made before can use the gateway address
   directly (`apps/docs/content/docs/computers/local-vm.mdx:74`). No port
   opens and the network mode does not change. A Local VM is not a bot box,
   and the box still refuses it (`server/local-vm-box.ts`, no diff).
   Problem of section 5: none fixed.
6. **The settings key `box`** (the remote computer service, not the bot
   box) moved in `server/config.ts`: the schema is at `:328`, and the type
   `AppConfig.box` is at `:426-427`. The type has a new field `signIn`,
   which `loadConfig` sets and never saves (`:427`; `2576853d6`). Problem
   of section 5: none.

Lines that moved. The old line is at the commit that its statement names
(`42f86aefd`, `238f2c67e` or `fa1a92378`). The line of this file that each
item corrects is in brackets.

1. `server/bot-box/env.test.ts`: about 306 names are about 308; `:9-66`
   does not move (lines 1004, 1993).
2. `server/browser/egress/policy.ts`: 165 lines are 171 (line 657). Lines
   up to 142 do not move, so `:14`, `:24`, `:33-35`, `:118-128` and
   `:133-139` stay. The checks of the classes `:136-147` are `:140-156`
   (line 1030).
3. `server/cloud-home-start.ts:474` is `:476`, with its comment at
   `:474-475` (line 1530).
4. `src/components/ComputerPanel.tsx`: `:133`, `:372`, `:543-618`, `:1518`
   are `:134`, `:373`, `:544-620`, `:1517` (line 1715). The file has 1,781
   lines (was 1,782).
5. `server/config.ts`: `:346` is `:328` (line 633); `:454-455` is
   `:426-427` (lines 633, 1716).
6. `server/drivers/codex-shared-home.ts`: the cases `:144-154` (and
   `:144-156`) are `:152` and `:155-163`, in the function `:149-168`
   (lines 2014, 2087, 2151). `:24` does not move.
7. Not moved: `server/container-computer.ts:245-262` (line 646).

Not verified:

- `server/bot-box/egress-gate.ts` and `server/bot-box/env.ts`: no diff in
  the range. The rule `host: "cloud"` is taken from section 3.5, not read
  again.
- The driver side of `9a8edf9b2` (what keeps a Codex turn working on
  Windows) is in `server/drivers/codex*.ts`, which no reader of this
  update read.
- Cited files that the range changes and that no reader read for this
  file: `server/credential-env.ts` (`:49-54`), `server/drivers/acp/core.ts`,
  `server/drivers/claude.ts`, `server/drivers/codex.ts`,
  `server/drivers/pi.ts`, `server/drivers/chat-mcp-tools.ts`,
  `server/drivers/codex-mcp-mount.ts`, `server/host/mcp-servers-host.ts`,
  `server/index.ts`, `src/locales/en.json` and the other cited lines of
  `server/config.ts`.
- `server/container-computer.test.ts` and
  `server/browser/egress/policy.test.ts` were read only at the lines above.

## Changes up to `eb9059671` (v0.1.193)

This update reads the commits from `b73c43d5e` (the tag v0.1.192) to
`eb9059671` (2026-12-03, the tag v0.1.193) that change this feature. Each
line number in this section is at `eb9059671` (moved to `26a102f16` in batch 20). This file stops at
`54a74441f`, and the commits from `54a74441f` to `b73c43d5e` are not read
for it. So the line maps of this section cover only `b73c43d5e` to
`eb9059671`. An older cite can also have moved in the unread range. The
clone has no release note of v0.1.193 (`announcements/releases.json` ends
at 0.1.187), so no release text is quoted here.

Commits that change the box:

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The self-hosted server image tries the box by default. `OMB_BOT_BOX=required` refuses each bot spawn that the box would wrap when the box cannot start, or when its self-check fails a check that must pass. The admin of a self-hosted server sees the state in `GET /api/config`. The server's own engine reads leave out a config that a bot planted in HOME | `3ef5c5b61e` (#7762) | v0.1.193 | `server/bot-box/detect.ts:36-55`, `:83-88`; `server/bot-box/box.ts:220-245`, `:301-325`, `:349-385`, `:431-464`, `:508-518`; `server/bot-box/boot.ts:19-27`, `:49-57`; `shared/bot-sandbox.ts:1-45`; `server/routes/instances.ts:170`; `server/index.ts:11531`; `server/drivers/claude-background.ts:29-37`; `server/drivers/codex-identity.ts:18-30` | 1, 3.1, 3.2, 3.9, 3.11, 3.15, 4, 5, 7, 8 |
| On a Team Cloud, each audience box gets the team's Kimi `credentials` and `oauth` folders, read-write, at their place in the server's HOME | `cd3cb098f4` | v0.1.193 | `server/engine-homes/layout.ts:54-57`, `:70-73`, `:100-106`, `:132-150`; `server/bot-box/plan.ts:83-89`, `:326-328`; `server/procs.ts:348` | 3.3, 3.9 |
| The MCP settings test of the broker takes `fetch` and `Agent` from the default export of `undici` | `52e796a492` | v0.1.193 | `server/bot-box/broker-probe.ts:32` | none |

`178c9c6475` sets the version to 0.1.193 (`package.json:4`). The data
format numbers stay at 2 and 2 (`server/data-format-released.json:3-4`).
The Antigravity commits `ab2fba1369`, `ac1c8436d6` and `f17564b6d2` do not
change the box: the boxed spawn is still `antigravity-acp.ts:381-384`,
with no `engine`. The relay forward moves from `:643-644` to `:644-645`.

### Who tries the box, and who refuses

`detectBox` decides one time at start. The order is now
(`server/bot-box/detect.ts:83-88`):

1. `OMB_BOT_BOX` is `0`, `off`, `false` or `no`: off, reason
   `switched-off` (`:85`).
2. `OMB_BOT_BOX` is not set, the server is not a Cloud home, and it is not
   the server image: off, reason `not-cloud` (`:86`).
3. `OMB_BOT_BOX` is not set, the server is not a Cloud home, and it runs
   under Podman: off, reason `podman` (`:87`). Podman is
   `container=podman` or a set `OMB_PODMAN_SERVICE` (`:47-48`). The
   comment says that the self-check and the profiles are proven under
   Docker only (`:44-46`).
   After v0.1.199, `--local-vm` of the Podman installer puts the socket of
   the user's Podman in that container, where this step keeps the box off (changed after v0.1.198: see the section "Changes up to `551b3a887f`").
4. The platform is not Linux: off, reason `not-linux` (`:88`). The steps
   after this one did not change.

- **The server image** is `OMB_SERVER_IMAGE=1`, or `OMB_IMAGE=server`
  from older builds (`detect.ts:36`, `:40-41`). The comment says that the
  marker is not `OMB_IMAGE`, because an install's `.env` names the image
  in `OMB_IMAGE` and a Compose `env_file` would replace it (`:33-35`). The
  Dockerfile sets it (`docs/bot-box.md:53-55`). This update did not read
  the Dockerfile.
- **`OMB_BOT_BOX=required`** is a new fourth value (`detect.ts:52-55`).
  `detectBox` treats it as "on". The installer sets it through
  `deploy/box/compose.box.yaml` (`docs/bot-box.md:62-67`). This update did
  not read the installer.

`BotBox.start` (`server/bot-box/box.ts:349-377`) now keeps two marks:
`required` (the value is `required`) and `shown` (`required`, or the
server image) (`:354-355`). Then:

1. The box is off: `start` writes the log line and returns.
   With `required` the line says "REQUIRED but it could not start" and
   that every bot's command is refused. In the server image with no
   `required`, the line says that bots "run beside the server, able to
   read its settings and keys" (`:356-359`, `:377-383`).
2. The box is found: `start` opens the gates in a `try` (`:360-361`). On
   a throw it calls `stop()`, writes "bot box: could not start", and
   throws again, except with `required` or in the server image (`:367-369`).
   There it sets `startFailed`, the reason `start-failed`, and the server
   keeps serving (`:370-372`, comment `:363-366`). Before, a throw left the gates that opened
   before it open, and always stopped the boot.

`wrap` (`box.ts:429-439`):

1. The self-check refused the box: throw `BoxRequiredError` with the
   reason `self-check-failed` (`:430`).
2. No runner and `refusing()`: throw `BoxRequiredError` with the reason of
   the detection (`:431-432`).
3. No runner: return `null`, and the spawn runs with no box, as before
   (`:433`).

`refusing()` is true after `start-failed`, or with `required` when the
runner is missing or the self-check refused (`box.ts:450`). The error has
the code `EBOXREQUIRED` and a text that names the reason, "The bot's
command was not run" and "Settings, under Updates" (`:233-243`, reasons at
`:220-229`). `spawnCli` calls `wrap` through `boxedSpawn`, so the throw
leaves `spawnCli` at once (`server/procs.ts:352`). How a turn shows this
text to the person is not verified.

What still runs with no box: a server image with no `required` whose
detection gives off (for example `no-bwrap` or `userns-refused`) runs each
bot with no box and a log line (`box.ts:381`). A Cloud home whose gates
fail still stops its start, as before (`:369`).

### The self-check now acts

1. The boot passes `nestedUserns` when the server shows a sandbox state,
   and the mutations of `OMB_BOX_SELF_CHECK_MUTATE` (`boot.ts:49`). The
   variable is "For the image's CI only", and it weakens only the boxes of
   the self-check (`:17-24`).
2. A self-check that cannot run, or a probe with no answer, now goes to
   `noteChecks` with an `error` (`boot.ts:53`, `:57`). Before, a throw
   left no result.
3. `noteChecks` (`box.ts:506-516`) acts only with `required` and a runner
   (`:509`). A failed check that must pass, or an `error` ("no-answer"),
   sets the refusal for the life of the process (`:510-512`). It writes a
   log line, and stops each box that already runs (`:513-515`).
4. `stopRunningBoxes` reads `/proc` for `bwrap` children of the server and
   sends `SIGKILL` to each process group (`box.ts:299-323`). It runs on
   Linux only (`:317`). An engine that is kept warm stops too (comment
   `:513-514`).
5. A server image with no `required` keeps each box on with a failed
   check (`box.ts:509`). A Cloud home does the same.
6. The feature page says: "Turns in the seconds before the check has run
   are not held back" (`docs/bot-box.md:77`). The check starts 5 s after
   the start and can take up to 60 s (`boot.ts:27`, section 3.11).

The checks that only warn are in one list that the installer shares:
`keyring-denied`, `hostname-private`, `cpu-list-readable`,
`fly-api-hidden`, `egress-public-allowed` and `nested-userns-blocked`
(`shared/bot-sandbox.ts:30-35`). Each other failed check must pass
(`:38-40`). `keyring-denied` is the only check that proves the seccomp
filter is on, and it only warns. So a required box with a filter that does
not load still runs turns. This is an inference from the list and from
section 3.11.

Probe changes (`server/bot-box/box-probe.ts`):

- The keyring call tries `python3`, then `perl`, because the server image
  has no `python3` (`:54-61`). The check passes only on `errno 1`
  (`EPERM`). With neither program it fails (`:62-75`).
- `nested-userns-blocked` runs `unshare --user true` in the box, only on a
  self-hosted box (`:180-185`). It passes when the call is refused. The
  feature page says that bots can make user namespaces, because
  `bubblewrap` runs without `--disable-userns` (`docs/bot-box.md:217-221`).
- The probe and `box-check --exec` read the output on `close`, or 2 s
  after `exit`, as UTF-8 (`server/bot-box/self-check.ts:160-171`). The
  comment says that on `exit` the last line can be missing, and then "a
  required box would refuse every bot over a self-check that passed".

`box-check.js --exec -- COMMAND` runs one command in a box that is planned
as a bot's turn, in the server's own data folder and HOME, with no network
(`server/bot-box/box-check.ts:4-6`, `:25-63`). It needs `OMB_DATA_DIR`
(`:27`). It makes the bot folder `box-check-exec` and removes it after,
when it made it (`:21-22`, `:36`, `:61`). It exits 126 when the box
cannot start (`:53`).

### What the admin and the updater see

- `GET /api/config` gets `botSandbox` with `state` (`on`, `off`,
  `refusing`), `reason`, `required`, `checks` (with `warned`) and
  `podman` (`server/index.ts:11531`, `shared/bot-sandbox.ts:9-28`). The
  field is there only when the server image or `required` shows it
  (`box.ts:452-462`, `shared/bot-sandbox.ts:43-45`). The desktop app, a
  Cloud and a server from source send nothing new (test
  `server/bot-box/box.test.ts:330`). This update did not read the window.
- `GET /api/health/engines` answers `{ engines: 0, sandbox: "refusing" }`
  while the box refuses (`server/routes/instances.ts:170`). The comment
  says that an update that leads there is rolled back by
  `deploy/update.sh` (`:153-155`). It is a service route, so a loopback
  caller with no session can read it (security-model section 3.4).

### The server's own engine reads and a HOME that a bot can write

`hardensServerReads()` is true when the server shows a sandbox state and
the box is on or refuses (`box.ts:446`). Then:

1. Codex reads of the account and of the model list run `codex app-server
   -c model_provider="openai"` (`server/drivers/codex-identity.ts:18-30`,
   `:43`, `server/drivers/codex-catalog.ts:125`). The comment says that a
   provider with an `auth.command` in `~/.codex/config.toml` runs when
   `codex app-server` lists models, "seen with codex-cli 0.160.1"
   (`codex-identity.ts:18-24`). These reads run outside the box: they call
   `spawnCli` with no `box` and the default owner.
2. A background Claude call is isolated, whatever
   `OMB_CLAUDE_INHERIT_USER_CONFIG` says
   (`server/drivers/claude-background.ts:30-38`,
   `server/drivers/claude.ts:1650-1655`). The comment says that a call that
   loads `~/.claude/settings.json` runs its `apiKeyHelper` and hooks,
   "seen with Claude Code 2.1.321". Isolated adds `--strict-mcp-config`
   and `--setting-sources project` (`claude-background.ts:25-28`). A Claude
   turn still follows the switch.
3. On a Cloud home, `hardensServerReads()` is false, and the reads stay as
   they were (test `server/bot-box/box.test.ts:357-368`). A box with no
   home of its own binds the server's HOME read-write
   (`server/bot-box/plan.ts:268`). So the Codex reads of a Cloud home can
   load a provider that a Codex bot wrote. This is an inference: this
   update did not verify which `CODEX_HOME` the account read of a Cloud
   home uses (`codex-identity.ts:12-16`, `server/drivers/codex.ts:1404`).

The tests `server/drivers/planted-home-config.test.ts:20`, `:26` check the
arguments. With `OMB_REAL_ENGINE_CHECKS=1`, `:66`, `:77` and `:88` run the
real CLIs against a planted HOME, never the real one (`:4`).

### The Kimi folders of a Team Cloud (`cd3cb098f4`)

1. `EngineFolder` gets `folders`: the folders of shared files that the
   engine replaces by a rename (`server/engine-homes/layout.ts:54-57`).
   The comment says that a copy "would keep a refresh token the team's has
   since spent", and that "a box can rename into a bound folder but not
   over a bound file".
2. Kimi gets `folders: ["credentials", "oauth"]`. The comment says that
   kimi-code 2.5.2 renames a refresh into place and throws when it cannot,
   and that its refresh lock must be one for every audience
   (`layout.ts:70-73`).
3. `homedSpawn` returns `signInFolders`. A shared file in such a folder
   goes to the folder's `files` list (`layout.ts:132-150`). The loop reads
   every engine of `ENGINE_FOLDERS`, not only the engine of the spawn
   (`:133`).
4. The plan binds each folder read-write at its source path, when its
   target is under the audience home (`server/bot-box/plan.ts:326-328`).
   `boxedSpawn` passes it (`server/procs.ts:348`).
5. So each audience box on a Team Cloud, of any engine, can write the
   team's Kimi sign-in folders. Before, it could write the team's shared
   sign-in files (section 3.9).

### Problems of `changelog.md` section 5

- "A secret or an access right in the wrong place": partly fixed for a
  self-hosted server. A bot no longer runs with no box where the installer
  asked for one, and a planted config no longer acts on the server's own
  reads there. Not fixed for a Cloud home and for the server image with no
  `required` (above). The Kimi folders add write reach for each audience.
- "The person's own engine config reaches the bots": the reverse case, a
  bot's config that reaches the server, is fixed for two reads on a
  self-hosted box only.
- "One slow or stuck part blocks all the others": a server image whose
  gates fail keeps serving and refuses spawns, and does not stop
  (`box.ts:363-372`).
- "The updater loops, sticks or breaks the window": `/api/health/engines`
  counts no engine while the box refuses, so the updater rolls back
  (`instances.ts:153-157`). The updater script was not read.
- "Sign-in to an engine, and engine CLIs that change": `cd3cb098f4`
  answers a Kimi sign-in that stopped after a few minutes (commit title).
- No commit of the range reverses a change of section 6.

### Lines that moved

From `b73c43d5e` to `eb9059671` (hunk headers of `git diff -U0`):

- `server/bot-box/box.ts` (548 lines, was 416 at `b73c43d5e`): lines up
  to 4 stay, lines 5 to 16 move by 2, and lines 18 to 214 move by 3. Line
  215 becomes `:218-243`. After it the moves grow at each hunk. The class
  `BotBox` is now `:325-546`, `wrap` is `:429-439`, `enabled` is `:441`,
  `report` is `:518`, and `stop` is `:536-545`.
- `server/bot-box/detect.ts` (94 lines): lines 5 to 31 move by 2, and
  `detectBox` is now `:83-94`.
- `server/bot-box/boot.ts` (61 lines), `self-check.ts` (182),
  `box-probe.ts` (227) and `box-check.ts` (108): see the cites above.
- `server/bot-box/plan.ts` (450 lines): lines 11 to 80 move by 1, lines 82
  to 84 move by 2, lines 85 to 320 move by 5, and each line after 320
  moves by 8.
- `server/engine-homes/layout.ts` (144 lines): `ENGINE_FOLDERS` is
  `:61-75`, not `:57-68`. The shared lists are `:62-73`, not `:59-66`.
- `docs/bot-box.md` (296 lines): lines after 54 move by 28, and lines
  after 182 move by 45. So `:59` is `:87`, `:185-194` is `:230-239`,
  `:188-190` is `:233-235`, `:227-229` is `:272-274`, `:235-244` is
  `:280-289`, `:240` is `:285` and `:251` is `:296` (checked by the
  text).
- `server/drivers/claude.ts`, `server/procs.ts` and `server/index.ts:725`
  (`startBotBoxAtBoot`, `:724` at `b73c43d5e`): `claude.ts` and
  `procs.ts` have no line move in this range.

## Changes up to `26a102f16` (v0.1.195)

This update reads the commits from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195) that change the box or the parts around it.
Each line number in this section is at `26a102f16`. The release note of
v0.1.194 says: "on Cloud homes, a bot's old access to an MCP server stops
as soon as you change or remove it", and "a provider key written in lower
case (such as `openai_api_key`) is kept away from engine tools like its
upper-case spelling". The note of v0.1.195 says: "Bots can reach sites
inside your office network", and "Claude's questions now reach you in Full
access too".

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A token of the MCP broker that a conversation stops using is revoked, not only forgotten. A save that changes or removes an MCP server revokes the tokens that carried it | `511f982d56`, `d45191b754` | v0.1.194 | `server/bot-box/broker-mcp.ts:22-39`, `:69-79`, `:90-97`; `server/bot-box/box.ts:67`, `:420` | 3.8 |
| The engine drivers strip the provider keys in every letter case | `29c1044b86` | v0.1.194 | `server/credential-env.ts:59-75` | 3.4 |
| Four names join the `OMB_` allow list of the box | `a4f3367465`, `dfd5e0fe70` | v0.1.194, v0.1.195 | `server/bot-box/env.ts:30-31`, `:38` | 3.4 |
| The egress gate sends a site that an admin listed to the network connector of the team | `1cd841ae0e`, `0f1f051311` | v0.1.195 | `server/bot-box/egress-gate.ts:5-7`, `:27`, `:51-56`, `:101-117`, `:140-152`; `server/bot-box/box.ts:22`, `:393`; `server/network-route.ts:1-11` | 3.5 |
| Claude runs on the Agent SDK. The permission socket and the permission proxy are gone | `963b643762`, `8b015a5728` | v0.1.195 | `server/drivers/claude.ts:1007-1024`; `server/procs.ts` (no `brokerSocketPath`) | 3.7, 3.16, 4, 6 |
| On a Team Cloud a Claude subscription sign-in stays in the home of its person | `680813cc4b` | v0.1.194 | `server/engine-homes/layout.ts:49-51`, `:66`, `:146` | 3.9 |
| The retired CLI engine of the SDK coding engine's vendor reads no home; every box still masks its folder. Not true at `68e42e6e61`: the engine is back (`9364a21d41`, v0.1.196), see the batch 23 section | `cf593b08db`, `08555d2757` | v0.1.194 | `server/engine-homes/layout.ts:68-69`; `server/process-room.ts:12` | 3.9, 3.13 |
| The own MCP servers of a Codex bot go in the config of the thread, not on the command line | `b13a408317` | v0.1.195 | `server/drivers/codex-mcp-mount.ts:12-21`, `:41-43`, `:53-62` | 3.4 |

### Stale MCP broker tokens

Section 3.8 says that the token of a conversation slides with each turn.
`broker.touchThread(threadId)` extends each thread-bound token of the
conversation (`server/bot-box/broker-mcp.ts:59`,
`server/bot-box/broker.ts:238-240`). Before this range, a token that the
conversation stopped using was only removed from the memory map. The next
turn still slid it, so the old headers stayed usable through the broker.

Now each entry of the map keeps its broker (`broker-mcp.ts:22-24`).
`revokeRemembered` revokes the token at the broker and removes the entry
(`:26-32`). It runs:

1. When no URL server is left for the conversation (`:70`).
2. When a new token is made, because the servers changed or the lookup
   failed (`:73-76`).
3. When the map passes 10,000 entries (`:21`, `:78`).
4. When a save of the config changes or removes a server that a token
   carries (`onConfigSaved`, `:34-39`). The compare is
   `isDeepStrictEqual` of the stored entry. At `741b0e8684` the hook is
   `:47-49`, a reload of `config.json` also revokes, and a change of only
   `resultBudget` revokes nothing (changed after v0.1.198: see the section "Changes up to `741b0e8684`").

A server that failed when the engine started gets a new token on the next
turn. `d45191b754` changed how: the turn that reported the failure still
uses the token for its other servers. So the retry only sets the
fingerprint to `""` (`:90-97`). The next turn cannot match it, and it
revokes the token and makes a new one.

Two gaps stay:

- Only `cfg.mcpServers` fires a revoke. On a Team Cloud the own MCP keys
  and sign-ins of a member are in `people-connections/`
  (`server/team-connections.ts:7-8`, `:216-221`). A change there revokes
  nothing until the next turn of that conversation.
- A token marked stale stays valid until the next turn, or until the
  thread TTL of 24 h (`server/bot-box/broker.ts:19`).

### The egress gate and the network connector

`openBoxEgressGate` takes a new option, `upstream` (`egress-gate.ts:27`).
The box gives it `networkRoute` (`box.ts:22`, `:393`). `networkRoute`
reads a router that only a Team Cloud sets (`server/network-route.ts:8-11`).
`0f1f051311` moved this seam into its own file, so that the box bundle
does not load the WebSocket package (`network-route.ts:1-2`).

For each request, the gate asks the router first, before it resolves a
name (`egress-gate.ts:101`, `:140`). At `741b0e8684` a `CONNECT` host is
first read as a URL reads it, so the router sees the address that a
resolver reaches (`egress-gate.ts:58-71`, `:147`) (changed after v0.1.198: see the section "Changes up to `741b0e8684`"). A site that an admin listed goes to
its connector, and the public-address check does not run for it. When the
site is not reached, the gate answers 403, 502 or 503 (`:51-56`). For
`CONNECT` the line goes in the header `X-Omb-Network` (`:146`). The
connector path does not call `refuse`, so the refusal count and
`onRefusal` do not see it (`:77-80`). The connector itself is in
[`guarded-requests.md`](guarded-requests.md), section "Changes up to
`26a102f16`".

### The permission socket is gone

Section 3.7 says that the permission socket of the question and approval
tool is `<data folder>/perm-<tag>.sock`, bound read-write into the box,
with mode 0600 set after `listen`. At `26a102f16` this is no longer true:

- The Claude driver runs one long-lived Agent SDK `query()` for each
  thread. The SDK starts the installed CLI through `claudeSpawner`, with
  the box options of the driver (`server/drivers/claude.ts:1015-1022`).
- A permission ask goes through `canUseTool` (`:1014`), over the control
  protocol of the CLI process. The question tool is an MCP server inside
  the server process (`:1013`).
- `963b643762` deletes `server/permission-proxy.ts`. `8b015a5728` deletes
  `brokerSocketPath` from `server/procs.ts`. The test
  `server/bot-box/ask-socket.linux.test.ts` is deleted.
- The box spawn of Claude binds only the folder of the hook token,
  read-only (`claude.ts:1020`). The token file is written at 0600 (`:828`).

So the open risk "a short time with the default mode" of the socket is
gone. The rows "Permission socket" of sections 4 and 6, and the answers of
section 3.16 to `security-model.md` and `engine-process-lifecycle.md`, are
true only up to `eb9059671`.

### The environment

- The drivers now strip the provider keys in every letter case, with one
  helper (`server/credential-env.ts:69-75`). The workspace strip was
  already without case at `eb9059671`. The box allow list still compares
  with case (`server/bot-box/env.ts:69-73`). So the difference of section
  3.4 stays, from the other side.
- Four names join the `OMB_` list: `OMB_SPEECH`, `OMB_VIDEO_GENERATION`
  (`env.ts:30-31`), `OMB_GATE_SEARCH`, `OMB_GATE_RECORD` (`:38`).
- A Codex bot's own MCP servers go as `mcp_servers.*` keys in the config
  of `thread/start` and `thread/resume` (`codex-mcp-mount.ts:12-21`). The
  reason: Windows refuses a command line of more than 32,767 characters,
  about 40 URL servers. `env_vars` still holds names only (`:41`), but the
  literal env table now goes to the thread config, not to argv (`:43`).
  `customServerEnvBox` is now `:53-62`.

### Sign-ins on a Team Cloud

`EngineFolder` gets `personal` (`server/engine-homes/layout.ts:49-51`): a
personal plan's sign-in is "never the team's file, copied to another home
or bound into another person's box". Claude `.credentials.json` is
personal (`:66`). `homedSpawn` puts it in `personal`, not in `shared`
(`:146`). The folder of the retired CLI engine has `drivers: []`. No engine
reads it, and every box still masks it (`:68-69`). Changed in v0.1.196:
the engine is back, and the folder has `drivers: ["grokAgent"]` again
(`server/engine-homes/layout.ts:68` at `68e42e6e61`, `9364a21d41`).

### Problems of `changelog.md` section 5

- "A secret or an access right in the wrong place": three fixes. Old MCP
  tokens are revoked (v0.1.194). Keys in a lower-case spelling no longer
  reach the engine children (v0.1.194). The permission socket that each
  process of the box could reach is gone (v0.1.195). New: every bot of a
  Team Cloud reaches every site of its network connectors.
- "The approval model changed": the driver passes `canUseTool` in the
  options of every turn, whatever the approval mode
  (`server/drivers/claude.ts:1014`). Not verified: that the SDK calls it
  when the mode is `bypassPermissions`. The release note of v0.1.195 says
  "Claude's questions now reach you in Full access too".
- No commit of the range reverses a change of section 6 for the box.

### Lines that moved

From `eb9059671` to `26a102f16` (hunk headers of `git diff -U0`), for the
cites of this file outside the section "Changes up to `eb9059671`". The map
starts from the line as it is at `eb9059671`. A cite that was written at
an older commit can point to another line already at `eb9059671`. Then
this map is not a correction. Example: `server/drivers/claude.ts:1230`
was the read-write bind of the permission socket; at `eb9059671` that
line is a `catch`, and the bind does not exist at `26a102f16`.

- `server/bot-box/box.ts`: `:172` is `:174`, `:232-241` is `:234-243`.
- `server/bot-box/broker-mcp.ts`: `:49` is `:66`.
- `server/bot-box/egress-gate.ts`: `:19-23` is `:24-30`, `:33` is `:40`, `:90` is `:122`.
- `server/bot-box/plan.test.ts`: `:68-81` is `:71-84`, `:87-92` is `:90-95`.
- `server/config.ts`: `:426-427` is `:428-429`, `:454-455` is `:457-458`.
- `server/credential-env.ts`: `:5-43` is `:5-44`.
- `server/drivers/chat-mcp-tools.ts`: `:172` is `:184`.
- `server/drivers/claude-background.ts`: `:31-39` is `:30-38` (the doc
  comment `:30-35` and `backgroundIsolated` `:36-38`; corrected in batch 23).
- `server/drivers/claude.ts`: `:734` is `:546`, `:1230` is `:1027`.
- `server/drivers/codex.ts`: `:1407` is `:1404`.
- `server/engine-homes/engine-homes.ts`: `:92` is `:96`.
- `server/engine-homes/layout.ts`: `:44-50` is `:45-54`, `:65-68` is `:70-73`.
- `server/index.ts`: `:721` is `:722`, `:723` is `:724`, `:725` is `:726`, `:5817-5820` is `:5814-5817`, `:7896-7898` is `:7889-7891`, `:7897` is `:7890`, `:7989` is `:7982`, `:11536` is `:11531`, `:12930` is `:12929`.
- `server/process-room.ts`: `:13-45` is `:12-36`, `:213-219` is `:204-210`.
- `server/routes/instances.ts`: `:157` is `:170`.
- Not mapped: `server/drivers/claude.ts:1229` (the turn spawn; now
  `claudeSpawner`, `:1015-1022`), `server/engine-homes/box.linux.test.ts:62-66`
  (the text is gone). The short cites `claude.ts:328-335`, `:340-346`,
  `:441-453` and `procs.ts:738-743` name the permission socket, which is
  removed at the tag.

### From other groups of this update

Each line number is at `26a102f16`.

- **Telemetry names in the box.** The allow list adds
  `QWEN_TELEMETRY_ENABLED` and `QWEN_USAGE_STATISTICS_ENABLED`
  (`server/bot-box/env.ts:17-18`). The Gemini and Kimi opt-outs pass by
  the prefixes `GEMINI_` and `KIMI_` (`:50-51`). Two Claude names were
  added and removed on the same day (`430f49b319`, `9f911a590d`).
- **Read-write paths for ACP.** An ACP launch can name read-write box
  paths, `rw` beside `ro` (`server/drivers/acp/core.ts:528`, `:1439`).
  `rw` is part of the key of the process contract, so a change starts a
  new process (`8c372723c1`).
- **The Antigravity profile box.** `antigravity-acp` is read-write and
  `antigravity-acp/omb-skills` is read-only. The reason: on Linux, a
  nested mount does not stop a rename of its parent
  (`server/drivers/antigravity-profile-paths.ts:10-14`). The user is
  `server/drivers/antigravity-acp.ts:383`.
- **The user hooks of Claude.** `OMB_CLAUDE_USER_HOOKS` counts only when
  it is exactly `1` in the environment of the server process
  (`server/drivers/claude.ts:839-845`, `server/drivers/claude-hooks.ts:38`).
  `security-model.md` has the details.
- **Lent computers** (`40d92c8e76`, v0.1.194).
  - The route out through a lent computer prefers `computerId`, then the
    typing session, then the newest (`server/device-links.ts:90-107`).
  - The server keeps the typing session of each turn in memory, at most
    2,000 (`server/sending-sessions.ts:31-42`).
  - A new turn on another lending computer closes the open Chrome door
    (`server/host/browser.ts:318-322`). At `741b0e8684` it is
    `server/host/browser.ts:328-337` (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
  - A computer record matches by its environment ids before its name, and
    keeps at most 8 ids (`server/lent-computers.ts:76-91`).

## Changes up to `68e42e6e61` (v0.1.198)

This section covers the commit of the range `2bd09a761d..68e42e6e61`
(batch 22) that touches the computers of a bot: `9c201caf8e` (v0.1.198),
`vm.job` of the script Skill Burger. The files that this file cites do not
change from `26a102f16` to `2bd09a761d` (not true: see the batch 23
section at the end of this file). Each line number in this section
is at `68e42e6e61`. One reader read the commit and the changed files, and
the lead checked the key claims against the code. The box itself does not
change. [`chat-ui.md`](chat-ui.md) has the whole runtime of `vm.job`.

No research file recorded the background command of the cloud computer
before. This commit uses it, so this section records it.

### 1. A background command on the cloud computer

The tool `exec` with `background: true` calls `startInBackground`, and
`exec_status` calls `backgroundStatus` (`server/cloud-computer-tools.ts:147-148`).

1. **Start.** `POST /sandboxes/<id>/commands` with `detached: true`
   (`server/cloud-computer-background.ts:90-94`). An error of 500 or more
   says "The command may have started" (`:96-98`).
2. **The process id.** The bot gets `bg-<n>-<tag>`. The tag is the first
   8 hex characters of the sha256 of the computer id (`:11`, `:51-54`).
   An id from another computer is refused with `OTHER_COMPUTER` (`:141-142`).
3. **The answer of the start** says that the end does not resume the turn
   and does not notify a delegator. The bot must check with
   `exec_status` in the same turn, or report the work as unfinished with
   the process id (`:104`).
4. **A relay that drops `detached`.** The computer runs the command to its
   end, and the answer is `status: "finished"` with the result (`:71-78`,
   `:101`).
5. **Status.** `GET /sandboxes/<id>/commands/<pid>?tailBytes=...`
   (`:156`). The wait is at most 60 s (`:13`), with a read each 2 s (`:16`).
   A 404 is `UNKNOWN_PROCESS` (`:164`). The output tails are 4,000
   characters of stdout and 2,000 of stderr (`:14-15`). The status is
   `running`, `lost` or `finished` (`:109`).
6. **Keep awake.** A tracked background command keeps the computer awake
   for up to 2 h, because the vendor bills while a computer is on (`:18-19`,
   `:82-88`). The idle-sleep check calls `backgroundCommandRunning`
   (`server/host/cloud-computer-power.ts:104`).
   - The tracked list is a `Map` in memory, with at most 20 commands for
     each computer. A 21st command removes the oldest from the list
     (`server/boat-command.ts:55-64`).
   - After a server restart the list is empty. Then the idle sleep does
     not wait for a command that still runs. Whether the computer then
     sleeps and stops the command is not verified.

Commit `9c201caf8e` changes only two lines of
`cloud-computer-background.ts`: `OTHER_COMPUTER` and `UNKNOWN_PROCESS` are
now exported (`:30-32`).

### 2. What `vm.job` adds on the cloud computer

- **Cloud computer only.** The start first runs `true` through
  `/api/internal/vm-exec` with a 10 s limit. When a VM or VPS desktop
  answers, the job is refused (`server/skill-burger/executors.ts:271-274`).
- **The door.** The job goes through `/api/internal/computer/mcp` with
  the turn's capability of kind `computer`, the same door as the bot's own
  `exec` (`executors.ts:258-259`). No token reaches the program or the
  saved run.
- **A folder on the computer.** The wrapper writes the output and the exit
  code to `$HOME/.skill-burger-jobs/<dir>/` (`executors.ts:228-249`). The
  folder name allows only `[A-Za-z0-9._-]`, at most 120 characters
  (`:231`, `:239`). When the computer forgets the process, the server
  reads the folder (`:262-267`). With no `exit` file, the job is `lost`.
- **The args in the command text.** The run's args are exported as shell
  variables in the command text that goes to the vendor
  (`executors.ts:245-248`). So they are in the process list of the
  computer and in the request to the vendor.
- **No clean-up.** Nothing removes the folder. The full output stays on
  the disk of the computer (`executors.ts:230`, `:248`).

### 3. The problems of `changelog.md` section 5

| Problem | In the new code | Where |
|---|---|---|
| State lost at a restart | The keep-awake list of a running command is in memory | `server/boat-command.ts:55-56` |
| A secret or an access right in the wrong place | The args are in the remote command text. The output stays on the disk of the computer with no redaction | `executors.ts:245-248`, `:230` |
| A turn or a wait that does not end | The end of a job wakes nobody. The bot must check again | `server/skill-burger/script/burger.ts:72` |

Line counts at `68e42e6e61`: `server/cloud-computer-background.ts` 184,
`server/skill-burger/executors.ts` 369. Read in part:
`server/boat-command.ts` (50-66), `server/cloud-computer-tools.ts` (33,
147-148).

Not verified:

- Whether the computer sleeps and stops a job when the keep-awake list is
  empty after a restart.
- Whether the vendor can answer "lost" or 404 for a process that still
  runs.
- Whether `/api/internal/computer/mcp` applies the approval level of the
  bot to an `exec` of a job.

## 2. Files read completely

All paths are in the reference clone at `42f86aefd`.

### Group `box-core`

- `docs/bot-box.md` (251), `server/bot-box/box.ts` (411),
  `server/bot-box/plan.ts` (436), `server/bot-box/boot.ts` (47),
  `server/bot-box/detect.ts` (73), `server/bot-box/hidepid.ts` (6),
  `server/bot-box/program-trust.ts` (41).
- Tests: `box.test.ts` (313), `plan.test.ts` (402), `detect.test.ts` (31),
  `program-trust.test.ts` (118), `turn-bot-folder.test.ts` (124),
  `hostile-home.test.ts` (101), `shutdown.test.ts` (65),
  `command-line-paths.linux.test.ts` (80), `box-cleanup.linux.test.ts` (59),
  `hardlink.test.ts` (48), `hardlink.linux.test.ts` (44), all in
  `server/bot-box/`.
- Ranges: `server/procs.ts` 330-470. `server/index.ts` 715-730.
  `server/drivers/claude-endpoint-folder.ts` 1-12.
  `server/drivers/acp/exit-report.ts` 14-24. `server/env-path.ts` lines 7,
  121, 137.

### Group `box-checks-bridge`

- `server/bot-box/seccomp.ts` (74), `self-check.ts` (174), `box-check.ts`
  (53), `box-probe.ts` (202), `bridge.ts` (36), `box-bridge.ts` (63),
  `relay.ts` (128).
- Tests: `seccomp.test.ts` (37), `self-check.linux.test.ts` (53),
  `bridge.test.ts` (78), `relay.test.ts` (101), `probe-box.test.ts` (81),
  `ask-socket.linux.test.ts` (69).
- Ranges: `deploy/install.sh` 36, 905-960. `server/drivers/claude.ts`
  325-350, 440-460, 1230. `server/drivers/antigravity-auth.ts` 65-130.
  `server/drivers/antigravity-acp.ts` 376-384, 642-644.
  `.github/workflows/ci.yml` 120-126, 211-218.

### Group `env-egress`

- `server/bot-box/env.ts` (95), `env.test.ts` (163), `egress-gate.ts` (133),
  `egress-gate.test.ts` (153), `harness-gate.ts` (88), `harness-gate.test.ts`
  (130), `git-push-guard.ts` (154), `git-push-guard.test.ts` (160),
  `sign-in-masks.ts` (70), `sign-in-masks.test.ts` (213),
  `sign-in-masks.linux.test.ts` (84), `tool-caches.ts` (127),
  `tool-caches.test.ts` (233), `tool-caches.linux.test.ts` (69),
  `retained-upload.linux.test.ts` (50), all in `server/bot-box/`.
- `server/browser/egress/policy.ts` (163).
- Ranges: `server/drivers/acp/core.ts` 105-125, 228-240, 322-360, 515-540,
  866-884, 1078-1092, 1415-1452. `server/credential-env.ts` 1-60.
  `server/browser/egress/gate.ts` 60-110. `electron/egress-addresses.mjs`
  15-103. `server/engine-homes/layout.ts` 53-124.
  `server/drivers/codex-shared-home.ts` 18-30, 140-156.
  `server/drivers/acp/opencode-go.ts` 712-720. `server/drivers/pi-agent-dir.ts`
  1-8. `server/mcp-environment.ts` 30-37.

### Group `broker`

- `server/bot-box/broker.ts` (246), `broker.test.ts` (165), `broker-env.ts`
  (89), `broker-env.test.ts` (60), `broker-headers.ts` (63),
  `broker-headers.test.ts` (168), `broker-mcp.ts` (85), `broker-mcp.test.ts`
  (143), `broker-mcp-refusal.ts` (31), `broker-mcp-refusal.test.ts` (157),
  `broker-probe.ts` (49), `broker-probe.test.ts` (66), all in
  `server/bot-box/`.
- `server/testing/saved-key-broker-host.ts` (44),
  `server/team-personal-mcp-broker.e2e.test.ts` (113),
  `server/mcp-app-connections-box.test.ts` (113),
  `server/github/git-access.ts` (44), `server/github/git-env.ts` (53).
- Ranges: `server/procs.ts` 425-456, 730-743. `server/mcp-result-budget.ts`
  1-40. `server/host/mcp-config.ts` 60-95. `server/host/mcp-servers-host.ts`
  94-175.
- Not read again: `server/bot-box/broker-github.ts`. Its facts come from
  [`github-sign-in.md`](github-sign-in.md).

### Group `limits-attachments`

- `server/box-memory.ts` (39), `server/box-memory.test.ts` (45),
  `server/box-cpus.ts` (7), `server/box-attachments.ts` (50),
  `server/box-attachments.test.ts` (129),
  `server/box-attachments.linux.test.ts` (65), `server/local-vm-box.ts` (29),
  `server/local-vm-box.test.ts` (36), `server/bot-memory-cap.ts` (460),
  `server/bot-thread-limits.ts` (36), `server/cache-sweep/limits.ts` (55).
- Ranges: `server/data/engine.ts` 60-140. `server/perf/process-health.ts`
  1-30, 90-181. `server/process-room.ts` 1-46, 211-233.
  `server/drivers/codex-process.ts` 1-30. `server/process-limits.ts` 48-58,
  73-83. `server/engine-memory.ts` 1-61, 76-88, 871-872.
  `server/attachments.ts` 185-215.

### Group `callers-ui`

- `server/drivers/codex-mcp-mount.ts` (77), `server/engine-homes/layout.ts`
  (124), `server/host/team-box-scope.ts` (42),
  `server/drivers/claude-box.test.ts` (237),
  `server/drivers/antigravity-box.linux.test.ts` (54),
  `server/engine-homes/box.linux.test.ts` (73),
  `server/host/team-box-scope.test.ts` (160).
- Ranges: `server/procs.ts` 1-60, 170-200, 300-560. `server/index.ts` 147,
  278, 281, 715-728, 949-950, 1356, 2357, 2784, 6366, 7785-7795, 7970-8020,
  8305, 8317, 9915-9930, 9992, 10174, 12039, 12200, 12235-12252.
  `server/drivers/acp/core.ts` 23, 78, 100-130, 520-545, 670-690, 920-945,
  1438-1452. `server/routes/cloud-signed.ts` 1-95, 160-180.
  `server/cloud-health.ts` 37-38, 269-270, 292-298, 364.
  `server/drivers/pi.ts` 188-245, 410-435, 900-912.
  `server/drivers/muse-code.ts` 90-100, 225-240, 280-305.
  `server/env-path.ts` 105-175. `server/engine-install.ts` 130-192, 228-245.
  `server/drivers/session-idle.ts` (lines with "box").
  `src/components/ComputerPanel.tsx` 133-189, 368-376, 543-618, 1090-1112,
  1512-1525. `src/locales/en.json` 545-551, 1318, 5285-5334, 6999, and a
  search for box, sandbox, bubblewrap, isolation and egress.
  `server/config.ts` 346, 454-455. `server/routes/status.ts` 41-66.

### Group `history`

- `server/container-runtime-probe.ts` (38),
  `apps/docs/content/docs/changelog/index.mdx` (15), and the files above
  that it read again for the current lines.
- Release notes: `announcements/releases.json` (v0.1.154 to v0.1.184, lines
  1-30, 135-190 and single lines found by a search), and the GitHub release
  notes of the older releases (`gh release view`).
- Git history: `git log` of `server/bot-box/`, `docs/bot-box.md` and
  `server/box-*.ts`, and the commits named in section 8.
- Ranges: `server/oom-score.ts` 1-30. `server/cloud-health.ts` 232-250,
  355-368. `server/container-computer.ts` 245-262.
  `server/container-computer.test.ts` 309-377. `server/cloud-secrets.ts`
  lines 5-27.

### Group `box` of the update to `238f2c67e`

All lines at `238f2c67e`. One reader read each commit diff of the section
"Changes up to `238f2c67e` (v0.1.187)" completely, and these files:

- Completely: `server/bot-box/plan.ts` (442, was 436),
  `server/bot-box/box.ts` (412, was 411), `server/bot-box/egress-gate.ts`
  (140, was 133), `server/browser/egress/policy.ts` (165, was 163),
  `server/browser/egress/gate.ts` (437), `server/browser/egress/names.ts`
  (135, new), `server/vps-computer-rpc.ts` (224, new),
  `server/local-vm-box.ts` (29, no change),
  `server/local-vm-availability.ts` (62).
- Ranges: `server/harness-budget.ts` 1-18. `server/cloud-home.ts` 1-80. `server/vps-computer-rpc.test.ts` 160-286
  (of 286). `server/bot-box/plan.test.ts` 66-82 (of 417).
  `server/bot-box/box.test.ts` 69-80 (of 322).
  `server/bot-box/egress-gate.test.ts`: the test names (171 lines).
  `server/browser/egress/policy.test.ts` 130-134. `server/index.ts`
  716-723, 5634, 5810-5820, 7840-7915, 7962-8025, 11491-11530, 12772,
  12926-12935. `server/attachments.ts` 185-240. `server/workspace-backup.ts`
  20-70. `server/drivers/claude.ts`: the lines with `perm-`, `0o600`,
  `spawnCli(`, `OMB_CLAUDE_INHERIT_USER_CONFIG` and `customMcpFailed`.
  `server/drivers/chat-mcp-tools.ts` 167-172. `server/bot-box/detect.ts`
  25-40. `docs/bot-box.md`: the diff of line 12.
- There is no folder `server/egress/`. The egress code is in
  `server/browser/egress/`.

### Group `box` of the update to `fa1a92378`

All lines at `fa1a92378`. One reader read the three commit diffs
(`57837c9aa`, `a1b649aea`, `ae8c7cbde`) completely, the net diff of
`server/bot-box/` from `238f2c67e`, and these files:

- Completely: `server/bot-box/seccomp.ts` (84, was 74),
  `server/bot-box/seccomp.test.ts` (52), `server/bot-box/broker.ts` (253,
  was 246).
- Ranges: `server/bot-box/box.ts` 1-12, 150-190, 225-245, 280-320, and the
  lines with `seccompFile` or `openSync` (of 416).
  `server/bot-box/box.test.ts` 1-12, 105-142 (of 335).
  `server/bot-box/broker.test.ts` 150-172 (of 172). `server/atomic.ts` 1-80
  (of 142). `server/bot-box/broker-env.ts` the lines with `https://`.
  `server/bot-box/broker-mcp.ts` the lines with `upstream`.

### Group `box-and-security` of the update to `eb9059671`

All lines at `eb9059671`. One reader read the whole backend diff of
`3ef5c5b61e` (`server/`, `shared/`), the diffs of `cd3cb098f4` for
`server/bot-box/plan.ts` and `server/engine-homes/layout.ts`, of
`52e796a492` for `server/bot-box/broker-probe.ts`, and of `ab2fba1369`,
`ac1c8436d6` and `f17564b6d2` for `server/drivers/antigravity-acp.ts`.

- Completely: `server/bot-box/detect.ts` (94), `server/bot-box/boot.ts`
  (61), `shared/bot-sandbox.ts` (45, new),
  `server/drivers/claude-background.ts` (52).
- Ranges: `server/bot-box/box.ts` 1-20, 215-245, 295-548 (of 548).
  `server/bot-box/box-probe.ts` 40-80, 175-210 (of 227).
  `server/bot-box/self-check.ts` 38-45, 135-175 (of 182).
  `server/bot-box/box-check.ts` 1-108 (of 108).
  `server/bot-box/plan.ts` 1-15, 78-92, 260-272, 318-330 (of 450).
  `server/engine-homes/layout.ts` 40-144 (of 144).
  `server/drivers/codex-identity.ts` 1-50 (of 104).
  `server/routes/instances.ts` 150-162. `server/procs.ts` 320-420.
  `server/drivers/claude.ts` 141-142, 1784. `server/index.ts` 278, 725,
  11536 and the diff lines of `3ef5c5b61e`.
  `server/drivers/antigravity-acp.ts` 375-385, 640-646.
  `docs/bot-box.md` the diff of `3ef5c5b61e`, and lines 53-87, 211-226.
- Tests, only to confirm: the names of `server/bot-box/box.test.ts`,
  `detect.test.ts` and `server/drivers/planted-home-config.test.ts`, and
  `box.test.ts` 357-368.

### Checked by the main session

The main session read these lines again at `42f86aefd` and found them as
the readers said:

- `server/bot-box/detect.ts` 1-4, 50-73. `server/bot-box/box.ts` 155-210,
  278-340, 397-411. `server/bot-box/boot.ts` 14-47.
  `server/bot-box/plan.ts` 250-266, 371-390.
- `server/index.ts` 718-726. `server/procs.ts` 344-353, 420-456, 725-743.
- `server/bot-box/broker.ts` 1-20, 186-213, 231-241, and a search for a
  time limit (none). Every production caller of `revokeThread(` (only
  `broker-probe.ts:44`). `server/bot-box/broker-mcp.ts` 40-62.
- `server/bot-box/env.ts` 44-72. `server/bot-box/egress-gate.ts` 28-34.
- `server/bot-box/self-check.ts` 150-173.
  `server/bot-box/self-check.linux.test.ts` 26-52.
  `server/bot-box/box-probe.ts` 160-172. `server/bot-box/seccomp.ts` 56-61.
  `server/bot-box/bridge.ts` 19-30. `server/bot-box/relay.ts` 8-10.
- `server/engine-homes/layout.ts` 57-68. `docs/bot-box.md` 183-251.
  `server/drivers/claude.ts` 326-347, 1230. `server/local-vm-box.ts` 21-29.
  `server/bot-memory-cap.ts` 1-11. `server/box-attachments.ts` 27-44.
- The commit `b5a333128` and its first tag (v0.1.181).

## 3. How it works

### 3.1 The decision at start, and the gates

1. `server/index.ts:721` deletes the Cloud home secret keys from the
   environment of the server. Then `index.ts:722` awaits
   `startBotBoxAtBoot`. The comment says that the decision is made "before
   any engine starts". This is a top-level `await` with no `try`.
2. `startBotBoxAtBoot` calls `box.start` with the data folder, the HOME of
   the server, the port and the deny set `BOX_DENY_ENV`
   (`server/bot-box/boot.ts:14`, `:31`). The deny set is the workspace
   credentials and the control-plane names (`server/credential-env.ts:5-43`).
3. `detectBox` decides one time (`detect.ts:63-73`). The order:
   1. `OMB_BOT_BOX` is `0`, `off`, `false` or `no`: off, reason
      `switched-off` (`:65`, values at `:33-38`).
   2. `OMB_BOT_BOX` is not set and the server is not a Cloud home: off,
      reason `not-cloud` (`:66`).
   3. The platform is not Linux: off, reason `not-linux` (`:67`).
   4. No `bwrap` on `PATH`: off, reason `no-bwrap` (`:69-70`).
   5. The probe fails: off, reason `userns-refused` (`:71`). The probe is a
      `spawnSync` of `bwrap` with five namespaces and `/bin/true`, with a
      time limit of 5 s (`:50-61`). It does not test `--unshare-cgroup-try`
      or `--seccomp`, which a real box uses (`plan.ts:379-381`). Each
      failure of the probe, a time-out too, gets the reason
      `userns-refused`.
   6. Else on. `socat` is optional (`:72`). Without it, a Node bridge takes
      its place.
   - The type `BoxKind` also names `gvisor` and `user` (`detect.ts:9`).
     `detectBox` never returns them.
   - At `eb9059671` the order is at `detect.ts:83-88`. Step 2 also lets
     the server image through, and a new step after it gives `podman` in
     a Podman container. `OMB_BOT_BOX` has a fourth value, `required`
     (`:52-55`). See the section "Changes up to `eb9059671`" (changed in
     v0.1.193).
4. Box off: `start` writes the log line `bot box: off (<reason>)` and
   returns (`box.ts:283-286`). Nothing else changes.
5. Box on (`box.ts:287-312`):
   1. Make `<data folder>/box` with mode `0700`.
   2. Delete old `egress.sock`, `harness.sock` and `broker.sock` without a
      check (`rmSync` with `force`, `:290`).
   3. Open the egress gate, the harness gate and the credential broker, one
      after the other (`:291-293`). If one of them throws, `start` throws.
      The gates that opened before stay open. Then the boot of the server
      fails, because `index.ts:722` has no `try`. At `eb9059671` `start`
      catches the throw, calls `stop()` and closes the gates. It throws
      again only when the box is not `required` and not the server image.
      Else it refuses each spawn with `start-failed`, and the server keeps
      serving (`box.ts:360-372`) (changed in v0.1.193).
   4. Write the seccomp filter to `<data folder>/box/seccomp.bpf` with mode
      `0600`, on Linux x86-64 only (`:231-236`, `:294`). At `fa1a92378` it
      writes a new file and renames it over the old one, so an old file
      with a looser mode gets `0600` too (`box.ts:239`, at `fa1a92378`)
      (changed after v0.1.187).
   5. Make three bridges: egress at port 3128, harness at the port of the
      server, broker at port 18080 (`:295-299`, constants `:29`, `:33`).
   6. Make the `BoxRunner` with the code roots, the folders of the engines
      that the app installed, the deny set, the filter, the broker and the
      tool-cache switch (`:300-307`).
   7. Distrust the program folders in HOME (section 3.9) (`:309-310`).
   8. Write the log line `bot box: on (bubblewrap, socat|node bridges,
      credential broker, seccomp on|unsupported here)` (`:311`).
6. Back in `startBotBoxAtBoot`: the server removes the HOME program folders
   from its own `PATH` (`boot.ts:33`).
7. After 5 s, on a timer that does not keep the process alive, the
   self-check runs one time (`boot.ts:17`, `:36-46`, section 3.11). The
   result goes to `box.noteChecks` and to the log. A failed check does not
   turn the box off. At `eb9059671`, with `required`, a failed check that
   must pass, or no answer, refuses each later spawn and stops each box
   that runs (`box.ts:506-516`) (changed in v0.1.193).

### 3.2 One boxed spawn

All engine processes start through `spawnCli` (`server/procs.ts:407-475`).

1. `boxedSpawn` decides (`procs.ts:345-353`). `box: false` means never. The
   owner `bot` is boxed by default. Another owner is boxed only when the
   caller gives `box`. The request adds the thread and the bot of the
   current turn, a project folder turn (`projectFolderTurn`, `:358-364`)
   and the engine home of a Team Cloud audience.
2. `botBox.wrap` returns `null` when the box is off (`box.ts:329-330`). The
   caller does not branch: the same spawn runs without a box. At
   `eb9059671` `wrap` throws `BoxRequiredError` (`EBOXREQUIRED`) when the
   box refuses, so the spawn does not run (`box.ts:429-433`) (changed in
   v0.1.193).
3. Not boxed: `outsideBoxOptions` runs (`procs.ts:394-405`). An unboxed
   `bot` spawn gets the server's GitHub sign-in as a git credential helper
   (`:423-425`, see [`acp-adapter.md`](acp-adapter.md)).
4. Boxed: `BoxRunner.wrap` (`box.ts:138-188`) does these steps:
   1. Find the bot and the thread from the working folder (`:112-119`).
   2. Make the uploads folder of the conversation with mode `0700` before
      the box starts, so a later upload shows in a running box
      (`:143-147`). An error is logged, not thrown.
   3. A read-only Team Cloud turn in the bot's folder: make `memory` and
      `skills` first, so that the turn cannot make them (`:148-153`).
   4. Add the folders that the conversation lent (`lend`, `:130-136`) and
      the audience rule of a Team Cloud.
   5. Compute the sign-in masks, only when the request has no home of its
      own (`:157`, section 3.9).
   6. Make the plan (`planBox`, `:158`, section 3.3).
   7. Filter the environment with the allow list (`:160-162`, section 3.4).
   8. Add the HOME program folders to the box's `PATH`, after the others
      (`:163-165`). In the box they are the bot's own programs.
   9. Set the tool-cache variables when that switch is on (`:166-168`).
   10. With its own network: set `HTTPS_PROXY`, `HTTP_PROXY` and their
       lower-case forms to `http://127.0.0.1:3128`. Set `NO_PROXY` and
       `no_proxy` to `127.0.0.1,localhost,::1,[::1]` (`:169-174`). The
       bracketed form is for Node. At `238f2c67e` a spawn whose `engine`
       is `commandCodeAgent` also gets `NODE_USE_ENV_PROXY=1`
       (`box.ts:172`, at `238f2c67e`) (changed in v0.1.187). At
       `741b0e8684` the SDK coding engine gets it too (`box.ts:180`) (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
   11. Add the bridges and the relay (`:175-177`, section 3.7).
   12. Swap the keys for a broker token (`:178`, `:194-210`, section 3.8).
       The broker mints a token with no grant, rewrites the environment to
       learn the grants, revokes that token, then mints a second token with
       the grants and the GitHub grant (`:200-209`).
   13. Name the keys that stay raw (`unbrokered`, `:180-181`).
   14. Open the filter file and keep its descriptor (`:182`).
   15. Return `bwrap <mounts> <options> -- <bridge starter> <engine>`
       (`:183`).
   - Error path: a throw in steps 13 to 15 closes the descriptor and
     revokes the token (`:184-188`). The test
     `box-cleanup.linux.test.ts:16-58` proves it for a refused hard link.
     A throw before step 12 has no token yet.
5. `spawnCli` passes the filter descriptor after stdio only when stdio is a
   plain list of three (`procs.ts:426-427`). Else the descriptor is not
   passed, but the arguments still say `--seccomp 3` (`plan.ts:381`).
6. On POSIX the spawn is `detached`, so the child has its own process group
   (`procs.ts:434`). The plan has no `--new-session`, and a test checks that
   (`plan.test.ts:94`).
7. A `bot` spawn gets the highest OOM score, so the kernel stops it first
   when memory runs out (`procs.ts:440`, `server/oom-score.ts:8`, `:20-21`).
8. The parent closes the filter descriptor in `finally` (`procs.ts:446-448`).
9. The token is revoked when the child sends `exit` (`procs.ts:453`).
   - Edge case: when `spawn` throws at once, only the GitHub helper is
     released (`:441-445`). When the child reports `error` with no process
     id, the GitHub helper is released (`:454`), but the box token is not.
     So the token can live to its limit of 24 hours.
10. Process trees are recorded on Linux and macOS (`procs.ts:455-469`).

`execCliBoxed` (`procs.ts:479-516`) is the same path for a short command,
such as a model list. Its output is at most 1 MiB for each stream. A
time-out stops the process tree. `execCli` (`:520-560`) is never boxed.

Which spawns are boxed (when the box is on): every engine that a driver
starts as owner `bot`, and every spawn with an explicit `box`. The
`callers-ui` reader found these calls: `server/drivers/claude.ts:1230`,
`claude-keepwarm.ts:126`, `codex.ts:554`, `acp/core.ts:535` and `:1447`,
`acp/browser-auth.ts:137`, `pi.ts:200`, `:240`, `:428`,
`muse-code.ts:296`, `antigravity-acp.ts:384`,
`antigravity-native-login.ts:140`, the model probes `acp/deepseek.ts:213`,
`acp/opencode-go.ts:199`, `:221`, `acp/opencode-probe.ts:176`,
`acp/hermes.ts:287`, and the person's own stdio MCP servers
(`chat-mcp-tools.ts:169`). Not boxed: npm installs
(`engine-install.ts:237`), `execCli`, the `--version` read of Pi
(`pi.ts:905-908`), the bot's browser except on a Team Cloud
(`index.ts:2357`), and every spawn on macOS and Windows. At `238f2c67e`,
with the box on, the stdio proxy of a VPS computer also runs on the host,
not boxed, with the full environment of the server
(`server/vps-computer-rpc.ts:170-173`, at `238f2c67e`). The engine in the
box reaches it through the harness gate (section "Changes up to
`238f2c67e`") (changed in v0.1.187). Since v0.1.201 the shell of a
routine script is also an owner-`bot` spawn with an explicit `box` (see
the section "Changes up to `3597bf62b6`", item 11).

A driver states its needs as data in each spawn:
`box: { rw, ro, net, allowEnv, botThreads, relay, configured, engine }`
(`procs.ts:335`). `engine` is the name of the driver. It chooses which
sign-in files stay (`plan.ts:100-101`, `layout.ts:57-68`). Some calls write
the name as a literal (`claude-keepwarm.ts:126`, `acp/deepseek.ts:213`,
`acp/opencode-go.ts:199`). Some leave it out (`acp/hermes.ts:287`,
`antigravity-acp.ts:384`). There is no capability flag for the box.

### 3.3 The mount plan

`planBox` (`plan.ts:224-390`) is pure. Its only I/O is a `stat` in
`assertReadOnlySource` (`:213-222`). Bubblewrap applies the mounts in order,
and a later mount wins. `visibleInBox` (`:421-432`) models that rule for the
tests. The order:

1. System, read-only: `/usr`; the links `/bin`, `/lib`, `/lib64`, `/sbin`
   to `usr/*`; the whole `/etc`; `/opt` and `/var/lib` if present; the two
   CPU list files `/sys/devices/system/cpu/possible` and `online`
   (`:228-238`). Nothing else of `/sys`. Without `possible`, a TCMalloc
   program stops with exit 134 (`plan.test.ts:158-172`). At `238f2c67e`
   the box no longer binds `/opt` or `/var/lib`. It binds only the two
   folders of `BROWSER_ROOTS`: the browser folder of the product under
   `/opt`, and `/opt/google/chrome`, read-only and optional (`plan.ts:211-215`, `:242`,
   at `238f2c67e`) (changed in v0.1.187).
2. The code roots, read-only (`:239-243`). A code root under `/usr`,
   `/etc`, `/opt` or `/var/lib` was skipped. At `238f2c67e` only a code root under
   `/usr`, `/etc` or a browser root is skipped, so a server installed
   under `/opt` gets its own mount (`plan.ts:247`, at `238f2c67e`)
   (changed in v0.1.187).
3. `--proc /proc`, `--dev /dev`, and a `tmpfs` on `/tmp`, `/var/tmp` and
   `/run` (`:244-247`).
4. HOME, read-write, when the request has no home of its own (`:256-257`).
5. The folders between HOME and each sign-in file, each bound over itself
   (`:258-259`).
6. The data folder: a `tmpfs` over it, if it is in HOME (`:260-265`). A data
   folder outside HOME was never mounted, so it needs no line
   (`plan.test.ts:224-230`).
7. The engine home of the audience, read-write (`:266`).
8. A process that all conversations of a bot share: all its conversation
   folders, or on a Team Cloud only the allowed ones (`:274-283`).
9. The working folder, the bot's own folder `workspaces/<bot>`, and the
   conversation folder, read-write (`:284-298`).
10. The absolute values of `PATH_ENV_NAMES` (`CLAUDE_CONFIG_DIR`,
    `CODEX_HOME`, the XDG folders, `TMPDIR` and the engine homes, `:204`),
    read-write. For a server that the person configured, a value in the data
    folder is skipped, except the bot's own folders (`:303-309`). The
    reason: a person's MCP server must not make server files writable
    (`:84-87`).
11. The `rw` paths of the request (`:310`).
12. The Team Cloud sign-in files, bound into the audience home (`:311-315`).
    At `eb9059671` the team's Kimi `credentials` and `oauth` folders are
    also bound read-write, at their place in the server's HOME
    (`plan.ts:326-328`, `server/engine-homes/layout.ts:65-68`) (changed in
    v0.1.193).
13. The engines that the app installed, read-only, after every read-write
    line (`:316-320`). So no read-write line makes an engine writable.
14. The uploads of the conversation, read-only (`:321-329`).
15. The team folder and other conversations, read-only (`:330-338`).
16. Read-only extras (`:339-360`): the `ro` paths of the request, the
    absolute paths on the command line, and the bot's `SOUL.md`. "A command
    line is not a grant": a path in or above the data folder shows only when
    the caller names it in `ro`, or it is in a bot folder (`:351-354`). A
    real-box test proves it (`command-line-paths.linux.test.ts:43-47`).
17. Team files at `/team-files` (`:362-369`).
18. Last: the sign-in lines (`:371-377`). The own sign-in files are bound
    over themselves. Each other sign-in file gets `--ro-bind /dev/null`. The
    folder `.omb-edge` (the TLS keys of the server) gets a `tmpfs`.
19. Options (`:379-388`): `--unshare-user --unshare-ipc --unshare-uts
    --unshare-cgroup-try --die-with-parent --hostname omb-box`, then
    `--unshare-pid`, `--seccomp 3`, `--unshare-net` with a `/run/omb` folder
    and the bridge sockets for a box with its own network, and `--chdir`.

Limits and edge cases:

- A read-only source that is a regular file with more than one hard link is
  refused with an error, at plan time and again when the arguments are made
  (`:213-222`, `:350`, `:406`). Reason: a second name in a writable folder
  could change the file. Folders are not checked (`:216`). A writable bind
  of a hard-linked file is allowed (`hardlink.test.ts:43-47`).
- A mount without `-try` whose source is missing stops bubblewrap before the
  engine starts: `/usr`, `/etc`, HOME, the working folder, the bot folder,
  the `PATH_ENV_NAMES` values, `rw` and the sockets. A driver must make
  such a folder first. Example: `server/drivers/claude-endpoint-folder.ts:3-7`
  and the test `claude-box.test.ts:165-203` ("Can't find source path").
- The plan has no `--clearenv`. The environment is the filtered spawn
  environment (`box.ts:160-162`, `:183`).
- Each mutation (`bind-data`, `bind-otherws`, `share-pid`, `share-net`,
  `env-all`, `tmp-shared`, `no-seccomp`, `engines-rw`) opens one hole
  (`plan.ts:57-58`). `plan.test.ts:297-319` checks that each one changes
  only its own check.
- An identifier must match `^[A-Za-z0-9_-]{1,128}$` (`plan.ts:153`), so
  `../bot-b` is refused (`plan.test.ts:375-392`).

### 3.4 The environment allow list

`boxEnvironment` (`env.ts:76-89`) makes a new object for each spawn. For each
name, `boxEnvironmentAllows` (`env.ts:66-72`) decides in this order:

1. On the never list or under the never prefix `OMB_CLOUD_`: refused
   (`:67`). The never list (`:56-60`) has the license key, the installation
   credential, the loopback trust, the two Cloud descriptors, the data,
   static and DuckDB folders, the two ports, and the CLI session token and
   address `<PRODUCT>_TOKEN` and `<PRODUCT>_URL`. These two would otherwise
   pass under the `<PRODUCT>_` prefix (`:53-55`).
2. In the spawn's `allow` set and not an `OMB_` name: accepted (`:68`).
   `allow` lifts both the allow list and the deny set, for that process
   only (`:63-65`).
3. In the deny set: refused (`:69`).
4. An `OMB_` name: accepted only if it is one of about 75 names or 4
   families (`:25-43`, `:70`).
5. Else accepted only if it is one of about 50 names (shell, locale, Node
   and TLS, proxies, XDG, display, git identity, `:6-17`) or has one of 35
   prefixes (`:46-51`, `:71`).
- At `3597bf62b6` step 3 also refuses a key of one engine, unless the spawn
  names it in `allow` (`server/bot-box/env.ts:65-67`, `:76`) (changed in
  v0.1.200: see the section "Changes up to `3597bf62b6`", items 8 and 12).
- At `3597bf62b6` step 5 has 36 prefixes, with `QODER_`
  (`server/bot-box/env.ts:48-53`). See item 12 of the same section.

Edge cases:

- `SSH_CONNECTION` passes only with the value `127.0.0.1 0 127.0.0.1 0`
  (`:14-20`, `:85`). One engine keeps its sign-in in a file only while this
  variable is set.
- The 35 prefixes are wide. Any `GOOGLE_*`, `CLAUDE_*`, `MCP_*`, `META_*` or
  `PI_*` name of the server passes. No test covers that. The feature page
  says it: the list does not stop "the engines' own settings"
  (`docs/bot-box.md:240`).
- `allow` can lift any name that is not `OMB_` and not on the never list
  (`env.ts:68`). Nothing refuses a name such as `LD_PRELOAD` there.
- Names compare with case (`:67-71`). The older strip of the drivers
  compares without case, because Windows does (`credential-env.ts:49-54`).
- `ALL_PROXY` is on the list but the box does not overwrite it
  (`env.ts:10`, `box.ts:31`, `:168-173`).
- The tool-cache step puts back six cache variables that the list dropped,
  with the value the spawn got (`tool-caches.ts:123`).

How a driver adds names: `instanceEnvNames(instance, env)` (`env.ts:93-95`)
returns the names of the engine instance's saved environment whose value in
the spawn is still the saved value. The ACP core passes it in each spawn
(`acp/core.ts:535`, `:1447`), and so do Muse (`muse-code.ts:296`) and Pi's
model list (`pi.ts:200`). An MCP spawn passes all names of its server's
environment, with no value check (`server/mcp-probe.ts:256`,
`chat-mcp-tools.ts:169`). The merge order keeps the server's own value out
(`server/mcp-environment.ts:33`, `:36`). The Claude driver passes no
`allowEnv` (`claude.ts:1230`). Codex passes the names of the person's
configured stdio MCP servers (`codex-mcp-mount.ts:44-53`, `codex.ts:554`),
and removes them from its command shell (`codex.ts:524-526`).

The test "every OMB_ name the server knows has a decision"
(`env.test.ts:149-155`) reads all source files with `git ls-files` and
fails on an `OMB_` name that is on neither list. The server-only list in the
test has about 306 names (`env.test.ts:9-66`). At `54a74441f` it has about
308, with `OMB_BOAT_SIGN_IN` and `OMB_CARTESIA_API_KEY` (changed in
v0.1.190). At `551b3a887f` it has 333 entries (`env.test.ts:9-67`), and a
production name with no decision made main red for 14 commits (changed after v0.1.198: see the section "Changes up to `551b3a887f`"). At `3597bf62b6` it has 339 entries, and the test is `env.test.ts:164-171` (changed in v0.1.200 and v0.1.201: see the section "Changes up to `3597bf62b6`", item 12). There is no such test for the prefixes.

### 3.5 The egress gate

An HTTP proxy on `<data folder>/box/egress.sock` (`egress-gate.ts:1-4`,
`:48-133`). In the box it is `127.0.0.1:3128`.

1. A plain HTTP request must have an absolute `http://` URL. Else 400 "The
   box's network gate takes absolute http:// URLs or CONNECT."
   (`:75-80`). TLS must use `CONNECT`.
2. A `CONNECT` target must be `host:port` or `[v6]:port`, port 1 to 65535.
   Else 400 (`:40-46`, `:103`). At `741b0e8684` the host must also have no
   space, `/`, `?`, `#`, `@`, `\` or `%`, and the gate reads it as a URL
   reads it, so an octal or hex address is checked as the address that a
   resolver reaches (`egress-gate.ts:58-71`) (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
3. The gate resolves the name itself with `dns.lookup` on the server
   (`server/browser/egress/gate.ts:75-80`). `localhost` and `*.localhost`
   become loopback. No address: 502 "The name could not be resolved."
   (`egress-gate.ts:65`, `:86`, `:107`). At `238f2c67e`, on a host where a
   Cloud variable is set, the gate asks the name servers directly, with
   8 s for each family, a cache of 60 s and a stale answer of up to 15
   minutes (`server/browser/egress/names.ts`, `gate.ts:84`, at
   `238f2c67e`). Other hosts keep `dns.lookup` (changed in v0.1.187).
4. Every address must pass (`policy.ts:118-128`). The rules
   (`egress-gate.ts:28-34`) let only public addresses through, on any port.
   Loopback and the server's own interfaces are refused as `omb`. Private
   ranges are refused as `local-network`. Metadata, link-local and reserved
   addresses are refused with their names (`policy.ts:136-147`; `:140-156`
   at `54a74441f`,
   `electron/egress-addresses.mjs:19-31`, `:84-97`). At `238f2c67e` an
   address in `198.18.0.0/15`, also inside a NAT64 or 6to4 address, is
   refused as `fakeIp`, not as `reserved` (`policy.ts:133-135`, at
   `238f2c67e`) (changed in v0.1.187).
5. A refusal is 403. For `CONNECT` it has the header `X-Omb-Blocked:
   <reason>` (`egress-gate.ts:85`, `:106`). The gate counts refusals. No
   production caller passes `onRefusal`, so a refusal is not logged by
   target (`box.ts:291`).
6. The connection uses only the checked addresses (a pinned lookup,
   `egress-gate.ts:70-71`, `:91`, `:108`). This stops DNS rebinding. The test
   `egress-gate.test.ts:72-76` proves it. At `238f2c67e` a `CONNECT` no
   longer uses the pinned lookup. It tries each checked address with
   `connectChecked` and answers 502 after 20 s (`egress-gate.ts:23`,
   `:112-119`, at `238f2c67e`). Plain HTTP keeps the pinned lookup
   (`:93-95`) (changed in v0.1.187).
7. Hop-by-hop headers and `proxy-authorization` are dropped (`:38`, `:88`).
8. A thrown error gives 502 `gate_error` and the gate keeps serving
   (`broker-headers.ts:40-55`).

Limits: no host list, no port limit, no time limit on DNS, on the connect or
on an idle tunnel, no byte or connection limit, and no identity of the bot.
One socket serves all boxes (`box.ts:287-292`). Node runs `dns.lookup` on a
small thread pool (a Node fact, not verified here), so slow names from bots
could slow other work of the server. At `238f2c67e` the reference states
this problem itself (`server/browser/egress/names.ts:1-4`). DNS has a limit
on a Cloud host only, and a `CONNECT` has a limit of 20 s. Plain HTTP, an
idle tunnel and DNS on a host with `OMB_BOT_BOX=1` and no Cloud variable
still have no limit (changed in v0.1.187).

Other user: the mail service of the server uses `boxRefusal` to refuse a
private mail server: "My Cloud can only reach mail servers on the public
internet." (`server/email/service.ts:37`).

### 3.6 The harness gate, and new facts of the push guard

The harness gate (`harness-gate.ts:1-88`) is a unix socket. In the box it is
bridged to a loopback port with the same number as the server's port, so
`OMB_HARNESS_URL` needs no change (`:2-3`, `box.ts:297`).

1. `harnessTarget` takes the part before `?` (`:28`). It refuses a path
   that does not start with `/`, starts with `//`, or has `..` or `\`
   (`:29`).
2. It parses the path with the WHATWG URL parser, so `%2e%2e` segments are
   resolved as the server resolves them (`:25-35`).
3. Only a path under `/api/internal/` passes (`:9`, `:36`). The gate sends
   the parsed path and query, never the raw form.
4. Else: 403 `{"error":"not_a_harness_route"}`, and the server never sees the
   request (`:47-51`). An `Upgrade` (WebSocket) gets a raw 403 (`:73-75`).
5. Method, query, body and the `authorization` bearer pass (`:53-55`,
   test `harness-gate.test.ts:66-76`). The gate does not check the bearer.
   The server checks the bearer of the turn.
6. The server not there: 502 `harness_unreachable` (`:62-65`).

Limits: no rate, body or time limit. The list of hop-by-hop headers does
not have `proxy-authorization` (`:39`).

At `238f2c67e` a boxed engine also reaches its VPS computer through this
gate: `POST /api/internal/computer/mcp` with no `boxId` goes to the proxy
on the host (`server/index.ts:12930`, at `238f2c67e`) (changed in
v0.1.187).

The push guard (`git-push-guard.ts`) did not change since `fcce0b6de`. New
facts beyond [`github-sign-in.md`](github-sign-in.md): it accepts object
names of 40 or 64 hex digits (SHA-256 repositories, `:13-14`). It cuts a
reason to 900 characters and replaces CR, LF and NUL with a space (`:136`).
Its reader is incremental: a list of about 1 MiB in 100-byte pieces takes
less than 3 s (`git-push-guard.test.ts:48-61`).

### 3.7 Bridges and the relay

A box with its own network has only loopback. Three loopback ports are
bridged to the three host sockets, which the plan binds at
`/run/omb/<name>.sock` (`bridge.ts:1-3`, `plan.ts:382-386`).

1. With `socat` and no relay (`bridge.ts:19-28`): a `/bin/sh -c` script
   starts one `socat` for each bridge in the background, with `fork` for
   each connection. It waits for the first bridge only: at most 100 tries of
   0.2 s with 0.01 s between them. Then it starts the engine with `exec`.
   If the bridge never answers, the engine starts anyway, with no error.
   At `741b0e8684` these lines are `bridge.ts:24-33` (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
2. Without `socat`, or with a relay: one Node process runs `box-bridge.js`
   and stays the parent of the engine (`bridge.ts:30`,
   `box-bridge.ts:44-56`). It opens all bridges. If a port is in use, it
   exits with 1 before the engine starts. When the server process is
   Electron, the box now sets `ELECTRON_RUN_AS_NODE=1` for this bridge, and
   the engine inherits it (`box.ts:186-187`, `bridge.ts:15-19`, `:35` at
   `741b0e8684`) (changed after v0.1.198: see the section "Changes up to `741b0e8684`"). It sends SIGTERM, SIGINT and
   SIGHUP on to the engine. Any death by a signal gives exit 143
   (`box-bridge.ts:53-54`). A bridge has no connection limit and no idle
   time limit (`:31-38`).
3. Cost: about 5 ms and 3 MB for each box, plus one `socat` for each bridge
   (`docs/bot-box.md:59`, measured by the reference).

The relay (`relay.ts`) lets the server reach a port inside an isolated
box, for the OAuth callback of one engine's sign-in.

1. The server listens on `<data folder>/box/relay-<12 hex>.sock`
   (`box.ts:340-343`). The plan binds it at `/run/omb/relay.sock`
   (`plan.ts:386`).
2. The box dials out and keeps one connection waiting (`relay.ts:71-128`).
   It dials again 1 s after a waiting connection closes.
3. To connect, the server takes a waiting connection, or waits up to 10 s
   ("The sign-in's box did not answer."), and writes `<port>\n`
   (`relay.ts:45-58`).
4. The box side checks the line (at most 6 bytes, `^[1-9]\d{0,4}$`, at most
   65535), connects to `127.0.0.1:<port>` in the box and pipes both ways
   (`:93-116`).
5. Limits: 4 waiting connections. A fifth is closed (`:8-10`, `:24-34`).
6. The only user is one engine's sign-in (`antigravity-auth.ts:79`,
   `antigravity-acp.ts:384`, `:643-644`). The test
   `antigravity-box.linux.test.ts:37-53` shows that a direct forward from
   the server's loopback fails with `ECONNREFUSED` and the relay works.
7. Any process in the box can take a waiting connection, and so get the
   callback with the OAuth code (`relay.ts:24-29`, `:46`). It is the same
   box and bot.

The gate and relay sockets get no `chmod`. Only the `0700` folder protects
them (`box.ts:288`, `relay.ts:37`).

Removed in v0.1.195 (`963b643762`, `8b015a5728`): this paragraph is true
only up to `eb9059671`. See "The permission socket is gone" in the section
"Changes up to `26a102f16`".

The permission socket (the "ask" socket of the question and approval tool)
is not one of the bridges. It is `<data folder>/perm-<tag>.sock`
(`procs.ts:738-743`, `claude.ts:328-335`), or a fallback in `/tmp`
(`claude.ts:340-346`). The Claude driver puts it in the box with `rw`
(`claude.ts:1230`). The server sets mode `0600` after `listen`
(`claude.ts:441-453`), so there is a short time with the default mode.

### 3.8 The credential broker

The broker is a Node HTTP server on the unix socket
`<data folder>/box/broker.sock` (`broker.ts:222-224`, `box.ts:287-293`). In
the box it is `http://127.0.0.1:18080` (`broker.ts:104-106`). It has no TCP
port of its own.

The token and its life:

1. A token is `omb_t0_` and 24 random bytes as hex (`broker.ts:15`, `:139`).
   The broker keeps only its SHA-256 hash and compares with a constant-time
   compare (`:124`, `:142`, `:149`).
2. A grant is a fixed upstream URL and the headers to add (`:23-35`). A
   grant name must match `^[a-z][a-z0-9_-]{0,63}$` (`:65`).
3. Two kinds: a process token (24 hours at most, revoked at the exit of its
   process, `:17`) and a conversation token (24 hours after its last turn,
   `:19`, `touchThread` at `:231-234`).
4. At most 10,000 live tokens. Then the mint throws "The credential broker
   holds too many tokens." (`:20`, `:137`). Old tokens go only at a mint, at
   `stats()` or at a lookup (`:131-136`). No timer sweeps them.
5. The state is in memory only (`:128`). A restart ends all tokens.
6. The broker keeps the bot and the conversation of a token, but it never
   compares them with the request (`:145-154`). The token is a bearer token.

How a key reaches the boxed process (`broker-env.ts:62-89`):

1. Five keys are brokered: `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`,
   `OPENAI_API_KEY`, `GEMINI_API_KEY` and `GOOGLE_API_KEY`
   (`broker-env.ts:22-28`).
2. The key variable gets the token. The base URL variable gets
   `http://127.0.0.1:18080/b/<token>/<grant>` (`:81-85`).
3. A base URL that the server had (http or https, with no user name or
   password) becomes the fixed upstream. Else the default upstream of the
   provider (`:49-56`).
4. Two keys behind one base URL share one grant with both headers (`:72-77`).
   Before v0.1.177 the second key stayed raw (commit `ac66ed052`).
5. Sixteen named keys whose CLI takes no base URL stay raw in the box. The
   report names them under `broker.unbrokered` (`:31-34`, `:87`,
   `docs/bot-box.md:227-229`). At `3597bf62b6` the list has 17 keys, with
   the Qoder token (`server/bot-box/broker-env.ts:31-35`) (changed in
   v0.1.200: see the section "Changes up to `3597bf62b6`", item 12).
6. A key name that the spawn vouched for (`allowEnv`), that ends with `KEY`,
   `TOKEN` or `SECRET` and that kept its raw value, is also named as raw
   (`box.ts:180-181`).

A request through the broker (`broker.ts:157-213`):

1. The address is `/b/<token>/<grant>/<path>`, or `/g/<grant>/<path>` with
   the token in the header `x-omb-broker` (`:59-61`, `:159-164`). Only git
   uses the second form, so git never writes the token into its files
   (`server/github/git-env.ts:28-40`). Another path: 404 `not_found`.
2. An unknown or malformed token: 401 `unknown_token`. An expired token: 401
   `expired_token`. A grant that the token does not have: 403 `not_granted`
   (`:145-154`).
3. A grant with `serve` answers by itself (the GitHub grant, `:167-170`).
4. The broker drops the credential headers that the client sent
   (`authorization`, `x-api-key`, `x-goog-api-key`, `proxy-authorization`,
   `cookie`, `x-omb-broker`) and sets the grant headers (`:62`, `:68-72`,
   `:183`). The upstream host is fixed. The client path is added to it
   (`:116-122`). At `fa1a92378` the resolved path must be the path of the
   grant or below it. A `..` or `%2e%2e` path that leaves it gets 502
   `bad_upstream` (`broker.ts:125`, `:178-179`, at `fa1a92378`). Before,
   a grant reached any path of its host. A grant that names only a host,
   such as the default `anthropic` grant, still does (changed after
   v0.1.187).
5. A saved header that Node cannot send (a control character, a character
   outside Latin-1): 502 `unusable_credential`. The body names the grant and
   the header, never the value (`:173-181`, `broker-headers.ts:30-37`). A
   key is also trimmed when it is minted (`broker.ts:141`).
6. The upstream does not answer: 502 `upstream_unreachable` (`:211`).
7. A 401 to an MCP `tools/call` POST, with a body of at most 1 MiB, becomes
   a 200 with a JSON-RPC tool error in words (`:190-206`,
   `broker-mcp-refusal.ts:8`, `:22-31`). The words tell the model to call
   `mcp_server` with `sign_in`, or to use the connected app, and "Don't
   retry" (`broker-mcp-refusal.ts:12-17`, `:27-29`). Other 401 answers pass.
8. An `Upgrade` gets a raw 403 (`:219-220`).
9. A throw gives 502 `gate_error`, and the broker keeps serving
   (`broker-headers.ts:40-63`).

There is no time limit on the upstream request (`broker.ts:196`, and no
`timeout` in the file). A stuck upstream holds the connection until the
client closes it (`:213`). There is no limit of connections for each token.

The broker for MCP headers (`broker-mcp.ts:34-68`):

1. Box off: the list of servers comes back unchanged, with the real headers
   (`:40`).
2. `touchThread` keeps the earlier grants of the conversation alive (`:42`).
3. Each URL server with a valid name (`^[a-z0-9][a-z0-9_-]{0,47}$`, with no
   case) gets a grant `mcp-<name>` with its headers (`:18`, `:46-50`). A
   stdio server keeps its environment, and its secrets stay raw in the box
   (`broker-mcp.test.ts:34`, `mcp-app-connections-box.test.ts:68-69`).
4. A SHA-256 fingerprint of the grants decides if the old token can stay
   (`:53-56`). A changed header gives a new token. The old token is not
   revoked (`:57-60`). It still slides with each turn (`:42`).
5. The engine gets `http://127.0.0.1:18080/b/<token>/mcp-<name>` and no
   header (`:63-66`).
6. When the engine reports that a brokered server failed at start,
   `retryBrokeredMcp` forgets the token. The next turn mints a new one, and
   the driver starts the engine again (`:73-78`, `index.ts:6366`).
7. Two names that differ only by case get one grant name. The later server
   wins (`:18`, `:26`, `:49`).
8. `revokeThread` has one production caller: the settings test
   (`broker-probe.ts:44`). So a conversation token is not revoked when a
   turn ends or a conversation is deleted, although `broker.ts:5` says
   "Tokens die ... when their conversation's turn ends".

Where the broker meets the key store: `server/host/mcp-servers-host.ts:110-113`
resolves the headers for each bot before the broker gets them. The broker
gets a plain value, never a `bw://` reference. How the key store reads the
password manager is in "vault-bitwarden". On a Team Cloud the person's own
key is chosen before the broker too (`team-personal-mcp-broker.e2e.test.ts:76-78`,
`:111`).

The settings test of an MCP server (`broker-probe.ts:26-49`) goes through
the broker as a turn does. It mints a grant of 2 minutes on a fake
conversation `mcp-test-<uuid>`, uses the socket directly, and revokes the
grant after. If the brokered test fails and a direct test works, the text
says that "the fault is on our side" (`server/host/mcp-config.ts:75-88`).

The GitHub grant (`server/github/git-access.ts:34-42`) is in the same
process token as the provider keys (`box.ts:206`). It asks the audience
again on each request. The rest is in [`github-sign-in.md`](github-sign-in.md).

### 3.9 Sign-in masks, and a HOME that a bot can write

On a My Cloud (a personal Cloud home), every box has the server's HOME,
read-write (`plan.ts:257`). Two kinds of protection follow from that.

**Sign-in masks** (`sign-in-masks.ts:29-70`), since v0.1.181 (commit
`b5a333128`):

1. `ENGINE_FOLDERS` (`layout.ts:57-68`) lists ten engines: the variable
   that moves the folder, the folder in HOME, the sign-in files, and the
   driver names.
2. For the spawn's `engine`, keep its own sign-in files read-write, bound
   over themselves, so a token refresh writes in place (`:36-50`,
   `plan.ts:108-110`). A link is followed only to the same file of the same
   engine (`:42-45`).
3. Cover each other existing sign-in file with `--ro-bind /dev/null`
   (`:51-57`). Only files that exist, because bubblewrap makes a missing
   target, which would leave an empty file on the server's disk (`:26-28`).
4. Hide `.omb-edge` with a `tmpfs` (`:12`, `:58`).
5. Bind every folder between HOME and these files over itself, so a bot
   cannot rename a parent folder away (`:59-64`). A real-box test proves it
   (`sign-in-masks.linux.test.ts:66-77`).
6. A spawn that names no `engine` keeps no sign-in (`:4`, `:37`). A test
   reads the source of ten driver files and checks that each boxed spawn
   names its engine (`sign-in-masks.test.ts:193-212`).
7. A Team Cloud audience home gets no masks (`sign-in-masks.test.ts:172-184`).

Masks cover sign-in files only. The person's `~/.codex/config.toml` stays
read-write in a Codex bot's box (`sign-in-masks.test.ts:87`), and so does
`~/.claude/skills/` (`:39`, `:156`). On a Team Cloud the "shared" list also
has `config.toml`, `settings.json` and a `.env` (`layout.ts:59-66`). These
are bound read-write into each audience home (`plan.ts:82-83`,
`server/engine-homes/box.linux.test.ts:62-66`). At `eb9059671` each
audience box, of any engine, also gets the team's Kimi `credentials` and
`oauth` folders read-write (`layout.ts:65-68`, `:125-143`,
`plan.ts:326-328`) (changed in v0.1.193).

The open gaps that the reference states (`docs/bot-box.md:185-194`): the
engine's own login is readable by each program in its box. Masks are fixed
when a box starts. Engines outside `ENGINE_FOLDERS` keep their sign-ins
readable from every box. There is no Linux user for each bot. At
`3597bf62b6` Qoder is one more engine with no row, and Hermes, MiniMax
Code, Kiro, Cline and Devin are examples from before (see the section
"Changes up to `3597bf62b6`", item 12).

**The reverse path**: a file that a bot writes in HOME must not act on the
server's own processes, which run outside the box. Three fixes of v0.1.152:

1. Program trust (`program-trust.ts:1-41`). When the box starts, the server
   distrusts HOME and the bot folders, except the data folder
   (`box.ts:309`). The server's `PATH` loses the HOME program folders
   (`boot.ts:33`). An unboxed spawn of a program in such a folder, by path
   or by the real path of a link, fails with `EACCES` and the text "...
   is in a folder the bots can write, so the server does not run it outside
   the bot box." (`procs.ts:394-405`, test `program-trust.test.ts:73-103`).
   The login-shell `PATH` probe is skipped, because the shell reads rc files
   in HOME (`env-path.ts:120-121`).
2. npm and git outside the box ignore `~/.npmrc` and `~/.gitconfig`
   (`engine-install.ts:144-162`, `lent-clone.ts:30`). The test
   `hostile-home.test.ts:37-100` runs the real npm and git against hostile
   files.
3. The server's own model lists and catalog reads run in the box, because
   the engines load settings and extensions from HOME
   (`probe-box.test.ts:1-2`, `:43-65`, `pi.ts:193-200`, `muse-code.ts:295`).
   Correction at `eb9059671`: the Codex account and catalog reads do not
   run in the box. They call `spawnCli` with no `box`
   (`server/drivers/codex-identity.ts:43`,
   `server/drivers/codex-catalog.ts:125`). On a self-hosted box they now
   name OpenAI's provider, so a planted provider does not act. A
   background Claude call there is always isolated
   (`codex-identity.ts:18-30`, `server/drivers/claude-background.ts:31-39`)
   (changed in v0.1.193).

### 3.10 The system-call filter

At `fa1a92378` the file has 84 lines. The line numbers of this section
are at `fa1a92378` where a point says so (changed after v0.1.187).

1. `seccomp.ts` makes a classic BPF program in TypeScript, with no native
   module (`:1-8`).
2. It loads the architecture word. A process of another architecture is
   stopped (`KILL_PROCESS`), not refused (`:33-36`; `:35-38` at
   `fa1a92378`).
3. It compares the call number with 34 numbers (`:19-26`, `:37-40`): the
   mount family (with the new mount API), kernel modules, kexec, reboot,
   swap, `bpf`, `perf_event_open`, `userfaultfd`, the kernel keyring,
   `open_by_handle_at`, `setns`, `acct`, clock setting, `iopl`, `ioperm`,
   `quotactl` and `lookup_dcookie`. A match returns `EPERM`. Else the call
   is allowed (`:41-42`). So it is a deny list. At `fa1a92378` a number at
   or above the x32 bit is stopped first (`KILL_PROCESS`), before the deny
   list (`:41-51`, at `fa1a92378`). So it is a deny list and a kill of the
   x32 range (changed after v0.1.187).
4. `unshare`, `clone3`, `ptrace`, `socket` and `connect` stay allowed on
   purpose (`seccomp.test.ts:11-12`). `io_uring_setup` is not in the list.
5. The program did not check the x32 bit of the call number (`:33-42`).
   At `fa1a92378` it does: each number at or above `0x40000000` is stopped
   (`seccomp.ts:11-12`, `:41-44`, at `fa1a92378`). Whether the kernels of
   the Cloud allow x32 no longer changes what the filter lets through
   (changed after v0.1.187).
6. The filter is on only on Linux x86-64 (`:59-61`; `:67-70` at
   `fa1a92378`). On arm64 Linux the box runs with no filter, and the log
   says "unsupported here" (`box.ts:311`).
7. The jump distance is one byte (`:51`; `:60` at `fa1a92378`). A list of
   more than 255 calls would overflow. At `fa1a92378` the jump of the x32
   guard is the number of calls plus 2 (`:51`, at `fa1a92378`), so the
   limit is 253 calls (changed after v0.1.187). Nothing checks it.
8. `simulate` runs the program as the kernel does, for the tests (`:64-74`;
   `:73-84` at `fa1a92378`, with the new `jge` step at `:79`).

### 3.11 The self-check

`runBoxSelfCheck` (`self-check.ts:65-174`):

1. Make a canary marker (a fixed prefix and 24 hex characters) (`:51`,
   `:67`).
2. Make a fake HOME with a fake data folder in `<root>/check-<8 hex>/`, mode
   `0700`. Write canary files: `messages.db`, `config.json` with a fake key,
   `logins.json`, `providers/key`, `tools/token`, another bot's `MEMORY.md`
   and another turn's notes (`:68-81`).
3. Lay out a fake engine as an npm install does (`:82-87`). Write a file in
   the host's `/tmp` (`:88-90`).
4. Start a canary process `sleep 120` with the marker in its environment
   (`:95`). Start two HTTP servers on loopback: an upstream (reached through
   the harness gate) and a private server (bridged nowhere) (`:96-107`).
5. Open new gates and a broker on fixture sockets (`:108-113`).
6. Wrap the probe with an environment of bad names, each with the marker:
   a control-plane secret, a workspace credential, an SMTP URL, the CLI's
   session token and an unknown secret. Add a provider key for the broker
   (`:139-149`). At `741b0e8684` the probe also gets
   `ELECTRON_RUN_AS_NODE=1` (`self-check.ts:146`), so it runs as Node when
   the server process is Electron (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
7. Spawn the box and wait at most 60 s. A time-out stops `bwrap` with
   `SIGKILL` and gives an error text (`:154-156`).
8. Read the last line of the output as the results (`:160-163`).
9. Clean up: stop the canary, release the token, close the gates and
   servers, delete the fixture (`:165-169`). There is no `try`/`finally`. An
   earlier throw leaves the canary, the servers and the fixture folder with
   the canary files.
10. An error gives `passed 0, total 0, failed []` and the error text
    (`:171`). A caller that reads only `failed` sees no failure.

The probe (`box-probe.ts:120-193`) runs inside the box. Its checks, in
order: the database and config are hidden, the data folder looks empty,
other bot and turn folders are hidden, `/.fly` is gone, the marker is in no
environment value and no file, other processes and their environments are
hidden, the own folders are writable, the engine runs and its folder is
read-only, `/tmp` is private, the host name is `omb-box`, the CPU list is
readable, the harness lets `/api/internal/` through and refuses
`/api/bots`, the host loopback and the internet are not reachable directly
(own network only), the egress gate refuses loopback, metadata and private
addresses, a public target passes (when given), `add_key` gives "Operation
not permitted" (with the filter), and six broker checks
(`box-probe.ts:123-191`).

- Each network step has its own time limit of 2, 3, 5 or 10 s. The steps run
  one after the other. The worst case is about 90 s, more than the outer
  limit of 60 s. Then all results are lost (`box-probe.ts:71-102`,
  `:161-191`, `self-check.ts:156`).
- The filter check tests one call of 34, with `python3`. Without `python3`
  in the box the check fails (`box-probe.ts:173-179`). At `fa1a92378` it
  still tests no x32 number, and no check reads the mode of the filter
  file (`box-probe.ts` did not change).
- A process is told apart by its process id and its start time
  (`box-probe.ts:52-65`).

What a result does:

- At start, the result goes only to the log and to `box.noteChecks`
  (`boot.ts:41-44`). The box stays on with a failed check. There is no
  second run. At `eb9059671`, with `required`, a failed check that must
  pass refuses each later spawn (`box.ts:506-516`). Six checks only warn
  (`shared/bot-sandbox.ts:35`). The keyring check uses `python3` or
  `perl` (`box-probe.ts:54-75`) (changed in v0.1.193).
- `box-check.js` is a command for a person or an installer (`box-check.ts:1-53`).
  It exits 0 when all pass, 1 on a failure or an error, and 2 when no box
  can run here.
- The Docker installer runs it with `--public=none`. It stops the install
  on a failed check, except five checks that only warn
  (`deploy/install.sh:36`, `:916-960`). It reads the JSON with shell `case`
  and `sed`. At `eb9059671` the server and the installer share one list of
  six checks that only warn (`shared/bot-sandbox.ts:30-35`). This update
  did not read the installer (changed in v0.1.193).
- The hosting Admin reads `GET /api/cloud/box`, a signed route
  (`server/routes/cloud-signed.ts:23-24`, `:169-175`). The summary has only
  fixed codes and counts (`server/cloud-health.ts:293-298`).

The real-box tests (`self-check.linux.test.ts:26-52`):

- "passes every check inside a real box" expects 31 checks on x86-64, 30
  elsewhere, and 1 more with the CPU list (`:30`). The feature page says 29
  (`docs/bot-box.md:229`).
- "each mutation fails the checks it guards, and only those" (`:34-52`). The
  list does not have `bind-otherws`. Its `share-net` row expects
  `host-loopback-unreachable` and `no-direct-internet` in `failed` (`:38`,
  `:47`). But under `share-net` the probe does not run these two checks
  (`self-check.ts:129`, `box-probe.ts:162-167`), so they cannot be in
  `failed`. The row cannot pass as written.
- CI does not run these tests: the Linux runners cannot start the box, and
  one lane deletes `bwrap` (`.github/workflows/ci.yml:120-126`, `:211-218`).

### 3.12 Uploads in the box

The box hides the data folder, and the uploads are in it. So
`attachmentsForBox` (`server/box-attachments.ts:19-50`) changes the turn
text that goes to the engine:

1. Do nothing when the box is off, when there is no working folder, or when
   the text has no `<attached-` (`:20`).
2. Find the conversation: a task workspace, or the bot's own folder with the
   turn's conversation (`:21-22`, `plan.ts:162-174`).
3. For each `<attached-file path=...>` or `<attached-image path=...>` tag:
   use it only when the file is directly in the uploads folder, its name
   matches `^[A-Za-z0-9][A-Za-z0-9._-]*$`, and it exists (`:9-10`, `:26`).
4. Make `<data folder>/box-uploads/<bot>/<thread>` with mode `0700` and make
   a hard link to the upload (`:31-33`). An upload has mode `0600`
   (`server/attachments.ts:522`, `:594`), and the link shares it.
5. On another file system: copy to `<target>.<pid>.partial` (a reflink when
   the file system can), then rename (`:35-41`).
6. On an error, keep the tag as it was (`:45-46`). The stored message keeps
   the real path (`:16-17`).
7. The plan binds the folder read-only, after every read-write line, only
   into the boxes of that conversation (`plan.ts:321-328`). Real-box tests
   prove that the bot cannot write it or swap it for a link, and that
   another room cannot read it (`box-attachments.linux.test.ts:36-64`).
8. A deleted upload is removed from every `box-uploads` folder, best effort
   (`server/attachments.ts:189-208`).

### 3.13 Limits of memory and processes

The box sets no limit of its own. Its options are namespaces,
`--die-with-parent`, the filter and the network (`plan.ts:379-388`).
`--unshare-cgroup-try` only hides the cgroup tree. A search of
`server/bot-box/` for `rlimit`, `prlimit`, `systemd-run`, `cgroup`,
`memory.max` and `pids.max` found no limit (reader `limits-attachments`).

The limits that apply to a boxed bot are outside the box:

| Limit | Where | What |
|---|---|---|
| Engine memory gate | `server/engine-memory.ts:1-4`, `:871-872` | Turns wait for memory |
| Turns at once | `server/process-room.ts:213-219` | `OMB_TURNS_MAX_RUNNING`: a number, `auto` or `off` |
| Process budget | `server/process-room.ts:13-45` (at `68e42e6e61`: `:10-45`, with `engineTasks` at `:20-21`) | 60 tasks for each engine, 40 for each extra session, 170 for each browser, 40 for the server. A refused spawn holds new starts for 30 s. A limit learned from `EAGAIN` stays 30 min |
| Threads of one bot | `server/bot-thread-limits.ts:5-24` | At most 16. Without the gate: memory / 2 GiB, from 3 to 16 |
| Memory of one bot | `server/bot-memory-cap.ts:1-11`, `:66-76` | A watchdog that reads `/proc` every 5 s. By default it only writes a log line. A number in `OMB_BOT_MEMORY_MAX_MB` makes it stop engines, and only under memory pressure |
| Codex start slots | `server/drivers/codex-process.ts:6-12` | `OMB_CODEX_LAUNCH_SLOTS`, or at least 2, or one for each CPU |
| DuckDB | `server/data/engine.ts:95-105` | Memory, temp size and 1 to 4 threads. At `68e42e6e61` (v0.1.198): 192 MiB and at most 2 threads on a box of 2.5 GiB or less (`server/data/engine.ts:96-110`) |
| Node heap of the server | `server/box-memory.ts:35-39` | 60% of a cgroup limit, from 128 to 4096 MB |
| Tool cache disk | `server/cache-sweep/limits.ts:10-11` | The smaller of 10 GiB and 15% of the volume, Cloud only |
| OOM order | `server/oom-score.ts:8`, `:20-21` | Bot spawns are stopped first by the kernel |

- In `server/box-memory.ts` and `server/box-cpus.ts`, "box" means the
  server's own container or machine, not the bot box. Both only read a
  limit. Neither sets one.
- The per-bot memory cap probes two kernel ways (a systemd scope, a
  delegated cgroup v2) and does not use them: "putting each bot's processes
  in a cgroup of its own needs the server moved into a leaf of its own
  first, which nothing here has verified on a real host"
  (`bot-memory-cap.ts:9-11`).
- The estimates of one engine do not agree: 2 GiB for each thread
  (`bot-thread-limits.ts:6`), 700 MB for a default engine
  (`engine-memory.ts:21`), 1,900 MB for the floor of the cap
  (`bot-memory-cap.ts:28`) and 60 tasks for the process budget
  (`process-room.ts:13`).
- Four modules read the memory facts in their own way
  (`box-memory.ts:21`, `process-limits.ts:48-58`, `engine-memory.ts:76-83`,
  `bot-memory-cap.ts:89-91`). The health report reads host totals
  (`server/cloud-health.ts:236-243`), not the cgroup.
- The box adds processes: three `socat` processes and one more for each
  open connection, or one Node process, for each boxed spawn
  (`bridge.ts:22-30`). The idle policy counts engines, not these helpers
  (`server/drivers/session-idle.ts:52-55`, `:110-120`).
- The per-bot cap reads PSS from `/proc/<pid>/smaps_rollup`. When it cannot
  read it ("a sandboxed one"), it uses RSS and acts only at 1.5 times the cap
  (`bot-memory-cap.ts:210-222`).
- The only kernel memory limit is for Chrome on a Cloud home
  (`server/cloud-home-start.ts:474`, since v0.1.180; `:476` at
  `54a74441f`).

### 3.14 macOS and Windows

- `detectBox` returns `not-linux` on every other platform (`detect.ts:67`).
  A desktop with no setting returns `not-cloud` first (`:66`).
- `wrap` returns `null`, so every bot spawn runs as it is (`box.ts:329-330`,
  `procs.ts:345-353`). An unboxed bot gets the server's GitHub sign-in as a
  git credential helper (`procs.ts:423-425`).
- With the box off there is no environment allow list, no egress gate, no
  harness gate, no broker, no masks, no filter and no program trust. Keys
  and MCP headers reach the engine raw (`box.ts:194-196`,
  `broker-mcp.ts:40`). Only the strip of each driver applies
  (`acp/core.ts:332-345`).
- The tests of the gates, the broker and the plan skip on Windows: a unix
  socket at a file path fails there with `EACCES` (commit `2041a135d`,
  `egress-gate.test.ts:44-46`, `broker.test.ts:33-35`). Tests that need a
  real box are named `*.linux.test.ts` and skip where `bwrap` does not work.
- The box does not touch the Windows problems of changelog section 5
  (`EPERM` on unlink, a reused process id, `.cmd` wrappers, `taskkill /T`).
- The per-bot memory watchdog, the cgroup reads and the CPU list are Linux
  only (`bot-memory-cap.ts:87`, `:433`, `server/perf/process-health.ts:112-114`).
  On macOS and Windows the only memory guard is the thread count of a bot,
  unless `OMB_TURNS_MAX_RUNNING` turns on the gate (`bot-thread-limits.ts:8`,
  `process-room.ts:231`).

### 3.15 Stop, and the error paths

- `BotBox.stop()` closes the three gates at the same time (`box.ts:399-408`).
  The test `shutdown.test.ts:31-64` proves that each gate closes in less
  than 1 s with an idle or a half-sent client.
- A search of `server/` found no production caller of `stop()`. It does not
  delete the sockets or the filter file. At `eb9059671` `start` calls
  `stop()` when the gates fail to open (`box.ts:367`) (changed in
  v0.1.193). The next start deletes old sockets
  (`box.ts:290`). `--die-with-parent` stops the boxed processes with the
  server (`plan.ts:379`).
- `bwrap` gone after the start: the child reports `ENOENT` with no process
  id. Nothing detects the box again after the start (`box.ts:281`).
- A child stopped by signal N shows exit 128+N. The ACP exit report turns
  134 (`SIGABRT`) and 159 (`SIGSYS`, "a system call the sandbox refuses")
  into words (`server/drivers/acp/exit-report.ts:14-24`).
- With the box on, the Local VM computer (Docker) is refused at once with
  409 and code `bot_box`: "The Local VM needs the Docker socket, which the
  bot box does not expose" (`server/local-vm-box.ts:11-12`, `:21-29`; at
  `551b3a887f` the function is `:22-32` and the throw `:29`). The
  reason: the Docker socket "would be root-equivalent" (`:1-3`). It is all
  or nothing for the server. Correction at `238f2c67e`: the refusal comes
  when the mount is made, not at once. In the claimed path the turn first
  makes the container ready and can wait up to 90 s for its desktop
  (`server/index.ts:7897`, `:8018`, at `238f2c67e`). This was so at
  `42f86aefd` too. Since `ed020447b` a scheduled turn also waits in this
  path (changed in v0.1.187). Search: `git grep -n -E
  "boxOn|botBox\.enabled\(\)" 238f2c67e -- server ':(exclude)*.test.ts'`
  finds no check of the Local VM before the mount.
- At `54a74441f` a new Local VM on Linux Docker gets
  `--add-host host.docker.internal:host-gateway`
  (`server/container-computer.ts:783`; `:781` at `551b3a887f`). It is a name for the gateway of
  the host, which the desktop could reach before. The box still refuses
  the Local VM (`server/local-vm-box.ts` has no diff) (changed in
  v0.1.190).
- After v0.1.199 the Podman installer of the reference can run the Local
  VM on its service with `--local-vm`, and bots there run with no box.
  The socket of the user's Podman is then in reach of each bot process (changed after v0.1.198: see the section "Changes up to `551b3a887f`").
- At `3597bf62b6` a signed-in member can see, wake and drive the per-bot
  Local VM of a bot. These routes do not check the box. The box still
  refuses only the MCP mount of a turn (`server/local-vm-box.ts:28-29`)
  (changed in v0.1.201: see the section "Changes up to `3597bf62b6`").

### 3.16 What this file adds to the files that are done

- [`security-model.md`](security-model.md) (line 1002) asks if a bot can
  reach the permission socket from inside the box. Yes, up to `eb9059671`.
  At `26a102f16` the socket does not exist, so the question has no object
  (`server/drivers/claude.ts:1020` binds only the hook-token folder,
  read-only). The Claude driver
  binds it read-write (`claude.ts:1230`), and a real-box test sends a
  question through it and gets the answer (`ask-socket.linux.test.ts:50-60`).
  Without it, the helper returns "could not show this question to the
  person" (`:61-64`).
- [`engine-process-lifecycle.md`](engine-process-lifecycle.md) (line 1010)
  asks how the box limits the socket to its own bot. (This answer is true
  only up to `eb9059671`. The socket is removed in v0.1.195.) The socket is
  `<data folder>/perm-<tag>.sock`, with a tag from the bot and the thread
  (`claude.ts:328-335`, `procs.ts:738-743`). The data folder is under a
  `tmpfs` in each box (`plan.ts:260-262`). Only the spawn that names the
  socket in `rw` gets it back (`plan.ts:310`, `claude.ts:1230`). The fallback
  in `/tmp` (`claude.ts:340-346`) is also private, because each box has its
  own `/tmp`. The broker does no check of the peer (security-model.md).
- [`github-sign-in.md`](github-sign-in.md): the GitHub grant rides in the
  same process token as the provider keys (`box.ts:206`). The push guard
  has three new facts (section 3.6).
- [`write-only-secrets.md`](write-only-secrets.md) and
  [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md):
  the broker trims a saved key and refuses a header value that Node cannot
  send, one request at a time, since v0.1.184 (`broker-headers.ts:1-25`).
  Before, such a key stopped the server at each start (commit `88a285945`,
  `announcements/releases.json:27`).
- [`changelog.md`](../changelog.md): the rows of v0.1.183 (no note, no tag)
  and v0.1.184 are not in section 8 yet. v0.1.184 has a box fix: "One saved
  key with a stray character can no longer take a Cloud down."
  (`announcements/releases.json:27`).

## 4. The data

### Types

| Type | Where | Fields |
|---|---|---|
| `BoxDetection` | `detect.ts:11-17` | `box` (`bwrap` or `off`), `reason` (`switched-off`, `not-linux`, `no-bwrap`, `userns-refused`, `not-cloud` or null), `tools` (`bwrap`, `socat` or null). At `eb9059671` `reason` also has `start-failed` and `podman` (`detect.ts:16`) (changed in v0.1.193) |
| `BotSandboxStatus` (new at `eb9059671`) | `shared/bot-sandbox.ts:18-28` | `state` (`on`, `off`, `refusing`), `reason` (the reasons above and `self-check-failed`), `required`, `checks` (`passed`, `total`, `failed`, `warned`) or null, `podman` |
| `BoxRequiredError` (new at `eb9059671`) | `box.ts:233-243` | `code` `EBOXREQUIRED`, `reason` |
| `BoxRequest` | `plan.ts:60-102` | `command`, `args`, `cwd`, `env`, `allowEnv`, `rw`, `ro`, `net` (`isolated` by default, or `shared`), `botId`, `botThreads`, `home`, `shared`, `configured`, `relay`, `threadId`, `conversationFolder`, `conversationBot`, `audience`, `engine` |
| `Mount` | `plan.ts:32-35` | `ro` or `bind` with `source`, `target`, `optional`. `tmpfs`, `proc`, `dev`, `dir`, `mask` with `target`. `symlink` with `link`, `target` |
| `BoxPlan` | `plan.ts:140-148` | `mounts`, `options`, `net`, `writable`, `botId` |
| `SignInMasks` | `plan.ts:105-115` | `folders`, `own`, `masked`, `hidden` |
| `BoxAudience` | `plan.ts:119-130` | `teamReadOnly`, `threads` (`rw`, `ro`), `teamFiles` (`source`, `write`) |
| `BoxMutation` | `plan.ts:57-58` | `bind-data`, `bind-otherws`, `share-pid`, `share-net`, `env-all`, `tmp-shared`, `no-seccomp`, `engines-rw` |
| `WrappedSpawn` | `box.ts:39-51` | `command` (the `bwrap` path), `args`, `env`, `plan`, `token`, `release()`, `unbrokered`, `extraFds` |
| `BoxReport` | `box.ts:215-228` | `box`, `reason`, `checks`, `bridge` (`socat`, `node` or null), `boxed`, `refused` (`egress`, `harness`), `broker` (`on`, `tokens`, `forwarded`, `refused`, `unbrokered`), `hardening` (`seccomp`, `denied`, `hidepid`, `flyApiPrivate`) |
| `BrokerGrant` | `broker.ts:23-35` | `upstream`, `headers`, `mcpServer`, `mcpApp`, `serve` |
| `BrokerToken` | `broker.ts:48-54` | `token`, `botId`, `threadId`, `expiresAt`, `grants` |
| `ProbeSpec`, `ProbeResult` | `box-probe.ts:15-50` | The paths, the marker, the process ids with start times, the ports, the switches. A result is `id`, `ok`, `detail` |
| `SelfCheckResult` | `self-check.ts:43-49` | `passed`, `total`, `failed`, `at`, `results`, `skipped`, `durationMs`, `error` |
| `EngineFolder` | `server/engine-homes/layout.ts:44-50` | `env`, `home`, `shared`, `drivers` |

### Files, sockets and paths

| What | Path | Mode |
|---|---|---|
| Box folder | `<data folder>/box/` | `0700` (`box.ts:288`) |
| Gate sockets | `<data folder>/box/egress.sock`, `harness.sock`, `broker.sock` | No `chmod`. The folder protects them |
| Relay sockets | `<data folder>/box/relay-<12 hex>.sock` | No `chmod` (`relay.ts:37`) |
| Filter | `<data folder>/box/seccomp.bpf` | `0600` (`box.ts:231-236`). At `fa1a92378` a new file with `0600` is renamed over the old one, so an old looser mode does not stay (`box.ts:239`, at `fa1a92378`) (changed after v0.1.187) |
| Self-check fixture | `<data folder>/box/check-<8 hex>/` | `0700`, deleted after the run |
| Uploads for a box | `<data folder>/box-uploads/<bot>/<thread>/` | Folder `0700`, files are hard links of `0600` uploads |
| Permission socket | `<data folder>/perm-<tag>.sock`, or `/tmp/omb-perm-<16 hex>.sock` | `0600` after `listen`. Removed in v0.1.195 (`963b643762`, `8b015a5728`) |
| In the box | `/run/omb/egress.sock`, `harness.sock`, `broker.sock`, `relay.sock`; host name `omb-box` | |
| Team files in the box | `/team-files`, with `templates` read-only | |

The backup of the workspace skips the live sockets and the filter
(`server/workspace-backup.ts:47`).

### Ports and numbers

- Egress: `127.0.0.1:3128` (`box.ts:29`). Broker: `127.0.0.1:18080`
  (`box.ts:33`). Harness: the port of the server.
- Filter descriptor: 3 (`box.ts:35`).
- Probe of `bwrap`: 5 s. Self-check delay: 5 s. Self-check limit: 60 s.
- Relay: 4 waiting connections, 6 bytes for the port line, 10 s wait, 1 s
  redial.
- Broker: 24 hours for a token, 10,000 tokens, 1 MiB of a refused MCP call,
  2 minutes for a settings test.
- Broker for MCP headers: 10,000 remembered conversations
  (`broker-mcp.ts:19-22`).
- At `238f2c67e` (changed in v0.1.187):
  - Box gate: 20 s for a `CONNECT`, 250 ms between attempts
    (`egress-gate.ts:23`, `server/browser/egress/gate.ts:224`).
  - Name lookup on a Cloud host: 2 s and 2 tries for each question, 8 s
    for each family, 60 s fresh, 15 minutes stale, 2,048 names
    (`server/browser/egress/names.ts:51`, `:81-82`).
  - VPS proxy on the host: 545 s for one call, 30 s to start, 10 minutes
    idle (`server/vps-computer-rpc.ts:16-18`, `:97`).
  - Local VM desktop: 90 s wait, a poll each 2 s
    (`server/local-vm-availability.ts:3-4`).

### Environment variables a person sets

There is no key in the settings file and no switch in the window for the box
(reader `callers-ui`). Only environment variables:

- `OMB_BOT_BOX`: not set means on for a Cloud home and off elsewhere.
  `0`, `off`, `false`, `no` turn it off. `1`, `on`, `bwrap`, `true`, `yes`
  turn it on (`detect.ts:33-38`). At `eb9059671` `required` turns it on
  and refuses each spawn when it cannot start. Not set also means "try" in
  the server image, except under Podman (`detect.ts:52-57`, `:86-87`)
  (changed in v0.1.193).
- `OMB_SERVER_IMAGE`: exactly `1` marks the server image (`OMB_IMAGE` of
  exactly `server` counts too, `detect.ts:36-41`). `OMB_PODMAN_SERVICE` or
  `container=podman` marks Podman (`:47-48`). `OMB_BOX_SELF_CHECK_MUTATE`
  weakens only the boxes of the self-check, for CI (`boot.ts:17-24`). All
  new at `eb9059671` (changed in v0.1.193).
- `OMB_CLOUD_ROLE`: `home` or `team` makes a Cloud role (`detect.ts:28-30`).
- `OMB_CACHE_ROOT`: tool caches in each box's HOME, Cloud only, off by
  default (`tool-caches.ts:26`, `:63-65`).
- `OMB_CACHE_SWEEP`, `OMB_CACHE_CAP_TOOLS`, `OMB_CACHE_CAP_APP`: the disk cap
  of the caches (`cache-sweep/limits.ts:32-55`).
- `OMB_BOT_MEMORY_MAX_MB`: the memory cap of one bot (`bot-memory-cap.ts:25`).
- `OMB_CLOUD_HARDEN=0`: skips the two root steps of the supervisor (the
  `hidepid` remount and the root-only `/.fly`) (`docs/bot-box.md:251`).

### What goes over the wire

- The boxed process sees `ANTHROPIC_API_KEY=omb_t0_<48 hex>` and
  `ANTHROPIC_BASE_URL=http://127.0.0.1:18080/b/<token>/anthropic`
  (`broker-env.ts:81-84`). The token is in both values.
- Git sees `url.<http://127.0.0.1:18080/g/github>.insteadof` and the header
  `x-omb-broker: <token>` in `GIT_CONFIG_PARAMETERS`
  (`server/github/git-env.ts:28-40`).
- The broker answers in JSON: `{"error":"unknown_token"}` and the other
  codes of section 3.8.

## 5. The UI

The window of the person shows nothing about the box (reader `callers-ui`):

- `src/locales/en.json` has no text for the box, bubblewrap, the self-check
  or the egress gate. The word "box" in `src/components/ComputerPanel.tsx`
  (`:133`, `:372`, `:543-618`, `:1518`) is the remote computer service,
  whose token has the settings key `box` (`server/config.ts:454-455`). It
  is not the bot box. At `54a74441f` these lines are `ComputerPanel.tsx:134`,
  `:373`, `:544-620`, `:1517` and `server/config.ts:426-427` (changed in
  v0.1.190).
- `/api/health` returns `box: "on"` or `"off"` (`server/routes/status.ts:64`).
  No file in `src/` reads it.
- At `eb9059671` a self-hosted server sends `botSandbox` in
  `GET /api/config` (`server/index.ts:11536`), and
  `/api/health/engines` answers `engines: 0` and `sandbox: "refusing"`
  while the box refuses (`server/routes/instances.ts:157`). The error text
  of a refused spawn names "Settings, under Updates" (`box.ts:239-240`).
  This update did not read the window (changed in v0.1.193).
- The full report goes only to the hosting Admin, through the signed route
  `GET /api/cloud/box` (`server/routes/cloud-signed.ts:23-24`, `:169-175`).
  The Admin is not in the open part of the reference.
- A person can see these texts that the box causes:
  - The MCP reconnect line: "The MCP server {name} didn't connect, so its
    tools weren't available this time. It connects again on your next
    message." (`en.json:545`, plural at `:551`). It does not name the box.
  - The broker refusals, mapped to "{name} needs you to sign in before its
    tools work. Open Apps → MCP servers and sign in to it." and "{name}
    refused its sign-in or key. Open Apps → MCP servers to sign in again or
    update its key." (`en.json:546-547`, `server/mcp-failure.ts:18-20`).
  - A chat notice when the memory cap stops an engine
    (`chat.notice.botMemoryCap`, `bot-memory-cap.ts:361-363`).
  - Server errors in English, not translated: the Local VM text
    (`local-vm-box.ts:11-12`), the "folder the bots can write" text
    (`procs.ts:401`), and the mail text (`email/service.ts:37`). Where the
    window shows them is not verified.
- Log lines: `bot box: off (<reason>)`, `bot box: on (...)`
  (`box.ts:283-285`, `:311`) and the self-check line (`boot.ts:42-43`).

## 6. The tests

What the tests of the reference prove. All tests of the gates, the broker
and the plan skip on Windows. All `*.linux.test.ts` files skip where
`bwrap` does not work, and CI does not run them (section 3.11).

| Test | What it proves |
|---|---|
| `detect.test.ts:8-30` | On by default on a Cloud home, off elsewhere. `OMB_BOT_BOX` decides either way. macOS gives `not-linux`. No `bwrap` gives `no-bwrap`. A failed probe gives `userns-refused` |
| `box.test.ts:38-55` | The spawn runs under `bwrap`. The environment keeps only allowed names and gets the proxy names. Denied and unknown names are gone |
| `box.test.ts:139-148` | Off: `wrap` returns `null`, one log line, no box folder |
| `box.test.ts:128-139` (at `fa1a92378`) | An old filter file with mode `0644` gets `0600` and the new content. Skips on Windows and where the filter is not supported (changed after v0.1.187) |
| `box.test.ts:152-191` | On: three sockets. A key becomes `omb_t0_` and 48 hex. A raw key of a CLI with no base URL stays and is named. `release()` ends the token |
| `box.test.ts:245-276` | A `bot` spawn is boxed. A spawn of the server and `box: false` are not |
| `plan.test.ts:46-66` | A turn sees its own folders and the code, and nothing else of the data folder |
| `plan.test.ts:79-95` | The order of the arguments. HOME, then the `tmpfs` of the data folder, then the working folder. No `--new-session` |
| `plan.test.ts:97-119` | The engines stay read-only, whatever the turn may write |
| `plan.test.ts:232-269` | A path on a command line or in a configured server's environment shows nothing of the data folder |
| `plan.test.ts:297-319` | Each mutation opens only its own hole |
| `plan.test.ts:321-393` | The Team Cloud audience rules |
| `command-line-paths.linux.test.ts:43-79` | The same, in a real box, with canary files |
| `hardlink.test.ts`, `hardlink.linux.test.ts` | A hard-linked read-only file is refused, at plan time and at argument time |
| `box-cleanup.linux.test.ts:16-58` | A refused wrap leaves no open descriptor and no live token |
| `program-trust.test.ts:36-117` | The server does not find or start a program in HOME. A boxed process keeps them on its `PATH` |
| `hostile-home.test.ts:37-100` | The real npm and git ignore a hostile `.npmrc` and `.gitconfig` when the box is on |
| `turn-bot-folder.test.ts:52-123` | A bot gets its own folder and conversation folder, never another bot's |
| `shutdown.test.ts:31-64` | Each gate closes in less than 1 s with a stuck client |
| `env.test.ts:78-155` | The allow list, the deny set, the never list, `allow`, `SSH_CONNECTION`, and a decision for each `OMB_` name in the source |
| `egress-gate.test.ts:60-152` | Loopback, private, metadata and reserved addresses are refused. DNS rebinding is refused. A public address passes. A client that leaves stops the upstream |
| `harness-gate.test.ts:66-129` | Only `/api/internal/` passes, in every encoded form. The bearer passes. 502 when the server is not there |
| `sign-in-masks.test.ts:56-212` | Own sign-in kept, others masked, links not followed, folders bound, a source scan that each boxed engine spawn names its engine |
| `sign-in-masks.linux.test.ts:40-83` | In a real box: a masked file is empty and cannot be written or renamed. The own file can be written in place |
| `tool-caches.test.ts`, `tool-caches.linux.test.ts` | The cache variables, the tag file, and that the plan does not change |
| `broker.test.ts:69-165` | The real key is added, client credentials are dropped, the event stream passes, wrong, revoked and expired tokens are refused |
| `broker.test.ts:164-170` (at `fa1a92378`) | `upstreamUrl` refuses `/../..` and `/%2e%2e/%2e%2e` below `/v1`, and keeps `/models`, `/` and any path of a grant with only a host (changed after v0.1.187) |
| `broker-env.test.ts:8-59` | The rewrite of the keys and base URLs, two keys behind one base URL |
| `broker-headers.test.ts:33-167` | A bad saved key fails one request, ten times, and the server keeps serving. A server with bad keys on disk starts |
| `broker-mcp.test.ts:32-142` | URL server headers move to the broker. stdio servers keep their environment. A token stays across turns while the headers stay |
| `broker-mcp-refusal.test.ts:58-157` | The 401 of a tool call becomes a tool error in words. Other 401s pass |
| `broker-probe.test.ts:30-65` | The settings test goes through the broker and ends its grant |
| `seccomp.test.ts:8-36` | Each denied call gives `EPERM`. Common calls pass. Another architecture is stopped |
| `seccomp.test.ts:17-26`, `:28-44` (at `fa1a92378`) | The x32 number of five denied calls, and of call 0, is stopped. The packed program has the `jge` guard (changed after v0.1.187) |
| `self-check.linux.test.ts:26-52` | All checks pass in a real box. Each mutation fails its checks (but see the `share-net` row, section 3.11) |
| `bridge.test.ts`, `relay.test.ts` | The bridge script, the Node bridge, the relay limits |
| `ask-socket.linux.test.ts:50-64` | A question reaches the person from a real box through the permission socket. Deleted in v0.1.195 (`963b643762`) |
| `box-attachments.test.ts`, `box-attachments.linux.test.ts` | Uploads are linked into a read-only folder of one conversation |
| `claude-box.test.ts:73-236` | A Claude turn with a fake `bwrap`: the permission socket, the hook token, a missing bind source. The socket part is gone since v0.1.195; the changed test is not read |
| `antigravity-box.linux.test.ts:37-53` | The relay brings an OAuth callback into a real box |
| `engine-homes/box.linux.test.ts:53-72` | A Team Cloud audience sees its own home and the team sign-in, never another person's transcripts |
| `team-box-scope.test.ts:28-159` | The audience rule through the real spawn path |

Two tests use the real data folder and the real HOME of the computer
(`claude-box.test.ts:74`, `:83`, `:95`, `team-box-scope.test.ts:59`,
`:74-78`). Our rule forbids that (`AGENTS.md`).

## 7. Ours compared

We have no process code yet. `crates/bot-engine/src/lib.rs` and
`crates/bot-core/src/lib.rs` are the only files of those crates. Step 9 of
the plan starts the first engine process.

| Part of the reference | Reference files | Ours: crate and module | State |
|---|---|---|---|
| One function starts every engine process | `server/procs.ts:345-475` | `bot-engine`, a process runner (step 9, P478 says gh goes through it) | Not built |
| Detection and the decision at start | `server/bot-box/detect.ts`, `boot.ts`, `box.ts:278-312` | `bot-engine`, a sandbox module; `bot-cli` connects it at start | Not planned |
| The mount plan | `server/bot-box/plan.ts` | `bot-engine`, a pure plan function and its tests | Not planned |
| The environment allow list | `server/bot-box/env.ts` | `bot-engine`, the environment of a child process (P61, P508, step 9). For every process, boxed or not | Proposed |
| An own home for each engine | `server/engine-homes/layout.ts`, `sign-in-masks.ts` | `bot-engine`, the engine home (P103, P504, step 9) | Proposed |
| The egress gate and the harness gate | `server/bot-box/egress-gate.ts`, `harness-gate.ts` | `bot-engine` or a later crate. `docs/comparison.md:169` maps the browser's gate to `fast-socks5` and `hickory-resolver` | Not planned |
| The credential broker | `server/bot-box/broker*.ts` | `bot-engine` or a later crate, with the `Secret` type of P480 | Not planned |
| The system-call filter | `server/bot-box/seccomp.ts` | `bot-engine`, Linux only | Not planned |
| The self-check | `server/bot-box/self-check.ts`, `box-probe.ts`, `box-check.ts` | `bot-engine` tests and a `bot-cli` command | Not planned |
| Uploads in the box | `server/box-attachments.ts` | `bot-engine` (with P301 to P313 of [`bot-attachments.md`](bot-attachments.md)) | Not planned |
| Limits of memory and processes | `server/process-room.ts`, `bot-memory-cap.ts`, `bot-thread-limits.ts`, `engine-memory.ts` | `bot-engine` step 9 and `bot-core` step 11 (P70) | Proposed |

The row `bot-box.md` of `reference-features.md:320` says the crate is
`bot-core`. That does not fit our rules: the runtime in `bot-core` "does
no I/O beyond its own store" (`AGENTS.md`). The box starts `bwrap`, writes a
filter file and opens three sockets. So the box belongs in `bot-engine`,
next to the process runner of step 9. `bot-cli` connects it at start. The
author can correct the "Ours" column.

Points where the reference and our rules differ:

- The reference states the needs of a driver with the driver's name
  (`layout.ts:57-68`, `claude-keepwarm.ts:126`). Our rule gates engine
  behaviour by capability flags, never by a driver's name (`AGENTS.md`).
  At `238f2c67e` the box adds one more such gate: `NODE_USE_ENV_PROXY` for
  `commandCodeAgent` only (`box.ts:172`, at `238f2c67e`) (changed in
  v0.1.187). At `741b0e8684` the gate names two engines (`box.ts:180`) (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
- The reference keeps the switches of the box in environment variables
  only (`detect.ts:33-38`). Decision D10 says settings come from variables,
  flags or a settings file, so this is allowed. The reference itself
  dropped one hidden switch because "hidden env flags count as settings"
  (commit `17a3f5af3`).
- Two tests of the reference use the real data folder (section 6). Our
  tests never do (`AGENTS.md`).
- The box of the reference fails open. Our runtime returns typed refusals
  (`AGENTS.md`). A refusal "the box is wanted but is off" fits that rule.
  At `eb9059671` the reference has such a refusal for `required`
  (`box.ts:233-243`, `:429-433`), but not for a Cloud home (changed in
  v0.1.193).

## 8. Where we can be better

### Proposals

The main session gives the P-numbers. P576 is a decision. The others are
ordered by importance.

- **P576 (decision, refines D10). What our desktop does about the box.**
  The reference has no box on macOS, Windows or a Linux desktop
  (`detect.ts:66-67`). There every engine gets the raw keys and MCP headers
  (`box.ts:194-196`, `broker-mcp.ts:40`). Choose one:
  - a: follow the reference. No sandbox on the desktop. Keep one process
    runner in `bot-engine` that takes a sandbox request as data, with one
    "no sandbox" kind now, so a Linux box can come later without a change
    to the drivers. The desktop gets the allow list (P61) and an own engine
    home (P103) instead.
  - b: a and a Linux box later, in its own step after step 16, off by
    default on the desktop.
  - Kind: follows the reference. This file recommends a.
- **P577 (plan, step 9, with P61). The needs of a driver for its process are
  a typed capability, and the spawn requires an engine identity.** The
  capability names its sign-in files, its extra read-only and writable
  paths, its relay and whether it shares a process.
  - **Problem in the reference:** the sign-in files of a process are chosen
    by a driver-name string, and a spawn with no `engine` silently keeps no
    sign-in (`sign-in-masks.ts:4`, `:37`, `layout.ts:57-68`). The guard is
    a text scan of ten source files (`sign-in-masks.test.ts:193-212`). This
    is the area of "A secret or an access right in the wrong place" of
    v0.1.181 ("each bot reaches only its own AI account's sign-in").
- **P578 (plan, step 9 and later). A grant ends with its owner.** A process
  grant is a value that revokes itself when it is dropped, so every end path
  revokes it: a failed spawn, an error with no process id, and the exit. A
  conversation grant ends when the turn ends, when the conversation is
  deleted, and when its headers change.
  - **Problem in the reference:** a token is not revoked when `spawn`
    throws or reports an error with no process id (`procs.ts:441-454`). An
    MCP token keeps an old secret valid after a header change, and it still
    slides with each turn (`broker-mcp.ts:42`, `:57-60`). `revokeThread`
    has one production caller, the settings test (`broker-probe.ts:44`),
    although `broker.ts:5` says that tokens die when the turn ends. Theme
    "A secret or an access right in the wrong place" (v0.1.92, v0.1.101,
    v0.1.181). These cases are not in a release note.
- **P579 (plan, with the broker). Every connection of a gate or the broker has
  time limits:** connect, first byte and idle, each a named constant, and a
  DNS look-up with a limit.
  - **Problem in the reference:** the broker has no time limit on the
    upstream (`broker.ts:196`), and the egress gate has none on DNS, the
    connect or a tunnel (`egress-gate.ts:63-69`, `:108`). A stuck MCP server
    holds the turn until the engine gives up. Theme "One slow or stuck part
    blocks all the others" (v0.1.114, v0.1.153, v0.1.177).
  - At `238f2c67e` the reference added a part of this: a `CONNECT` ends in
    502 after 20 s, and DNS has limits on a Cloud host
    (`egress-gate.ts:23`, `:112-119`, `server/browser/egress/names.ts`).
    The broker upstream, plain HTTP, an idle tunnel and DNS on other hosts
    still have no limit (changed in v0.1.187). See P867 of the plan.
- **P580 (plan, step 6, with P480). A header value is a type that a saved
  key must pass when it is saved and when it is read.** The send path then
  cannot fail on a bad byte.
  - **Problem in the reference:** one saved key with a control character
    made the broker throw, the server stopped, and the check at start sent
    the same request again: "a crash loop" (commit `88a285945`,
    `broker-headers.ts:1-6`). The fix trims the key and fails one request
    (`broker.ts:173-181`), but a bad stored value still loads
    (`broker-headers.test.ts:46-55`). Theme "One slow or stuck part blocks
    all the others", release v0.1.184 ("One saved key with a stray
    character can no longer take a Cloud down.",
    `announcements/releases.json:27`). `changelog.md` does not have
    v0.1.184 yet.
- **P581 (plan, with P576 b). A box that is wanted but off is a typed refusal
  and a visible state.** The runtime refuses a turn when the settings ask
  for a box and the box cannot start, or when a check that must pass fails.
  The window shows the state, its reason and the result of the check.
  - Kind: a judgment call. The reference fails open (`detect.ts:1-4`,
    `:70-71`, `box.ts:329-330`, `boot.ts:41-44`) and shows nothing to the
    person (section 5). No release of section 5 names this. The first
    release note of the box said that bots "can't see ... any keys"
    (`GH v0.1.122:22`), and that was not true for sign-ins until v0.1.181.
  - At `eb9059671` the reference has a part of this: `required` refuses
    each spawn with `EBOXREQUIRED`, and a self-hosted admin sees the state
    (`box.ts:233-243`, `:429-433`, `server/index.ts:11536`). It still runs
    turns before the first check ends (`docs/bot-box.md:77`), and a Cloud
    home or the server image with no `required` still fails open on a
    failed check (`box.ts:509`) (changed in v0.1.193).
- **P582 (plan, step 9). Settings checks, model lists and the self-check
  start their process through the same path as a turn.**
  - Kind: a judgment call, with release evidence. Many fixes of the box
    were "it works outside the box and fails inside", while Settings said
    Ready or connected: engines gone in the box with exit 127 (v0.1.126,
    `0011279cb`), an MCP 404 (v0.1.132, `1fee5d86b`), the permission socket
    (v0.1.135, `8537559a9`), uploads (v0.1.141, `352313dff`) and a shared
    process (v0.1.147, `90102ee90`). This pattern is not a theme of
    section 5. The author can add it.
- **P583 (later, with the box). The self-check has one total deadline,
  writes each result when it ends, runs the network checks at the same
  time, cleans up with a guard, and runs in CI with every mutation.**
  - Kind: a judgment call. In the reference the steps run one after the
    other and can take about 90 s, more than the limit of 60 s, and then
    all results are lost (`box-probe.ts:161-191`, `self-check.ts:156`,
    `:171`). An early throw leaves the canary process and files
    (`self-check.ts:95-169`). The test leaves out `bind-otherws`, its
    `share-net` row cannot pass, and CI skips it
    (`self-check.linux.test.ts:35-50`, `.github/workflows/ci.yml:211-218`).
- **P584 (later, with the box). One helper process for each box, and a bridge
  that does not come up refuses the turn.**
  - Kind: a judgment call. The reference starts three `socat` processes
    and one more for each connection, or one Node process, for each box
    (`bridge.ts:22-30`). When the first bridge does not answer, the engine
    starts anyway (`bridge.ts:26`). The process count goes to P70.
- **P585 (later, with the box). The egress gate knows which box asks, and
  logs each refusal with the bot.** An optional list of hosts and ports for
  each bot comes later.
  - Kind: a judgment call. One socket serves all boxes, and a refusal is
    only counted (`box.ts:287-292`, `egress-gate.ts:59-62`). Any public host
    on any port passes (`egress-gate.ts:28-34`), so a raw key in a box can go
    anywhere public.
- **P586 (later, with the box). A socket is made in a private folder before
  it is bound, not changed with `chmod` after `listen`.** The relay gives a
  secret value to the waiting connection, so another process in the box
  cannot take the callback.
  - Kind: a judgment call. The permission socket has its default mode for a
    short time (`claude.ts:441-446`), worst for the fallback in `/tmp`.
    (The socket is removed in v0.1.195. The relay part stays.) Any
    process in the box can take a relay connection and get the OAuth code
    (`relay.ts:24-29`, `:46`).
  - At `fa1a92378` the reference fixed the same pattern for the filter
    file: the mode goes on a new file before the rename, not on an old file
    (`box.ts:239`, `server/atomic.ts:61-62`, at `fa1a92378`, commit
    `ae8c7cbde`) (changed after v0.1.187).
- **P587 (later, with the box). The filter checks the x32 bit, has a table
  for aarch64, and comes from a maintained crate,** with a simulator test as
  `seccomp.ts:64-74` has. Check the license of the crate first (`AGENTS.md`).
  - Kind: a judgment call. The filter does not check the x32 bit
    (`seccomp.ts:33-42`) and is off on arm64 (`:59-61`).
  - At `fa1a92378` the reference added the x32 part: a number at or above
    the x32 bit is stopped (`seccomp.ts:41-44`, at `fa1a92378`, commit
    `a1b649aea`). The aarch64 table, the crate and a check of the jump
    length are still open (changed after v0.1.187). See P978 of the plan.
- **P588 (later, with the box). The plan has `--clearenv` with explicit
  variables, a short list of `/etc` files, and a property test.** The
  property: no path of the data folder is visible unless a line grants it.
  - Kind: a judgment call. The reference keeps the environment out of the
    plan (`box.ts:160-162`, `:183`), binds the whole `/etc`
    (`plan.ts:234`), and tests the plan with examples
    (`plan.test.ts:46-66`), with `visibleInBox` as the model
    (`plan.ts:421-432`).

### New facts for open proposals

- **P61 and P508 (step 9, the allow list of environment variables,
  `changelog.md` section 7).**
  - The reference already has an allow list, but only at the box boundary,
    as the "second gate" (`env.ts:1-3`). On the desktop only the strip of
    each driver applies (`acp/core.ts:332-345`).
  - 35 prefixes let unknown names through, such as `GOOGLE_*` or
    `CLAUDE_*` (`env.ts:46-51`). The never list had to patch one prefix for
    the CLI session token (`env.ts:53-55`).
  - The `OMB_` part costs upkeep: 61 commits in 16 days touched `env.ts` or
    its test, and only 14 changed `env.ts` (reader `history`). The test
    keeps about 306 server-only names (`env.test.ts:9-66`; about 308 at
    `54a74441f`). A decision next
    to each variable is cheaper.
  - `allow` lifts the deny set too (`env.ts:68`). Codex vouches for all
    names of the person's MCP servers for the whole engine process
    (`codex-mcp-mount.ts:44-53`). The tool-cache step puts back names that
    the list dropped (`tool-caches.ts:123`). `ALL_PROXY` passes and is not
    overwritten (`env.ts:10`, `box.ts:31`).
  - Names compare with case in the box and without case in the strip of the
    drivers (`env.ts:67-71`, `credential-env.ts:49-54`). One function for
    both, with case on Linux and macOS and without case on Windows.
- **The row "The person's own engine config reaches the bots" of
  `changelog.md` section 7 (step 9: each driver states the instruction
  files of the person that it blocks, and a test checks the list).**
  - Four drivers block the files in four ways: a settings field for Claude
    (`claude.ts:1064`), an environment flag for OpenCode
    (`acp/opencode-go.ts:715-718`), a home swap for Codex
    (`codex-shared-home.ts:24`) and a folder swap for Pi
    (`pi-agent-dir.ts:1-6`). No shared test checks them.
  - Codex keeps the person's own home in five cases: a Team Cloud, a home
    in the data folder, no `auth.json`, a login in the keyring, or a failed
    link (`codex-shared-home.ts:144-154`). At `54a74441f` the first four
    are at `:152`, and a failed link or home gives `"unlinked"` with a log
    note (`:155-163`) (changed in v0.1.190).
  - The path `~/.claude/rules/**` stayed open for six weeks after v0.1.104,
    until v0.1.177 (commit `73f90abe8`).
  - The OpenCode leak came from an engine update: OpenCode 2.3.1 began to
    read `CLAUDE.md` again (commit `c29e9bf51`, v0.1.170).
  - One escape switch stays: `OMB_CLAUDE_INHERIT_USER_CONFIG`
    (`claude.ts:138-142`). The Codex switch was removed because "hidden env
    flags count as settings" (commit `17a3f5af3`).
  - The box masks sign-in files, not instruction files. The person's
    `~/.codex/config.toml` stays read-write in a Codex bot's box
    (`layout.ts:57-68`, `sign-in-masks.test.ts:87`).
- **P103 and P504 (step 9, the engine home).**
  - On a My Cloud every box had the server's HOME, so every bot could read
    every engine's sign-in from v0.1.122 to v0.1.180 (commit `b5a333128`,
    v0.1.181). The fix masks files (`sign-in-masks.ts:29-70`), and the
    masks are fixed when a box starts (`docs/bot-box.md:188-190`).
  - The writable HOME caused the reverse problem, fixed in three places in
    v0.1.152 (`program-trust.ts`, `engine-install.ts:144-162`,
    `lent-clone.ts:30`). An own home for each engine from the start avoids
    both.
  - On a Team Cloud the "shared sign-in" list also has `config.toml`,
    `settings.json` and a `.env`, bound read-write into each audience home
    (`layout.ts:59-66`, `box.linux.test.ts:62-66`). P504 should list only
    credential files.
- **P70 (steps 9 and 11, one gate for memory and processes,
  `changelog.md` section 7).**
  - The box sets no limit (`plan.ts:379-388`). The kernel ways for each bot
    are probed and not used (`bot-memory-cap.ts:9-11`, `:85-96`).
  - Ten separate limits (section 3.13), four estimates of one engine that do
    not agree, and four readers of the memory facts.
  - The box adds helper processes for each spawn (`bridge.ts:22-30`) that
    the idle policy does not count (`session-idle.ts:110-120`).
  - One read of the limits (CPU count, memory limit, process limit), passed
    to every gate and to the report, removes the drift.
- **P41 and P68 (step 9, Windows).** The box does nothing on Windows or
  macOS (`detect.ts:67`). Its tests skip there. No Windows problem of
  section 5 changes.
- **P95 (the threat model before step 9).** The layer table of the
  reference (`docs/bot-box.md:235-244`) is a good form: each layer, what it
  stops and what it does not stop.
- **P472 to P474 (step 16, the git broker).** The GitHub grant rides in the
  same process token as the provider keys (`box.ts:206`). Git uses the
  header form of the broker, so the token is not in git's files
  (`git-env.ts:28-40`).

### Problems of changelog section 5 in the reference here

- **A secret or an access right in the wrong place.**
  - Every engine sign-in readable by every bot on a My Cloud, from
    v0.1.122 to v0.1.180 (`b5a333128`, v0.1.181).
  - Operator `OMB_` settings, an SMTP URL with its password among them, in
    every bot shell until v0.1.153 (`08c36a72f`).
  - A second key behind one base URL raw in the box until v0.1.177
    (`ac66ed052`).
  - Still open by design: subscription logins in the box, 16 raw keys with
    no base URL (17 at `3597bf62b6`), stdio MCP secrets raw (`docs/bot-box.md:185-187`,
    `broker-env.ts:31-34`, `broker-mcp.test.ts:34`).
  - Still open: old MCP tokens not revoked (P578), the token not revoked on a
    failed spawn (P578), and Team Cloud sign-in files writable by each bot
    (`box.linux.test.ts:62-66`).
  - A broker grant reached each path of its upstream host with the real
    key, through `..` or `%2e%2e`, until `57837c9aa` (after v0.1.187). Now
    the path must stay below the path of the grant (`broker.ts:125`, at
    `fa1a92378`). A grant that names only a host still reaches each path
    of that host (changed after v0.1.187). See P977 of the plan.
  - The x32 numbers of the denied system calls passed the filter until
    `a1b649aea` (after v0.1.187).
- **The person's own engine config reaches the bots** (v0.1.104,
  v0.1.170, v0.1.175). The box does not stop it: it is off on the desktop,
  and it masks sign-in files, not instruction files (`layout.ts:57-68`).
  Four drivers fix it in four ways (`claude.ts:1064`,
  `acp/opencode-go.ts:715-718`, `codex-shared-home.ts:24`, `:144-156`
  (`:149-168` at `54a74441f`),
  `pi-agent-dir.ts:1-6`). The box adds the reverse problem: a bot writes
  HOME and the server reads it (v0.1.152).
- **Memory and the number of processes** (v0.1.110, v0.1.165, v0.1.180).
  The box sets no limit and adds helper processes (section 3.13).
- **One slow or stuck part blocks all the others** (v0.1.177). The box
  refuses Docker at once, so a stuck Docker cannot hold a boxed turn
  (`local-vm-box.ts:21-29`). Correction at `238f2c67e`: the refusal comes
  at the mount, after the turn reads the container status and can wait for
  the desktop (`server/index.ts:7897`, `:8018`, at `238f2c67e`), so a
  stuck Docker can hold a boxed turn until those calls end (changed in
  v0.1.187). The probe of `bwrap` is a `spawnSync` of up to
  5 s that the boot awaits (`detect.ts:50-61`, `index.ts:722`). The broker
  and the gates have no time limits (P579). One bad key stopped the whole
  server until v0.1.184 (P580). The stuck-Docker fix of v0.1.177 (commit
  `f59d495dd`) is still there and has not changed:
  `server/container-runtime-probe.ts:6-37` has only that one commit.
- **Process control on Windows.** The box does nothing there (section
  3.14).

### Proposals at `26a102f16`

The plan file has two more proposals and new facts (section "New proposals
from the update to `26a102f16`" of [`../../plan/bot-box.md`](../../plan/bot-box.md)):

- **P1547.** Each store that holds a credential sends one change event, and
  the broker revokes each grant that carried it. The reference revokes on
  a save of `config.json` only (`server/bot-box/broker-mcp.ts:34-39`).
- **P1548.** Follow the reference: an ask of the engine comes over the
  engine's own control channel, not over a socket that the box can reach
  (`server/drivers/claude.ts:1014`).

## 9. Not verified

- What `bwrap` does when it gets `--seccomp 3` but descriptor 3 is not
  passed (`procs.ts:426-427`). It probably fails to read the filter and
  stops.
- Whether Node sends `exit` after a spawn `error` with no process id. If
  not, the token of such a spawn lives 24 hours (`procs.ts:451-454`).
- Whether `SIGKILL` on `bwrap` at the time-out of the self-check also stops
  the probe inside (`self-check.ts:156`, `--die-with-parent` at
  `plan.ts:379`).
- Whether the harness and egress checks also fail under `share-net`. A
  shared network has no bridges (`box.ts:175`), so they probably do. The
  main session did not run the test.
- Whether the kernels of the Cloud hosts allow the x32 ABI. At `fa1a92378`
  this does not change what the filter lets through, because the filter
  stops each x32 number (`seccomp.ts:41-44`, at `fa1a92378`) (changed
  after v0.1.187).
- At `fa1a92378`: whether `%2f` in a client path stays one literal segment
  of the upstream path. The commit text of `57837c9aa` says so, and no test
  checks it.
- At `fa1a92378`: what an x32 program in the box sees when the filter stops
  it. The kernel behaviour of `KILL_PROCESS` was not checked here.
- At `fa1a92378`: the statement of the commit text of `a1b649aea` that
  libseccomp stops the same x32 range.
- The memory cost of a Node bridge against `socat`. Only "about 5 ms and
  3 MB for each box, plus one socat for each bridge" is stated
  (`docs/bot-box.md:59`).
- Whether slow DNS answers from bots slow the whole server through Node's
  thread pool (`gate.ts:79`). At `238f2c67e` the reference states that
  they do, and fixes it on a Cloud host only
  (`server/browser/egress/names.ts:1-4`) (changed in v0.1.187).
- At `238f2c67e`: whether a bot browser installed under `/opt` at a path
  other than the two of `BROWSER_ROOTS`, or a program that reads
  `/var/lib`, still works in the box (`plan.ts:215`, `:242`).
- At `238f2c67e`: whether a Cloud home or a Team Cloud has a container
  runtime, so that the Local VM path of section 3.15 can run there at all.
  A self-hosted Linux server with `OMB_BOT_BOX=1` and Docker can run it.
  At `551b3a887f` the Podman service with `--local-vm` has a container
  runtime, but there the box is off by default, so the 409 of the box
  does not come (changed after v0.1.198: see the section "Changes up to `551b3a887f`").
- At `238f2c67e`: whether the VPS proxy child on the host needs the full
  environment of the server, or only `PATH` and its SSH settings
  (`server/vps-computer-rpc.ts:173`).
- Whether a Pi turn loses its saved keys, because the turn spawn passes no
  `allowEnv` (`pi.ts:428`).
- Whether Codex reads the person's `AGENTS.md` in the cases where
  `codex-shared-home.ts:144-154` (`:152`, `:155-163` at `54a74441f`) keeps
  the person's own home.
- Where the window shows the 409 `bot_box` error and the `EACCES` "folder
  the bots can write" error.
- The display of the hosting Admin, which reads `/api/cloud/box`. It is not
  in the open part of the reference.
- The release notes of v0.1.123 to v0.1.153 were not read one by one. The
  first release of each commit comes from `git tag --contains`.
- The lines `GH vX:line` come from the GitHub release notes, not from the
  repository at `42f86aefd`.
- No test of the reference was run.
- At `eb9059671`: how a turn shows `BoxRequiredError` to the person. The
  throw leaves `spawnCli` (`server/procs.ts:352`), and the callers of each
  driver were not read.
- At `eb9059671`: which `CODEX_HOME` the Codex account and catalog reads
  of a Cloud home use, and so whether a provider that a Codex bot planted
  acts on them (`server/drivers/codex-identity.ts:12-16`, `:43`,
  `server/drivers/codex.ts:1407`).
- At `eb9059671`: the Dockerfile, `deploy/install.sh`,
  `deploy/update.sh`, `deploy/box/` and the CI files of `3ef5c5b61e`. The
  facts about them come from `docs/bot-box.md:53-87` and the commit text.
- At `eb9059671`: the window of the sandbox state under Updates.
- At `eb9059671`: whether `engineHomes.forSpawn` returns a home only on a
  Team Cloud (`server/engine-homes/engine-homes.ts:92`). This file takes
  it from section 3.9.
- At `26a102f16`: how `settleOwnSignIns` copies or removes a personal
  sign-in (`server/engine-homes/own-sign-ins.ts` was not read).
- At `26a102f16`: whether codex-cli 0.172.0 writes the config of a thread,
  with the literal env of an MCP server, into its own session files.
- At `26a102f16`: that no other driver still binds a socket of its own for
  asks into the box. Only the Claude driver was read.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batches 20, 21 and 22 left notes for this file in the reports of other
worktrees. Batch 23 checked each note against the reference at
`68e42e6e61` (the tag v0.1.198). Each line number in this section is at
`68e42e6e61`. Most notes were already in the sections "Changes up to
`26a102f16`" and "Changes up to `68e42e6e61`". This section has the facts
that were not there, and the notes that the reference made wrong after
they were written.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The signed-in CLI engine of the SDK coding engine's vendor is back. Its home folder has a driver again | `9364a21d41` | v0.1.196 | `server/engine-homes/layout.ts:68`; `server/drivers/acp/grok.ts:33-35` | "Changes up to `26a102f16`" (its table and "Sign-ins on a Team Cloud"), 3.9 |
| The process budget of that engine is larger than the budget of other engines again | `9364a21d41` | v0.1.196 | `server/process-room.ts:14-21`; `server/engine-memory.ts:57`, `:889` | 3.13 |
| The Cloud health report has the data format and the counts of the thread rows | `bcfe0b7768`, `37ad3184ba` | v0.1.196, v0.1.198 | `server/cloud-health.ts:370`, `:372` | 3.11 |
| DuckDB uses less memory and fewer threads on a small box, and a status read loads no binding when its files are there | `8520873f20`, `c84d30bc90` | v0.1.198 | `server/data/engine.ts:96-110`, `:851-862`; `server/box-memory.ts:21-22` | 3.13 |

### 1. The engine that came back

- In v0.1.194 the reference removed the signed-in CLI engine of the
  vendor of the SDK coding engine (`cf593b08db`, `08555d2757`). The
  section "Changes up to `26a102f16`" records that its folder `GROK_HOME`
  had `drivers: []`, and that no engine read it.
- In v0.1.196 the engine came back next to the SDK engine (`9364a21d41`;
  the commit brings back the CLI engine of that vendor). The folder has
  `drivers: ["grokAgent"]` again (`server/engine-homes/layout.ts:68`). The
  driver reads `GROK_HOME`, else `~/.grok` (`server/drivers/acp/grok.ts:33-35`).
- So the note of batch 20 that `server/bot-box/plan.ts:210` "still names"
  `GROK_HOME` as a leftover is wrong at `68e42e6e61`. `PATH_ENV_NAMES`
  names it (`server/bot-box/plan.ts:210`), and an engine reads it again.
- The folder keeps `shared: ["auth.json", "config.toml"]` and has no
  `personal` list (`server/engine-homes/layout.ts:68`). Only the Claude
  folder has `personal` (`:66`). Whether the sign-in of this engine on a
  Team Cloud is the team's file or each person's own was not checked.

### 2. The process budget of one engine

- At `26a102f16` each engine counted 60 tasks against `pids.max`. At
  `68e42e6e61` `engineTasks(driverKind)` gives 60 for each engine, and for
  `grokAgent` 60 plus 16 plus one for each CPU
  (`server/process-room.ts:14-21`). The comment gives the reason: the
  engine is "a native binary whose async runtime pre-warms a blocking pool
  of 16 threads" and runs "a worker thread per CPU", and the count is "not
  measured" (`:14-16`).
- The memory gate of each engine uses it:
  `const tasks = engineTasks(instance.driverKind)`
  (`server/engine-memory.ts:889`). `grokAgent` is in
  `ENGINE_PROCESS_KINDS` again (`:57`).
- The choice is made by the name of the driver (`driverKind ===
  "grokAgent"`, `server/process-room.ts:21`), not by a value that the
  driver gives.
- Lines of section 3.13 at `68e42e6e61`: `ENGINE_TASKS` `:13`, the
  constants of the budget `:10-45`, `OMB_TURNS_MAX_RUNNING` `:213-219`, the
  gate host `:226-234`.

### 3. The environment

- `GROK_BUILD_API_KEY` passes the box allow list by the prefix `GROK_`
  (`server/bot-box/env.ts:50`, checked at `:73`), and `BOX_ENV_NEVER` does
  not name it (`:58-62`). [`write-only-secrets.md`](write-only-secrets.md),
  section "Changes up to `26a102f16`", has the strip lists. Since
  v0.1.196 the prefix also serves the engine that came back.
- `server/bot-box/env.ts` has no diff from `26a102f16` to `68e42e6e61`. The
  cites of section "Changes up to `26a102f16`" stay correct. The allow
  list still compares with letter case (`:68-74`).

### 4. The Cloud health report

The health report of a Cloud has two new fields:

- `dataFormat: { marker, reads, writes }`: the data format of the folder
  and the formats that this version reads and writes
  (`server/cloud-health.ts:370`, `bcfe0b7768`, v0.1.196).
- `threadRows`: counts of the thread rows that stage (b) of Threads in
  SQLite writes beside the JSON (`:372`, `37ad3184ba`, v0.1.198). The
  comment says "counts only".

The box summary of section 3.11 is at `server/cloud-health.ts:295-300`, and
the memory read of section 3.13 is at `:238-245`. At `3597bf62b6` these
lines moved (see the section "Changes up to `3597bf62b6`", "Lines that
moved").

### 5. DuckDB on a small box

- A small box has 2.5 GiB of memory or less (`SMALL_BOX_BYTES`,
  `server/box-memory.ts:21-22`).
- On a small box each DuckDB instance gets 192 MiB
  (`SMALL_BOX_DUCKDB_MIB`, `server/data/engine.ts:100`) and at most 2
  threads (`:110`). The comment: "Each bot that uses data has an instance
  of its own" (`:96-99`). Elsewhere it is still a quarter of the memory,
  from 256 MiB to 2 GiB, and 1 to 4 threads (`:104-105`, `:110`).
- `installed()` gives the answer of the file look without a load of the
  binding when the files are there. When they are not there, a load
  confirms the answer after 5 s (`:851-862`).

### 6. Lent computers and routines

- A routine run is the third way that `sharedComputerPrincipal` finds the
  person whose computer a turn may use (`server/index.ts:892-896`, the
  routine branch at `:895`). At `3597bf62b6` the function is
  `server/index.ts:894-898` (see the section "Changes up to `3597bf62b6`",
  "Lines that moved").
- `routineLending()` says whether routines may use a lent computer
  (`server/index.ts:698`). `GET /api/config` sends `routineLending: true`
  when it is on (`:11552`). At `3597bf62b6` these are `:701` and `:11531`.
- The lines of the section "Changes up to `26a102f16`", item "Lent
  computers", stay correct, except `server/host/browser.ts:318-322`, which
  is now `:319-323` (`ac9d63cf90` adds an import line at `:45`). At
  `741b0e8684` it is `:328-337` (changed after v0.1.198: see the section "Changes up to `741b0e8684`").

### 7. Corrections of this file

- The permission socket: the text of sections 3.7 and 3.16, the rows of
  section 6 and the reason of P586 in section 8 described it as it was up
  to `eb9059671`. Batch 23 marked each place. The socket is gone since
  v0.1.195 (section "Changes up to `26a102f16`").
- `server/drivers/claude-background.ts:29-37` is `:30-38`: the doc comment
  `:30-35` and `backgroundIsolated` `:36-38`. `backgroundCallOptions` is
  `:13-28`.
- Section "Changes up to `26a102f16`", "From other groups":
  `server/drivers/acp/core.ts:528` is `:529`, and `:1439` is `:1422`. The
  process key that holds `rw` is `:926`.

### 8. Problems of `changelog.md` section 5 and section 6

- "A feature added, then removed or reversed" (section 6, row "One engine
  driver"): the special process count of one engine was removed with the
  engine in v0.1.194 and came back with it in v0.1.196. The count is keyed
  on the driver name in one place (`server/process-room.ts:21`).
- "Memory and the number of processes": the small-box limits of DuckDB
  (v0.1.198, "A smaller Cloud wakes faster and uses less memory").

### 9. Not verified

- Whether the sign-in file of the engine that came back is personal on a
  Team Cloud (`server/engine-homes/layout.ts:68` has no `personal` list).
- Whether the box masks `~/.grok/auth.json` for a bot of another engine
  account at `68e42e6e61`. `server/bot-box/sign-in-masks.ts` was not read
  again.
- `server/drivers/acp/grok.ts` (667 lines at `9364a21d41`) was read only
  for `GROK_HOME`.

## Changes up to `741b0e8684` (after v0.1.198)

This update reads the commits from `68e42e6e61` (the tag v0.1.198) to
`741b0e8684` (2026-12-07, the upstream main) that change the box or the
parts around it. No release has these commits yet: for each one,
`git merge-base --is-ancestor <commit> 68e42e6e61` fails. Each line number
in this section is at `741b0e8684`. One reader read each diff completely,
and the changed functions with their callers and their tests. It also
checked the notes that batches 23 and 24 left for this file.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The box gate reads the host of a `CONNECT` as a URL reads it, as the plain HTTP path already did. An address in another form is routed and checked as the address that a resolver reaches. A host with a space, `/`, `?`, `#`, `@`, `\` or `%` gets 400 | `e46ad1b918` | after v0.1.198 | `server/bot-box/egress-gate.ts:58-71`; test `server/bot-box/egress-gate.test.ts:161-171` | 3.5, "The egress gate and the network connector" |
| The SDK coding engine also gets `NODE_USE_ENV_PROXY=1` on an isolated network. It is still a gate by a driver name | `6e6417413f` | after v0.1.198 | `server/bot-box/box.ts:178-180`, test `server/bot-box/box.test.ts:70-79` | 3.2, 7; plan P868 |
| When the server process is Electron, the Node bridge and the probe of the self-check get `ELECTRON_RUN_AS_NODE=1` | `4ff873bdc5` | after v0.1.198 | `server/bot-box/box.ts:186-187`; `server/bot-box/bridge.ts:15-19`, `:24`; `server/bot-box/self-check.ts:146`; tests `box.test.ts:101-118`, `bridge.test.ts:16-25`, `self-check.linux.test.ts:41-53` | 3.7, 3.11 |
| The hint for the missing libraries of the browser runs `sudo` with the `PATH` of the person | `0d72f9bb76` | after v0.1.198 | `server/browser/chrome/host-setup.ts:18-20`, `:102`; `server/cli.ts:596` | 3.9 (the reverse path) |
| A reload of `config.json` (the route and the new `SIGHUP`) revokes the MCP tokens of a changed server. A change of `resultBudget` only revokes nothing | `4632e41b01` (owned by another worktree, from an old note) | after v0.1.198 | `server/bot-box/broker-mcp.ts:34-49`; `server/config-reload.ts:138`, `:153` | "Stale MCP broker tokens" |

### 1. The host of a `CONNECT` (`e46ad1b918`)

The commit text names the hole. An admin listed `10.10.10.0/24` for a
network connector. A bot asked for `10.10.010.5`. The old matcher read the
octets as decimal, so the host matched the range. Then the connector
connected the string as it came. glibc reads a leading zero as octal, so
the connection went to `10.10.8.5`, outside the listed range. The plain
HTTP path of the gate did not have this hole, because it already took
`url.hostname` (`egress-gate.ts:101`, `:107`). Only the `CONNECT` path
passed the host as typed.

`parseConnectTarget` now does these steps (`egress-gate.ts:58-71`):

1. The target must be `host:port` or `[v6]:port` (`:60`).
2. The port must be 1 to 65535. The host must not have a space, `/`, `?`,
   `#`, `@`, `\` or `%` (`:63`). Else the answer is 400 (`:146`).
3. The host goes through `new URL("http://<host>/").hostname`. An IPv6
   host is bracketed first, and the brackets are removed after (`:67`).
   The WHATWG URL parser reads `10.1.010.3` as `10.1.8.3` and `0x0a.1.2.3`
   as `10.1.2.3`, and it drops a trailing dot. A parse that fails gives
   400 (`:68-69`).
4. The result goes to the router of the connectors first (`:147`), then to
   the resolver and the policy (`:160`).

The test sends six forms and expects the router and the resolver to see
`10.10.8.5`, `10.10.10.5` (three times), `snipeit.corp` and `::1`
(`egress-gate.test.ts:161-171`). Three bad hosts get 400 and reach
neither.

The path that does not go through a connector was not open before. It
resolves the name and checks each address that it got, and it connects
only to those (`egress-gate.ts:88-94`, `:160-167`). So a private address
in an octal form was refused there too. The connector side and the site
rules are in [`guarded-requests.md`](guarded-requests.md), section
"Changes up to `741b0e8684`".

### 2. The proxy switch of the SDK coding engine (`6e6417413f`)

The box gives each engine `HTTPS_PROXY` and `HTTP_PROXY` on an isolated
network (`box.ts:176-177`). Node's `fetch` uses them only when
`NODE_USE_ENV_PROXY=1` is set. The comment says that the switch is needed
"until" Node 24 (`:178-179`). The commit text says that the bridge of the
SDK coding engine runs the vendor SDK over `fetch`. In a box, `session/new`
failed with "Network request failed (session/new)" while the egress checks
of the gate passed.

- The fix adds a second driver name to the condition
  (`request.engine === ... || request.engine === ...`, `box.ts:180`).
  The gate is still by the name of the driver, not by a capability.
- A shared network gets no switch (test `box.test.ts:70-79`).
- `NODE_USE_ENV_PROXY` is on the allow list of the box
  (`server/bot-box/env.ts:9`), so it reaches the engine.
- This is the failure that P868 of the plan predicted for "a new engine
  with the same need". The pattern is "it works outside the box and fails
  inside" (P582).

### 3. The Node bridge and the probe under Electron (`4ff873bdc5`)

`process.execPath` is the path of the Electron program when the server runs
on the executable of the desktop app. A child that starts with that path
acts as the desktop app, unless its environment has
`ELECTRON_RUN_AS_NODE=1`. The box builds the environment of a child from
its allow list (`box.ts:166-168`), not from the environment of the server.
So the flag of the server did not reach the bridge or the probe.

The commit text gives the result: the probe "answers nothing", the bridge
"exits 1", and a box set to `required` refuses every bot with
`checks: 0/0`. The self-check did not hang. It ended at its limit of 60 s
with an error (`self-check.ts:161`).

The fix:

1. `usesNodeBridge` says which bridge a box uses: there are bridges or a
   relay, and there is no `socat` or there is a relay (`bridge.ts:15-19`).
   `bridgedCommand` asks the same question (`:24`).
2. `wrap` sets `ELECTRON_RUN_AS_NODE=1` when `process.versions.electron`
   is set and the box uses the Node bridge (`box.ts:186-187`).
3. The probe of the self-check gets `AGENTS_NODE_FLAG`
   (`self-check.ts:146`). That constant is `{ ELECTRON_RUN_AS_NODE: "1" }`
   (`server/proxy-paths.ts:30`).
4. `ELECTRON_RUN_AS_NODE` is on the allow list of the box (`env.ts:12`).
   The Node bridge starts the engine with its own environment
   (`server/bot-box/box-bridge.ts:50`). So the engine and the shell of the
   bot also get the flag.

Where this case occurs: the service unit of a server can run the app's
executable as Node (`server/service-unit.ts:151`, `:190`, `:231`). The box
is still off by default outside a Cloud home and the server image
(`detect.ts:86`). So the case needs `OMB_BOT_BOX` on a Linux server that
runs on the app's executable. This does not change section 1: the desktop
app still runs its bots with no box.

### 4. The hint for the browser libraries (`0d72f9bb76`)

When Chrome cannot load a library, the error text of the browser tool gives
a command to install the libraries (`server/browser-tool-shape.ts:201`,
`server/browser/chrome/host-setup.ts:102`). The command is now
`sudo env "PATH=$PATH" <product> browser install --with-deps`
(`host-setup.ts:20`). The CLI prints the same form (`server/cli.ts:596`).
The commit text gives the reason: when the product is installed for one
user only (`npm --prefix ~/.local`), `sudo` resets `PATH`, so it does not
find the program. The new text says to run it "as the user that runs" the
product, and that it also puts a copy of the browser in the home folder of
root (`host-setup.ts:102`).

A fact for the reverse path of section 3.9: program trust says that a bot
can write the HOME of the server, and that the server must never run a
program from a folder there, such as `~/.local/bin`
(`server/bot-box/program-trust.ts:1-4`). The server filters its own `PATH`
for that reason (`serverPath`, `program-trust.ts:38-41`). The new hint
sends root to the `PATH` of the person's shell instead. In the case that
the commit names, the program is in `~/.local/bin`. With the box off (the
default outside a Cloud, `detect.ts:86`), a bot runs as the same user and
can write that folder. So root can run a program that a bot wrote. Before,
the `secure_path` of `sudo` found only a system install.

The bot reads the hint in the error of its browser tool, so it can also
repeat it to the person.

### 5. A reload revokes old MCP tokens (old note, `4632e41b01`)

This commit belongs to another worktree. The fact below changes the
section "Stale MCP broker tokens".

- The compare of a save moved into `revokeChangedMcpGrants`
  (`broker-mcp.ts:40-44`). `onConfigSaved` calls it (`:47-49`).
- `mcpGrantView` removes `resultBudget` from each entry before the compare
  (`:34-38`). So a change of only `resultBudget` revokes no token. Before,
  it revoked them.
- `reloadConfig` calls it when it applies `mcpServers` (`config-reload.ts:138`,
  `:153`). This covers the reload route and the new `SIGHUP` reload. Before
  this commit, a reload that changed an MCP server revoked nothing.
- The two gaps of that section stay: only `cfg.mcpServers` fires a revoke,
  and a stale token lives to the next turn or 24 h.

### 6. Lent computers (old note of batch 23, team)

The lines of "Lent computers" in the section "Changes up to `26a102f16`"
are now:

- The route out prefers `computerId`, then the typing session, then the
  newest link (`server/device-links.ts:89-107`).
- The typing session of a turn is kept in memory, at most 2,000
  (`server/sending-sessions.ts:5`, `:30-42`). The server notes it at
  `server/index.ts:7580` (`:7568` at `3597bf62b6`, see the section
  "Changes up to `3597bf62b6`").
- A new turn from another lending computer closes the open Chrome door
  (`server/host/browser.ts:328-337`, the drop at `:336`). `6cd9fd92ae`
  moved it by 13 lines. So the cite `:318-322` and the correction
  `:319-323` of the batch 23 section are both wrong now.
- A computer record matches by its environment ids before its name, and
  keeps at most 8 ids (`server/lent-computers.ts:74-91`, `:87`).
- `chromeLender` prefers the computer of the typing session
  (`server/shared-computers.ts:337-342`).

### 7. The Local VM update (old note of batch 24, `6655208abd`)

A Local VM is not a bot box (section "Changes up to `54a74441f`"). This
fact is about a secret near it. The run command of a Local VM has
`-e VNC_PW=<password>` (`server/container-computer.ts:805-806`; `:803-804`
at `551b3a887f`, see the section "Changes up to `551b3a887f`"). When an
update of the desktop fails, the text of the failure goes to a card, to
the turn note of the bot and to the log (`server/desktop-updates.ts:208`,
`:225`). Now `failureText` masks the value of `VNC_PW=` first
(`:90`, `:95-97`), then cuts the text to 300 characters (`:83-84`,
`:98-110`). Before, the text was the first 300 characters with no mask.
Whether the password was inside them is not verified.

### 8. Problems of `changelog.md` section 5 and section 6

| Problem | In this range | Where |
|---|---|---|
| A secret or an access right in the wrong place | Fixed: a `CONNECT` to an octal or hex address reached an address outside the listed site. Fixed: a reload kept old MCP tokens. Fixed: the VNC password of a Local VM in a failure text. New: root runs a program from the user's `PATH` | `egress-gate.ts:63-67`; `config-reload.ts:153`; `desktop-updates.ts:90`; `host-setup.ts:20` |
| A turn or a wait that does not end | Not seen. The self-check under Electron ended at its limit | `self-check.ts:161` |
| The same work done two times, or lost | Not seen in the box | |
| A file written over after a failed read | Not seen in the box | |
| The approval model changed | No | |
| A feature added, then removed or reversed | No reversal. The driver-name gate of the proxy switch grows by one name | `box.ts:180` |
| Process control on Windows | No change: the box is off there | `detect.ts:88` |

### 9. Corrections of this file

Each place below has a note that points to this section.

- 3.2, step 10: the proxy switch is for two engines (`box.ts:180`).
- 3.5, step 2: the host of a `CONNECT` is read as a URL reads it.
- 3.7, item 1 and item 2: `bridge.ts:19-28` is `:24-33`, and `:30` is
  `:35`. Under Electron the Node bridge gets `ELECTRON_RUN_AS_NODE=1`.
- 3.11, step 6: the probe gets `ELECTRON_RUN_AS_NODE=1`.
- Section 7, the driver-name bullet: two names now.
- "Stale MCP broker tokens", item 4: the save hook is `:47-49`, and a
  reload also revokes.
- "Lent computers" and item 6 of the batch 23 section: see item 6 above.

### Lines that moved

From `68e42e6e61` to `741b0e8684` (hunk headers of `git diff -U0`):

- `server/bot-box/box.ts` (554 lines): lines up to 177 do not move. `:178`
  becomes `:178-180`. Lines 179 to 183 move by 2, and each line from 184
  moves by 4.
- `server/bot-box/bridge.ts` (41 lines): each line from 17 moves by 5.
  `:19-28` is `:24-33`, `:22-30` is `:27-35`, `:26` is `:31`, `:30` is
  `:35`.
- `server/bot-box/egress-gate.ts` (192 lines): lines up to 62 do not move.
  `:63` becomes `:63-70`. Each line from 64 moves by 7: `:77-80` is
  `:84-87`, `:101` is `:108`, `:101-117` is `:108-124`, `:140` is `:147`,
  `:140-152` is `:147-159`, `:146` is `:153`.
- `server/bot-box/broker-mcp.ts` (114 lines): lines up to 33 do not move.
  `:34-39` (the save hook) is `:46-49`. Each line from 39 moves by 10:
  `:59` is `:69`, `:66` is `:76`, `:69-79` is `:79-89`, `:70` is `:80`,
  `:73-76` is `:83-86`, `:78` is `:88`, `:90-97` is `:100-107`, `:95` is
  `:105`.
- `server/bot-box/self-check.ts` (184 lines): each line from 14 moves by 1,
  and each line from 145 moves by 2.
- `server/bot-box/env.ts`, `plan.ts`, `relay.ts` and `detect.ts`: no change.
- `server/bot-box/plan.ts` did not change in the range. But the cites of
  section 3.5 items 6 and 10 are at an older commit. At `741b0e8684` (and
  at `68e42e6e61`) the `tmpfs` over a data folder in HOME is at `:271-276`,
  the `configured` field is at `:90-93`, and the skip of a data-folder
  value for a configured server is at `:318`. A configured server keeps
  only the bot's own folders of the data folder. (Note of the engines
  worktree of batch 24, checked again.)
- `server/index.ts` (15,150 lines): each line from 453 to 8077 moves by -1.
  Lines from 8078 do not move.

### 10. Not verified

- Whether the Node of the Electron version of the reference honours
  `NODE_USE_ENV_PROXY`. The comment names Node 24 (`box.ts:178`).
- The place of `~/.local/bin` in a real login `PATH`, and whether a host
  with the box on ever shows the hint for the libraries.
- Whether `ELECTRON_RUN_AS_NODE=1` in the shell of a bot changes a program
  that the bot starts. No test covers it.
- Which other engines run an SDK over `fetch` in the box and still get no
  switch. Only the two named engines were read.

## Changes up to `551b3a887f` (v0.1.199 and after)

This update reads the commits from `741b0e8684` to `551b3a887f`
(2026-12-08, the upstream main) that change the box or the parts around
it. The release v0.1.199 (`e096d48b4c`) is inside the range. Each line
number in this section is at `551b3a887f`. One reader read each diff
completely, and the changed functions with their callers and their tests.
It also checked the notes that batches 24 and 25 left for this file.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The Podman installer gets `--local-vm`. The service container gets the socket folder of the user's Podman at `/run/omb-podman`, a pinned Podman client at `/usr/local/bin/podman`, `CONTAINER_HOST` and `OMB_LOCAL_VM_PATH_MAP`. The server names the folder of a desktop by its path on the host | `affd470475` (#9110) | after v0.1.199 | `deploy/podman/install.sh:332-415`, `:490`; `server/container-host-path.ts:1-12`; `server/container-computer.ts:573`, `:801-802`; tests `server/container-computer.test.ts:374-401`, `scripts/testing/podman-installer.test.ts` | 3.15, "Who tries the box, and who refuses", 9 |
| `OMB_LOCAL_VM_PATH_MAP` is server-only in the test of the environment | `affd470475` | after v0.1.199 | `server/bot-box/env.test.ts:47` | 3.4 |
| `OMB_TEST_LOOPBACK_CLOUD` is server-only in the test of the environment. The test failed on main without it | `66d931cf01` (#9032) | v0.1.199 | `server/bot-box/env.test.ts:58`; reader `server/routes/bot-link.ts:69` | 3.4 |
| One more `OMB_` name passes the box, and two more are server-only (owned by another worktree) | `bfefcb28e6` (#8996) | v0.1.199 | `server/bot-box/env.ts:32`; `server/bot-box/env.test.ts:10-12`; `server/mcp-start-clock.ts:9` | 3.4 |
| A stored office site in the old leading-zero form matches no connector, so the box gate uses its own policy for it (a fact from the security reader) | `e46ad1b918` (#8961) | v0.1.199 | `server/network-connectors.ts:213-218`; `server/bot-box/egress-gate.ts:74`, `:108`; `server/bot-box/box.ts:397` | 3 (egress gate) |

### 1. The Local VM on the Podman service (`affd470475`)

The commit text names the problem. The rootless Podman service of the
reference has no container client. So Settings, Local VM said "Install a
supported container runtime first", also on a machine with Podman. The
installer now has `--local-vm` and `--no-local-vm`. A run with neither
keeps what the unit already does (`deploy/podman/install.sh:141-143`).

What `--local-vm` does:

1. It refuses before a change: a machine that is not x86-64, a host with
   SELinux, and a server image that does not know `OMB_LOCAL_VM_PATH_MAP`
   (`install.sh:336-341`).
2. It starts the Podman socket of the user with `systemctl --user enable
   --now podman.socket` (`:352-353`).
3. It places the client `podman-remote` 5.8.3 in `<install folder>/bin`.
   The download has a pinned SHA-256 (`:43-44`, `:365-375`), or the person
   names a copy with `OMB_INSTALL_PODMAN_REMOTE` (`:356-360`).
4. It writes four lines into the unit (`:397-400`):
   - `Volume=$SOCKET_DIR:/run/omb-podman`. The folder of the socket, not the
     socket, because systemd makes a new socket at a restart of
     `podman.socket` (`:342-343`).
   - `Volume=$CLIENT:/usr/local/bin/podman:ro`.
   - `Environment=CONTAINER_HOST=unix:///run/omb-podman/podman.sock`.
   - `Environment=OMB_LOCAL_VM_PATH_MAP=/data:$DATA_DIR`.
5. The comment of the unit says: "That socket controls every container of
   this user: use a user that runs nothing else" (`:394-395`).
6. A new client takes a restart, because the unit binds the file. The
   installer writes a marker `<client>.restart` before it moves the new
   client in, and removes the marker only after the restarted server
   answers. So a run that stops between the two still restarts on the next
   run (`:348-350`, `:378-385`; test "A run that places a new client and
   stops before the restart").
7. `--no-local-vm` and `--uninstall` print how to remove the desktops that
   still run, and how to stop the socket (`:409-415`).

The server side is one function. `engineHostPath`
(`server/container-host-path.ts:7-12`) reads `OMB_LOCAL_VM_PATH_MAP` as
`<path here>:<path on the host>`. With exactly two absolute parts, a path
that is the first part or below it gets the second part in its place. Else
the path stays as it is (`:9-11`). Two callers use it:

- The bind of the desktop's folder in `containerRunArgs`
  (`server/container-computer.ts:801-802`). The container engine runs on
  the host, so it needs the host path of the folder, not `/data`.
- The check that the folder of a running desktop is the right one
  (`dockerWorkspaceMountIsSafe`, `:573`). Without the map a desktop on the
  Podman service would show as "unsafe".

The test `server/container-computer.test.ts:374-401` checks the map, a path
outside it (`/database/vm-home` stays), a map with three parts, and the
`--mount` argument with the map set.

### 2. The socket and the box

The box and the Local VM still cannot be on at the same time:

1. Under the Podman service the box is off by default. The unit sets
   `OMB_PODMAN_SERVICE` (`install.sh:490`), and `detectBox` gives the
   reason `podman` when `OMB_BOT_BOX` is not set
   (`server/bot-box/detect.ts:47-49`, `:87`). The comment of the unit says
   that "bots run unboxed beside the data folder that holds the engines'
   logins" (`install.sh:479-483`).
2. With the box on, `/run` in the box is a `tmpfs` (`server/bot-box/plan.ts:258`),
   so the socket folder is hidden. `CONTAINER_HOST` is not on the allow list
   of the box: no name and no prefix matches it
   (`server/bot-box/env.ts:6-19`, `:48-53`). But with the box on, the mount
   of a Local VM is refused with 409 `bot_box` (`server/local-vm-box.ts:28-29`).
   Its reason: such a socket "would be root-equivalent" (`:1-3`). Its text
   still names "the Docker socket" (`:11-12`), also for Podman.
3. So `--local-vm` works only with the box off. Then each bot process in
   the service container can reach `/run/omb-podman/podman.sock`, and the
   client is on its `PATH` at `/usr/local/bin/podman`. A process does not
   need `CONTAINER_HOST` for this: it can name the socket itself.

What a bot gets from the socket, by inference from the comment of the unit
(`install.sh:394-395`): it can start, stop and remove each container of
that user. It can also start a container that binds a folder of the user's
home on the host. Before `--local-vm`, a bot on the Podman service could
reach the data folder and the host network (`install.sh:479-483`). With
`--local-vm`, it can probably reach each file of that user on the host.
Nobody ran this.

Whether `CONTAINER_HOST` itself reaches a bot's process is not verified. An
unboxed spawn starts from the environment of the server
(`server/procs.ts:405-406`). The strip lists of the drivers do not name it
(`server/credential-env.ts:5-48`). Each driver builds its own environment,
and those builds were not read.

The reference refuses the socket in the box, where the box could hide it,
and gives it to the Podman service, where no box runs. The documentation
of the commit says that preparing the image and opening a desktop on the
Podman service were not run yet (`docs/self-hosting.md:378-380`, read only
for context).

### 3. The environment test

- `66d931cf01` adds `OMB_TEST_LOOPBACK_CLOUD` to the server-only names
  (`server/bot-box/env.test.ts:58`). The commit text: `d4b921748a` (#8993)
  "added the test-only variable without a box decision, so
  server/bot-box/env.test.ts fails on main".
  - The name is read in production code: a server may dial My Cloud over
    plain http only when it is `1` (`server/routes/bot-link.ts:69`). The
    comment says "a test's own switch, which no install sets". The test
    launcher passes it on (`scripts/control-omb.ts:180-181`).
  - The test reads each `OMB_` name in the files of `server`, `shared`,
    `packages`, `enterprise/server` and `electron`, except tests and
    `/testing/` (`env.test.ts:72-78`). A name that is on neither list
    fails it (`:152-159`). So a name read only in a test file needs no
    decision.
  - Main was red for 14 commits on the path from `d4b921748a` (2026-12-07
    21:49 +0530) to `66d931cf01` (2026-12-08 03:04 +0530). Both are in
    v0.1.199.
- `affd470475` put its own new name, `OMB_LOCAL_VM_PATH_MAP`, on the
  server-only list in the same pull request (`env.test.ts:47`). The
  commit text: the server reads it, "never inside a bot's box".
- `bfefcb28e6` (owned by another worktree) adds `OMB_MCP_CLOCK_DIR` to the
  `OMB_` names that pass the box (`server/bot-box/env.ts:32`). It names a
  folder where each stdio MCP server writes the time of its first tool
  list (`server/mcp-start-clock.ts:1-9`). The same commit puts
  `OMB_MCP_LIST_CACHE` and `OMB_MCP_LIST_WAIT_MS` on the server-only list,
  with the comment that the box does not show the data folder
  (`env.test.ts:10-12`).
- The server-only list has 333 entries at `551b3a887f` (`env.test.ts:9-67`),
  332 different names: `OMB_COMPOSIO_WEB` is in it two times (`:13`,
  `:36`). It had 308 at `54a74441f` and 329 at `741b0e8684` (a count by a
  script, not an estimate).
- The test checks only `OMB_` names. `CONTAINER_HOST` (section 2) is not an
  `OMB_` name, so no test asks for a decision about it.

### 4. The `under` rule of the plan (old note, checked again)

`under(child, parent)` in the plan says "not inside" when the relative path
starts with `..` (`server/bot-box/plan.ts:162-165`). So a folder
`<data folder>/..x` counts as outside the data folder. `3ecad1cabe` fixed
the same rule in the sentinel, not here. `plan.ts` has no diff from
`741b0e8684` to `551b3a887f`.

The places where "outside" gives more reach in the box:

- `:280`: a path counts as covered by a writable root, unless it is in the
  hidden data folder.
- `:318`: a configured MCP server's path value in the data folder is
  skipped.
- `:368`: a path of the command line in the data folder shows only when
  the caller names it.
- `:387`: a sign-in folder in the data folder is not hidden by the HOME
  rule.

For each of them, a path under `<data folder>/..x` gets the "outside"
branch. Whether any code makes such a folder while the box is on is not
verified. A boxed bot can write only its own folders of the data folder.

### 5. Old notes of batch 24 and batch 25

- The line of `VNC_PW` in the run command of a Local VM is now
  `server/container-computer.ts:803-804` (was `:805-806`, item 7 of the
  section "Changes up to `741b0e8684`").
- `--add-host host.docker.internal:host-gateway` is now
  `server/container-computer.ts:781` (was `:783`).
- The 409 of the Local VM in the box is `server/local-vm-box.ts:22-32`,
  with the throw at `:29`. The file has 32 lines.

### 6. Problems of `changelog.md` section 5 and section 6

| Problem | In this range | Where |
|---|---|---|
| A secret or an access right in the wrong place | New: with `--local-vm`, the socket of the user's Podman is in reach of each bot process of the Podman service, where the box is off | `install.sh:397-399`, `detect.ts:87`, `local-vm-box.ts:1-3` |
| Tests that fail by chance, and a red main branch | Main was red for 14 commits: a new `OMB_` name had no box decision | `env.test.ts:58`, `:152-159` |
| The same work done two times, or lost | Fixed in the installer: a new client is not lost when a run stops before the restart | `install.sh:348-350`, `:382` |
| A turn or a wait that does not end | Not seen | |
| A file written over after a failed read | Not seen | |
| The approval model changed | No | |
| A feature added, then removed or reversed | No reversal | |

### 7. Corrections of this file

Each place below has a note that points to this section.

- Section "Changes up to `54a74441f`", item 5, and section 3.15:
  `container-computer.ts:783` is `:781`.
- Section 3.4 and section "Changes up to `54a74441f`", item 1: the count of
  the server-only names.
- Section "Who tries the box, and who refuses", step 3: the Podman service
  with `--local-vm`.
- Section "Changes up to `741b0e8684`", item 7: `:805-806` is `:803-804`.
- Section 3.15 and section "Changes up to `238f2c67e`": the lines of
  `local-vm-box.ts`.
- Section 9: the item about a container runtime on a Cloud home.

### Lines that moved

From `741b0e8684` to `551b3a887f` (`git diff -U0`):

- `server/container-computer.ts` (1,148 lines): lines up to 34 do not
  move. Lines 35 to 571 move by 1. Lines 572 to 576 become `:573-574`.
  Each line from 577 moves by -2.
- `server/bot-box/env.ts`: no line moves. `:32` gets one name.
- `server/bot-box/env.test.ts` (167 lines): each line from 10 moves by 3.
- `server/bot-box/` other files, `server/local-vm-box.ts`,
  `server/credential-env.ts` and `server/procs.ts`: no change.

### 8. Not verified

- That a bot on the Podman service with `--local-vm` can start a container
  that binds the user's home. It comes from the comment of the unit and
  from how a rootless Podman socket works. Nobody ran it.
- Whether `CONTAINER_HOST` reaches the environment of an unboxed bot
  process through each driver.
- Whether the Local VM on the Podman service works end to end. The
  documentation of the reference says that it was not run past the point
  where the server finds Podman.
- Whether any code makes a folder whose name starts with `..` in the data
  folder (item 4).

### 9. A stale office site falls back to the policy of the box gate

The security reader of batch 25 found this fact. The lead checked it in
the code at `551b3a887f`. Nobody ran it.

1. The box gate asks the office network connectors first. It calls
   `upstream`, which is `networkRoute` (`server/bot-box/box.ts:397`,
   `server/bot-box/egress-gate.ts:108`).
2. `route()` parses each stored site with `parseNetworkSite` and skips a
   site that gives `null` (`server/network-connectors.ts:213-218`). Since
   `e46ad1b918` (#8961, v0.1.199), a site in the old leading-zero form
   (for example `10.10.010.5`) gives `null`.
3. So a target that only such a site names gets no route. The gate then
   uses `decide`, which is the public-only policy of the Cloud by default
   (`server/bot-box/egress-gate.ts:20-21`, `:74`). A private address is
   refused (403). A public address goes out directly, not through the
   office.
4. Nothing tells the admin that a stored site no longer matches. The
   release note asks offices to download the connector again, but it
   says nothing about the sites that the Cloud stores
   (`announcements/releases.json:58`). See
   [`guarded-requests.md`](guarded-requests.md), section "Changes up to
   `551b3a887f`".

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This update reads the commits from `551b3a887f` to `3597bf62b6`
(2026-12-10, the tag v0.1.201) that change the computers of a bot near the
box. The release v0.1.200 (`a475ee0999`) is inside the range. Each line
number in this section is at `3597bf62b6`. One reader read the backend diff
of `4af3a242ed` completely, the changed files completely, and
`server/index.ts` in ranges. It also checked the notes that batch 25 left
for this file.

A per-bot Local VM is not a bot box (section "Changes up to `54a74441f`",
item 5). It is a desktop container for each bot. This section records it
here because this file already has the Local VM and the box side by side
(section 3.15).

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A signed-in member (a session with an email and the scope `client`) can see the status of a bot's per-bot Local VM, wake it, take a screenshot, join it, take and release its control, and open its desktop viewer. This works only on a self-hosted server in per-bot mode, for a bot that is not hidden, at the level chat or edit. Create, stop and remove stay admin-only | `4af3a242ed` (#8984) | v0.1.201 | `server/request-auth.ts:612-616`, `:619-632`; `server/desktop-viewer-targets.ts:64-132`; `server/routes/computers.ts:366-492`; `server/routes/desktop-viewer.ts:64-116`, `:197-202`; `server/index.ts:4592`, `:4602-4607`, `:12154`, `:12162`, `:12515`, `:14467-14535`; tests `server/routes/computers.test.ts:98-189`, `server/routes/desktop-viewer.test.ts:449-544`, `server/request-auth.test.ts:259-292` | 3.15; new |
| A non-admin gets the status of a Local VM with no folder path of the host, no viewer port, a fixed problem text and no setup commands | `4af3a242ed` | v0.1.201 | `server/desktop-viewer-targets.ts:14-41`; `server/index.ts:11426-11437` | new |
| The desktop viewer checks its access again: at the open, after the status read, every 5 s, and at once when an audience, the config or the Local VM mode changes | `4af3a242ed` | v0.1.201 | `server/routes/desktop-viewer.ts:65`, `:93`, `:109-111`, `:174-177`, `:197-202`; `server/index.ts:4592`, `:12154`, `:12162` | new |
| A routine script runs its shell command as the bot, through the same spawn as an engine: in the box when the box is on, refused when the box is required and refuses, and unboxed on this computer when the box is off. `where: "vm"` is refused | `8f23bf6eab` (#8940), `36f5e324bc` (#9256) | v0.1.201 | `server/host/routine-script-tools.ts:1-5`, `:18`, `:107-109`; `server/skill-burger/executors.ts:120-131`, `:339`; `server/procs.ts:346-354`, `:409-425`; `server/bot-box/box.ts:433-445` | 3.2 (item 11 here) |

`4af3a242ed` is not in v0.1.200 (`git merge-base --is-ancestor 4af3a242ed
a475ee0999` fails). The release note of v0.1.201 names it only in the list
of pull requests. The in-app note `announcements/releases.json` ends at
0.1.200 (`:7`).

### 1. Who is a member here

- A member is a session with an email and with the scope `client`, not
  `admin`. The person who runs the server names members in
  `signIn.members` of the settings (`server/config.ts:394`).
- `requiredScope` gets a fourth argument, `member`. It is true when the
  session has an email that is not empty (`server/request-auth.ts:619-632`,
  `:837`). A rule with `memberOnly` counts only for a member (`:628`). So a
  paired device with no email, such as a phone that can only chat, still
  needs `admin` for these routes.
- A rule with the feature `perBotLocalVm` counts only when that feature is
  on (`:627`). The server sets it for each request: on when the server is
  not a Cloud home and the Local VM mode is `per-bot`
  (`server/index.ts:12515`). A Team Cloud is a kind of Cloud home
  (`server/index.ts:695-696`), so no Cloud opens these routes to a member.
- The five new rows of `CLIENT_ALLOW` (`server/request-auth.ts:612-616`):
  1. `GET /api/bots/<id>/local-computer`.
  2. `POST /api/bots/<id>/local-computer/start`, `/screenshot` and `/join`.
  3. `GET` and `POST /api/bots/<id>/computer/control`.
  4. `POST /api/bots/<id>/computer/viewer-close`.
  5. `GET /api/desktop-viewer/local/bot-<64 hex>` and its `/websockify`.
- Still admin-only for a member (test `server/request-auth.test.ts:259-292`):
  the shared Local VM (`/api/local-computer`), `run`, `stop` and `remove`
  of a per-bot VM, `computer/exec` and `computer/join` (the cloud computer),
  and the viewers of the shared desktop, a pool seat and a VPS.

### 2. The checks, layer by layer

A member request passes these layers in order. Each later layer runs only
when the earlier one lets the request through.

1. **The scope of the session** (`server/request-auth.ts:837-844`): the
   feature `perBotLocalVm` is on, the session has an email, and the path is
   on one of the five rows.
2. **The visibility gate** (`server/index.ts:12546-12548`): a bot that the
   member cannot see gives 404 before any route runs. The level gate there
   acts only on a server where conversations have audiences
   (`server/host/bot-access-gate.ts:67`, `server/bot-visibility.ts:300-302`).
3. **The guard of the route.** Three guards do this work, and they do not
   check the same things:

| Guard | Where | Session with an email | Per-bot mode | Not a Cloud home | Bot not hidden | Level chat or edit | Not VPS | No team computer | Place not `cloud` or `local` |
|---|---|---|---|---|---|---|---|---|---|
| `memberPerBotVmAllowed` (status, start, screenshot, join) | `server/routes/computers.ts:366-368` | yes | yes | no (layer 1 only) | yes | yes | no | no | no |
| `authorize` (desktop viewer) | `server/desktop-viewer-targets.ts:103-110` | yes | yes | yes | yes | yes | no (the target is `local/bot-<hash>`) | no | no |
| `memberPerBotControlAllowed` (`computer/control`) | `server/desktop-viewer-targets.ts:114-122`, called at `server/index.ts:14480` | yes | yes | yes | yes | yes | yes | yes | yes |
| `memberPerBotViewerCloseAllowed` (`computer/viewer-close`) | `server/desktop-viewer-targets.ts:124-132`, called at `server/index.ts:14530` | yes | yes | yes | yes | yes | yes | no | no |

   - The control and close guards count a missing level as allowed
     (`server/desktop-viewer-targets.ts:119`, `:129`). So does
     `memberPerBotVmAllowed` when it has no `levelOf`
     (`server/routes/computers.ts:368`). The server always passes `levelOf`
     (`server/index.ts:12187`, `:14480`, `:14530`, `:4606`).
   - `levelOf` reads the level of the bot for the viewer
     (`server/host/bot-access-gate.ts:122`). Off a Team Cloud a member
     "chats with every bot they see" (`server/bot-visibility.ts:242-250`).
     So where these routes open, the level is `chat` for a bot that the
     member sees and `none` for one that the member does not see. The level
     check is a second line behind layer 2. The commit text says that a
     "view-only member could wake or join the VM" before the third part of
     the commit. Where the feature opens, `level()` never gives `view`.
   - `hidden` marks a bot that the server keeps out of view, for example
     the first default bot and a bot that moved away
     (`server/default-bot.ts:179`, `server/bot-moves.ts:191`,
     `server/routes/bots-create.ts:260`).
4. **The limits of the action:**
   - Of `run`, `start`, `stop` and `remove`, a member may only `start`
     (`server/routes/computers.ts:380-382`). `start` wakes a container that
     exists and is stopped. It does not make one
     (`server/container-computer.ts:865-866`).
   - `join` needs a control lease that holds the key of the bot
     (`server/routes/computers.ts:473-477`). Pool mode is refused (`:470-472`).
   - `computer/control` (`server/index.ts:14467-14524`):
     1. The server reads the body, then checks again that the session is
        live (`:14476`) and runs the guard (`:14480`).
     2. A member's `check` or `release` with a lease acts only on the key of
        the bot (`:14500`, `:14504`). An admin's acts on the key that the
        lease holds, which can be another key
        (`server/host/shared-vm-control.ts:105-109`, `:161-166`).
     3. A member may name only the desktop of the bot's own per-bot VM as
        `target` (`server/index.ts:14509`).
     4. The key of a member's take or release must be the id of the bot
        (`:14512`).
   - `viewer-close` closes only the viewers that this session opened
     (`server/index.ts:14534`). A member never closes the VPS tunnel
     (`:14535`).
5. **The output of the status** (`server/desktop-viewer-targets.ts:14-41`,
   used at `server/index.ts:11426-11437` and
   `server/routes/computers.ts:428-429`). For a caller that is not the
   owner or an admin:
   - `workspace_path` is empty, and `viewer_port` is null (`:22-23`).
   - A `problem` becomes "Local VM is unavailable. Ask a server admin to
     check Local VM status." (`:24`).
   - All setup commands are null, and `view` is empty (`:29-41`).
   - A caller that is not loopback gets the URL of the desktop viewer of
     the server, never the direct noVNC URL with its password (`:15-18`).
6. **The viewer checks again** (section 4 below).

The member routes do not check the bot box. With the box on, the server
refuses only the MCP mount of the Local VM for a turn
(`server/local-vm-box.ts:28-29`). So a member can wake, see and drive a
per-bot VM on a server with the box on or off. A process in a box reaches
only `/api/internal/` (section 3.6), so a boxed bot cannot call these
routes.

### 3. The password of the desktop

- `join` gives the password of the desktop and a socket path that names the
  lease (`server/routes/computers.ts:486-491`). The comment says that the
  route is "Granted only to the control lease holding this bot's computer"
  (`:455-456`).
- The desktop viewer route gives the same password with no lease. A `GET`
  of `/api/desktop-viewer/local/bot-<hash>` with no `botId` and no
  `controlLeaseId` answers `{ password }` (`server/routes/desktop-viewer.ts:85`,
  `:116`). The `/websockify` form then opens the RFB stream
  (`:117-179`). The proxy pipes both ways (`:170`). The test of the commit
  expects this for a member (`server/routes/desktop-viewer.test.ts:449-482`).
- So a member who did not take control can open the desktop of the bot
  while the bot works on it. Whether the window of the reference sends
  input on such a view was not read (UI).
- The admin had the same path before this commit. This commit opens it to
  each member who may chat with the bot.

### 4. The viewer checks again

- `allowed()` is the scope `admin`, or a `local/bot-` target that
  `authorize` accepts (`server/routes/desktop-viewer.ts:65`). Each check
  below calls it again.
- At the open (`:66`), after the status read of the container (`:109-111`),
  and every 5 s while the stream is open (`:12`, `:174-177`).
- `recheck()` runs the check of each open viewer and closes the ones that
  fail (`:197-202`). The server calls it when an audience changes
  (`server/index.ts:4592`), when a change of the Local VM mode ends
  (`:12154`), and when a reload of `config.json` applies (`:12162`).
- `targetBotId` finds the bot of a `local/bot-<hash>` target
  (`server/desktop-viewer-targets.ts:102`). So `closeForOwner(session,
  bot)` also closes a viewer that has no lease
  (`server/routes/desktop-viewer.ts:90`, `:95`, `:186-196`).

### 5. A hold of the computer outlives the access

`computer/control` takes or releases the hold of a person on the
computer of the bot. While a person holds it, the bot's actions are
refused, not queued (`server/computer-control.ts:1-2`).

1. A release with no lease drops the hold on the key, whoever took it
   (`server/index.ts:14513`, `server/computer-control.ts:141-147`). A hold
   entry keeps a lease id but no person (`:32-39`). So a member can end the
   hold of an admin or of another member on the same bot. The commit text
   says that a member's release is limited to the bot's own key. That is
   true, but the key is the same for each person.
2. A take with no lease never expires: "A hold that never beats never
   expires" (`server/computer-control.ts:126-130`). A web take of a member
   is a cookie session, not a phone, so it gets no expiry clock
   (`server/host/shared-vm-control.ts:156-160`).
3. A revoked session and a change of the audience close the viewers of the
   person (`server/index.ts:4590-4596`, `:4618-4631`; the revoke hook is `:4625-4631`). They release no
   hold. So a member who loses the access can leave the bot's computer
   held. A change of the Local VM mode releases the holds whose key moves
   (`server/host/shared-vm-control.ts:170-176`).

Whether a turn of the bot waits on such a hold, or fails at once, was not
read.

### 6. The text of a problem still reaches a member

The commit text says that the raw problem text of the host goes to a
member as a fixed text. Three paths still give it:

1. `join` of a VM that is not ready answers 409 with `status.problem`
   (`server/routes/computers.ts:482`).
2. `start` of a VM that cannot resume throws `before.problem`
   (`server/container-computer.ts:865-866`). The request handler sends the
   message of a thrown error as it is (`server/index.ts:14665-14670`).
3. The status keeps `desktop_error` (`server/container-computer.ts:280`).
   It holds up to 320 characters of the error log of the desktop driver in
   the container, or of the error of the command
   (`:630-639`). The `problem` text is built from it (`:372`), and only
   `problem` is replaced (`server/desktop-viewer-targets.ts:24`).
   `container_name`, `image_ref` and `workspace_guest_path` also stay
   (`server/container-computer.ts:287-294`).

The test fixture of the commit gives an example of such a problem: a
`chown` command with a folder of the host
(`server/routes/desktop-viewer.test.ts:487`). Whether the first two paths
can carry that text was not run.

### 7. Old note of batch 25 (team, checked again)

The reach of `attach_file` outside the workspace at Full access is off when
the box is on or refuses. The gate is
`outsideReachGate(full, () => botBox.enabled() || botBox.refusing())`
(`server/index.ts:13011`, `server/bot-attachment.ts:328-332`).
`enabled` is `server/bot-box/box.ts:447`, and `refusing` is `:456`. So a
boxed bot never reads a file outside its folders through `attach_file`.
On the desktop app the box is off (section 1), so the reach is on there at
Full. [`bot-attachments.md`](bot-attachments.md) has the reach.

### 8. Other commits of the range that change a file of the box

These commits belong to other owners. This reader read only the diff of
`server/bot-box/env.ts` and the line moves.

- `c241ac559c` (a new ACP engine) changes `server/bot-box/env.ts`:
  - The prefix `QODER_` joins the allow list (`:52`).
  - A new set `BOX_ENV_OWN_ENGINE_ONLY` (`:65-67`) names keys that a
    prefix lets in but that belong to one engine. Today it names one
    token. Such a key passes only into a spawn that names it in `allow`
    (`:76`). `spawnAllowEnv` adds it to the `allow` of its own engine
    (`:104-108`). This is a new step in the order of section 3.4.
    (Lines corrected in the catch-up after batch 26.)
  - It also changes `server/bot-box/broker-env.ts` and
    `server/credential-env.ts` by one line each. The catch-up after batch
    26 read them: see item 12.
- `server/bot-box/env.test.ts` changes in seven commits (`15d2d6af85`,
  `ccc00ac386`, `eaf93fb281`, `f711f7bbf6`, `706bcccac4`, `c241ac559c`,
  `4fb8c7a143`). The catch-up after batch 26 read the diff of the range:
  see item 12.
- `fc7eb31a5b` adds two lines at `deploy/podman/install.sh:505-506`. No
  cited line of this file moves.

### 9. Problems of `changelog.md` section 5 and section 6

| Problem | In this range | Where |
|---|---|---|
| A secret or an access right in the wrong place | New: each member who may chat with a bot can see, wake and drive its per-bot VM, and gets the password of the desktop with no control lease. New: a member can end another person's hold, and a hold stays after the access ends. Partly fixed by the same commit: the folder path, the port and the setup commands of the host stay with the admin. Still open: three paths give the raw problem text of the host to a member | `request-auth.ts:612-616`; `desktop-viewer.ts:85`, `:116`; `index.ts:14513`; `computer-control.ts:126-130`; `desktop-viewer-targets.ts:14-41`; `computers.ts:482`; `index.ts:14665-14670` |
| A turn or a wait that does not end | A take with no lease never expires. Whether a turn waits on it was not read | `computer-control.ts:126-130` |
| The same work done two times, or lost | Not seen | |
| A file written over after a failed read | Not seen | |
| The approval model changed | No. A hold refuses the actions of the bot, as before | `computer-control.ts:1-2` |
| A feature added, then removed or reversed | No reversal. The three parts of the commit tighten the first part on the same day | commit text of `4af3a242ed` |

### 10. Corrections of this file

Each place below has a note that points to this section.

- Section 3.4: the order has a new step for keys of one engine
  (`server/bot-box/env.ts:76`).
- Section 3.15: the member routes of a per-bot VM do not check the box.
- Section "Changes up to `68e42e6e61` (v0.1.198), batch 23", item 6: the
  lines of `server/index.ts`.
- Section "Changes up to `741b0e8684` (after v0.1.198)", item 6: the line
  of the typing session.
- Added in the catch-up after batch 26 (item 12): section 3.4 (the lines
  of the new step, 36 prefixes, the count of the test), section 3.8 item 5
  and section 8 (17 raw keys), section 3.9 (engines with no row), and the
  batch 23 section, item 4 (the lines of the Cloud health report).

### Lines that moved

From `551b3a887f` to `3597bf62b6`. The cite of the older commit is first.

- `server/index.ts` (14,888 lines): `sharedComputerPrincipal` `:890` is
  `:894`. At `68e42e6e61` the batch 23 section cites `:892-896` and
  `:698`. At `3597bf62b6` the function is `:894-898`, and `routineLending`
  is on `:701`. `routineLending: true` in `GET /api/config` (`:11552` at
  `68e42e6e61`, `:11551` at `551b3a887f`) is `:11531`. The note of the
  typing session (`:7580` at `741b0e8684`) is `:7568`. The gate of
  `attach_file` (`:13054` at `551b3a887f`) is `:13011`. Each was checked
  by its text.
- `server/bot-box/env.ts`: lines up to 64 do not move. Each line from 65
  moves by 5. So the never list `:58-62` and the prefixes `:48-53` stay,
  and the check with letter case `:73` is `:78`.
- `server/bot-box/egress-gate.ts`, `box.ts`, `detect.ts`, `plan.ts`,
  `server/local-vm-box.ts`, `server/container-computer.ts` and
  `server/procs.ts`: no change.
- Added in the catch-up after batch 26, checked by the text:
  - `server/bot-box/env.test.ts`: lines up to 122 do not move, and each
    line from 123 moves by 12. So the test of a decision for each `OMB_`
    name (`:152-159` at `551b3a887f`) is `:164-171`. The scan of the
    source stays at `:72-78`.
  - `server/cloud-health.ts` (cites of the batch 23 section, item 4, at
    `68e42e6e61`): the memory read `:238-245` is `:239-246`, the box
    summary `:295-300` is `:298-303`, `dataFormat` `:370` is `:373`, and
    `threadRows` `:372` is `:375`.

### Not verified

- Whether a turn of the bot waits on a hold that a member left, or fails at
  once.
- Whether the noVNC window of the reference sends input when a member views
  with no lease. The server pipes both ways
  (`server/routes/desktop-viewer.ts:170`).
- Whether `join` (`server/routes/computers.ts:482`) and `start`
  (`server/container-computer.ts:866`) can give a problem text with a path
  of the host. The text of `statusProblem` was read only at `:365-375`.
- Whether a member who leaves `signIn.members` loses a live session at once.
  `sessions.isLive` was not read.
- `server/computer-control.ts` was read at lines 1-160 of 233, and
  `server/host/shared-vm-control.ts` at lines 60-180 of 180.
- The diffs of `server/bot-box/env.test.ts`, `broker-env.ts` and
  `server/credential-env.ts` in the range. (Read in the catch-up after
  batch 26: see item 12.)

### 11. The shell of a routine script (batch 26, security group)

A routine script is a program that a routine runs before it wakes the
bot. [`automations.md`](automations.md), section "Changes up to
`3597bf62b6`", has the script itself. This item has only its shell and
the box. Each line is at `3597bf62b6`. Nobody ran it.

1. The script calls `shell`. The host refuses `where: "vm"` with the text
   `NO_VM` ("A routine script runs commands in the bot's box only…")
   (`server/host/routine-script-tools.ts:18`, `:107`).
2. Else the host calls the shell executor of the Skill Burgers with
   `env: {}`, `where: "bot"` and a limit of 25 s
   (`server/host/routine-script-tools.ts:108-109`,
   `server/routine-script.ts:28`).
3. The executor sends a command that is not for the VM to `runInBox`
   (`server/skill-burger/executors.ts:339`). The doc comment says: "Runs
   `script` as the bot, in its box where the box is on" (`:120`).
4. `runInBox` calls `spawnCli` with owner `bot` and `box: { botId }`
   (`:121-131`). The environment is `PATH`, `HOME` and `LANG` of the
   server, and then the empty `env` of the script (`:128`).
5. `spawnCli` asks `boxedSpawn` for the box (`server/procs.ts:422`), and
   `boxedSpawn` calls `botBox.wrap` (`:346-354`). This is the same path
   as an engine spawn (section 3.2). Then one of three things occurs
   (`server/bot-box/box.ts:433-445`):
   - The box is on: the command runs in the box of the bot.
   - The box is required and refuses, or its self-check failed: `wrap`
     throws `BoxRequiredError`. `runInBox` catches the error and gives a
     failed result with its message (`executors.ts:132-135`). The command
     does not run.
   - The box is off: `wrap` returns null, and the command runs on this
     computer as the user of the server. This is the default on the
     desktop and outside a Cloud (section 3.14).
6. An unboxed spawn with owner `bot` also gets the GitHub sign-in of the
   server as a git credential helper (`server/procs.ts:424-425`). Section
   3.14 has this fact for each unboxed bot spawn. It applies to the shell
   of a routine script too.

The header of `server/host/routine-script-tools.ts` says that "a command
runs as the bot in its box" (`:3-4`). With the box off there is no box.
The command then runs with the reach of the user of the server, and a
person approved the script before it runs
([`automations.md`](automations.md)).

[`automations.md`](automations.md) says that the environment of this shell
"is empty". That is true for the `env` that the host passes. The process
still gets `PATH`, `HOME` and `LANG`, and with the box off also the git
credential of item 6. `automations.md` is not changed by this batch.

Lines of section 3.14 at `3597bf62b6`: `boxedSpawn` is
`server/procs.ts:346-354`, and the git credential is `:424-425`. Section
3.14 cites `:345-353` and `:423-425` at an older commit.

### 12. The key and the sign-in of one engine (catch-up after batch 26)

The engines and store worktrees of batch 26 left notes for this file. The
catch-up checked each note in the code. This item has the facts that item
8 did not have. Each line is at `3597bf62b6`. Nobody ran it.

**The Qoder token in the box** (`c241ac559c`, v0.1.200):

1. `BOX_ENV_OWN_ENGINE_ONLY` names one key, `QODER_PERSONAL_ACCESS_TOKEN`
   (`server/bot-box/env.ts:65-67`). Without the set, the prefix `QODER_`
   lets it in (`:52`).
2. After the never list (`:74`), `boxEnvironmentAllows` reads `allow`
   (`:75`). Then it refuses a name of the deny set or of this set (`:76`). So the key passes only
   into a spawn that names it in `allow`.
3. `spawnAllowEnv` makes that `allow` for one engine spawn. It gives the
   saved keys of the instance, and each key of the driver's
   `credentialEnv` that is in this set and has a value (`:104-108`). The
   ACP core uses it for a turn, a model list and a probe
   (`server/drivers/acp/core.ts:353`, `:529`, `:1422`).
4. Some drivers also strip the key. It is on `PROVIDER_CREDENTIAL_ENV`
   (`server/credential-env.ts:113`). The ACP core strips that list, except
   the keys of its own `credentialEnv` (`server/drivers/acp/core.ts:341-344`).
   Muse strips the list too (`server/drivers/muse-code.ts:281`). The Codex
   driver strips only `OPENAI_API_KEY` (`server/drivers/codex.ts:228`), and
   the Claude driver only `ANTHROPIC_API_KEY` (`server/drivers/claude.ts:130`).
   So for a Codex or Claude spawn the box is the only gate for this key.
   That is the case that the commit text names (point 7).
5. In the box of Qoder the token stays raw. It is on `UNBROKERED_KEY_ENV`
   (`server/bot-box/broker-env.ts:34`), so the report of the box names
   it. The list has 17 keys now (`:31-35`), not 16 (section 3.8, item 5).
6. The other `QODER_` names pass into every box by the prefix, by design.
   A test names `QODER_CONFIG_DIR` and `QODER_CLI_HOME`
   (`server/bot-box/env.test.ts:123-126`). These names give the folder of
   the Qoder sign-in (`server/drivers/acp/qoder.ts:9`, `:33-35`). The
   prefix list has 36 entries now (`env.ts:48-53`), not 35 (section 3.4).
7. The commit text says that an earlier state of its pull request let the
   prefix pass the token into each box, "so a boxed Codex turn got it". A
   later part of the same pull request fixed it before the merge. The
   commit is one squashed commit, so no release had this leak. Two tests
   check the fix (`env.test.ts:123-133`).

**The sign-in file of Qoder is not masked:**

1. `qodercli login` keeps the account in `<config dir>/.auth/user`
   (`server/drivers/acp/qoder.ts:7-9`, `:37-38`). The config folder is
   `QODER_CONFIG_DIR`, else `.qoder` under `QODER_CLI_HOME` or HOME
   (`:33-35`).
2. `signInMasks` masks only the files of `ENGINE_FOLDERS`
   (`server/bot-box/sign-in-masks.ts:34`, `:52-57`). The table has ten rows
   (`server/engine-homes/layout.ts:66-78`). No row is for Qoder.
3. On a My Cloud each box has the server's HOME read-write (section 3.9).
   So the box of another engine is not kept away from
   `~/.qoder/.auth/user`. This is an inference from the code.
4. So the reference keeps the token form of this sign-in in Qoder's own
   box, but not the file form.

**Other engines with no row.** These are not changes of this range. Each
driver was in the code at `551b3a887f`. They are examples of the gap that
the feature page states (section 3.9, last paragraph):

- Hermes reads its keys from `.env` in `HERMES_HOME`, else in its own
  folder `~/.hermes` (`server/drivers/acp/hermes.ts:181-189`).
  `HERMES_HOME` is only a folder variable of the layout (`layout.ts:82`).
- MiniMax Code: `auth.json`, `auth-state.json` or `credentials.enc` in
  `MINIMAX_DATA_DIR`, else `~/.minimax`
  (`server/drivers/acp/minimax-code.ts:33-36`).
- Kiro: `data.sqlite3` in `~/.local/share/kiro-cli` on Linux
  (`server/drivers/acp/kiro.ts:33-49`).
- Cline: the settings in `CLINE_DIR`, else `~/.cline`, with a token or a
  key under `auth` (`server/drivers/acp/cline.ts:29`, `:43-59`).
- Devin: `devin/credentials.toml` (`server/drivers/acp/devin.ts:35-44`).

The list is not complete. The catch-up did not check each driver.

**The server-only names of the environment test.** Six names join the
server-only list in this range. The test checks that the box refuses each
of them (`server/bot-box/env.test.ts:170`).

| Name | Line | Commit |
|---|---|---|
| `OMB_CLOUD_TURN_CAP` | `env.test.ts:14` | `706bcccac4` |
| `OMB_REGISTRY_RECOVERY` | `:17` | `eaf93fb281` |
| `OMB_HOST_LOCALE` | `:18` | `4fb8c7a143` |
| `OMB_PI_SESSION_KEEP` | `:33` | `ccc00ac386` |
| `OMB_UPGRADE_PROMPTS` | `:40` | `f711f7bbf6` |
| `OMB_EXTENSION_IDS` | `:42` | `15d2d6af85` |

The list has 339 entries now (`env.test.ts:9-67`, a count by a script),
338 different names. `OMB_COMPOSIO_WEB` is still in it two times. No name
joins `BOX_ENV_OMB_NAMES` in this range (`env.ts:27-42`).

**Refused for this file.** The Cloud health report has a new part
`turnCap` (`server/cloud-health.ts:279`, `:370`). That is the turn limit
of a Cloud, not the box. [`headless-server.md`](headless-server.md) has
it. Only the moved lines of this file's cites are in "Lines that moved"
above.

**Problems of `changelog.md` section 5.** "A secret or an access right in
the wrong place": partly fixed for Qoder. Its token stays out of the boxes
of other engines. Its sign-in file is not masked in them (inference).

