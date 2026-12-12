# Plan: Bot attachments

The proposals from the research file
[`../research/features/bot-attachments.md`](../research/features/bot-attachments.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 7, 8, 9, 12, 13 and 14, and a gap for `vm_exec` (P308).
- **State:** all open.
- **Updated on 2026-11-28 to reference commit `e1cc6a290`** (after v0.1.186,
  tag commit `70eb44c1a`). The reference repaired the speed part of the
  problem of P304, not its restart part. It moved further from the "no disk
  path" point of P310. It repaired no other "Problem in the reference" of
  this file. New proposals: P767 to P771. A line number at `e1cc6a290` says
  so. The other line numbers are at `96ff84455`.
- **Updated on 2026-11-30 to reference commit `fa1a92378`** (after
  v0.1.187, with no tag and no release). New proposals: P929 to P932, at the
  end of this file. The main session gives their P-numbers.
- **Updated on 2026-12-01 to reference commit `54a74441f`** (v0.1.190).
  New proposals: P1128 and P1129, at the end of this file. The reference
  repaired the ZIP part of the problem of P931, not its text part.
- **Updated on 2026-12-03 to reference commit `b73c43d5e`** (v0.1.192).
  No new proposal. The reference repaired the part of P306 where a large
  read blocks the server, not the part where each read is whole. See the
  section at the end of this file.
- Updated on 2026-12-05 to commit `26a102f16`, the tag
  v0.1.195. Only what the range `eb9059671..26a102f16` changes was updated.
  The range `b73c43d5e..eb9059671` is not read. No new proposal. P306 and
  P932 get new facts. See the section at the end of this file.
- Updated on 2026-12-07 (batch 23) to commit `68e42e6e61`, the tag
  v0.1.198. Only the range `26a102f16..68e42e6e61` was read. P930 gets new
  source lines. No new proposal. Notes for the image proposals of
  `image-generation.md` are at the end of this file.
- Updated on 2026-12-08 (batch 24) to commit `741b0e8684` (upstream main,
  after v0.1.198). Only the range `68e42e6e61..741b0e8684` was read. The
  reference repaired the last part of the problem of P931 (the text
  reader). New proposal: P1727, at the end of this file. The main session
  gives its P-number.
- Updated on 2026-12-09 (batch 25) to commit `551b3a887f` (upstream main,
  after v0.1.199). Only the range `741b0e8684..551b3a887f` was read. One
  commit changes this feature: `00ad8bb789` lets `attach_file` send a file
  outside the bot's folders at Full access on a self-hosted install that is
  not boxed. P303, P305 and P768 get new facts. New proposal: P1789, at the
  end of this file. The main session gives its P-number.
- Updated on 2026-12-12 (batch 26) to commit `3597bf62b6` (v0.1.201).
  Only the range `551b3a887f..3597bf62b6` was read. `fb29060054`
  (v0.1.200) makes `GET /api/attachments/<name>` stream, so P306 is
  repaired in part again. New proposals: P1878 and P1879, at the end of this
  file.
- **The main finding:** a bot sends a file with the tool `attach_file`. The
  server copies the file into one flat private store, `<data>/attachments`,
  and adds the chat line at once, during the turn. The chat never reads the
  folder of the bot again. The store never removes a file to make room, and
  the start-up sweep removes only old partial files
  (`server/index.ts:13041-13047`; `server/attachments.ts:21-37`, `:45`).

## Proposals

- **P301 (plan, step 8 or a new step before `attach_file`). A step owns the
  attachment store.** Add `bot-core::attachments`. Follow the reference: one
  flat folder `<data>/attachments`, a `wx` partial file with mode `0600` and
  then a hard link (never a rename over a name), a ceiling of 512 MB that
  gives 507 and never evicts, and a start-up sweep of partial files older
  than 1 hour only.
  - Why: no step owns the store now, and `attach_file` (P303) needs it.
  - Source: `server/attachments.ts:21-37`, `:142-163`, `:451-555`;
    `server/host/start-upkeep.ts:86-94`.
  - At `e1cc6a290` the reference added three rules to the store. P767 lists
    them. `saveFile` is now at `server/attachments.ts:467-570`.
- **P302 (decision, with D17 and P80). A message holds its attachments.**
  Add `attachments: Vec<Attachment>` (kinds image, file, audio) to our
  `Message`, with `#[serde(default, skip_serializing_if = "Vec::is_empty")]`,
  so the JSON of step 2 stays valid. The open choice: the absolute `path` of
  the reference, or an `AttachmentId` that only the store resolves.
  - Why: our `Message` has only an id, a role and text.
  - Source: `packages/phone-protocol/src/wire.ts:450-459`; ours
    `crates/bot-protocol/src/message.rs:15-19`.
- **P303 (plan, step 12, after `list_bots`; refines P194 and P201). The tool
  `attach_file`.** Follow the reference: the roots (workspace, pinned and
  configured folder, inbox, files of this conversation); the store is never a
  source; 10 files for each turn, with the slot reserved before the await;
  the chat line added at once; typed refusals for 400, 403, 404, 409, 413,
  415, 429 and 507. Better than the reference: the key `(turn, tool call id)`
  makes a retried call return the first result, so one call posts one line.
  - **Problem in the reference:** The attach route adds the chat line with
    no check for a repeated call. So a retried `attach_file` call posts the
    same file two times (`server/index.ts:13021-13036`;
    `server/bot-attachment.ts:257-277`). The release problem: "The same work
    done or delivered two times, or lost" (v0.1.83, v0.1.150).
  - Why: the reference adds the line with no duplicate check, so a retried
    call posts two lines ("the same work done two times").
  - Source: `server/bot-attachment.ts:111-284`; `server/index.ts:1603`,
    `:10938-10965`, `:13031-13067`; `server/message-file.ts:384-453`
    (`:384-480` at `e1cc6a290`, after a refactor with the same behaviour).
  - At `e1cc6a290`: not repaired. No commit of the range changes the attach
    route or `attachForTurn`.
- **P304 (decision, step 8). A table of attachment references.**
  `attachment_refs(message_id, attachment_id)` is written in the same
  transaction as the message. The start-up sweep can then remove files that
  no message uses.
  - Why: it replaces a text scan of all messages and an in-memory list of
    names to delete, which a restart loses. Today a file that no message uses
    stays until the person clicks Clear.
  - Source: `server/message-db.ts:687-691`;
    `server/host/delete-leftovers.ts:221-274`; `server/attachments.ts:45`.
  - **Changed at `e1cc6a290`.** The reference repaired the speed of the text
    scan, not the restart:
    - The cleanup after a delete now checks all names in one pass over the
      messages, in slices that give the event loop back (`ccd37f116`, in
      v0.1.186; `server/attachment-references.ts:152-242`;
      `server/host/delete-leftovers.ts:263-299`). Before, one scan for each
      name on the main thread held a large Cloud "for minutes", and the home
      was restarted (`server/attachment-references.ts:1-3`).
    - `threadsReferencing` answers a stored upload name from an index in
      memory (`87246500e`, after the tag;
      `server/message-db.ts:688-690`). The index needs one full synchronous
      read of all rows on its first query
      (`server/message-db-attachment-names.ts:94-112`), and a restart loses
      it.
    - Not repaired: the names to delete are still only in memory
      (`server/host/delete-leftovers.ts:223-225`), "a restart replays
      nothing" (`server/attachment-references.ts:7-8`), and a file that
      nothing uses still stays (`server/attachments.ts:45`).
    - So the reason "a text scan of all messages" is now weaker. The reason
      "an in-memory list that a restart loses" stays. A new reason is
      "One slow or stuck part blocks all the others" (v0.1.186): with the
      table, the question is one indexed query, and it needs no pass and no
      index in memory.
    - A test to copy: the reference checks that its new pass "removes
      exactly what the old check removed"
      (`server/host/delete-leftovers.many-uploads.test.ts:70`). Our test
      can check that the table and a scan of the messages agree.
- **P305 (decision). Do not port the grant "saved this turn".**
  - Why: the grant trusts `mtime`, which a bot with a shell can set.
  - Source: `server/message-file.ts:455-488`; `server/index.ts:1593`, `:1804`.
  - A new reason at `e1cc6a290`: the grant does not use the new guard of the
    owner open (P768). It refuses only hidden paths and the data folder
    (`server/message-file.ts:552-555` at `e1cc6a290`). So a bot can attach a
    key-like file that is not hidden, such as `~/Downloads/server.pem`,
    which the owner open refuses (`server/outside-file-guard.ts:21` at
    `e1cc6a290`).
- **P306 (decision, refines D10). One read path for files.** The desktop
  shell serves files through a custom protocol (no HTTP server). One read
  path, scoped to `(thread, message, attachment)`, for all kinds, streamed in
  ranges of at most 8 MB.
  - **Problem in the reference:** An upload that no conversation and no
    avatar uses goes to each viewer who knows its name, so a member's unsent
    file is open to the other members. `GET /api/attachments` reads the
    whole file into memory for each request
    (`server/bot-visibility.ts:322-336`; `server/routes/threads.ts:485-488`;
    `server/attachments.ts:742-747`). The release problem: "A secret or an
    access right in the wrong place" (v0.1.125) and "Memory and the number
    of processes" (v0.1.118).
  - Why: better than the reference. It serves an upload that no conversation
    and no avatar uses to anyone who knows its name, and
    `GET /api/attachments` reads the whole file into memory (changed in
    v0.1.200: the route streams; see the section "Changes up to
    `3597bf62b6`" at the end of this file).
  - Source: `server/routes/threads.ts:200-364`, `:476-513`;
    `server/message-media-links.ts:8-24`; `server/bot-visibility.ts:322-337`;
    `server/attachments.ts:741-748`.
  - At `e1cc6a290`: not repaired. The lines moved: the message file route is
    `server/routes/threads.ts:200-375`, `GET /api/attachments/<name>` is
    `:487-524`, and `readAttachment` is `server/attachments.ts:761-770`,
    with the whole read at `:766`. The visibility gate has the same rule. It
    now gets "which conversations name this file" from an index in memory
    (`server/bot-visibility.ts:323-332`; `server/message-db.ts:688-690`).
  - New at `e1cc6a290` (in v0.1.186): the message file route has a second
    kind of read, the owner open of a linked file outside every root
    (`server/routes/threads.ts:284`, `:305-312`). If we port it (P768), it
    goes inside the one read path, as a typed refusal with a hint, for
    example `OutsideWorkspace { can_open: bool }`.
- **P307 (plan, step 14, with P219 and P225). Files in a hand-off.** Follow
  the reference: 5 files and 100 MB in one call, 20 files and 200 MB for one
  assignment, 100 files and 500 MB in one UTC day; stored names made by an
  HMAC of the bytes; copies in the inbox of the receiver; files returned with
  the result; 30 days and 2,000 batches.
  - Why: one bot gives work to another in step 14, and the work can need
    files.
  - Source: `server/host/handoff-files.ts:29-43`, `:162-355`;
    `server/bot-attachment.ts:78-103`.
- **P308 (gap, refines P203). `vm_exec` has no step.** We have no Local VM.
  Record its limits for later: 60 s by default, 1 to 300 s, a command of
  20,000 characters at most, each output stream cut to 20,000 characters,
  `timeout -k 5` inside the container.
  - Why: the limits are known now, and P203 gives each tool a deadline.
  - Source: `server/container-computer.ts:1021-1079`;
    `server/drivers/agents-catalog.ts:304-317`; `server/vps-exec.ts:11-32`.
- **P309 (plan, step 8 or 13). Parked files are rows of the turn.** A file
  that a turn makes while it runs (a generated image, a voice note) is
  stored at once, not held in memory.
  - Why: the reference keeps them in memory until the turn ends, so a crash
    loses them ("state lost at a restart").
  - Source: `server/index.ts:2268`, `:6378-6385`;
    `server/host/turn-attachments.ts:9-80`.
- **P310 (plan, step 7 or a gap). The gallery, the players and the
  composer.** Keep one `uploadId` for each file across a retry. Better than
  the reference: no fallback to a raw disk path, and Clear keeps the files of
  drafts.
  - **Problem in the reference:** Clear in Settings removes each stored file
    older than 10 minutes that is not in a short kept set. Files of messages
    and drafts are not in that set, so the messages and drafts lose their
    files (`server/attachments.ts:248-264`; `server/index.ts:11948`). The
    release problem: "The same work done or delivered two times, or lost"
    (v0.1.95, v0.1.178).
  - Why: Clear in the reference removes every stored file older than
    10 minutes that is not in a kept set, also files that messages and drafts
    still show.
  - Source: `src/lib/composer-attachments.ts:87-88`, `:427-438`, `:826-841`;
    `server/index.ts:11958`; `server/attachments.ts:247-263`;
    `src/components/AttachmentGallery.tsx:250-442`.
  - At `e1cc6a290`: the "Problem in the reference" is not repaired.
    `clearAttachments` did not change (`server/attachments.ts:265-293` at
    `e1cc6a290`).
  - **Changed at `e1cc6a290`: the reference moved further from "no fallback
    to a raw disk path".** After the tag (`0029b25d8`, in no release yet),
    the desktop app on its own server attaches each file over the upload
    limits by its path on the disk, with no upload and no count or size
    limit (`src/lib/composer-attachments.ts:804-817` at `e1cc6a290`). A
    paired window, a browser and a phone get no path
    (`src/components/ComposerAttachments.tsx:23-26`). The old fallback is
    now at `src/lib/composer-attachments.ts:851-858`. The author decides:
    - keep "no disk path" (the bot never gets a path outside its folder
      from the composer, and the chat can always show the file from the
      store); or
    - follow the reference on our desktop, where the shell and the core are
      on the same computer (D10). Then the bot needs a read grant for that
      path, and the chat cannot show the file from the store.
- **P311 (plan, step 9, refines P41). A test of paths on Windows.** A path in
  another case, a junction, and an unlink of a busy file.
  - Why: the reference compares paths case-sensitively, and `O_NOFOLLOW` is 0
    on Windows, so its check of a link does nothing there.
  - Source: `server/attachments.ts:213-217`; `server/message-file.ts:419-421`.
  - At `e1cc6a290`: not repaired. The lines moved to
    `server/attachments.ts:211-222`, `:232` and
    `server/message-file.ts:394-396`. One change: since `d93d653f0` (after
    the tag), the case-sensitive compare of the folder decides whether a
    delete unlinks the file at all (`server/attachments.ts:232`). Add to
    the test list: a path to the store in another case is not unlinked.
    The new guard of the owner open ignores case on macOS and Windows
    (`server/outside-file-guard.ts:30-33`, `:62`), which is the rule that
    P311 asks for.
- **P312 (plan, step 12, with P197). One module of limits.** The tool text
  reads the limits from it.
  - Why: the reference tool text has a fixed "10 MB", and the code has 10 MB
    for an image and 100 MB for other files.
  - Source: `server/drivers/agents-catalog.ts:321`;
    `packages/phone-protocol/src/upload-limits.ts:1-7`.
- **P313 (plan). New rows in "The problems of the reference, and the
  proposals" of [`README.md`](README.md).** The same work done two times, or
  lost: P303, P304. State lost at a restart: P304, P309. A secret in the
  wrong place: P305, P306, P310. Process control on Windows: P311. Memory and
  the number of processes: P306.
  - Why: the table links each problem to the proposals that answer it.
  - Source: `docs/research/changelog.md` section 5.

## New proposals from the update to `e1cc6a290` (v0.1.186)

The main session gives these proposals their P-numbers. The numbers go on
from P765 and P766 of [`safety-floor.md`](safety-floor.md). Line numbers are
at `e1cc6a290`.

- **P767 (plan, step 8, refines P301). Three rules of the store from after
  v0.1.186.** Follow the reference:
  1. A delete unlinks only a file of the store. The reference checks
     `resolve(dirname(path)) === resolve(ATTACHMENTS_DIR)` before each
     unlink (`server/attachments.ts:231-236`, `d93d653f0`). If P302 chooses
     an `AttachmentId`, the delete takes the id and only the store turns it
     into a path, so a free path cannot reach the delete. Else we check the
     folder before each unlink, as the reference does.
  2. A name that comes from another computer must be a bare file name: not
     empty, not `.` or `..`, no `/` or `\`, and equal to its own base name.
     Else the store refuses it (`server/attachments.ts:576-579`,
     `aea459a1b`).
  3. If we port originals (section 3.7 of the research file), the step
     "make room, then copy" runs one at a time for each folder. The
     reference uses a queue of promises for each folder
     (`server/attachment-originals.ts:21`, `:54-81`, `5e4bd5f2f`). In Rust:
     one `tokio::sync::Mutex` for each folder, or one task that owns the
     folder.
  - Why: the reference added these rules after the tag, in no release
    yet. Without rule 3, two uploads at the same time can take the folder
    over its total (test `server/attachment-originals.test.ts:74`). Rules 1
    and 2 are second guards: no caller of the reference passes a bad path
    today. No theme of section 5 of `changelog.md` matches rule 3. Plan
    table row: none.
  - Source: `server/attachments.ts:211-236`, `:572-626`;
    `server/attachment-originals.ts:16-81`; tests
    `server/attachments.test.ts:359`, `:500`,
    `server/attachment-originals.test.ts:74`, `:84`.
- **P768 (decision, step 7 or later, refines D10 and P306). The owner opens
  a linked file outside the workspace.** v0.1.186 lets the owner or an
  admin of a self-hosted server open one file that a bot links and that is
  outside every root. Options:
  - a. Port it as the reference does: two requests, a deny list (a part
    that starts with `.`, names of keys and credentials, the Keychain,
    browser profiles, the credential stores of Windows), the data folder
    refused, the guard on the link as written and on the realpath before
    and after the open, and the dev/ino check
    (`server/outside-file-guard.ts:21-70`;
    `server/message-file.ts:484-531`; `server/routes/threads.ts:284`,
    `:305-312`).
  - b. Better than the reference: the person picks the file in a native
    file dialog of the shell, which opens at the linked path. The choice of
    the person is the grant, and the path of the bot is only a hint. We
    have no HTTP server (D10), so the dialog is a command of the shell.
  - c. Port option a, and make the confirmation a rule of the core: the
    first answer gives a grant id for one use, and the second request must
    send it.
  - d. Do not port it. A link outside the workspace stays a path with
    "Show in folder".
  - **Problem in the reference:** the deny list of v0.1.186 missed the key
    formats `.p8`, `.kdb`, `.ppk`, `.jks`, `.keystore`, `.asc` and `.gpg`,
    so the owner could open such a key file in v0.1.186. `b94d19216` added
    them the next day (`server/outside-file-guard.ts:21`). Linux has no
    list of stores (`:52`). The server keeps no state between the two
    requests, so the confirmation is a step of the UI only
    (`server/routes/threads.ts:306`). The release problem: "A secret or an
    access right in the wrong place" (v0.1.186).
  - Why: the bot chooses the path, and the server reads it with its own
    rights. The reference says that "a boxed or prompt-injected bot must not
    be able to hand the owner a secret it cannot read itself"
    (`server/outside-file-guard.ts:1-3`). An allow list (option b) cannot
    miss a format. Plan table row: "A secret or an access right in the
    wrong place".
  - Source: `server/outside-file-guard.ts:1-70`;
    `server/message-file.ts:435-441`, `:484-531`;
    `server/routes/threads.ts:284`, `:298-312`; `server/index.ts:11963`;
    `server/request-auth.ts:69-71`;
    `src/components/OutsideWorkspacePreview.tsx:7-28`; tests
    `server/outside-file-guard.test.ts:13-56`,
    `server/routes/threads-file-handle.test.ts:144`.
- **P769 (plan, step 7, `crates/bot-desktop/ui`). The open file preview
  stays with its conversation.** Follow the reference of v0.1.186: a map
  `thread id → preview` in the memory of the window, not stored. The map
  keeps the ids and the path, not the bytes. On a return, the preview comes
  back and does not take the focus. It is forgotten on close, when another
  panel opens on that side, when it is shown again, and when a new file
  opens in that conversation. The content is read again on a return, so a
  missing file shows the read error with Retry.
  - Better than the reference: forget the entry when its conversation is
    deleted, and put a limit on the size of the map.
  - **Problem in the reference:** the map keeps the preview of a deleted
    conversation until the window reloads, and it has no size limit. No
    other code uses the map (`src/lib/file-preview.ts:32`). The release
    problem: none; this is a judgment call.
  - Note: with P302 and P306, the kept preview names the stored copy by its
    id. The reference falls back to a delivered copy with the same file
    name (`server/routes/threads.ts:298-304`), so a kept preview of a moved
    file can come back as another file of the same name. A kept preview of
    a file that Clear removed fails on a return, so the fix of P310 also
    protects it.
  - Source: `src/lib/file-preview.ts:9`, `:31-58`;
    `src/components/FilePreviewPanel.tsx:28-34`, `:44-45`; tests
    `src/components/FilePreviewPanel.dom.test.ts:102-160`.
- **P770 (plan, step 7, with P310). A linked text file opens as text.**
  Follow the reference of v0.1.186: a link in a reply to a `.txt`, `.text`
  or `.log` file opens a plain text preview, with the read limit, the
  `windows-1252` fallback and the "not text" error of the Markdown preview.
  On the desktop, a file outside the workspace keeps "Show in folder".
  - The open choice: the reference previews only a linked text file. An
    attached `.txt` still saves a copy, because only the link passes the
    flag (`src/components/ChatMarkdown.tsx:369-370`, against
    `src/components/AttachmentPreview.tsx:874`). The author decides whether
    an attached text file also previews. No release problem matches it.
  - Source: `src/components/HtmlFilePreview.tsx:24-26`, `:60-67`, `:93`;
    `src/components/MarkdownFilePreview.tsx:39-77`; tests
    `src/components/FilePreviewPanel.dom.test.ts:219-248`.
- **P771 (plan, step 7). The wheel zooms the image in the lightbox.** Follow
  the reference of after the tag (no release yet): the scale is
  `scale * exp(-deltaY / 200)`, at most 16, and at 1 or less the image fits
  again. The point under the pointer stays in place. A wheel line is 16 px
  and a page is the height of the stage. The zoom goes in only over the
  picture. Every wheel event on the overlay is stopped, so the chat behind
  does not scroll. The zoom resets when the image changes.
  - Better than the reference: also a zoom by the keyboard (`+`, `-`, `0`)
    and a pan by a drag.
  - **Problem in the reference:** only the wheel zooms, and the stage clips
    a zoomed image (`src/components/AttachmentPreview.tsx:568`;
    `src/components/preview-zoom.ts:29-47`). A person with only a keyboard
    or a touch screen cannot zoom, and nobody can move to the clipped part.
    The release problem: none; this is a judgment call.
  - Source: `src/components/preview-zoom.ts:3-47`;
    `src/components/AttachmentPreview.tsx:447-448`, `:513`, `:568`,
    `:591-592`; tests `src/components/preview-zoom.test.ts`,
    `src/components/AttachmentPreview.test.ts:375`.

## New proposals from the update to `238f2c67e` (v0.1.187)

The main session gives these proposals their P-numbers. Line numbers are at
`238f2c67e`. The research is in the section "Changes up to `238f2c67e`
(v0.1.187)" of
[`../research/features/bot-attachments.md`](../research/features/bot-attachments.md).

- **P915 (plan, step 7, refines P310 and P770). A PDF opens in a preview.**
  Follow the reference of after v0.1.186: a click on the name of a PDF, in
  a chip or in a link of a reply, opens a preview beside the chat, or in a
  dialog on a narrow window. The preview shows a blob with the fixed type
  `application/pdf`, so a page named `.pdf` never runs on the origin of
  the window. Where the web view has no PDF viewer
  (`navigator.pdfViewerEnabled === false`), the name saves a copy. The
  chip keeps its Download button.
  - Better than the reference: stream the file to the viewer, and give a
    Download button in the "too large" error.
  - **Problem in the reference:** the preview reads the whole PDF into
    memory, up to 25 MB (`src/components/HtmlFilePreview.tsx:154`). Over
    25 MB the person gets "Preview is limited to 25 MB." with a Retry that
    can never work (`:198`, `src/locales/en.json:1089`). The click on the
    name no longer saves the file, so the person must find the small
    Download icon beside it (`src/components/AttachmentPreview.tsx:909`).
    The release problem: "Memory and the number of processes" of section 5
    of `docs/research/changelog.md` (5 of 6 periods). With P306 (one read
    path), our shell can give the viewer a URL of the custom protocol, with
    no copy in memory.
  - Open point for D10 (Tauri): the web view of each system decides
    `pdfViewerEnabled`. Not verified for WebKitGTK on Linux.
  - Source: `src/components/HtmlFilePreview.tsx:29-35`, `:76`, `:152-154`,
    `:233-257`; `src/lib/file-preview.ts:11`; tests
    `src/components/HtmlFilePreview.test.ts:79-100`,
    `src/components/HtmlFilePreview.dom.test.ts:61-90`.
- **P916 (plan, step 7, with P768). A PDF link outside the workspace opens
  the preview.** Follow the reference: on the desktop app, a link in a
  reply to a PDF outside the workspace opens the preview, which shows the
  outside notice with its own "Show in folder" button. Before, the click
  showed the file in its folder. Follows the reference.
  - Source: `src/components/ChatMarkdown.tsx:369-371`, `:378-382`;
    `src/components/OutsideWorkspacePreview.tsx:59`, `:85`.
- **P917 (plan, step 14, refines P307). Pictures of a hand-off reach a room
  turn too.** Follow the reference: up to 5 passed pictures, 20 MB
  together, go to the receiver as native images, in a direct turn and in a
  room turn. The capability flag `nativeImageInput` of the driver gates
  them, not the name of the driver (AGENTS.md).
  - Better than the reference: carry the images as typed data of the turn
    (a list of attachment ids beside the text), and give an engine without
    native images only the inbox path lines.
  - **Problem in the reference:** the images ride as tags in the text. A tag
    becomes an image only when it stands on its own line, so the text
    layout decides the delivery. One missing blank line in the turn note
    lost the images of a room hand-off (`server/index.ts:9975`;
    `server/turn-images.ts:66-83`; test `server/turn-images.test.ts:72-80`).
    An engine with no native images gets the raw tag
    `<attached-image path="<store path>" ...>`, with the path of the store
    and not of the inbox copy (`server/turn-images.ts:185`; test
    `server/handoff-files.e2e.test.ts:173`). The release problem: "The same
    work done or delivered two times, or lost" of section 5 of
    `docs/research/changelog.md`, with "a hand-off whose file went missing
    is still delivered" (v0.1.178).
  - Source: `server/host/handoff-files.ts:38-40`, `:305-311`, `:327`;
    `server/turn-images.ts:184-186`; `server/index.ts:9610`, `:9977-9978`.
- **P918 (plan, step 7, the composer). A command keeps the files of the
  draft.** Follow the reference: a composer command that acts on the
  conversation and sends no message (`/compact`, `/context`) clears only
  the text, and the files of the draft stay for the next message.
  - Better than the reference: when a command clears the files of the draft
    (`/archive`, `/delete`), the runtime also removes their uploads.
  - **Problem in the reference:** `/archive` and `/delete` drop the files of
    the draft from the composer, but send no
    `DELETE /api/attachments/<name>` (`src/components/Composer.tsx:313`).
    Only the remove button of one chip sends it
    (`src/lib/composer-attachments.ts:724-729`). The stored files then stay
    until a Clear in Settings, because the start-up sweep never removes a
    stored file. This was already so at `e1cc6a290`. The release problem:
    none. This is a judgment call.
  - Source: `src/components/use-composer-thread-command.tsx:51-66`;
    `src/components/Composer.tsx:312-313`, `:581-582`.
- **P919 (plan, no step yet: the Local VM is not in `docs/plan/README.md`).
  A turn waits for its computer.** Follow the reference: a scheduled turn
  on the Local VM waits for the desktop of a container that runs, every
  2 s, for at most 90 s. A stopped turn ends the wait. A desktop that can
  never be probed ends it at once.
  - Better than the reference: one wait for every source of a turn, with a
    typed refusal when the time runs out.
  - **Problem in the reference:** only a turn whose source is `schedule`
    waits (`server/index.ts:7897`). A chat, manual, webhook or room turn
    still fails at once with "the Local VM is not ready", so `vm_exec` and
    `attach_file` from the VM fail for it (`server/index.ts:11505`). The
    release problem: none. This is a judgment call.
  - Source: `server/local-vm-availability.ts:3-25`;
    `server/index.ts:7894-7902`, `:11503-11505`; test
    `server/group-local-vm.e2e.test.ts:235-300`.

The most important: P917, because it is the step 14 path of every hand-off
with pictures, and then P915.

## New proposals from the update to `fa1a92378` (after v0.1.187)

The main session gives these proposals their P-numbers. Line numbers are at
`fa1a92378`. The research is in the section "Changes up to `fa1a92378`
(after v0.1.187)" of
[`../research/features/bot-attachments.md`](../research/features/bot-attachments.md).

- **P929 (plan, step 5, with P301). A bot that cannot open files gets the
  text of an uploaded zip or text file.** Follow the reference of after
  v0.1.187. The engine of a turn can have no file tools, or the turn can be
  confined. Then the runtime adds the contents of each uploaded file after
  its tag. The contents are JSON. A `.txt`, `.md`, `.csv`, `.tsv` or
  `.json` upload gives its text. A `.zip` gives its file list with the text
  of its small UTF-8 members. The caps are 64 KB for one turn, 16 KB for
  one member and 1 MB of the zip directory. The newest file spends the
  64 KB first. A zip lists its first 200 records, and a folder counts but
  is not listed. Each `<` in the JSON is escaped, so the text of a file
  cannot close the envelope or make a tag. Only a file of the store, with a store name, is read. Our chat API
  driver of step 5 is such an engine, so step 5 needs this when the
  attachment store (P301) comes.
  - Better than the reference: give the contents as typed parts of the
    turn (an attachment id and its contents beside the text), not as text
    after a tag that a regular expression finds.
  - **Problem in the reference:** the gate reads only a tag whose path is
    directly in the store (`server/attachment-contents.ts:96`). A file that
    the desktop app sends by its disk path gets no contents (`0029b25d8`,
    `src/lib/composer-attachments.ts:804-815`, not changed in the range).
    A hand-off file in an inbox gets no contents too
    (`server/host/handoff-files.ts:309-310`). An API-only bot then gets
    only a path that it cannot open. `c6e6a5b1a` repaired this problem
    for an upload ("the bot said it couldn't read the archive"). The release problem:
    none in section 5 of `docs/research/changelog.md` yet, because the fix
    is after v0.1.187. This is a judgment call, and it depends on the
    choice of P310 ("no disk path").
  - Source: `server/attachment-contents.ts:9-21`, `:27-104`, `:112-124`;
    `server/zip-archive.ts:41-107`, `:139-188`; `server/index.ts:8295`,
    `:8303`, `:8315`, `:10161`, `:7168`; tests
    `server/attachment-contents.test.ts:28-128`.
- **P930 (decision, step 5. It refines the rule of step 3 and P609). "Opens
  files" is a capability flag of the driver.** The runtime decides who
  gets the contents of P929 from a flag such as `opens_files` in
  `Capabilities`, not from the name of the driver. Step 3 says that the
  `Capabilities` struct comes with the first step that reads a flag. P929
  makes step 5 that step.
  - **Problem in the reference:** `supportsWorkspaceFiles` is a list of 9
    driver names (`server/workspace.ts:16-18`; at `68e42e6e61` it is
    `shared/recovery-compatibility.ts:2-4`, and `server/workspace.ts:16`
    exports it again). A new API-only driver that
    is not on the list counts as a driver that opens files. Its bot then
    gets the bare tag again, the problem of `c6e6a5b1a`. `AGENTS.md`
    forbids engine behaviour that a driver name gates. The release problem:
    none. The rule of `AGENTS.md` drives this proposal. P609 raises the
    same problem for the ACP engines.
  - Source: `server/workspace.ts:16-18`; `server/index.ts:7168`, `:7784`,
    `:8295`, `:9972`.
  - Note (batch 23): since `43859390f0` (v0.1.196) the list is shared by
    the server and the window. A backup already used it at `26a102f16`
    (`server/automatic-recovery.ts:2`, `:35`). Now it also decides the
    backup list of the window (`43859390f0`) and the image model
    (`server/image-route-turn.ts:23`, `server/routes/bot-patch.ts:259-263`,
    `f655fd89e6`). The list still has the same 9 names, so the problem
    stays and now touches three choices. The `server/index.ts` lines of this source were not
    checked again at `68e42e6e61`.
- **P931 (plan, step 8, with P301). Each read of a file fills its buffer.**
  Follow the reference of after v0.1.187 (`587c4beb6`). A read of the
  metadata of a zip loops until the buffer is full or the file ends. An
  end of file before that is "truncated". In Rust, `read_exact` does
  this. Use it, or a loop, for each read of the store, also for the
  synchronous reads of P929.
  - **Problem in the reference:** the fix covers only the async reader
    (`server/zip-archive.ts:29-38`). The synchronous readers of the new
    contents feature still use one `readSync` for each buffer, and a short
    read is "truncated" (`:144`, `:147`, `:171`, `:174`, `:178`). The text
    reader can return a short text with no `truncated` flag
    (`server/attachment-contents.ts:40-45`). How often a local
    `readSync` returns short is not known
    (`docs/verification/zip-short-reads.md:27-28`). The release problem:
    none. This is a judgment call.
  - Source: `server/zip-archive.ts:29-38`, `:117`, `:124`, `:194`, `:199`;
    tests `server/zip-short-reads.test.ts:43-68`,
    `server/zip-short-reads.e2e.test.ts:10-54`.
  - Changed in v0.1.190 (`cfe0dc167`): the synchronous ZIP readers now
    loop too (`fillBufferSync`, `server/zip-archive.ts:39-49`, used at
    `:156`, `:159`, `:183`, `:186`, `:190` at `54a74441f`). The text
    reader still reads with one `readSync`
    (`server/attachment-contents.ts:39-45` at `54a74441f`). So the
    "Problem in the reference" of P931 is now true only for the text
    reader. The proposal stays as it is. After v0.1.198 the text reader loops too
    (`bb53d681c4`): see the section "Changes up to `741b0e8684`" at the
    end of this file.
- **P932 (plan, no step: the Bot API has no step, with P688). A caller from
  outside never names a stored file.** Follow the reference. A message
  from the Bot API cannot carry a tag that loads a stored file. Such a tag
  loads an image, the frames of a video, or now the contents of a zip or
  text file.
  - Better than the reference: a message from outside has no attachment
    ids, so there is nothing to defuse in its text.
  - **Problem in the reference:** the guard is a text replace of the tag
    names (`server/bot-api.ts:277-279`). Until `c6e6a5b1a` it defused only
    `<attached-image`. Each new kind of tag must be added to the regular
    expression, or a caller can name a stored upload. The release problem:
    "A secret or an access right in the wrong place" of section 5 of
    `docs/research/changelog.md` (6 of 6 periods).
  - Source: `server/bot-api.ts:275-279`, `:288`, `:296`;
    `server/bot-api-host.ts:171`; test `server/bot-api.test.ts:177-187`.

The most important: P930, because it applies the rule of `AGENTS.md` to the
first engine of step 5, and then P929.

## New proposals from the update to `54a74441f` (v0.1.190)

The research of this update is the section "Changes up to `54a74441f`
(v0.1.190)" of [`bot-attachments.md`](../research/features/bot-attachments.md).
The labels P1128 and P1129 are temporary. The main session gives the
P-numbers. Line numbers are at `54a74441f`.

### P1128. An email file follows the rule of `attach_file`, with the size check before the read (P268, with P303)

- Kind: a choice. Option (a) follows the reference. Option (b) is better
  than the reference.
- Step: the Email app has no step ([P268](connected-apps.md)). The rule of
  the path is the rule of `attach_file` (P303, step 8).
- What the reference does now (`d265ee46c`, in v0.1.190):
  - The path rule of `attach_file` is one private function,
    `openBotFile` (`server/bot-attachment.ts:168-177`). It looks in the
    roots (the VM workspace first), the files saved this turn, the inbox
    and the files of this conversation.
  - A new function `readBotFile` uses the same rule and reads the whole
    file into memory (`:179-187`). The email tools call it for each path
    (`server/email/host.ts:102-117`).
  - The email code adds the size after each read and refuses more than
    25 MB together (`server/email/host.ts:112-113`,
    `server/email/client.ts:417`).
- **Problem in the reference:** `readBotFile` reads the whole file before
  any size check (`server/bot-attachment.ts:183`). The open allows a file
  of up to 100 MB (`:117`,
  `packages/phone-protocol/src/upload-limits.ts:4`). The email code
  checks the total after each read (`server/email/host.ts:112-113`). So
  one file of 100 MB is in memory before the 25 MB total refuses it. `saveBotAttachment` checks the size from the
  open file before it copies (`server/bot-attachment.ts:195`, `:199`). The
  release problem: "Memory and the number of processes" of section 5 of
  [`changelog.md`](../research/changelog.md).
- Options:
  - (a) Follow the reference: one path rule for `attach_file` and for an
    email file, then read the file and add its size.
  - (b) Do (a), but check the size of the open file against the rest
    of the 25 MB before the read. Refuse the call with a typed refusal
    that names the file and the limit (recommended).
- Why (b): the size is known from the open file, so the read is not
  necessary to refuse it. One path rule keeps the bot from sending a file
  that `attach_file` does not let it send.
- Crate: `bot-core` (the path rule and the size check, as pure functions
  with tests).

### P1129. The hand-off record and the send are one transaction (the step of P307, step 14)

- Kind: a plan. Better than the reference.
- Step: 14, with [P307](#proposals) (files in a hand-off).
- What the reference does now (`1660e8d5c`, in v0.1.190):
  - `save()` of the hand-off ledger returns whether the atomic write of
    `<data>/handoff-files.json` worked
    (`server/host/handoff-files.ts:140-155`).
  - The send of `coordinate_bots` keeps the result (`:442`). When the
    write failed, the tool answer says: "The record of these files could
    not be saved, so their inbox notice may not appear after a restart and
    the day's limit may not remember them." (`:448`). The files still go.
  - Test: `server/host/handoff-files.test.ts:625-646`.
- **Problem in the reference:** the files go to the inbox of the other bot
  before the record is safe. Nothing goes back when the write fails
  (`server/host/handoff-files.ts:442-448`). After a restart, the inbox
  notice and the day's limit forget these files. The other callers of
  `save()` ignore the result and only log it (`:150-153`). The release
  problem: "State lost at a restart or a crash" of section 5 of
  [`changelog.md`](../research/changelog.md).
- What we do: the runtime writes the hand-off rows and their event in one
  store transaction. The rows are the batch, its files and the count of
  the day. Only
  after the commit does it copy the files to the inbox. A failed commit
  is a typed refusal, and no file goes. A failed copy after the commit
  marks the batch as not delivered in a second transaction. This is the
  rule of `AGENTS.md`: "Every state change in the runtime writes the row
  and its event in one transaction before anything acts on it."
- Why: the reference can only tell the bot about the risk. With one
  transaction, the half state does not occur.
- Crates: `bot-core` (the rows and the transaction), `bot-engine` (the
  answer of the tool).

## The problems of the reference in the update to `54a74441f`

- Memory and the number of processes: P1128 (a file is read whole before
  the size check).
- State lost at a restart or a crash: P1129 (the files go before the record
  is safe).
- Repaired in part: the problem of P931 (the ZIP readers loop now, the
  text reader does not).

## Older proposals that the update to `b73c43d5e` (v0.1.192) changes

The research of this update is the section "Changes up to `b73c43d5e`
(v0.1.192)" of [`bot-attachments.md`](../research/features/bot-attachments.md).
Line numbers here are at `b73c43d5e`.

- **P306 (one read path for files):** repaired in part.
  - `GET /api/attachments/<name>` now reads with the async
    `readAttachmentAsync` (`server/routes/threads.ts:512`,
    `server/attachments.ts:787-796`, commit `fed50f025`). A large file no
    longer blocks the other requests during its read.
  - The read is still whole. The route keeps the whole file in memory and
    cuts an audio range from it (`server/routes/threads.ts:514-538`). So
    the "Memory and the number of processes" part of the problem of P306
    stays.
  - Three readers stay synchronous and whole
    (`server/host/share.ts:47`, `server/routes/cloud-send.ts:73`,
    `server/routes/workspace-banner.ts:39`).
  - The visibility rule of an unused upload did not change. P306 stays as
    it is. Its source lines moved: `readAttachment` is at
    `server/attachments.ts:776-785`, and the route is at
    `server/routes/threads.ts:511-539`.

## Older proposals that the update to `26a102f16` (v0.1.195) changes

The research of this update is the section "Changes up to `26a102f16`
(v0.1.195)" of [`bot-attachments.md`](../research/features/bot-attachments.md).
Line numbers here are at `26a102f16`. This range gives no new proposal.

- **P306 (one read path for files):** a new fact. The Bot API now has its
  own download of the files of a reply. It opens the file only inside the
  store, with a limit of 500 MB, and streams it
  (`server/bot-api-host.ts:358-379`, `:369-372`;
  `server/message-file.ts:19`). `GET /api/attachments/<name>` still reads
  the whole file. So the reference has two read rules for the same store.
  This supports one read path, and P306 stays as it is.
- **P932 (a caller from outside never names a stored file):** a new fact.
  A Bot API caller can now send one JPEG or PNG image of at most 5 MB
  (`server/bot-api-host.ts:34`, `:40-43`, `:220-225`). The server stores
  it and keeps it as an attachment record of the caller's line (`:241`).
  The tags in the caller's words are still defused (`:213`). Retry reads
  the image from the record, never from the text (`:143-148`, `:288-299`).
  So the rule of P932 holds. Its line "a message from outside has no
  attachment ids" now needs a change: such a message can carry one
  attachment that the server stored. Its source line moved:
  `server/bot-api-host.ts:171` is now `:213`.
- **P303 (the tool `attach_file`):** no change. The files of a reply that a
  Bot API caller can download are the attachments of the bot's lines,
  without images that a tool made (`server/bot-api-host.ts:134-139`).

## Notes from batch 23 (catch-up to `68e42e6e61`)

The research of this update is the section "Changes up to `68e42e6e61`
(v0.1.198), batch 23" of
[`bot-attachments.md`](../research/features/bot-attachments.md). Line
numbers are at `68e42e6e61`. This update gives no new proposal. The image
model and the pictures of the steering CLI engine already have proposals
in [`image-generation.md`](image-generation.md). Each note below is for
one of them.

- **P1582 and P1642 (a typed cause for the image route).** A new fact: the
  refusal of the route is a 409 with the code `image_route`
  (`server/image-route-turn.ts:25`), but the check that failed is only in
  English text (`server/image-route.ts:41`, `:43-47`). The host refusal
  after the choice is a 409 with no code (`image-route-turn.ts:30-31`).
  The typed reason of P1582 point 4 and the typed refusal of P1642 must
  also cover the refusal, not only the fallback.
- **P1645 (a room turn uses the same route).** Same subject. The room
  turn starts from `bot.modelSelection` or a room takeover
  (`server/index.ts:9486`, `:9489`).
- **P1664 (a picture that an engine names).** Same subject. Each
  picture becomes an `assistant_image` item with the alt text "Generated
  image" (`server/drivers/acp/tool-items.ts:32`). The server saves it in
  the attachment store with `saveImage` (`server/index.ts:6366-6371`).
  So the attachment store of P301 receives these pictures too.

## Changes up to `741b0e8684` (after v0.1.198)

The research of this update is the section "Changes up to `741b0e8684`
(after v0.1.198)" of
[`bot-attachments.md`](../research/features/bot-attachments.md). Line
numbers are at `741b0e8684`. The main session gives the P-numbers.

- **P931 (each read of a file fills its buffer):** the "Problem in the
  reference" is now repaired in full. The text reader of the contents
  envelope reads in a loop until the buffer is full or a read gives 0
  bytes (`server/attachment-contents.ts:39-45`, `bb53d681c4`). So P931 now
  only follows the reference. Its "Problem in the reference" line is no
  longer true at `741b0e8684`.
- **P303 (the tool `attach_file`):** a new fact. A bot can now attach code
  and config files. The store keeps them as plain text under a `.txt`
  name, and the name that the person sees keeps the code extension
  (`server/bot-attachment.ts:197-198`, `:218`; `server/code-files.ts:3-9`).
  A script downloads as `.txt` unless no installed program runs its type
  on a double click (`server/message-file.ts:690`;
  `server/code-files.ts:14-18`). Follow the reference: our list of types
  gets the code types, and the store keeps the MIME `text/plain`.
- **P301 (the attachment store):** a new fact. The 507 text now takes the
  place of the Clear button from the index of Settings
  (`server/attachments.ts:338`; `server/app-settings/places.ts:21`). Follow
  the reference: the text of a refusal names a place from one index, not
  a fixed string.

### P1727 (plan, step 12, with P303). One list of attachment types for the tool and its refusal

The description of our `attach_file` tool and the text of its 415 refusal
come from one list of types in `bot-engine`. A test checks that each type
that the save accepts is in the tool text.

- **Problem in the reference:** the tool text of `attach_file` lists the
  types as fixed text (`server/drivers/agents-catalog.ts:330`). The 415
  text uses a second list, `ATTACH_SUPPORTED_TYPES`
  (`server/bot-attachment.ts:27-31`). `ed6b3c9b14` added code files to the
  second list only. So the model is not told that it can attach a `.py`
  or a `.ts` file, and it learns this only from a refusal of another
  type. The release problem: none. This is a judgment call: the author
  can keep the reference.
- Source: `server/drivers/agents-catalog.ts:328-341`;
  `server/bot-attachment.ts:27-31`, `:203` (`:217` at `551b3a887f`).
- Note (batch 25): the tool text also does not say that a bot at Full
  access can now send a file outside its folders
  (`server/drivers/agents-catalog.ts:330` at `551b3a887f`, not changed by
  `00ad8bb789`). If we port that reach (P1789), the one list of P1727
  should also give the tool text of the reach.

## Changes up to `551b3a887f` (v0.1.199 and after)

The research of this update is the section "Changes up to `551b3a887f`
(v0.1.199 and after)" of
[`bot-attachments.md`](../research/features/bot-attachments.md). Line
numbers are at `551b3a887f`. The main session gives the P-number of P1789.

- **P303 (the tool `attach_file`):** a new fact. At Full access, on a
  self-hosted install that is not boxed, `attach_file` can send a file
  outside every root (`00ad8bb789`, v0.1.199). The route reads the level
  when the save starts and again before it posts a file that came from
  outside the roots. A drop below Full access during the copy discards
  that file with the 409 "This turn ended before the file could be
  attached" (`server/index.ts:13054-13058`, `:13067`;
  `server/bot-attachment.ts:322-332`). That text names a cause that is not
  true: the turn did not end. If we port the reach, the refusal of P303 is
  its own typed variant, for example `LevelChanged`, not `TurnEnded`.
- **P305 (do not port the grant "saved this turn"):** a new reason. At
  Full access the reference now has two ways to open a file outside the
  roots, and the weaker way runs first: the grant refuses only hidden
  parts and the data folder (`server/index.ts:10920`;
  `server/message-file.ts:538-567`), and its errors are dropped before the
  guarded opener runs (`server/bot-attachment.ts:140-144`). So the grant
  lets through, at every level, a changed file that the guarded opener
  refuses. P305 stays as it is.
- **P768 (the owner opens a linked file outside the workspace):** a new
  fact. The guarded opener of the owner open,
  `openOutsideWorkspaceMessageFile`, now also serves a bot at Full access
  (`server/message-file.ts:504-532`; `server/index.ts:10923`, `:11925`).
  The same refused folders are used: the data folder and `OMB_USER_DATA`.
  If the author picks option a of P768, P1789 decides if the bot gets the
  same opener.
- **P930 ("opens files" is a capability flag):** a new fact. The list of
  9 driver names now also decides which bot gets the outside reach,
  because `deliversSavedFiles` needs `supportsWorkspaceFiles(driverKind)`
  (`server/index.ts:1803`, `:7768`, `:8115`, `:9569`).

### P1789 (decision, step 12, with P303, P305 and P768). What `attach_file` may send from outside the bot's folders at Full access

The reference lets a bot at Full access send any readable file outside its
folders, through the guarded opener of the owner open, on an install that
is not boxed. The author decides if we do the same.

- **Problem in the reference:** the two openers of a file outside the roots
  refuse different things, and the weaker one runs first. The grant "saved
  this turn" refuses only parts that start with `.` and the data folder
  (`server/index.ts:10920`; `server/message-file.ts:538-567`). The guarded
  opener also refuses key and credential names, the Keychain, browser
  profiles, the credential stores of Windows and `OMB_USER_DATA`
  (`server/outside-file-guard.ts:20-70`; `server/index.ts:10923`). At Full
  access, `openSource` tries the grant first and drops its error
  (`server/bot-attachment.ts:140-144`). So a key file with no dot in its
  path, a browser cookie file or a file in `OMB_USER_DATA` that changed
  during the turn is sent to the chat, but the commit says that "secret
  files and the app's data stay refused". The bot also is not told about
  the reach (`server/drivers/agents-catalog.ts:330`). The release problem:
  "A secret or an access right in the wrong place" of section 5 of
  [`changelog.md`](../research/changelog.md) (6 of 6 periods, for example
  the missed key formats of the owner open in v0.1.186), and the row "The
  approval model" of section 6: Full access now also widens the file reach
  of one tool, with no line in the v0.1.199 note.
- Options:
  - (a) Follow the reference: at Full access, with no bot box, the tool
    opens a file outside the roots through the guarded opener. The level
    is read when the save starts and again before the post.
  - (b) Better than the reference (recommended if we take the reach): one
    pure function in `bot-core` decides each open of a file outside the
    roots, with one deny list and one list of refused folders, for every
    path (the reach, and the grant "saved this turn" if P305 is refused).
    No path drops an error of the guard and tries a weaker rule. The tool
    text says what the level allows.
  - (c) Do not port the reach. A file outside the folders needs the
    choice of the person (option b of P768), or the bot copies it into its
    folder first.
- Why: our desktop has no bot box (D10: the core runs in the desktop
  process), so option a gives the reach to each bot at Full access, and
  new bots start at Full access in the reference (`DEFAULT_APPROVAL_MODE`,
  `packages/phone-protocol/src/approval-mode.ts:76`). One guard (option b) cannot have two rules for one file.
- Crates: `bot-core` (the guard as a pure function with tests),
  `bot-engine` (the tool text and the typed refusal).
- Source: `server/bot-attachment.ts:73-77`, `:124-147`, `:322-332`;
  `server/index.ts:1803`, `:10918-10923`, `:13045-13080`;
  `server/message-file.ts:504-567`; `server/outside-file-guard.ts:20-70`;
  tests `server/bot-attachment.test.ts:392-519`,
  `server/index.test.ts:13772-13802`.


## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The research of this update is the section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)" of
[`bot-attachments.md`](../research/features/bot-attachments.md). Line
numbers are at `3597bf62b6`.

- **P306 (one read path for files):** repaired in part again. Since
  `fb29060054` (v0.1.200), `GET /api/attachments/<name>` streams the file,
  and an audio range reads only its slice from disk
  (`server/attachments.ts:800-813`; `server/routes/threads.ts:527-558`).
  So the "Memory and the number of processes" part of P306 is repaired
  for this route. Four other readers of the store still read the whole
  file (`server/attachments.ts:779-798`; callers
  `server/host/share.ts:47`, `server/routes/cloud-send.ts:73`,
  `server/routes/workspace-banner.ts:39`,
  `server/host/team-owners.ts:111`). The visibility rule of an unused
  upload did not change. P306 stays as it is: one read path, streamed in
  ranges. Its source lines moved: the route is
  `server/routes/threads.ts:527-558`.

### P1878 (step 12, with P306). The read path opens the file before it answers

- **Problem in the reference:** the download route takes the size from
  `statSync` (`server/attachments.ts:805`) and sends it as
  `content-length` (`server/routes/threads.ts:555`). The file opens only
  later, when `pipeline` starts. Clear or `DELETE` can remove the file in
  this gap. Then the open fails after `writeHead`, `pipeline` destroys the
  response, and the client sees a closed connection instead of a 404. The
  route drops the error with no log line (`pipeline(...).catch(() => {})`,
  `:551`, `:556`). So the window cannot tell "the file is gone" from "the
  network failed", and the log has no trace. The release problem: "The
  same work done two times, or lost" of section 5 of
  [`changelog.md`](../research/changelog.md): a file is lost with no
  clear error. This is derived from the code and from the behaviour of
  Node's `stream.pipeline`. Nobody ran it.
- Proposal: the read path of P306 opens the file first and takes the size
  from the open handle. A failed open is a typed refusal (`NotFound`)
  before any byte goes out. A read error after the start closes the
  response as failed, and the error
  goes to the log with the attachment id (no path, no content).
- Why: better than the reference. On Unix an open handle keeps the bytes
  after a delete, and on Windows the delete waits or fails while the
  handle is open. So the size and the bytes come from one file.
- Crates: `bot-store` (open, then size from the handle), the desktop
  shell protocol handler (fail the response on a read error).
- Source: `server/attachments.ts:800-813`;
  `server/routes/threads.ts:527-558`; test
  `server/attachments.test.ts:512-530`.

### P1879 (step 12, with P306). A pick's picture is a checked reference to an attachment of its message

- **Problem in the reference:** a browser pick names its picture by a
  free string of up to 200 characters (`server/pointed-browser.ts:29`;
  `shared/browser-pick.ts:42-43`). The server does not check that the name
  is an attachment of the same message, or that the file exists. The name
  goes into the prompt (`server/pointed-browser.ts:41`) and onto the chip
  of the stored row (`:66`; `packages/phone-protocol/src/app.ts:178-179`).
  A chip can then name a picture that the message does not carry, and the
  model is told "Each picture named is attached" (`:33`). The release
  problem: "The same work done two times, or lost" (a picture lost from
  its pick); the commit message of `e6447a8aed` lists five client fixes
  for a pick that lost its picture.
- Proposal: a pick carries the id of an attachment of the same send, not
  a file name. The core checks at accept time that the id is in the
  send's attachment list, and refuses the send with a typed refusal
  (`PickPictureMissing`) if it is not. The prompt names the attachment by
  its id.
- Why: better than the reference. The link between a pick and its
  picture is data that the core checks once, not a name that the client
  must keep in step.
- Crates: `bot-protocol` (the pick type with an attachment id),
  `bot-core` (the check when a send is accepted).
- Source: `server/pointed-browser.ts:14-31`, `:33`, `:37-47`, `:60-67`;
  `shared/browser-pick.ts:29-45`; `server/pointed.ts:47`, `:131-133`.
