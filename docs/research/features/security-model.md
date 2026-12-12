# The security model of the reference project

The feature row in [`../reference-features.md`](../reference-features.md):
`SECURITY.md`, `LICENSING.md`: loopback binding, the routes that a service can
call, the credentials file, pointers to Vault values, the meaning of full
access, sign-in to a hosted workspace fails closed. Part 11 of
[`../README.md`](../README.md). For steps 6 and 9 of
[`../../plan/README.md`](../../plan/README.md). This file is the input for
`docs/threat-model.md`, which the plan requires before step 9.

Read at twelve commits:

- Updated on 2026-12-11 to commit `3597bf62b6` (the tag v0.1.201, with
  v0.1.200 in the range), batch 26: the section "Changes up to
  `3597bf62b6` (v0.1.200 and v0.1.201)", at the end of this file. It reads
  the sign-in of the browser extension (`15d2d6af85`), the new webhook
  confinement (`fc917b752e`), the phone setup of the owner (`372ee8c9fb`),
  members on a Local VM (`4af3a242ed`), year-shaped mail codes
  (`f5f87de1ef`), and applies the notes of batch 25. The notes of the
  other readers of batch 26 are applied in place (parts 1 to 4) and in
  part 12: the member flag of the gate, the script card that the browser
  extension can confirm, the key test of a phone and the sign-in mail URL
  (`06283592b4`). The catch-up after batch 26 (2026-12-12) applies the
  notes of the engines, store and team worktrees of batch 26 in part 13
  of that section.
- Updated on 2026-12-09 to commit `551b3a887f` (the `main` of the
  reference after v0.1.199 = `e096d48b4c`, with no tag), batch 25: the
  section "Changes up to `551b3a887f` (v0.1.199 and after)", at the end
  of this file. It reads the request-auth part of `016ad5873d` (the list
  of MCP servers needs the proof of the desktop window), checks the
  release note about old copies of the office network connector, and
  applies the notes of batch 24 and of the first wave of batch 25.
- Updated on 2026-12-07 to commit `741b0e8684` (the `main` of the
  reference after v0.1.198, with no tag), batch 24: the section "Changes
  up to `741b0e8684` (after v0.1.198)", at the end of this file. It reads
  three commits: the Sentinel path rule (`3ecad1cabe`), the own-person
  rule of a secret card (`3da2f0278f`) and the scope of a Skill Burger
  route (`258bb4dfda`). It describes `server/sentinel/paths.ts` for the
  first time, and applies the notes of batch 23.
- Updated on 2026-12-07 at commit `68e42e6e61`, the tag v0.1.198 (batch
  23): the section "Changes up to `68e42e6e61` (v0.1.198), batch 23", at
  the end of this file, brings in the notes of batches 20 to 22 that were
  not in this file, and the corrections. It marks the broker socket as
  gone (v0.1.195). It corrects the far-work rule of the bot link and the
  tailnet rule of the headless CLI (v0.1.198).
- Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198: the
  section "Changes up to `68e42e6e61` (v0.1.198)" lists the changes, with
  lines at `68e42e6e61`. Three readers read the two commits of the range
  `2bd09a761d..68e42e6e61` that worktree `update-vault-198` owns: the mask
  of the Vault for each bot (`6a5d8a1370`) and sign-ins in an embedded
  frame (`ac9d63cf90`). Other commits of v0.1.198 that change cited files
  (for example `37ad3184ba` and `b2881446e3`) belong to other worktrees.
- Updated on 2026-12-06 to commit `2bd09a761d`, the tag v0.1.197: the
  section "Changes up to `2bd09a761d` (v0.1.197)" lists the changes, with
  lines at `2bd09a761d`. Three readers read the commits of the range
  `26a102f16..2bd09a761d` that worktree `update-link-server-197` owns: the
  bot link and the names of people, the setup over SSH (desktop main
  process), and the tailnet and places.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195: the
  section "Changes up to `26a102f16` (v0.1.195)" lists the changes, with
  lines at `26a102f16`. One reader read the backend diffs of the share,
  own-home, Tailscale and server-setup commits, and the change of the
  cited files of the other commits of the range `eb9059671..26a102f16`.
  It did not read older commits. Three blocks at the end of that section
  come from the other readers of this update: the Rust relay binary; the
  secret scrubs, MCP broker tokens, research access and office network;
  and the device kind at pairing and the user hooks of Claude.
- Updated on 2026-12-03 to commit `eb9059671` (2026-12-03, the tag
  v0.1.193): the section "Changes up to `eb9059671` (v0.1.193)" lists the
  changes, with lines at `eb9059671`. One reader read the backend diff of
  `3ef5c5b61e`, and the cited files of the other commits of the range.
- Updated on 2026-12-03 to commit `b73c43d5e` (2026-12-02, the tag
  v0.1.192): the section "Changes up to `b73c43d5e` (v0.1.192)" lists the
  changes, with lines at `b73c43d5e`. Three readers read the backend
  diffs.
- Updated on 2026-12-02 to commit `54a74441f` (2026-12-01, the tag
  v0.1.190): the section "Changes up to `54a74441f` (v0.1.190)" lists the
  changes. One reader for each group of commits read the diffs completely,
  and `server/index.ts` in ranges.
- `fa1a92378` (2026-11-30, after v0.1.187, with no tag and no release; it is
  now in the tag v0.1.190): the
  section "Changes up to `fa1a92378` (after v0.1.187)" and each statement
  marked "(changed after v0.1.187)". One reader read the commits from
  `238f2c67e` to `fa1a92378` that the main session gave to this file.
- `238f2c67e` (2026-11-29, the version commit of v0.1.187, which has no tag
  and no release): the section "Changes up to `238f2c67e` (v0.1.187)" and
  each statement that a change corrects. One reader read the commits from
  `ed8cb7278` to `238f2c67e` on 2026-11-30.
- `ed8cb7278` (2026-11-24): all the other parts. Each other line number is
  at that commit.

The first reading was done by six subagents, one for each group of files. The
main session checked the key claims of each group against the code (section
9 lists the checks). All paths are in the reference project
unless a path starts with `crates/` or `docs/`. Nobody opened its
`enterprise/` directory. No real key and no personal data is in this file.

**What this file adds to earlier research.**
[`write-only-secrets.md`](write-only-secrets.md) covers the `configured`
flags, the desktop store and the start of the Vault path (its sections 3.8 and
3.9). [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
covers file modes, atomic writes and redaction. This file does not repeat
them. It adds:

- the request gate: loopback trust, the service routes, the desktop
  capability, the per-turn capabilities,
- sessions, pairing, terminal sign-in and the tailnet listener,
- hosted sign-in that fails closed, and the edition seam,
- the Vault key, the Vault grants and what an unreadable Vault does,
- Full access, the permission broker and the safety floor,
- the UI of all these parts,
- the changes since the earlier research files read the reference (section 3.10).

## 1. In short

The reference project is a server that runs AI engines (CLIs such as Claude
Code and Codex) as the person who installed it. The engines run real
commands with the rights of that person. So the security model must answer
three questions:

1. **Who may call the server?** The server listens only on this computer. A
   caller from this computer is trusted as the owner, or only as a
   "service", by a setting. A browser, a phone or another computer must sign
   in first.
2. **Where are the secrets?** Some keys are in an encrypted store of the
   operating system. Some are in plain text in `config.json`. Secrets that a
   bot asked for are in an encrypted file (the Vault). `config.json` then
   holds only a pointer to the Vault item.
3. **What may a bot do without asking?** A new bot starts at "Full access".
   At that level the server approves each permission request of the engine
   without a card. It never answers a question for the person.

The special terms, each one time:

- **Loopback.** The network address of this computer itself (`127.0.0.1`,
  `::1`). A request on loopback comes from a program on the same computer.
- **Loopback trust.** How much the server trusts a loopback request with no
  session. `owner` means it can do everything. `service` means it can use
  only a short list of routes.
- **Service route.** A route in the list `SERVICE_ALLOW`
  (`server/request-auth.ts:40-58`). A loopback caller under `service` trust
  can call only these.
- **Bot shell.** The shell commands that an engine runs for a bot. They run
  on the same computer, so their requests are loopback requests.
- **Session.** A sign-in of one device or browser. The server keeps only the
  hash of its token.
- **Pairing.** A one-time code or link that a signed-in owner makes. Another
  device uses it to get a session.
- **Desktop capability.** A random token that the desktop app makes at each
  start. It proves that a request comes from the desktop window.
- **Per-turn capability.** A token that the server gives to the tools of one
  turn of one bot. It stops working when the turn ends.
- **Hosted workspace.** A server that a company runs for many people, with a
  sign-in portal. The code that connects the portal is in the closed
  `enterprise/` directory.
- **Fails closed.** When a part is missing or broken, the server refuses
  access. It does not fall back to a weaker rule.
- **Edition.** `oss` (the open-source build) or `enterprise` (the closed
  layer is present and licensed).
- **`credentials.bin`.** The file of the desktop app with the provider keys,
  encrypted by the operating system (Electron `safeStorage`).
- **Vault.** Two files encrypted with AES-256-GCM, for saved logins and
  secrets. A **`vault:<id>` pointer** in `config.json` names one item in it.
- **Approval level.** How a bot asks before it acts: Ask, Edits, Auto, Full
  or Custom.
- **Full access.** The highest level. The engine runs in its own no-ask mode,
  and the server approves what is left.
- **Permission broker.** A local socket. The engine sends its permission
  requests to the server through it. The socket of Claude is gone in
  v0.1.195 (`8b015a5728`): the asks now come in the server process
  (`server/drivers/claude-asks.ts`).
- **Card.** A box in the chat that asks the person to approve, answer or type
  a secret.
- **Safety floor.** An optional list of shell commands (for example "delete
  the home folder") that the server never approves automatically.

## Changes up to `238f2c67e` (v0.1.187)

From `ed8cb7278` to `238f2c67e`, the commits of the table change this
feature. This file was not in the update to v0.1.186, so the range starts at
the commit of the first reading. Each line number in this section is at
`238f2c67e` (2026-11-29, the version commit of v0.1.187, which has no tag
and no release). "Tag" gives the first release that has the commit, or
"after v0.1.186" for a commit after the tag `70eb44c1a`.

`LICENSING.md` and `SECURITY.md` have no commit in this range. The list
`SERVICE_ALLOW` still has 17 rules (`server/request-auth.ts:43-61`), and its
open-risk text is the same (`:36-42`). Nobody opened a file under
`enterprise/`. Commit `b2286fcc7` changes six files there, and they were not
read. Commit `c92fe0490` changes no file there.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| A licence can come from a file. The server reads `<data>/license.key`, `OMB_LICENSE_KEY` and its own copy `license.last-good`, and the licence issued last wins. A broken or missing file never removes the licence in force before its grace ends. The grace is 14 days. The server checks the file each minute and reads it each hour. `GET /api/license` gives the state to the owner or an admin | `b2286fcc7` | v0.1.186 | `server/enterprise.ts:49-52`, `:238-291`, `:342-367`, `:369-404`; `server/license-source.ts:13-41`, `:54-101`, `:125-173`; `server/routes/license.ts:48-60`; `server/index.ts:15004-15005` | 3.7, 4 |
| A connected server receives its licence. The vendor connector writes `license.key` from inside the server container. A pause and the policy file of the owner do not stop that write. The connector reads the licence state with a digest of the licence, and the gate lets that read through `service` trust | `c92fe0490` | after v0.1.186 | `server/request-auth.ts:63-67`, `:760-764`; `server/license-proof.ts:6-15`; `server/enterprise.ts:412-419`; `server/routes/license.ts:25-28`, `:48-60`; `connector/src/customer-run.ts:148-175`, `:353-413`; `connector/src/licence.ts:10-13`, `:99-120` | 3.3, 3.4, 3.7 |
| Soft seats. On a server that reads licence files, a change of the sign-in list that adds people past the seats of the licence gets 409 `seats_full`. A list of the same length or shorter always passes. A read-only licence card and a seat banner show to admins | `c92fe0490` | after v0.1.186 | `server/license-seats.ts:1-4`, `:36-59`; `server/routes/config.ts:180-181`; `server/routes/seats.ts:10-29`, `:36-42`; `src/lib/licence-state.ts:31-51`; `src/components/LicenceCard.tsx:60-100` | 3.7, 5 |
| The test of the hosted grace makes the expiry relative to the load of the licence. It shows that hosted readiness stops when the grace ends while the server runs | `999227133` | after v0.1.186 | test `server/hosted-access.test.ts:330-340` | 6 |
| An owner loopback request with the desktop token, from no browser page, gets the mark `desktopMain`. Only the move-back code uses it | `5f3f5d141` | v0.1.181 | `server/request-auth.ts:22-23`, `:771`; `server/move-back.ts:65-66` | 3.3 |
| More routes for the `client` scope (members): `GET /api/instances`, the stop of a job, a suggested reply, an inbox line marked unread, the local apps and the board | `1b5e01402`; `95a52f147`; `cc9130bad`; `2cce85db6`; `cb72ca1c5`; `05384419c` | after v0.1.186; v0.1.180; v0.1.182; v0.1.182; v0.1.184; v0.1.181 | `server/request-auth.ts:357`, `:372`, `:377`, `:499`, `:520-522`, `:530-532` | 3.3 |
| A turn of work from the far side of a bot link has its own capped level, no saved grant and never a card. Its Claude turn runs with the shell off, as a guest turn does | `980229b87`, `eea5751fc` | v0.1.181 | `server/index.ts:6439-6443`; `server/drivers/claude.ts` (`shellOff`) | 3.9 |
| An unboxed bot process gets a git credential helper for github.com. The helper asks an owner-trust loopback route for the GitHub token of the person, with a secret made for that process. The secret ends when the process ends, or after 24 hours | `fbdd6d96f` | v0.1.180 | `server/procs.ts:424-425`, `:444`, `:454`; `server/github/git-credential.ts:1-6`, `:13-15`, `:28-36`, `:47-62` | 3.8 |
| The bot box keeps only the sign-in of its own engine account, and any program in that box can read it. The box no longer binds all of `/opt` or `/var/lib` | `b5a333128`; `7af1a66f3` | v0.1.181; after v0.1.186 | `docs/bot-box.md:12-13`, `:185-192`; `server/bot-box/plan.ts:5-6`, `:211-215` | 3.8 |
| The safety floor reads a substitution inside `${…}`, an array or double quotes, and an en dash before `-Recurse`. The list of section 3.9 is the same | `dfe3b0fee`, `c3967e541`; `591e782d0` | v0.1.186; v0.1.180 | `server/safety-floor.ts:107-127`, `:575-577` | none |
| The outbound guard below Full also reads the summary of a request. Full still approves each request that is not a question | `65780d818` | v0.1.186 | `server/auto-approve.ts:106-107`, `:110-116` | none |
| Hermes gets the level "Auto-accept edits". DeepSeek Harness counts as an engine with its own automatic review | `a27ef5809`; `579dd35b2` | v0.1.180; v0.1.182 | `packages/phone-protocol/src/approval-mode.ts:13-26`, `:41-46` | none |
| A plain send can carry `answer: "never"`. Then it never answers a card, and it gets 409 `card_waiting` while a card waits | `6b7ca34a3` | after v0.1.186 | `server/routes/bot-messages.ts:172-186`, `:280`, `:304` | none |
| A new bot can arrive by a move (`arriving`). Only the desktop main process or the owner of My Cloud may send it, else 403 | `a75692159` | v0.1.181 | `server/routes/bots-create.ts:66`, `:116-128` | none |
| One Devices page lists each device: places, phones, phone apps and sessions. Remove still acts at once, with no confirmation. The text "Settings → Phone & devices" becomes "Settings → Devices" | `2774d87bb`, `7f3934bfb` | v0.1.181, v0.1.180 | `src/components/settings/pages/DevicesPage.tsx:199-228`; `server/request-auth.ts:167` | 5 |
| A workspace backup checks that no login storage of an engine is in it, also under each top-level link of the data folder that the backup follows. The export now follows such a link | `670e47c53`, `e4be59b5d`, `12a8bf6e6`, `413ce5078`, `8ea0c6f8a` | after v0.1.186 | `server/workspace-backup.ts:175-189`, `:318-319`, `:397`, `:438`; `server/workspace-backup-policy.ts:110-156` | 3.8 |
| The network gates of the box and the browser: a CONNECT that gets no answer ends in 502 after 20 s. A Cloud home asks the name servers itself. On a server or a Cloud, an address in `198.18.0.0/15` gets the refusal `fakeIp` with advice | `d98b9edc9`, `9bc95a2ac`, `ff0915282` | after v0.1.186 | `server/bot-box/egress-gate.ts:19-23`, `:112-124`; `server/browser/egress/gate.ts:78-85`, `:211-236`; `server/browser/egress/policy.ts:130-138` | none |

These commits change a cited file, and the readers found no change to this
feature: the other changes of the drivers (`server/drivers/claude.ts`,
`server/drivers/acp/core.ts`, `server/drivers/codex.ts`,
`server/drivers/chat-mcp-tools.ts`), of `server/routes/bot-patch.ts`, of
`electron/main.mjs`, of `server/routes/status.ts` and of `server/cli.ts`.
The broker socket of a Claude turn is still bound read-write into the box,
and no code that copies the environment for a child changed. In the
v0.1.187 range, `4a6da7d49` (a Chief of Staff can change shared bots in its
departments), `a023cb81d` and `2488c9b9f` (the words of a refused bot
setting on a shared server), `197d6e589` and `d781994b3` (the VPS computer
of a boxed engine runs on the host, for a turn that mounted it), `e13241a68`,
`e21999db2` and `5ffcf2193` change no part of this file.

**The licence model** (`b2286fcc7`, `c92fe0490`). An enterprise licence is
a key that the closed layer turns into features. Before, only
`OMB_LICENSE_KEY` gave it.

1. At start, `licensePlace` decides if the server reads licence files. A
   desktop, a Cloud home and a hosted workspace do not: they read
   `OMB_LICENSE_KEY` only (`server/license-source.ts:23-41`,
   `server/index.ts:15004-15005`).
2. The server reads each licence on offer: `license.key`, the environment
   variable and `license.last-good`. The layer checks each one. The licence
   issued last wins. On a tie the file wins, then the environment
   (`server/enterprise.ts:238-266`).
3. An accepted licence is copied to `license.last-good`, mode `0600`, by a
   rename (`server/license-source.ts:88-101`, `server/enterprise.ts:278`).
4. The file is opened with no link follow and no wait on a pipe, and at most
   64 KiB is read (`server/license-source.ts:54-86`).
5. A re-read never replaces the licence in force with an older one, and
   never drops it for a broken or missing file, until its grace ends
   (`server/enterprise.ts:281-287`).
6. The grace is 14 days after the expiry. After it, the edition is `oss`
   with a notice, also while the server runs (`server/enterprise.ts:49-52`,
   `:342-367`).

**The licence-state read through `service` trust** (`c92fe0490`). On a
server with `service` trust, a session-less loopback caller reaches only
`SERVICE_ALLOW`. The vendor connector runs on the same host and must read
the licence state. So the gate has one more exception:

1. A `GET /api/license` with the header `x-<product>-licence-proof` that
   holds 64 hex characters goes to the route with the `client` scope and
   `service` trust (`server/request-auth.ts:63-67`, `:760-764`). Other
   methods, other paths, a forwarding header or a value that is not hex
   still get 403 (test `server/request-auth.test.ts`, the test "passes the
   <product> connector's licence-state read on a service-trust server").
2. The proof is the SHA-256 of `omb-licence-state`, a new line and the
   licence (`server/license-proof.ts:13-15`).
3. The route compares the proof in constant time with the licence in force
   and with each licence that the last read accepted
   (`server/enterprise.ts:412-419`).
4. A match gives six fields only: `valid`, `plan`, `seats`, `expiresAt`,
   `graceDaysLeft` and `source`. It never gives the licence, the customer or
   the features (`server/routes/license.ts:25-28`, `:58`). The owner or an
   admin gets the full state (`:34-39`, `:57`).
5. The code comment says: "Whoever can make it could read the licence's
   claims anyway" (`server/license-proof.ts:11-12`). A bot shell that can
   read `license.key` in the data folder can make the proof. It then gets
   only the six fields.

**The licence write of the connector** (`c92fe0490`). The signed config of
the vendor can carry a licence. The connector writes it to `license.key`:

1. It writes only text with the shape `omb1.` and two base64url parts
   (`connector/src/customer-run.ts:373`).
2. It first writes one audit line with a 12-character fingerprint. When
   that line fails, it writes no licence (`connector/src/licence.ts:106-111`).
3. The write runs inside the server container, as the server user, with
   `umask 077` and `set -C`, to a temporary file and then a rename. A
   `license.key` that is a folder or a link to a folder fails. A file that
   changed in the last three minutes is left for the server to read first
   (`connector/src/customer-run.ts:353-366`, `:400-413`).
4. It never removes a licence, and it checks again each hour
   (`connector/src/licence.ts:10-13`).
5. "It is not a job: pausing remote management and the server's policy file
   do not stop it." (`connector/src/customer-run.ts:367`). The docs page
   says: "To refuse licences from <product>, stop the connector."

**Soft seats** (`c92fe0490`). The seat count counts people, not devices:
each address on the sign-in list, each session with an address, and one
owner for devices paired by code (`server/routes/seats.ts:10-29`). A save of
the sign-in list is refused only when it adds people and the new count is
more than the seats (`server/license-seats.ts:49-59`). There is no limit
without a licence, without `seats`, after the grace, or on a desktop or a
Cloud home (`:36-38`). Nobody who is already in loses access. The refusal
says: "This server's plan has {seats} seats, and {used} people can already
sign in. Add seats from your <product> account, then invite again."
(`server/user-errors.ts:20`).

**The git credential of an unboxed bot** (`fbdd6d96f`). On this computer,
with no bot box, each `bot` process gets a git credential helper for
github.com after the helpers of the person
(`server/procs.ts:424-425`). The helper asks
`GIT_CREDENTIAL_PATH` on loopback with a 24-byte secret for that process.
The route answers only an owner-trust loopback caller with a live secret,
and gives `username=x-access-token` and the GitHub token of the owner
(`server/github/git-credential.ts:47-62`). The secret ends when the process
exits, or after 24 hours, and at most 2,000 secrets are kept (`:13-15`,
`:28-36`, `server/procs.ts:444`, `:454`). The comment says: "An unboxed bot
runs as the person and can read what their own gh holds anyway"
(`server/github/git-credential.ts:5-6`). It is off on a Cloud and a team.

**Login storage in a backup** (`670e47c53` to `413ce5078`). A backup
refuses to start when the login storage of an engine (for example
`CODEX_HOME`) is inside the files that it copies. Before, the check looked
only inside the data folder. Now it also looks under each top-level link of
the data folder that the backup follows, and at each such link that points
into the login storage. A home-type field (`HOME`, `USERPROFILE` and the
XDG and `LOCALAPPDATA` fields) counts only by its own path
(`server/workspace-backup.ts:175-189`, `:318-319`). A backup never carries
credentials (`:318`).

**Files read for this section** (at `238f2c67e`). Read completely:
`server/enterprise.ts` (465 lines), `server/license-source.ts` (173),
`server/routes/license.ts` (66), `server/license-seats.ts` (59),
`server/routes/seats.ts` (47), `server/license-proof.ts` (15),
`connector/src/licence.ts` (121), `src/lib/licence-state.ts` (74),
`src/components/LicenceCard.tsx` (100), `server/github/git-credential.ts`
(63), `LICENSING.md` (49). Read through the net diff from `ed8cb7278` and
the changed functions: `server/request-auth.ts`, `server/safety-floor.ts`,
`server/auto-approve.ts`, `packages/phone-protocol/src/approval-mode.ts`,
`server/credential-env.ts`, `server/procs.ts`, the routes `tasks.ts`,
`bot-messages.ts`, `bots-create.ts`, `bot-patch.ts`, `config.ts` and
`status.ts`, `server/cli.ts`, `server/headless/login.ts`,
`electron/main.mjs`, `server/browser-sites.ts`, `src/main.tsx`,
`src/lib/session.ts`, `docs/self-hosting.md`, `docs/approval-levels.md`
and `docs/bot-box.md`. Read through the commit diff:
`connector/src/customer-run.ts`, `adopted-home.ts`, `protocol.ts`, the
docs page `self-hosting/connected-servers.mdx`, `server/workspace-backup.ts`,
`server/workspace-backup-policy.ts`, the egress files and
`server/bot-box/plan.ts`. Ranges: `server/index.ts` 6435-6462,
15000-15010, and the lines of searches;
`src/components/settings/pages/DevicesPage.tsx` 195-230;
`server/host/question-routing.ts` 55-80.

## Changes up to `fa1a92378` (after v0.1.187)

The newest section before this one reads this file up to `238f2c67e`, the
tag v0.1.187. So this file is complete up to the tag. This section reads
the commits from `238f2c67e` to `fa1a92378` (2026-11-30) that the main
session gave to this file. Each line number in this section is at
`fa1a92378`. No commit of the table is in the tag `238f2c67e`, and v0.1.188
has no tag and no release. These commits are now in the tag v0.1.190.
`83e3a7848` has the date 2026-11-24, but it came
into `main` after the tag, through the merge `224b7f1a7`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| With `OMB_LAN=1` the main listener holds `0.0.0.0` on the same port. Then the tailnet share opens no listener of its own on a tailnet IPv4 address of this computer: the main listener takes those peers. The share counts that address as "listening" and gives its origin. A tailnet IPv6 address still gets its own listener | `83e3a7848` | after v0.1.187 | `server/tailnet-listener.ts:77-78`, `:92-93`, `:149-178`, `:209`, `:212`; `server/index.ts:773`; tests `server/tailnet-lan.test.ts:43-103` | 3.6, 6, 9 |
| The doctor check "Private files" also makes the Vault key `logins-key`, the two sealed Vault files and `mcp-oauth.json` private again when others can read them. It does this on the first start of each version | `9439adb87` | after v0.1.187 | `server/doctor/checks/secret-modes.ts:10-16`; `server/doctor/start.ts:57-62`; test `server/doctor/checks/secret-modes.test.ts:27-35` | 3.8, 4, 9 |
| The Vault store keeps a file that it could not open. While it cannot open the file, each write throws and names the file, and the bytes on disk stay as they are. A failed read is not cached, so a key that a person puts back works with no restart. A use (`markUsed`) does nothing in that state. The feature is in `vault-bitwarden.md` | `82cfc6526`, `62da583f1` | after v0.1.187 | `server/vault-store.ts:233-235`, `:242`, `:255`, `:265-267`, `:364`; test `server/vault-store.test.ts:75-93` | 3.8, 6, 8 |
| A question tool behind an MCP server name that holds `_` is now seen by the question guard. Before, a Full turn approved `mcp__my_agent__ask_user` with no card. The tool name now drops the shortest `mcp__<server>__` prefix. A server name that holds `__` still hides the tool. The feature is in `approval-cards.md` | `64bdbcdf4` | after v0.1.187 | `server/auto-approve.ts:73-75`, `:113-115`; test `server/auto-approve.test.ts:231-234` | 3.9 |
| Three fixes of the bot box. A broker grant stays inside the path of its upstream: a `..` path that leaves it gets 502 `bad_upstream`. The seccomp filter kills each call number at or above the x32 bit. The filter file is written new at mode `0600`. The feature is in `bot-box.md` | `57837c9aa`, `a1b649aea`, `ae8c7cbde` | after v0.1.187 | `server/bot-box/broker.ts:119-125`, `:178-179`; `server/bot-box/seccomp.ts:41-51`; `server/bot-box/box.ts:239` | none (see `bot-box.md`) |

Commits with no change to this feature:

- `1f80c92e6` (2026-11-28) changes only the test of an occupied port. The
  other listener now holds `127.0.0.1` itself, because "Windows lets a
  specific address bind beside a wildcard on the same port"
  (`server/tailnet-lan.test.ts:82-83`).
- `d666b3ba5` (2026-11-29) only indents the new doctor test.
- `3d1da6641` and `4a8afd810` (2026-11-28) gave the test of the hosted grace
  more time (22 s, then 30 s). `0f84b3f0e` (2026-11-29) puts the test back
  "as it is on main". The net diff of `server/hosted-access.test.ts` from
  `238f2c67e` to `fa1a92378` is empty, and the test is still at `:330-340`.

**The tailnet IPv4 address on the LAN listener** (`83e3a7848`). The server
gives the share the live address of its main listener
(`server/index.ts:773`). The share starts in the callback of the main
`listen`, so that address exists (`server/index.ts:15065-15066`). At each
change of the share, `bind` does these steps
(`server/tailnet-listener.ts:149-178`):

1. If the main listener is on the same port and holds `0.0.0.0`, it is a
   "wildcard". Then `bind` reads the network interfaces of this computer
   (`:150-152`).
2. An address that the share wants is "covered" in two cases (`:154-156`).
   It equals the address of the main listener. Or the main listener is a
   wildcard, and the address is IPv4 and on an interface of this computer.
3. The share closes its own listener on each covered address, and opens no
   listener there (`:157-162`, `:165`).
4. The list `listening` is the covered addresses and the own listeners
   (`:93`). The allowed `Host` names, the error, the origin and the state
   use that list (`:173-176`, `:209`, `:212`).

So a covered address has the rules of the main listener, not the rules of
the tailnet listener:

- The own listener of the share answers 421 to a `Host` that is not this
  computer's tailnet name or address (`:110-117`). Only an own listener
  has that check (`:130-131`). The main listener has no such check. The
  test sends a request with the tailnet `Host` to a covered address, and
  the handler of the main listener answers it
  (`server/tailnet-lan.test.ts:54`).
- The own listener drops a peer that is not in the Tailscale range and not
  an address of the share (`:63-66`, `:135`). The main listener with
  `OMB_LAN=1` drops a connection only when one end is not private
  (`server/lan-address.ts:47-49`, `:55-57`). A private address includes
  `100.64.0.0/10`, the range of Tailscale (`electron/server-address.mjs:38`).
- The request gate does not change. A caller that is not loopback must
  sign in, or it gets 403 (`server/request-auth.ts:735-781`).

The main listener with `OMB_LAN=1` held `0.0.0.0` before this commit too
(`server/lan-address.ts:53-58`). Before this commit, the share tried its own
listener on the tailnet IPv4 address. There are two cases:

1. Where that own listener could not bind beside `0.0.0.0`, the share
   reported an error and no origin. A tailnet IPv4 peer then reached the
   main listener on the LAN rules.
2. Where it could bind, the own listener probably took that peer, with the
   421 check and the Tailscale-range check.

Section 9 says which platforms fall in each case. After this commit, the
share opens no own listener on that address on any platform. So the 421
check and the Tailscale-range check do not apply there. The share also
reports the address as listening. The public address of the server uses
the tailnet origin when no custom domain and no `OMB_PUBLIC_URL` is set,
before the LAN address (`server/index.ts:796`). So on such a server, a
pairing link can now use the tailnet name, not the LAN address
("The origin a pairing link uses", `server/tailnet-listener.ts:205`). An address that is not on this computer is not
reported, also with a wildcard (`server/tailnet-lan.test.ts:94-103`). A
port that another listener holds still gives the error `EADDRINUSE` and no
origin (`:81-92`).

## Changes up to `54a74441f` (v0.1.190)

This section reads the commits from `fa1a92378` to `54a74441f` (2026-12-01,
the tag v0.1.190). `fa1a92378` and the commits after it are first in the
tag v0.1.190, because v0.1.188 and v0.1.189 have no tag. The section before
this one reads up to `fa1a92378`, so this file has no unread gap. One
reader for each group of commits read the diffs completely, and
`server/index.ts` in ranges. Each line number in this section is at
`54a74441f`. The section gives the net change of the range: a change that
a later commit of the range takes back is not in it.

1. **"Sign in with Boat": an OAuth connection beside the pasted Boat key**
   (`2576853d6`, with `0ddade112`, `46c66c6ca`, `5aa411fd4` and
   `43fc7264c`).
   - Only the own server of the desktop app offers it, on the ports 8799,
     18799 and 28799. A Cloud and a hosted workspace do not
     (`server/boat-sign-in-host.ts:62`, `shared/boat-sign-in.ts:24`).
   - The routes `/api/boat/sign-in/*` answer 403 to each caller that is not
     a loopback owner. A caller with `service` trust and a paired device
     also get 403 (`server/boat-sign-in-host.ts:58-59`, `:107`).
   - The callback `/api/boat/oauth/callback` runs before the request gate.
     The code comment says: "the state is the credential, checked once"
     (`server/index.ts:12391-12392`). Its page is fixed text, with
     `content-security-policy: default-src 'none'`, `no-store` and
     `no-referrer`. It never shows the code or a token
     (`server/boat-sign-in-host.ts:51-56`, `:95-105`). So section 3.3 now
     has one more path that needs no sign-in.
   - An app run from source keeps the tokens in `boat-sign-in.json` in the
     data folder. The write is atomic with mode `0600`
     (`server/boat-sign-in-store.ts:101-104`). The packaged app keeps them
     in its document that the operating system encrypts
     (`electron/boat-sign-in-store.mjs:1-3`, `:31-47`).
   - The packaged app gives the first value to the server in the variable
     `OMB_BOAT_SIGN_IN` (`electron/main.mjs:1122`). The server deletes the
     variable from its own environment at once, so that nothing that it
     starts gets it (`server/boat-sign-in-store.ts:41-43`). Later reads and
     writes go over the private port of the utility process, with a 20 s
     timeout and a check of the request id (`:19`, `:47-69`).
   - The name is in `WORKSPACE_CREDENTIAL_ENV`, so each child loses it
     (`server/credential-env.ts:22`). A workspace backup leaves out the file
     and its temporary files (`server/workspace-backup-policy.ts:47-48`).
     The doctor list of private files has 13 names now
     (`server/doctor/checks/secret-modes.ts:16-17`).
   - The access token and the refresh token go into the held-secret mask
     for the life of the process, when they have 12 characters or more
     (`server/boat-sign-in.ts:184-191`).
   - Section 5 problems: "A secret or an access right in the wrong place".
     The later reads follow the fix of v0.1.92 ("Cloud secrets over a pipe,
     not the environment"), but the first value still comes through the
     environment. The change adds one public path and one more file with a
     token in plain text. "A file written over after a failed read": an
     unreadable `boat-sign-in.json` reads as "no connection", and the next
     sign-in writes over it (`server/boat-sign-in-store.ts:88-100`,
     `server/boat-sign-in.ts:198-210`).
2. **A Live call on the Codex sign-in, with its own access rule**
   (`33d0706c9`).
   - Only a loopback caller with the `admin` scope, with no `service` trust,
     not the phone companion, on the `desktop` client may start such a call
     or save it as the service (`server/live-access.ts:42-44`). The server
     must be the local desktop app on macOS (`server/live-codex.ts:27-33`,
     `server/index.ts:12270`). Else the settings route and the start answer
     403 (`server/routes/live.ts:150-152`,
     `server/live-call-controller.ts:197-199`).
   - The child of the Codex CLI loses the workspace credential variables,
     `OPENAI_API_KEY`, `<PRODUCT>_CODEX_API_KEY` and
     `<PRODUCT>_CHATGPT_TOKEN` (`server/live-codex.ts:57-58`). The CLI must
     report a ChatGPT account, or the start fails with 401 (`:179-180`). So
     an API key in the environment never pays for the call.
   - The voice thread is confined. The CLI starts with the guest flags and
     six features off. Then `config/read` must show the shell off, web
     search off, each feature off and no custom realtime address
     (`:93-99`, `:167`). Each MCP server of the person's Codex config is
     turned off, and the start fails if one stays on (`:171-176`). The
     thread is `ephemeral`, with a `read-only` sandbox and the approval
     policy `never` (`:182`), and with no startup context (`:188`).
   - A spoken "yes" does not approve a card on this service. The voice says
     "Answer the approval request in the chat."
     (`server/live-call-controller.ts:521`, `:570`, `:806`).
   - Section 5 problems: "A secret or an access right in the wrong place"
     and "The person's own engine config reaches the bots" are prevented
     (the same kind as v0.1.101, v0.1.175 and v0.1.181). "The approval
     model changed": approval by voice now depends on the service. "Sign-in
     to an engine, and engine CLIs that change": the service uses the
     experimental API of the Codex app server.
3. **The event feed takes a WebSocket** (`087b3a950`, through the merge
   `7a6d13c2b`, and the later fixes `72a7b7e41` and `ac8d1760c`).
   - The tests show the rule of the server. Only a paired session with a
     cookie and a same-origin `Origin` gets the first frame `hello`. An
     `Origin` with no cookie gets 403. A loopback request with an `Origin`
     and no cookie gets 401. No headers, a cookie with no `Origin`, and a
     cookie with a foreign `Origin` get 403. A message from the client
     closes the socket: it is "not a command channel"
     (`server/remote-sessions.test.ts:132-154`).
   - A revoked hosted session loses its socket in 15 s, as it loses its
     event stream (`server/hosted-access.test.ts:207-225`).
   - A direct browser tries the socket first (`src/lib/live-events.ts:190`,
     `:197`). A socket that sends no valid `hello` in 3 s falls back to the
     event stream (`:236-251`, `:316-332`, `:377-386`). The desktop app, the
     phone relay and a page on `localhost`, `127.0.0.1` or `[::1]` keep the
     event stream (`src/lib/websocket-events.ts:3-9`).
   - The title of `0b5948099` says "Require pairing and use WebSocket
     exclusively". Neither part is in the net change. The net diff of
     `src/main.tsx` is empty, so an unpaired browser on `localhost` is not
     sent to the pairing page. The event stream stays as the fallback.
   - Section 5 problem: "A secret or an access right in the wrong place" is
     guarded: the socket needs a cookie and a same-origin `Origin`.
4. **An owner-only published page needs the `admin` scope** (`135d80979`).
   A test shows that an anonymous request and a session with only `client`
   get 403 (`server/request-auth.test.ts:297-305`). Only the test was read,
   not `server/request-auth.ts`. Section 5 problem: "A secret or an access
   right in the wrong place" (an owner-only page is held to `admin`).
5. **An egress allow entry no longer opens the ports of the server**
   (`f2aae4a25`). On a self-hosted server, an allow entry of the owner for a
   private range let a bot's browser reach the API of the server on its
   published address (for example a Docker network `172.18.0.0/16`). Now a
   port of a listener of the server gets the refusal `omb` there
   (`server/browser/egress/policy.ts:145-148`, test
   `server/browser/egress/policy.test.ts:169-174`). The check uses only the
   port number, not the address (`policy.ts:110-111`). The bot box uses the
   rules for `host: "cloud"`, so the box does not change. Section 5
   problem: "A secret or an access right in the wrong place" is fixed (the
   same kind as v0.1.113, "Web pages no longer get owner access").
6. **A DevTools address for each My Chrome profile** (`c11c91bac`). A
   person can put `browserProfiles[].cdpUrl` in `config.json`. The schema
   says that it "may contain a credential" (`server/browser/config.ts:34`).
   A Cloud home and a hosted workspace ignore it
   (`server/host/browser.ts:555-557`). The status gives only
   `attachedChrome: true` (`:562-564`). The address goes to the browser
   tool in the variable `AGENT_BROWSER_CDP`, not as an argument (test
   `server/host/browser.test.ts:530-531`). A DevTools address gives full
   control of that browser and of its sign-ins. On a self-hosted server it
   can name any host. Before such a profile opens, the server closes the
   browser session from before, or the open fails
   (`server/host/browser.ts:242-252`). Section 5 problem: "A secret or an
   access right in the wrong place" is prevented (a turn cannot go on in
   another browser).
7. **The licence write of the connector** (`154643233`, `ca422763d`). Only
   a failure of the licence that is still wanted starts the 5-minute wait
   (`connector/src/licence.ts:84-88`). When the wanted licence changes
   during a run, the next run starts at once (`:77-80`). A licence that is
   no longer wanted gets no audit line and no write (`:110`, `:117`). A
   late write of such a licence is recorded as the licence on disk, so the
   next run writes the wanted one (`:125-128`). The audit line still comes
   before the write (`:111-116`). Section 5 problems: "A turn or a wait
   that does not end" (a newer licence waited 5 minutes or an hour) and
   "The same work done or delivered two times, or lost" (an older licence
   stayed on disk) are fixed.
8. **The pairing page and the devices, in the UI only.** The default name
   "This device" in the desktop app now names the app, not "Chrome"
   (`src/lib/session.ts:124-126`, `0137ffc38`). The server does not trust
   that name. The pairing page shows the link "Open in the app" only on a
   phone or a tablet (`src/pair/PairPage.tsx:57-61`, `:281`, `0836cc7e9`).
   The link holds the address of the server and the typed code (`:51-55`).
   The field for the computer name now shows also on this computer, in
   Advanced mode, and the gate `canPairDevices` stays
   (`src/components/settings/pages/DevicesPage.tsx:332`, `9b881302c`).
   Section 5 problems: none.

Commits with no change to this feature: `82e5a4ea3` (a test title: a
pairing code expires after ten minutes, `server/sessions.test.ts:171`),
`19f7c6d43` (an import of `server/routes/license.ts`), `9a8edf9b2` and
`19250eabb` (a Codex turn still uses the person's own Codex home when the
link fails, and only a log line says so,
`server/drivers/codex-shared-home.ts:149-168`), `9da6c699e` (the words for
Computer sharing that is off), `bf5351f81` and `bc9ccf459` (the Local VM,
in `bot-box.md`), and `daa5d2e32` and `8e6564f32` (the compile cache of a
Cloud home, in `bot-box.md`). The custom headers of an OpenAI-compatible
server are in `write-only-secrets.md`.

**Lines that moved.** The old line is at the commit of its section. The new
line is at `54a74441f`.

1. `server/request-auth.ts`: not checked (see "Not verified in this
   range").
2. `connector/src/licence.ts` (section "Changes up to `238f2c67e`"):
   `:99-120` (`deliver`) is now `:103-130`, and `:106-111` (the audit line
   first) is now `:111-116`. The file has 131 lines, not 121. `:10-13`
   does not move.
3. `server/routes/config.ts`: the seats refusal `:180-181` is now
   `:194-195`. "A phone's key must land in `config.json`" is at
   `:574-575` at `ed8cb7278` (sections 2, 3.10, 4 and 8). It is now
   `:608-609`. The check of a paired phone, `:142-145` at `ed8cb7278`
   (sections 2 and 3.10), is now `:149-152`.
4. `server/hosted-access.test.ts`: `:330-340` (the hosted grace) is now
   `:335-345`, and `:258-269` (fails closed, sections 3.7 and 9) is now
   `:263-274`. The note "the test is still at `:330-340`" of the section
   "Changes up to `fa1a92378`" was true only up to `fa1a92378`. The file
   has 443 lines, not 438.
5. `server/workspace-backup-policy.ts:110-156` is now `:118-164`.
6. `server/credential-env.ts:57-60` (section 3.8) is now `:58-61`.
7. `electron/main.mjs` (at `ed8cb7278`): `:1111-1137` (section 3.8, the
   environment of the server) is now `:1105-1131`, and the block now also
   adds `boatSignInEnv` (`:1122`). The range adds one line at `:44` and
   one at `:1085`. So `:295-297`, `:364`, `:385-398` (with `:386-389` and
   `:390-392`), `:797` and `:881-886` (sections 3.3, 3.8, 4, 8 and 9) are
   now `:296-298`, `:365`, `:386-399`, `:798` and `:882-887`: each of these
   lines moves by one.
   `syncDesktopMutationToken` (`:1076-1086`, section 3.3) is now
   `:1077-1079`, and it calls `postDesktopMutationToken`; that function was
   not read. `serveCredentialSaves` (`:2748`, section 3.10) is now
   `:2741`.
8. `src/lib/session.ts:17-21`, `:46-77` and `:95-108` (sections 4 and 5)
   are now `:18-22`, `:47-78` and `:96-109`. The file has 214 lines, not
   212.
9. `src/pair/PairPage.tsx` has 305 lines, not 299.
10. `server/request-auth.test.ts` has 997 lines, not 952. The list
    `SERVICE_CALLS` (section 3.4, `:722-740`) now starts at `:737-738`.

**Not verified in this range.**

- The server code of the event socket (`server/index.ts` and
  `server/routes/event-feed.ts`). Only the tests show what the server
  accepts.
- `server/request-auth.ts` was not read. The range changes it (net 3
  lines, from commits that other worktrees own, for example `778262b8f`),
  and no commit in the lists of this update covers it. So its cites in
  this file (sections 3.3, "Changes up to `238f2c67e`" and "Changes up to
  `fa1a92378`") are not checked at `54a74441f`.
- The OAuth flow of `server/boat-sign-in.ts` (state, PKCE, the port check
  of the callback, revoke at sign-out), and the encrypted writer of the
  packaged app (`updateSecureCredentialDocument` in `electron/main.mjs`).
- The route of an owner-only published page. Only its test was read.
- The test of an empty desktop token (section 3.3, `request-auth.test.ts:905`
  at `ed8cb7278`) was not found at `54a74441f`.
- Whether the startup history of a Live call is masked before it goes to
  the voice service (`liveHistoryFor` in `server/index.ts`).
- Cited files that the range changes and that no reader read:
  `server/drivers/claude.ts` (the broker socket, the environment of a
  Claude child), `server/drivers/codex.ts`, `server/drivers/acp/core.ts`,
  `server/drivers/chat-mcp-tools.ts`, `server/routes/tasks.ts`,
  `server/routes/bot-messages.ts`, `server/routes/bot-patch.ts`,
  `server/user-errors.ts`, `src/App.tsx`, `src/state/store.tsx`,
  `src/locales/en.json`, `DESIGN.md`, `docs/self-hosting.md`,
  `docs/cloud-pro.md` and `electron/workspace-credentials.mjs`. Their
  cited lines were not checked at `54a74441f`.

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the backend commits from `54a74441f` to `b73c43d5e`
(2026-12-02, the tag v0.1.192) that change a trust rule or a file that
this file cites. The clone has no tag v0.1.191. Each line number in this
section is at `b73c43d5e`.

1. **The owner token of the desktop reaches the server at each start**
   (`0e546223d`). Before, a receiver of the private port that started when
   its module loaded took the start-time messages, and the main receiver of
   the server missed the token. Then the server refused each change of the
   app's own window. Now one dispatcher keeps each message until the server
   listens (`server/parent-port.ts:28-69`, `server/index.ts:15019`). The
   check of the token does not change: 43 characters of `[A-Za-z0-9_-]`,
   else "invalid desktop mutation capability", with no token in the error
   (`server/index.ts:1440-1446`). The token stays in memory and is not
   written to disk. An end-to-end test proves that a change with the
   posted token gets 200, and one with no token or another token gets 403
   (`server/parent-port.e2e.test.ts:23-34`). Section 3.3, item 3, stays
   true. [`composition-root.md`](composition-root.md) has the dispatcher.
2. **A new kind of per-turn capability** (`9c1c3062a`, Skill Burger,
   another worktree's commit, read only in `server/index.ts`).
   `InternalCapability` (now `:1575-1603`, its comment at `:1574`) gets
   `replay?: true`, with the comment "minted by the server for a Skill Burger replay of this turn's
   computer: the gate count and journals leave it out" (`:1588`). The desk
   mints it from a `computer` capability with
   `mintInternalCapability({ ...turn, replay: true }, { perTurn: true })`
   (`:1484`). Whether the rule "only for the active generation" of section
   3.5 holds for it is not verified.
3. **The reload of the settings file is for the desktop main process
   only** (`cf7237a2c`). `POST /api/config/reload` refuses each other
   caller with 403 (`server/routes/config-reload.ts:14`, `:24`). The check
   `desktopMainMover` needs a desktop-managed server that is not managed,
   a loopback caller with the desktop main mark, no service trust and no
   paired device (`server/move-back.ts:65-68`). A reply never quotes the
   file. [`write-only-secrets.md`](write-only-secrets.md) has the details.
   (Changed at `741b0e8684`, see the section "Changes up to `741b0e8684`",
   part 4, item 7: the route stays for the desktop main process only. A
   `SIGHUP` signal now also reloads the file, on each server that is not a
   Cloud and not a hosted workspace and not on Windows
   (`server/config-reload.ts:190-203`, `server/index.ts:12182`,
   `4632e41b01`).)
4. **`ws` 8.23.0** (`fca6bf9f7`). The server and the relay take `ws` 8.23.0
   for "memory exhaustion via unbounded automatic pong responses
   (GHSA-37g9-w4hg-h9qr)", as the commit message says
   (`package.json:152`, `relay/package.json:11`). The advisory itself was
   not read. The event feed takes at most 128 bytes in one message
   (`server/routes/event-feed.ts:14`). Our plan names no WebSocket crate
   and sets no message, frame or control-frame limit.
   [`headless-server.md`](headless-server.md) lists each socket and its
   limit.
5. **Lines that moved.** `server/index.ts` has 4 fewer lines from
   `54a74441f:1402`. `server/request-auth.ts` has one more line after
   `54a74441f:523`, a comment of `66687f49f` with no change of behaviour.
   `server/routes/config.ts` has two more lines after `54a74441f:676`.

| Cite at `54a74441f` | Line at `b73c43d5e` |
|---|---|
| `server/index.ts:12391-12392` (the Boat sign-in callback) | `:12387-12388` |
| `server/index.ts:12270` | `:12266` |
| `server/request-auth.ts:668-682` | `:669-683` |
| `server/request-auth.ts:760-764`, `:735-781` (the plan file) | `:761-765`, `:736-782` |
| `server/routes/config.ts:194-195`, `:608-609`, `:149-152` | same lines |
| `server/index.ts:1440-1451` (section 3.3) | same lines |
| `server/index.ts:1574-1606` (section 3.5, at `ed8cb7278`) | `:1575-1603`, the comment at `:1574` |

## Changes up to `eb9059671` (v0.1.193)

This section reads the backend commits from `b73c43d5e` (the tag v0.1.192)
to `eb9059671` (2026-12-03, the tag v0.1.193) that change a trust rule or
a file that this file cites. Each line number in this section is at
`eb9059671`. The main commit is `3ef5c5b61e` (#7762). The clone has no
release note of v0.1.193, so no release text is quoted here.
[`bot-box.md`](bot-box.md) has the full flow of the box.

1. **The bots' sandbox of a self-hosted server can fail closed.** The
   server image tries the box by default (`server/bot-box/detect.ts:86`).
   With `OMB_BOT_BOX=required`, a box that cannot start, or a failed check
   that must pass, refuses each bot spawn with `BoxRequiredError`, code
   `EBOXREQUIRED` (`server/bot-box/box.ts:233-243`, `:429-433`,
   `:506-516`). Then the bot's command does not run at all. The server
   image with no `required` also refuses each spawn when it finds the box
   but cannot start it (`box.ts:369-372`, `:450`). A Cloud home, and the
   server image with no `required`, still run turns after a failed check
   (`box.ts:509`). The desktop app has no box, as before.
2. **A service route tells the state of the box.**
   `GET /api/health/engines` is a service route (section 3.4). While the
   box refuses, it answers `{ engines: 0, sandbox: "refusing" }`
   (`server/routes/instances.ts:157`). The comment says that the updater
   then rolls the update back (`:153-155`). So a loopback caller with no
   session, a bot shell too, can learn that the box refuses. The answer
   has no reason and no name. The comment names only `required`, but the
   code also answers 0 for a server image whose box could not start
   (`box.ts:450`).
3. **The admin of a self-hosted server sees the state.** The settings
   status gets `botSandbox`: the state, the reason, `required`, the
   counts of the self-check, the checks that failed, and a Podman mark
   (`server/index.ts:11536`, `shared/bot-sandbox.ts:18-28`). The field is
   there only in the server image or with `required` (`box.ts:452-462`).
   Who may read the settings status is not verified in this range.
4. **The server's own engine reads leave out a config that a bot planted
   in HOME.** On a self-hosted box (`box.ts:446`):
   - the Codex reads of the account and of the model list name OpenAI's
     provider, so a provider with an `auth.command` in
     `~/.codex/config.toml` does not run as the server
     (`server/drivers/codex-identity.ts:18-30`);
   - a background Claude call is always isolated, whatever
     `OMB_CLAUDE_INHERIT_USER_CONFIG` says
     (`server/drivers/claude-background.ts:31-39`,
     `server/drivers/claude.ts:1784`). A Claude turn still follows the
     switch (`claude.ts:141-142`).
   On a Cloud home these reads did not change (test
   `server/bot-box/box.test.ts:357-368`). Whether a bot can plant such a
   config on a Cloud home is not verified (`bot-box.md`, section 9).
5. **The written limits of the box.** The feature page now says that the
   box keeps bots away from the settings, the keys and the database, but
   not from each other inside the server's HOME. A bot can read the engine
   transcripts of other bots and plant settings, hooks or dotfiles that
   their engines load. The bots' browser runs outside the box off a Team
   Cloud. Bots can make user namespaces in the box
   (`docs/bot-box.md:211-221`). The check `nested-userns-blocked` reports
   the last point and only warns (`shared/bot-sandbox.ts:30-35`).
6. **The update button.** `mayUpdateServer` still needs an admin session
   (`server/routes/update-check.ts:24-26`). Its comment now says that the
   request file is under `/run`, which a bot's box does not have, and
   that a bot can leave it where the box is off (`:20-23`). The box has
   its own `tmpfs` on `/run` (research `bot-box.md` section 3.3).
7. **Section 5 of `changelog.md`.** "A secret or an access right in the
   wrong place" is partly fixed for a self-hosted server: no bot runs with
   no box where the installer asked for one. "The person's own engine
   config reaches the bots" is fixed in the reverse direction for two
   reads, on a self-hosted box only. No commit of the range reverses a
   change of section 6.
8. **Lines that moved.** `server/index.ts` changes in many places in this
   range, through commits of other worktrees. `server/request-auth.ts` has
   28 lines added and 16 removed, through commits of other worktrees, and
   this update did not read it. `server/routes/internal-mcp.ts` has one
   more import line (`81bd2fee98`).

| Cite at `b73c43d5e` | Line at `eb9059671` |
|---|---|
| `server/index.ts:1440-1446`, `:1440-1451` (section 3.3) | `:1441-1447`, `:1441-1452` |
| `server/index.ts:1575-1603`, comment `:1574` (section 3.5) | `:1576-1604`, comment `:1575` |
| `server/index.ts:1484`, `:1588` (the replay capability) | `:1485`, `:1589` |
| `server/index.ts:12387-12388` (the Boat sign-in callback) | `:12386-12387` |
| `server/index.ts:12266` | `:12265` |
| `server/index.ts:15019` (the dispatcher) | `:15018` |
| `server/routes/internal-mcp.ts:166-167` (the refusal of a `vault:` value) | `:167-168` |

## Changes up to `26a102f16` (v0.1.195)

This section reads the backend commits from `eb9059671` (the tag v0.1.193)
to `26a102f16` (2026-12-05, the tag v0.1.195) that change a trust rule or
a file that this file cites. Each line number in this section is at
`26a102f16`. The release v0.1.194 has `40d92c8e76`, `680813cc4b` and the
trains W1 and W3. The release v0.1.195 has the share commits, `5f7eee71ea`
and `963b643762`. The secret scrubs, the MCP broker tokens and the Rust
relay of this range are in other blocks of this update.

1. **Share this computer with a one-time link** (`884335fc17`,
   `d9b7054e54`, `666c8540cc`, `b058989368`).
   1. `GET /api/share/addresses` lists where another device can reach
      this server: the tailnet origin, and `http://<address>:<port>` for
      each address on the home network (`server/routes/share-computer.ts:52-64`).
      The home addresses are listed only off a Cloud, a hosted workspace
      and a team (`server/index.ts:12001`).
   2. `POST /api/share/link {address, audience, scope}` makes a one-time
      pairing code and returns `<origin>/pair#code=<code>` (`:84-114`).
      A managed policy that keeps remote access off refuses with 403
      (`:85-86`). A session that ended gets 401 (`:88-90`).
   3. Both routes need `ownerOrAdmin` (`:119`): owner-trust loopback, or
      a session with `admin` (`server/request-auth.ts:83-85`).
   4. The address must be one that the server listed, a typed `https`
      origin, or `http` on a private network. It is never a loopback
      address. It has no user, password, path, query or fragment
      (`linkOrigin`, `server/routes/share-computer.ts:68-82`).
   5. **Own or guest** (`666c8540cc`). Only the body value `own` makes an
      own link; each other value makes a guest link (`:96`). An own link
      gets `admin` and `client`, or `client` with `scope: "chat"`. A
      guest link always gets `client` only (`:97`). The comment: "only a
      link for the person's own computer may open an admin session;
      someone else's chats and approves" (`:95`).
   6. The rule is in the route only. `openPairing` takes any scopes with
      any audience (`server/sessions.ts:400`, `:418`). The stored
      `audience` uses `.catch(undefined)`, so a value that does not parse
      reads as no audience (`:101`).
   7. The `/api/share/*` routes are not in `CLIENT_ALLOW`. So a guest
      session cannot make a link.
2. **The listener on the home network** (`server/lan-share.ts`, new).
   1. A link for a home address stores `homeAddress` on the pairing, and
      then on its session (`server/routes/share-computer.ts:100`,
      `server/sessions.ts:418`, `:568`). `homeAddresses()` gives the
      addresses of the open links and of the sessions that can still sign
      in (`server/sessions.ts:437-440`).
   2. The server opens one listener on each such address that this
      computer still has. It reads the addresses again every 15 s
      (`server/lan-share.ts:11`, `:91-118`, `:126-131`). On another
      network it answers nothing there (`:115`).
   3. Both ends of each connection must be private
      (`privateConnection`, `:75-80`). The `Host` header must name the
      listener's own `address:port`, else 421 (`:52-60`, `:113`).
   4. A request on this listener comes from a network peer. So it is
      never loopback trust, and it needs a session
      (`server/request-auth.ts:206-209`, `:220-223`, `:774-775`).
   5. With `OMB_LAN=1`, the main listener already holds `0.0.0.0`. Then
      this listener opens nothing (`server/lan-share.ts:92-97`).
   6. A managed policy that refuses remote access closes it
      (`server/index.ts:776`).
   7. Only a request "from this computer" may make a home link: loopback,
      not `service` trust, and not a phone that the companion forwards
      (`server/routes/share-computer.ts:48-50`). Else 403 `lan-off`
      (`:94`).
   8. The listener stays open while a session made with a home link can
      still sign in. So one guest session keeps it open for the life of
      that session.
3. **A bot's shell on a self-hosted server can make an admin link.** This
   holds when three conditions are true:
   - the loopback trust is `owner`, the default of a server with no
     hosted setup and no `OMB_LOOPBACK_TRUST` (`server/request-auth.ts:126`);
     `serve` also gives no owner token then (`server/cli.ts:718-719`);
   - the server has no desktop token, so a POST needs no proof of the
     desktop app (`server/request-auth.ts:790-792` applies only with the
     token);
   - the bot's shell can reach `127.0.0.1:<port>`. A boxed bot reaches
     no server route except `/api/internal/*` (`docs/bot-box.md:286`). So
     this needs the box off: a server on macOS, or a box that is off.

   Then the shell passes `ownerOrAdmin` and `fromThisComputer`. It can
   make an `own` link with `admin` for the tailnet origin or a typed
   `https` origin, and it can open the home-network listener. The comment
   "only this computer's own app opens a door on its home network"
   (`server/routes/share-computer.ts:48`) holds on the desktop only.

   The admin link is not a new door. Under `owner` trust, a loopback
   caller has the scopes `admin` and `client`
   (`server/request-auth.ts:40`), and `POST /api/auth/pairing` already
   makes a pairing code with a link (`server/index.ts:12560-12592`). The
   new parts of this range are two: a local process can open a listener
   on the home network, and a comment says that only the app can do it.
   This is the known loopback risk (section 3.2, P99). On the desktop,
   `GET /api/share/addresses` needs no token, so a local process with no
   `Origin` can read the tailnet origin and the home addresses.
4. **Paired again** (`884335fc17`). A pairing with `cookie: true` now
   revokes the earlier session whose cookie the browser sent, for each
   kind of pairing. Before, only a browser sign-in did it. The new session
   gets `pairedAgainAt` (`server/index.ts:12434-12435`,
   `server/sessions.ts:444-449`). So an owner who opens a guest link in
   their own browser loses the admin session of that browser.
5. **A guest and a server of one person's own** (`666c8540cc`, then
   `354574410f`).
   1. `hasGuests()` is true while a session with `audience: "guest"` can
      still sign in (`server/sessions.ts:431-434`). An open guest link
      does not count.
   2. First (`666c8540cc`) a guest made the server "shared", so the owner
      stopped being the own-home owner. Then (`354574410f`) a separate
      fact `guests` came (`server/index.ts:859`,
      `server/own-home.ts:17-19`).
   3. At the tag, the owner stays the owner (`server/own-home.ts:30-34`).
      But `takesMove` and `here` are false while a guest can sign in
      (`:51-52`). These two gate the moves into this server and the use of
      a lent computer (`server/index.ts:698`).
   4. The comment gives the reason: a guest's turns "must never reach a
      computer lent to this server" (`server/own-home.ts:17-18`).
6. **Terminal sign-in only for a person at this computer** (`5f7eee71ea`).
   1. A loopback auth gets the new mark `desktopViewer` when the request
      has no companion header and either carries the desktop owner token,
      or comes from a local browser on a development server that trusts
      local browsers (`server/request-auth.ts:26-28`, `:811-819`). A
      bot's shell has neither.
   2. The Claude sign-in by Terminal is offered only to a
      `desktopViewer` that is not `service` trust and not a phone. It is
      never offered on a Cloud home, a Team Cloud or with
      `OMB_CLAUDE_SIGN_IN=in-app` (`server/claude-sign-in-viewer.ts:15-18`).
      A proxied request or a phone always gets the two in-app steps
      (`:21-23`).
   3. `GET` and `POST /api/instances/<id>/auth/terminal` answer 403
      unless the way is `terminal` (`server/routes/instances.ts:381-390`,
      `:450-461`).
7. **New routes for a client session** (rows of `CLIENT_ALLOW`, v0.1.194).
   A guest of item 1 has only the `client` scope, so these rows are what a
   guest can call too:
   - a Team Cloud member's own Claude sign-in, "anywhere else it is not
     found" (`server/request-auth.ts:352-354`, `680813cc4b`);
   - the `/btw` side question (`:402-404`, `88c94a39eb`);
   - the library of one bot (`:383-384`, `26f673797c`);
   - the owners of a room thread, "names only" (`:464`, `f14e7def1e`).
8. **The Claude permission socket is gone** (`963b643762`).
   1. `server/permission-proxy.ts` (263 lines) and its test (445 lines)
      are deleted. `brokerSocketPath` is deleted from `server/procs.ts`.
      It made a named pipe in the global namespace on Windows.
   2. The Claude driver now runs the Claude Agent SDK. Each ask comes
      through the SDK callback `canUseTool`, in the server process
      (`server/drivers/claude.ts:1014`,
      `server/drivers/claude-asks.ts:117-128`). The question tool
      `ask_user` is an SDK MCP server in the same process
      (`server/drivers/claude-asks.ts:140-161`).
   3. So a process of the same user can no longer send an ask that shows
      as a card. A grep of `server/` finds no permission socket. The box
      still has its credential, egress and harness sockets
      (`server/bot-box/box.ts:391-400`).
   4. The rules of an ask (`server/drivers/claude-asks.ts:40-91`): an ask
      with no active turn gets a system reply and no card (`:51`).
      (Changed at `741b0e8684`, see the section "Changes up to
      `741b0e8684`", part 4, item 8: an ask whose signal is already
      aborted also gets a system reply and no card, `b31aa2c54f`. The
      line stays `:51`.) A
      permission ask is denied after 15 minutes, with source `timeout`
      (`:46`, `:62`). A question has no time limit. Only an answer with
      source `user` fills the answers of a question (`:111-112`).
   5. An ask id that is taken now gets a new UUID (`:52`). Before, the
      broker denied a second ask with the same id (section 3.9).
   6. An "Always" allow hands the CLI's own suggested rules back. The
      comment: "so Claude, not [the reference project], remembers the allow"
      (`server/drivers/claude-asks.ts:122-124`).
   7. At Full, a Claude turn still runs with `bypassPermissions`
      (`server/drivers/claude.ts:676-678`).
9. **Tailscale** (`40d92c8e76`, v0.1.194).
   1. With `OMB_TAILNET_CUSTOM_DOMAIN=1` or `true`, the tailnet listener
      accepts a node name that does not end in `.ts.net`
      (`server/tailnet-listener.ts:47-49`, `:64-72`). The `Host` list then
      takes that name (`:191`). The addresses must still be in the range
      of Tailscale (`:55-59`).
   2. The route out through a lent computer prefers the computer named by
      id, then the computer of the session that typed the line, then the
      newest (`server/device-links.ts:90-107`). The filter by person stays
      (`:99`). The typing session of a turn is kept in memory, at most
      2,000 entries (`server/sending-sessions.ts:31-42`).
   3. A computer record now matches by its environment ids before its
      name (`server/lent-computers.ts:76-84`). So two computers with one
      name do not share one record.
10. **Section 5 of `changelog.md`.** "A secret or an access right in the
    wrong place" (v0.1.19 to v0.1.193): item 8 closes it for the Claude
    asks. Item 5 closes it for a guest and a lent computer. Items 3 and
    1.6 leave two gaps: a self-hosted bot's shell can open the listener
    on the home network, and the guest rule is in one route. Section 6: the Claude driver is
    replaced again ("One engine driver"). No commit of the range reverses
    a trust rule of this file.
11. **Lines that moved.** `server/request-auth.ts` has 830 lines (798 at
    `eb9059671`). `server/index.ts` has 15,151 lines.

| Cite at `eb9059671` | Line at `26a102f16` |
|---|---|
| `server/index.ts:1441-1447`, `:1441-1452` (section 3.3) | `:1442-1448`, `:1442-1453` |
| `server/index.ts:1576-1604`, comment `:1575` (section 3.5) | `:1577-1605`, comment `:1576` |
| `server/index.ts:1485`, `:1589` (the replay capability) | `:1486`, `:1590` |
| `server/index.ts:11536` (`botSandbox`) | `:11531` |
| `server/index.ts:12386-12387` (the Boat sign-in callback) | `:12384-12385` |
| `server/index.ts:12265` | `:12263` |
| `server/index.ts:15018` (the listen callback) | `:15017` |
| `server/bot-box/box.ts:233-243`, `:369-372`, `:429-433`, `:446`, `:450`, `:452-462`, `:506-516`, `:509` | `:235-245`, `:371-374`, `:431-435`, `:448`, `:452`, `:454-464`, `:508-518`, `:511` |
| `server/routes/instances.ts:153-155`, `:157` | `:166-168`, `:170` |
| `server/drivers/claude-background.ts:31-39` | `:30-38` (`backgroundIsolated`; the file has 38 lines) |
| `server/drivers/claude.ts:1784`, `:141-142` | `:1655`, `:136-137` |
| `server/routes/config.ts:130-137`, `:161-162` (plan, P99) | `:132-139`, `:164-165` |

### The Rust relay binary

These facts come from the read of `6b6bc5ba67`, `e81a414a77` and
`a01de7b35c`. The whole relay is in `headless-server.md`, section
"Changes up to `26a102f16` (v0.1.195): the Rust relay binary".

- **The Rust relay trusts nothing but its keys.** A host proves itself with an Ed25519 token from the control plane
  (`relay/rust/src/token.rs:96-180`): at most 12 hours of life (`:7`, `:160-162`), one or two keys for rotation
  (`:52-77`), the signature checked before any claim (`:134-140`). A renewal must carry the same host id
  (`relay/rust/src/hosts.rs:399-405`, `token.rs:166-170`).
- **A phone proves admission without the host's secret on the relay.** The phone sends a 32-byte secret; the relay keeps
  only its SHA-256 and compares it with the set the host sent, in constant time over all 32 slots, also when the host is
  absent (`relay/rust/src/hosts.rs:114-131`, `:556`, `relay/rust/src/wire.rs:130-152`). A new admission set closes each
  session that is no longer admitted (`hosts.rs:429-452`).
- **The relay never reads a session.** After the splice only binary frames pass, and a text frame closes the session
  (`relay/rust/src/splice.rs:512-521`). The payload is end-to-end between the phone and the host (test vectors
  `relay/test/vectors/e2e-v1.json`).
- **Browsers.** An upgrade with an `Origin` header is refused unless it is the only one, the path is `/v1/phone` and the
  origin is in `RELAY_PHONE_ORIGINS` (exact `https://` origins, at most 8) (`relay/rust/src/server.rs:619-632`,
  `relay/rust/src/config.rs:121-149`).
- **Proxy trust.** Only a peer at `127.0.0.1` (or `::ffff:127.0.0.1`) may set the client address with
  `X-Forwarded-For`; the last entry counts; a bad entry refuses the upgrade (`relay/rust/src/limits.rs:4-27`,
  `server.rs:645-650`).
- **Metrics.** `/metrics` is off with no token; the bearer is compared in constant time over the SHA-256 of both sides
  (`relay/rust/src/metrics.rs:356-363`); the token has at least 32 characters (`config.rs:163-170`).
- **Logs carry no identity.** A host id is logged only as 8 hex characters of its SHA-256; no IP address, no token
  (`relay/rust/src/log.rs:6-52`).
- **The places proxy refuses an own server for now** (799411de9d). `ACCEPTED` holds only the Cloud place
  (`server/places/place-proxy.ts:26`); the comment: "an own server's key is refused until this server can tell that
  server is the person's own; whatever names one is answered here and never forwarded" (`:24-25`). Sessions are kept
  per place (`:251`).
  (Changed at `741b0e8684`, see the section "Changes up to `741b0e8684`",
  part 4, item 6: `c39e2af3fd` removes `ACCEPTED`. The proxy now forwards
  the key of an own server while the desktop main process has given a
  session for it over the private port. The proxy refuses a key with no
  session (`server/places/place-proxy.ts:19-22`, `:489-491`, `:501-503`).)
- **A dropped store would have leaked private threads.** The commit that drops the SQLite registry says "backups copied
  private threads raw" (c986ae827f message). It never shipped (no release note, not at the tag).

### Secret scrubs, MCP broker tokens, research access and the office network

Each line number is at `26a102f16`. Item 8 above has the Claude asks
(`963b643762`).

- **Letter case of secret names.** The engine children, probes, setup
  and MCP probes strip provider keys in every letter case
  (`server/credential-env.ts:69-75`; callers `server/cli-probe.ts:73`,
  `server/cli-setup.ts:45`, `server/drivers/acp/core.ts:342`,
  `server/drivers/claude.ts:130`, `server/drivers/codex.ts:228`,
  `server/drivers/muse-code.ts:281`, `server/drivers/pi.ts:293`,
  `server/mcp-probe.ts:65`; `29c1044b86`, v0.1.194). Exact-name deletes
  stay: `server/drivers/claude.ts:115-119`, `:124`;
  `server/drivers/codex.ts:230-232`;
  `server/drivers/grok-build/driver.ts:147`, `:210`.
- **A key on no strip list.** `GROK_BUILD_API_KEY` is read by the SDK
  coding engine (`server/drivers/grok-build/credentials.ts:9`) and is on
  no strip list (`server/credential-env.ts:95-113`). The box passes it by
  the prefix `GROK_` (`server/bot-box/env.ts:48-51`, `:73`).
- **Old MCP grants.** A save of `mcpServers` revokes each broker token
  that carried a changed or removed server; a token that a conversation
  stops using is revoked (`server/bot-box/broker-mcp.ts:26-39`;
  `511f982d56`, `d45191b754`, v0.1.194). The own MCP keys of a Team Cloud
  member (`people-connections/`, `server/team-connections.ts:7-8`) fire
  no revoke. (Changed at `741b0e8684`, see the section "Changes up to
  `741b0e8684`", part 4, item 7: a change of `resultBudget` alone no
  longer revokes a token, and a reload of `config.json` revokes as a save
  does. The compare is now `server/bot-box/broker-mcp.ts:34-44`, the save
  hook `:47-49` and the reload `server/config-reload.ts:153`,
  `4632e41b01`.)
- **Research access.** Each request of a research call checks the key
  and the switch of the bot again (`server/routes/x-research.ts:138-148`;
  `8a134cf650`, v0.1.194).
- **Office network.** On a Team Cloud the box gate sends a site that an
  admin listed to a network connector, before any name lookup, and never
  to the internet while the connector is away
  (`server/bot-box/egress-gate.ts:5-7`, `:101-117`, `:140-152`;
  `server/network-connectors.ts:4-9`, `:213-221`). Every bot of the team
  reaches every listed site (`:9`). The connector routes run before the
  sign-in gate, with a one-time code and a hashed secret
  (`server/routes/network-connectors.ts:60-90`; `server/index.ts:12407`).
  Admin routes need owner or admin (`server/routes/network-connectors.ts:97`).
- **Personal Claude sign-ins on a Team Cloud.** A Claude subscription
  sign-in stays in its person's engine home and is never bound into
  another person's box (`server/engine-homes/layout.ts:49-51`, `:66`;
  `680813cc4b`).
- Not verified: the approval behaviour of the SDK coding engine
  (`server/drivers/grok-build/`). Only its key and file code were read.

### Device kind at pairing, and the user hooks of Claude

- **Device kind** (`44a070fd18`, v0.1.194). A session record has an
  optional `deviceKind`: `phone`, `laptop` or `desktop`
  (`server/sessions.ts:95`). An unknown value reads as none
  (`.catch(undefined)`), so the sessions file still loads and no device is
  signed out. The value is for display only: the icon and the group in the
  device list (`server/sessions.ts:93-95`).
  - The exchange gets the kind from the `platform` of the companion, the
    user agent or the label (`server/sessions.ts:548-559`,
    `shared/session-device.ts:53-77`).
  - `pairingWireFromRequest` reads only the source, the user agent and a
    known platform (`server/request-auth.ts:287-297`,
    `shared/session-device.ts:20-24`).
  - `GET /api/auth/sessions` returns `deviceKind`
    (`server/sessions.ts:124`, `:220`).
- **The user hooks of Claude** (`5ffaf742b3`, v0.1.194).
  `OMB_CLAUDE_USER_HOOKS` counts only when it is exactly `1` in the
  environment of the server process, never in the saved environment of an
  engine. Then the person's own Claude Code hooks reach a turn whose
  setting sources are project only. A guest with no shell never gets them,
  and the setting sources stay project (`server/drivers/claude.ts:839-845`,
  `server/drivers/claude-hooks.ts:38`).

**Facts from other worktrees of batch 20.** Each line in this list is at
`26a102f16`.

- **All loopback callers share one owner of a side question.** A `/btw`
  side conversation belongs to `session:<actorKey>` for a session, else
  to `loopback` (`server/side-conversations.ts:34-36`). A read needs the
  same bot, thread and owner (`:45`). So a loopback caller that knows the
  id of a side conversation of another loopback caller passes this check
  (`88c94a39eb`, v0.1.194). The id is a random UUID (`:67`).

## Changes up to `2bd09a761d` (v0.1.197)

Each line number in this section is at `2bd09a761d` (the tag v0.1.197),
unless it names another commit. This update read only the commits of the
range `26a102f16..2bd09a761d` that this worktree owns. `git tag --contains`
gives v0.1.196 as the first tag of each of them. Three readers read them:
the bot link and the names of people, the setup over SSH, and the tailnet
and places. The lead checked the key rows against the code.

The setup over SSH runs in the desktop main process (`electron/`), not in
the server. This update reads its rules because they decide what a server
of one's own trusts. It reads no screen.

### The bot link with several links (`9165ea9c54`)

The full rows are in [`remote-bots.md`](remote-bots.md), "Changes up to
`2bd09a761d`". The security facts:

1. **A new gate: the place is still one person's own.** `single()` is
   `!sharedMembership() && !HOSTED_WORKSPACE && (CLOUD_PERSONAL ||
   ownHome.takesMove())` (`server/index.ts:3845`). `takesMove` also needs
   no guests (`server/own-home.ts:51`). When `single()` is false,
   `stillOwn()` unpairs every place that asks this one and revokes each
   session (`server/routes/bot-link.ts:94-98`). The route asks it before a
   pair (`:210`), before each sync or file request (`:226`) and again after
   a held exchange (`:272`). An e2e test opens a guest link on a server and
   then sees 403, then 401 for the link token
   (`server/bot-link-own.e2e.test.ts:30-38`). On a personal Cloud the gate
   does not look at guests (`CLOUD_PERSONAL ||`).
2. **A place acts only on the kind that it recorded.** The kind in a hello
   is "that place's own claim, so it is neither kept nor acted on"
   (`server/bot-link/link.ts:379-381`). `kindOf` reads the record of this
   place (`server/bot-link/link-peers.ts:57-58`).
3. **Where a link may ask.** A link to an own server or a computer accepts
   https anywhere. It accepts plain http only to loopback, to a `*.ts.net`
   name or to 100.64.0.0/10 (`server/bot-link/protocol.ts:123-135`). A
   Cloud link still needs https, or http to loopback (`:120-122`).
4. **Files and wakes stay with their link.** A link of its own never uses
   the file transfer of the first link (`link.ts:146-147`). Work for one
   place wakes only the dialer of that place
   (`server/bot-link/dial.ts:147-148`).
5. **Tokens.** Each dialer link keeps its token in clear text in
   `bot-link.json` (`server/bot-link/link-state.ts:30`), mode 0600
   (`link-peers.ts:47`). `GET /api/bot-link` shows no token
   (`link.ts:688-696`).
6. **The switch trusts a local caller.** `local(auth)` admits each
   loopback caller whose trust is not `service` (`server/index.ts:3845`).
   The check `environmentId === peer.id` compares two fields of the same
   body (`routes/bot-link.ts:188`). So with the default owner loopback
   trust of a self-hosted server (`server/request-auth.ts:126`), a bot's
   shell can turn on a link to a place that it chooses. That place then
   gets the bot roster in each hello (`link.ts:188`). This is the risk of
   P99, now with up to 10 links (`link.ts:713`).
7. **The limits of far work are for each place.** Changed in v0.1.198
   (`2bd1249da9`): see "Corrections in place", item 2, of "Changes up to `68e42e6e61`
   (v0.1.198), batch 23". At `2bd09a761d`: a place that other
   places only ask runs their work with no limit (`server/index.ts:1405`,
   `server/bot-link/far-side.ts:75-77`, `:111`). See
   [`remote-bots.md`](remote-bots.md), item 2 of its problems.

### The name of a person from the label of a pairing code (`216b1bfee8`)

1. `onSessionIssued` listeners now get `IssuedSession`, which is the
   record and `pairingLabel` (`server/sessions.ts:170-172`). At a code
   exchange the label is the label of the code, or `""` for a script token
   (`:569`, `:579`). `issueMoveIn` and `issueAccount` send `""` (`:648`,
   `:688`). The `label` of the session stays the label of the device
   (`:552`), so `deviceKind` does not change (test
   `server/sessions.test.ts:785-797`).
2. On a self-hosted server a listener calls `seedFromPairing`
   (`server/index.ts:814`). It does nothing for a session with an email, a
   session with the `admin` scope, or a session that already has a name
   (`server/host/person-names.ts:36`). It cleans the label with
   `cleanDisplayName` and saves it (`:37-40`). A failed write is logged
   and is not thrown into the exchange (`:39-43`).
3. `cleanDisplayName` accepts 1 to 60 characters with no `\p{Cc}`
   character (`person-names.ts:11`, `:16-20`). It does not reject format
   characters (bidi controls, zero-width characters). The admin pairing
   route does not remove them (`server/sessions.ts:417`). Only the
   terminal sign-in removes bidi marks (`server/routes/cli-login.ts:55`).
   Plan P1592.
4. **No new power for a terminal requester.** A terminal sign-in takes the
   label from the program that asks (`cli-login.ts:54-55`, `:108`), and on
   Allow the code gets that label (`:155`). So a client session gets that
   name on a self-hosted server. But the session label was already the
   same text (`:161`), it was already the fallback name
   (`server/own-home.ts:38-42`), and the session can set any name with
   `PUT /api/me` (`server/routes/me.ts:35-47`).
5. A name that a seed saved stays when the session is revoked. Only
   `PUT /api/me` clears a name (`server/routes/me.ts:43-45`,
   `person-names.ts:61-65`). A judgment call: no proposal.

`server/host/person-names.ts` (68 lines, read completely) keeps the names
in `<data>/person-names.json`, `{v: 1, names: {<personKey>: name}}`,
mode 0600, written atomically (`:46-65`). The key is the hash of the email,
or the hash of the session id for a device with no email
(`server/person-key.ts:8-10`), so the file holds no address (test
`server/host/person-names.test.ts:40-47`).

### The tailnet listener beside a serve on 8443 (`09d26a85ef`)

1. A served share can now carry `addresses: "interface"`
   (`server/tailnet-listener.ts:13-15`). `readTailnetShare` keeps it only
   when the served origin has an explicit port, so not on 443 (`:55`). It
   drops an address array beside `served` (`:55`).
2. `bind` then opens a listener on each address of the Tailscale
   interface at the server port, 8799 by default (`:174`). It has the same
   peer check (`:84-87`, `:156`) and the same 421 `Host` guard
   (`:131-138`). The 15-second follow timer runs for it too (`:203-209`).
3. **Trust.** A request to this interface listener comes from a 100.x
   peer, so `networkPeer` is true (`server/request-auth.ts:217-223`) and
   `isProxied` makes it remote (`:206-209`). It needs a session. This update
   did not check the headers that `tailscale serve` adds on its own path.
4. **A failure that the app does not see.** `state()` gives `error: null`
   when the config has `served` (`server/tailnet-listener.ts:235`). Now a
   served config can also want listeners. So a failed bind on 8799 is only
   logged (`:200`), and the desktop shows no problem, because the origin
   of the reply is the served origin (`:231`). The server does not stop:
   `open` puts the error in `failures` (`:187-192`). Plan P1594.
5. The comment at the top of the file says that with `tailscale serve`
   "nothing is bound here" (`:1-2`). That is now not true for a serve on
   8443 or 10000. At `2bd09a761d` the headless CLI did not use this path
   (see [`headless-server.md`](headless-server.md)). Changed in v0.1.198
   (`e504dafb80`): the CLI command `serve --tailscale` with a serve on 8443 or
   10000 sets `OMB_TAILNET_SERVED` (`server/cli.ts:751`). Then
   `tailnetShareFromEnv` asks for the interface listener too
   (`server/tailnet-listener.ts:66-68`, `:75`). So the CLI now binds the
   listener at the server port beside the serve, with the same peer check
   and `Host` guard. Its failure is still hidden by `error: null`
   (`:241`), so P1594 now covers the CLI too.

### The list of a person's own places (`195b34604c`)

The desktop lists a server as the person's own only when
`GET /api/auth/session` answers `own: true` with the same environment id
(`electron/own-places.mjs:196-207`). The server sets `own: true` when
`ownHome.owner(auth)` is true (`server/index.ts:12546`), which is
`ownServerOwner` (`server/own-home.ts:30-34`, `:49`). That rule does not
read `guests`. So a server where a guest can sign in is still listed as
the person's own. The list shows only what the admin session already sees,
so no data of another person reaches a new place. The flag
`features.allPlaces` is in [`app-settings.md`](app-settings.md).

### The setup of a server over SSH (desktop main process)

Six commits (`e2453c0b6f`, `0fa3d7d07c`, `553b074059`, `9141efd4c1`,
`02c3721a2d`, `31a2ba8653`). The full rules are in
[`headless-server.md`](headless-server.md). The security rules:

1. **Pairing uses the loopback owner trust of the remote server.** The app
   mints a code with a plain `POST /api/auth/pairing` through the tunnel,
   with no session (`electron/server-install.mjs:118`). A 401 or 403 means
   `protected` (`:120`). This works because a self-hosted server trusts a
   loopback caller as the owner by default
   (`server/request-auth.ts:126`), and the service unit sets no
   `OMB_LOOPBACK_TRUST` (`electron/server-install-plan.mjs:428`). So on a
   remote machine with more than one account, each local process that can
   reach `127.0.0.1:<port>` is the owner. This is the risk of P99. The
   desktop knows a related fact: "Through an ssh tunnel a request without
   this window's sign-in can be answered as the server's own loopback"
   (`electron/own-places.mjs:204-205`).
2. **Quoting.** A target must match `USER@ALIAS` or an IPv6 address
   (`electron/server-install-plan.mjs:26-28`, `:39-49`). A folder must
   match `FOLDER` and have no `.` or `..` part (`:29`, `:51-53`). A version
   must match `VERSION` (`:31`). Each value is single-quoted (`:35-37`).
   The login shell gets only `sh -s`, and each script goes on stdin (`:4-5`).
3. **SSH options** (no change in the range): `BatchMode=yes` and
   `StrictHostKeyChecking=accept-new`, so the first host key is trusted
   (`electron/ssh-client.mjs:55-63`). The SSH config file of the app has
   mode 0600 in a folder with mode 0700 (`:44-49`).
4. **What is stored.** The install stores no SSH key, password or token.
   The saved row is `{target, sshPort?, remotePort, localPort, folder,
   install?}` (`electron/environments.cjs:19-27`). The session cookie of
   the server is in the default session of the desktop
   (`electron/server-install.mjs:87-92`). On the remote, `$ROOT` has mode
   0700 and umask 077 (`electron/server-install-plan.mjs:136`, `:334`).
5. **Redaction.** The text of a failure is cleaned only of `omb_*` tokens
   and pairing codes (`:580-585`).
6. **The server package is not pinned.** Node.js is pinned by SHA-256 for
   each platform (`:9-17`, `:349-350`). The server package comes from npm
   by version only (`:363-377`). When npm does not have the version of the
   app yet, the install takes the newest version on npm (`:364-366`).
7. **The confirmation before Uninstall is only in the window.** The IPC
   `server-install:uninstall` checks only the guard and takes
   `removeData` (`electron/server-install.mjs:221-225`). Plan P1593.

### Lines that moved

From `26a102f16` to `2bd09a761d`:

| Cite at `26a102f16` | Line at `2bd09a761d` |
|---|---|
| `server/sessions.ts:548-559` (device kind) | `:553-564` |
| `server/sessions.ts:220` | `:224` |
| `server/sessions.ts:93-95`, `:101`, `:124` | no change |
| `server/sessions.ts:400`, `:418`, `:431-434`, `:437-440`, `:444-449`, `:568` (share this computer) | `:405`, `:423`, `:436-439`, `:442-445`, `:449-454`, `:573` |
| `server/tailnet-listener.ts:47-49`, `:55-59`, `:64-72` | `:49-51`, `:59-63`, `:68-76` |
| `server/index.ts:12429-12432` (section 3.7, the portal text, at an older commit) | `:12373` (found by its text) |

The rule for `server/sessions.ts`: lines 1 to 169 stay, lines 170 to 366
move by +4, and lines from 369 move by +5. `server/index.ts`: lines 717 to
916 and lines from 7669 move by +1. `server/tailnet-listener.ts` now has
260 lines: lines 1 to 9 stay, 11 to 51 move by +2, and lines from 53 move
by +4. Older citations of this file map as follows (by content):

| Cite (base) | What it is | Line at `2bd09a761d` |
|---|---|---|
| `:149-178` (`fa1a92378`) | `bind` | `:170-201` |
| `:150-152`, `:154-156` | the wildcard test, `covered` | `:172-173`, `:176-177` |
| `:157-162`, `:165` | close a covered listener, skip it on open | `:178-183`, `:186` |
| `:173-176` | `allowed` hosts and `error` | `:194-199` |
| `:93` | `listening()` | `:114` |
| `:104-113`, `:110-117` | the 421 `Host` guard | `:131-138` |
| `:130-131`, `:135` | `open` wires the guard, the connection drop | `:151-152`, `:156` |
| `:62-66` | `tailnetPeerAllowed` | `:84-87` |
| `:185-189` | `apply()` | `:218-222` |
| `:205`, `:209`, `:212` | `origin()`, its read of `listening()`, `state()` | `:229-233`, `:232`, `:235` |

Files of other worktrees that this file cites also changed. This update
gives only their line shifts and did not read their hunks:
`server/data-format.ts` (lines from 45: +6),
`server/workspace-backup-policy.ts` (lines from 48: +6),
`server/engine-homes/layout.ts` (lines from 70: -1),
`server/drivers/grok-build/driver.ts` (170 to 202: +2, from 205: -1),
`server/routes/bot-patch.ts` (7 to 245: +1, from 246: +24),
`server/drivers/acp/core.ts` (several hunks, from 1418: -17) and
`server/workspace-backup.ts` (one-line hunks, no shift except 160 to 163:
+1).

## Changes up to `68e42e6e61` (v0.1.198)

This section reads two commits of the range from `2bd09a761d` (the tag
v0.1.197) to `68e42e6e61` (2026-12-06, the tag v0.1.198). Each line number
in this section is at `68e42e6e61`. The lead checked the key lines again
in the code. The details are in three other research files. This section
gives what changes in the security model.

| Change | Commit | File and line | Details in |
|---|---|---|---|
| A saved login, a saved secret and a card value are masked only in the text of the bots that may use them | `6a5d8a1370` | `server/vault-store.ts:590-602`, `:639`; `server/secret-vault.ts:109`, `:272-284`; `shared/redact.ts:151-157` | `vault-bitwarden.md`, `write-only-secrets.md` |
| The transcript, the memory, the run records, the server log and the notification of a failed turn are masked for one bot | `6a5d8a1370` | `server/store.ts:1122`; `server/workspace.ts:201`; `server/index.ts:7910`, `:8168` | `file-modes-atomic-writes-redaction.md` |
| A login can fill an embedded frame. The top page, the frame and each ancestor must match the login | `ac9d63cf90` | `server/login-fill.ts:477-479`, `:615-634`, `:567-568` | `vault-bitwarden.md` |
| The hold of page scripts after a frame fill covers the whole tab, then falls back to the URL | `ac9d63cf90` | `server/browser-secret-hold.ts:37-65` | `vault-bitwarden.md` |

1. **The mask is now a rule of access, not a rule for all text.** Before
   v0.1.198, the server masked each saved value in every text that it
   stored, logged or gave to a bot. Now the server masks a held value only
   in the text of the bots that may use it, and of their browser mates
   (`shared/redact.ts:140-157`, `server/index.ts:2740`). A text with no bot
   id still masks every value (`shared/redact.ts:153`).
   - Still masked for every bot: the shapes of keys and tokens
     (`shared/redact.ts:165-173`), the mailbox passwords
     (`server/index.ts:735`), the "Sign in with Boat" tokens
     (`server/boat-sign-in.ts:185`, so the claim of the section "Changes
     up to `54a74441f`" about these tokens stays true), the GitHub tokens
     and the provider credentials of the Vault
     (`server/vault-store.ts:595-599`).
   - A value of a login that bot A may not use stays as written in a text
     of bot A. That text goes into the message database
     (`server/store.ts:1122`), the memory files that go into backups
     (`server/workspace.ts:200-201`), the server log (`server/index.ts:8168`,
     `:9789`) and the notification of a failed turn (`server/index.ts:7910`,
     `:8465`).
   - A text that one bot writes and another bot reads uses the scope of
     the writer in two places: the result of a hand-off
     (`server/index.ts:3922`) and the triggers of another bot
     (`server/app-trigger-host.ts:189-193`). So a reader that may use a
     login can get its value as written.
2. **Where a password can go in a page.** A password now goes into an
   embedded frame only when the top page, the frame and each ancestor
   frame pass the origin check of the login (`server/login-fill.ts:477-479`,
   `:620`). A script into the frame runs only when the real origin of the
   document equals the listed origin (`:567-568`). The frame must keep its
   document and its parent (`server/browser/login-frames.ts:53-58`). But a
   login that is not kept to its exact hosts fills a frame on any host of
   its registrable site (`shared/logins.ts:176-179`).
3. **Open risk: a frame that keeps a password.** A frame fill holds page
   scripts in the whole tab until its clear runs. After 30 failed retries
   (about 90 s from the fill) the hold falls back to the URL of the top
   page (`server/browser-secret-hold.ts:43-49`). Then the password can stay
   in the field of the frame, and page scripts are allowed on another top
   URL. A script runs in the main document
   (`server/browser/login-frames.ts:111`), so it can read the field only
   when the frame has the same origin as the top page. This is derived,
   not tested.
4. **Problems of section 5 of `changelog.md`.** The theme "A secret or an
   access right in the wrong place" (for example v0.1.154 and v0.1.193)
   comes again: secrets on disk, in the log and in backups. The frame
   rule is a new guard of the same theme.
5. **Claims of this file that change.**
   - Section 4, the row "A secret reference" (`server/secret-vault.ts:20`,
     `:103-109`): the value is now held for the mask only for the bot of
     the card, at `:22` and `:96-111` (`saveRef` calls `mintRef`, which
     holds the value at `:109`).
   - Section 4, the row "A secret as a file" (`server/secret-vault.ts:111-149`):
     the same, at `:113-151` (`writeFile` holds the value at `:149`).
6. **Lines that moved** from `2bd09a761d` to `68e42e6e61`, for the cited
   files that the two commits change: `server/secret-vault.ts` from line
   12, +2, from 271, +4, from 273, +5. `server/vault-store.ts` from 14, +1,
   from 590, +3, from 600, +8, from 604, +9, from 676, +23.
   `server/host/browser.ts` from 45, +1, from 717, +2. `server/index.ts`
   from 869, -2, from 2672, 0, from 7489, -1, from 7502, -2. The lines of
   `server/host/secret-cards.ts`, `server/live-call-controller.ts` and
   `server/vault/providers.ts` do not move.
7. **Not verified.** Whether a packaged server writes `console.warn` to a
   file on disk. Whether the frame script, which has the password in its
   text, runs in a world that page scripts cannot see
   (`server/login-fill.ts:39`).

## 2. Files read completely

The subagent of each group read each of these files from the first line to
the last. The line counts come from `wc -l`.

| Group | File | Lines |
|---|---|---|
| 1 Written rules | `SECURITY.md` | 54 |
| | `LICENSING.md` | 49 |
| | `apps/docs/content/docs/security/index.mdx` | 29 |
| | `apps/docs/content/docs/security/permissions-and-secrets.mdx` | 311 |
| | `apps/docs/content/docs/security/meta.json` | 5 |
| | `server/hosted-contract.ts` | 15 |
| | `docs/verification/shared-workspace-trust.md` | 133 |
| | `docs/verification/hosted-workspaces.md` | 148 |
| | `docs/verification/full-access.md` | 71 |
| 2 Request gate | `server/request-auth.ts` | 752 |
| | `server/request-auth.test.ts` | 952 |
| | `server/request-auth.e2e.test.ts` | 75 |
| | `server/lan-address.ts` | 66 |
| | `server/harness-capabilities.ts` | 60 |
| | `server/harness-mcp-token.ts` | 4 |
| | `electron/desktop-server-auth.cjs` | 16 |
| | `electron/server-session.mjs` | 72 |
| 3 Sessions | `server/sessions.ts` | 817 |
| | `server/sessions.test.ts` | 838 |
| | `server/pairing-base.ts` | 32 |
| | `server/routes/cli-login.ts` | 189 |
| | `server/routes/cli-login.test.ts` | 89 |
| | `server/cli-login.e2e.test.ts` | 94 |
| | `shared/cli-login.ts` | 16 |
| | `server/headless/login.ts` | 204 |
| | `server/headless/saved-servers.ts` | 191 |
| | `server/hosted-access.test.ts` | 438 |
| | `server/hosted-desktop.e2e.test.ts` | 245 |
| | `server/tailnet-listener.ts` | 226 |
| | `server/tailnet-listener.test.ts` | 150 |
| | `server/enterprise.ts` (the seam file, not the `enterprise/` directory) | 228 |
| 4 Vault | `server/vault-store.ts` | 667 |
| | `server/vault-store.test.ts` | 477 |
| | `server/secret-vault.ts` | 294 |
| | `server/secret-vault.test.ts` | 188 |
| | `server/routes/vault.ts` | 106 |
| | `server/routes/vault.test.ts` | 190 |
| | `server/host/vault-readers.ts` | 27 |
| | `server/vault/choices.ts`, `choices.test.ts` | 66, 57 |
| | `server/vault/mcp-keys.ts`, `mcp-keys.test.ts` | 146, 118 |
| | `server/vault/providers.ts`, `value-limits.ts` | 87, 8 |
| | `server/credential-env.ts` | 106 |
| | `server/session-credentials.e2e.test.ts` | 202 |
| | `server/host/secret-cards.ts` | 692 |
| | `server/routes/secret-cards.ts` | 179 (181 at `741b0e8684`) |
| 5 Full access | `server/auto-approve.ts`, `auto-approve.test.ts` | 165, 221 |
| | `server/approval-mode.test.ts` | 194 |
| | `packages/phone-protocol/src/approval-mode.ts` | 112 |
| | `shared/approval-mode.ts` (one re-export) | 1 |
| | `server/permission-proxy.ts`, `permission-proxy.test.ts` | 263, 445 |
| | `server/safety-floor.ts`, `safety-floor-gate.ts` | 724, 177 |
| | `server/full-access-default.e2e.test.ts` | 112 |
| | `server/full-access-workflows.e2e.test.ts` | 308 |
| | `server/credential-request.test.ts` | 115 |
| | `server/secret-requests.e2e.test.ts` | 214 |
| | `server/hosted-slack.ts` | 14 |
| 6 UI | `src/lib/vault.ts`, `vault.test.ts` | 78, 23 |
| | `src/components/VaultSettings.tsx`, `VaultSettings.test.ts` | 467, 463 |
| | `src/components/VaultChoices.tsx`, `VaultChoices.test.ts` | 61, 63 |
| | `src/components/VaultSecretForms.tsx` | 122 |
| | `src/components/SecretRequestCard.tsx`, `SecretRequestCard.test.ts` | 311, 427 |
| | `src/lib/approval-mode-options.ts` | 83 |
| | `src/components/ApprovalModeSelector.tsx`, `ApprovalModeSelector.test.ts` | 202, 131 |
| | `src/components/bot-settings/PermissionsSection.tsx` | 200 |
| | `src/components/TeamSettingsDialog.tsx` | 244 |
| | `src/components/CliLoginCard.tsx`, `CliLoginCard.dom.test.ts` | 84, 76 |
| | `src/components/PairedPhones.tsx` | 187 |
| | `src/main.tsx` | 89 |
| | `src/pair/PairPage.tsx` | 299 |
| | `src/lib/session.ts` | 212 |

**Files read in ranges.** These files are too large, or only a part is
about this feature.

- `server/index.ts` (15,276 lines): 670-690, 735-790, 1030-1075,
  1430-1480, 1560-1830, 6380-6620, 11585-11598, 11668-11676, 11885-11995,
  12280-12300, 12405-12830, 15060-15185, and the lines of searches.
- `server/drivers/claude.ts` (2,016 lines): 110-150, 395-640, 1215-1262,
  1960-1980, and lines 1093-1098, 1268-1269, 1297.
- `electron/main.mjs` (3,124 lines): 288-300, 340-420, 575-590, 780-900,
  1000-1015, 1060-1170 (this includes 1100-1165), 2700-2750, 2840-2855.
- `docs/self-hosting.md` (2,039 lines): 1-273, 295-460, 505-600, 789-1412,
  1542-1663, 1692-1761, 1902-1933, 2017-2030.
- `docs/approval-levels.md` (451 lines): 1-97, 135-152, 379-411.
- `docs/verification/guarded-messages.md` (164 lines): 20-80, 120-150.
- Other documents: `docs/cli-onboarding.md` 76-90, `docs/cloud-pro.md`
  968-995, `docs/mcp-server.md` 40-62, `docs/decision-model.md` 180-196,
  `docs/phone-relay-server.md` 198-222, `docs/design/self-hosted-design.md`
  38-52, `docs/bot-box.md` 28-42 and 126-136.
- The main session: `server/routes/config.ts` through the diff (`:142-145`,
  `:574-575`), `server/routes/internal-mcp.ts` 165-168,
  `server/drivers/acp/core.ts` 341-349 and `server/drivers/codex.ts` 220-240
  (search lines), `server/vault/mcp-keys.ts` 94-106.
- UI: `src/App.tsx` 355-375, `src/components/settings/pages/DevicesPage.dom.test.ts`
  120-140, 168-190, 230-245, and the `t()` lines of
  `src/components/LocalComputerAutoWarning.tsx`.
- Small ranges: `server/cli.ts` 250-262, 690-760, 880-892,
  `server/cli-reach.ts` 20-40, `server/engine-prestart.ts` 1-45,
  `server/procs.ts` 715-735, `server/routes/tasks.ts` 190-222,
  `server/routes/bot-messages.ts` 155-170, 270-345, 590-780,
  `server/routes/bots-create.ts` 130-142, `server/routes/bot-patch.ts`
  530-575, `server/routes/status.ts` 100-120, `server/browser-sites.ts`
  56-72, 144-183, `server/host/mcp-servers-host.ts` 85-160,
  `server/host/mcp-config.ts` 255-290, `server/drivers/codex-shared-home.ts`
  1-15, `electron/secure-credentials.mjs` 7-47,
  `electron/workspace-credentials.mjs` 75-82, `shared/vault.ts` 1-40,
  `server/data-format.ts` 1-30, `src/state/store.tsx` 1885-1990,
  `src/lib/team-bulk-settings.ts` 80-163, `src/lib/devices.ts` 60-100,
  186-196, 268-278, `src/components/settings/pages/DevicesPage.tsx`
  85-115, `src/components/devices/DeviceList.tsx` 10-45, `DESIGN.md` 37-66,
  256-276, 308-371, `src/locales/en.json` (only the keys that the UI
  uses).

**Read for the update to `eb9059671`.** All lines at `eb9059671`. The
whole backend diff of `3ef5c5b61e`. Completely: `shared/bot-sandbox.ts`
(45), `server/bot-box/detect.ts` (94),
`server/drivers/claude-background.ts` (52),
`server/routes/update-check.ts` (63). Ranges: `server/bot-box/box.ts`
215-245, 295-548. `server/routes/instances.ts` 150-162.
`server/drivers/codex-identity.ts` 1-50. `server/index.ts` 11536, and the
hunk headers of `git diff -U0 b73c43d5e eb9059671`.
`server/routes/internal-mcp.ts` the diff of `81bd2fee98`, and 165-169.
`docs/bot-box.md` 53-87, 211-226.

**Read for the update to `26a102f16`.** All lines at `26a102f16`. The
whole backend diff of `40d92c8e76`, `884335fc17`, `d9b7054e54`,
`666c8540cc`, `354574410f` and `b058989368`. The change of
`server/request-auth.ts` in `680813cc4b`, `5f7eee71ea`, `f14e7def1e`,
`26f673797c` and `88c94a39eb`. The change of `server/routes/instances.ts`
in `680813cc4b`, `5f7eee71ea` and `5cbdc1c515`. The deletion of
`server/permission-proxy.ts` in `963b643762`. Completely:
`server/lan-share.ts` (150), `server/routes/share-computer.ts` (124),
`server/own-home.ts` (54), `server/claude-sign-in-viewer.ts` (23),
`server/drivers/claude-asks.ts` (161), `server/sending-sessions.ts` (42).
Ranges: `server/request-auth.ts` 80-130, 205-225, 690-830;
`server/sessions.ts` 90-165, 395-450, 555-570; `server/device-links.ts`
15-180; `server/tailnet-listener.ts` 1-75, 185-195;
`server/routes/instances.ts` 160-175, 365-465; `server/index.ts` 776,
859, 12001, 12415-12440, 15017, 15103; `server/drivers/claude.ts`
670-700, 1005-1020; `docs/bot-box.md` 15-45, 280-297. The file
`server/harness-capabilities.ts` has 61 lines at the tag (one more line,
`speech: true`).

**Read for the update to `2bd09a761d`.** All lines at `2bd09a761d`. Read
completely: `server/bot-link/link-state.ts` (90), `server/host/person-names.ts`
(68), `server/tailnet-listener.ts` (260), `server/own-home.ts` (54),
`electron/server-install-plan.mjs` (596), `electron/server-install.mjs`
(227) and `shared/server-setup.ts` (54). Read in part:
`server/routes/bot-link.ts`, `server/bot-link/link.ts`, `protocol.ts`,
`link-peers.ts`, `far-side.ts`, `server/sessions.ts:405-420`, `:545-582`,
`server/routes/cli-login.ts`, `server/request-auth.ts:95-127`,
`:198-226`, `electron/ssh-client.mjs:40-70` and
`electron/own-places.mjs:1-30`, `:160-215`.

## 3. How it works

### 3.1 The listener and loopback binding

1. The main server listens with `server.listen(PORT, listenHost(server))`
   (`server/index.ts:15142`). The log line always prints `127.0.0.1`, also
   when the host is `0.0.0.0` (`:15144`).
2. `listenHost` returns `127.0.0.1` unless `OMB_LAN` is exactly `"1"`
   (`server/lan-address.ts:53-54`).
3. With `OMB_LAN=1` it returns `0.0.0.0`. Each connection where one end is
   not a private address is destroyed at once (`:55-58`). IPv4 only.
4. `openmausbot serve --lan` sets `OMB_LAN` only when the computer has a
   private LAN address (`server/cli.ts:727-730`, `server/cli-reach.ts:27-29`).
5. Other listeners are never loopback:
   - a Unix socket for a tunnel (`OMB_TUNNEL_SOCKET`). Its requests have no
     peer address, so the gate treats them as "proxied" and a session is
     necessary (`server/index.ts:15162-15172`),
   - the tailnet listener (section 3.6),
   - the phone relay, which answers each stream "as a remote request"
     (`server/index.ts:15174`).
6. A LAN peer that sends `Host: 127.0.0.1` is still remote, because the gate
   also reads the TCP peer address (`server/request-auth.ts:201-207`, test
   `request-auth.test.ts:651-665`).

### 3.2 Loopback trust: owner or service

`loopbackTrust` (`server/request-auth.ts:88-111`) takes the first rule that
matches:

1. A Cloud home: `service`. `OMB_LOOPBACK_TRUST` is ignored, with a warning
   (`:91-93`).
2. The desktop app (`OMB_DESKTOP_PARENT=1`): `owner`. The variable is
   ignored, with a warning (`:94-96`).
3. `OMB_LOOPBACK_TRUST` is `owner` or `service`: that value. `owner` on a
   hosted workspace warns: "every bot's shell can change settings and approve
   cards as the owner" (`:97-105`).
4. Any other value that is not empty: `service`. This fails closed. The
   warning removes all characters outside `[\w.-]` and keeps 40 characters,
   so no new line reaches the log (`:106-108`).
5. Not set: `service` on a hosted workspace, `owner` on all other servers
   (`:109-110`).

A hosted workspace is a server where any `OMB_ADMIN_*` variable is set
(`server/enterprise.ts:71-73`).

**The CLI owner token (service trust only).**

1. `openmausbot serve` makes 32 random bytes (43 characters, base64url) only
   when its trust is `service` (`server/cli.ts:718-721`).
2. It writes the token to the stdin of the server, never to the environment,
   because each engine inherits the environment (`server/cli.ts:754-758`,
   comments `server/index.ts:753` and `server/cli.ts:717`).
3. The server reads at most 256 characters and accepts only
   `^[A-Za-z0-9_-]{43}$` (`server/index.ts:755-766`).
4. The token opens only `GET` and `POST /api/auth/pairing`
   (`server/request-auth.ts:730-735`).

**Browsers on this computer.** A request from a browser never gets loopback
trust, also for a read (`server/request-auth.ts:725`). The gate finds a
browser by a `Sec-Fetch-Site` or `Sec-Fetch-Dest` header, or by a WebSocket
upgrade with an `Origin` (`:140-144`). The one exception is a development
server run from source with owner trust and `OMB_DEV_TRUST_LOCAL_BROWSER=1`
(`:146-156`).

### 3.3 The request gate, for each request

`resolveRequestAuth` (`server/request-auth.ts:662-752`). The order is:

1. **Read the credential.** A bearer that starts with `omb_sess_`, then a
   stream ticket (only on `/api/events`), then the session cookie
   (`:668-682`). Other bearers are ignored here. At `54a74441f`,
   `/api/events` also takes a WebSocket upgrade, only with a session
   cookie and a same-origin `Origin` (changed in v0.1.190; see the section
   "Changes up to `54a74441f`").
2. **Check the session**, in this order:
   1. A cookie on a request that is not same-origin: 403 (`:685`).
   2. A bearer for a session that only a browser cookie may use: 401
      (`:687`).
   3. A change by a cookie-only session without proof of the same origin:
      403 (`:688-691`).
   4. A `restricted` reason (link sessions, a Team Cloud move-in): 403
      (`:692-693`).
   5. A missing scope: 403. A route not in `CLIENT_ALLOW` needs `admin`.
      This is default deny (`:694-697`, `:310`). The rows match the
      encoded path, with its percent escapes (see "Changes up to
      `741b0e8684`", part 3). (At `3597bf62b6` a session with an
      installation id of the browser extension is narrowed first, and
      some rows count only for a session with an email. See the section
      "Changes up to `3597bf62b6`", parts 1 and 4.)
   6. Renew the session, except for a stream ticket (`:699`).
3. **A credential that is not valid** gives 401. It never falls back to
   loopback (`:704-708`).
4. **The loopback test.** The request is not "proxied", the `Host` is a
   loopback name, and the `Origin` is absent or a loopback origin
   (`:710-711`). "Proxied" means one of these (`:183-213`):
   - the socket has no peer address (a Unix socket),
   - the peer address is not loopback,
   - one of eight forwarding headers is present (`X-Forwarded-For` and
     others).
5. **The loopback branch**, in this order (`:712-743`):
   1. The phone companion with its relay token: owner scopes, with the
      device id. Any wrong header: 403.
   2. A browser without the desktop header: 401 "this browser is not signed
      in".
   3. The desktop app, a change on a public route, and no desktop header:
      403.
   4. `service` trust: the CLI pairing exception, else 403 for each route
      that is not in `SERVICE_ALLOW`, else the `client` scope only. Between
      the CLI exception and the list, a `GET /api/license` with a licence
      digest goes to its route with the `client` scope
      (`server/request-auth.ts:760-764` at `238f2c67e`; changed in
      v0.1.187).
   5. All others: `owner`, with the scopes `admin` and `client`. A request
      with the desktop token from no browser page also gets the mark
      `desktopMain` (`server/request-auth.ts:771` at `238f2c67e`; changed
      in v0.1.181).
6. **Not loopback:** 403, with a reason: proxied, a foreign `Host` or a
   foreign `Origin` (`:745-751`).

Some `GET` routes count as changes, because they give out a secret or
control: the desktop viewer, a webhook address, the local computer, a
browser stream (`mutatingPublicRoute`, `:630-653`).

**The desktop capability.**

1. Electron makes one desktop token and one companion token at each start
   (`electron/main.mjs:295-297`).
2. The server starts with an empty token, and an empty token matches
   nothing. So each change is refused until the token arrives
   (`server/index.ts:768-769`, test `request-auth.test.ts:905`).
3. Electron sends the token over the private port of the utility process,
   not over HTTP (`electron/main.mjs:1076-1086`, `server/index.ts:1440-1451`).
4. The window never holds the token. Chromium adds the header below
   JavaScript, only for `127.0.0.1` on the server port, on `http` and `ws`
   (`electron/server-session.mjs:34-49`). Other Electron sessions cannot
   reach the server port (`:45-48`).
5. While the desktop capability is in force, `service` trust is ignored
   (`server/request-auth.ts:613`, test `:790-793`).

### 3.4 The service routes

`SERVICE_ALLOW` has 17 rules (`server/request-auth.ts:40-58`). At
`238f2c67e` it still has the same 17 rules (`:43-61`), but one more request
passes `service` trust outside it: the licence-state read of the vendor
connector (section "Changes up to `238f2c67e`"; changed in v0.1.187).

| Method | Path | Note in the code |
|---|---|---|
| GET | `/api/health`, `/api/health/engines` | engines: a count for `deploy/update.sh`. At `eb9059671` it is 0, with `sandbox: "refusing"`, while the box refuses: with `required`, or in the server image after `start-failed` (`server/routes/instances.ts:157`, `server/bot-box/box.ts:450`, changed in v0.1.193) |
| GET | `/api/auth/session`, `/api/edition`, `/api/brand` | |
| GET | `/api/seats` | a number for the connector on the same server |
| GET | `/api/bots`, `/api/threads/:id/messages`, `/api/attachments/:name` | |
| POST | `/api/bots/:id/tasks` | open a thread |
| POST | `/api/bots/:id/messages/guarded` | the guarded send |
| GET | `/api/bots/:id/requests/:id` | |
| POST | `/api/bots/:id/requests/:id/interrupt` | |
| DELETE | `/api/bots/:id/queue/:id` | |
| POST | `/api/threads/:id/respond` | "decline only: see the handler" |
| all | `/api/internal/*` | the handler checks the capability |
| POST | `/api/testing/internal-capability` | "exists only with its private key" |

The method is upper-cased, and the query string is not part of the check
(`:60-63`). The test list `SERVICE_CALLS` holds "every call the deployed
cloud Slack worker makes" (`request-auth.test.ts:722-740`).

**The open risk, in the code** (`server/request-auth.ts:33-39`): a bot's
shell is a loopback caller too. So it can do all that the Slack worker does:

1. Post into any thread through the guarded route, also an existing
   Full-access thread. The handler checks only that the caller's
   `expectedApprovalMode` equals the level of the thread
   (`server/routes/bot-messages.ts:315-338`). The caller can read the level
   from `GET /api/bots`, which is a service route.
2. Open a new Full-access thread while the shared Full-access policy is on.
   `server/routes/tasks.ts:204-207` admits any loopback caller and does not
   exclude `service` trust.
3. Stop a request, delete a queued line and decline a card.

It cannot approve a card (`server/index.ts:1046-1051`) or reach an admin
route. The planned fix is "a relay token only the Slack worker holds"
(`server/request-auth.ts:38-39`, `SECURITY.md:24-27`).

**The documents do not agree on the list.** `docs/self-hosting.md:1077` and
`docs/verification/shared-workspace-trust.md:16-21` give two different lists,
and neither one equals the code. Use the code list above.

### 3.5 Per-turn capabilities

1. A record `InternalCapability` holds the bot, the thread, a generation
   (one turn), a depth, a kind (one of 10: agents, connectors, computer,
   browser, hooks, phone, data, email, device, lent) and counters
   (`server/index.ts:1574-1606`). The comment: "caller fields are
   assertions, never authority" (`:1573`).
2. The server mints a capability only for the active generation of the
   thread. Else it throws (`:1667-1670`).
3. The bearer is 48 hex characters. It stays the same for one thread and one
   kind across turns, so a warm engine keeps it. The exception is `perTurn`:
   an engine whose machine can stop between turns gets a new bearer at each
   turn (`:1667-1681`). The depth, the hand-off and
   skill authoring come from the record of the turn at each call
   (`:1649-1665`, `server/engine-prestart.ts:21-29`).
4. The check compares the full header in constant time. It deletes each
   record that is no longer active (`:1748-1759`). A record is active only
   while the active generation of the thread equals its generation, and the
   bindings of its computer still hold (`:1761-1784`).
5. The server revokes the records at a new turn, when the engine reports the
   end of the turn, when the thread ends and at shutdown (`:1695-1743`).
6. Before each side effect, the handler checks again that the turn is
   active. "Authorization at header time is not a lease" (`:12780-12795`).
7. The kind must match the route family. Query fields such as `botId` or
   `fromThreadId` that name another bot or thread give 403. This stops "a
   Full bot reusing its token to impersonate a peer" (`:12757-12784`).
8. Limits: 10 attached files, 3 room posts, 4 new bots, depth 1, and 30 days
   for an orphan record (`:1607-1611`, `:1768-1769`).

### 3.6 Sessions, pairing and terminal sign-in

**A session** (`server/sessions.ts`):

1. The token is `omb_sess_` plus 32 random bytes. The file keeps only its
   SHA-256, and the compare is in constant time (`:145`, `:153-157`, `:484`).
2. The file is `sessions.json` in the data folder, mode `0600` in a `0700`
   folder, written atomically (`server/index.ts:675`, `sessions.ts:262`,
   `:296-298`).
3. Before the server loads the file, it writes a marker `.open`. If the
   marker is already there (an unclean stop), the server drops the email,
   portal and account sessions, and keeps the paired devices (`:259-282`). If
   it cannot write the marker, it refuses to start the store (`:266-268`).
4. A session lasts 30 days (`OMB_SESSION_TTL_DAYS`). Renewal never passes
   180 days from creation (`OMB_SESSION_MAX_DAYS`). A session renews only
   when half its term or less is left (`:28-37`, `:690-704`).
5. The server revokes an email session when its membership no longer gives
   each scope, or when the check of the membership fails. This fails closed
   (`:641-671`).

**Pairing:**

1. An owner or an admin opens a code with `POST /api/auth/pairing`
   (`server/index.ts:12618-12650`). (At `3597bf62b6` the route body is
   `server/routes/pairing-code.ts`, called at `server/index.ts:12599`. A
   code can also carry the installation id of the browser extension. See
   the section "Changes up to `3597bf62b6`", part 1.) The code has 12 symbols (60 bits). A link
   credential is `omb_pair_` plus 32 bytes. Both are kept only as hashes
   (`sessions.ts:160-176`, `:380-381`).
2. A code lives 10 minutes by default, up to 24 hours on request, and works
   one time (`:25-26`, `:481`).
3. Five wrong codes in 5 minutes lock that source for 5 minutes (`:47`). A
   loopback source is never locked. Its fifth wrong code deletes all open
   codes (`:53-56`, `:449-455`).
4. The pair route needs a JSON body, so a form on another site cannot send
   it (`server/index.ts:12467-12470`).
5. A pairing link never uses a loopback address (`server/pairing-base.ts:21-32`).

**`openmausbot login`** (terminal sign-in, `server/routes/cli-login.ts`):

1. The terminal makes a secret and sends only its SHA-256
   (`server/headless/login.ts:79-81`).
2. `POST /api/auth/cli-login` needs no session and grants nothing. It refuses
   a web page (403), a hosted workspace (403) and a loopback caller under
   `service` trust (403). At most 5 requests wait, and 2 from one source
   (`cli-login.ts:89-120`).
3. The answer is an id and a matching code `ABCD-EFGH`, never a token.
4. The desktop window of an owner or an admin shows a card with the code.
   The person presses Allow only if the terminal shows the same code
   (`src/components/CliLoginCard.tsx`).
5. Allow opens a pairing and redeems it at once, so the rules of pairing
   apply (`cli-login.ts:152-169`).
6. The terminal polls with its secret. A wrong secret gets the same 404 as an
   unknown id. The session goes out one time, then the request is deleted
   (`:122-137`).
7. A request ends after 10 minutes. An allowed session that nobody collects
   in 2 minutes is revoked (`:15-17`, `:72-83`).
8. On a loopback server with owner trust, the terminal does not need the
   card: it opens and redeems a pairing itself (`login.ts:71-76`).

**Where the terminal keeps its session** (`server/headless/saved-servers.ts`):
on macOS in the Keychain, through `security -i` with the command on stdin,
so the token is not in the process list (`:50-51`, `:154`). Else in a `0600`
file in a `0700` folder (`:153-163`). The token goes only to the exact
origin where it was made (`:176-191`). `SECURITY.md:32-34` says that a bot
with Full access can read it, "like any of their files".

**The tailnet listener** (`server/tailnet-listener.ts`): it binds only to
Tailscale addresses, drops each peer outside the Tailscale range, and
answers 421 to a wrong `Host` (`:62-66`, `:104-113`, `:131`). Commit
`f4d0ecc05` made the address rule stricter (section 3.10). `apply()` does not
check its configuration itself (`:185-189`). Only `receive()` and `start()`
check it. At `fa1a92378`, with `OMB_LAN=1`, a tailnet IPv4 address of this
computer has no listener of its own. The main listener takes its peers, with
the LAN rule and with no 421 check (`server/tailnet-listener.ts:149-178`,
`:110-117`; changed after v0.1.187). The section "Changes up to `fa1a92378`"
has the flow. A tailnet IPv6 address still binds its own listener
(`server/tailnet-lan.test.ts:68-79`). Since v0.1.196, a share that `tailscale
serve` fronts on a port other than 443 also binds these listeners, when the
desktop asks for it (`server/tailnet-listener.ts:55`, `:174` at `2bd09a761d`;
see "Changes up to `2bd09a761d`").

### 3.7 Hosted sign-in fails closed, and the edition seam

1. A partial hosted configuration still counts as hosted. It turns off the
   pairing and email sign-in, but it never becomes ready
   (`server/enterprise.ts:71-88`).
2. On a hosted workspace, `POST` to the pairing and email routes gives 403
   "Sign in through the workspace portal." (`server/index.ts:12429-12432`).
3. Without the closed access layer, the hosted routes, `/pair` and `/` give
   503 (`:12433-12437`). Each session request gets 503
   (`:12558-12563`).
4. `createWorkspaceAccess` "must refuse hosted access, never fall back to
   email or QR" (`server/enterprise.ts:107-111`).
5. The test "fails closed if a configured deployment loses its enterprise
   hook" shows 503 on all these routes, and shows that a loopback caller
   still gets `kind: "loopback"` (`server/hosted-access.test.ts:258-269`).
6. Where it does not fully close: a loopback caller keeps access with no
   portal. Under the default `service` trust it has only the service routes,
   with the open risk of section 3.4.
7. **The edition.** The default is `{edition: "oss", features: []}`
   (`server/enterprise.ts:52`). `loadEnterpriseLayer` never throws. Any
   failure gives `oss` with a notice (`:122-155`). It runs before the server
   takes requests (`server/index.ts:15071-15072`). `GET /api/edition`
   returns it (`server/routes/status.ts:110-114`). The open code asks
   `entitled("admin")`: for hosted readiness, workspace access, shared Full
   access and the hosted Slack routes (`server/index.ts:748`, `:11945`,
   `:12421`). It also asks `entitled("billing")` for the billing prices
   (`server/index.ts:1339`). That gate was already there at `ed8cb7278`, and
   the first reading missed it.
8. **The licence.** At `ed8cb7278` only `OMB_LICENSE_KEY` gave a licence.
   A server install now also reads `<data>/license.key` and its own copy
   `license.last-good`, reads them again while it runs, and keeps a licence
   for 14 days of grace after it expires (`server/enterprise.ts:49-52`,
   `:238-291`, `server/license-source.ts:23-41` at `238f2c67e`; changed in
   v0.1.186). `GET /api/license` gives the state to the owner or an admin,
   and six fields to the connector that shows a digest of an accepted
   licence (`server/routes/license.ts:48-60`; changed in v0.1.187). The
   section "Changes up to `238f2c67e`" has the flow.

### 3.8 Secrets: the credentials file and the Vault

The general path of a key is in [`write-only-secrets.md`](write-only-secrets.md)
sections 3.8 and 3.9. This section adds only the new facts.

**`credentials.bin`.**

1. The write refuses when the store could not be read at this start, so that
   it does not drop keys it did not read (`electron/main.mjs:386-389`).
2. The write refuses when `safeStorage.isAsyncEncryptionAvailable()` is
   false (`:390-392`). It does not check the Linux `basic_text` back end.
   The Cloud store and the organization store do check it (`:797`,
   `:881-886`). `docs/cli-onboarding.md:82` says that a Linux desktop with no
   secret store "gets only Electron's fixed-key obfuscation".
3. The keys go to the server as environment variables of the forked process.
   The argument list is empty (`electron/main.mjs:1111-1137`).
4. The server removes these names before it starts most engines
   (`server/credential-env.ts:57-60`). Three places remove only the
   control-plane names: `server/engine-standalone.ts:624`,
   `server/engine-updates.ts:211` and `server/drivers/chat-mcp-tools.ts:144`.

**The Vault.**

1. Files: `logins.json.enc` and `member-secrets.json.enc`
   (`server/vault-store.ts:18-22`).
2. The key is 32 random bytes in hex, in the file `logins-key`, mode `0600`,
   in the same data folder. It is plain text (`:206-217`). So each reader of
   the data folder can open the Vault. A bot shell runs as the same user.
   At `fa1a92378` the doctor sets `0600` again on the key and the two
   sealed files when others can read them. It does this on the first start
   of each version
   (`server/doctor/checks/secret-modes.ts:13`, `server/doctor/start.ts:57-62`;
   changed after v0.1.187). The key is still plain text beside the Vault.
3. The cipher is AES-256-GCM with the SHA-256 of the key, a random 12-byte
   nonce, and the format nonce, cipher text, tag (`server/browser-sites.ts:56-72`).
4. There is no lock and no unlock.
5. **An unreadable Vault is replaced.** A missing or wrong key, or data that
   does not parse, gives one warning and an empty Vault: "it will be replaced
   on the next save" (`server/vault-store.ts:228-233`). The next write
   replaces the file with no backup (`:255-266`). At `fa1a92378` the store
   keeps the file instead. The warning says "nothing is written over it
   until it is repaired" (`server/vault-store.ts:234`). Each write throws
   while the store cannot open the file (`:265-267`). The next read tries
   the file again (`:242`) (changed after v0.1.187).
6. **The grant is in the sealed file.** The right of an MCP server to read
   an item (`mcpKeys`) is in the encrypted file, not in `config.json`
   (`:83-85`). So a `vault:` pointer that a person or a program writes into
   `config.json` reads nothing (`server/vault/mcp-keys.ts:55`).
7. A bot that types a `vault:` value itself gets 400
   (`server/routes/internal-mcp.ts:166-167`).
8. Only MCP servers resolve `vault:` pointers, when the server starts the MCP
   server, tests it, calls it or builds a turn (`server/vault/mcp-keys.ts:94-106`).
   The environment of an engine is never resolved. A missing item or a
   refused bot turns that one MCP server off with a reason. The turn
   continues (`server/host/mcp-servers-host.ts:110-152`).
9. Limits: a stored value up to 65,536 bytes. A new value up to 64 KiB on
   data format 2, else 4,096 bytes (`server/vault/value-limits.ts:4-8`).
10. A card secret given as a file is plain text, `0600`, in
    `.openmausbot-secrets/`, and is deleted after 24 hours
    (`server/secret-vault.ts:111-149`).

**The person's own engine setup.** This is the changelog problem "The
person's own engine config reaches the bots".

- The Claude driver starts from the whole server environment, and sets
  `CLAUDE_CONFIG_DIR` only when the instance gives one
  (`server/drivers/claude.ts:119-121`). We did not check what the Claude
  CLI reads when the variable is not set. The release v0.1.104 says that the
  personal `CLAUDE.md` "no longer reaches bots that run isolated". This
  research did not check which bots run isolated.
- `OMB_CLAUDE_INHERIT_USER_CONFIG=1` loads the whole Claude Code setup of the
  person, with a warning (`server/drivers/claude.ts:139-150`). At
  `eb9059671` a background Claude call on a self-hosted box ignores it and
  is always isolated (`server/drivers/claude-background.ts:31-39`,
  `claude.ts:1784`). A turn still follows it (changed in v0.1.193).
- A Codex turn on the person's own sign-in links in their login,
  `config.toml`, skills, plugins and MCP sign-ins
  (`server/drivers/codex-shared-home.ts:1-5`).
- The ACP core copies all of `process.env` and deletes the keys that are not
  allowed (`server/drivers/acp/core.ts:341-349`).

### 3.9 Full access, the broker and the safety floor

**Defaults.**

1. A new bot or thread is at Full: `DEFAULT_APPROVAL_MODE = "full"`
   (`packages/phone-protocol/src/approval-mode.ts:75`). Commit `593fd1c5a`
   (2026-10-14) changed the default from Ask to Full, and removed the list of
   engines that could use Full.
2. A value that is not valid fails closed to Ask. The old `autoApprove` bit
   gives Auto, never Full (`:87-102`).
3. A hosted workspace starts at Ask (`server/index.ts:750`). It refuses Full
   at bot creation and in a bot change (`server/routes/bots-create.ts:138`,
   `server/routes/bot-patch.ts:549-552`).
4. A new task with Full needs a loopback caller and the shared Full-access
   policy, on each server (`server/routes/tasks.ts:201-207`). That policy needs
   `OMB_SHARED_WORKSPACE_FULL_ACCESS=1`, a full hosted configuration with
   portal membership, the access layer and the `admin` entitlement. The
   desktop app can never turn it on (`server/enterprise.ts:101-105`,
   `server/index.ts:747-748`).

**A permission request (Claude engine).**

Changed in v0.1.195: the socket and `server/permission-proxy.ts` are gone.
The asks come through the SDK callback `canUseTool` in the server process.
Item 8 of the section "Changes up to `26a102f16`" has the new flow. The
steps below are the flow up to v0.1.194.

1. The Claude CLI calls the MCP tool of `server/permission-proxy.ts`. The
   proxy sends `{t: "ask", id, tool, input}` on a local socket
   (`permission-proxy.ts:212`, `:224`).
2. If the broker is not there, the proxy denies with advice to the bot. It
   fails closed (`:30-37`, `:74-81`).
3. The broker accepts only `ask` messages. It denies a second ask with the
   same id. An ask after the turn gets a system reply and never becomes a
   card. A permission ask is denied after 15 minutes. A question has no time
   limit (`server/drivers/claude.ts:441-593`).
4. The server computes a verdict with `autoVerdict` and the safety floor
   (`server/index.ts:6466-6472`).
5. If the verdict approves, the floor can still deny. Then the server sends
   `allow`. The approval row is written only after the engine accepts
   (`:6505-6532`).
6. Else the server shows a card (`:6539-6585`).

**What Full approves** (`server/auto-approve.ts:94-123`):

1. A question (`AskUserQuestion`, `ask_user`) is never answered, at any
   level (`:63-65`, `:108-110`). One exception was already there at
   `ed8cb7278` (since v0.1.136), and the first reading missed it: at Full, a
   question in handed-on work that a person started gets the reply "Not
   asked: at this level nobody is interrupted. Take the sensible default
   yourself, …" and no card. It is an order to the bot to choose, not an
   answer of the person. A question that only the person can answer, work
   from an outside event and work in a private chat still get a card
   (`server/host/question-routing.ts:60-69`, `server/index.ts:6444-6445` at
   `238f2c67e`). The research files `approval-levels.md` and
   `question-cards.md` cover it. Before `64bdbcdf4`, the guard missed a
   question behind an MCP server name that holds `_`: Full approved
   `mcp__my_agent__ask_user` with no card. At `fa1a92378` the guard sees it
   (`server/auto-approve.ts:73-75`, `:113-115`, test
   `server/auto-approve.test.ts:231-234`). A server name that holds `__`
   still hides the tool (changed after v0.1.187).
2. At Full, each other request is approved, also a request to widen the
   sandbox and an outbound tool such as "send email" (`:111-112`, test
   `auto-approve.test.ts:36-41`, `:62-68`).
3. A turn that a guest started is forced to Ask, and the saved grants of the
   owner do not apply to it (`server/index.ts:6446-6459`). A turn of the Bot
   API is forced to Ask in the same way (`botApiThread`, already there at
   `ed8cb7278`). A turn of work from the far side of a bot link has its own
   capped level, no saved grant and never a card
   (`server/index.ts:6439-6443` at `238f2c67e`; changed in v0.1.181).
4. `request_credential` always opens a secret card for a value that the
   Vault does not have yet (`server/secret-requests.e2e.test.ts:161-168`).

**Full access conflicts with `SECURITY.md`.** `SECURITY.md:45-48` says that
Full access "must never answer questions or silently broaden product-level
confirmations such as credentials, routines, skills, or peer communication".
The tests show this behaviour:

- On a Full thread, profile changes, routines, skills and team setup apply
  with no card. Their rows say `auto-approved:full-access`
  (`server/full-access-workflows.e2e.test.ts:143-178`).
- On an Ask thread, the same actions also apply at once, as receipts with
  Undo (`:213-236`).
- The Full level of a Chief of Staff goes to the thread of a teammate that
  it gives work to (`:198-211`, `server/auto-approve.ts:42-61`).
- `docs/approval-levels.md:79` says that these actions "apply without a
  second approval", and that peer-review prompts are skipped.

Two comments in the code also disagree. `server/auto-approve.ts:111` says
that a bot change "consent-gates" the start of Full.
`server/routes/bot-patch.ts:539-540` says that Full "applies from any client
that can reach this API".

**The broker socket.** Gone in v0.1.195 (`8b015a5728`). At `68e42e6e61`
no file of `server/` names `brokerSocketPath` or `permission-proxy`. The
asks of Claude come in the process, through the callback `canUseTool` of
the SDK (`server/drivers/claude-asks.ts`). A `perm-*.sock` name is left
only in the backup filter (`server/workspace-backup.ts:108`) and in a test.
The four items below are history (at an older commit):

1. On Unix it is `DATA_DIR/perm-<tag>.sock`. On Windows it is a named pipe
   in the global namespace (`server/procs.ts:729-735`).
2. After the bind, the server sets mode `0600`. If that fails, the bind
   fails (`server/drivers/claude.ts:529-542`). If no path binds, the broker
   throws (`:562-563`).
3. The broker does not check who connects: no token and no peer check. A
   Windows pipe gets no access list (`server/procs.ts:732`).
4. The bot box mounts the socket for reading and writing
   (`server/drivers/claude.ts:1297`). So a process of the same user can send
   asks. It cannot answer them, because answers come only from the server
   (`:571-577`).

**The safety floor** (`server/safety-floor.ts`, `server/safety-floor-gate.ts`):

1. It is off by default. `safetyFloor.enabled` or `OMB_SAFETY_FLOOR=1` turns
   it on (`safety-floor-gate.ts:14-17`).
2. It does nothing on Windows. It shows a warning one time (`:25-39`).
3. It acts only before an automatic approval, never on an answer of the
   person (`:1-2`).
4. It never sees a command when the engine runs in its own no-ask mode, for
   example Claude `bypassPermissions` or Codex `never` (`:3-4`). Claude and
   Codex use these modes at Full (`server/full-access-default.e2e.test.ts:73-78`).
5. The list: a recursive delete of the root, the home folder or a system
   folder, disk format, a write to a disk device, a fork bomb
   (`safety-floor.ts:5-32`).
6. A command that it cannot read to the end is never "clear". Then it asks
   with a card, or refuses where no card exists (`safety-floor.ts:3`,
   `:699`, `safety-floor-gate.ts:97-100`).

**Who may answer a card** (`server/index.ts:1046-1061`): a loopback caller
with `service` trust may only decline. On a shared workspace a session must
be an admin, the person who started the thread or the person who asked.

### 3.10 What changed since the earlier research files

Earlier files read commits `3aec210` and `d6660e2d7`. The diff to `ed8cb7278`
on the files that they cite:

1. `server/routes/config.ts`: a request from a paired phone can change only
   API keys (`:142-145`). (At `3597bf62b6` the phone of the owner may also
   name the `https` address of an OpenAI-compatible server with its key,
   set up engines, and set the approval level of a bot. See the section
   "Changes up to `3597bf62b6`", part 3.) (Changed in v0.1.193: also the owner's profile
   photo, and nothing else, `server/routes/config.ts:130-137`, `:161-162`
   at `eb9059671`, commit `564862dfad`.) A phone's key goes into
   `config.json` as plain
   text, not into `credentials.bin`, because only the desktop's own save puts
   it in the encrypted store (`:574-575`). This changes step 4 of section 3.8
   in `write-only-secrets.md`.
2. `electron/main.mjs`: the IPC handler `credential:set` is now
   `serveCredentialSaves`, with a saver for phone keys (`:2748`).
   `write-only-secrets.md` cites `:2734-2742` for this path.
3. `server/request-auth.ts`: commit `b9793be88` adds `fromPairedDevice`.
   Before it, the standalone companion sent a phone as the loopback owner,
   so the phone could change any setting.
4. `server/drivers/acp/core.ts`: the copy of the environment moved to
   `:341-349`. The behaviour is the same.

These cited files have no diff from either old commit: `shared/redact.ts`,
`server/credential-env.ts`, `server/secret-vault.ts`,
`server/host/secret-cards.ts`, `server/vault/mcp-keys.ts`,
`server/routes/internal-mcp.ts`, `server/auto-approve.ts`,
`server/safety-floor-gate.ts`, `SECURITY.md`, `electron/secure-credentials.mjs`
and `electron/workspace-credentials.mjs`. `server/drivers/codex.ts` changed,
but its environment code that changelog §7 cites (`:225-236`) still copies
the environment and removes names.

Other changes to security rules, found in the git history:

| Commit | Change | Kind |
|---|---|---|
| `593fd1c5a` (2026-10-14) | New bots start at Full, not Ask | reversal |
| `ec5693ceb` | Removes `OMB_SESSION_IDLE_DAYS`: no session ends because it was not used | removal |
| `d818c28aa` | A pairing code lives 10 minutes, not 5. A stricter lockout for pairing | looser and stricter |
| `c831e5d3f` | Pairing codes up to one day. Access tokens that do not renew | looser |
| `f4d0ecc05` | The tailnet listener binds only to Tailscale addresses | stricter |
| `f7aa43623` | An MCP key from a card goes into `config.json` as a `vault:` pointer, not the value | stricter |
| `3e27620b9` | `SECURITY.md` makes Full access an exception to "a broker bypass is a vulnerability" | rule change |
| `2e7f59ca8` (2026-09-23) | `SECURITY.md` names the Slack-worker gap | document |

## 4. The data

| Data | Where | Form | Evidence |
|---|---|---|---|
| Sessions | `<data>/sessions.json` | `{version: 1, sessions: [...]}`. Each session has `id`, `tokenHash` (64 hex), `label`, `scopes`, `createdAt`, `lastSeenAt`, `expiresAt`, and some optional fields. (At `3597bf62b6` a session can also have `installation`, and the file has `ended` and `removedInstallations`. See the section "Changes up to `3597bf62b6`", part 1.) | `server/sessions.ts:64-94` |
| Session fields of "share this computer" (new in v0.1.195) | `<data>/sessions.json` | `homeAddress` (at most 64 characters), `audience` (`own` or `guest`), `pairedAgainAt` | `server/sessions.ts:97-103` (at `26a102f16`) |
| Open pairings, stream tickets, lockout counters | memory | lost at a restart | `server/sessions.ts:240-244` |
| Terminal sign-in requests | memory | `{id, code, verifierHash, state, expiresAt, ...}` | `server/routes/cli-login.ts:70` |
| Terminal session | Keychain `openmausbot-cli`, or `~/.config/openmausbot/sessions/<name>` (`0600`) | the token | `server/headless/saved-servers.ts:35`, `:153-163` |
| Per-turn capabilities | memory | `InternalCapability` | `server/index.ts:1574-1606` |
| Desktop token | memory of Electron and of the server | 43 characters | `electron/main.mjs:295` |
| CLI owner token | memory, from stdin | 43 characters | `server/index.ts:755-766` |
| Provider keys (desktop) | `<userData>/credentials.bin` | encrypted by `safeStorage` | `electron/main.mjs:364`, `:385-397` |
| Provider keys (server, CLI, phone) | `config.json` | plain text, `0600` on Unix | `SECURITY.md:35-40`, `server/routes/config.ts:574-575` |
| Vault | `<data>/logins.json.enc`, `member-secrets.json.enc` | AES-256-GCM | `server/vault-store.ts:18-22`, `:70-94` |
| Vault key | `<data>/logins-key` | plain hex, `0600`. The doctor repairs the mode (changed after v0.1.187) | `server/vault-store.ts:206-217`; `server/doctor/checks/secret-modes.ts:13` (at `fa1a92378`) |
| MCP key from a card | `config.json` `mcpServers.*.env`, `.headers`, `.oauth.clientSecret` | `vault:<uuid>` | `server/vault/mcp-keys.ts:11-12` |
| MCP grants | inside the Vault (`mcpKeys`) | item ids for each server | `server/vault-store.ts:83-85` |
| A secret reference | memory, one hour, one use | `secret-ref:<32 hex>` | `server/secret-vault.ts:20`, `:103-109` |
| A secret as a file | `.openmausbot-secrets/<thread>/<card>` | plain text, `0600`, 24 hours | `server/secret-vault.ts:111-149` |
| Approval level | the bot record and the thread record | `ask`, `edits`, `auto`, `full`, `custom` | `packages/phone-protocol/src/approval-mode.ts:5` |
| Edition | memory | `{edition: "oss" or "enterprise", features: [...]}` | `server/enterprise.ts:52` |
| Licence (changed in v0.1.186) | `<data>/license.key`, written by a person or by the connector with `umask 077` | `omb1.` and two base64url parts, at most 64 KiB read | `server/license-source.ts:13`, `:21`, `:54-86`; `connector/src/customer-run.ts:373` (at `238f2c67e`) |
| Last accepted licence (changed in v0.1.186) | `<data>/license.last-good` | the licence, `0600`, written by a rename | `server/license-source.ts:14`, `:88-101` (at `238f2c67e`) |
| Licence in force and accepted digests (changed in v0.1.187) | memory | the source, the layer claims, the digest of each accepted licence | `server/enterprise.ts:70-75` (at `238f2c67e`) |
| Git credential secrets (changed in v0.1.180) | memory | at most 2,000 secrets, each for one bot process, 24 hours at most | `server/github/git-credential.ts:13-18` (at `238f2c67e`) |

**Wire shapes.**

- `GET /api/auth/session` returns one of `loopback` (with `trust: "service"`
  when that applies), `session`, `unauthenticated` or `unreachable`
  (`src/lib/session.ts:17-21`, `:46-77`).
- `POST /api/auth/cli-login` returns `{id, code, expiresAt, intervalMs}`
  (`server/routes/cli-login.ts:119`). The list for the card has no verifier
  and no token (`shared/cli-login.ts:4-16`).
- `GET /api/vault` returns names, sources and the bots that may use each
  item, never a value (`src/lib/vault.ts:6-19`).
- `GET /api/edition` gives the full status to an admin, and only
  `{edition, features}` to others (`server/enterprise.ts:191-194`).

## 5. The UI

**The design rule.** `DESIGN.md:57-59`: "No new asks. No new permission asks,
approval cards, confirm dialogs, nags or waits that interrupt the person, and
no default below Full access. A bot gets on with the work; a change that needs
undoing gets Undo."

**Approval level** (`src/components/ApprovalModeSelector.tsx`,
`src/components/bot-settings/PermissionsSection.tsx`):

- Five levels: "Ask for approval", "Auto-accept edits", "Approve for me",
  "Full access" and "Custom (config.toml)". Full has the ShieldAlert icon
  and the text "Full computer access (elevated risk)"
  (`src/lib/approval-mode-options.ts:17-21`).
- There is no confirmation before Full. Full applies at once to all threads
  of the bot (`PermissionsSection.tsx:57`). The only confirmation is for Auto
  on a bot that controls this computer: "Allow Auto mode on this computer?"
  (`:53-56`).
- "Set for all bots" (`src/components/TeamSettingsDialog.tsx`) also applies
  Full to each bot with no confirmation. It shows a preview and a result for
  each bot.
- In the desktop app, Full and Custom go to the server over IPC, not over
  HTTP: "Custom authority never goes over the bot-accessible HTTP API"
  (`src/state/store.tsx:1896`).

**The terminal sign-in card** (`src/components/CliLoginCard.tsx`):

- Only an owner or an admin sees it. It is above all other dialogs.
- Title: "A terminal wants to control {app}". The code shows in a large
  monospace font. Then: "Allow it only if your terminal shows this same
  code." The scope shows as "Full control" or "Chat only".
- Buttons: Allow and Deny. To close the card is to deny.

**The pairing page** (`src/pair/PairPage.tsx`, `src/main.tsx`):

- A loopback session with `service` trust gets the full pairing page, not a
  banner: "This server does not treat this computer as its owner. Sign in or
  pair this browser to continue." (`src/main.tsx:71-75`).
- Fields: "Pairing code" (`XXXX-XXXX-XXXX`) and "This device". Over plain
  HTTP to a public host: "This connection isn't encrypted." At
  `54a74441f` the link "Open in the app" shows only on a phone or a tablet
  (`src/pair/PairPage.tsx:281`; changed in v0.1.190).
- The page removes the code and the sign-in credential from the address bar
  and the history before it renders (`src/lib/session.ts:95-108`).

**Devices** (`src/components/settings/pages/DevicesPage.tsx`,
`src/components/PairedPhones.tsx`): a list of signed-in devices with
"Remove". Remove has no confirmation and acts at once. At `238f2c67e` one
Devices page lists each device: places, phones, phone apps and sessions.
Remove of a phone removes its pairing and its app together. Remove still
has no confirmation (`src/components/settings/pages/DevicesPage.tsx:210-221`;
changed in v0.1.181).

**The licence card** (`src/components/LicenceCard.tsx`,
`src/lib/licence-state.ts`; changed in v0.1.187): only admins of a server
that reads licence files see it, and only when the server has, or had, a
licence, or the connector reads it (`licence-state.ts:31-44`). It is read
only. It shows the plan and where the licence came from, the seats used, the
expiry or the renewal, the grace left, and a command to paste a licence
(`LicenceCard.tsx:60-81`). A seat banner shows on each Settings page while
more people can sign in than the plan has seats (`:89-100`).

**The Vault** (`src/components/VaultSettings.tsx`):

- Only an owner or an admin sees it: "Only an admin of this installation can
  see and change the Vault." A Team Cloud member sees only their own secrets.
- There is no lock and no unlock.
- A row shows a name, a source and the bots that may use it, never a value.
  A value can only be replaced.
- Delete needs two clicks. The second label is "Delete for good". After a
  delete, a warning names the MCP servers that lost their key.
- States: "Loading the Vault…", "Nothing saved yet.", "Could not load the
  Vault."

**The secret card** (`src/components/SecretRequestCard.tsx`): a password
field and "Save securely". The value goes to the server or to the desktop
store, never into the chat. The footer says where the value goes, for
example "Saved to a private file your bot's commands can read for 24 hours,
then deleted." A card can offer "Use a saved one" with names only
(`src/components/VaultChoices.tsx`).

## 6. The tests

| Test file | What it guarantees |
|---|---|
| `server/request-auth.test.ts` | The loopback host and origin rules. Default deny of scopes. A dead credential never falls back to loopback. A proxy header is never loopback. A LAN peer is never the owner. A Unix socket is remote. Under `service`, each Slack-worker call passes and each admin call gets 403. The desktop capability is necessary for changes, and an empty token matches nothing. A browser is never the owner. Under `service`, only `GET /api/license` with a 64-hex digest passes to the licence route, and a wrong method, path, value or a forwarding header gets 403 (changed in v0.1.187). |
| `server/request-auth.e2e.test.ts` | On a real server, a browser gets 401 on reads and changes, and a program on loopback gets 200. |
| `server/sessions.test.ts` | Only hashes on disk, mode `0600`. Codes are single use and expire. The lockout numbers. Expiry, renewal and the 180-day limit. Membership checks fail closed. An unclean restart drops account sessions. |
| `server/routes/cli-login.test.ts`, `server/cli-login.e2e.test.ts` | No token at start. A wrong verifier looks like an unknown id. One collection only. An uncollected session is revoked. Non-admins cannot list or allow. A cross-site start gets 403. |
| `server/tailnet-listener.test.ts` | Only Tailscale peers and the exact host. Configurations that are not valid are refused. |
| `server/tailnet-lan.test.ts` (new after v0.1.187) | With the main listener on `0.0.0.0`, the share opens no own listener on a tailnet IPv4 address and reports it as listening. IPv6 still binds alone and answers 421 to a wrong `Host`. A port that another listener holds gives `EADDRINUSE`. An address that is not on this computer is not reported (`:43-103` at `fa1a92378`). |
| `server/hosted-access.test.ts` | Hosted sign-in fails closed without the layer, during an outage and with a bad license. Pairing and email are off. A demoted member loses scopes. A revoked stream closes in 15 s, and at `54a74441f` a revoked event socket too (`:207-225`; changed in v0.1.190). Hosted readiness stops when the licence grace ends while the server runs (`:330-340` at `238f2c67e`, `:335-345` at `54a74441f`). |
| `server/remote-sessions.test.ts` (the event socket, changed in v0.1.190) | Only a paired browser with a cookie and a same-origin `Origin` gets the event socket. A message from the client closes it (`:132-154` at `54a74441f`). |
| `server/vault-store.test.ts` | Mode `0600` on the key and the files. No plain text on disk. An unreadable Vault reads as empty. Grants are in the sealed file. A save over a file that the store could not open throws, and the file stays (`:75-93` at `fa1a92378`, changed after v0.1.187). |
| `server/vault/mcp-keys.test.ts` | Only a granted item resolves. A pointer that a person typed into `config.json` reads nothing. A header value with a line break is refused. |
| `server/routes/vault.test.ts` | No answer has a value. A member sees only their own secrets. |
| `server/secret-requests.e2e.test.ts` | Two canary secrets do not appear in any other file, in any answer, in any tool result or in the log. |
| `server/auto-approve.test.ts` | Questions are never answered. Full approves all other requests. Below Full, a sandbox widening and an outbound tool are held. |
| `server/approval-mode.test.ts` | The default is Full. A hosted default is Ask. A bad value fails to Ask. |
| `server/full-access-default.e2e.test.ts` | New bots are Full on Claude, Codex and Droid, and the engine flags. |
| `server/full-access-workflows.e2e.test.ts` | Product changes apply with no card at Full and as receipts with Undo at Ask. A new Full task without the policy gets 403. |
| `server/permission-proxy.test.ts` (deleted in v0.1.195, with the proxy) | With no broker, each ask fails closed. A timeout is never the answer of the person. |
| `server/share-computer.test.ts` (new in v0.1.195) | The guest link gets the `client` scope only. A home link opens the listener only on the address that it names. Not opened beyond the diff. |
| `src/components/VaultSettings.test.ts`, `SecretRequestCard.test.ts` | A typed value is not in the page after a save. Analytics never get a key or a part of it. |
| `src/components/CliLoginCard.dom.test.ts` | The card is above every other layer, and Allow works with Settings open. |

## 7. Ours compared

Our product is a desktop app. The core runs in the process of the app.
No HTTP server is in the plan (decision D10, `docs/plan/README.md` "An HTTP
server is not in these steps"). The task names step 9 with the crate
`bot-cli`, but `docs/plan/README.md` puts step 9 (the ACP driver) in
`bot-engine`. This file follows the plan. The composition root (`bot-cli`
or `bot-desktop`) is not decided yet (P26). Step 6 has two modules for this
feature: `bot-core/src/settings.rs` with the `Secret` type (PR 6.5) and
`bot-core/src/redact.rs` (PR 6.4).

| Reference | What it does | Ours | Where |
|---|---|---|---|
| `server/lan-address.ts`, `server/request-auth.ts` | Loopback bind, trust, gate | Not ported. D10 keeps the rules: bind `127.0.0.1`, never trust an address alone | D10. No crate |
| `SERVICE_ALLOW` | Routes for a session-less local caller | Not ported. We have no HTTP routes | none |
| `server/sessions.ts`, `routes/cli-login.ts`, `tailnet-listener.ts` | Sessions, pairing, terminal sign-in | Not ported. No remote access in the plan | none |
| `server/enterprise.ts` | Edition seam | Not ported. We have one edition | none |
| `electron/main.mjs` (`credentials.bin`) | Provider keys in the OS store | P19 proposes the keychain only | `bot-core` step 6, settings and secrets module |
| `server/vault-store.ts` | Vault with the key beside the file | No Vault in part 1 or 2 | later step |
| `server/credential-env.ts`, `drivers/*` environment | Copy the environment, remove names | P40 and the changelog §7 proposal: start from an allow list | `bot-engine` step 9, process start |
| Bot shell as a same-user process | Reads the data folder, the Vault key, the socket | The threat model must name it | `docs/threat-model.md`, step 9 |
| `server/auto-approve.ts`, `safety-floor*.ts` | The verdict and the floor | Changelog §7 proposal: one pure function | `bot-core` step 10 |
| `server/permission-proxy.ts`, broker in `drivers/claude.ts` (until v0.1.194) | A socket with no caller check. At `26a102f16` the asks come through the SDK callback in the server process (`server/drivers/claude-asks.ts:117-128`) | Step 10 | `bot-engine` step 10 |
| `server/routes/share-computer.ts`, `server/lan-share.ts` (v0.1.195) | A one-time link for a guest or for the person's own device, and a listener on the home network | Not ported. No remote access in the plan | none |
| Per-turn capability (`server/index.ts:1574-1784`) | A token for each turn and thread | `docs/comparison.md:108` names a token for each turn | `bot-engine` step 12 |

Our files now: `crates/bot-core/src/lib.rs`, `crates/bot-cli/src/main.rs`.
Nothing about security is in them yet.

## 8. Where we can be better

Each point has a reason.

1. **An authenticated broker channel.** The broker of the reference checks no
   caller (`server/drivers/claude.ts:519-563`), and the bot box mounts the
   socket (`:1297`). Each process of the same user can send asks. Give the
   engine side a token for each turn, or use the stdio pipe of the child. A
   forged ask then cannot reach the person. Reason: a known problem that we
   do not copy. Changed in v0.1.195: the reference now does this for
   Claude. The asks come through the SDK callback in the server process
   (item 8 of the section "Changes up to `26a102f16`").
2. **A safety floor that a no-ask mode cannot skip.** The floor of the
   reference is off by default, does nothing on Windows, and never sees
   Claude or Codex at Full (`server/safety-floor-gate.ts:3-4`, `:14-39`).
   Windows is our work computer. One option: run the engine with its own
   asks on, and answer them in our verdict function. The other option: the
   threat model states that Full has no floor. Reason: a known problem.
3. **Decide the default level, and write what Full never does as code.** The
   reference flipped the default to Full (`593fd1c5a`), and its own documents
   disagree on what Full may do (section 3.9). One rule in one place: Full
   never answers a question (`server/auto-approve.ts:108-110`) and never
   types a secret. Make it a type: a question request has no "approve"
   variant. Reason: a wrong state that the compiler refuses, and a reversal
   of the reference.
4. **A per-turn capability bound to the thread and the turn.** The reference
   design is good: the identity comes from the record, never from the caller
   (`server/index.ts:1573`), and the check is done again before each side
   effect (`:12780-12795`). Copy it. A tool in another process sends the
   bearer back as a string, so the compiler cannot refuse a stale bearer at
   use. That check stays a compare of the generation at run time, as in the
   reference (`:1761-1784`). The compiler can force the mint to take a guard
   of an active turn. Reason: follow the reference, and let the compiler
   refuse a mint outside a turn.
5. **The Vault key is not beside the Vault.** The reference keeps the key in
   plain text next to the sealed file (`server/vault-store.ts:206-217`). Put
   the key in the OS keychain, as P19 proposes for API keys. Reason: a known
   problem.
6. **Never overwrite an unreadable secret store.** The reference replaces an
   unreadable Vault at the next save (`server/vault-store.ts:228-233`). This
   is the changelog problem "A file written over after a failed read", and
   P22 answers it for settings. Use the same type for the secret store.
   Reason: a known problem, and a wrong state that the compiler refuses.
   At `fa1a92378` the reference refuses the write instead
   (`server/vault-store.ts:265-267`). So the problem is closed for the
   Vault, and the type stays the better answer. The email store still
   replaces its file after a failed read (`server/email/store.ts:80-105`)
   (changed after v0.1.187).
7. **One check of the encryption back end.** `credentials.bin` does not check
   Linux `basic_text`, and two other stores do (`electron/main.mjs:390` and
   `:797`). One function for "is the OS store safe" is less code, and no
   store can forget it.
8. **No same-user trust by address.** A bot shell is a loopback caller. The
   reference needs a list of service routes and still has an open gap
   (`server/request-auth.ts:33-39`). We have no HTTP server (D10). If one
   comes, a request from a bot must carry its per-turn capability, and a
   loopback address alone gives nothing. Reason: a known problem.
9. **The child environment starts empty.** The reference copies the whole
   environment and removes names. Three places remove only some names
   (`server/engine-standalone.ts:624` and two others). An allow list per
   driver (changelog §7, P40) has no such gap. Reason: a known problem.

**The problems of `changelog.md` section 5 that the reference has here.**

- **A secret or an access right in the wrong place.** Yes:
  - the Vault key is beside the Vault (`server/vault-store.ts:206-217`),
  - a bot shell can use the service routes, with the Full-access gap
    (`server/request-auth.ts:33-39`),
  - the broker socket accepted any process of the same user
    (`server/drivers/claude.ts:519-563`). Gone in v0.1.195 (`8b015a5728`),
  - a phone's key is plain text in `config.json` (`server/routes/config.ts:574-575`),
  - `credentials.bin` may use a fixed key on Linux (`electron/main.mjs:390`),
  - a Full bot can read the saved terminal session (`SECURITY.md:32-34`).
- **The person's own engine config reaches the bots.** Yes, partly by design:
  Codex links the person's setup (`server/drivers/codex-shared-home.ts:1-5`),
  an option loads the whole Claude setup (`server/drivers/claude.ts:139-150`),
  and the Claude driver starts from the server environment (`:119-121`).
- **A feature added, then removed or reversed (security rules).** Yes: the
  default level went from Ask to Full (`593fd1c5a`), the session idle rule
  was removed (`ec5693ceb`), and Full access became an exception to "a
  broker bypass is a vulnerability" (`3e27620b9`). Two documents and two
  comments disagree with the code (section 3.9).

## 9. Not verified

**Checks of the main session against the code.** Each of these agrees with
the code at `ed8cb7278`:

1. `listenHost` returns `127.0.0.1` unless `OMB_LAN=1`
   (`server/lan-address.ts:53-59`).
2. The order of `loopbackTrust`, and the warning for `owner` on a shared
   workspace (`server/request-auth.ts:88-111`).
3. The text of the open risk (`server/request-auth.ts:33-39`).
4. The constant-time capability check that deletes inactive records
   (`server/index.ts:1748-1759`).
5. Session expiry and the hash compare (`server/sessions.ts:28-37`,
   `:153-157`).
6. The fail-closed hosted test (`server/hosted-access.test.ts:258-269`).
7. The terminal sign-in poll (`server/routes/cli-login.ts:122-137`).
8. The Vault key, the read and the write (`server/vault-store.ts:206-266`).
9. The `credentials.bin` write checks (`electron/main.mjs:386-398`).
10. The refusal of a `vault:` value from a bot (`server/routes/internal-mcp.ts:166-167`).
11. The default level Full and the hosted default Ask
    (`packages/phone-protocol/src/approval-mode.ts:75`, `server/index.ts:750`).
12. Questions never answered, Full approves the rest
    (`server/auto-approve.ts:106-112`).
13. The safety floor is off by default and does nothing on Windows
    (`server/safety-floor-gate.ts:14-39`).
14. The broker socket: mode `0600`, a bind that fails closed, no caller check
    (`server/drivers/claude.ts:519-563`). Gone in v0.1.195 (`8b015a5728`).
15. The removal of the idle rule in `ec5693ceb` (the diff to its first
    parent removes `SESSION_IDLE_MS`).
16. No confirmation before Full in the UI (`PermissionsSection.tsx:44-59`),
    and the design rule (`DESIGN.md:57-59`).

**Not verified.**

- The closed `enterprise/server/workspace-access.ts`. What happens during a
  portal outage is known only from the tests.
- Whether `safeStorage.isAsyncEncryptionAvailable()` returns true with the
  Linux `basic_text` back end.
- What the Claude CLI reads when `CLAUDE_CONFIG_DIR` is not set, and which
  bots "run isolated" (release v0.1.104).
- Whether the three places that remove only control-plane names give
  provider keys to their children.
- The content and the mode of `mcp-oauth.json`. Only its path was seen
  (`server/index.ts:1356`). Partly answered at `fa1a92378`: the path is at
  `server/index.ts:1359`, the store writes the file with mode `0600`
  (`server/mcp-oauth-store.ts:118`), and the doctor makes it private again
  (`server/doctor/checks/secret-modes.ts:15`; changed after v0.1.187). The
  words "plaintext OAuth tokens" come only from a comment (`:14`). This
  reader did not read the content.
- From the update after v0.1.187: on which platforms the own tailnet
  listener on an IPv4 address failed beside a main listener on `0.0.0.0`
  before `83e3a7848`. The only evidence is the comment of the test
  (`server/tailnet-lan.test.ts:82`): Windows lets the two bind together.
  No test of this reader ran.
- How the product tools (`propose_profile`, `create_trigger`,
  `skill_manage`, `coordinate_bots`) decide between a card and a receipt.
  This file uses their end-to-end tests only.
- Whether the guarded send compares with the level of the thread or of the
  bot.
- The permission paths of the other engines: ACP, Codex, the chat engines
  and Pi.
- Answered by a removal: the broker socket is gone in v0.1.195
  (`8b015a5728`). The text that follows is history.
  Whether a bot can reach the broker socket from inside the bot box. The
  mount is read-write, but nobody ran it. Partly answered at `238f2c67e`: the
  test `server/bot-box/ask-socket.linux.test.ts` (69 lines, already there
  at `ed8cb7278`) runs the permission proxy in a real box on Linux, and it
  reaches the broker through the socket that the driver puts back
  (`:1-3`). The commit text of `7af1a66f3` says the same. So a command in
  the box can also reach the socket. No test of this reader ran.
- From the update to v0.1.187: about 265 commits touch only the large files
  `server/index.ts`, `src/locales/en.json`, `src/state/store.tsx`,
  `src/App.tsx`, `DESIGN.md` or `README.md`. They were checked through the
  net diff of the cited ranges, not one by one.
- From the update to v0.1.187: the six files of `b2286fcc7` under
  `enterprise/` were not read, so how the layer checks a licence is not
  known. The connector tests, the licence tests of the server, the seat
  tests and the locale texts of the licence card were not read.
- From the update to v0.1.187: whether a bot shell outside the box can read
  `license.key` was not tested. It is in the data folder, mode `0600`, and
  the bot shell runs as the same user (section 3.8).
- The texts of some refusals (`TEAM_LEFT_REFUSAL`, `TURN_ENDED_REFUSAL` and
  others), `internalBodyRefusal`, and whether code enforces the per-turn
  limits.
- The UI files `PhoneDevicesSection.tsx`, `ServerPairingCard.tsx`,
  `AddDeviceDialog.tsx` and `PermissionsSection.test.ts` were not read.
- The ranges of `docs/self-hosting.md` that are not in section 2.
- No test of the reference was run.
- At `eb9059671`: who may read the settings status that carries
  `botSandbox` (`server/index.ts:11536`). The config route was not read in
  this range.
- At `eb9059671`: `server/request-auth.ts`. Commits of other worktrees
  change it (28 lines added, 16 removed), so its cites in this file are
  not checked at `eb9059671`.
- At `eb9059671`: how a turn shows a refused spawn (`EBOXREQUIRED`) to the
  person.
- At `26a102f16`: whether an "Always" allow of a Claude ask that sends,
  posts or moves money is filtered before it reaches the CLI's own rules
  (`server/drivers/claude-asks.ts:122-124`). The check is in
  `server/index.ts`, which this update did not read for it.
- At `26a102f16`: the Host list of the tailnet listener with a custom
  domain. `tailnetHosts` is in `electron/tailnet.mjs`, which is out of
  the backend scope.
- At `26a102f16`: `server/share-computer.test.ts` was read only in the
  diffs of the four share commits. No test was run.
- At `26a102f16`: what a guest can see on a server that is not a Team
  Cloud. A `client` session there is a `member` viewer
  (`server/host/visibility-host.ts:27-31`). What `visibleTo` lets such a
  viewer see (all bots and all approval cards, or fewer) was not read.
- The earlier sections name `server/index.ts:15019` "the dispatcher"
  (this file) and "the owner token" (the plan). At `eb9059671` the mapped
  line `:15018` is the listen callback, and at `26a102f16` it is `:15017`.
  The label of the earlier sections does not match that line, and this
  update did not find the line that the label means.
- At `2bd09a761d`: whether `tailscale serve` adds a proxy header to what
  it sends to `127.0.0.1:8799`, so that `isProxied` makes a served
  request remote (`server/request-auth.ts:206-209`).
- At `2bd09a761d`: whether the SSH tunnel of the desktop binds only to
  `127.0.0.1`, so whether another local process of the desktop can use it
  as a loopback caller of the remote server
  (`electron/own-places.mjs:204-205`). `electron/ssh-tunnels.mjs` was not
  read.
- At `2bd09a761d`: whether other local accounts of a remote machine reach
  the loopback port of the server in practice. Not run.
- At `2bd09a761d`: the race of the setup lock. From reading only.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. Batch 23 checked the notes of batches 20,
21 and 22 that name this file against the code at `68e42e6e61`. Most notes
were already in this file. This section adds the facts that were not, and
corrects the claims that changed. The report is
`.research/security-mcp.md` in the batch-23 worktree.

### Corrections in place

1. **The broker socket is gone.** Commit `8b015a5728` (v0.1.195) removes
   it. At `68e42e6e61` no file of `server/` names `brokerSocketPath` or
   `permission-proxy`. A `perm-*.sock` name is left only in the backup
   filter (`server/workspace-backup.ts:108`) and in a test
   (`server/bot-box/plan.test.ts:20`). This update marks the old text in
   five places. They are the glossary, section 3.9 ("The broker socket"),
   the problem list of section 8, key claim 14 and section 9.
2. **Far work on a server or a Cloud.** Item 7 of "The bot link with
   several links" is not true at v0.1.198 (`2bd1249da9`). The one rule is
   `linkConfines` (`server/bot-link/far-side.ts:142-146`):
   - A computer confines work from each other place, unless the person
     gave that place the commands grant (`:3-6`, `:144`).
   - A server or a Cloud runs work from the person's computer at the bot's
     own level (`:7-8`, `:145`). Work from another server or Cloud is
     confined, unless the person named that place in
     `bot-link-commands.json` on this place (`:8-9`).
   - Work whose place is not known is confined (`:10`, `:143`).
   - Confined work gets no shell, no computer use and no write outside its
     working folder (`:11-13`). A confined turn of the Claude engine runs
     at `edits`. A confined turn of Codex runs at `ask`. A turn at `ask`
     stays at `ask` (`:151-156`).
   - The kind of a place comes from the record of this place
     (`server/bot-link/link-peers.ts:58`), never from the hand-off
     (`far-side.ts:15-19`).
3. **The headless CLI keeps a tailnet listener beside a serve on 8443.**
   Item 5 of "The tailnet listener beside a serve on 8443" said that the
   headless CLI does not use this path. Since v0.1.198 (`e504dafb80`) it
   does (`server/cli.ts:751`; `server/tailnet-listener.ts:66-68`, `:75`).
   This update corrects item 5 in place.

### New facts

1. **The grant file.** `bot-link-commands.json` is `{v: 1, places}`, mode
   0600, written atomically (`server/bot-link/link-grants.ts:14-16`,
   `:25`). Each place starts with no grant. A link and the switch "My
   places work together" never write it (`:5-7`). A place that links again
   with another identity starts with no grant (`:6-7`).
2. **The loopback switch can name a computer (the risk of P99).** The
   switch body names the kind of the far place as `server` or `computer`
   (`server/routes/bot-link.ts:38`). The switch still admits each loopback
   caller whose trust is not `service` (`server/index.ts:3845`, `local`).
   A place with no recorded kind is a `computer`, unless this place is its
   dialer (`server/bot-link/link-peers.ts:58`). So on a self-hosted server
   with the default owner loopback trust, a bot's shell can link a place
   that it chooses as a `computer`. Work from that place then runs at the
   bot's own level on this server (`far-side.ts:145`). This is derived from
   the code and not tested.
3. **Two rules of "other people".** The gate `single()` counts only guests
   (`server/own-home.ts:51`, `server/sessions.ts:436-439`).
   `hasOtherPeople()` also counts a device that is paired only to chat and
   that is not one of the person's own devices (`server/sessions.ts:464-467`).
   The second rule decides who speaks in a reaction (`server/index.ts:866`).
4. **The ended links keep tokens.** `bot-link-ended.json` keeps at most 10
   ended links with their tokens in clear text, mode 0600
   (`server/bot-link/link-peers.ts:140-143`). The file is removed when the
   list is empty (`:141`).
5. **The personal key of the connected-apps provider can go to a local
   process** (`4dd22cbbb6`, v0.1.198).
   - `GET /api/connectors/composio-sign-in` gives the state of the sign-in.
     When the person approved it, the route gives the personal key one
     time (`server/routes/composio-users.ts:7`, `:59-64`;
     `server/composio-sign-in.ts:51-52`, `:70-75`).
   - On the packaged desktop, a loopback request needs the header of the
     desktop window only for a route that `mutatingPublicRoute` lists
     (`server/request-auth.ts:794-796`). Each other GET passes. The list
     has no entry for this route (`:693-720`).
   - So while a sign-in waits, a local process that polls first after the
     approval gets the key. The window then gets the state `none` (`server/composio-sign-in.ts:53`). This is
     derived from the code and not tested. Plan P99.
   - The route refuses a shared project (`routes/composio-users.ts:61`).
     A second admin or an admin for a whole domain makes the project shared
     (`server/composio-users.ts:367-371`).
6. **A Team Cloud keeps one person's plan out of the turns of others.**
   On a Team Cloud the Claude driver deletes each `CLAUDE_CODE_OAUTH_*`
   variable from the environment of a turn
   (`server/drivers/claude.ts:122-124`, `:165`).
7. **The MCP config and the settings of a Claude turn.** The driver writes
   them to `settings.json` and `mcp.json` in a private folder, mode 0600
   (`server/drivers/claude.ts:922-933`). It names `mcp.json` on the command
   line of the engine (`:1012`).
8. **A Claude question has no time limit.** An ask of kind `question` gets
   no timer. Other asks are denied after their time limit
   (`server/drivers/claude-asks.ts:62`).
9. **The personal bot of a Team Cloud member.** The security invariant is in
   the code (`server/host/personal-reach.ts:1-10`). The bot reaches past its
   audience only to the team bots that the person may chat with. It does
   this only from a chat private to that person, and only for a request of
   that person. It never widens what the person can do. A bridge across linked
   departments carries nothing of the sender's people (`:8-10`). The
   department bridge is a separate rule with no person check (see
   "Changes up to `741b0e8684`", part 4, item 3).
10. **The "also" rule of a team lapses.** The kept team rules only restrict,
    so they never lapse. The `also` list widens, so it holds only while the
    admin portal confirmed the rules recently
    (`server/team-coordination-rules.ts:20-27`). Recently means 15 minutes
    (`server/cloud-team-policy.ts:34`, `:193`).
11. **A routine can borrow a shared computer.** `routineLending` is true
    only on a self-hosted server that is not a Cloud and not managed by the
    desktop. The server must also take moves and lend computers
    (`server/index.ts:698`). The status sends it (`:11552`). The check
    `routineLendRefusal` can refuse a routine save (`:14332`).
    `sharedComputerPrincipal` finds the person who lends
    (`server/index.ts:892-895`).
12. **Text from outside cannot pass for a marker.** `server/records-block.ts`
    cleans mail, invites, app events, webhook payloads and app results
    before a model reads them (`:1-3`). Since v0.1.194 (`4a147a4b8b`) the
    emoji selector U+FE0F stays in the text (`:7-10`). The marker checks
    skip it and the two joiners (`:19-34`). So a marker that U+FE0F splits
    is still defused (`:36-45`, `:60-62`).
13. **The model list of a bot on another place** (`339aad71f2`, v0.1.198).
    `GET /api/places/:key/models` works only for the app's own window and
    only with GET (`server/places/place-proxy.ts:453-463`). The server reads
    `/api/instances` of that place with the owner token and
    `redirect: "error"` (`:382-384`). It builds the answer field by field.
    It gives only engines that are ready, and nothing about the account,
    the plan or the CLI path (`server/places/place-models.ts:1-11`).
14. **A session that ends during a wait.** A Team Cloud member's request
    for an attachment can wait for the name index. When the session ended
    during the wait, the reply is 401 `serverError.auth.sessionExpired`
    (`server/index.ts:12507`).
15. **Routines in the visibility check.** `subjectVisible` finds a routine
    with `heldRoutineOf` and a run with `runOf`
    (`server/host/visibility-host.ts:100-107`). The rule did not change.
16. **An image route is not a loosened setting.** A save that adds a
    `fallback` engine is "loosened", so an idle check applies to a loopback
    caller (`server/routes/bot-patch.ts:701-702`, `:720`). A save of
    `imageModelSelection` is not in that list (`:247-269`). The route checks
    that the image engine takes images, is compatible and supports the
    approval level of the bot (`:254-266`). A judgment call: no proposal.
17. **Two more routes need the desktop window** (`5cb1bf1b0d`, v0.1.198).
    `mutatingPublicRoute` lists `/api/updates/engines` and
    `/api/updates/hold` (`server/request-auth.ts:706-709`). So a local
    program gets 403 for them on the packaged desktop. On a server that is
    not a hosted workspace, the loopback trust is still `owner` by default
    (`:126`). `ownerOrAdmin` still passes each loopback caller whose trust
    is not `service` (`:83-85`). Found by the `automations` and `secrets`
    readers of batch 23.

### Lines that moved

From `2bd09a761d` to `68e42e6e61`, for each file that this file cites and
that changed. Item 6 of "Changes up to `68e42e6e61` (v0.1.198)" already
gives `server/secret-vault.ts`, `server/vault-store.ts`,
`server/host/browser.ts` and `server/index.ts`.

| File (lines at `68e42e6e61`) | Rule |
|---|---|
| `server/sessions.ts` (900) | from 462: +7 |
| `server/request-auth.ts` (834) | from 706: +4 |
| `server/tailnet-listener.ts` (267) | from 68: +1, from 73: +3, from 118: +5, from 201: +6, from 256: +7 |
| `server/bot-link/link.ts` (887) | from 24: +4, from 28: +5, from 29: +7, from 47: +10, from 118: +14, from 129: +16, from 213: +34, from 222: +38, from 312: +40, from 537: +41, from 545: +44, from 678: +50, from 725: +51, from 742: +52 |
| `server/bot-link/far-side.ts` (255) | rewritten (`2bd1249da9`). Find a line by its text |
| `server/host/visibility-host.ts` (156) | from 11: +1 |
| `server/workspace-backup-policy.ts` (187) | from 53: +9 |
| `server/routes/config.ts` (814) | from 18: +2, from 90: +3, from 459: +14, from 461: +15 |
| `server/routes/bots-create.ts` (327) | from 68: +2, from 129: +4, from 241: +5 |
| `server/places/place-proxy.ts` (501) | from 12: +3, from 23: +4, from 369: +25, from 430: +26, from 437: +27 |
| `server/routes/update-check.ts` (118) | from 4: +2, from 9: +3, from 10: +4, from 18: +23, from 28: +34, from 30: +52, from 56: +54, from 63: +55 |
| `server/engine-updates.ts` (506) | from 5: +1, from 13: +2, from 42: +4, from 118: +6, from 141: +16, from 144: +21, from 175: +22, from 180: +24, from 217: +25, from 224: +33, from 231: +32, from 253: +33, from 258: +35, from 289: +36, from 294: +38, from 363: +39, from 401: +83, from 403: +85 |
| `server/doctor/start.ts` (127) | from 6: +1, from 11: +3, from 55: +39, from 63: +41, from 73: +49 |
| `server/login-fill.ts` (969) | rewritten in part (`ac9d63cf90`): from 3: -1, from 16: +3, from 21: +5, from 34: +17, from 60: +19, from 85: +20, from 86: +22, from 105: +23, from 117: +37, from 123: +38, from 127: +40, from 151: +39, from 244: +52, from 279: +53, from 371: +54, from 444: +55, from 457: +56, from 467: +61, from 482: +63, from 498: +73, from 518: +84, from 522: +85, from 528: +106, from 533: +108, from 535: +119, from 546: +122, from 557: +125, from 563: +127, from 566: +128, from 583: +129, from 592: +141, from 595: +142, from 617: +146, from 619: +147, from 626: +149, from 635: +153, from 647: +168, from 649: +174, from 703: +176, from 729: +186, from 733: +187, from 749: +188, from 758: +186, from 761: +202, from 763: +203 |
| `server/browser-secret-hold.ts` (75) | from 9: +2, from 14: +5, from 37: -4, from 38: +14, from 46: +15 |
| `server/browser/login-frames.ts` (142) | new in `ac9d63cf90` |
| `shared/redact.ts` (180) | from 141: +11, from 142: +12 |
| `server/cli.ts`, `server/doctor/checks/secret-modes.ts`, `server/drivers/acp/core.ts`, `server/drivers/claude.ts`, `server/drivers/codex.ts`, `server/drivers/pi.ts`, `server/host/secret-cards.ts`, `server/live-call-controller.ts`, `server/move-back.ts`, `server/store.ts`, `server/vault/providers.ts`, `server/workspace-backup.ts`, `server/workspace.ts` | edits in place, no shift |

Cites of "Changes up to `2bd09a761d`" that move:

| Cite at `2bd09a761d` | Line at `68e42e6e61` |
|---|---|
| `server/index.ts:1405`, `:12546`, `:12373` | `:1403`, `:12544`, `:12371` |
| `server/index.ts:3845`, `:814` | no change |
| `server/sessions.ts:569`, `:579`, `:648`, `:688`, `:552` | `:576`, `:586`, `:655`, `:695`, `:559` |
| `server/sessions.ts:170-172`, `:417` | no change |
| `server/bot-link/link.ts:379-381`, `:146-147`, `:688-696`, `:188`, `:713` | `:419-421`, `:162-163`, `:738-746`, `:204`, `:763` |
| `server/bot-link/far-side.ts:75-77`, `:111` | rewritten. See "Corrections in place", item 2 |
| `server/tailnet-listener.ts:13-15`, `:55`, `:1-2` | no change |
| `server/tailnet-listener.ts:84-87`, `:131-138`, `:156`, `:174` | `:87-90`, `:136-143`, `:161`, `:179` |
| `server/tailnet-listener.ts:187-192`, `:200`, `:203-209`, `:231`, `:235` | `:192-197`, `:205`, `:209-215`, `:237`, `:241` |
| `server/tailnet-listener.ts:170-201` (`bind`), `:218-222` (`apply()`), `:229-233` (`origin()`) | `:175-207`, `:224-228`, `:235-239` |
| `server/request-auth.ts:126`, `:206-209`, `:217-223` | no change |

The `server/drivers/claude-background.ts:30-38` row of "Changes up to
`26a102f16`" stays true. The file did not change after `26a102f16`. The
two inputs of `backgroundIsolated` (`:36-38`) keep the old claim: a call on
a self-hosted server whose box is on is always isolated. The driver passes
`botBox.hardensServerReads()` (`server/drivers/claude.ts:1655`).

## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684` (2026-12-07, the
`main` of the reference project after the tag v0.1.198 = `68e42e6e61`).
That commit has no tag and no release. Batch 24 reads three commits of the
range `68e42e6e61..741b0e8684` that change the security model. It also
applies the notes that batch 23 and the first wave of batch 24 left for
this file. The report is `.research/security.md` in the worktree
`update-security-b24`.

| Change | Commit | File and line | Part below |
|---|---|---|---|
| A child whose name starts with two dots (`..notes`) is inside its folder | `3ecad1cabe` | `server/sentinel/paths.ts:53-57` | 1 |
| The "own person" rule of a secret card also guards `provided`, `resume` and `dismiss` | `3da2f0278f` | `server/routes/secret-cards.ts:116-123` | 2 |
| The client rows of a Skill Burger match only a real skill name | `258bb4dfda` | `server/request-auth.ts:338-341`, `:583-587` | 3 |
| Four changes of other groups that make older statements of this file wrong: the places proxy, the reload of `config.json`, a cancelled Claude ask, the doctor list | `c39e2af3fd`, `4632e41b01`, `b31aa2c54f`, `acc5b71bd6` | `server/places/place-proxy.ts:489-491`, `server/config-reload.ts:153`, `server/drivers/claude-asks.ts:51`, `server/doctor/checks/secret-modes.ts:15-16` | 4 (items 6 to 9) |
| Facts that the other subgroups of this group found in their own commits | `f412c1eb48`, `0d72f9bb76`, `482be8c488`, `33902d9563` | in part 8 | 8 |

### 1. Sentinel paths, and the rule "inside a folder"

**What Sentinel is.** Sentinel is a command of the reference project that
scans the data folder and writes "issues" to a folder of its own
(`server/sentinel/cli.ts:119-125`). It can also run on a schedule as a
service (`server/service-cli.ts:136-152`). No research file cited
`server/sentinel/paths.ts` before this batch. This batch read its 57 lines.

1. **Sentinel never writes where it reads.** The comment of the file says
   so, and it adds that backups never carry these files
   (`server/sentinel/paths.ts:1`).
2. **The default folder of the issues** (`defaultSentinelOut`, `:9-19`):
   - macOS: a folder in `~/Library/Application Support` (`:12`).
   - Windows: a folder in `%LOCALAPPDATA%`, else in `~/AppData/Local`
     (`:13`).
   - Other systems: a folder in `$XDG_STATE_HOME`, else in
     `~/.local/state` (`:14`). The server uses `XDG_STATE_HOME` only when
     it is an absolute path (`:11`).
   - The folder name is fixed (`:7`). The default data folder in the home
     folder uses that folder directly (`:17`). Each other data folder gets
     a subfolder `data-<12 hex characters>` from the SHA-256 of its
     resolved path (`:18`). So two data folders never write into one set
     of issues (`:15`).
3. **A link is judged by where it leads** (`resolveThroughLinks`,
   `:22-35`). The function takes the real path of the deepest part that
   exists, and adds the missing parts after it. When no part exists, it
   gives the resolved path (`:30`).
4. **The refusals of a folder for the issues** (`outRefusal`, `:45-51`):
   - a folder inside a git repository, because issues name bots and
     threads (`:44`, `:48`). `enclosingRepo` looks for `.git` in each
     parent folder (`:37-42`);
   - a folder inside the data folder, links followed on both sides
     (`:49`).
   The CLI and the service installer both call it before a scan or an
   install (`server/sentinel/cli.ts:119`, `server/service-cli.ts:152`).
5. **The test "inside"** (`isInside`, `:53-57`). It takes the path from the
   parent to the child (`:55`). The child is inside when that path is
   empty, or when it is not `..`, does not start with `..` and a separator,
   and is not absolute (`:56`).

**The fix** (`3ecad1cabe`, 2026-12-07). Before the fix, `:56` refused each
relative path that starts with the two characters `..`. So a child named
`..notes` counted as outside its folder. The commit message names two
results:

- `outRefusal` did not refuse an issue folder `<data folder>/..notes`. So
  Sentinel could write its issues into the data folder that the check
  protects.
- `cloud-computer-files` refused a real file named `..notes` in the working
  folder of a bot (`server/cloud-computer-files.ts:70-72`, `:86`). The
  same function already refuses a path with a `..` part (`:65`).

The other callers of `isInside` also change. This batch read them:

- `server/native-skills.ts:69-71`: a skill folder that leads into
  `<data folder>/..x` was not left out of the project skills. Now it is.
- `server/native-skills.ts:108-109`: a turn folder in `<data folder>/..x`
  got the project skills. Now it gets none.
- `server/native-skills.ts:122`: the list of skills in a Local VM.

The new tests: `..notes` is inside on Linux and on Windows. `..`,
`../omb-other/x` and `..\x` are outside (`server/sentinel/paths.test.ts:28-33`).

**The same rule in other files.** Two other copies already had the
correct rule: `containedBy` (`server/message-file.ts:332-335`) and the
`isInside` of the saved steps (`server/skill-burger/executors.ts:23-26`).
A search of `server/` (no tests) finds 29 lines in 26 files that still
use the old rule `startsWith("..")`. The search leaves out three lines
that are not this rule (`server/testing/fake-smtp.ts:93`,
`server/browser/cookies/testing/fixtures.ts:16`,
`server/doctor/backup.ts:77`). Two kinds of result are possible:

- **Fail closed.** A real child named `..x` is refused. Most sites are
  this kind when "inside" allows the work.
- **Fail open.** "Outside" is the branch that allows the work. This batch
  read three such sites:
  - `server/bot-cwd.ts:49-53`: the folder of a turn is refused when it is
    inside the data folder. A folder `<data folder>/..x` passes as a
    project folder.
  - `server/host/engine-session-sweep.ts:294-296`: a root of an engine
    session counts as outside the data folder. So the sweep skips the
    check `plainlyUnder` for it.
  - `server/host/delete-leftovers.ts:309`: the same for the removal of
    ended engine sessions. That root also skips `realFolder`.

  The turn folder of `bot-cwd.ts` is a folder that a person or a bot
  names. The roots of the two cleanups come from the engine environments
  of the server (`server/index.ts:11916`), not from a bot. Each fail-open
  case needs a folder whose name starts with `..` under the data folder.
  This batch did not check if a bot can make one, so these are facts of
  direction, not tested leaks. The other
  26 lines were not read for their direction (section "Not verified" of
  this part).

### 2. A secret card answers only to its own person

A secret card is the card where a person types a secret for a bot
(section 3.8). Its rule is stricter than the rule of other cards: "only
the conversation's own person, never another member or an admin on their
behalf" (`server/routes/secret-cards.ts:25`).

**The rule** (`codedSecretAnswerRefusal`, `:26-33`):

1. A loopback caller under `service` trust: refused. Other loopback
   callers: allowed (`:27`).
2. A personal Cloud: only an admin session (`:29`).
3. A place that only one person uses: allowed (`:30`).
4. A conversation that names its person: only that person, also not an
   admin (`:31`).
5. A shared conversation with no person: only an admin (`:32`). This text
   is plain English, with no error key.

**The routes of a card**, at `741b0e8684`:

| Verb | Check of the thread | Own-person rule | Scope |
|---|---|---|---|
| `GET .../saved`, `POST .../use` | `:60` | `:61-62` | admin (`:52`) |
| `POST .../save` | `:76` | `:77-78` | client (`server/request-auth.ts:445`) |
| `POST .../provide` (a paired phone) | none | only for a custom secret (`:102-105`) | admin |
| `POST .../provided` | `:121` | `:122-123` | admin |
| `POST .../resume`, `.../dismiss` | `:121` | `:122-123` | client (`server/request-auth.ts:443`) |

**The fix** (`3da2f0278f`). Before the fix, the branch of `provided`,
`resume` and `dismiss` checked neither the thread nor the person. So on a
Team Cloud a member who sees a shared conversation could dismiss the
pending card of another person, or resume the bot of that person after a
secret was saved. An admin could also mark the card of another person as
provided. Now the branch gives 404 for a thread that the session cannot
see, and 403 for another person, before it reads the state of the phone
or changes the card (`:121-123`). The new tests cover each of the three
verbs, for another member and for a hidden thread
(`server/routes/secret-cards.test.ts:127-163`).

Facts that stay:

- `secretMessage` reads the card before the check of the thread (`:120`).
  The route gives nothing of it before the check.
- The three verbs read the body with no check of the content type
  (`:118`). `save` and `use` take only JSON (`:56`, `:72`).
- `provide` checks the person only for a custom secret, and never checks
  the thread (`:102-105`). It is not a client route, and the comment says
  that only the embedded desktop server can open its envelope (`:84`).
  This batch did not check if a shared server can reach this branch.

### 3. The scope of a Skill Burger route

1. The gate checks the scope on `url.pathname` (`server/request-auth.ts:740`,
   `:771`). That path still has its percent escapes. `requiredScope` gives
   `client` only for a row of `CLIENT_ALLOW`, else `admin` (`:596-603`).
2. The Skill Burger handler decodes the name part of the path
   (`server/skill-burger/routes.ts:204`). Then it chooses a branch by the
   end of the decoded text: `/fix` (`:206`), `/paths` (`:226`) and `/runs`
   (`:246`).
3. **The fix** (`258bb4dfda`). Before, the client rows used `[^/]+` for
   the name. So `GET /api/skill-burgers/<name>%2Fruns` matched the row of
   one name and got `client`. The plain `/runs` path needs `admin`. Now
   the rows use the real shape of a skill name, lowercase letters, digits
   and single hyphens (`server/request-auth.ts:338-341`, `:583-587`), as in
   `shared/skill-md.ts:7`. A percent escape cannot match that shape, so an
   encoded name falls to the default `admin`.
4. **What a client could reach before.** Only the list of runs, which the
   handler already filters to the bots that the session can see
   (`server/skill-burger/routes.ts:246-250`). `PATCH`, `DELETE` and `GET`
   of an encoded name reach `readAt`, which refuses a name that is not a
   skill name (`server/skill-burger/store.ts:49-50`). `POST <name>%2Fpaths`
   matched no row before the fix either.
5. The audit plan of admin changes uses `requiredScope` too
   (`server/admin-audit-plan.ts:24`). So an encoded `PATCH` or `DELETE` is
   now audited as an admin change.
6. At `741b0e8684` no other row of `CLIENT_ALLOW` uses `[^/]+`. The handler
   still decodes and then chooses a branch.

### 4. Notes of other batches, checked at `741b0e8684`

1. **The bot of a stored message for the mask.** A stored bot message
   with no author takes its bot from `botByThread`
   (`server/store.ts:1122`, `:1144`, `:1242`). A room thread belongs to no
   bot, so the lookup gives nothing (`server/thread-bot-index.ts:11-16`).
   The mask then has no bot id and masks every held value
   (`shared/redact.ts:151-157`, `server/message-redaction.ts:8-10`). The
   live events of a room thread use the room speaker as the bot
   (`server/index.ts:6236`). The index names a known open risk: two bots
   with one thread id can give the wrong bot until the list changes
   (`server/thread-bot-index.ts:25-26`). The memory file is masked for its
   own bot, and it "travels in backups" (`server/workspace.ts:200-201`).
2. **The SDK coding engine controls this computer only at Full access.**
   The driver sets `localComputerFullAccessOnly`, because "the SDK raises
   no approval requests" (`server/drivers/grok-build/driver.ts:194-195`,
   `b1eed9b1cb`, v0.1.196). `localComputerAllowed` allows this computer for
   such an engine only at `full` (`server/local-routing.ts:17-20`). The
   ACP core refuses the turn in other cases
   (`server/drivers/acp/core.ts:862-864`). After v0.1.198, `93a473ee5d`
   also clears a saved "This computer" when the level goes below Full
   (`server/routes/bot-patch.ts:655-675`, `server/local-routing.ts:22-29`).
   Another group owns that commit.
3. **The department bridge is a separate rule from the person rule.** A
   hand-off past the audience is `listed` when the person of the chat may
   use the target and asked for it, or when `crossDepartment` is true
   (`server/host/personal-reach.ts:65-66`). `crossDepartment` needs all
   of these (`packages/phone-protocol/src/departments.ts:193-207`,
   `server/index.ts:3685`):
   - the two bots are different, not hidden and not the default bot
     (`:198-199`);
   - an admin turned on department coordination, the two bots are in one
     department and one of them is the Chief, or the two departments are
     linked (`:201-202`);
   - in the mode `chiefs`, one of them is a Chief (`:203-204`);
   - the department wall allows the pair (`allowsByDepartment`,
     `server/index.ts:3685`).

   The bridge has no check of a person. Its own invariant is that the
   work "carries nothing of the sender's people": a thread private to
   nobody, no connections, vault or lent computer of a person, and not
   the level or the folder of the sender
   (`server/host/personal-reach.ts:6-10`). This batch did not find a path
   where a bridged hand-off reaches the data of a person.
4. **A side question has one owner for all loopback callers.** The facts
   of the section "Changes up to `26a102f16`" stay
   (`server/side-conversations.ts:34-36`, `:45`). The client rows are now
   `server/request-auth.ts:408-409`.
5. **A phone in the `client` scope cannot report presence.** The route
   `PUT /api/push/presence` (`server/routes/phone-push.ts:52-68`,
   `cfb53c5be4`) has no row in `CLIENT_ALLOW`. The rows of a phone are
   `:370-375`. So the default deny gives `admin` (`:596-603`). The rule
   fails closed. This batch did not check which scope a paired phone has.

The complete read of this file (pass 2) found four more changes of the
range that make an older statement of this file wrong or incomplete.
Other groups own these commits. Notes at the older statements point here.

6. **The places proxy takes the key of an own server** (`c39e2af3fd`,
   "behind a flag", 2026-12-07). The set `ACCEPTED` (only the Cloud
   place) is gone.
   - The desktop main process gives a session for a place over the
     private port (`server/places/place-proxy.ts:4`, `:140`).
     `setSession` now keeps a session for each place key (`:501-503`).
   - The proxy forwards a request for an own server only while it has a
     session for that key. A key with no session gets 404
     `place_unsupported` (`:489-491`). The comment: "this server cannot
     tell whose a server is; the desktop app can
     (electron/own-places.mjs)" (`:20`).
   - The caller rule does not change: only the app's own window
     (`ownWindow`, `:294-296`).
   - A 401 from an own server drops its session and ends its streams at
     once (`spent`, `:286-292`).
   - So the trust of this path moves to the desktop list of own places.
     The section "Changes up to `2bd09a761d`" says that this list still
     names a server where a guest can sign in. This batch did not read
     `electron/` (backend only), so how the flag gates the list is not
     verified.
   - (Changed at `551b3a887f`: an own server now takes one more route, a
     new bot by name only, and the lines of this item move. See the
     section "Changes up to `551b3a887f`", part 6.)
7. **A reload of `config.json` revokes the changed MCP grants, and a
   signal can start it** (`4632e41b01`).
   - `reloadConfig` now revokes the broker tokens of each changed or
     removed MCP server when it applies `mcpServers`
     (`server/config-reload.ts:153`). Before, the reload of the desktop
     menu applied `mcpServers` with no revoke. Only a save revoked.
   - The compare leaves out `resultBudget`, so a change of that field
     alone revokes nothing (`server/bot-box/broker-mcp.ts:34-38`,
     `:41-44`). The save hook uses the same function (`:47-49`).
   - `SIGHUP` reloads the file on a server that is not a Cloud and not a
     hosted workspace, and not on Windows
     (`server/config-reload.ts:190-203`, `server/index.ts:12182`). The
     CLI `serve` passes a `SIGHUP` to its child (`server/cli.ts:803`, `:805`).
     The route `POST /api/config/reload` stays for the desktop main
     process only (`server/routes/config-reload.ts:14`, `:24`).
   - A process that can send the signal runs as the same user, and that
     user can already write `config.json`. So the signal adds no new
     trust border.
8. **A Claude ask whose turn is already cancelled gets no card**
   (`b31aa2c54f`). The check of an ask now also reads `signal?.aborted`
   (`server/drivers/claude-asks.ts:51`). Such an ask gets the system reply.
9. **The doctor list of private files has the mailbox key and its blob**
   (`acc5b71bd6`). `email-key` and `email.json.enc` are in `SECRET_FILES`
   (`server/doctor/checks/secret-modes.ts:15-16`,
   `server/email/store.ts:12-13`). The comment: "The mailbox store's key
   unseals every saved mailbox password, and the blob is those
   passwords" (`secret-modes.ts:14`). The key stays beside the blob, as
   the Vault key does (section 3.8).

### 5. Problems of `changelog.md` section 5

- **A secret or an access right in the wrong place.** All three commits
  are this theme. Each one fixes one copy of a rule that the code keeps in
  more than one place: the "inside" rule (29 old copies), the own-person
  rule of a card (three routes), and the scope of a path (an encoded path
  against a decoded handler).
- No commit writes a file after a failed read, adds a wait, does work two
  times, changes the approval model, or removes a feature.

### 6. Corrections in place

- Section 3.3, item 2.5: a note says that the scope is checked on the
  encoded path.
- Item 9 of "New facts" of the batch 23 section: a note points to part 4,
  item 3.
- Section 2 lists `server/routes/secret-cards.ts` with 179 lines. It has
  181 at `741b0e8684`.
- Section "Changes up to `b73c43d5e`", item 3 (the reload of the settings
  file): a note points to part 4, item 7.
- Section "Changes up to `26a102f16`", item 8.4 (the rules of a Claude
  ask): a note points to part 4, item 8.
- Section "Changes up to `26a102f16`", the block of secret scrubs, "Old
  MCP grants": a note points to part 4, item 7.
- Section "Changes up to `26a102f16`", the block of the Rust relay, "The
  places proxy refuses an own server for now": a note points to part 4,
  item 6.

### 7. Lines that moved

From `68e42e6e61` to `741b0e8684`, for each file that this file cites and
that changed. Other groups own the commits that are not in the table at
the top. This batch did not read their behaviour. (At `551b3a887f` the
rows of `server/request-auth.ts` are `:702-731`, `:805-807` and
`:717-720`. See the section "Changes up to `551b3a887f`", part 11.)

| File (lines at `741b0e8684`) | Rule | Commits |
|---|---|---|
| `relay/package.json` (30) | from 27: +1 | `db4cb9d9ba` |
| `relay/rust/src/server.rs` (922) | from 31: +3, from 200: +24, from 538: +27, from 664: +29, from 667: +31, from 713: +50, from 721: +54, from 726: +61 | `c726416471` |
| `relay/rust/src/splice.rs` (873) | from 124: +2, from 257: +7, from 329: +8, from 340: +9, from 350: +12, from 361: +13, from 371: +14, from 377: +15, from 388: +13, from 397: +6, from 406: +49, from 418: +53, from 420: +56, from 473: +59, from 492: +60, from 519: +61, from 538: +62, from 551: +63, from 559: +64, from 572: +65, from 580: +66, from 585: +67, from 592: +68, from 600: +69, from 606: +70, from 616: +73, from 642: +74, from 650: +75, from 665: +76, from 673: +77, from 723: +89, from 730: +96, from 737: +95, from 738: +96, from 740: +97 | `c726416471` |
| `server/bot-box/box.test.ts` (555) | from 77: +2, from 97: +21 | `6e6417413f`, `4ff873bdc5` |
| `server/bot-box/box.ts` (554) | from 179: +2, from 184: +4 | `6e6417413f`, `4ff873bdc5` |
| `server/bot-box/broker-mcp.ts` (114) | from 34: +12, from 39: +10 | `4632e41b01` |
| `server/bot-box/egress-gate.ts` (192) | from 64: +7 | `e46ad1b918` |
| `server/cli-probe.ts` (96) | from 8: +1, from 10: +5, from 57: +16 | `1257c5152e` |
| `server/cli.ts` (1052) | edits in place, no shift | `4632e41b01`, `0d72f9bb76` |
| `server/data-format.ts` (145) | from 112: +2 | `1796a926ac` |
| `server/doctor/checks/secret-modes.test.ts` (43) | from 6: +1 | `acc5b71bd6` |
| `server/doctor/checks/secret-modes.ts` (53) | from 8: +1, from 14: +3 | `acc5b71bd6` |
| `server/drivers/acp/core.ts` (1514) | edits in place, no shift | `1257c5152e`, `38138f8d0e` |
| `server/drivers/claude-asks.ts` (161) | edits in place, no shift | `b31aa2c54f` |
| `server/drivers/claude.ts` (1794) | edits in place, no shift | `3cb7826dba` |
| `server/drivers/grok-build/driver.ts` (278) | from 15: +1, from 26: +10, from 153: +17, from 155: +22, from 163: +24, from 184: +28, from 227: +35, from 232: +36 | `c432fe4df9` |
| `server/drivers/pi.ts` (1000) | edits in place, no shift | `1257c5152e` |
| `server/host/browser.test.ts` (931) | from 11: +1, from 173: +4 | `a4962d2749` |
| `server/host/browser.ts` (998) | from 14: +2, from 165: +12, from 181: +13, from 717: +15, from 720: +34 | `6cd9fd92ae` |
| `server/index.ts` (15150) | from 453: -1, from 5301: -2, from 5311: -1, from 8079: +0 | `3541e318b8`, `2c91b4e170`, `933a6414a6`, `3f823c0fb7`, `2d13d4193d`, `93a473ee5d`, `482be8c488`, `4632e41b01`, `e0c9e88c80`, `cfb53c5be4`, `7b94f66a10`, `7724310fa8`, `a45456b805`, `941cbffb64`, `bb49abefd7`, `442707e6ad`, `6cd9fd92ae` |
| `server/places/place-proxy.ts` (533) | from 18: +5, from 31: +2, from 86: +11, from 139: +12, from 256: +15, from 269: +24, from 275: +27, from 368: +28, from 386: +29, from 460: +28, from 461: +31, from 475: +32 | `c39e2af3fd` |
| `server/procs.ts` (738) | from 33: +1, from 570: +2, from 588: +3 | `1257c5152e` |
| `server/request-auth.test.ts` (1037) | from 104: +13 | `258bb4dfda` |
| `server/request-auth.ts` (843) | from 338: +5, from 414: +6, from 579: +9 | `258bb4dfda`, `482be8c488` |
| `server/routes/bot-messages.ts` (963) | from 47: +2, from 69: +4, from 192: +7, from 345: +26, from 494: +27, from 556: +45 | `81a5674fea`, `3f823c0fb7`, `482be8c488` |
| `server/routes/bot-patch.ts` (885) | from 48: +1, from 654: +22 | `93a473ee5d` |
| `server/routes/event-feed.ts` (65) | edits in place, no shift | `9432e777e5` |
| `server/routes/instances.ts` (709) | from 114: +15 | `adbf675dcf` |
| `server/routes/secret-cards.ts` (181) | from 122: +2 | `3da2f0278f` |
| `server/routes/update-check.ts` (121) | from 97: +2, from 99: +3 | `2c91b4e170` |
| `server/store.ts` (2246) | edits in place, no shift | `6d20303b69`, `5fba4afc6a` |
| `server/user-errors.ts` (323) | from 82: +1, from 127: +4 | `c39e2af3fd`, `f412c1eb48` |

Cites that move. The cites of the batch 23 section come first. The
rows after them come from the complete read (pass 2):

| Cite (at `68e42e6e61` unless the row says otherwise) | Line at `741b0e8684` |
|---|---|
| `server/request-auth.ts:706-709` | `:715-718` |
| `server/request-auth.ts:693-720`, `:794-796` | `:702-729`, `:803-805` |
| `server/request-auth.ts:126`, `:83-85` | no change |
| `server/routes/bot-patch.ts:701-702`, `:720` | `:723-724`, `:742` |
| `server/routes/bot-patch.ts:247-269`, `:254-266` | `:248-270`, `:255-267` |
| `server/index.ts:3845`, `:866`, `:892-895`, `:698` | `:3844`, `:865`, `:891-894`, `:697` |
| `server/index.ts:11552`, `:12507`, `:14332` | no change |
| `server/drivers/grok-build/driver.ts:147`, `:210` | `:157`, `:238` |
| `server/composio-sign-in.ts`, `server/routes/composio-users.ts`, `server/host/personal-reach.ts`, `server/side-conversations.ts` | no change |
| `server/places/place-proxy.ts:453-463`, `:382-384` (batch 23 section, item 13) | `:482-494`, `:410-412` (the `ACCEPTED` check at `68e42e6e61:459` is gone) |
| `server/index.ts:7910`, `:2740`, `:735`, `:3922` (section "Changes up to `68e42e6e61`") | `:7909`, `:2739`, `:734`, `:3921` |
| `server/index.ts:1403`, `:1405`, `:814` (batch 23 section, lines moved) | `:1402`, `:1404`, `:813` |
| `relay/rust/src/server.rs:619-632`, `:645-650` (section "Changes up to `26a102f16`", at `26a102f16` = `68e42e6e61` for this file) | `:646-659`, `:672-677` |
| `relay/rust/src/splice.rs:512-521` (same section) | `:572-582` |
| `server/bot-box/broker-mcp.ts:26-39` (same section) | `:26-32` (`revokeRemembered`), `:34-44` (the compare), `:47-49` (the save hook) |
| `server/drivers/claude-asks.ts:51` (same section, item 8.4) | `:51`, the check now also reads `signal?.aborted` |

### 8. Facts from the other files of this group

The other subgroups of batch 24 found these facts in their own commits.
Each line was checked again at `741b0e8684`.

1. **A routine for several bots skips the access checks for the added
   bots** (`f412c1eb48`). A routine body can name more bots in `botIds`
   (`server/routine-input.ts:118`). The checks of a routine body read
   only `botId` and `groupId`:
   - `hiddenRoutineTarget` (`server/host/visibility-host.ts:114-120`),
   - `teamRoutines.bodyRefusal` (`server/host/team-routines.ts:71-78`),
   - `standInAmong` (`server/index.ts:14331`),
   - `targetBots` of the bot access gate
     (`server/host/bot-access-gate.ts:53-55`, used at `:83`).

   So on a Team Cloud a member can name in `botIds` a bot that is hidden
   from them, or another person's own bot. No client sends `botIds` at
   `741b0e8684`, but the route accepts it. This is from a code read only,
   not from a test. The details and the proposal are in
   `automations.md` (section for `741b0e8684`, point 2) and in
   `docs/plan/automations.md` (P1680).
   (Still open at `551b3a887f`. The check of a routine body moved to
   `server/routes/routines.ts:66-72`, and `botIds` is at
   `server/routine-input.ts:121`. See the section "Changes up to
   `551b3a887f`", part 11.)
2. **A hint asks root to run a program from the user's `PATH`**
   (`0d72f9bb76`). The text is
   `sudo env "PATH=$PATH" <product> browser install --with-deps`
   (`server/browser/chrome/host-setup.ts:20`, shown at `:102`, and
   `server/cli.ts:596`). Root then runs the first program of that name on
   the user's `PATH`, for example in `~/.local/bin`. The reference itself
   warns that a bot can leave a program in `~/.local/bin`
   (`server/bot-box/program-trust.ts:1-4`). Outside a Cloud the bot box is
   off by default (`server/bot-box/detect.ts:86`), so a bot runs with the
   rights of the user. A person who follows the hint can give root to such
   a program. See `bot-box.md` (section for `741b0e8684`) and
   `docs/plan/bot-box.md` (P1697).
3. **A client session can start a skill review** (`482be8c488`). The row
   `POST /api/bots/:id/skill-review` is in the client allow list
   (`server/request-auth.ts:419`). The route applies the same refusals as
   a message: a pinned client thread, the Cloud thread rule, the guest
   rule and the direct-send rule (`server/routes/bot-messages.ts:586-591`).
   See `skills.md`, item 5 of its section for `741b0e8684`.
4. **A failed `ATTACH` of the Data tools can return a connection string.**
   `data_load` attaches a source with its whole connection string in the
   statement (`server/data/tools.ts:513`). When the statement fails, the
   failure keeps the statement as `sql` (`server/data/engine.ts:202-210`,
   `:236`), and the tool result copies the whole error into
   `structuredContent` (`server/data/tools.ts:894-896`). So a password in
   the string can go to the model. Not verified: whether a later step
   masks it. See `chat-apps-and-tables.md` (section for `741b0e8684`) and
   `docs/plan/chat-apps-and-tables.md` (P1704).

### 9. Not verified

- The direction (fail open or fail closed) of 26 of the 29 sites with
  the old "inside" rule. For example `server/static-files.ts:83`,
  `server/own-file-reads.ts:91-94`, `server/share.ts:147-150`,
  `server/routes/share.ts:308-315` and `server/bot-box/plan.ts:162-165`.
- Whether a bot or a page can make a folder whose name starts with `..`
  in the data folder.
- Whether the branch `provide` of a card can run on a shared server.
- The behaviour changes of the other commits in the table of part 7.
  Pass 2 read only the hunks of the cited lines. Part 4, items 6 to 9,
  has the four that change a statement of this file.
- How the desktop decides that a server is the person's own, and how the
  flag gates the places proxy (`electron/own-places.mjs`, not read,
  backend only).
- The relay commit `c726416471` changes the close of a socket and the
  time limit of a request head (`relay/rust/src/server.rs:31-33`,
  `:562-574`). Pass 2 read only its hunks, not the whole relay.

## Changes up to `551b3a887f` (v0.1.199 and after)

Each line number in this section is at `551b3a887f` (2026-12-08, the
`main` of the reference project after the tag v0.1.199 = `e096d48b4c`).
That commit has no tag. The tag v0.1.199 is a light tag on the version
commit, with no notes. The notes of the release are in
`announcements/releases.json` (added after the tag by `b25a7d4e28`).
Batch 25 reads one security commit for this file (`016ad5873d`, the
request-auth part) and the two commits of the office network connector
that the file [`guarded-requests.md`](guarded-requests.md) describes in
full. It also checks the notes of batch 24 and of the first wave of batch
25. The report is `.research/security.md` in the worktree
`update-security-b25`.

| Change | Commit | File and line | Part below |
|---|---|---|---|
| The list of MCP servers needs the proof of the desktop window | `016ad5873d` | `server/request-auth.ts:711-714` | 1 |
| Codex keys in an inline table stay out of argv; the broker limits a registration by address | `016ad5873d` | `server/drivers/codex-config-provider.ts:1-4`; `cloudflare/composio-broker/src/common.ts:76-92` | 2 |
| A saved engine launch keeps no key of the bot's own MCP servers | `bfefcb28e6`, `d29f7bbd14` | `server/engine-prestart-saved.ts:1-4`, `:27-41` | 3 |
| The MCP command sends its token only to the port that the app recorded | `a9229c37c4` | `scripts/mcp-base-url.ts:86-97`, `:122-135`; `server/listen-url.ts:1-4` | 4 |
| A code file is stored and served as plain text | older than this range (a note of batch 24) | `server/bot-attachment.ts:33`; `server/code-files.ts:11-18` | 5 |
| The places proxy can make a new bot on an own server | `b84219e765` | `server/places/place-proxy.ts:19-25`, `:434-441` | 6 |
| The office network connector: a Rust port, follow-ups, and a release note for old copies | `34d3316e67`, `bed4ea486b`, `e46ad1b918` | see `guarded-requests.md`, section "Changes up to `551b3a887f`" | 7 |
| A webhook patch, the Podman socket of a Local VM, and a test switch in the bot link (facts from the other readers of this group) | `3ac7ae16e9`, `affd470475`, `66d931cf01` | `server/routes/webhooks.ts:57-70`; `deploy/podman/install.sh:394-400`; `server/routes/bot-link.ts:67-69` | 13 |

### 1. The list of MCP servers needs the proof of the desktop window

1. **What changed** (`016ad5873d`, #8626, in v0.1.199). The function
   `mutatingPublicRoute` lists `GET /api/mcp/servers` as a route that
   hands out a stored secret (`server/request-auth.ts:711-714`). The
   comment names three secrets of this kind: the address of a webhook,
   the viewer password of a Local VM, and "the keys an MCP server's URL
   or arguments hold". The function is now `:702-731`. (At
   `3597bf62b6` the lines are `:775-778` and `:766-795`. See the section
   "Changes up to `3597bf62b6`", part 10.)
2. **What the gate does with it.** On the packaged desktop (when the
   server has a loopback mutation token), a loopback request to a listed
   route needs the desktop owner header. With no header, the answer is
   403 `serverError.auth.desktopOrPaired` (`:805-807`). A session with a
   cookie only also needs proof of the same origin (`:767`).
3. **What the route gives.** The handler returns
   `mcpServerResponse()` for each server
   (`server/routes/mcp-servers.ts:81-83`;
   `server/host/mcp-chat.ts:130-142`). The URL and the arguments are as
   saved. The environment and the headers are only flags that say "set"
   (comment at `server/routes/mcp-servers.ts:40`). So a key in a URL or in
   an argument went to each local process before this commit, a bot shell
   included.
4. **What did not change.**
   - The list of one bot, `/api/bots/:id/mcp-servers`, stays open to a
     loopback caller. It is built field by field and has no URL or
     argument (`server/routes/mcp-servers.ts:18-27`, `:91-96`). The test
     says so (`server/request-auth.test.ts:494-497`).
   - The rule acts only on the packaged desktop. A self-hosted server
     with no desktop token still trusts a loopback caller as the owner by
     default (`server/request-auth.ts:126`). There, each local process
     still gets the list. This is the theme of P99 in
     [`../../plan/security-model.md`](../../plan/security-model.md).
   - `GET /api/connectors/composio-sign-in` is still not in the list. The
     fact of the batch 23 section, item 5, stays true.
5. **No bypass by an encoded path.** The gate and the handler read the
   same `url.pathname` (`server/index.ts:12406`, `:12522`). A path with a
   percent escape matches neither, so it cannot reach the handler past
   the gate.
6. **Tests.** The path list is tested in
   `server/request-auth.test.ts:486-497`. An end-to-end test with the
   desktop token checks that a caller with no token gets no key
   (`server/request-auth.e2e.test.ts:68-88`).
7. **Another commit changes the same function.** `74723688cc` adds
   `/api/updates/clis` to the rule of `/api/updates/engines`
   (`server/request-auth.ts:718`). So a local program also gets 403 for
   the check of the AI command-line apps on the packaged desktop.

### 2. The other parts of `016ad5873d`

Other files own these parts. They are here because the commit is a
security commit of the release.

1. **Codex keys in an inline table stay out of the process arguments.**
   A custom Codex provider can write its bearer token or headers as an
   inline table (`http_headers = { Authorization = "..." }`). Before this
   commit, only a key written on its own line moved into the environment
   of the child. Now each form moves, and a value that is not a string is
   left out (`server/drivers/codex-config-provider.ts:1-4`, `:112`,
   `:127`, `:171`). The release problem: credentials in "process
   arguments" (v0.1.19) comes again.
2. **The broker limits a registration by the address of the caller.**
   The key of the limiter is the hash of `cf-connecting-ip`. An IPv6
   address is cut to its /64. The comment says that the key is never a
   header that the caller chooses
   (`cloudflare/composio-broker/src/common.ts:76-92`; used at
   `cloudflare/composio-broker/src/index.ts:442`).
3. **Added and then reverted in the same pull request.** The commit
   message lists tar 8, the overrides of dompurify and katex, a digest pin
   of the connector image and a list of known risks in `SECURITY.md`. The
   final diff of the merge has none of them. Theme: "a feature added, then
   removed or reversed".

### 3. A saved engine launch keeps no key of the bot's own MCP servers

1. **What the feature does** (`bfefcb28e6`, in v0.1.199). The server
   keeps the last launch of each bot in `engine-launches.json`, so that
   the first conversation after a start can start its engine while the
   person types (`server/engine-prestart-saved.ts:1-4`; the file is named
   at `server/index.ts:1652`).
2. **The security rule.** No bearer is written. Each bearer becomes a
   placeholder, and a launch that still holds a value shaped like a secret
   is not kept (`server/engine-prestart-saved.ts:19-24`, `:43-55`). The
   file has mode 0600 (`:99`).
3. **The hole, and its fix in the same release.** The launch of the
   bot's own MCP servers carries the person's keys after the Vault lookup,
   in names that no pattern knows (the comment gives `NOTION_KEY`, a
   database URL with its password, an `x-api-key` header). From
   `bfefcb28e6` to `d29f7bbd14` such a launch could be kept. The fix
   never keeps a launch that mounts a server of the kind `custom`
   (`KEYED_SERVERS`, `:27-41`, `:45`). At load, it drops such a launch
   that an earlier build wrote and writes the file again at once
   (`:77-86`). Both commits are in v0.1.199, so no release shipped the
   hole.
4. **Backups.** A workspace backup leaves out `engine-launches.json`,
   `prepared-threads.json`, `listen-url.json` and the cached tool lists
   (`server/workspace-backup.ts:49-50`).
5. **What stays.** The check for other launches is a list of patterns
   (`server/engine-prestart-saved.ts:21-23`). If a server of a kind other
   than `custom` carries a key of a shape that no pattern knows, that key
   is still written. This is derived from the code, not tested. The
   comment says that connected apps and "this computer" carry only the
   bearers of the app.

### 4. Where the MCP command sends its token

`a9229c37c4` (in v0.1.199). The MCP command of the reference runs with a
token in its environment. Before, with a token and no address set, it
stopped and asked for an address, so that the token never went out during
a probe of ports. Now, in that case, it reads only
`listen-url.json` in the data folder of the person
(`scripts/mcp-base-url.ts:122-135`).

1. The server writes that file with mode 0600, through a new file and a
   rename. It holds the bound loopback address and the process id, and no
   secret (`server/listen-url.ts:1-4`, `:19-33`).
2. The reader takes the record only when the process id is alive and the
   address is `http://127.0.0.1:<port>` (`server/listen-url.ts:40-58`,
   `:60-68`).
3. Before the token goes to the port, the command asks `/api/health`
   with no token. It sends the token only if the answer names the app
   (`scripts/mcp-base-url.ts:86-97`).
4. **What stays.** The health answer is public, so any program on the
   port can give the same answer. The check of the process id closes the
   case of a crashed server. It does not close the case of a reused
   process id. A note of the first wave of batch 25 says that the command
   "checks the app name only". That is not complete: it also checks the
   process id. The details belong to `mcp-server.md`.

### 5. A code file is stored and served as plain text

A note of batch 24 (from the team group), checked again at
`551b3a887f`. `00ad8bb789` changes these files in the range. Each cite
here was read at `551b3a887f`.

1. A file that a bot attaches and that has a code extension is stored
   and served as `text/plain; charset=utf-8`
   (`server/bot-attachment.ts:33`, `:212`;
   `server/code-files.ts:1-2`, `:3-9`). So a browser never runs it.
2. A download keeps the code name only for the extensions that no
   installed interpreter runs on a double-click (`SAFE_TO_OPEN`,
   `server/code-files.ts:11-18`, `:27`). Each other code file downloads
   as `.txt` (`server/message-file.ts:690`).
3. `.html`, `.svg`, `.exe`, `.ps1` and `.bat` stay refused with 415
   (`server/bot-attachment.test.ts:157-160`).
4. `00ad8bb789` (in v0.1.199) lets `attach_file` send a file from
   outside the folders at Full access on a self-hosted install. This
   batch did not read it. See "Not verified".

### 6. The places proxy can make a new bot on an own server

`b84219e765` ("behind a flag", in v0.1.199). This corrects part 4,
item 6, of the section "Changes up to `741b0e8684`", which says that a
bot on an own server goes "through the same routes and no more".

1. The comment now says "through the same routes, and one more": a new
   bot made there (`server/places/place-proxy.ts:19-25`).
2. `POST /api/places/<key>/bots` is forwarded as `POST /api/bots` of
   that server and nothing else (`create`, `:434-441`; the branch
   `making`, `:504`, `:518`).
3. The body may hold only `name`, at most 80 characters
   (`NEW_BOT_FIELDS`, `newBotAsked`, `:89-94`). The comment says that
   nothing else of this computer (its defaults, a model, a folder, tools,
   an id) goes to the server.
4. My Cloud never takes this route (`:510-511`).
5. The rules of part 4, item 6, stay, at new lines: only the app's own
   window (`ownWindow`, `:303-305`), a key with no session gets 404
   (`:512-515`), a 401 drops the session (`spent`, `:295-300`), and
   `setSession` is for the main process only (`:526-529`).

### 7. The office network connector

The file [`guarded-requests.md`](guarded-requests.md) has the facts, in
its section "Changes up to `551b3a887f`". Three of them change the
security model:

1. **A second build of the connector.** `34d3316e67` adds a Rust program
   that does the same work as `scripts/network-connector.mjs`
   (`connector/rust/README.md:3`). Both builds run on a machine of the
   office, outside the Cloud. Each keeps its own allow list, and "the
   Cloud can ask for anything, so its word is never taken"
   (`scripts/network-connector.mjs:6-7`).
2. **Old copies keep the old rule.** The release note of v0.1.199 says:
   "allow-list entries written with leading zeros now fail closed. If your
   office runs a connector downloaded before this release, download it
   again" (`announcements/releases.json:58`). The connector is one file
   that the office downloads (`server/network-connector-script.ts:8-20`).
   So an old copy keeps the parser that read `10.10.010.5` as
   `10.10.10.5` and then connected the text as sent (`e46ad1b918`). The
   claim is confirmed for #8961 (`e46ad1b918`). #8989 (`bed4ea486b`) does
   not change the allow list; an old copy also lacks its fixes.
3. **The Cloud cannot find an old copy.** Each build sends the version
   `"1"` (`scripts/network-connector.mjs:18`, `:139`;
   `connector/rust/src/link.rs:18`, `:233`). The value has not changed
   since the first connector (`1cd841ae0e`). The Cloud shows it
   (`server/network-connectors.ts:185`, `:209`), but it cannot tell a
   copy from before the release.

### 8. Notes of other batches, checked at `551b3a887f`

| Note (source) | Result |
|---|---|
| A routine for several bots skips the access checks (batch 24, `security/automations.md:157`, `lead.md:120`) | Already in part 8, item 1, of the section "Changes up to `741b0e8684`". The gap stays: the gate files have no diff in the range. Only lines move (part 11) |
| Code files are plain text (batch 24, `team/lead.md:132`, `team/A-files-chat.md:110`) | Applied: part 5 |
| The places proxy forwards the key of an own server (batch 24, `team/F-remote-site.md:215`) | Refused: already in part 4, item 6, of the section for `741b0e8684`. The new route is part 6 |
| `memberBotCreateViolation` for P445 (batch 24, `team/D-bot-look.md:195`) | Refused: P445 is not in this file or its plan. The function is at `server/request-auth.ts:662` |
| `botByThread` for a room thread (batch 24, `team/C-coordination.md:280`, `store/B-threads.md:154`) | Refused: already applied by batch 24 (part 4, item 1, of the section for `741b0e8684`) |
| The sudo hint, a reload that revokes MCP grants, the owner trust by default (batch 24, `security/bot-box.md:197-200`) | Refused: already in this file (sections for `741b0e8684` and `b73c43d5e`) |
| A failed `ATTACH` returns its connection string (batch 24, `security/chat-apps.md:162`) | Refused: already in part 8 of the section for `741b0e8684` |
| `mutatingPublicRoute` adds `/api/updates/clis` and `GET /api/mcp/servers` (batch 25, `store/C-server.md`) | Applied: part 1. The note gives `:712-715`; the lines are `:711-714` (comment `:711-712`, rule `:713-714`) and `:717-718` |
| The line shift of `request-auth.ts` is +2 and comes from `016ad5873d` only (batch 25, `store/E-shell.md`) | Applied with a correction: `016ad5873d` adds the two lines; `74723688cc` changes line 718 in place |
| The MCP command trusts the recorded port after a health check with no token (batch 25, `store/C-server.md`) | Applied with a correction: part 4 |
| `engine-launches.json` kept MCP keys between two commits (batch 25, `store/D-settings.md`) | Applied: part 3 |

### 9. Problems of `changelog.md` section 5

- **A secret or an access right in the wrong place.** Part 1 (a list
  that hands out keys to a local process), part 2 (keys in argv, a
  limiter keyed by a header), part 3 (keys in a file of saved launches),
  part 4 (where a token goes), and part 7 (an access rule in a copy that
  the server cannot see).
- **A feature added, then removed or reversed.** Part 2, item 3: five
  changes added and reverted inside `016ad5873d`. Part 3: a saved launch
  of a custom MCP server, added and taken back in the same release.
- **A turn or a wait that does not end.** The Node connector now stops
  after three links that never finish their close
  (`scripts/network-connector.mjs:24`, `:187`). See
  `guarded-requests.md`.
- **A file written over after a failed read.** The Rust connector reads
  a config that it cannot parse as "none" and, with a code, writes over
  it (`connector/rust/src/main.rs:119-122`, `:137`). See
  `guarded-requests.md`.
- **The approval model changed.** `00ad8bb789` (attach a file from
  outside the folders at Full access). Not read by this batch.

### 10. Corrections in place

- Section "Changes up to `741b0e8684`", part 4, item 6 (the places
  proxy): a note points to part 6.
- Section "Changes up to `741b0e8684`", part 7, the rows of
  `server/request-auth.ts`: a note gives the lines at `551b3a887f`.
- Section "Changes up to `741b0e8684`", part 8, item 1 (routines for
  several bots): a note points to part 11 for the new lines.

### 11. Lines that moved

From `741b0e8684` to `551b3a887f`, for each file that the sections for
`741b0e8684` and `68e42e6e61` cite and that changed. "from N: +d" means
that each line from N moves by d. This batch did not read the behaviour of
the commits that are not in the table at the top.

| File (lines at `551b3a887f`) | Rule | Commits |
|---|---|---|
| `server/request-auth.ts` (845) | from 713: +2 (line 718 changes in place) | `016ad5873d`, `74723688cc` |
| `server/request-auth.test.ts` (1038) | from 494: +1 | `016ad5873d`, `74723688cc` |
| `server/places/place-proxy.ts` (558) | from 20: +2, from 87: +9, from 357: +10, from 423: +21, from 485: +22, from 488: +24, from 495: +25 | `b84219e765` |
| `server/index.ts` (14915) | from 477: -1, from 12343: +53, from 14188: +51, from 14197: +52, from 14395: -19, from 14565: -137, from 14722: -235 | `897e11112c`, `a9229c37c4`, `2501e7f04d`, `bfefcb28e6`, `d4b921748a`, `379ab3015c`, `74723688cc`, `37e62952ef`, `8dfc8b0f8d`, `34057b388f`, `00ad8bb789` |
| `server/routine-input.ts` (148) | from 114: +3, from 140: +4 | `379ab3015c` |
| `server/routes/bot-link.ts` (424) | from 12: +2, from 42: +5, from 48: +17, from 50: +20, from 53: +25, from 57: +27, from 74: +29, from 80: +30, from 87: +32, from 125: +33, from 129: +36, from 131: +37, from 135: +38, from 141: +114, from 145: +115, from 163: +120, from 190: +121, from 195: +123, from 203: +132, from 206: +134, from 213: +138, from 215: +137, from 216: +147 | `d4b921748a`, `34057b388f` |
| `server/bot-link/dial.ts` (412) | from 25: +6, from 64: +10, from 72: +14, from 190: +30, from 193: +31, from 296: +32, from 329: +44, from 339: +45, from 351: +49, from 358: +50 | `34057b388f` |
| `server/bot-link/link.ts` (890) | from 736: +2, from 842: +3 | `a33378df64`, `d4b921748a`, `34057b388f` |
| `server/bot-link/link-state.ts` (96) | from 25: +2, from 35: +4, from 48: +6 | `a33378df64`, `d4b921748a` |
| `server/bot-link/protocol.ts` (139) | from 21: +4 | `d4b921748a` |
| `server/bot-link/link-peers.ts` (178) | no move (changes in place) | `a33378df64` |
| `server/bot-link-own.e2e.test.ts` (40) | from 23: +2 | `34057b388f` |
| `server/sessions.ts` (904) | from 93: +2, from 638: +3, from 689: +4 | `d4b921748a` |
| `server/sessions.test.ts` (938) | from 96: +14 | `d4b921748a` |
| `server/remote-sessions.test.ts` (628) | from 237: +2 | `d4b921748a` |
| `server/drivers/chat-mcp-tools.ts` (977) | from 17: +2, from 75: +4, from 89: +6, from 104: +15, from 128: +20, from 749: +35, from 765: +34, from 779: +36, from 833: +46 | `37e62952ef` |
| `server/drivers/claude.ts` (1794), `server/drivers/pi.ts` (1000), `server/bot-box/env.ts` (97) | no move (changes in place) | `3da8392808`, `bfefcb28e6`, `37e62952ef` |
| `server/engine-prestart.ts` (236) | from 16: +7, from 20: +8, from 65: +10, from 75: +2, from 78: +5, from 105: +6, from 189: +7 | `bfefcb28e6` |
| `server/host/browser.test.ts` (946) | from 26: +1, from 188: +15 | `37e62952ef` |
| `server/routes/instances.ts` (708) | from 31: +1, from 32: +2, from 135: -3, from 541: -2, from 549: -1 | `74723688cc` |
| `server/routes/tasks.ts` (508) | from 26: +1, from 61: +3, from 204: +5, from 208: +9, from 229: +17, from 233: +20, from 251: +21 | `897e11112c`, `bfefcb28e6` |
| `server/routes/update-check.ts` (141) | from 5: +2, from 11: +4, from 23: +5, from 82: +17, from 112: +19, from 121: +20 | `74723688cc` |
| `server/workspace-backup.ts` (1000), `server/workspace-backup-policy.ts` (187) | no move (changes in place) | `d29f7bbd14`, `a9229c37c4`, `13808e49bb`, `c4ec7ec5c6` |

Cites of the section for `741b0e8684` that change:

| Cite at `741b0e8684` | Line at `551b3a887f` |
|---|---|
| `server/request-auth.ts:702-729`, `:803-805` | `:702-731`, `:805-807` |
| `server/request-auth.ts:715-718` | `:717-720` (the rule of `:718` now also names `/api/updates/clis`) |
| `server/places/place-proxy.ts:19-22`, `:294-296`, `:286-292`, `:489-491`, `:501-503` | `:19-25`, `:303-305`, `:295-300`, `:512-515`, `:526-529` |
| `server/routine-input.ts:118` | `:121` |
| `server/index.ts:14331` (`standInAmong` of a routine body) | moved out of `index.ts` by `2501e7f04d`: `server/routes/routines.ts:66-72`. It still reads only `botId` |
| `server/index.ts:1402` (the link limits) | `:1401`; the lineage switch now also asks `botLink.link.dials()` (`d4b921748a`) |

### 12. Not verified

- The own-server pairing of the bot link (`d4b921748a`, `34057b388f`,
  `a33378df64`). It changes `server/routes/bot-link.ts` (+114 lines in
  one place) and `server/sessions.ts`, which older sections of this file
  cite. This batch did not read it. The owner is the bot-link or
  remote-site reader.
- The in-process built-in MCP of `37e62952ef`. It changes
  `server/drivers/chat-mcp-tools.ts`, which older sections cite for the
  bearers of the built-in tools. Not read.
- `00ad8bb789`: `attach_file` at Full access on a self-hosted install
  reaches a file outside the folders through the guarded opener of the
  owner. The commit message says that hidden folders, secret files and
  the data folder stay refused, and that a boxed turn gets no outside
  reach. Not read.
- Whether a reused process id can make the MCP command send its token to
  another program (part 4).
- The licences of the dependencies of the Rust connector. The eight
  direct crates are checked (see `guarded-requests.md`).

### 13. Facts from the other readers of this group

The lead of batch 25 checked these facts at `551b3a887f`. Other files of
this group give the full detail.

1. **A webhook patch checks the target that it leaves** (`3ac7ae16e9`,
   #8955, after v0.1.199). `PATCH /api/webhooks/<id>` now merges the
   patch with the stored row. Then it runs `webhookVisible` on the bot
   and the room of the result, with the ids trimmed as the store trims
   them (`server/routes/webhooks.ts:57-66`). A target that the viewer
   cannot see gets 404 "no such webhook", and nothing changes. Before
   the fix, the route checked only the stored row. So a viewer could
   move a webhook onto a bot or a room that is hidden from them. The
   routine routes moved to `server/routes/routines.ts` (`2501e7f04d`).
   Their checks still read only `body.botId`
   (`server/routes/routines.ts:66-72`), so the gap of part 8, item 1, of
   the section for `741b0e8684` stays open. See
   [`automations.md`](automations.md), section "Changes up to
   `551b3a887f`", point 3.
2. **A Local VM on the Podman service gives the Podman socket to the
   server** (`affd470475`, #9110, after v0.1.199). With `--local-vm`, the
   unit mounts the socket folder of the user's Podman, and a `podman`
   client, into the server container. It sets `CONTAINER_HOST`
   (`deploy/podman/install.sh:394-400`). The unit says: "That socket
   controls every container of this user: use a user that runs nothing
   else" (`:395`). Under the Podman service the box is off by default
   (`server/bot-box/detect.ts:87`), and the unit warns that "bots run
   unboxed" (`deploy/podman/install.sh:479-483`). So a bot process can
   reach a socket that controls every container of the user. This is the
   reverse of the box rule: the box refuses the Local VM because a Docker
   socket is root-equivalent (`server/local-vm-box.ts:1-3`). That an
   unboxed bot process gets `CONTAINER_HOST` in its environment is
   derived from the code, not run. See [`bot-box.md`](bot-box.md),
   section "Changes up to `551b3a887f`", parts 1 and 2.
3. **A test switch in production code of the bot link.** A server dials
   My Cloud over plain `http` when `OMB_TEST_LOOPBACK_CLOUD` is `"1"`
   (`server/routes/bot-link.ts:67-69`). The comment says that no install
   sets it. The test runner passes it to its child
   (`scripts/control-omb.ts:180-181`). `66d931cf01` (#9032, in v0.1.199)
   puts the name on the server-only list of the box, so a boxed bot does
   not get it (`server/bot-box/env.test.ts:58`). Main failed its tests for
   14 commits before that fix. See [`bot-box.md`](bot-box.md).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line number in this section is at `3597bf62b6` (2026-12-10, the
version commit of the tag v0.1.201). The range starts at `551b3a887f`.
It holds the tag v0.1.200 (`a475ee0999`, 2026-12-09). The six commits
that this batch reads are only in v0.1.201 (`git tag --contains` names
v0.1.201 only). One fact of part 12 comes from `06283592b4`, which is in
v0.1.200 and v0.1.201. The notes of v0.1.200 are in
`announcements/releases.json:1-40`. The notes of v0.1.201 are not in that
file at `3597bf62b6`. The report is `.research/security.md` in the
worktree `update-security-b26`.

Only the server part of each commit is read. Tests are read by their
names, not run. "The browser extension" is the extension of the reference
project for the Chrome browser.

| Change | Commit | File and line | Part below |
|---|---|---|---|
| The browser extension signs in to each place of the person, with a session that the gate narrows | `15d2d6af85` (#9163) | `server/request-auth.ts:634-656`, `:837-857`; `server/routes/extension-login.ts:1-5` | 1 |
| A webhook confines its work only on a Team Cloud, and only the turn it starts | `fc917b752e` (#9223) | `server/host/outside-lineage.ts:1-6`, `:78`, `:86-100`, `:136` | 2 |
| A phone paired to the owner's computer sets up engines, keys, memory, skills and the approval level of a bot | `372ee8c9fb` (#9126) | `server/request-auth.ts:678-687`; `server/routes/instances.ts`; `companion/src/routes.ts` | 3 |
| A signed-in member views and controls the Local VM of a bot | `4af3a242ed` (#8984) | `server/request-auth.ts:610-616`, `:619-631`; `server/desktop-viewer-targets.ts:103-132` | 4 |
| A sign-in code from mail can be a 4-digit number that looks like a year | `f5f87de1ef` (#9123) | `server/email-code.ts:81-87`, `:101-105` | 5 |
| The fetch of a routine script reaches public addresses only | `36f5e324bc` (#9256) | see [`guarded-requests.md`](guarded-requests.md), section "Changes up to `3597bf62b6`" | 6 |
| A stray `%` in the mail server URL of the sign-in no longer stops the sign-in | `06283592b4` (#9030) | `server/sign-in-mail.ts:33`, `:46`, `:50` | 12 |

### 1. The sign-in of the browser extension

**Who may start it.** `POST /api/auth/extension-login` runs before the
gate (`server/index.ts:12443`). The route refuses each of these
(`server/routes/extension-login.ts:146-154`):

1. A body that is not JSON, or an `Origin` that is not one of the
   trusted extension origins. The trusted origins come from
   `OMB_EXTENSION_IDS` (`server/index.ts:2340`). Each id must be 32
   letters from `a` to `p`, and with no value, no extension is trusted
   (`shared/mausbot-protocol.ts:1-10`).
2. A hosted workspace, a server that the desktop app does not run, and a
   loopback caller under `service` trust.
3. A request through a proxy, or to a host that is not loopback.

The file says why the origin is not a proof: "The pinned extension origin
filters out web pages; it proves nothing about the caller"
(`:1-5`). Any program on the computer can start a sign-in.

**How the session is made** (`server/routes/extension-login.ts`):

1. The extension sends a PKCE challenge (S256), a grant challenge, its
   installation id, a device name and its version. The installation id
   is `mbx_` plus 22 base64url characters (`shared/session-end.ts:1-6`).
2. The server keeps the request for 10 minutes (`:20`). At most 5
   requests wait, and at most 2 from one source (`:25-26`, `:169`). A new
   start from the same copy replaces its older request (`:164-166`).
3. The extension shows a code to the person. The desktop never shows it.
   The person types it in the desktop. Only Electron main can confirm it
   (`desktopMain`, `:287`). The compare is in constant time (`:267`).
   Three wrong codes deny the request (`:30`, `:272`).
4. Main sends "allow" with at most 64 grants, in a body of at most 64 KiB
   (`:27`, `:101`, `:314`). Each grant is a short code for one place of the person
   (a Cloud, a team, a server) that the desktop made
   (`shared/extension-login.ts:70-94`). A request that ended while the
   body was read opens nothing (`:317`).
5. For a first sign-in, the server opens a pairing with the scopes
   `admin` and `client` and the installation id, and redeems it at once
   (`:233`). The token stays in memory.
6. The extension collects the token, the grants and the environment one
   time only, with the PKCE verifier. The server compares the SHA-256 of
   the verifier in constant time (`:196`). An allowed session that nobody collects
   in 2 minutes is revoked (`:22`, `:130`).

**Renewal.** A copy that is signed in sends
`POST /api/auth/extension-login/renew` with its bearer token. The session
must be of the same installation. The server asks main over the private
parent port. Main answers with new codes for the places that it granted
before. No card shows and the person does not click (`:311`, a renewal
needs no confirm). At most 30 renewals an hour are allowed (`:28`,
`:255`).

**Other ways to sign in the extension.**

1. `GET` and `POST /pair/extension` run before the gate
   (`server/index.ts:12429`). A person who is signed in to a place in the
   browser gets a code bound to the PKCE challenge and the installation,
   for 60 seconds, with the scopes of that browser session
   (`server/routes/pair-extension.ts:17`, `:98`). The route refuses a
   session of a team portal, a session of the extension, a link session
   and a token session. The code goes back in the URL fragment through a
   meta refresh. The page has `default-src 'none'` and cannot be framed.
2. `POST /api/auth/email/app-verify` gives the token in the body, never as
   a cookie. It needs an origin from the trusted extension list, an
   installation id and the platform `chrome`
   (`server/routes/email-sign-in.ts:13`, `:46-49`, `:94`, `:97`).
3. `POST /api/auth/member-code` (a new row of `CLIENT_ALLOW`,
   `server/request-auth.ts:375`): an email session with no portal makes a
   code with the scope `client` only, for 180 seconds, and only for its
   own installation (`server/routes/member-code.ts:12`, `:33`).
4. The Admin service of a Cloud can sign a pairing with an installation,
   `renewal` and `fresh` (`server/cloud-home.ts:247-249`, `:275`).
5. A pairing code that the extension redeems binds the installation of
   the extension when the request has a trusted extension origin
   (`server/index.ts:12464`; `server/sessions.ts:602`).

**What the session may reach.** The gate narrows a session that has an
installation id, whatever scopes it records
(`server/request-auth.ts:634-656`, `:837-847`):

1. The three own routes of the extension: renewal, and the ticket and
   state of its browser link (`:640-644`).
2. Else, a route that a `client` session reaches, minus five kinds that
   make a code, a key, a sign-in or a lent computer: team phone pairing,
   shared computers, `phones/self`, `bots/<id>/bot-api` and
   `team-move-in` (`:647-651`).
3. Each other route gets 403 (`:838-840`). The handlers see the scopes
   `["client"]` (`:847`).

| Caller | Route rule (new or changed) | What it gives |
|---|---|---|
| Any local program with a trusted extension origin, on a desktop-run server | `POST /api/auth/extension-login` (before the gate) | A request that waits for the person to type the code |
| Electron main only (`desktopMain`) | confirm, allow, remove of a request | A session of the extension and codes for each granted place |
| The desktop window or main (`desktopViewer`) | list, deny | The waiting requests, with no code or token |
| A session of the extension | renew, browser link ticket and state; each `client` route except five | Chat device rights, approval answers included |
| A person signed in to a place in a browser | `/pair/extension` | A 60-second code with the scopes of that browser session |
| An email session with no portal | `POST /api/auth/member-code` | A 180-second `client` code for its own copy |
| The Admin service of a Cloud (signed body) | `POST /api/cloud/installation-removed` | Ends the sessions of one copy, and on a Team Cloud only those of the signed member |

**What the identity still reads.** The narrowing applies to `auth.scopes`.
Some handlers read the scopes that the session records:
`actorKey` (`server/index.ts:960`), `cloudOwnerSession` (`:1028`) and
`cloudCardRefusal` (`:1048-1050`). So on a personal Cloud the extension
session of the owner counts as the owner for identity, and it may answer
the cards that only the owner may answer (`:1062`). The rows
`POST /api/bots/<id>/respond` and `POST /api/threads/<id>/respond` are
`client` rows (`server/request-auth.ts:453-454`). Their handler takes
`allow`, `deny` or `answer` and checks only `cardAnswerRefusal`
(`server/routes/bot-messages.ts:709-714`). The gate gives the extension
the scopes `["client"]` (`server/request-auth.ts:847`). So that check
refuses its answer to a card for team memory or for an outside write
(`server/index.ts:1059-1060`). On a server with one owner it refuses no
other card (`:1063`, `sharedMembership` at `:860-861`). So a token that
the browser extension holds can approve a tool call of a bot.

The same token can confirm the card of a routine script. A script card
exists only below Full access: at Full access the script applies with no
card (`server/routine-request-script.ts:1-3`,
`server/routine-requests.ts:988`). `POST /api/threads/<id>/respond` finds
the routine card and calls `resolveAndSendRoutine`
(`server/routes/bot-messages.ts:786`, `:814-828`). When the card waits for
script approval, that function calls `routineRequests.resolve`
(`server/index.ts:9139-9143`). When the person confirms the card, the
server applies the code that the card shows (`server/routine-request-script.ts:1-3`). The team setup
and the MCP branches pass `ownerReview`
(`server/routes/bot-messages.ts:724-725`). The routine branch does not
(`:726-732`, `:822-828`). Each run of the script works in
a turn of its own, on a thread that no conversation has
(`server/host/routine-script-tools.ts:1-5`). How a tool call of that run
behaves below Full access was not checked (part 11).

**How a copy is removed.**

1. Devices > Remove now calls `removeDevice`
   (`server/index.ts:12628`). For a session of the extension it removes
   every session of that copy for that person
   (`server/sessions.ts:950-953`, `:937-948`).
2. Electron main can remove a copy after the account signed the computer
   out (`server/routes/extension-login.ts:34`, `:290-291`).
3. The Admin service sends a signed removal
   (`server/routes/cloud-signed.ts:38`, `:155-171`).
4. A removal stays. A later code for that copy is refused with 403
   `installation_removed` (`server/sessions.ts:603-604`), unless the code
   comes from a fresh sign-in that the place trusts (`restore`). Such a
   sign-in lifts the removal (`:957-962`). A lift by one person adds that
   person to `except`, at most 100 names (`server/session-ends.ts:84-95`).
5. A listing shows a copy by an opaque group key (`mbg_`, a SHA-256 of
   the installation and the email), never by its installation id
   (`server/sessions.ts:257`; `server/session-ends.ts:101`).

**Why a credential ended.** A dead credential now gets a 401 with a
`code`: expired, signed out, removed, left the team, unknown
(`server/request-auth.ts:43-47`, `:851-857`; `server/sessions.ts:404-411`).
The server keeps the reason for 30 days, at most 10,000 rows, by the
SHA-256 of the token, never the token (`server/session-ends.ts:10-11`,
`:38-52`).

**What is on disk.** `sessions.json` now has `ended` and
`removedInstallations` beside `sessions` (`server/sessions.ts:113-116`,
`:342`). The file stays mode `0600`, written atomically (`:338-345`). No
token or verifier is written. The token of an allowed sign-in stays in
memory until it is collected.

**Risks found** (derived from the code, not run):

1. **A downgrade widens the session of the extension to admin.** The
   session records `admin` and `client` (`server/routes/extension-login.ts:233`). Only
   the optional field `installation` narrows it. v0.1.200 has no such
   field (`a475ee0999:server/sessions.ts` has no `installation`), and its
   `z.object` drops unknown fields. The data format stays `writes: 2`
   (`server/data-format-released.json`), so v0.1.200 opens a data folder
   that v0.1.201 wrote. After a downgrade, each session of the extension
   is a full owner session.
2. **A bad field fails open.** The field is
   `.regex(...).optional().catch(undefined)` (`server/sessions.ts:110`).
   A value that does not match becomes "no installation", and the session
   keeps its recorded `admin` scope.
3. **Removals can be lost.** `ended` and `removedInstallations` use
   `.optional().catch(undefined)` (`:115`). One bad row drops the whole
   list, and the next `persist()` writes the file without it (`:342`).
   v0.1.200 also drops both lists on its next save. Then a removed copy
   can pair again.
4. **A renewal needs no person.** A thief who holds the token and the
   installation id can ask for new codes for each granted place while the
   desktop runs (`:311`). The limit is 30 an hour.
5. **The token can approve.** See "What the identity still reads". It
   can also confirm the code of a routine script below Full access.

### 2. Webhook confinement on a solo Cloud, a desktop and a Team Cloud

**Before** (at `551b3a887f`): a conversation that an outside event (a
webhook, an app event) reached got a mark `outside` on its task, for
good. `mark`, `carry` and `settle` set it, and `settle` ran at each start.
On a Team Cloud each later turn in that conversation ran confined, a
person's own line too. On a solo Cloud a routine made from outside ran
confined. Off a Cloud nothing was confined, but the mark stopped a level
from going down a hand-off.

**After** (`server/host/outside-lineage.ts`):

1. The record is on the work, not on the conversation. A run, and the
   origin `{kind: "outside", event: true}` that each hand-off of that work
   carries (`server/peer-provenance.ts:22-23`, `:49`).
2. Only a Team Cloud confines what an outside event starts
   (`eventsConfined`, `:78`).
3. On a Team Cloud a turn is confined when its routine was written by
   outside work, or when an outside event's run is the running turn
   (`:91`). A person's own line in that conversation runs at the level of
   that person. The words of the event stay in the history.
4. On a solo Cloud only a routine that a Bot API key's conversation wrote
   runs confined (`:92`).
5. On a desktop and a self-hosted server nothing is confined. A webhook
   turn can now hand its level down, because `handsNoLevel` needs a Cloud
   home that is not solo (`:136`). The same is true on a solo Cloud.
   (The two paths are a Chief of Staff's level down a hand-off, and the
   sender's level into a thread that a bot opens. See part 13, item 2.)
6. Confined work may now reach a conversation that holds work an outside
   event handed there (`mayReach`, `:109-111`). This holds only on a Team
   Cloud (`eventsConfined`, `:78`, `:110`).
7. The lineage no longer reads the old mark. The Bot API host still
   writes `outside: true` (`server/bot-api-host.ts:239`). (Other files
   still copy the field. See part 13, item 4.)

| Place | Turn an outside event starts | What that turn starts (a routine, a hand-off) | A person's later line there | Level down a hand-off |
|---|---|---|---|---|
| Team Cloud | confined before and after | confined before and after | confined before, own level after | refused before and after |
| Solo Cloud | own level before and after | confined before, own level after (a routine that a Bot API key's conversation wrote stays confined) | confined before, own level after | refused before, allowed after |
| Personal Cloud with a guest | own level before and after | a routine it makes is outside work's and runs confined (`:113-122`) | own level | refused before and after (`:136`) |
| Desktop or self-hosted | own level before and after | own level before and after | own level | refused before, allowed after |

The solo Cloud cells come from the test expectations that the commit
changed from `true` to `false` (`server/outside-lineage.e2e.test.ts`, the
cases "solo-routine-run", "solo-brief" and "owner-line-solo").

This is a change of the approval model. The commit removes a rule that
older releases added (the permanent mark), so it is also "a feature added,
then reversed".

### 3. The phone of the owner sets up engines and bot settings

A paired phone is a loopback request with a companion device, or with the
header that the companion sets (`server/request-auth.ts:220-223`). It
reaches only the list of the companion (`companion/src/routes.ts`).
`372ee8c9fb` adds to that list:

1. The install of an engine CLI, engine accounts and servers (add,
   change, rename, hide, remove).
2. The memory of a bot: read, write a file, revert a journal entry.
3. Saved command permissions of a bot: add and remove.
4. Skills of a bot: import from a link, switch, remove, write a command.
   A folder upload stays refused (`server/routes/bot-skills.ts:89-91`).
5. The inbox of the owner: read, count, mark read or unread, and done
   (`companion/src/routes.ts:288-291`, `c8201856b2`). See part 13,
   item 5.

The bot patch of the owner's phone may now set `hidden`, `approvalMode`,
`acknowledgeLocalAuto`, `fallback` and `mcpServers`
(`server/request-auth.ts:678-687`). The handler still refuses a move out
of Custom and Auto on This computer with no `acknowledgeLocalAuto`
(`server/routes/bot-patch.ts:636-653`). That confirmation is only a field
of the body, and the phone may now send it. This is a change of the
approval model. A raise from the phone writes no log line (part 13,
item 6).

A key that a phone sends goes only to an `https` address, or to plain
`http` on this computer (`server/provider-key-check.ts:24-26`, `:61-64`,
`:67`; `server/routes/instances.ts:104-116`). A search for Ollama from a phone
looks only on this computer. A host on the private network over `https`
is not refused. On the LAN listener, each route that carries a key must
come through the encrypted session (`companion/src/proxy.ts`,
`KEY_CARRYING`). The desktop save of a phone key does not pass the
server check. So `electron/credential-patch.mjs` keeps a second copy of
the same rules (`isPhoneProviderUrl`, `PHONE_KEY_FIELDS`).

**The key test of a phone.** `POST /api/keys/test` from a phone must
carry the key that the phone pasted, never a saved key
(`server/routes/status.ts:153-156`). For an OpenAI-compatible key the
test now goes to the address that the phone typed. That address must pass
`isPhoneProviderUrl` (`https` only, `server/provider-key-check.ts:22-26`).
For every other kind the test goes to the saved address. It also goes
there when the typed address fails the rule
(`server/routes/status.ts:176-177`). Before
`372ee8c9fb` a phone's address was never used ("never its own URL" in
the old comment). The computer records the result for the typed base
(`:181-183`). As above, a host on the private network over `https`
passes.

### 4. A member views and controls the Local VM of a bot

`CLIENT_ALLOW` rows now have a `feature` and a `memberOnly` flag
(`server/request-auth.ts:353-358`). Five new rows give a session with an
email the Local VM routes of a bot when the server runs one VM for each
bot (`:610-616`). The flag is on only off a Cloud
(`server/index.ts:12515`). The handlers check the level of the member on
that bot (chat or edit), the bot is not hidden, and the computer is not a
VPS, a team computer, a Cloud or This computer
(`server/desktop-viewer-targets.ts:103-110`, `:114-132`). A member gets no
setup commands (`:29-41`). Because the gate of the browser extension asks
`requiredScope` with the member flag (`server/request-auth.ts:655`), an
email session of the extension reaches these routes too.

How the gate reads the rows (`server/request-auth.ts:619-632`):

1. `requiredScope(method, path, features, member)` skips a row whose
   `feature` is not `true` in `features` (`:627`), and a `memberOnly` row
   when `member` is false (`:628`). With no row, it returns `admin`.
2. `member` is true when the session has an email that is not empty after
   a trim (`:837`).
3. A session of the browser extension does not call `requiredScope` for
   its needed scope. Its needed scope is always `client` (`:841`). The
   reach check before it does call `requiredScope` with `member`
   (`:838-840`, `:655`). So the trace of the paragraph above holds.
4. The gate computes the flag in each request
   (`perBotLocalVm: !CLOUD_HOME && localVmMode(cfg) === "per-bot"`,
   `server/index.ts:12515`, inside `handleRequest`). So a change of the
   Local VM mode opens or closes the five rows at the next request. This
   is derived from the code, not run.

### 5. A year-shaped sign-in code

A code from 1900 to 2099 is now taken when a code word on the same line
names it ("code is 2026") (`server/email-code.ts:81-87`, `:101-105`). The
rules of the file stay: no model reads the mail, the sender must be of
the site, and only one candidate counts (`:1-5`). No change of the
security model.

### 6. The public-only fetch of a routine script

See [`guarded-requests.md`](guarded-requests.md), section "Changes up to
`3597bf62b6`".

### 7. Notes of other batches, checked at `3597bf62b6`

| Note (source) | Result |
|---|---|
| The dial route of the bot link takes only the owner's own sign-in, never loopback (batch 25, `team/A-remote.md`, `team/lead.md:61`) | Applied: `ownersOwn` refuses a token, a fixed-term, a guest, a move-in, a link and an invite session (`server/routes/bot-link.ts:187-188`, `:236-239`). The switch stays local only (`:300`). `0065274935` adds a commands grant behind the same check (`:219-235`, `:286`, not read in full) |
| A fixed-term session never renews (batch 25, `team/G-mentions.md`, `team/lead.md:121`) | Applied: `fixedTerm` (`server/sessions.ts:96-97`), set by `issue({expiresInMs})` (`:688-689`, `:742-744`), never renewed (`:837`) |
| An invite sign-in is limited by its user id prefix (batch 25, `team/A-remote.md`) | Applied: an invite session reaches only the pair route, one time (`server/routes/bot-link.ts:80`, `:84-89`). It carries the scopes of the owner who made it, and lasts `INVITE_MS` (`server/host/bot-link-host.ts:176-179`). Only the user id prefix limits it |
| `openFileSavedSince` refuses only dot parts and the data folder (batch 25, `team/C-files-chat.md`) | Applied: the function refuses a path with a part that starts with a dot, and a path in the roots it is given (the data folder) (`server/message-file.ts:538-567`). A file outside the folders that changed in this turn passes it. At Full access it runs before the guarded opener of outside files (`server/bot-attachment.ts:134-145`), so a secret-named file that a bot wrote in this turn passes with no check of its name. No change in the range |
| The webhook patch checks visibility; the routine body checks `botId` only (batch 25, `team/B-places-team.md`, `security/lead.md:38`) | Already in part 13 of the section for `551b3a887f`. At `3597bf62b6` the stand-in check still reads only `botId` (`server/routes/routines.ts:66-72`). `routine-input.ts` changed for routines of several bots (`cb448ef3c0`), not read |
| `GET /api/mcp/servers` and `/api/updates/clis` in `mutatingPublicRoute` (batch 25, `team/G-mentions.md`) | Already in part 1 of the section for `551b3a887f`. The lines are now `server/request-auth.ts:775-778`, `:782` |
| The test switch `OMB_TEST_LOOPBACK_CLOUD` (batch 25, `security/lead.md`) | Already in part 13. The switch is now `server/routes/bot-link.ts:72` |

### 8. Problems of `changelog.md` section 5

- **A secret or an access right in the wrong place.** Part 1: the scope
  that narrows the extension is an optional field, and the recorded scope
  is `admin`. A token in a browser extension can approve a tool call,
  and confirm the code of a routine script (part 1).
  Part 3: the owner's phone sets the approval level.
- **A file written over after a failed read.** Part 1, risk 3: a bad row
  of `ended` or `removedInstallations` drops the list, and the next save
  writes over it (`server/sessions.ts:115`, `:342`). The older case stays:
  a JSON parse error at load gives an empty registry (`:315-324`).
- **The approval model changed.** Part 2 (webhooks), part 3 (the phone
  sets `approvalMode`), part 4 (members control a Local VM).
- **A feature added, then reversed.** Part 2: the permanent `outside`
  mark.
- **A turn or a wait that does not end.** None found. The fetch of a
  routine script has no time limit of its own (see
  `guarded-requests.md`).
- **Work done two times or lost.** None found in these commits.

### 9. Corrections in place

- Section 3.7, "Pairing", item 1: a note says that the route is now
  `server/routes/pairing-code.ts` (`server/index.ts:12599`).
- Section 3.10, item 1: a note says what a phone may now set (part 3).
- Section 3.3, step 2, item 5: a note says that the gate narrows a
  session of the browser extension, and that some rows need an email
  (parts 1 and 4).
- The table of stored data, the row "Sessions": a note gives the new
  fields `installation`, `ended` and `removedInstallations` (part 1).
- Section "Changes up to `551b3a887f`", part 1: a note gives the lines at
  `3597bf62b6` (part 10).
- Part 1, "What the identity still reads": the sentence "that check
  refuses nothing" was not exact. It is replaced: the check still refuses
  the extension's answer to a team memory card and an outside write card
  (`server/index.ts:1059-1060`).
- From the catch-up after batch 26 (part 13): part 2, items 5 and 7, and
  part 3 (the list and the paragraph of the bot patch) get notes that
  point to part 13. Part 3 gets the lines of
  `server/routes/instances.ts` and `server/routes/bot-skills.ts`, and a
  fifth item for the inbox.

### 10. Lines that moved

From `551b3a887f` to `3597bf62b6` (hunk headers of `git diff -U0`).
"changed" means that the line itself changed.

| File (lines at `3597bf62b6`) | Rule | Commits |
|---|---|---|
| `server/request-auth.ts` (915) | from 7: +1, from 38: +3, from 40: +9, from 345: +14, from 360: +16, from 594: +23, from 597: +28, from 600: +29, from 605: +53, from 625: +64, from 775: +68, from 780: +69, from 787: +70. Lines 344, 596 (`requiredScope`, now `:619-631`), 684 and 773-774 (the scope check, now `:841-847`) changed | `15d2d6af85`, `372ee8c9fb`, `4af3a242ed` |
| `server/sessions.ts` (989) | many hunks; read at `3597bf62b6` | `15d2d6af85` |
| `server/index.ts` (14888) | from 401: +1, from 461: +3, from 632: +5, from 716: +4, from 1917: +5, from 1996: +6, from 2046: +7, from 2333: +8, from 2741: +9, from 2776: +11, from 4445: +19, from 4463: +20, from 4600: +8, from 4648: +4, from 4662: -3, from 4736: -9, from 6273: -8, from 6308: -10, from 7579: -11, from 8638: -7, from 9145: -6, from 9149: -5, from 9372: -4, from 11024: -5, from 11036: -9, from 11075: -10, from 11094: -27, from 11126: -25, from 11134: -24, from 11282: -22, from 11289: -20, from 11917: -19, from 12323: -18, from 12447: -17, from 12450: -16, from 12479: -14, from 12644: -43, from 13423: -44, from 13436: -33, from 13582: -34, from 14386: -33, from 14509: -32, from 14512: -31, from 14536: -30, from 14539: -29, from 14541: -28, from 14558: -27. A line inside a hunk changed | the six commits and others of the range (`git log` lists them) |

Cites that change:

| Cite at `551b3a887f` | Line at `3597bf62b6` |
|---|---|
| `server/request-auth.ts:702-731` (`mutatingPublicRoute`) | `:766-795` |
| `server/request-auth.ts:711-714`, `:717-720` | `:775-778`, `:781-784` |
| `server/request-auth.ts:805-807` (the window check) | `:875-877` |
| `server/request-auth.ts:83-85` (`ownerOrAdmin`) | `:92-94` |
| `server/request-auth.ts:126` (the owner default of a self-hosted server) | `:135` |
| `server/request-auth.ts:662` (`memberBotCreateViolation`) | `:726` |
| `server/index.ts:12406`, `:12522` (one `url.pathname`, the gate call) | `:12388`, `:12508` |
| `server/index.ts:1652` | `:1656` |
| `server/index.ts:1401` (the link limits) | `:1405` |
| `server/index.ts:3843` | `:3854` |
| `server/index.ts:12618-12650` (`POST /api/auth/pairing`) | moved out: `server/routes/pairing-code.ts`, called at `server/index.ts:12599` |
| `server/routine-input.ts:121` | `:132` |
| `server/routes/routines.ts:66-72` | no move |
| `server/sessions.ts:93-94`, `:690-692`, `:781` (`fixedTerm`) | `:96-97`, `:742-744`, `:837` |
| `server/sessions.ts:95` (`deviceKind`), `:101` (`audience`), at `26a102f16` | `:100`, `:106` |
| `server/sessions.ts:405` (`openPairing`), `:423` (the pairing keeps `homeAddress` and `audience`), at `2bd09a761d` | `:435`, `:454` |
| `server/sessions.ts:573` (the session gets `homeAddress` at the exchange), at `2bd09a761d` | `:629` |
| `server/sessions.ts:436-439` (`hasGuests`), `:442-445` (`homeAddresses`), `:449-454` (`pairedAgain`), at `2bd09a761d` | `:470-473`, `:476-479`, `:483-488` |
| `server/sessions.ts:464-467` (`hasOtherPeople`), at `68e42e6e61` | `:498-501` |
| `server/sessions.ts` (catch-up, part 13): `renew` and `revoke` | `:833-837`, `:925` |

### 11. Not verified

- The tests of the six commits were read by name only, and not run.
- The Electron side of the sign-in (main's card, the renew handler, the
  grants that main makes) is out of scope (backend only).
- That v0.1.200 runs with a data folder of v0.1.201 was derived from
  `server/data-format.ts` and the old schema, not tried.
- `server/host/bot-link-host.ts` (the scopes of an invite session) and
  the commands grant of `0065274935` were not read.
- Whether `levelOf` can return no level. Two member checks of part 4
  accept `level === undefined` (`server/desktop-viewer-targets.ts:119`,
  `:129`). The viewer check does not (`:108-109`).
- The `enterprise/` side of the workspace sign-in of the extension
  (never read, by rule). The seam file `server/enterprise.ts:84-90` gets
  `extensionOrigins` and `environment`.
- How a tool call of a routine script run behaves below Full access, and
  whether a person sees it (part 1). Only
  `server/host/routine-script-tools.ts:1-25` was read.
- That a change of the Local VM mode opens the member rows at the next
  request (part 4) was derived from the code, not run.

### 12. Facts from the other readers of this group

The readers of batch 26 checked these facts at `3597bf62b6`. The lead
checked each line again.

1. **The mail server URL of the sign-in keeps a stray `%`**
   (`06283592b4`, #9030, in v0.1.200 and v0.1.201). The server reads the
   SMTP login only from `OMB_SIGNIN_SMTP_URL`
   (`server/account-signin.ts:57`). The user name and the password now go
   through `decoded`: it tries `decodeURIComponent` and keeps the text as
   typed when that throws (`server/sign-in-mail.ts:33`, `:46`, `:50`).
   Each part is decoded all or nothing: in `100%user` the `%` stays, and
   `p%40ss` becomes `p@ss` (`server/sign-in-mail.test.ts:18-19`). Before,
   a `%` that starts no escape threw `URIError`. The throw came before any
   contact with the mail server. The lines below are at `3597bf62b6`, and
   the flow around them did not change:
   - When `OMB_SIGNIN_SMTP_FROM` is not set, `from()` threw (`:62`).
   - Else the transport threw when `send()` made it (`:76`). `send()`
     awaits it in its `try` and throws the same error again (`:80-89`).
   - The caller catches the error and writes its message to the log. It
     answers 502 with the text "the mail server refused it", because a
     `URIError` is not a `SignInMailError`
     (`server/account-signin.ts:121-125`). The commit message says the
   same. No secret reaches the answer. The same commit fixes the proxy
   login of a remote MCP server (see
   [`custom-mcp-servers.md`](custom-mcp-servers.md)).
2. **The browser extension confirms a script card.** See part 1, "What
   the identity still reads".
3. **The member flag of the gate.** See part 4, "How the gate reads the
   rows".
4. **The key test of a phone.** See part 3, "The key test of a phone".

### 13. Notes of the store and team worktrees, checked at `3597bf62b6`

Batch 26 ran this file at the same time as the engines worktree, and before
the store and team worktrees. The catch-up after batch 26 checks the notes
that those three worktrees left for this file. Each line below was read
again at `3597bf62b6`. The report is `.research/security-model.md` in the
worktree `catchup-security-b26`.

| Note (source) | Result |
|---|---|
| The outside lineage changes, and `routinesKeptAtSharing` keys on `apiThread` (engines, `approvals.md:81`, `lead.md:18`) | Applied: item 1. Parts 2.1 to 2.7 already had the lineage change. The file is `server/cloud-routine-level.ts`, not `server/host/` |
| `fc917b752e` removes the mark and `settle`, and webhook work hands a Chief's level down off a Team Cloud (team, `lead.md:23`) | Applied: item 2. The removal of the mark was already in part 2. A Chief's level is one of two paths: a thread that a bot opens also takes the sender's level (`server/host/spawn-level.ts:51`) |
| `confinedWork` and the narrower `cloudGuestDriven` (team, `lead.md:38`) | Applied: item 3 |
| `outside` is "Read by nothing" (team, `places-remote.md:98`) | Applied with a correction: item 4. Three files still copy or set the field |
| A companion phone reaches the inbox routes as the owner (store, `lead.md:107`, `E-shell.md:159`) | Applied: item 5 |
| Members reach the Local VM routes of a bot (store, `C-server.md:96`, `:184`) | Refused: already in part 4 |
| The owner's phone may set `approvalMode`, `fallback` and `mcpServers` (team, `onboarding-images.md:205`) | Refused: already in part 3 |
| The owner's phone may raise a bot to Full with no log line and no loosened entry, and the field list is header-gated (team, `bot-profile.md:102`) | Applied with a correction: item 6. The header gate only narrows a caller |
| The records blocks of a browser page and of a pick (team, `chat-files.md:122`) | Applied: item 7. The pick is the bot's own browser, not the browser extension |
| The lines of `server/sessions.ts` moved (team, `places-remote.md:103`) | Applied: part 10, table "Cites that change" |
| A line that says the server has no `uncaughtException` handler (store, `lead.md`, last bullet) | Refused: this file has no such line |

1. **A routine that stays the owner's when a Cloud becomes shared.**
   `routinesKeptAtSharing` keeps the routines that a bot made in a
   conversation where only the owner spoke. Before `fc917b752e` it left
   out a conversation that a webhook reached (`outsideThread`). Now it
   leaves out only a conversation where a Bot API key wrote
   (`server/cloud-routine-level.ts:58-66`). `apiThread` is true when a
   line of the conversation has `via: "api"`
   (`server/cloud-home-settle.ts:49`, `:106`). `ownerSpokeOnly` also no
   longer refuses a conversation with a webhook post. Lines that bots and
   webhooks posted do not count as speech (`:11-19`). The same
   function feeds `ownersRoutinesMadeInChat` (`:50-56`), which is the
   proof for lending and memory (`:1-3`). The commit message says that a
   routine that a webhook run made on a solo Cloud is "still not proven
   the owner's alone for lending". The effect on lending was not traced
   (see "Not verified" below).
2. **The two ways a level comes down.** Part 2, item 5, says that a
   webhook turn on a desktop, a self-hosted server or a solo Cloud can
   now hand its level down. `handsNoLevel` gates two paths:
   - **A Chief of Staff's level down a hand-off.** `handedDown` gives a
     level only when a Chief of Staff conversation is at or above the
     sender (`server/host/delegated-level.ts:34-46`, `:49-51`). It checks
     `handsNoLevel` on the thread of the sender and on the thread of that
     Chief (`:51`). The level is the level of the Chief's conversation
     (`:52`). The server wires it in at `server/index.ts:3057`.
   - **The sender's level into a thread that a bot opens.** A thread
     that a bot opens from a conversation (its own new thread, a burst
     child, a thread of a teammate from a hand-off) starts at the level
     that the person chose in that conversation
     (`server/host/spawn-level.ts:1-3`, `:43-52`). A level above the
     target bot's own needs `mayRaise` (`:51`). The server sets
     `mayRaise` to false when `handsNoLevel` is true, when a person who is
     not the owner drives the conversation on a Cloud, and on a hosted
     workspace without its policy (`server/index.ts:3853`). A
     conversation with no level that a person chose, or the conversation
     of a routine run, gives no level (`spawn-level.ts:41-42`).

   The same check also refuses to hand outside work to a teammate on
   another server (`server/host/remote-teammate-handoff.ts:70-71`,
   `:123`, wired at `server/index.ts:3840`).
3. **Confined work stays out of memory after its turn.**
   `confinedWork` is true for confined work. On a Team Cloud it is also
   true for work that an outside event drove, after its turn ended, and
   for a run of an outside event that ended before its turn started
   (`server/host/outside-lineage.ts:124-133`). The server asks it before
   a memory capture (`server/index.ts:5065`), before the transcript of a
   skill review (`:5274`) and before a line of the daily log (`:5342`).
   `cloudGuestDriven` first returns true while the running turn was
   started confined (`outside-lineage.ts:88`, `confinedNow`, wired to
   `guestDrivenTurns` at `server/index.ts:2752`). On a Team Cloud it then
   looks only at the writer of the routine and at the run of an outside
   event (`outside-lineage.ts:91`).
4. **No rule reads the old mark.** The schema comments say "Read by
   nothing" (`packages/phone-protocol/src/wire.ts:133`,
   `shared/team-backup.ts:51-52`). The field still moves: the Bot API
   host sets it (`server/bot-api-host.ts:239`), the merge of a Cloud chat
   sets and copies it (`server/cloud-chat-merge.ts:144`, `:251`), a fork
   copies it (`server/store-forks.ts:60`), and a team backup writes and
   restores it (`server/team-backup.ts:65`, `:213`). The set `outside` in
   `server/cloud-home-settle.ts:52`, `:66`, `:94` is a different thing:
   the routines that a conversation of a Bot API key made or changed.
5. **The owner's phone reads and marks the owner's inbox** (`c8201856b2`).
   The list of the companion now has `GET /api/inbox` and
   `/api/inbox/count`, `POST /api/inbox/read-all` and
   `POST /api/inbox/<id>/read`, `unread` or `done`
   (`companion/src/routes.ts:288-291`). Only these four rows of that file
   were read. A request with the companion token, the header
   `x-<product>-companion: 1` and a device id is a loopback caller with
   the owner scopes (`server/request-auth.ts:862-870`). Each other form
   gets 403 (`:864-869`). `placeInboxViewer` gives the inbox of the owner
   to each loopback caller whose trust is not `service`
   (`server/host/place-inbox.ts:63-66`). On a personal Cloud the rule of
   the owner of that Cloud comes first (`:65`).
6. **A raise from the phone leaves no log line.** The bot patch keeps a
   list `loosened`: `outbound`, `connectorScopes`, `phoneApps`,
   `fallback`, `managedSections`, `section`, `alwaysAllow`, `mcpServers`
   and `toolScope` (`server/routes/bot-patch.ts:714-741`). `approvalMode`
   is not in the list. A loosened change waits for idle bots and writes a
   warning only for a loopback caller off the desktop, with no `Origin`
   (`:742-750`). So off the desktop (a headless or self-hosted server), a
   local script with no session can raise a busy bot to Full: it gets no
   409 and writes no warning. The comment calls this a "Known gap": off the packaged
   desktop these changes are "one curl from the bot they constrain"
   (`:712-713`). The companion path needs the desktop token
   (`server/request-auth.ts:863`), so it reaches the server of the
   desktop app, where `DESKTOP_MANAGED` is true (`server/index.ts:755`,
   passed in at `server/routes/bot-patch.ts:111`). So a raise to Full,
   a new fallback engine or a new MCP server from the phone writes no log
   line. The comment says: "Full access applies from any client that can
   reach this API" (`server/routes/bot-patch.ts:614`). The field list of
   part 3 applies only to a request with the companion header
   (`:131-135`). This is not a gap. A companion token with no header gets
   403 (`server/request-auth.ts:864-869`). A caller with no token on the
   packaged desktop gets 403 for a change with no desktop header
   (`:875-877`, section 3.3, step 5.3). Off the desktop a caller with no
   token is the full owner already. The paired-device refusals of the engine
   routes are `server/routes/instances.ts:104-116` and `:596-598`. The
   refusal of a skill folder from a phone is
   `server/routes/bot-skills.ts:89-91`.
7. **Words from a web page reach the model only in a records block.**
   - A typed send can carry a `page` from the browser extension
     (`72ec5f7865`). The schema takes only `http` and `https` addresses,
     because "a local file address would point the bot at the person's
     own disk" (`server/browser-page.ts:8-12`, `:19-20`). The comment of
     the function: "everything the page wrote reaches the model only
     inside one records block" (`:26-27`). The address, the title, the
     selected text and the page text go into that block, after a lead
     sentence of the server (`:33-45`). The source text says that "it is
     the page speaking, not the person" (`:23-24`).
   - A pick in the bot's own browser (`e6447a8aed`) is not the browser
     extension (`server/pointed-browser.ts:1-2`). Each pick becomes one
     line in one records block (`:37-47`, `:54`). The comment says that
     each field except the kind, the name of the picture and the note is
     the page's own word (`:1-2`). Only the note of the person goes
     outside the block, as the words of the person (`:51`, `:55`). After an edit
     the bot is told to check the result (`:33`).
   - `recordsText` and `recordsBlock` are in `server/records-block.ts:74`,
     `:79`. Batch 23, item 12 of "New facts", has how that file defuses a
     marker. This catch-up did not read the two functions again.

**Not verified** (this part):

- Whether a routine that a webhook run made on a solo Cloud is now lent
  or used for memory after the Cloud becomes shared
  (`ownersRoutinesMadeInChat`, `server/cloud-routine-level.ts:50-56`).
- The rest of `companion/src/routes.ts`. Only the four inbox rows were
  read.
- Which webhook turns run in a conversation with a level that a person
  chose, so that a thread they open takes that level. The conversation of
  a routine run gives none (`server/host/spawn-level.ts:41`).
- The older cites of `server/sessions.ts` in section 3.6 (at `ed8cb7278`)
  are not mapped to `3597bf62b6`.
