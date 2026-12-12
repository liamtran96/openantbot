# Team backups and export

The record of how the reference project moves bots out of one workspace and
into another. It covers these parts:

- the export contract and the private team backup
- packages, templates and skills in a package
- the rule that imported items stay off
- the clone (Duplicate) and the restore of archived bots
- the team file of the CLI.

- Reference: the reference project at commit `238f2c67e` (2026-11-29), the
  version commit of v0.1.187. There is no release v0.1.187 yet. The newest
  release note is v0.1.186.
- **Update of 2026-12-01.** This file is correct for the changes in the
  section "Changes up to `54a74441f` (v0.1.190)" at commit `54a74441f`, the
  tag v0.1.190 (2026-12-01). The citations in that section, and each
  citation with "at `54a74441f`", are at `54a74441f`. A statement that this
  update corrected has the note "(changed in v0.1.190)". All other
  citations are at `238f2c67e`.
- Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The
  section "Changes up to `26a102f16` (v0.1.195)" reads only the commits
  from `eb9059671` to `26a102f16`. This file was last updated before
  `eb9059671`, so the update changes only what that range changes. Each
  citation of `server/skills.ts`, `server/routes/bot-skills.ts`, its test
  and `server/routes/setup-import.ts` outside the dated sections is at
  `26a102f16`. The citations of `server/index.ts`, `server/store.ts`,
  `server/request-auth.ts`, `server/section-context.ts` and
  `server/routes/bots-create.ts` moved before this range, and section 9
  lists them.
- Batch 23 (2026-12-07) read no new range. It applied the one note of
  batches 20, 21 and 22 for this file, checked at `68e42e6e61` (the tag
  v0.1.198), in the section "Changes up to `68e42e6e61` (v0.1.198), batch
  23".
- Batch 24 (2026-12-08) updated this file to `741b0e8684` (upstream main,
  2026-12-07, after v0.1.198). It read the commit `8ca8c84cb8` of the
  range `68e42e6e61..741b0e8684` and applied two notes, in the section
  "Changes up to `741b0e8684` (after v0.1.198)".
- Batch 25 (2026-12-09) updated this file to `551b3a887f` (upstream main,
  2026-12-08, after the tag v0.1.199 `e096d48b4c`). It read the range
  `741b0e8684..551b3a887f`. One commit changes this feature: `379ab3015c`
  (a team backup leaves out the mail and calendar accounts of a routine).
  The facts and the moved lines are in the section "Changes up to
  `551b3a887f` (v0.1.199 and after)".
- Batch 26 (2026-12-12) updated this file to `3597bf62b6` (the tag
  v0.1.201). It read the range `551b3a887f..3597bf62b6` for the cited
  files. Three commits of other groups change a fact here: a backup
  carries the script of a routine (`01b5742ee3`), the `outside` mark is
  read by nothing (`fc917b752e`), and a paired phone cannot add a skill
  folder (`372ee8c9fb`). See the section "Changes up to `3597bf62b6`
  (v0.1.200 and v0.1.201)". A line that it corrected in an older section
  has the mark "(corrected in batch 26)".
- Rows of [`reference-features.md`](../reference-features.md), all in the
  group "no":
  - 164: "Rule: an imported skill, connector, routine or MCP server stays off
    until a person turns it on".
  - 165: "The export contract: an export never has credentials, transcripts,
    memory or grants".
  - 166: "The private team backup: your bots, with transcripts and memory,
    between your computers".
  - 168: "Export of one bot, and a clone of one bot".
  - The `team-backups.md` row (319): "Team backups (the export is legacy,
    the import works), team templates, skills in a package, restore of
    archived bots".
- Part 44 of [`README.md`](../README.md). The author chose to analyze these
  rows on 2026-11-29.
- Nine readers read the files in groups: `g1-plans-docs`, `g2-team-backup`,
  `g3-package-export`, `g4-package-import`, `g5-setup-import`,
  `g6-team-templates`, `g7-ui-and-clone`, `g8-cli-and-wiring` and
  `g9-index-diffs` (the commit diffs of `server/index.ts`). They ran on Opus
  5.5.
- The lead read these reference lines and confirmed the claims about them:
  - `server/routes/teams.ts:57-69`, `:145-153`, `:179-199`.
  - `shared/team-backup.ts:11-13`, `:98-101`.
  - `server/team-backup.ts:36-53`, `:114-128`, `:183-200`, `:256-270`.
  - `server/package-export.ts:161-162`, `:660-667`, `:699-709`.
  - `server/package-import.ts:1`, `:266-276`, `:334-358`, `:432-438`,
    `:506-518`.
  - `server/skills.ts:537-546`, `server/imported-skills.ts:80-90`,
    `:349-355`.
  - `packages/phone-protocol/src/approval-mode.ts:74-80`,
    `shared/package-format.ts:356-360`, `:384-387`.
  - `server/store.ts:1416-1460` (what `deleteBot` removes).
  - `server/team-templates.ts:44-55`, `:84-92`, `server/share.ts:262-283`,
    `:293-306`, `:519-522`.
  - `server/request-auth.ts:320-556`, `server/cloud-team-templates.e2e.test.ts:70-82`, `server/section-context.ts:126-140`, `server/index.ts:2697-2700`.
  - `server/headless/team-file.ts:227-230`, `server/headless/team-apply.ts:74-90`.
  - `src/state/store.tsx:2497-2517`, `src/locales/en.json:6640`.
  - The first release of 13 commits, with `git tag --contains` (section
    3.20).

  Other facts come from the reports of the readers, with their file and
  line.
- A UI text of the reference names its product. This file writes
  `<product>` in its place.

## What this file adds to earlier research

- [`bot-profile.md`](bot-profile.md) read only lines 330-405 of
  `shared/package-format.ts` (presets) and named the export of one bot as
  "part 44, not read". This file adds the whole package format, the three
  exporters, and the plan of 2026-08-31 compared with the code. Section 3.15
  corrects the line numbers of Duplicate in bot-profile.md 3.11 and adds
  facts.
- [`skills.md`](skills.md) did not verify where the side files of a skill go
  in a package. Section 3.13 answers it: `server/share.ts:375-386` adds them
  on export, and `server/package-import.ts:356` writes them on import.
- [`onboarding.md`](onboarding.md) did not read `server/package-import.ts`
  or `/api/teams/import`. Sections 3.3 and 3.5 read them. Section 3.18 has
  three corrections to onboarding.md.
- [`automations.md`](automations.md) has the routines that a team backup
  keeps (commit `24a632800`). This file adds that a package never carries a
  limit-reset routine, and that a package import clamps the time limit of a
  routine to 5 to 240 minutes.
- New: the team backup schema and its import, the template folder, the
  publish scan, the Team Cloud library of templates, the share tool, the
  CLI team file, the CLI transcript export, the route scopes, and the
  table of the "stays off" rule for each path (section 3.14).
- The readers also covered most of row 323 (`team-sharing.md`: share a bot
  or a department as a template) and the `team apply` and `team export`
  parts of row 370 (`headless-cli.md`). The main session can mark those
  parts in the "Research" column.

## 1. In short

The reference project has four ways to take bots out of a workspace. Each
one has its own file format and its own rules.

1. **The private team backup.** One JSON document with your bots, their
   conversations, their memory and their routines. Its purpose is to move
   your own bots between your own computers. At this commit, no screen
   makes one. Only the HTTP route `POST /api/teams/export` with
   `{format: "backup"}` makes one. The import still works.
2. **A template.** A folder that holds one bot or one department, with its
   skills and pictures. It has no chats, no memory, no keys and no
   connection addresses. A person makes it from the ⋯ menu of a bot or from
   the Share of a department. The person can do one of these:
   publish it to a public community repository, save it, download it as a
   zip file, push it to their own GitHub repository, or add it to the
   template library of a Team Cloud. A template is the only export of one bot at this commit.
3. **The CLI team file.** A YAML or JSON file that the person writes, as
   configuration in code. `team apply` makes the server equal to the file.
   `team export` writes the file from the server.
4. **The CLI transcript export.** It writes the job of one conversation,
   with its transcripts and linked files, to a folder.

An import always adds new bots. It never replaces a bot. Most imported
items arrive off, and a person turns each one on. Section 3.14 shows that
some paths do not follow this rule.

Special terms, explained one time:

- **Export contract:** the rule in the plan of 2026-08-31: "Exports never
  carry credentials, transcripts, memory, grants, absolute paths, engine
  bindings, or a schedule's active state." The private team backup is the
  one stated exception
  (`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md:45-50`).
- **Package:** a JSON document with the format name `openmaus.package`,
  version 1, 2 or 3 (`shared/package-format.ts:19-43`). A template folder
  holds a package as the YAML front matter of `bot.md` or `team.md`.
- **BotMRR Markdown:** the Markdown form of a package: YAML front matter,
  then readable sections such as "Activation" and "Mission". Version 1 is
  one file. Version 2 is the `bot.md` or `team.md` of a template folder
  (`shared/package-format.ts:38-41`).
- **Team manifest:** an older shareable team file, format `openmaus.team`,
  version 1 or 2 (`server/team-manifest.ts:11-13`). It can still be
  imported.
- **Trust "file":** the reader mode for a package that comes from a file or
  a link. It deletes the publisher stamp, and its skills and routines
  arrive off (`server/routes/teams.ts:194`). The other mode, trust "org",
  is for the organization library, which is out of scope.
- **Grant (connector tools):** the list of tools of a connected app that a
  bot may use (`connectorTools`). `composio` is the switch for the
  connected-apps service of a bot.
- **Tool scope:** a list of allowed and denied tool selectors of a bot, such
  as `native:Bash` or `mcp:server:tool` (`toolScope`).
- **Chief of Staff:** the bot in charge of a department (a section). It can
  reach the other bots of its department.
- **Archived bot:** a bot with `hidden: true`. It leaves the sidebar but
  keeps its conversations (`src/components/Sidebar.tsx:1114`).
- **Duplicate:** the clone of one bot from the menu. It makes a new bot with
  the profile of the source.
- **Team Cloud:** the shared, hosted workspace of the reference project. It
  is out of scope. This file names its template library only.

## Changes up to `54a74441f` (v0.1.190)

Seven readers read the commits from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01), and one writer checked the key lines at
`54a74441f`. Paths are in the reference project, and the lines in this
section are at `54a74441f`. Each change is the net
`git diff fa1a92378 54a74441f`, so a change and its revert are not
recorded. Each commit of the range is first in the tag v0.1.190.
`changelog.md` has no row for v0.1.190 yet.

This file was read at `238f2c67e`. Batch 16 (`238f2c67e..fa1a92378`) did
not give its commits to this file. The writer checked that the files that
this file cites did not change in that window:
`git diff 238f2c67e fa1a92378` of the team backup, package, share,
template, skill, CLI team file and Duplicate files, of
`server/routes/bot-skills.ts` and of `docs/headless-cli.md` is empty. The
writer did not check `server/index.ts` and `src/locales/en.json` in that
window.

1. **A skill folder from this computer arrives off.** The new request
   `POST /api/bots/:id/skills?from=folder` takes the contents of one skill
   folder: `{files: [{path, base64, executable}]}`
   (`server/routes/bot-skills.ts:20-28`, `:84-102`). The server never reads
   a path from the request. A body with a path in place of the contents
   gets 400 "Expected the contents of one skill folder" (`:86`; test
   `server/routes/bot-skills.test.ts:176-187`). Base64 that does not encode
   back to the same text gets 400 "Invalid skill file encoding" (`:91`). A
   file or a folder over `SKILL_FOLDER_LIMITS` (200 files, 16 MiB, 2 MiB
   for each file, a depth of 8;
   `electron/skill-folder-plan.mjs:2`) gets 413 "The skill folder is too
   large" (`:93-95`). A bad `SKILL.md` gets 422 (`:99`). The route installs
   the skill with the source "Local folder" through `installSkill`
   (`:98`), so the skill arrives off (`server/skills.ts:546`). The test
   checks that the skill is not in the prompt until `PATCH {enabled: true}`
   (`server/routes/bot-skills.test.ts:144-174`). A path that leaves the
   folder (`../escaped.txt`) is skipped and reported with the reason
   `name`. A binary side file and a script are kept, and the script gets a
   scan warning (`:149-170`). Only the desktop app shows the folder picker.
   A draft bot, a remote client and a relay link do not show it
   (`src/components/bot-settings/SkillsSection.tsx:331`;
   `electron/folder-pickers.mjs:18`). The window gets a typed problem for
   the picker: `"missing" | "too-large" | "too-many" | "unreadable"`
   (`shared/skill-import.ts:58-65`). Commits `8675e2cf7` and `3f1d7f2ce`
   (merge `e66a813dc`). Problems of section 5: none added. The new path
   keeps the "stays off" rule, which guards against "A secret or an access
   right in the wrong place" (an imported script does nothing until a
   person reads it and turns it on). Section 3.14 has the new row.
2. **A team backup keeps the title mode of each conversation.** The
   `tasks[]` of a backup has the new optional field `titleMode`
   (`"automatic"` or `"manual"`; `shared/team-backup.ts:50`). The export
   writes it for the conversations of a bot and of a room
   (`server/team-backup.ts:58-63`). The import restores it for a bot
   (`:208`) and for a room (`:251`). So a title that the person wrote stays
   manual after a restore, and a new title does not replace it. The full
   record of the title mode is in [`threads.md`](threads.md). Problems of
   section 5: "State lost at a restart or a crash" is the nearest theme (a
   setting that a move between computers lost). No release note was read
   for it.
3. **Lines and sizes that moved.** `server/routes/bot-skills.ts` has 252
   lines and its test 510. `shared/skill-import.ts` has 65 lines.
   `docs/headless-cli.md` has 570 lines, because the new
   `threads archive` and `threads unarchive` commands add one line at
   `:147`. Section 3.13 item 5, section 3.14 and section 3.17 item 6 have
   the new line numbers. Commits `8675e2cf7`, `79fe19001`.

Checked, with no change of a fact of this file: the skill index in the
prompt now lists up to 100 skills in 32,000 bytes
(`server/skills.ts:42-43`, commit `5c56058b7`). That is not an import
rule, and `server/skills.ts:546` did not move. The rules of a package, a
template, a team backup and the CLI team file have no change in the range.

## Changes up to `26a102f16` (v0.1.195)

The reader of group `C-move-connector` read the commits from `eb9059671`
(the tag v0.1.193) to `26a102f16` (the tag v0.1.195, 2026-12-04). Each line
number in this section is at `26a102f16`. The commits from `54a74441f` to
`eb9059671` are not read yet for this file. The move from the other product
is in [`onboarding.md`](onboarding.md), section "Changes up to
`26a102f16`". This section has only the facts of this file.

1. **A package adds MCP servers up to 100 in all** (`b13a408317`,
   v0.1.195). The package import skips a connection as
   `too_many_connections` only when the install holds 100 MCP servers
   (`server/package-import.ts:265-266`, `server/mcp-registry.ts:117`,
   `:125-127`). Before, a limit of 20 shared servers counted too. The import
   from other AI tools uses the same room (`server/setup-import.ts:710`).
   The release note of v0.1.195 says: "A bot can use up to 100 MCP servers,
   up from 20 per bot."
2. **The move fills the memory seed of a package.** The plan of one moved
   bot puts `MEMORY.md` in `seed.memory`, and since v0.1.194 also
   `memory/grok-bot-handover.md` (`shared/grok-import.ts:559-565`, `:618`,
   `d5b6b04439`). The format limits of the seed apply: 256 KB a file, 100
   files, 1 MB in all (`shared/package-format.ts:32`, `:333-349`). So
   section 3.1 item 4 ("no production caller fills it") is not true for
   the move at `26a102f16`.
3. **When the seed is too large, the move drops the memories.** If the
   whole `MEMORY.md` passes 256 KB, the seed keeps only the handover
   section (`shared/grok-import.ts:561-564`). The memories and the facts
   of the bot are then not in the package.
4. **Pages and files of a moved bot do not go through the package
   import.** `POST /api/setup-import/grok/assets` writes them into
   `<bot workspace>/from-grok/` after the package import, in a separate
   request (`server/routes/setup-import.ts:88-106`). The rollback of the
   package import (section 3.5, step 8) does not cover them. The route then
   lets go of every asset of that bot, also the skipped ones, and the
   answer names the skipped ones (`:102-105`, `server/grok-assets.ts:42-46`).
5. **The key of the link is never in a backup** (`92cc5af53a`, v0.1.194).
   `grok-connector-key` and its temporary file are in the list of files
   that never leave the computer (`server/workspace-backup-policy.ts:58`).
   `32c9432277` took it out of the list with the hosted link, and
   `3a1718652b` put it back (onboarding.md, "Changes up to `26a102f16`",
   item 8).
6. **Lines that moved.** The lines of `server/skills.ts`,
   `server/routes/bot-skills.ts`, its test and
   `server/routes/setup-import.ts` moved in this range. Sections 1 to 9
   give their new lines, except this section and "Changes up to
   `54a74441f`". `installSkill` still installs a skill off
   (`server/skills.ts:545`).

**The problems of `changelog.md` section 5.**

| Problem | In this range | Item |
|---|---|---|
| A feature added, then removed or reversed | The backup rule for the key of the link went out with the hosted link and came back 12 minutes later | 5 |
| The same work done or delivered two times, or lost | A large `MEMORY.md` drops the memories of a moved bot from the seed. Pages and files are written outside the rollback of the import | 3, 4 |

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Each line number in this section is at `68e42e6e61` (the tag v0.1.198).
Batch 23 read no new range for this file. It applied the one note of
batches 20, 21 and 22 that names this file, and it checked it against the
code at `68e42e6e61`. The commits from `26a102f16` to `68e42e6e61` are not
read for this file, except the two files below.

1. **The move to the Cloud lists the runs of the routines once**
   (`464a8dcacc`, v0.1.198). `server/cloud-send-kinds.ts` has 444 lines
   (441 when section 2 read it). `moveItems` lists all runs at the first
   routine that goes, groups them by routine with `runsByRoutine`, and
   keeps the finished runs of each routine that are not from a webhook
   (`:152`, `:157`, `:161`). The test of a finished run is `:85`. Before,
   it listed all runs again for each routine. `kindRecord` finds the
   routine with `routineOf` (`:221`), and it still lists all runs for that
   one routine (`finishedRuns`, `:86-88`, `:223`). The rules of what a
   move carries do not change. Problems of section 5: "One slow or stuck
   part blocks all the others" is the nearest theme (a Cloud with many
   routines).
2. **Lines that moved.** The key of the link is in the list of files that
   never leave the computer at `server/workspace-backup-policy.ts:73`
   (`:58` at `26a102f16`, item 5 of the section "Changes up to
   `26a102f16`"). Two commits of another feature added the rules of the
   thread rows above it (`744cd23460`, v0.1.196, and `37ad3184ba`,
   v0.1.198). `server/skills.ts:545` still installs a skill off.

## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684` (upstream main,
2026-12-07), unless it names another commit. Batch 24 read one commit of
the range `68e42e6e61..741b0e8684` for this file: `8ca8c84cb8`
(2026-12-07, "team apply: pre-check effort against the engine offered
levels, list every refusal before writing", upstream issue #8703). It also
applied two notes of other readers (items 6 and 7).

1. **`team apply` checks each model and each effort of the file before it
   writes a bot.** `reconcile` reads `/api/instances` and checks each bot of
   the file that has a `model` (`server/headless/team-apply.ts:181-195`):
   1. No engine with that `instanceId`: the refusal `bot "<name>": no
      engine "<id>" here` (`:187`).
   2. An engine whose state is not `available`: no check for this bot
      (`:188`).
   3. A model that is not the default and not an option of the engine:
      `bot "<name>": <id> offers no model "<model>"` (`:189-190`).
   4. An `effort` that the engine does not offer for that model:
      `bot "<name>": <id>/<model> offers no effort "<effort>"`, then
      "(try low, medium, high)" with the levels, or "(leave effort out)"
      when the model offers none (`:191-194`).
2. **Every refusal in one error.** The checks add each refusal to a list.
   After the loop, one `HeadlessError` has all of them, one on each line,
   with exit `EXIT.failed` and the hint "openmausbot models lists the
   engines and their models" (`:182-183`, `:196`). Before this commit the
   first bad engine or model stopped the run with its own error, and the
   effort had no check. The server refused a bad effort only when it wrote
   that bot, after earlier bots were written (commit message of
   `8ca8c84cb8`).
3. **Where the levels come from.** `offeredEffortLevels(instance, model)`
   takes the levels of the model option first, then the levels of the
   engine, then the levels of its adapter, else an empty list
   (`packages/phone-protocol/src/effort-levels.ts:9-16`, re-exported by
   `shared/wire.ts:3`). The server uses the same function when it saves a
   bot's model: `effort "<x>" is not offered by this bot's engine`
   (`server/index.ts:2599-2602`). So the check of the CLI and the check of
   the server agree.
4. **The check stops the run before any write.** The verb runs
   `reconcile` two times: first a plan with `apply: false`
   (`server/headless/team-apply.ts:368`), then the apply
   (`:377-383`). The check has no `apply` guard, so it throws in the plan
   pass, and the apply pass does not start. This also covers `--dry-run`
   and `--check`, which stop after the plan (`:371-376`). The test runs the
   file with and without apply. It checks the two-line error and that no
   write goes to `/api/bots`. It checks that `effort: "high"` passes
   (`server/headless/team-apply.test.ts:267-278`; the fake engine is
   `:41-42`).
5. **Three cases that the check does not cover** (read from the code, no
   test):
   1. A bot with an `effort` and no `model`. The loop takes only
      `file.bots.filter((bot) => bot.model)` (`:184`). But `botPatch` writes
      an effort alone, with the bot's current engine and model, and
      `requireAvailableModel: true` (`:64-73`).
   2. A bot whose model changes and whose file gives no effort. `botPatch`
      keeps the old effort when the engine stays the same (`:69`), and the
      new model may not offer it. `desired.effort` is undefined, so the
      check skips it (`:192`).
   3. A bot whose engine is not `available` at the plan, for example an
      engine that this run installs (`:136`, `:188`).
   In each case the server can still refuse the write of that bot in the
   apply pass (`server/index.ts:2599-2602`), after earlier bots were
   written. Then the verb says "(stopped part way: apply the file again to
   carry on)" (`server/headless/team-apply.ts:380-382`). So item 4 of
   section 3.17 still holds for these cases.
6. **A team backup import gives a bot only the main model.** The import
   makes each bot with `modelSelection: selection`, the model of the
   importing server, and passes no image model and no backup engines
   (`server/team-backup.ts:146`, `:186-195`; (moved at `551b3a887f`: see the section "Changes up to `551b3a887f`", item 3)). The backup document has no
   field for them: `shared/team-backup.ts` names `fallbackBotId` only for
   the responder of a room (`:160`). (A note of batch 23, checked at
   `741b0e8684`.)
7. **The file list of a move fails when a folder cannot be read**
   (`3e98032cd6`, 2026-12-07, after v0.1.198). `listBotFiles` walks the
   folders `workspaces/<id>` and `task-workspaces/<id>` of each bot
   (`server/cloud-send-files.ts:66-94`). Before, a folder or a file that it
   could not read was skipped with no word, so a move could leave files
   behind. Now only a missing folder or file is skipped (`ENOENT`). Each
   other error goes up to the caller (`:71-74`, `:79-82`). The route of the
   move calls it through `moveFilesRoute` (`server/routes/cloud-send.ts:105`).
   The test wraps the route and expects 500
   (`server/cloud-send-file-inventory.test.ts:61`, `:75`). (A note of the
   batch 24 store worktree, checked at `741b0e8684`.)
8. **Lines that moved.** `server/headless/team-apply.ts` has 500 lines
   (493 in section 2). It did not change from `238f2c67e` to `68e42e6e61`,
   so each of its cites in this file is at `68e42e6e61` too. At
   `741b0e8684` a cite from `:12` to `:180` moves by +1, and a cite after
   `:189` moves by +7. The cites of section 3.17 and section 8 move so:
   `:74-79` → `:75-80`, `:74-90` → `:75-91`, `:85-88` → `:86-89`,
   `:261-262` → `:268-269`, `:282` → `:289`, `:316-331` → `:323-338`,
   `:348-382` → `:355-389` (`teamApplyVerb`), `:386-493` → `:393-500`,
   `:409-414` → `:416-421`, `:416-422` → `:423-429`, `:433-447` →
   `:440-454`, `:454` → `:461`, `:475` → `:482`, `:484` → `:491`. Line 1
   ("Not atomic: a refused step stops the run ...") does not move.
   `server/headless/team-apply.test.ts` has 380 lines (366 in section 2).
   `server/cloud-send-kinds.ts` has 445 lines (444 at `68e42e6e61`;
   (moved at `551b3a887f`: see the section "Changes up to `551b3a887f`", item 3)). One
   import line came at `:28` (`f412c1eb48`, a routine for several bots,
   another group's commit), so each cite of the batch 23 section after
   `:27` moves by +1: `:85` → `:86`, `:152` → `:153`, `:157` → `:158`,
   `:161` → `:162`, `:221` → `:222`. In that commit a routine moves to the
   Cloud only when each of its bots goes (`server/cloud-send-kinds.ts:160`),
   and the Cloud adopts it only when each of its bots is there (`:331`).
9. **A team backup keeps the bots of a routine for several bots**
   (`f412c1eb48`, another group's commit, read only in these lines). The
   export keeps `botIds` of a routine only for the bots that the backup
   has, and only when two or more stay
   (`server/team-backup.ts:133`). A routine is still left out when its
   main `botId` is not in the backup (`:108-109`). The document takes at
   most 10 `botIds` (`shared/team-backup.ts:165`), and the parse refuses a
   `botIds` entry that names no bot of the file (`:213`). The import maps
   each one to the new bot id (`server/team-backup.ts:259`). The routine
   still arrives off by the rule of section 3.14 (not checked again here).
   `server/team-backup.ts` grows by 1 line after `:132`. (moved at `551b3a887f`: see the section "Changes up to `551b3a887f`", item 3).

**The problems of `changelog.md` section 5.**

| Problem | In this range | Item |
|---|---|---|
| The same work done or delivered two times, or lost | `8ca8c84cb8` removes one partial apply: a bad effort no longer stops the run after some bots were written. Three cases stay (item 5). A re-run is a reconcile, so it does not do the written work again. `3e98032cd6` stops a move that leaves files behind with no word | 2, 5, 7 |
| A turn or a wait that does not end | No change. `waitIdle` for a busy bot is unchanged (`server/headless/team-apply.ts:243`) | none |
| State lost at a restart or a crash | No change | none |
| A feature added, then removed or reversed | No | none |

### Notes from other groups and worktrees (checked at `741b0e8684`)

- A package does not carry the finish of a mascot. The appearance of a
  member has `color`, `mascotExpression` and `mascotBody` only
  (`shared/package-format.ts:234-238`, `:321-326`). The import passes
  persona fields only (`server/package-import.ts:298-308`). So a bot with
  the Matte finish (the default of a new bot since `f8d9a1a2b8`) comes
  back flat after an export and an import. See P1732 in
  `docs/plan/mascot.md`.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads the range `741b0e8684..551b3a887f` (batch 25).
`551b3a887f` is upstream main of 2026-12-08. The tag v0.1.199
(`e096d48b4c`) is inside the range, and `741b0e8684` is an ancestor of it,
so the items of the section "Changes up to `741b0e8684`" are in v0.1.199
too. Each line number in this section is at `551b3a887f`. Only the
backend was read.

The citation check:

```
git log --oneline --no-merges --full-history 741b0e8684..551b3a887f -- \
  shared/team-backup.ts server/team-backup.ts server/team-backup.test.ts \
  server/team-manifest.ts server/bot-package.ts server/routes/teams.ts \
  shared/package-format.ts server/package-export.ts server/package-parts.ts \
  server/package-import.ts server/skill-export.ts shared/skill-files.ts \
  server/imported-skills.ts shared/skill-import.ts server/routes/bot-skills.ts \
  server/setup-import.ts server/routes/setup-import.ts shared/setup-import.ts \
  server/team-templates.ts server/team-library.ts server/share.ts \
  server/share-publish.ts server/share-allow-list.ts server/routes/share.ts \
  shared/share-folder.ts shared/publish-scrub.ts server/headless \
  server/skills.ts server/store.ts server/request-auth.ts \
  server/routes/bots-create.ts server/cloud-send-kinds.ts \
  server/cloud-send-files.ts server/workspace-backup-policy.ts \
  shared/grok-import.ts \
  packages/phone-protocol/src/approval-mode.ts \
  packages/phone-protocol/src/effort-levels.ts
```

It gives five commits. Only `379ab3015c` changes this feature.

1. **A team backup leaves out the mail and calendar accounts of a
   routine** (`379ab3015c`, in v0.1.199). A routine with checks can now
   name one connected account for each app (`accounts`). The record of
   that rule is in [`automations.md`](automations.md). The backup export
   writes a fixed list of routine fields, and `accounts` is not in it
   (`server/team-backup.ts:131-138`; the comment at `:131` says that the
   accounts "name this installation's connected accounts"). The backup
   document has no `accounts` field (`shared/team-backup.ts:165`), so the
   import cannot restore one (`server/team-backup.ts:259-261`). The new
   test makes a routine with `accounts: {gmail: "ca_here"}` and checks
   that the backup and the restored routine have no `accounts`
   (`server/team-backup.test.ts:215-225`). The move to a Cloud leaves it
   out too: `ROUTINE_FIELDS` does not name it
   (`server/cloud-send-kinds.ts:42-45`). On the other side, the checks of
   the routine pick an account by themselves. The restored routine still
   arrives off (`server/team-backup.ts:261`). The release note of v0.1.199
   has no line for the backup part. Problems of section 5: none added. A
   routine that reads another person's account after a move would be "A
   secret or an access right in the wrong place", and this change keeps
   it out. (A note of the batch 25 security worktree, `security/lead.md`,
   checked here.)
2. **Commits of the range that do not change this feature.**
   - `c03c158aeb` (in v0.1.199): the set-up import gives the new skip
     reason `conflict-stale` when the old copy of a skill is no longer at
     its source (`server/setup-import.ts:444`, `shared/setup-import.ts:18`,
     test `server/setup-import.test.ts:216`). The skill is still skipped.
     The rule of section 3.18 item 3 does not change, and no line moves.
     The record is in [`onboarding.md`](onboarding.md).
   - `13808e49bb`: `registry-history.json` joins the thread-row files of
     the workspace backup (`server/workspace-backup-policy.ts:56`). It is
     not a file of this feature. The key of the link stays at `:73`.
   - `016ad5873d` and `74723688cc` change `server/request-auth.ts` for
     other routes. Section 3.19 was not checked again (section 9).
3. **Lines that moved.**
   - `server/team-backup.ts` has 274 lines. The comment of item 1 came at
     `:131`, so each cite of the batch 24 section after `:130` moves by
     +1: `:133` → `:134`, `:146` → `:147`, `:186-195` → `:187-196`,
     `:259` → `:260`. `:108-109` does not move.
   - `server/team-backup.test.ts` has 601 lines.
   - `server/cloud-send-kinds.ts` has 447 lines. Two comment lines came at
     `:42-43`, so each cite of item 8 of the batch 24 section after `:41`
     moves by +2: `:86` → `:88`, `:153` → `:155`, `:158` → `:160`,
     `:160` → `:162`, `:162` → `:164`, `:222` → `:224`, `:331` → `:333`.
     `finishedRuns` (batch 23 section, `:86-88`, `:223` at `68e42e6e61`)
     is `:89-91` and its call is `:226`.
   - `server/index.ts`: the effort check of item 3 of the batch 24
     section, `:2599-2602`, is `:2598-2601`.
   - No change in the range: `server/headless/*`,
     `shared/package-format.ts`, `server/package-import.ts`,
     `server/share.ts`, `server/routes/share.ts`, `server/routes/teams.ts`
     and `packages/phone-protocol/src/effort-levels.ts`.

### Notes from other groups and worktrees (checked at `551b3a887f`)

- The routine `accounts` (batch 25 `security/lead.md`, from the reader of
  automations): applied as item 1. The note cites
  `server/cloud-send-kinds.ts:42-44`. The list itself goes on to `:45`.
- The finish of a mascot (batch 24 `team/D-bot-look.md`): still true. The
  package format and the package import have no `mascotMaterial`
  (`shared/package-format.ts`, `server/package-import.ts`: no hit). A team
  backup keeps it (`shared/team-backup.ts:140`,
  `server/team-backup.ts:119`, `:191`). The note of the batch 24 section
  says this already. No change.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads the range `551b3a887f..3597bf62b6` (batch 26). The tag
v0.1.201 is `3597bf62b6` (2026-12-10). The tag v0.1.200 (`a475ee0999`) is
in the range. Each line number in this section is at `3597bf62b6`. Only
the backend was read. The commits of this group (`0065274935`,
`9b24cd62c5`) change no file of this feature. This file has no commit of
its own in this batch, so this section checks its citations again and
applies the notes of other groups.

The citation check is the command of the section "Changes up to
`551b3a887f`" with the range `551b3a887f..3597bf62b6`. It gives eight
commits: `6edbee7519`, `15d2d6af85`, `01b5742ee3`, `fc917b752e`,
`372ee8c9fb`, `4af3a242ed`, `fc7eb31a5b` and `3e5879251c`. They belong to
other groups of batch 26. Three of them change a fact of this file.

1. **A team backup now carries the script of a routine** (`01b5742ee3`,
   PR #9275, a commit of another group, read only in these lines). The
   export writes `script: {code, args}` for a routine that has one: "Without
   its script a script routine would start the AI on every tick"
   (`server/team-backup.ts:139-140`). The code and the args go into the
   file as they are. The export passes the memory files through
   `redactSecretsInText` (`:18-25`), but not the script. The document
   takes the code up to 32 KB and any args (`shared/team-backup.ts:172-173`).
   On import, where scripts do not run (a Team Cloud), a routine with a
   script is left out (`server/team-backup.ts:263-264`;
   `server/routine-script-place.ts:6`). Else it is made off, as each
   imported routine is (`server/team-backup.ts:265-266`). The comment of
   the schema says that "the import reads the code again and approves it"
   (`shared/team-backup.ts:172`). The test gives the restored script
   `uses: []` and checks that a Team Cloud makes no routine from it
   (`server/team-backup.test.ts:228-244`). The move to a Cloud is not
   read here (corrected in the batch 26 catch-up: see "Changes up to
   `3597bf62b6`", item 6). Problems of section 5: a routine that is left out with no
   word in the import result would be "work lost". The import result was
   not read for this case (section 9). (A note of the batch 26 security
   worktree, `security/automations.md`, checked here.)
2. **The `outside` mark of a backed-up conversation is read by nothing**
   (`fc917b752e`, PR #9223, a commit of another group). The field stays
   in the schema "so a backup that has it still restores", but nothing
   reads it (`shared/team-backup.ts:51-52`). Before, its comment said that
   the conversation "stays confined after a restore". The row `tasks[]`
   of section 4 still lists `outside?`, which is correct for the format.
   The record of the change is in the webhook files of the other group.
3. **A paired phone cannot add a skill folder** (`372ee8c9fb`, PR #9126,
   a commit of another group). `POST /api/bots/<id>/skills?from=folder`
   answers 403 "Add a skill folder on your computer." for a request from
   a paired device (`server/routes/bot-skills.ts:89-91`;
   `fromPairedDevice` at `server/request-auth.ts:222-224`). This is the
   route of P1157 (section "Changes up to `54a74441f`").
4. **Commits of the range that do not change this feature.**
   `6edbee7519` adds a workspace skill toggle to the skills route
   (`server/routes/bot-skills.ts:133-136`). `15d2d6af85` and `4af3a242ed`
   change `server/request-auth.ts` for other routes. `fc7eb31a5b` and
   `3e5879251c` change `server/store.ts` and
   `server/workspace-backup-policy.ts` for the registry. The lines that
   this file cites move (item 5); their meaning was not read again.
5. **Lines that moved.**
   - `server/team-backup.ts` has 279 lines. One import line came at `:8`,
     two lines at `:139-140` and two at `:263-264`. At `551b3a887f`
     numbers: lines 8 to 137 move by +1, 138 to 259 by +3, and from 260 by
     +5. So the comment on `accounts` `:131` → `:132`; `:131-138` →
     `:132-142`; the `botIds` line `:134` → `:135`; `:146` → `:149`;
     `importTeamBackup` `:147` → `:150`; `:186-195` → `:189-198`; the
     mascot line `:191` → `:194`; `:259-261` → `:264-266`; the routine
     arrives off `:261` → `:266`. `:108-109` → `:109-110`. `:119` →
     `:120`.
   - `shared/team-backup.ts` has 240 lines. Two lines came at `:172-173`,
     so lines from `:172` move by +2: `parseTeamBackup` `:180` → `:182`,
     the check of `botIds` `:213` → `:215`, and the range `:177-237` of
     section 3 → `:179-239`. Lines up to `:171` do not move (`:140`,
     `:160`, `:165`).
   - `server/workspace-backup-policy.ts`: `:56` does not move. The key of
     the link `:73` → `:74`.
   - `server/request-auth.ts`: at `551b3a887f` numbers, lines 40 to 343
     move by +9, 345 to 359 by +14, and 360 to 593 by +16. So
     `:320-556` → `:329-572` and `:546-556` → `:562-572`.
   - `server/store.ts`: at `551b3a887f` numbers, lines from about 300 move
     by -6. So `:1416-1460` → `:1410-1454` and `:1447-1455` →
     `:1441-1449`. These cites are older than `551b3a887f` (section 9 of
     batch 25); only this range's move was checked.
   - `server/routes/bot-skills.ts`: lines after `:16` move by +1, after
     `:37` by +2, after `:87` by +4, after `:128` by +8. The cites of
     this file outside the dated sections are at `26a102f16`.
6. **What a routine loses in a move to a Cloud** (added in the batch 26
   catch-up). `server/cloud-send-kinds.ts` has no commit in
   `551b3a887f..3597bf62b6`. It still has 447 lines. The comment on
   `accounts` is at `:42-43`, and the list `ROUTINE_FIELDS` is at `:44-45`.
   The rule is older than this range: it came with `379ab3015c`
   (v0.1.199), and item 1 of "Changes up to `551b3a887f`" records it.
   1. The move sends a routine as `pick(routine, ROUTINE_FIELDS)` with its
      on or off state (`:226`). The Cloud keeps only the same fields
      (`:332`), and then runs `withCheckFields`
      (`server/routine-load.ts:94-100`). So the routine arrives with no
      `accounts`. The comment says that its checks then pick an account on
      the Cloud by themselves (`:42-43`). That choice was not read.
   2. `ROUTINE_FIELDS` has no `script` either. No line of
      `server/cloud-send*.ts` or `server/routes/cloud-send*.ts` names
      `script`. So a script routine arrives on the Cloud with no script.
      The team backup carries the script since `01b5742ee3` (item 1), but
      that commit did not change the move. The backup gives the reason:
      "Without its script a script routine would start the AI on every
      tick" (`server/team-backup.ts:139-140`). Scripts run on My Cloud.
      Only a Team Cloud refuses them (`server/routine-script-place.ts:1-13`).
      So when the person turns the moved routine on, the Cloud starts the
      AI on each tick. Derived from the code, no test.
   3. The Cloud makes the routine off, unless it already held the same
      routine and that copy was on. When it held one, the moved record
      replaces it, and only `enabled` and `nextRunAt` stay (`:341-344`).
      So a second move also removes the `accounts` that a person chose on
      the Cloud. Derived from the code, no test.
   4. The move compares a routine by a hash of the same fields (`:163`,
      `definitionHash` `:86`). So a change of `accounts` or of the script
      alone does not mark the routine as changed.

   Problems of section 5: "The same work done or delivered two times, or
   lost". The script and the Cloud's own accounts are lost with no word.

### Notes from other groups and worktrees (checked at `3597bf62b6`)

- Batch 26 `security/automations.md`: "script code and args exported raw
  (`server/team-backup.ts:140`); import skipped on Team Cloud (`:264`);
  schema `shared/team-backup.ts:172-173`". Applied as item 1. The lines
  are correct.
- Batch 25 `security/lead.md` (routine `accounts`) and `store/B-threads.md`
  (`botIds`): applied in batch 25. Still true; the lines moved (item 5).

## 2. Files read completely

All paths are in the reference project. The number is the line count.

### `g1-plans-docs`

| File | Lines |
|---|---|
| `docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md` | 117 |
| `docs/superpowers/plans/2026-08-31-02-bot-profile.md` | 228 |
| `docs/verification/team-backups.md` | 120 |
| `docs/verification/team-sharing.md` | 46 |
| `docs/team-sharing.md` | 97 |
| `docs/team-files.md` | 59 |
| `docs/verification/README.md` | 386 |
| `apps/docs/content/docs/self-hosting/data-and-backups.mdx` | 156 |
| `NOTICE` | 137 |

### `g2-team-backup`

| File | Lines |
|---|---|
| `shared/team-backup.ts` | 237 |
| `server/team-backup.ts` | 271 |
| `server/team-backup.test.ts` | 573 |
| `server/team-backup-words.ts` | 29 |
| `server/team-backup-workflow.test.ts` | 6 |
| `scripts/verify-team-backup.ts` | 119 |
| `server/team-manifest.ts` | 278 |
| `server/team-manifest.test.ts` | 274 |
| `server/bot-package.ts` | 127 |
| `server/bot-package.test.ts` | 297 |
| `server/routes/teams.ts` | 238 |

### `g3-package-export`

| File | Lines |
|---|---|
| `shared/package-format.ts` | 1,000 |
| `shared/package-format.test.ts` | 324 |
| `server/package-export.ts` | 826 |
| `server/package-export.test.ts` | 545 |
| `server/package-export-requirements.test.ts` | 41 |
| `server/package-parts.ts` | 121 |

### `g4-package-import`

| File | Lines |
|---|---|
| `server/package-import.ts` | 519 |
| `server/package-import.test.ts` | 270 |
| `server/skill-export.ts` | 103 |
| `shared/skill-files.ts` | 124 |
| `shared/skill-files.test.ts` | 104 |
| `server/imported-skills.ts` | 653 |
| `server/imported-skills.test.ts` | 327 |
| `shared/skill-import.ts` | 56 (65 at `54a74441f`) |
| `src/lib/skill-import.ts` | 34 |
| `src/lib/skill-import.test.ts` | 30 |
| `shared/import-name.ts` | 17 |
| `shared/import-name.test.ts` | 36 |
| `server/routes/bot-skills.ts` | 223 (252 at `54a74441f`) |
| `server/routes/bot-skills.test.ts` | 465 (510 at `54a74441f`) |

### `g5-setup-import`

| File | Lines |
|---|---|
| `server/setup-import.ts` | 771 |
| `server/setup-import.test.ts` | 761 |
| `server/setup-import.e2e.test.ts` | 221 |
| `server/routes/setup-import.ts` | 99 |
| `server/routes/setup-import.test.ts` | 271 |
| `shared/setup-import.ts` | 35 |
| `src/lib/setup-import.ts` | 97 |
| `src/lib/setup-import.test.ts` | 124 |

### `g6-team-templates`

| File | Lines |
|---|---|
| `server/team-templates.ts` | 117 |
| `server/share-team-templates.test.ts` | 284 |
| `server/cloud-team-templates.e2e.test.ts` | 130 |
| `server/team-library.ts` | 328 |
| `server/team-library.test.ts` | 213 |
| `server/share.ts` | 576 |
| `server/share.test.ts` | 466 |
| `server/share.e2e.test.ts` | 185 |
| `server/share-skill-files.test.ts` | 107 |
| `server/share-publish.ts` | 87 |
| `server/share-zip.ts` | 42 |
| `server/share-allow-list.ts` | 107 |
| `server/routes/share.ts` | 416 |
| `server/routes/internal-chief-team.ts` | 57 |
| `server/host/share.ts` | 81 |
| `server/team-library-pictures.ts` | 60 |
| `shared/share-folder.ts` | 323 |
| `shared/share-folder.test.ts` | 118 |
| `shared/share-details.ts` | 61 |
| `shared/publish-scrub.ts` | 245 |
| `packages/phone-protocol/src/share-card.ts` | 102 |
| `src/lib/template-share.ts` | 160 |
| `src/lib/template-share.test.ts` | 68 |
| `src/lib/template-add.ts` | 25 |
| `src/lib/template-details.ts` | 17 |
| `scripts/testing/team-template-ui.e2e.test.ts` | 96 |

`docs/team-sharing.md` (97) and `docs/verification/team-sharing.md` (46)
were read again by this group.

### `g7-ui-and-clone`

| File | Lines |
|---|---|
| `src/components/ImportDialog.tsx` | 156 |
| `src/components/ImportDialog.test.ts` | 227 |
| `src/components/ImportSettings.tsx` | 266 |
| `src/components/ImportSettings.test.ts` | 50 |
| `src/components/TemplateCard.tsx` | 479 |
| `src/components/TemplateCard.test.ts` | 261 |
| `src/components/ShareTemplateDialog.tsx` | 85 |
| `src/components/publish-template.tsx` | 65 |
| `src/components/publish-template.dom.test.ts` | 177 |
| `src/components/TeamLibraryPanel.tsx` | 389 |
| `src/components/TeamLibraryPanel.test.ts` | 26 |
| `src/components/TeamCatalogCard.tsx` | 45 |
| `src/components/TeamCatalogCard.test.ts` | 18 |
| `src/components/settings/pages/DataPages.tsx` | 64 |
| `src/components/SidebarBotMenu.tsx` | 484 |
| `src/lib/bot-duplicate.ts` | 44 |
| `src/lib/bot-duplicate.test.ts` | 58 |
| `src/components/bot-panel/bot-actions.ts` | 102 |
| `src/components/ArchivedBotsPanel.tsx` | 275 |
| `src/components/ArchivedBotsPanel.test.ts` | 67 |

### `g8-cli-and-wiring`

| File | Lines |
|---|---|
| `server/headless/export.ts` | 290 |
| `server/headless/export.test.ts` | 423 |
| `server/headless/run-export.test.ts` | 111 |
| `server/headless-export-filenames.e2e.test.ts` | 75 |
| `server/headless/team-file.ts` | 272 |
| `server/headless/team-file.test.ts` | 154 |
| `server/headless/team-apply.ts` | 493 |
| `server/headless/team-apply.test.ts` | 366 |

### Files read in part

These files are too large, or only a part of them is about this feature.
Each is marked partial.

| File | Lines | Ranges read | Reader |
|---|---|---|---|
| `server/index.ts` | 15,210 | 385-400, 490-500, 620-630, 1254-1275, 1789, 2680-2739, 2773-2776, 11905-11912, 12120-12149, 12224-12226, 12538-12548, 14488-14512 | g8, g4 |
| `src/state/store.tsx` | 3,258 | 714-717, 1085-1114, 1720-1734, 2480-2539 | g7 |
| `server/request-auth.ts` | 781 | 1-120, 319-781 | g8, g6 |
| `docs/team-cloud.md` | 1,143 | 24-39, 84-89, 294-305, 343-348, 452-461, 565-589, 783-820, 1110-1128 | g1 |
| `docs/headless-cli.md` | 569 (570 at `54a74441f`: add 1 to each line after 146) | 1-20, 60-80, 108-128, 150-157, 245-252, 289-312, 352-465 | g8 |
| `src/locales/en.json` | (large) | the keys of these screens, listed in section 5 | g7 |
| `server/store.ts` | (large) | 1416-1460 (`deleteBot`) | g2, lead |
| `server/skills.ts` | (large) | 530-562 | g4 |
| `server/cloud-send-kinds.ts` | 441 | 1-5 and grep lines (Cloud, named only) | g8 |
| `src/components/Sidebar.tsx` | (large) | 1114-1115, 1185-1206, 1590-1610 | g7 |
| `server/harness/http.ts` | | 30-75 (`readBody`) | g8 |
| `server/admin-audit-plan.ts` | | 1-45 | g8 |
| `packages/phone-protocol/src/approval-mode.ts` | | 74-103 | g2, lead |

The commit diffs of `server/index.ts` for this feature:

- `05948b876`: read completely by g8.
- `83c4e4995`, `85c680d4d`, `820253759`, `35c90bef6`, `d947d1e12`,
  `2fef13e27` and `6bd4a86ac` (2,113 diff lines in all): read completely by
  g9. Section 3.21 has the result.
- `593fd1c5a`: only its message and the first hunk of
  `server/package-import.ts` were read (g4).
- The diffs of `src/state/store.tsx` in `6bf7cf053`, `385c476e3` and
  `607b7a5d5`: only the lines of Duplicate were read (g7).

**Read for batch 26** (lines at `3597bf62b6`): the diffs from `551b3a887f`
of `server/team-backup.ts`, `shared/team-backup.ts`,
`server/team-backup.test.ts`, `server/routes/bot-skills.ts` and
`server/workspace-backup-policy.ts`, read completely; and
`server/team-backup.ts:1-25`, `:128-142`, `:258-266`,
`server/request-auth.ts:222-224`, `server/routine-script-place.ts:6`.

## 3. How it works

### 3.1 The export contract: what the plan says and what the code does

1. The plan of 2026-08-31 states the contract (quote above) and one
   exception: the private team backup "carries transcripts and memory —
   redacted — and is never a shareable package"
   (`2026-08-31-00-control-plane-roadmap.md:45-50`).
2. The code states the contract in a doc comment: "A workspace definition,
   never runtime state: no grants, credentials, approvals, transcripts,
   memory, paths or engines" (`server/package-export.ts:161`). The code
   adds "approvals" to the list.
3. The package schema is the real gate. It "has no field for chat history,
   secrets, model choices, computers, visibility or personal settings, and
   unknown fields are stripped" (`shared/package-format.ts:1-6`). A test
   puts `modelSelection`, `visibility`, `approvalMode`, `alwaysAllow`,
   `composio`, `connectorTools`, `computer`, `cwd` and a header value in a
   file. The reader drops all of them
   (`shared/package-format.test.ts:136-151`).
4. Where the contract does not hold in full:
   - The package format has a memory field: `seed.memory`, the starter
     notes `MEMORY.md` and `memory/<topic>.md`. Daily logs never travel
     (`shared/package-format.ts:328-349`). At this commit no production
     caller fills it. At `26a102f16` the move fills it (section "Changes up
     to `26a102f16`", item 2). Only a test passes `memoryByBot`
     (`server/package-export.test.ts:329`), and a template deletes the seed
     (`server/share.ts:268`).
   - The format has an `approval` field ("ask" or "auto") on a bot. Its
     comment says "A suggestion only" (`shared/package-format.ts:358`). No
     exporter writes it. The import keeps it only as data in
     `installedPackage.suggestedApproval` (`server/package-import.ts:332`).
   - The format has `tools.off` (switched-off tool groups). A template
     keeps it (`server/share.ts:269-270`). It only narrows what a bot can
     use.
   - The private team backup carries grants and the tool scope, and the
     CLI team export carries approval levels and folders. Sections 3.2 and
     3.17 have the details.
5. The documents do not agree with each other. `docs/team-sharing.md:28-31`
   says a template never carries "models, approval levels, folders,
   computers or who may see a bot". `docs/team-cloud.md:803-804` says
   templates "carry skills, notes, routines and approval levels". The code
   agrees with `team-sharing.md` (`server/share.ts:268`;
   `server/share.test.ts:65-81`).

### 3.2 The private team backup: export

1. The client sends `POST /api/teams/export` with `{format: "backup",
   name}`. The body limit is 8 MiB (`server/routes/teams.ts:57-58`).
2. Any other format gets 400 "Only backups are exported here. Share a bot
   or a department as a template instead." (`:59`). This is the proof of
   "the export is legacy, the import works": commit `05948b876` (first
   release v0.1.166) removed the package and library exports from this
   route. `scripts/verify-team-backup.ts:67` checks the refusal, and
   `server/share.e2e.test.ts:65-73` checks it again.
3. No bot that the caller may see: 400 "Create a bot before exporting your
   team" (`server/routes/teams.ts:63`).
4. The name is the body name, else "<profile name>'s Team", else "My
   <product> Team" (`:62`).
5. `createTeamBackup(store, routines, name, threadShown)` builds the
   document (`server/team-backup.ts:55-141`):
   1. For each bot and room, it keeps only the conversations (tasks) that
      the caller may read (`:60`). On a Team Cloud, the private chat of
      another person never goes into the backup.
   2. A bot with no readable task is left out: "A bot none of whose
      conversations the exporter may read ... is not theirs to export."
      (`:83-85`).
   3. Each message becomes readable text only (`messageText`, `:36-53`). A
      card keeps its title, options and answer. A tool call becomes
      `[<tool name>]`. A connection card, a secret request and a sign-in
      request become fixed text such as "[Secret request — not restored]".
      An image becomes "[Image or attachment — file not included in this
      backup]".
   4. Memory: `MEMORY.md`, each topic note and each daily log. Each text
      goes through `redactSecretsInText` (`:15-28`).
   5. Message text is copied as stored (`:37-38`, `:76-80`). The export
      does not redact it again. Section 8 discusses this.
   6. Bot fields: name, title, description, soul, section, colour, the
      mascot fields, `chiefOfStaff`, `hidden`, playbooks,
      `connectorTools`, `toolScope`, `helperModel: false` (only when the
      bot is kept off the helper model), memory and the active task
      (`:114-128`). The comment says: "Grants travel so the team's shape
      survives, but the import still lands every bot grant-less." (`:120`).
   7. Not written: the model, `composio`, `computer`, `browser`,
      `autoApprove`, visibility, files, the avatar picture, skills, MCP
      servers, connections and session cursors.
   8. Rooms keep only exported members. A deleted member gives the warning
      "Room “<name>” contains deleted bots. ..." (`:87-104`).
   9. Routines keep their schedule (all five types since `24a632800`), but
      not their on or off state. Since v0.1.199 they also leave out the
      chosen mail and calendar `accounts` (section "Changes up to
      `551b3a887f`", item 1). A routine of a deleted bot is left out
      with a warning (`:105-110`, `:130-135`).
6. The document goes through `parseTeamBackup`, then the size check. Over
   50 MiB: "This backup exceeds the 50 MB portable-backup limit. Nothing
   was exported or changed." (`:111`, `:137-139`).
7. 200 with the JSON. Any error: 400 with its message, or "Team could not
   be exported" (`server/routes/teams.ts:64-68`).

The text that the window shows about a backup:

- Contents: "Bot profiles, instructions, sections, rooms, playbooks,
  routines, each bot's memory (MEMORY.md, topic notes and daily logs) and
  conversation text (all tasks and branches)."
  (`shared/team-backup.ts:12`).
- Exclusions: "Files, images, custom avatars, account connections, model
  settings and permissions are not included. Action cards are saved as
  text. Memory is saved with secrets removed. Imported routines start
  paused." (`shared/team-backup.ts:13`).

The exclusion text is not correct: the file carries the grants and the
tool scope (step 5.6). No screen shows the text at this commit (section
3.16).

### 3.3 The private team backup: import

1. `POST /api/teams/import`. The `mode` query is "add" by default
   (`server/routes/teams.ts:147`).
2. `mode=replace`: 400 "Replacing your team is no longer supported. Reopen
   Import in the updated app to add bots alongside your existing
   conversations." (`:148-150`). Commit `a6c2b7a31` (first release
   v0.1.55) made team imports additive.
3. Another mode than "add" or "project": 400 "Team import mode must be add
   or project" (`:151-153`).
4. The `visibility` query is "the admin's choice, never the file's"
   (`:164-178`).
5. The body limit is 50 MiB (`:179`). Over it, `readBody` answers 413 "body
   too large" (`server/harness/http.ts:52-54`).
6. A backup in project mode: 400 "Import backups alongside your existing
   bots; project mode is only for templates" (`server/routes/teams.ts:181`).
7. `importTeamBackup` (`server/team-backup.ts:143-271`):
   1. `parseTeamBackup` checks the whole document and every reference
      between its parts before any write (`shared/team-backup.ts:177-237`).
      Keys in the file are local to the file. The import never uses them as
      record identifiers (`:177-178`).
   2. Free names for bots, rooms and sections: " 2", " 3" and so on,
      compared without case (`server/team-backup.ts:153-162`;
      `shared/import-name.ts:8-17`). A bot without a section goes to
      "Imported bots" (`:162`).
   3. Each bot is made with the model of the importing server, never the
      model of the file (`server/routes/teams.ts:183`;
      `server/team-backup.ts:189`).
   4. Then a patch sets `composio: false`, `computer: "off"`, `browser:
      false`, `autoApprove: false` and `connectorTools: {}`. It also sets
      the file's `toolScope`, `hidden`, `chiefOfStaff` and playbooks
      (`server/team-backup.ts:196-198`). So the file decides which bot is a
      Chief of Staff.
   5. The bot gets no approval level, so it runs at the default level,
      Full access (`packages/phone-protocol/src/approval-mode.ts:76`; test
      `server/team-backup.test.ts:112`, `:483`).
   6. Memory files are written with folder mode 0700 and file mode 0600
      (`:199`; test `:189-196`).
   7. Conversations get new identifiers. A sender that is not in the file
      has its name put before the text (`<name>:\n<text>`, `:165-180`).
   8. Rooms are made, then the routines, each with `enabled: false`
      (`:222-259`).
8. On any error, a compensating rollback removes the new routines, groups
   and bots and the new empty sections, then throws again (`:261-270`).
   `store.deleteBot` removes the bot folder, the memory files, the memory
   journal and the skill state (`server/store.ts:1447-1455`). Each record
   is saved on its own, so a crash of the process during the import leaves
   the part that was saved.
9. Success: the route broadcasts the new bots and groups, because "A
   restore writes transcripts without store events", and answers 201 with
   `{name, bots, groups, routines}` (`server/routes/teams.ts:184-189`).
10. A second import of the same file makes a second copy ("Mira 3"). There
    is no check for a file that is already imported (test
    `server/team-backup.test.ts:367-368`).

### 3.4 Reading a package

`parsePackageDocument(value, {trust})` (`shared/package-format.ts:771-798`):

1. A string is BotMRR Markdown version 1 (`:699-719`). An object must have
   the format `openmaus.package`, else "This is not an <product> package".
2. A version above 3 gives `newer_version` with the sentence "This file was
   made by a newer <product>. Update the app, then import it again."
   (`:43`). A version that is not 1, 2 or 3 gives `unsupported_version`.
3. The size limit (4 MiB of canonical JSON) is checked before the schema
   and again after it (`:27-28`, `:570-572`).
4. The schema strips unknown fields. Then the references are checked:
   duplicate keys, an unknown leader, playbook, skill, connection or room
   member (`:602-696`).
5. Trust "file" deletes `package.publisher` (`:795`).
6. Version 1 is upgraded to version 2 (`upgradeV1`, `:755-769`). Its
   routines get `enabledAfterInstall: false`.
7. A writer stamps version 2, or version 3 when the package has more than
   60 skills (`:745-748`).

### 3.5 The package import, and the state of each item

`importPackageDocument` and `runImport` (`server/package-import.ts:160-519`).
Line 1 states the rule: "Packages are untrusted: import only adds new
records, sets every privilege-bearing field itself, and rolls back on any
failure."

1. A package with no bots and no preset store: 400 `no_bots` "This package
   has no bots. ..." (`:19`, `:160-201`).
2. Bot limit: existing bots plus new bots over the limit (100) give 409
   `too_many_bots` "This adds {n} bots, and this workspace is limited to
   {max} bots." Nothing is written (`:233-235`; `server/index.ts:1789`).
3. A new section, always: "never merge into an existing one or replace its
   Chief" (`:256-257`).
4. Connections become new MCP servers with `enabled: false` and empty header
   values. The name is the key, then `key-2` to `key-99`, at most 32
   characters, never a name that is already taken (`:145-154`, `:266-293`).
5. Each bot: persona fields only (`importedMemberProfile`), the person's
   default model, then a patch with `composio: false` and
   `connectorTools: {}` (`:297-348`). The comment says: "No connected apps
   (absence would mean allowed) and no approval level: an imported bot
   starts at the defaults." (`:336`).
6. Skills: `installSkill` with `SKILL.md` and the side files (`:349-358`).
   `installSkill` always installs a skill off (`server/skills.ts:545`).
7. Starter notes, if any, are written (`:359-363`). The brief, rooms,
   routines and the Chief follow. Each routine has `enabled: false`, and a
   time limit outside 5 to 240 minutes is clamped with the skip
   `run_limit_adjusted` (`:424-457`).
8. On any error: remove the new routines, groups, bots, presets and MCP
   servers, and the section if it is empty (`:506-518`). `deleteBot`
   removes the bot folder with its memory and skills (section 3.3).
   `changeEmptySection(section, null)` removes the brief of the section too
   (`server/section-context.ts:126-140`). A picture from the package is
   saved in the attachments store (`server/index.ts:2697-2700`;
   `server/attachments.ts:629`), and the rollback does not remove it.
9. A second import of the same file makes a full second copy: "Sales desk
   2", "Morgan 2" and the server "crm-2" (test
   `server/package-import.test.ts:151-161`). Only the organization library
   checks `alreadyAdded` (`:183-186`).

### 3.6 Making a template

The person chooses Publish in the ⋯ menu of a bot, or Share in the ⋯ menu
of a department. The window sends `POST /api/share/export` with `{botId}`
or `{department}` at once, with no chat message (commit `9739b9b94`, first
release v0.1.186; `src/components/ShareTemplateDialog.tsx:64-70`).

1. The bot must be visible to the person and not archived, else 404 "That
   bot no longer exists." An empty department name: 400 "Choose a
   department to share." (`server/routes/share.ts:209-224`).
2. `build()` (`server/share.ts:361-434`):
   1. A bot template copies the bot with no section and no Chief flag. A
      department template takes the bots of the section that are not
      archived. None: "This department has no bots to share."
   2. Skills: only the skills that are on. A skill that is off is left out
      with the reason `skill_off` (`:366-374`, commit `35291b02c`, first
      release v0.1.186).
   3. Side files of each skill go through `admitSkillFiles`. A changed
      folder is left out: "the files beside skill X, which changed since
      they came in" (`:375-387`).
   4. `createTeamPackageExport` with the author "Community", no MCP
      servers, and only the bot's own routines (`:397-416`).
   5. `beforeRedaction` marks the template when a key-shaped value is in
      the text (`:414-415`).
3. `templateDocument()` (`:250-275`): each MCP server name and connected
   app name of the bots becomes an optional app requirement (at most 30).
   It deletes `connections`, and the `connections`, `seed` and `approval`
   of each bot. It keeps `tools.off`. Each routine gets
   `enabledAfterInstall: false` (`:272`). Then `redactPackageSecrets` and a
   new parse with trust "file".
4. `scrubbedPackage()` replaces home folders with "~", workspace folders
   with "<workspace>", email addresses with "<email>", phone numbers with
   "<phone>" and the person's names with "<name>" (`:123-130`;
   `shared/publish-scrub.ts`).
5. The folder goes to `<bot folder>/templates/<slug>`, or to
   `<data>/share/<id>/<slug>` for a department with no Chief
   (`server/share.ts:439-456`). The card record goes to
   `<data>/share/templates.json`, mode 0600. The folder files get the
   default mode (`:224-232`).
6. 201 with the card, status "draft".

### 3.7 Publishing a template to the community

1. `POST /api/share/<id>/publish` with `{author}`. An email address as the
   author: 400 "Put a name in Published by, not an email address."
   (`server/routes/share.ts:246-250`).
2. A card that is already "publishing" returns the last card. Nothing is
   sent two times (`server/share.ts:509`).
3. Publishing not offered: the card goes back to "draft" with the fallback
   `sign_in` or `unavailable` (`:510`; `server/share-publish.ts:45-48`).
4. The folder is read again (`folderPackage`). A gone folder: 410 "This
   template's folder is gone. Make the template again." A key in a file:
   "Something in <path> looks like a key or password. Remove it from the
   template, then try again." (`server/share.ts:235-247`).
5. `publicTemplate()` rebuilds the package from an allow-list
   (`server/share-allow-list.ts:21-105`, commit `995bc862d`, first release
   v0.1.182). It leaves out connections, starter memory, the approval
   level, presets, the publisher stamp, each `SKILL.md` front matter field
   except the name and the description, and the metadata of each picture.
6. The scrub runs again. A key found when the template was made, or found
   now, fails the publish with the text: "This template holds something
   that looks like a key or token, so it can't be published. Remove it
   from the bot's instructions or skills, then make the template again."
   (`server/share.ts:112`, `:521`, commit `901d29f29`, first release
   v0.1.182). The key patterns are in `shared/publish-scrub.ts:40-69`.
7. The community submission takes `SKILL.md` alone. The side files stay out
   (`server/share.ts:277-283`).
8. Limits: 200 files and 4 MiB (`server/share.ts:531-532`;
   `server/share-publish.ts:11`).
9. The folder goes to the service of the reference, which opens a pull
   request on the community repository. The time limit is 60 s. A link in
   the answer must point into that repository, else the publish fails
   (`server/share-publish.ts:27-36`, `:82-83`).

### 3.8 Save, download, own repository and delete

- Save: `POST /api/share/<id>/save` with an absolute folder. Only the
  desktop app may do it, else 403 "Saving to a folder works in the desktop
  app. Download the template instead." The save refuses a link with the
  slug's name, and it writes over a folder of that name without removing
  other files (`server/routes/share.ts:266-271`; `server/share.ts:544-558`).
- Download: `GET /api/share/<id>/download` gives a stored zip file
  `<slug>.zip` (`server/routes/share.ts:272-278`; `server/share-zip.ts`).
- Own GitHub repository: `POST /api/share/<id>/publish-repo` with `{repo,
  folder?, direct}`. It opens a pull request from a new branch, or commits
  to the default branch (`server/routes/share.ts:256-265`). The code of
  `server/share-github*.ts` was not read.
- Delete: `DELETE /api/share/<id>` removes the folder and sets the status
  "gone". The record stays (`server/share.ts:560-565`).

### 3.9 Importing a template

1. `POST /api/share/import` with exactly one of `{url}`, `{path}`,
   `{files}` or `{library}`. `?preview=1` gives the details only
   (`server/routes/share.ts:68-86`, `:225-235`).
2. A local path works only in the desktop app: 403 "Folders on this
   computer can only be imported in the desktop app." (`:103-114`).
3. `readShareFolder()` reads the folder with trust "file"
   (`shared/share-folder.ts:217-243`).
4. `addTemplate()` calls `importPackageDocument` with trust "file" and mode
   "add". A bot template sets `noDepartment`. A legacy manifest goes to
   `importTeamManifest` (`server/routes/share.ts:116-143`). Section 3.5 has
   the rules.
5. The result in the end-to-end test: the new bot is "Sales helper 2" on
   a name clash. A department comes back in a new section "<name> 2".
   Skills and routines are off, and `mcpServers` is empty. There is no
   memory and no chat (`server/share.e2e.test.ts:130-143`, `:174-183`).

### 3.10 The template library of a Team Cloud

This is a Team Cloud feature, named here because it shares the template
code.

- Folders are in `<data>/team-files/templates/<slug>/`. The index is
  `<data>/share/team-library.json`, mode 0600. At most 500 templates
  (`server/team-templates.ts:18-31`).
- Add: the files go to `.incoming-<hex>`. An existing folder moves to
  `<slug>.previous/`, and an older previous folder is deleted. Then a
  rename, then the index (`:79-92`). Remove moves the folder to
  `<slug>.previous/` (`:107-114`).
- Only an owner or an admin adds or removes (`server/routes/share.ts:197`,
  `:253`). Every `/api/share/*` path needs the admin scope, because no rule
  of `CLIENT_ALLOW` names it (`server/request-auth.ts:320-556`; the lead
  read the whole list). In the test, the owner makes the template (201),
  and a member gets 403 on the library add, the library list and the
  import preview (`server/cloud-team-templates.e2e.test.ts:74-80`). No test
  line shows a member who makes a template.
- An index that cannot be read counts as empty, and the next add or remove
  writes an index with only that change (`server/team-templates.ts:44-51`,
  `:88`, `:113`).

### 3.11 The share tool of a bot

`POST /api/internal/share` with seven actions (`server/routes/share.ts:322-416`):

- `export`: the bot makes a template of itself. A department needs the
  Chief of that department, else 403 (`:340`).
- `import`: the link or the path must be in the person's own message of
  this turn, else 403, "so text read elsewhere can't add bots"
  (`:322-323`, `:362-373`).
- `publish`: needs no person message. The tool text tells the bot to
  publish only when the person asks (`:350`).
- `list_team_library`, `add_to_team_library`, `import_from_team_library`
  and `publish_to_repo` need a person message and an owner or admin
  (`:374-408`).

### 3.12 The community gallery

The Templates panel reads `GET /api/team-library/catalog` and shows
community templates (`src/components/TeamLibraryPanel.tsx:64-79`). A
template with a folder link goes through `/api/share/import`. An older
team file goes through `POST /api/teams/import?mode=add`
(`src/lib/template-add.ts:18`). The server reads each picture itself, with
a 64 KB limit and a check of its magic bytes
(`server/team-library-pictures.ts:1-38`).

### 3.13 Skills in a package

1. A package skill entry has a name, a description, a source, a license, a
   compatibility, the `SKILL.md` text and `files` (the side files)
   (`shared/package-format.ts:95-103`).
2. On export, the side files are added by `server/share.ts:375-386`
   through `admitSkillFiles`. `server/skill-export.ts` packs `SKILL.md`
   only. Its `enabled` field is removed: "Skill entries never carry their
   switched-on state" (`server/package-export.ts:120`, `:731-756`).
3. The side-file rules (`shared/skill-files.ts:13-124`):
   - At most 30 files, 128 KB a file, 512 KB in all, 6 folders deep, 120
     bytes a path part, 300 characters a path.
   - Refused: hidden files, `node_modules`, `__pycache__`, `venv`, binary
     files, files named like a key store (`.env`, `*.pem`, `id_rsa`,
     `credentials*` and more), and a file whose text holds a key shape.
   - The text is not redacted. A file with a key "stays home instead"
     (`shared/skill-files.ts:1-7`).
4. On import, `server/package-import.ts:356` passes the side files to
   `installSkill`. In the package reader, one bad side file refuses the
   whole package (`shared/skill-files.ts:117-124`).
5. The GitHub import of a skill follows other rules: it skips a bad file
   and goes on, and it keeps a binary file (test
   `server/routes/bot-skills.test.ts:109-142`). Since v0.1.190 the import
   of a skill folder from this computer follows the same rules (test
   `:144-187` at `54a74441f`) (changed in v0.1.190).
6. The scrub of personal data does not touch side files
   (`shared/publish-scrub.ts:235`). The community submission drops them,
   but a download, the Team Cloud library and the person's own repository
   keep them.

### 3.14 The "stays off" rule on each path

The plan of 2026-08-31 says: "Imports land disabled. Skills, connectors,
routines, and MCP servers arriving from outside are inert until a person
enables them after reading" (`2026-08-31-00-control-plane-roadmap.md:51-53`).

| Path | Skills | Routines | MCP servers | Connected apps | Approval level |
|---|---|---|---|---|---|
| Team backup import | none in a backup | off (`server/team-backup.ts:258`) | none in a backup | grants dropped, `composio: false` (`:196-197`) | the default, Full |
| Package and template import (trust "file") | off (`server/skills.ts:545`) | off (`server/package-import.ts:437`) | off, empty values (`:270-275`) | `composio: false`, no grants (`:336-348`) | the default, Full. The file's value is data only (`:332`) |
| Skill template route, `enabled: true` | on at once (`server/routes/bot-skills.ts:53-56`) | | | | |
| CLI team file (`team apply`) | on unless the file says off (`server/headless/team-file.ts:229`) | none | none | none | set from the file, for all threads (`server/headless/team-apply.ts:74-79`) |
| Skills from this computer (set-up import) | on for every bot when the scan finds nothing (`server/imported-skills.ts:351-354`) | | off, no bot field (`server/setup-import.ts:602-621`) | | |
| GitHub import of a skill | off (`server/routes/bot-skills.ts:102-112`) | | | | |
| Skill folder from this computer (`?from=folder`, since v0.1.190) | off (`server/routes/bot-skills.ts:98` at `54a74441f`, through `server/skills.ts:545`) (changed in v0.1.190) | | | | |
| Duplicate | from the New-bot template, not the source (bot-profile.md 3.11) | from the template | | from the template | from the template |

- An imported bot gets the default level. Since commit `593fd1c5a` (first
  release v0.1.109, "full access becomes the default" in changelog section
  8) that default is Full access. Before, the import comment said "every
  imported bot starts on Ask" (g4 report, the diff of `593fd1c5a`).
- Where a person turns an item on: a skill with `PATCH
  /api/bots/:id/skills/:name` `{enabled}` (`server/routes/bot-skills.ts:120-140`).
  The settings of routines, MCP servers and connected apps are in other
  records ([`automations.md`](automations.md),
  [`custom-mcp-servers.md`](custom-mcp-servers.md),
  [`connected-apps.md`](connected-apps.md)).
- The window promises less than the rule. The import preview says
  "Routines arrive paused. Apps connect with your own accounts." It says
  nothing about skills or MCP servers (`src/components/TemplateCard.tsx:299-340`).

### 3.15 Export of one bot and clone of one bot

The plan of 2026-08-31 compared with the code at `238f2c67e`
(`2026-08-31-02-bot-profile.md:49-57`, `:172-189`, `:203`):

| Planned | Built | What exists |
|---|---|---|
| `POST /api/bots/:id/export` | No | A template of one bot through `POST /api/share/export` (`server/routes/share.ts:209`) |
| `POST /api/bots/:id/clone`, a clone with skills off, routines paused, `composio: false` | No | Duplicate in the window (below) |
| `createBotPackageExport` takes a subset of bots | Yes, unused | Called only by tests (`server/package-export.test.ts`, `server/package-export-requirements.test.ts:15`, `server/package-import.test.ts:117`). It has no redaction step (`server/package-export.ts:161-266`) |
| Skills by reference only, never their text | No | A template carries the `SKILL.md` text and side files |
| `server/profile-document.ts`, `readProfile`, `applyProfile` | No | |
| `routines.disableForBot` | No | |
| The UI text: the export "carries no credentials, conversations, or memory" | Changed | The card says "Chats, memory and keys are never shared" (`src/locales/en.json:11736`) |

Duplicate (bot-profile.md 3.11 has the steps). What this file adds and
corrects:

1. The menu items moved: `src/components/SidebarBotMenu.tsx:347` (Simple,
   under More) and `:464-466` (Advanced). The bot panel has Duplicate too
   (`src/components/bot-panel/bot-actions.ts:31`).
2. Who sees it: an admin, or a person who is not on a team, for each bot,
   the default bot too. A team member sees it only for a bot that the
   member may edit and that is not the default bot (`:173`;
   `src/lib/own-team-bot.ts:10-12`).
3. No confirm step. No guard against a second request while the first
   runs, unlike `newBot` (`src/state/store.tsx:2483-2495` compared with
   `:2497-2517`). The sidebar menu goes inert while it closes
   (`src/components/MenuMotion.tsx:42-43`), so two copies need two menu
   opens.
4. Each copy is named "<name> copy". The client has no step that makes the
   name unique (`src/lib/bot-duplicate.ts:31`).
5. A team User sends `{}` as the create request (`:17`). The copy then gets
   the tool scope, visibility and helper-model setting of the New-bot
   template, not of its source.
6. A POST, then a PATCH, with no rollback (`src/state/store.tsx:2502-2515`).
   P411 of [`../../plan/bot-profile.md`](../../plan/bot-profile.md) covers
   this.

### 3.16 The team backup in the window, and the restore of archived bots

1. No screen exports or imports a team backup at this commit. Commit
   `05948b876` deleted `src/lib/team-import.ts`, which read `openmaus.backup`
   files. A search of `src/` and `electron/` finds `/api/teams/export` only
   in a test (`src/state/store.test.ts:53`).
2. Settings → Import & export holds the full workspace backup and the
   company backups (`src/components/settings/pages/DataPages.tsx:27-40`).
   Both are out of scope ([`workspace-backup.md`](workspace-backup.md)).
3. Two texts are stale:
   - `src/locales/en.json:6640`: "Older team backups and shareable templates
     can still be imported from Templates." The Templates panel has no file
     input, and a test forbids one
     (`src/components/TeamLibraryPanel.test.ts:14-17`).
   - `docs/verification/team-backups.md:4-8`: backups "remain importable
     through Teams → Import → choose the file → review → Import backup".
4. The restore of archived bots is the Archived bots panel. The team backup
   document names it for bots that older imports hid
   (`docs/verification/team-backups.md:116-120`):
   1. It opens from the sidebar "+" menu ("Archived bots" with a count, in
      Advanced mode, when one bot or more is archived) or the sidebar
      footer (`src/components/Sidebar.tsx:1114-1115`, `:1191-1204`).
   2. Restore: `PATCH /api/bots/<id>` with `{hidden: false}`, then the
      notice "{name} restored" (`src/components/ArchivedBotsPanel.tsx:139-156`).
   3. Restore all: one PATCH for each bot, in parallel. When one fails, the
      error shows and no answer is dispatched, although the other bots are
      already restored on the server (`:158-184`).
   4. Delete and Delete all ask first (`:52-59`, `:254-271`).
5. A team backup carries archived bots, and they come back archived (test
   `server/team-backup.test.ts:328`). No route restores an archived bot by
   itself.

### 3.17 The CLI team file, and the CLI transcript export

**`team apply FILE`** (`server/headless/team-apply.ts:348-382`):

1. The file is YAML, or JSON when its name ends in `.json`. It has
   `version: 1`. Every object is strict, so an unknown key is an error
   (`server/headless/team-file.ts:57-80`).
2. A literal key is refused. An engine key is `{env: NAME}` or `{file:
   PATH}` (`:1`, `:18-21`).
3. The command plans first, with no write. Then it applies the plan. A
   second apply prints "No changes." and makes 0 writes (test
   `server/headless/team-apply.test.ts:109-137`).
4. It is not atomic: "a refused step stops the run, says what was already
   done, and exits 1; running it again carries on" (`team-apply.ts:1`).
   At `741b0e8684` a bad engine, model or effort of a bot with a `model`
   stops the run in the plan pass, before any write, and the error lists
   every bad bot (changed after v0.1.198, see "Changes up to
   `741b0e8684`", items 1 to 5).
5. It deletes bots and rooms only with `--prune` and `prune: true` on the
   team. It never touches an archived bot (`:316-331`).
6. It grants access rights from the file with no prompt: the approval level
   for all threads (`:74-79`), `acknowledgeLocalAuto: true` for Auto on
   this computer (`:85-88`), and `acknowledgePeerScope: true` for a Chief
   (`:282`). The document says "the file saying so is the confirmation"
   (`docs/headless-cli.md:388-391`; `:389-392` at `54a74441f`).
7. A skill from the file is on unless the file says off
   (`team-file.ts:229`). A changed skill is replaced with a DELETE, then a
   POST. A failure between the two leaves the skill deleted until the next
   apply (`team-apply.ts:261-262`).

**`team export --out FILE`** (`team-apply.ts:386-493`):

1. It leaves out archived bots and refuses two bots with one name
   (`:409-414`).
2. Each soul, description, brief and skill passes `redactSecretsInText`
   (`:416-422`). Engine keys become `{env: "SET_ME"}` (`:475`).
3. It writes the approval level, tool scope, computer, working folder and
   the Chief role (`:433-447`). The base address of an OpenAI-compatible
   engine is written in clear when the server shows it (`:475`).
4. It writes the file and each `SKILL.md` with the default file mode, and
   it writes over an existing file with no question (`:454`, `:484`).

**`export TARGET --out DIR`** (`server/headless/export.ts`): the job of one
conversation, with `manifest.json`, `job.json`, the transcripts (at most
2,000 messages, 50,000 characters each), linked files and screen captures.
Each file has mode 0600. Transcripts, the job and the manifest are
redacted. Linked files and screen captures are written as they are
(`:165-182`, `:221-257`). `--force` removes only the files that the old
manifest lists, and only after the job read succeeds (`:93-113`,
`:146-149`). This export carries transcripts on purpose. It is outside the
export contract.

### 3.18 The set-up import: what onboarding.md does not have

[`onboarding.md`](onboarding.md) has the import from other AI tools. The
reader g5 found these additions and corrections:

1. Literal MCP secrets (environment values and headers) from the tool
   configs of the person go into `config.json`. The servers arrive off, and
   each has no `bot` field. When a person turns one on, every bot gets
   those values (`server/setup-import.ts:602-621`, `:715`). No test checks
   that the saved map leaves secrets out.
2. A skill that the scan does not flag is on for every bot at once
   (`server/imported-skills.ts:351-354`). Commit `675fee6a4` put every
   imported skill on, and `4127e2990` kept flagged skills off (both first
   in v0.1.113).
3. A second run adds nothing new. A skill matches on its origin and the
   SHA-256 of `SKILL.md` (`server/setup-import.ts:388-396`). A change to a
   side file only is never brought in, because the hash covers `SKILL.md`
   only (`:254`, `:293`).
4. An index that cannot be read counts as empty, and the next store writes
   an index with only the new skills (`server/imported-skills.ts:63-72`,
   `:309-340`). The same is true for the choices of each bot (`:80-90`,
   `:449`).
5. Corrections to onboarding.md: the wiring is at `server/index.ts:12224`,
   not `:12232`. The result text is "All of it was already here." or
   "Nothing new was added." (`src/locales/en.json:3811-3812`). The file
   modes on Windows are 0600, not 0400 and 0500.

### 3.19 Who may call each route

The default is admin: a route that no rule of `CLIENT_ALLOW` names needs
the admin scope (`server/request-auth.ts:546-556`).

| Route | Scope | Body limit |
|---|---|---|
| `POST /api/teams/export` | admin | 8 MiB (`server/routes/teams.ts:58`) |
| `POST /api/teams/import` | admin | 50 MiB (`:179`) |
| `POST /api/share/export`, `/api/share/<id>/*`, `/api/share/library*` | admin | 1,000,000 bytes, the default (`server/harness/http.ts:38-55`) |
| `POST /api/share/import` | admin | 2 × (4 MiB + 1 MiB) (`server/routes/share.ts:226`) |
| `POST /api/setup-import` | admin, and only on the server of the desktop app (`server/index.ts:12224`) | 4,096 bytes (`server/routes/setup-import.ts:95`, `:116`) |
| `GET /api/threads/:id/export` and the file routes of the CLI export | client | |

Team imports and template imports are written to the admin log as
`createsBots`, but not on the desktop app (`server/admin-audit-plan.ts:25`;
`server/index.ts:1254-1275`).

### 3.20 History

The first release of each commit comes from `git tag --contains`.

| Commit | Date | First release | Change |
|---|---|---|---|
| `a6c2b7a31` | 2026-09-05 | v0.1.55 | Team imports only add; replace is refused; portable bot backups |
| `83c4e4995` | 2026-09-24 | v0.1.87 | Share a whole team; package format version 2; the importer moves to its own file |
| `593fd1c5a` | 2026-10-14 | v0.1.109 | Bots start with Full access. Imported bots go from Ask to the default |
| `675fee6a4`, `4127e2990` | 2026-10-16 | v0.1.113 | Skills from this computer reach every bot; then flagged skills stay off |
| `99cd1b256` | 2026-10-16 | v0.1.113 | The set-up import answers only the server of the desktop app |
| `05948b876` | 2026-11-17 | v0.1.166 | One template folder, one card, one tool. The package and library exports, the share dialogs and the backup client are removed. `/api/teams/export` keeps backups only |
| `844b91ecb` | 2026-11-17 | v0.1.167 | The Team Cloud library, private GitHub repositories, side files of skills in a template |
| `901d29f29` | 2026-11-25 | v0.1.182 | The publish scrub. A key or token stops the publish |
| `995bc862d` | 2026-11-26 | v0.1.182 | The allow-list at publish; picture metadata removed |
| `35291b02c` | 2026-11-26 | v0.1.186 | Skills that are off are left out of a template |
| `24a632800` | 2026-11-26 | v0.1.186 | A team backup keeps cron and limit-reset routines |
| `9739b9b94` | 2026-11-27 | v0.1.186 | Publish from the ⋯ menu, with no message to the bot |

Changelog section 8 says "team import only adds" for v0.1.25. The commit
that this file found (`a6c2b7a31`) is first in v0.1.55. The match of the
v0.1.25 note to a commit is not verified.

### 3.21 The commit diffs of `server/index.ts`

The reader g9 read seven diffs completely: `83c4e4995` (482 lines),
`85c680d4d` (404), `820253759` (319), `35c90bef6` (71), `d947d1e12` (251),
`2fef13e27` (516) and `6bd4a86ac` (70). It then found where each part is
now. The lead checked items 4 and 5 with `git grep`.

1. `83c4e4995` (v0.1.87) added a whole-team package export to
   `/api/teams/export`. `05948b876` removed it. Sharing a team or a bot is
   now `server/share.ts:361-430`, through `POST /api/share/export`.
2. The importer that was inline in `server/index.ts` is now
   `server/package-import.ts` (`importPackageDocument` `:160`,
   `importTeamManifest` `:215`). `packageImportDeps` stays in
   `server/index.ts:2689-2707`. It lost its `broadcast` entry and gained
   `installOrg`, `maxBots` and `presets`. The share route broadcasts the new
   bots itself (`server/routes/share.ts:116-143`).
3. `collectTeamSkills` moved to `server/skill-export.ts:62-100`. POST
   `/api/bots` moved to `server/routes/bots-create.ts` (`d947d1e12`). The
   team routes moved to `server/routes/teams.ts` (`2fef13e27`).
4. Rules that went away with `05948b876`: starter notes in an export, MCP
   connection slots in an export (a template passes `mcpServers: {}`),
   stable keys across shares (`readPublishedTeam` and `writePublishedTeam`
   in `server/published-teams.ts:43`, `:47` have no caller now), the export
   of the New-bot defaults as a preset (`createLibraryPackageExport` in
   `server/package-export.ts:780` has no caller now), the version 1 Markdown
   and manifest exports, and the `/api/teams/scout` routes.
5. Rules that became stricter: a session with no admin scope may create a
   bot only as a Team Cloud member, with the fields of an editor only, and
   with `useDefaults` forced off (`server/routes/bots-create.ts:135-141`).
   The set-up import needs `DESKTOP_MANAGED` (`server/index.ts:12224`,
   `99cd1b256`).
6. Still in place: the wire removes `packageBase` from bots
   (`server/index.ts:2861`, `:2881`) and `installedPackage` from groups
   (`:4061`).

### 3.22 Limits

| Limit | Value | Source |
|---|---|---|
| Team backup | 50 MiB, 1 to 200 bots, 2,000 rooms, 2,000 routines, 100,000 messages a task | `shared/team-backup.ts:11`, `:43-60`, `:120-172` |
| Soul | 24,000 bytes | `shared/team-backup.ts:126-149`; `shared/package-format.ts:104-106` |
| Package | 4 MiB of canonical JSON | `shared/package-format.ts:27-28` |
| Skills in a package | 120 (60 in version 2, 20 in version 1), 30 a bot | `:26`, `:29`, `:37` |
| Bots, rooms, routines, playbooks, presets, connections in a package | 200, 30, 50, 80, 20, 20 | `:29`, `:441-482` |
| Starter notes | 256 KB a file, 100 files, 1 MiB | `:32` |
| Picture | 64 KB, PNG, JPEG or WebP | `:31`, `:280-319` |
| Side files of a skill | 30 files, 128 KB a file, 512 KB, 6 folders deep | `shared/skill-files.ts:13` |
| Template folder | 300 files, 4 MiB + 1 MiB | `shared/share-folder.ts:29-31` |
| Community submission | 200 files, 4 MiB, 60 s | `server/share-publish.ts:8-12` |
| Team Cloud library | 500 templates, one `.previous` copy | `server/team-templates.ts:21`, `:60-65` |
| Bots in a workspace (package import) | 100 | `server/index.ts:1789` |
| Routine time limit after a package import | 5 to 240 minutes | `server/package-import.ts:427-430` |
| MCP server name after import | `key` to `key-99`, 32 characters | `server/package-import.ts:145-154` |

## 4. The data

### 4.1 The team backup document

`shared/team-backup.ts:120-172`:

| Field | Type |
|---|---|
| `format` | `"openmaus.backup"` |
| `version` | `1`, the only version |
| `name`, `exportedAt` | text, time |
| `warnings` | at most 4,000 texts |
| `bots[]` | key, name, title, description, soul, section, colour, mascot fields, `chiefOfStaff`, `hidden`, playbooks, `connectorTools?`, `toolScope?`, `helperModel?` (only `false`), `memory?` (`file`, `topics`, `logs`), `activeTask`, `tasks[]` |
| `tasks[]` | key, title, `createdAt`, `titleFromFirstMessage?`, `titleMode?` (since v0.1.190, `shared/team-backup.ts:50` at `54a74441f`), `outside?`, `openedBy?`, `closedBy?`, `pinned?`, `turnTimeoutMinutes?`, `activeLeafId`, `messages[]` |
| `messages[]` | id, role (`bot` or `user`), text, `textCode?`, `textParams?`, `at`, `parentId`, `replyToId?`, `from?`, `peerPost?`, `serverCard?` |
| `groups[]` | the task fields, `memberIds`, `dm`, `bulletin`, `defaultResponder` |
| `routines[]` | name, prompt, target, `botId`, `groupId?`, `runOn`, schedule, `durationMinutes`, `timeoutMinutes?`, `checks?`, `access?`, `deliver?`, and since `01b5742ee3` `script?` (`{code, args?}`, `shared/team-backup.ts:173` at `3597bf62b6`) (corrected in batch 26: see "Changes up to `3597bf62b6`", item 1). No on or off field |

Memory names are checked so that "an import can never write outside the
memory folder" (`:87-96`).

### 4.2 The package document

`shared/package-format.ts:441-482`: `{format: "openmaus.package", version:
2 | 3, package: {...}}`.

- A bot (`:351-368`): key, name, title, description, soul, appearance
  (colour, mascot, avatar), `approval?`, `recordBrowserSteps?`, playbooks,
  skills, connections, `seed?`, `tools.off?`.
- A routine (`:370-388`): key, name, agent, `room?`, prompt, `runOn`,
  schedule (cron, once, daily or interval; never limit-reset), duration,
  `timeoutMinutes?`, `overlap?`, `continuity?`, `runOnStartup?`,
  `enabledAfterInstall`.
- A connection (`:419-439`): key, label, reason, `mcp{transport: "http" |
  "sse", url, valueNames}`. It is "a credential SLOT": header names only. A
  command to run never travels.
- Requirements (`:168-177`): apps (at most 30), capabilities, platforms.
- Canonical JSON: sorted keys, no spaces. The SHA-256 of a release is over
  these bytes (`:553-568`).
- Part hashes for each bot, room, routine and team part
  (`server/package-parts.ts:13-117`). The connection hash uses header names
  only.

### 4.3 The template folder

`shared/share-folder.ts:1-6`:

```text
<slug>/
  bot.md or team.md        BotMRR Markdown v2: YAML front matter + text
  skills/<name>/SKILL.md   each skill the front matter names
  skills/<name>/<path>     side files that `skillFiles` names
  avatars/<key>.<png|jpg|webp>
  README.md                optional, never read back
```

### 4.4 Stored files

| File | Content | Mode | Source |
|---|---|---|---|
| `<data>/share/templates.json` | template cards `{version: 1, templates: [...]}` | 0600, folder 0700 | `server/share.ts:77-97`, `:293-306` |
| `<bot folder>/templates/<slug>/` | the template folder | default | `server/share.ts:224-232`, `:439-456` |
| `<data>/share/team-library.json` | the Team Cloud index | 0600 | `server/team-templates.ts:24-55` |
| `<data>/team-files/templates/<slug>/` | Team Cloud templates | | `server/team-templates.ts:18` |
| `<data>/imported-skills/<name>/` | skills from this computer | files 0400, scripts 0500 (0600 on Windows) | `server/imported-skills.ts:259-300` |
| `<data>/skill-state/<bot id>/imported-skills.json` | the choices of each bot | 0600 | `server/imported-skills.ts:30`, `:87-90` |

The team backup and the package import store nothing in a new place. They
write through the normal store.

### 4.5 Wire types of a template

`packages/phone-protocol/src/share-card.ts:17-94`: `TemplateCard` (id,
scope, name, tagline, avatars, counts, `redacted`, `scrubbed?`, `secret?`,
author, `skipped`, status `draft | publishing | published | failed | gone`,
link, `prUrl`, error, `fallback?`), `TemplateDetails`, `TeamTemplate`,
`TemplateRepoPublish`. `TEMPLATE_SHARE_MESSAGE` is "Create a public
template of yourself that I can share with somebody else" (`:100-102`).

## 5. The UI

1. **Import dialog** (sidebar "+" → "Import…",
   `src/components/ImportDialog.tsx`):
   - Title "Import". A field "Paste a GitHub link" with "Open", the word
     "or", and "Choose folder…".
   - For an owner or admin on a Team Cloud: "From {team}'s templates", each
     row with "Bot" or "Department" and "Added by {name} · {when}". The
     trash button removes a template with no confirm step (`:53`).
   - The preview, then "Back" and "Add" ("Adding…" while busy). Close is
     blocked while it adds.
   - Error: the server's sentence, or "That couldn't be imported. Check the
     link and try again." (`en.json:11813`).
2. **The preview list** (`TemplateDetailsBody`,
   `src/components/TemplateCard.tsx:299-340`): bots with "Chief of Staff"
   for the lead, and closed rows "Instructions", "Skills", "Routines
   (paused)", "Apps to connect", "Group chats", "Department brief". The
   footer: "Routines arrive paused. Apps connect with your own accounts."
   Nothing to tick.
3. **The template card** (`TemplateCard.tsx:61-231`):
   - A status chip: "Draft", "Publishing…", "Published", "Couldn't publish",
     "Deleted".
   - Counts such as "3 skills · 2 routines (paused) · 1 app".
   - Always "Chats, memory and keys are never shared".
   - "We removed 3 local paths and 1 email before publishing", "{count}
     items redacted", "Left out: {list}".
   - A "Published by" field (placeholder "Community", at most 100
     characters).
   - Publish is disabled when the card holds a key, with the alert "It
     holds a key or token, so it can't be published. Remove it from the
     bot, then update the template." (`:195`, `:224`; `en.json:11748`).
   - With no publish service: "Save folder…" and "Upload on GitHub".
4. **Publish dialog** (`src/components/ShareTemplateDialog.tsx`): "Publish
   {name}" or "Share {name}", "Making the template…", "Publishing makes it
   public on GitHub.", and Close only. The choice from the menu runs one
   time. A card with a key is never published by itself (`:24`).
5. **Publish menu** (`src/components/publish-template.tsx:34-59`): "Publish
   to community", "Your GitHub repo…", "Add to {team}'s templates", "Save
   folder…" (desktop only), "Download". A bot that the person may only
   view has no Publish item.
6. **Templates panel** (`src/components/TeamLibraryPanel.tsx`): "Templates",
   "Start with a complete playbook or bring your own.", a search field,
   "Community templates", cards with "Add", "Loading templates…", "No
   templates found", then a preview with "Back to templates" and "Add team"
   ("Importing…").
7. **Settings → Import & export** (`DataPages.tsx:27-40`): "Bring things in"
   and "Take things out". No row for the team backup.
8. **Sidebar bot menu** (`SidebarBotMenu.tsx`): Publish (a submenu),
   Duplicate, Archive. No Export item.
9. **Archived bots panel** (`ArchivedBotsPanel.tsx:186-274`): "Archived
   bots", "Conversations are kept until you choose to delete a bot.",
   "Restore all", "Delete all", one row for each bot with "Restore" and
   "Delete".

## 6. The tests

| Test | What it guarantees |
|---|---|
| `server/team-backup.test.ts` | A full round trip. Names get " 2", " 3". Access fields are off after import, and the level is Full (`:112`). Memory redaction and file modes. Routines of all types come back off. A bad file leaves `bots.json` and `groups.json` unchanged. Rollback after a failure. Fields injected into the file are dropped |
| `scripts/verify-team-backup.ts` with `server/team-backup-workflow.test.ts` | A real server with a fake engine: export, an import that adds, replace refused, version 999 refused, the package export refused, the original transcript unchanged |
| `server/team-manifest.test.ts`, `server/bot-package.test.ts` | Privilege fields dropped; key rules; routines `enabledAfterInstall: false` |
| `shared/package-format.test.ts` | Authority fields stripped; publisher dropped with trust "file"; the 4 MiB limit exactly; refusal sentences; redaction and its repeat; canonical JSON order |
| `server/package-export.test.ts` | The export leaves out model, cursors, folder, approval, grants, attachments; header names only; stdio servers skipped; secret in a soul redacted; `shareableAddress` removes each key shape |
| `server/package-import.test.ts` | No approval and no apps on an imported bot; routines and skills off; MCP servers off with empty values; a second import makes a second copy; the bot limit; rollback of the store records |
| `shared/skill-files.test.ts`, `server/share-skill-files.test.ts` | Side-file rules; the community submission has no side files |
| `server/share.test.ts`, `server/share.e2e.test.ts` | What a template keeps and drops; skills that are off left out; the scrub; the key refusal; the allow-list; a chat import only from the person's own text; a department round trip |
| `server/share-team-templates.test.ts`, `server/cloud-team-templates.e2e.test.ts` | The Team Cloud library: admin only; replace keeps `.previous`; a key put in a library script is refused at import |
| `scripts/testing/team-template-ui.e2e.test.ts` | Two imports make "Sales crew" and "Sales crew 2" and change no earlier bot |
| `server/imported-skills.test.ts` | A skill from this computer with no flag is on for every bot, also a later bot (`:58-75`) |
| `server/headless/team-apply.test.ts` | The plan writes nothing; a second apply writes nothing; prune needs two opt-ins; keys only when not set. At `741b0e8684` also: every effort that the engine does not offer is listed before any write (`:267-278`; changed after v0.1.198, see "Changes up to `741b0e8684`") |
| `src/components/TemplateCard.test.ts`, `ImportDialog.test.ts`, `publish-template.dom.test.ts` | Card states; Publish disabled with a key; admin-only items; no chat message on Publish |
| `src/lib/bot-duplicate.test.ts`, `ArchivedBotsPanel.test.ts` | The restrictions go in the create request; the copy of a team User; Restore and Delete rows |

Not tested: a skill from this computer that the scan flags (it stays off);
the skill template route with `enabled: true`; a partial Restore all; the
two requests of Duplicate; the file modes of `team export`; a failure
between the DELETE and the POST of a skill in `team apply`.

## 7. Ours compared

We have none of this feature. Our crates have the first wire types only
(`crates/bot-protocol/src/`: `event.rs`, `ids.rs`, `message.rs`). The plan
has no step for export, backup or templates. Related proposals exist:

- P429 ([`../../plan/skills.md`](../../plan/skills.md)): one rule, a skill
  from outside arrives off.
- P411 ([`../../plan/bot-profile.md`](../../plan/bot-profile.md)): Duplicate
  as one command that starts inert.
- P423 (the same file): presets wait for part 44.
- P120 ([`../../plan/approval-levels.md`](../../plan/approval-levels.md)):
  the default level of a new bot, Full or Ask.
- P4 ([`../../plan/file-modes-atomic-writes-redaction.md`](../../plan/file-modes-atomic-writes-redaction.md)):
  who sent a message, so that text from the person is redacted too.
- Changelog section 7: a typed load and save for a file written over after
  a failed read (`bot-core`, step 6), and one redaction function (`bot-core`,
  step 6).

Where each part would go in our structure:

| Part of the reference | Reference files | Our crate and module |
|---|---|---|
| The package, backup and template wire types | `shared/package-format.ts`, `shared/team-backup.ts`, `packages/phone-protocol/src/share-card.ts` | `bot-protocol`, a module `package` (pure types, no I/O) |
| The import rule: new records only, every item off, one transaction | `server/package-import.ts`, `server/team-backup.ts` (import part) | `bot-core`, a module `import` |
| The export of a package and of a backup | `server/package-export.ts`, `server/team-backup.ts` (export part), `server/package-parts.ts` | `bot-core`, a module `export` |
| Redaction and the publish scrub | `shared/redact.ts`, `shared/publish-scrub.ts` | `bot-core`, the redaction module of step 6 |
| Unique import names | `shared/import-name.ts` | `bot-core`, the `import` module |
| The template folder, the zip file, the GitHub and publish calls | `shared/share-folder.ts`, `server/share.ts`, `server/share-zip.ts`, `server/share-publish.ts` | `bot-cli` as an adapter, or a later crate after a split (D4). Not in `bot-core`, which does no I/O beyond its store |
| The routes `/api/teams/*` and `/api/share/*` | `server/routes/teams.ts`, `server/routes/share.ts` | `bot-cli` (D10: our product is the desktop app; these are Tauri commands first) |
| The CLI verbs `export`, `team apply`, `team export` | `server/headless/*.ts` | `bot-cli` |
| The Import dialog, the template card, the Publish menu, the Archived bots panel | `src/components/ImportDialog.tsx`, `TemplateCard.tsx`, `ShareTemplateDialog.tsx`, `publish-template.tsx`, `ArchivedBotsPanel.tsx` | `bot-desktop`, `ui/features/` |

Corrections for other documents of ours (this file changes none of them):

- [`../../comparison.md`](../../comparison.md) line 222 says a team package
  is "One Markdown file with YAML front matter". At this commit a package is
  a JSON document (`shared/package-format.ts:441-482`), and a template is a
  folder whose `bot.md` or `team.md` has the package as YAML front matter
  (`shared/share-folder.ts:1-6`).
- [`bot-profile.md`](bot-profile.md) 3.11: the new line numbers and facts of
  section 3.15.
- [`onboarding.md`](onboarding.md): the three corrections of section 3.18.

After v0.1.195 (section "Changes up to `26a102f16`"): we have no import
yet, so the facts change nothing that we built. They matter for P826 (one
import rule for every path) and P829 (an import is one transaction). The
move writes its pages and files outside the transaction of the package
import, and its seed can drop memories with no report.

## 8. Where we can be better

better. The label (P826 to P834) names the proposal of the task report. The
main session gives each one its P-number.

1. **(P826) One import rule, and the window says all of it.** The reference has
   the rule "imports land disabled", but five paths break it: a skill
   template with `enabled: true`, a team file, skills from this computer,
   Duplicate, and the approval level, which is the default Full since
   v0.1.109 (section 3.14). Our import is one function in `bot-core` that
   gives each item an "off" state that only a person action changes. The
   reason: one rule in one place, and a test for each path. This extends
   P429 from skills to routines, MCP servers, apps and the level.
2. **(P827) The export contract as a type.** The reference relies on a schema that
   strips unknown fields, and on each exporter to drop the right fields. It
   kept two exporters that no production code calls
   (`createBotPackageExport`, which has no redaction step, and
   `createLibraryPackageExport`, section 3.21), and an exporter that writes the publisher's on or off state of
   routines (`server/package-export.ts:665`), which a later step must undo
   (`server/share.ts:272`). In Rust, a package type with no field for a
   credential, a transcript, a grant, a level, a model or a folder makes
   the wrong export impossible. An import uses `deny_unknown_fields` and
   reports the fields that it dropped. A routine in a package has no
   on-or-off field at all.
3. **(P828) A backup that says what it holds.** The backup text says "permissions
   are not included" (`shared/team-backup.ts:13`), but the file carries the
   grants and the tool scope, and the import applies the tool scope, the
   hidden flag and the Chief role from the file
   (`server/team-backup.ts:120-122`, `:196-197`). A Chief can reach the
   other bots of its department, so this is an access right that a file
   gives. If we build a backup, either it holds no access fields, or its
   text names them and the import shows them for a person to confirm.
4. **(P829) An import is one transaction.** The reference saves each record on
   its own and undoes the records after an error
   (`server/team-backup.ts:261-270`; `server/package-import.ts:506-518`). A
   crash between two saves leaves a part of the team, and a picture from a
   package stays in the attachments store after a rollback. Our store writes the
   rows and their events in one transaction (`AGENTS.md`), so an import
   writes all its rows or none.
5. **(P830) An index that fails to read is never written over.** The template
   cards, the Team Cloud index and the skill choices of each bot count as
   empty after a failed read, and the next save loses every other entry
   (`server/share.ts:293-306`; `server/team-templates.ts:44-51`;
   `server/imported-skills.ts:80-90`). Our typed load and save (changelog
   section 7, step 6) already refuse this. These are new cases for the
   same test.
6. **(P833) Ask before a second import of the same file.** The reference adds a
   second full copy ("Mira 3", "Sales desk 2") with no question
   (`server/team-backup.test.ts:367-368`;
   `server/package-import.test.ts:151-161`). We keep "only adds", and we
   store the digest of each imported file so that the window can say "You
   added this file on <date>. Add another copy?". This is a judgment call:
   no release problem names it.
7. **(P831) A CLI team file that grants nothing by itself.** `team apply` sets
   levels, Auto on this computer and the Chief scope from the file with no
   prompt, and its skills arrive on (`server/headless/team-apply.ts:74-90`,
   `:282`; `server/headless/team-file.ts:229`). `team export` writes the
   approval level and the folder, with the default file mode, and writes
   over the file with no question (`team-apply.ts:433-447`, `:454`,
   `:484`). If we build a team file, an access field needs a flag on the
   command line, the file is written with mode 0600, and an existing file
   needs `--force`.
8. **(P834) Side files get the same scrub as the text.** The scrub of personal
   data skips side files (`shared/publish-scrub.ts:235`), so a script can
   carry a name, an email address or a home path into a download, a Team
   Cloud library or the person's own repository. We run the same scrub on
   them, or we show them for review. This is a judgment call: the release
   problem is about keys, which the reference already refuses in side
   files.
9. **(P832) One front door for export from the start.** The reference built a team
   package export, a library export, a preset export and a backup export,
   then removed three of them in one commit (`05948b876`, v0.1.166). Three
   documents and one UI text still describe the removed paths (sections
   3.16, and `docs/verification/team-backups.md:84-103`,
   `docs/presets.md:93-97`). We start with the template folder as the only
   shareable export, and a test keeps the feature page equal to the code
   (P121).

### Add it to the plan?

| Row | Verdict | Reason |
|---|---|---|
| 164, the "stays off" rule | Yes, as a rule in `bot-core`, with P429 | Each later import path needs it: the GitHub skill import (P440), presets (P423) and the import from other AI tools of onboarding. A rule is cheap at the start and hard to add after five paths exist (section 3.14) |
| 165, the export contract | Yes, as a type, at the first export. No step now | The type costs nothing before an export exists. It must exist before the first export, so that no exporter can add a field later |
| 166, the private team backup | No | The full workspace backup moves your own bots between your computers ([`workspace-backup.md`](workspace-backup.md)). At this commit the reference has no screen for the team backup, only a route and an import |
| 168, export and clone of one bot | The clone: yes, P411 has it. The export: later, as a template | The reference exports one bot only as a template (section 3.15) |
| `team-backups.md`: templates and skills in a package | Later, not in the plan now | A template needs the package type, the import rule, a scrub and a folder reader. It is useful only when people share bots |
| `team-backups.md`: restore of archived bots | Yes, with the Archive action of the sidebar | It is a PATCH of one flag and a panel. Archive without Restore loses bots from the window |

### The problems of changelog.md section 5 that the reference has here

| Problem | Here | Where |
|---|---|---|
| A secret or an access right in the wrong place | Yes | The backup carries grants and the tool scope, and its import sets the Chief role from the file (3.2, 3.3). Imported bots run at Full access (3.14). The team file grants levels with no prompt (3.17). Literal MCP secrets from the set-up import reach every bot when a person turns a server on (3.18). The message text of a backup is not redacted again (3.2) |
| A feature added, then removed or reversed | Yes | On 2026-12-03 `32c9432277` took `grok-connector-key` out of the backup rule with the hosted link, and `3a1718652b` put it back 12 minutes later (section "Changes up to `26a102f16`", item 5). `05948b876` removed three exports and the backup client (v0.1.166). `593fd1c5a` changed imported bots from Ask to Full (v0.1.109). `675fee6a4` then `4127e2990` (v0.1.113). `35291b02c` stopped packing skills that are off (v0.1.186). `9739b9b94` replaced "Share as template" by Publish (v0.1.186) |
| The same work done or delivered two times, or lost | Yes | Since v0.1.194 a large `MEMORY.md` drops the memories of a moved bot from the seed, and the pages and files of the move are written outside the rollback of the import (section "Changes up to `26a102f16`", items 3 and 4). A second import makes a second copy (3.3, 3.5). An import is not one transaction (3.3, 3.5). `team apply` can lose a skill between a DELETE and a POST (3.17). Restore all can leave the window wrong (3.16). Duplicate leaves a half bot when its PATCH fails (3.15) |
| A file written over after a failed read | Yes | `templates.json`, `team-library.json`, the skill choices and the index of skills from this computer (8.5, 3.18). `team export` writes over its file (3.17) |
| The person's own engine config reaches the bots | Yes | The set-up import reads the configs of the person's AI tools (3.18). With "Also use my Claude Code skills", the person's own skill folders reach the engine (`server/imported-skills.ts:510-538`) |

## 9. Not verified

- Batch 24 (`741b0e8684`): the three cases of item 5 of "Changes up to
  `741b0e8684`" come from the code. No test runs them. The handler of
  `PATCH /api/bots/:id` that calls `checkedModelSelection` was not read.
  The real status of the move route when `listBotFiles` throws: only the
  test wrapper gives 500 (`server/cloud-send-file-inventory.test.ts:61`).
  The cites of `server/skills.ts` and `server/routes/bot-skills.ts`, which
  `2d13d4193d` and `3541e318b8` changed, were not checked again, except
  `server/skills.ts:545` (a skill still installs off).
- After v0.1.195: whether the move filled `seed.memory` already at
  `238f2c67e`. Section 3.1 item 4 says that no production caller filled
  it. At `26a102f16` the move fills it (`shared/grok-import.ts:618`).
- After v0.1.195: the citations that moved before this range, and that
  this update did not correct: `server/index.ts` (sections 3.4, 3.5, 3.19,
  3.20, 3.21, 3.22), `server/store.ts:1416-1460`, `:1447-1455`,
  `server/request-auth.ts:320-556`, `:546-556`,
  `server/section-context.ts:126-140` and
  `server/routes/bots-create.ts:135-141`. They belong to the catch-up
  batch.

- The patterns of `redactSecretsInText` (`shared/redact.ts`). No reader read
  them. So it is not known which key shapes the backup memory and a package
  text lose.
- Whether the stored message text is redacted when it is saved. If it is,
  point 3 of section 3.2 matters less. P4 of our plan says that the
  reference redacts by `role !== "bot"`, so text that the person typed is
  not redacted.
- The code of `server/share-github.ts` and `server/share-github-repo.ts`.
- `server/new-bot-sharing.ts` (`teamCreator`): what creator an HTTP import
  sets. The share tool sets none (`server/host/share.ts:77-79`).
- `server/routes/bots-create.ts`: whether the server applies the
  restrictions of the source when a team User duplicates it.
- The handler of `PATCH /api/bots/:id`: whether it refuses
  `acknowledgeLocalAuto` or `acknowledgePeerScope` for some callers.
- Whether the Team files of a Team Cloud list `templates/` to members, and
  whether a backup carries `team-files/` (a commit message of `8c3269b0d`
  says so; the code was not read).
- The routes `/api/team-library/*` and where `withCatalogPictures` is
  called.
- The claim of `docs/team-sharing.md:40` that scripts arrive without the
  execute bit.
- Whether a Team Cloud member can publish at all. The Publish menu shows
  for a bot that the member may edit
  (`src/components/publish-template.tsx:34-49`), but every `/api/share/*`
  route needs the admin scope (section 3.10).
- The 2 MB limit of one file in the GitHub skill import (it comes from a UI
  text).
- Which commit matches the release note "team import only adds" of
  v0.1.25.
- What the sidebar shows after a partial Restore all.
- The files of the full workspace backup (`server/workspace-backup*.ts`).
  Another record covers them. No file of this feature calls
  `server/workspace-backup-team-private.ts` or
  `server/workspace-backup-policy.ts`.
- Batch 25 (`551b3a887f`): the cites of `server/request-auth.ts` in
  sections 3.10 and 3.19. Two commits of the range changed that file for
  other routes (`016ad5873d`, `74723688cc`). Whether a Cloud check picks
  the same account after a restore as before it (item 1 of "Changes up to
  `551b3a887f`") was not run.
- Batch 26 (`3597bf62b6`): whether the import result tells the person that
  a script routine was left out on a Team Cloud
  (`server/team-backup.ts:264`). The import result was not read for this
  case.
- Batch 26: how the import "reads the code again and approves it"
  (`shared/team-backup.ts:172`). Only the comment and the test
  (`server/team-backup.test.ts:228-244`, `uses: []`) were read, not
  `server/routines.ts`.
- Batch 26: the meaning of the cited lines of `server/request-auth.ts`
  and `server/store.ts` after the commits of other groups. Only their
  moves were checked (section "Changes up to `3597bf62b6`", item 5).
- Batch 26 catch-up, item 6 of "Changes up to `3597bf62b6`": how the
  checks of a moved routine pick an account on the Cloud. Also what a
  script routine with no script does there after a move. No move test was
  run.
