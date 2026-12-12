# Plan: Team backups and export

The proposals from the research file
[`../research/features/team-export.md`](../research/features/team-export.md)
(batch 15, reference commit `238f2c67e`, the version commit of v0.1.187).
The steps, the pull requests and the order are in [`README.md`](README.md).
The author decides each proposal. Then it becomes a decision, a pull request
or a choice, and its text leaves this file. A path that starts with
`crates/`, `docs/plan/`, `docs/research/`, `docs/decisions.md` or
`docs/comparison.md` is ours. All other paths are in the reference project.

- **Steps:** none yet. The rows are in the group "no". P829 and P830 follow
  rules that already apply to step 6 and to `AGENTS.md`. P826 extends P429,
  and P835 adds facts to P411.
- **Update of 2026-12-01:** the research file has the section "Changes up
  to `54a74441f` (v0.1.190)". A proposal that the changes touch has a
  "Note (v0.1.190)" line, with lines at `54a74441f`. The new proposal is
  P1157. The main session gives it its P-number.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
  section "New proposals from the update to `26a102f16` (v0.1.195)" reads
  only the commits from `eb9059671` to `26a102f16`. The new proposal is P1577.
- Batch 23 (2026-12-07): the one note of batches 20, 21 and 22 was
  applied. The section "Corrections at `68e42e6e61` (batch 23)" is at the
  end. No new proposal.
- Batch 24 (2026-12-08): updated to `741b0e8684` (after v0.1.198). One
  new proposal, P1729, in the section "New proposals from the update to
  `741b0e8684`" at the end.
- Batch 25 (2026-12-09): updated to `551b3a887f` (after v0.1.199). No new
  proposal. One fact for P828, and moved lines for P1729, in the section
  "Changes up to `551b3a887f`" at the end.
- **State:** all open. Decide P827 (the export contract as a type) and P826
  (one import rule) first.
- **The main finding:** the reference keeps the export contract in comments
  and in a schema that strips unknown fields, not in a type
  (`server/package-export.ts:161`). An import is not one transaction
  (`server/team-backup.ts:261-270`), and an imported bot runs at Full
  (`packages/phone-protocol/src/approval-mode.ts:76`).

## Proposals

### P826 (plan, later with P429, `bot-core` module `import`). One import rule for every item and every path

Each imported item (skill, routine, MCP server, connected app, grant) arrives
off, and only a person action turns it on. An imported bot starts at Ask.
This extends P429 from skills to all items and to the level.

- **Problem in the reference:** an imported bot runs at Full access, and
  four paths turn items on at once: the skill template route with
  `enabled: true` (`server/routes/bot-skills.ts:53-56`), the CLI team file
  (`server/headless/team-file.ts:229`), and skills from this computer with
  no scan warning (`server/imported-skills.ts:351-354`). Duplicate takes the
  settings of the New-bot template, which can be on
  (`src/lib/bot-duplicate.ts:16-26`; P411). Commit `593fd1c5a` (v0.1.109) changed imported
  bots from Ask to the Full default; the comment had said "every imported
  bot starts on Ask". Release problems: "The approval model changed"
  (changelog section 6, v0.1.109) and "The person's own engine config
  reaches the bots" (`675fee6a4` then `4127e2990`, v0.1.113).
- Options: (a) an imported bot starts at Ask, whatever P120 decides for a
  new bot; (b) it follows P120. Conflict: option a differs from P120 when
  P120 chooses Full. Recommendation: a.
- New facts for P429: at `238f2c67e` the rule for skills from this computer
  is `server/imported-skills.ts:351-354`, and the bot import is
  `server/index.ts:13407-13409`. P429 now cites both lines.
- Source: `server/package-import.ts:332-348`; `server/team-backup.ts:196-197`;
  `packages/phone-protocol/src/approval-mode.ts:76`;
  `docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md:51-53`;
  record section 3.14.
- **Note (v0.1.190):** the skill template route is at
  `server/routes/bot-skills.ts:54-57` (at `54a74441f`). A new path, the
  skill folder from this computer, arrives off, but only because
  `installSkill` has the default `enabled: false`
  (`server/routes/bot-skills.ts:98`; `server/skills.ts:546`). Each path
  still decides the start state on its own. So our rule gets one input
  value, for example `Trust`, that each import path must give, and one
  test with a table of every import path and its start state. The record
  of section 3.14 is that table. See P1157.

### P827 (decision, at the first export, `bot-protocol` module `package`). The export contract is a type

The package type has no field for a credential, a transcript, a grant, an
approval level, a model or a folder. A routine in a package has no on or off
field. An import uses `deny_unknown_fields` semantics that report each
dropped field to the person.

- **Problem in the reference:** the contract depends on a schema that
  strips unknown fields and on each exporter. The team exporter writes the
  publisher's on or off state of routines (`server/package-export.ts:665`),
  and a later step must force it off (`server/share.ts:272`). Two exporters
  are dead code, one with no redaction (`createBotPackageExport`,
  `server/package-export.ts:161-266`; `createLibraryPackageExport`, `:780`).
  The format still carries `approval` and `seed.memory`
  (`shared/package-format.ts:328-358`). Release problem: "A secret or an
  access right in the wrong place" (v0.1.182: in a published template
  "anything that looks like a key or token stops the publish").
- Why: better than the reference. The compiler refuses a wrong export.

### P828 (plan, only if we build a team backup, `bot-core` module `export`). A backup holds no access fields, or names them

- **Problem in the reference:** the backup text says "account connections,
  model settings and permissions are not included"
  (`shared/team-backup.ts:13`), but the file carries `connectorTools` and
  `toolScope` (`server/team-backup.ts:120-122`), and the import applies the
  file's `toolScope`, `hidden` and `chiefOfStaff` (`:196-197`). A Chief
  reaches the bots of its department, so a file gives an access right.
  Release problem: the theme "A secret or an access right in the wrong
  place" (6 of 6 periods). No release note names this case: partly a
  judgment call.
- Options: (a) no access fields in a backup; (b) the fields travel, the
  import shows them, and a person confirms each one. Recommendation: a.
- Note: record section 8 says the team backup itself should stay out of the
  plan (the full workspace backup covers the move between own computers).
- **Note (v0.1.190):** a backup now keeps the title mode of each
  conversation (`titleMode`, `shared/team-backup.ts:50`;
  `server/team-backup.ts:63`, `:208`, `:251` at `54a74441f`). It is not an
  access field, so this proposal does not change. If we build a backup, it
  keeps the title mode, so a title that the person wrote stays manual.

### P829 (follows AGENTS.md, `bot-core` module `import`). An import is one transaction

- **Problem in the reference:** each record is saved on its own, and a
  compensating rollback deletes new records after an error
  (`server/team-backup.ts:261-270`; `server/package-import.ts:506-518`). A
  crash between two saves leaves part of a team. A rollback leaves a
  picture from a package in the attachments store
  (`server/index.ts:2697-2700`; `server/attachments.ts:629`). Release
  problems, by theme: "The same work done or delivered two times, or lost"
  (for example v0.1.108, "never append or rerun a queued send twice after
  a crash") and "State lost at a restart or a crash" (for example
  v0.1.165). No release note names the import case, so P829 is partly a
  judgment call.
- Why: our rule already says that a state change writes its rows and
  events in one transaction. No new decision: a test that kills the import
  at each step and finds no new row.

### P830 (new facts for changelog section 7, step 6, `bot-core`). Four more files for the typed load and save

- **Problem in the reference:** `<data>/share/templates.json`
  (`server/share.ts:293-306`), `share/team-library.json`
  (`server/team-templates.ts:44-51`, `:88`, `:113`), the skill choices of
  each bot (`server/imported-skills.ts:80-90`, `:449`) and the index of
  skills from this computer (`:63-72`, `:309-340`) count as empty after a
  failed read, and the next save loses every other entry. Release problem:
  "A file written over after a failed read" (v0.1.103, v0.1.107,
  v0.1.151).
- Why: follows our existing answer. Add these cases to its test.

### P831 (plan, with P832 or templates, `bot-cli`). A CLI team file grants nothing by itself

Only if we build a CLI team file. An approval level, Auto on this computer
or a Chief scope from the file needs a flag on the command line. A skill
from the file arrives off. `team export` writes with mode 0600 and refuses
to write over a file without `--force`.

- **Problem in the reference:** `team apply` sets the level for all
  threads, `acknowledgeLocalAuto` and `acknowledgePeerScope` from the file
  with no prompt (`server/headless/team-apply.ts:74-90`, `:282`), and its
  skills are on (`server/headless/team-file.ts:229`). `team export` writes
  the level and the folder with the default mode and writes over the file
  (`team-apply.ts:433-447`, `:454`, `:484`). Release problems: "A secret or
  an access right in the wrong place"; "A file written over after a failed
  read" applies only in part (no read fails first). The theme has
  examples in v0.1.178 ("Automations stay within the accounts each bot may
  use") and v0.1.181, but no release note names the team file. Partly a
  judgment call: it is the owner's own file.

### P832 (decision, with the first export, `bot-desktop` and `bot-cli`). One shareable export from the start

The template folder is the only shareable export. No "legacy" route. A
test keeps the feature page equal to the code (P121).

- **Problem in the reference:** it built a team package export, a library
  export, a preset export and a backup export, then removed three in one
  commit (`05948b876`, v0.1.166). Three documents and one UI text still
  describe the removed paths (`docs/verification/team-backups.md:84-103`,
  `docs/presets.md:93-97`, `src/locales/en.json:6640`). Release problem:
  "A feature added, then removed or reversed".

### P833 (choice, judgment call, with templates). Ask before a second import of the same file

Keep "only adds". Store the digest of each imported file, and the window
asks "You added this file on <date>. Add another copy?".

- **Problem in the reference:** a second import adds a full second copy
  with no question (`server/team-backup.test.ts:367-368`;
  `server/package-import.test.ts:151-161`). No release problem names it:
  a judgment call. The author can keep the reference.

### P834 (choice, judgment call, with templates, `bot-core` redaction module). Side files get the same scrub

- **Problem in the reference:** the scrub of names, email addresses, phone
  numbers and home paths skips the side files of a skill
  (`shared/publish-scrub.ts:235`). A download, a Team Cloud library and the
  person's own repository keep them (`server/share.ts:277-283`). The
  release problem (v0.1.182) is about keys, and keys in side files are
  already refused (`shared/skill-files.ts:63-70`). So this is a judgment
  call.

### P835 (new facts for P411, `bot-desktop` and `bot-core`). Duplicate

- The menu items are now `src/components/SidebarBotMenu.tsx:347` and
  `:464-466`; the bot panel has Duplicate too
  (`src/components/bot-panel/bot-actions.ts:31`).
- No guard against a second request, unlike `newBot`
  (`src/state/store.tsx:2483-2495` compared with `:2497-2517`).
- Each copy is "<name> copy", with no unique name step
  (`src/lib/bot-duplicate.ts:31`).
- A team User sends `{}`, so the copy takes the template's restrictions,
  not the source's (`:17`).

## New proposals from the update to `54a74441f` (v0.1.190)

The update read `fa1a92378..54a74441f`. The research file has the facts in
its section "Changes up to `54a74441f` (v0.1.190)". Each line of the
reference here is at `54a74441f`. The main session gives the P-number.

### P1157 (plan, with P826 and P429, `bot-desktop` and `bot-core` module `import`). A skill folder from this computer: the window sends the contents, and the skill arrives off

Follow the reference. The desktop shell reads the folder that the person
picks and sends its files as contents, `{files: [{path, base64,
executable}]}`. The server never reads a path that the window gives. It
checks the encoding, the limits (200 files, 16 MiB, 2 MiB for each file, a
depth of 8) and each path, skips and reports a path that leaves the
folder, keeps binary side files and scripts, and gives a scan warning for a
script. The skill arrives off.

- Source: `server/routes/bot-skills.ts:20-28`, `:84-102`;
  `electron/skill-folder-plan.mjs:2`; `electron/folder-pickers.mjs:18`;
  `shared/skill-import.ts:58-65`;
  `src/components/bot-settings/SkillsSection.tsx:331`; tests
  `server/routes/bot-skills.test.ts:144-187`; commits `8675e2cf7`,
  `3f1d7f2ce`.
- **Problem in the reference:** the folder path arrives off only because
  `installSkill` has the default `enabled: false` (`server/skills.ts:546`).
  In the same file the skill template route turns a skill on at once
  (`server/routes/bot-skills.ts:54-57`). Nothing ties a new path to the
  rule. The release problem: "A secret or an access right in the wrong
  place". The new path keeps the rule, so this is partly a judgment call.
- Better than the reference: the start state comes from the `Trust` input
  of the note on P826, not from the default of `installSkill`. The picker
  problems are a typed enum that the window words in the language of the
  person, as in the reference.
- Why: a request that carries a path would let any client of the server
  read a folder of the computer. The reference refuses it (test
  `server/routes/bot-skills.test.ts:176-187`). The release problem: "A
  secret or an access right in the wrong place". This follows the
  reference.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the commits from `eb9059671` to `26a102f16` (the tag
v0.1.195, 2026-12-04). The research file has the facts in its section
"Changes up to `26a102f16` (v0.1.195)". Each line number in this section
is at `26a102f16`. The proposal has a temporary label (P1577). The main
session gives the P-number. No earlier proposal of this file is wrong or
not needed after the update, so none is marked "Overtaken by v0.1.195".

The update moved some lines that this file cites. P826 now gives the line
of the skill template route at `26a102f16` (`server/routes/bot-skills.ts:53-56`).
The "Note (v0.1.190)" lines and the section "New proposals from the update
to `54a74441f`" keep their lines at `54a74441f`.

### P1577 (plan, with P829 and P826, `bot-core` module `import`). Every part of one import is in one transaction, and a cut part is reported

- **Problem in the reference:** the move imports a package, and then a
  separate request writes the pages and files of the bot into its folder
  (`server/routes/setup-import.ts:88-106`). The rollback of the package
  import does not cover that write (`server/package-import.ts:506-518`).
  When the whole `MEMORY.md` passes 256 KB, the seed keeps only the
  handover section, and the memories of the bot are not in the package
  (`shared/grok-import.ts:561-564`). The release problem: "The same work
  done or delivered two times, or lost" (6 of 6), new in v0.1.194
  (`ea6a3fee34`, `d5b6b04439`).
- What: an import that brings a bot with its pages, files and memory
  writes all of them in one transaction, or it writes none. When a part
  does not fit a limit, the import refuses it by name and says so in its
  result. It never cuts a part in silence.
- Why: P829 already makes the package import one transaction. P1577 says
  that the parts that come with a bot belong to the same transaction.
  [`onboarding.md`](onboarding.md) P1573 asks the same for the merge of the
  parts of one export. The main session can give both one P-number.

### New facts for older proposals

- **P826** (one import rule): since v0.1.195 a package adds MCP servers up
  to 100 in all. The limit of 20 shared servers is gone
  (`server/package-import.ts:265-266`, `server/mcp-registry.ts:117`,
  `:125-127`, `b13a408317`). The connections still arrive off.
- **P828** (a backup holds no access fields): the key of the link of the
  move, `grok-connector-key`, is in the list of files that never leave the
  computer (`server/workspace-backup-policy.ts:58`). `32c9432277` took it
  out of the list, and `3a1718652b` put it back 12 minutes later. So the
  rule depends on a regex that each new secret file must join by hand.
  A typed list of secret files, with a test that each secret file is in
  it, supports P828.

## Corrections to earlier files (not proposals)

- `docs/comparison.md:222`: a package is a JSON document, and a template is
  a folder whose `bot.md` or `team.md` holds the package as YAML front
  matter (`shared/package-format.ts:441-482`; `shared/share-folder.ts:1-6`).
- `docs/research/features/bot-profile.md` 3.11: the new line numbers above.
- `docs/research/features/onboarding.md`: the wiring is at
  `server/index.ts:12224`; the result texts are at
  `src/locales/en.json:3811-3812`; the file modes on Windows are 0600.
- `docs/research/reference-features.md`: rows 164, 165, 166, 168 and 319 are
  done in `features/team-export.md`. Rows 323 (`team-sharing.md`) and the
  `team apply` and `team export` parts of 370 (`headless-cli.md`) are
  mostly covered by the same file.
- `docs/research/changelog.md` section 8 has "team import only adds" at
  v0.1.25. The commit found here (`a6c2b7a31`) is first in v0.1.55. Check
  which is correct.

## Corrections at `68e42e6e61` (batch 23)

Batch 23 applied the one note of batches 20, 21 and 22 for this file. Each
line below is at `68e42e6e61` (the tag v0.1.198). No proposal changes, and
there is no new proposal.

- **P828 (the fact about the key of the link).** The regex of the files
  that never leave the computer is now
  `server/workspace-backup-policy.ts:73` (`:58` at `26a102f16`). It still
  names `grok-connector-key`. A second hand-made list came above it for
  the thread rows of SQLite (`threadRowsFile`, `setAsideRegistryCopy`;
  `744cd23460`, v0.1.196, and `37ad3184ba`, v0.1.198). This supports P828
  again: each new file that must not leave joins a regex by hand.
- **The move to the Cloud** lists the runs of the routines once
  (`server/cloud-send-kinds.ts:157`, `:161`; `464a8dcacc`, v0.1.198). No
  proposal of this file depends on it.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684` (upstream main, 2026-12-07). One commit of the range changes
this file: `8ca8c84cb8` (`team apply` checks each model and effort before
it writes a bot).

- **P1729 (plan, with P831, `bot-cli`, follows the reference with one
  change). A team file is checked whole, before any write.** Only if we
  build a CLI team file.
  - **Problem in the reference:** `team apply` now lists every bad
    engine, model and effort in the plan pass, before any write
    (`server/headless/team-apply.ts:181-196`, `:368`). But it checks only
    the bots that name a `model` (`:184`). A bot with an effort and no
    model, and a bot whose model changes while `botPatch` keeps its old
    effort (`:64-73`, `:69`), pass the check. The server refuses such a
    bot at its write (`server/index.ts:2599-2602`), after earlier bots are
    written, and the run stops part way (`server/headless/team-apply.ts:380-382`).
    The same happens for an engine that is not available at the plan
    (`:188`). The release problem: none yet. The commit came after
    v0.1.198 (upstream issue #8703), so no release note names it. The
    nearest theme is "The same work done or delivered two times, or
    lost". This is a judgment call: a re-run of the file carries on, so
    the author can keep the reference.
  - What: follow the reference: one plan pass that writes nothing, one
    error with every refusal, and the levels of the model first, then of
    the engine (`packages/phone-protocol/src/effort-levels.ts:9-16`). The
    one change: the plan pass computes the final model selection of each
    bot, the same value that the write will send, and checks that value.
    So the check covers an effort alone and a kept effort too. The engine
    capability gives the levels (`AGENTS.md`: engine behaviour is gated by
    capability flags).
  - Why: the check and the write use one value, so a refusal at the write
    cannot come from a case that the check did not see.
  - Options: (a) follow the reference: check only the bots that name a
    model. (b) check the final selection of each bot.
  - Source: `server/headless/team-apply.ts:64-73`, `:181-196`, `:355-389`;
    `server/headless/team-apply.test.ts:267-278`; `server/index.ts:2599-2602`.

### Notes from `741b0e8684` for proposals that exist

- **P831.** Its cites of `server/headless/team-apply.ts` move: `:74-90` is
  `:75-91`, `:282` is `:289`, `:433-447` is `:440-454`, `:454` is `:461`,
  `:484` is `:491`. The rule does not change.

## Changes up to `551b3a887f` (v0.1.199 and after)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. One commit of the range changes this feature:
`379ab3015c`. No new proposal.

- **P828 (a backup holds no access fields).** A new fact that supports
  option a. A routine can now name the connected mail and calendar
  account that its checks read (`accounts`). The team backup leaves that
  field out (`server/team-backup.ts:131-138`), the document has no field
  for it (`shared/team-backup.ts:165`), and a test checks that the
  restored routine has none (`server/team-backup.test.ts:215-225`). The
  move to a Cloud leaves it out too (`server/cloud-send-kinds.ts:42-45`).
  The reference drops this access field, but by a comment and a list of
  fields that each new field must stay out of, not by a type. So it
  supports P827 too: a backup type with no field for an account.
- **P826 (one import rule).** No change. A restored routine still arrives
  off (`server/team-backup.ts:261`).
- **P1729 (a team file is checked whole).** No change in
  `server/headless/`. The effort check of the server moved:
  `server/index.ts:2599-2602` is `:2598-2601`.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The commits of this group change no file of this
feature. Three commits of other groups change a fact. No new proposal.

- **P828 (a backup holds no access fields) and P834 (the same scrub for
  side files).** A new fact for both. Since `01b5742ee3` a team backup
  carries the script of a routine, its code and its args, as they are
  (`server/team-backup.ts:139-140`). The args can be any JSON
  (`shared/team-backup.ts:173`, `args: z.unknown()`). The same export
  passes the memory files through `redactSecretsInText`
  (`server/team-backup.ts:18-25`), but not the script. So a key that a
  person put in the args of a script goes into the file. If we build a
  team backup: a script travels only after the same scrub as memory, and
  the import shows that it has code, so the person approves it again.
- **P826 (one import rule).** No change. A restored routine still arrives
  off (`server/team-backup.ts:265-266`). A routine with a script is left
  out where scripts do not run (`:263-264`). Whether the import result
  says so was not read (research file, section 9).
- **P1157 (a skill folder from this computer).** A new fact that supports
  it: the folder route now refuses a request from a paired phone
  (`server/routes/bot-skills.ts:89-91`, `372ee8c9fb`). The folder comes
  only from the window of the computer.
- **P1729 (a team file is checked whole).** No change. `server/headless/`
  changes only for `doctor --recover` (`fc7eb31a5b`) and a test import
  (`15d2d6af85`). The effort check of the server moved:
  `server/index.ts:2598-2601` is `:2606-2609`.
- **Lines of older cites.** `server/team-backup.ts:131-138` is
  `:132-142`. `shared/team-backup.ts:165` does not move. The full list is
  item 5 of the research section.
- **P828 and P1577 (added in the batch 26 catch-up).** The cite of P828
  for the move, `server/cloud-send-kinds.ts:42-45`, does not move:
  the file has no commit in the range. A new fact for P1577 (a cut part
  is reported): the list of moved routine fields has no `script` either
  (`:44-45`, used at `:226` and `:332`). So a script routine reaches the
  Cloud with no script. When it is on, it starts the AI on each tick
  (`server/team-backup.ts:139-140`). A second move removes the accounts that a
  person chose on the Cloud (`:341-344`). Nothing tells the person.
  Research section "Changes up to `3597bf62b6`", item 6. Derived from the
  code, no test.
