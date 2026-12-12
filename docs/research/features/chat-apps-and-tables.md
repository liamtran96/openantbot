# Chat apps, rich tables and the open part of chat polish

This file is for three rows of
[`../reference-features.md`](../reference-features.md):

- "Chat apps: a bot shows an HTML page in the chat (`show_html`,
  `update_html`) in a sandbox; MCP applications drawn in the chat; a switch
  for each MCP server" (`superpowers/specs/2026-10-14-chat-apps-design.md`).
- "Rich tables: sort, search, copy and export; previews of CSV files"
  (`rich-tables.md`).
- The open part of `chat-polish.md`: tool details that open in the chat,
  search in the settings and shortcut hints.

No step of [`../../plan/README.md`](../../plan/README.md) owns these rows
yet. The MCP applications touch step 16 (outside tools). Section 7 names the
steps that fit.

- **Reference commit:** `42f86aefd` (2026-11-27, after the tag `v0.1.184`).
  Each line number in this file is at that commit.
- **Updated on 2026-11-30 to commit `238f2c67e`** (2026-11-29, the version
  commit of v0.1.187, with no tag and no release). This file is correct at
  `238f2c67e` for the changes that the section "Changes up to `238f2c67e`
  (v0.1.187)" names. That section starts at `42f86aefd`, because this file
  got no update to v0.1.186, and it gives its line numbers at `238f2c67e`.
  The other line numbers stay at `42f86aefd`. Two readers read the commits:
  one for the chat apps, one for the file previews. The main session
  checked the key facts against the code.
- **Updated on 2026-12-01 to commit `54a74441f`** (the tag of the release
  v0.1.190). This file is correct at `54a74441f` for the changes that the
  section "Changes up to `54a74441f` (v0.1.190)" names. That section gives
  its line numbers at `54a74441f`. The commits from `238f2c67e` to
  `fa1a92378` change no file of this feature (that section says how this
  was checked). The other line numbers stay at the commit that their
  section names. An older line that the range moved or made wrong has a
  mark "(changed in v0.1.190, ...)".
- **Updated on 2026-12-03 to commit `b73c43d5e`** (the tag of the release
  v0.1.192). This file is correct at `b73c43d5e` for the changes that the
  section "Changes up to `b73c43d5e` (v0.1.192)" names. That section gives
  its line numbers at `b73c43d5e`, and it lists the cited lines that moved.
  An older line that the range changed has a mark "(changed in v0.1.192,
  ...)".
- **Updated on 2026-12-05 to commit `26a102f16`** (the tag of the release
  v0.1.195). This file is correct at `26a102f16` for the changes that the
  section "Changes up to `26a102f16` (v0.1.194, v0.1.195)" names. That
  section gives its line numbers at `26a102f16`. The update read only the
  range `eb9059671..26a102f16`. The span `b73c43d5e..eb9059671` is not read
  for this file. An older line that the range changed has a mark "(changed
  in v0.1.194, ...)" or "(changed in v0.1.195, ...)".

  Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.
- **Batch 23, at `68e42e6e61` (the tag v0.1.198), 2026-12-07:** the
  section "Changes up to `68e42e6e61` (v0.1.198), batch 23" at the end of
  this file. It checks the notes that other batches left for this feature,
  and it covers the range `26a102f16..68e42e6e61` for the server files of
  the feature.
- **Batch 24, at `741b0e8684` (upstream `main`, 2026-12-07, after the tag
  v0.1.198):** the section "Changes up to `741b0e8684` (after v0.1.198)" at
  the end of this file. It reads five commits: the "Use for" cues of the
  page and widget tools, the repair of owner page files, and two fixes of
  the Data tools. It also reads `server/data/tools.ts` completely for the
  first time. A line that the range made wrong has a mark "(changed after
  v0.1.198, ...)".
- **Batch 25, at `551b3a887f` (upstream `main`, 2026-12-08, after the tag
  v0.1.199 = `e096d48b4c`):** the section "Changes up to `551b3a887f`
  (v0.1.199 and after)" at the end of this file. It reads one commit, the
  move of older page cards to a replacement link (`2fcfc4ec9a`). It also
  applies a batch 24 note about `server/pointed.ts` and gives the release
  note of v0.1.199 for the commits of batch 24. A line that the range made
  wrong has a mark "(changed in v0.1.199, ...)".
- **Batch 26, at `3597bf62b6` (the tag v0.1.201, 2026-12-10, after the tag
  v0.1.200 = `a475ee0999`):** the section "Changes up to `3597bf62b6`
  (v0.1.200 and v0.1.201)" at the end of this file. It reads two commits:
  a live page that tells the person and the bot when its folder stops
  making a page, with a 2 MiB index.html (`76bee28698`), and its Windows
  test (`3597bf62b6`). A line that the range made wrong has a mark
  "(changed in v0.1.201, ...)".
- **Method:** six subagents on Opus 5.5 read six groups of files:
  1. the spec and the wire types.
  2. the server side of bot pages.
  3. the server side of MCP applications.
  4. the shared frame core.
  5. the desktop UI of the frames.
  6. the tables with the chat polish.

  Each subagent read its files completely, or
  in recorded ranges. A seventh subagent checked 60 key claims and the
  changelog answers against the code. It found no wrong claim, five claims
  that were partly right, and nine differences between the reports or
  between the spec and the code (section 2.2). The main session then read
  the key lines again.
- **Product names:** quoted strings and identifiers that hold the product
  name of the reference project show it as `<app>`. The names of
  environment variables (`OMB_...`) are kept as the code writes them.

### What this file adds to earlier research

- [`custom-mcp-servers.md`](custom-mcp-servers.md) has the registry, the
  PATCH with one key `enabled` or `apps` (its lines 384-386) and lists
  `McpAppsSwitch.tsx` as read. This file adds what the switch does: the
  catalog of servers that have apps, the observer, the connections that the
  server keeps for apps, and each place that obeys `apps: false`
  (section 3.6).
- [`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md) says that
  `createAgentCard` sends `mcp_app`, `show_html` and `update_html` to "the
  app feature" (its line 280). This file is that feature.
- [`team-structure.md`](team-structure.md) has "pages in a room are
  view-only" (`room-pages.md`). This file adds the exact checks on each
  layer: the frame, the bridge and the routes (section 3.9).
- [`bot-attachments.md`](bot-attachments.md) has the attachment gallery and
  preview of `chat-polish.md`, and says that `RichTable.tsx` was not read
  (its line 1169). This file reads `RichTable.tsx`, the table file preview
  and the HTML file preview.
- [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) has the tool
  chip and `server/tool-summary.ts` when it had 73 lines. This file adds
  what is new in the 122-line version and the full output that loads on
  demand (section 3.12).
- [`environments-and-flags.md`](environments-and-flags.md) read part of
  `SettingsPrimitives.tsx`. This file adds the settings search, which is in
  `src/components/settings/`, and the shortcut hints (section 3.13).
- Not here: the "Published apps" page (`published-apps.md`), the hosting of
  sites (`included-hosting.md`, `publish-to-netlify.mdx`) and the local apps
  page. This file names them only where a bot page calls them.

## 1. In short

A bot can show a small web page inside the chat, and an MCP server can show
its own page when one of its tools runs. Both pages run in a locked frame. A
frame cannot see the rest of the application, cannot reach the network
except a short list of addresses, and cannot act for the person unless the
person clicked in it. The reference project calls both kinds of page an
"app row". Tables in a reply also get a better view: sort, search, copy,
download and a large view.

The terms:

- **App row:** a chat message of kind `app`. It holds no HTML. It holds the
  title, the identifier of the stored page, its version and the network
  that the page may use (`packages/phone-protocol/src/app.ts:112-148`).
- **Bot page** (source `html`): a page that the bot writes with the tool
  `show_html`. The bot can send HTML, one React component (`jsx`) or a
  folder (`path`) (`app.ts:226-240`).
- **MCP application** (source `mcp`): a page that an MCP server declares for
  one of its tools, in `_meta.ui.resourceUri`, with an address that starts
  with `ui://`. The standard is "MCP Apps" (`io.modelcontextprotocol/ui`,
  SEP-1865, stable version `2026-01-26`) (`app.ts:6-8`, spec:7).
- **Frame:** an HTML `iframe` whose content is given inline (`srcdoc`), with
  `sandbox="allow-scripts allow-forms"`. It has an opaque origin: the
  browser treats it as a site with no name, so it cannot read the cookies or
  the storage of the application
  (`src/components/app/app-frame-host.ts:5-7`).
- **CSP (Content Security Policy):** a list of the addresses from which a
  page may load scripts, styles, images and data. The server puts it as the
  first tag of each frame document (`shared/app-frame/document.ts:10, 33-40`).
- **Bridge:** the code in the window of the application that answers the
  messages of a frame. The frame and the bridge speak JSON-RPC 2.0 over
  `postMessage` (`shared/app-frame/bridge.ts:1-3`).
- **Helper:** a small script that the server puts into each bot page. It
  gives the page `window.<app>` with `send`, `open`, `setContext`, `data`,
  `state` and `connectors` (`shared/app-frame/helper.ts:4-19`).
- **Engagement:** proof that the person clicked in the frame just now. A
  frame needs it to send a message or open a link
  (`app-frame-host.ts:11-14, 29-89`).
- **Model context:** text that a frame gives to the bot. It goes in front of
  the next message of the person, one time (`server/chat-apps.ts:348-392`).
- **Observer:** code inside our MCP proxies that sees a tool result with a
  `ui://` page and reports it to the server, so that the server can make an
  app row (`server/mcp-app-observer.ts:1-4`).
- **App catalog:** a file that records which MCP servers have apps, so that
  a turn knows which servers to observe (`server/mcp-app-catalog.ts:1-3`).
- **App-only tool:** an MCP tool whose `_meta.ui.visibility` does not list
  `model`. Only the frame can call it. The model never sees it
  (`mcp-app-observer.ts:64-77`).
- **Pool:** the limit of live frames in one window: three
  (`src/components/app/app-pool.ts:5-11`).
- **Rich table:** the one table component for a Markdown table in a reply,
  a CSV or TSV file preview and a table widget
  (`src/components/RichTable.tsx`).

Why the feature exists: a bot can show a chart, a form or a game without a
separate site. A tool such as Excalidraw can show its drawing in the chat. The design was written on 2026-10-14 (spec:1-12). The code then grew
beyond the spec: folder pages, React pages, live folders, versions, data,
state, connector calls from a page, rooms, Point and publishing. Section 3
follows the code, and section 8 lists where the spec and the code differ.

## Changes up to `238f2c67e` (v0.1.187)

From `42f86aefd` to `238f2c67e`, four commits change this feature. Each one
is after the tag of v0.1.186 (`70eb44c1a`). v0.1.187 has no tag and no
release, so each commit is "after v0.1.186". `7101f691a` is in
`e1cc6a290`, and the other three came after it. All line numbers in this
section are at `238f2c67e`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| In a chat, the page card is no longer one button that opens the page whole. The preview takes no click and no key only while the settling cover is on it. After that, the person uses the page in the card. A new footer button, "Open page" or "Close page", opens and closes the page in the pane beside the chat. In a room, the card stays view-only: the preview stays `inert`, and a click anywhere on the card opens the page | `fa94fa1f8` | after v0.1.186 | `src/components/app/AppMessage.tsx:293-294`, `:361-367`; `src/components/app/AppChrome.tsx:83`, `:110-117`; `src/locales/en.json:8277-8278`; test `src/components/app/AppMessage.compact.test.ts:64-95` | 3.9, 5.2, 5.4 |
| The remote connection of an MCP application no longer sends `notifications/cancelled` for an `initialize` that stops. The stdio connection of an MCP application still sends it | `0888baa43` | after v0.1.186 | `server/mcp-http.ts:264`; `server/mcp-app-connections.ts:108-113`, `:151-163` | 3.6 |
| A PDF file preview opens beside the chat. It shows a blob with the fixed type `application/pdf` in an `<iframe>` with no `sandbox`, at most 25 MiB. Where the browser has no PDF viewer, the name saves a copy. The HTML preview now shares one loader and one status view with the PDF preview, with the same behaviour. The CSV preview reads its bytes through the new `readResponseBytes`, with the same 10 MiB limit | `2cf09aa76` | after v0.1.186 | `src/components/HtmlFilePreview.tsx:29-35`, `:152-154`, `:156-201`, `:233-257`; `src/components/TableFilePreview.tsx:11-42` | 3.14, 4 (the limits) |
| A keyboard shortcut runs Start fresh: Cmd+Shift+K on a Mac, Ctrl+Shift+K elsewhere. The comment says that Electron 43 uses Cmd+Shift+R for a force reload. The Start fresh item of the more menu shows the hint | `7101f691a` | after v0.1.186 | `src/lib/start-fresh.ts:4-8`; `src/lib/keyboard-shortcuts.ts:99-104`; `src/components/ChatMoreMenu.tsx:137` | 3.13 |

What a page card does in a chat now (`fa94fa1f8`):

1. The card loads the page under the settling cover. The preview is
   `inert` while the cover is on (`AppMessage.tsx:293-294`).
2. The page says if it opens with a heading, or the wait ends (1.5 s, or
   10 s when the page says it still draws). The cover goes.
3. The page in the card now takes clicks and keys. A click in the card
   opens no pane (`AppMessage.compact.test.ts:76-87`).
4. The footer button opens the page in the pane beside the chat. It shows
   only when the chat has a page pane, a document is there and Point is off
   (`AppMessage.tsx:361`).

A page in the card can now get engagement from a click, so it can also
fill the message box (`ui/message`) and offer the citation button
(`AppMessage.tsx:205-210`, `:394-401`). Before, these worked only in the
pane. This is a reading of the code. No test of the commit checks it.

The remote connection of an MCP application (`0888baa43`) goes through
`RemoteMcpClient` (`server/mcp-app-connections.ts:151-163`). That client
now adds its abort listener only for a method that is not `initialize`
(`server/mcp-http.ts:264`). The same commit changes the MCP client of the
chat runtime, which [`custom-mcp-servers.md`](custom-mcp-servers.md)
covers: it now also sends `notifications/cancelled` on a timeout, and never
for `initialize` (`server/drivers/chat-mcp-tools.ts:287-294`).

These commits change a file that this file cites, but not this feature:

- `c92fe0490` (licence seats on server installs) moves lines. The app
  route rule for a `client` session is now at
  `server/request-auth.ts:428-429`, and the lines of
  `SettingsWindow.tsx` after line 13 move by +1.
- `bc6fce695`, `ad06b4cd4` and `d39de20b8` (the zoom of an image preview),
  `67f085195` and `34a6d3105` (long paths wrap in a chat bubble): see
  [`bot-attachments.md`](bot-attachments.md).
- `e428b1023` (the helper bot's prompt has a small map of the app) adds
  lines to `server/system-prompt.ts`.
- `87246500e` and `d10bf8b3b` (an index of attachment names): the cited
  lines of `server/message-db.ts` hold the same text.
- `9f9a8cf95` and `891d7e383` (the startup phase of an MCP server goes to
  the server log) change only `server/drivers/chat-mcp-tools.ts`, which
  this file read in ranges for the UI extension of `initialize`. The file
  now has 981 lines.

## Changes up to `54a74441f` (v0.1.190)

This section covers the range `fa1a92378..54a74441f`, which ends at the tag
of the release v0.1.190 (2026-12-01). Each line number in this section is at
`54a74441f`. It gives the net change of the range, so a change and its
revert are not in it.

This file was last updated at `238f2c67e`. The update to `fa1a92378` did not
read it. A `git log 238f2c67e..fa1a92378` gives no commit on these files of
the feature:

- `packages/phone-protocol/src/app.ts`, `shared/app-frame/` and
  `src/components/app/`.
- `server/chat-apps.ts`, `server/chat-apps-mcp.ts`, `server/mcp-app-*.ts`,
  `server/routes/chat-apps.ts` and `server/routes/bot-page-rpc.ts`.
- `server/drivers/agents-app-tools.ts`, `server/tool-summary.ts` and
  `src/components/ToolActivity.tsx`.
- the table and preview files, `src/components/settings/`,
  `ShortcutHint.tsx`, `McpAppsSwitch.tsx` and `src/lib/hosted-mcp-apps.ts`.
- `server/drivers/chat-mcp-tools.ts` and `server/mcp-registry.ts`.

The other cited files were not checked over that gap, for example
`server/index.ts`, `src/locales/en.json`, `server/store.ts` and
`server/message-db.ts`.

Two readers read the commits of this feature: one for the owner-only pages,
one for Point. A third reader found the change of the table files. The
writer of this update checked the key facts against the code at `54a74441f`.

### The changes

1. **A published page can be "Only you"** (`135d80979`, `8128be149`,
   `6e2969fd6`, `e4a51ac47`). The release note says: "Published pages can
   be "Only you": they stay on your server and open only for you."
   1. The wire type `PublishedPageVisibility` is `"public"` or `"owner"`.
      An absent value means public, so an older page reads as public
      (`packages/phone-protocol/src/published-page.ts:1-3`, `:16-17`).
   2. The tool `publish_page` gets `visibility` with the enum `public`,
      `owner` and no description. Its text still says "Publish a page you
      made to a public link anyone with it can open"
      (`server/drivers/agents-pages-tools.ts:20`, `:29`).
   3. The Share button of a page card posts
      `POST .../messages/<id>/app/publish` with `{rev?, visibility?}`. Any
      other key gives 400 (`server/routes/published-pages.ts:43-45`,
      `:130-131`). The window now sends `visibility` each time, `public`
      too (`src/components/app/app-api.ts:124-130`). Before `e4a51ac47` it
      sent only `owner`. The server keeps the stored visibility when the
      field is absent (`server/pages/publisher.ts:150`). So "Anyone with
      the link" on an owner page published it again as owner-only.
   4. Two record files: `published-pages.json` for public pages and
      `owner-pages.json` for owner pages. An older release never opens the
      second file, so a rollback cannot publish an owner page to the public
      service (`server/pages/store.ts:95-137`).
   5. The files of an owner page are in `<DATA_DIR>/owner-pages/<pageId>/`,
      folders 0700 and files 0600 (`server/pages/owner-files.ts:12`). A save
      writes a new staging folder, needs an `index.html`, and then swaps the
      folders with a `.old` backup. The next save repairs a save that
      stopped between the two renames (`owner-files.ts:21-52`). (Changed
      after v0.1.198, `3c67e759f5`: a read and a check repair it too, and a
      removal deletes the backup. See the section "Changes up to
      `741b0e8684`", item 3.) A read takes
      only a regular file inside the page folder, so no link and no `..`
      (`:55-65`).
   6. An owner publish (`server/pages/publisher.ts:162-203`):
      1. The page id is the old id, or 16 random bytes as hex (`:51`,
         `:163`).
      2. The link is `<origin>/api/published-pages/<id>/` (`:154`). The
         origin is the public URL of the server, else
         `http://127.0.0.1:<PORT>` (`server/index.ts:11922`).
      3. A turn that stopped changes nothing (`publisher.ts:164-165`).
      4. The server saves the files first. A failed save gives 500 "The
         page couldn't be saved on this server. ..." (`:166-170`).
      5. A public page becomes owner-only only after its public copy is
         gone. Any failure other than `gone` removes the saved files and
         gives "The page could not be made owner-only: ..." (`:171-187`).
      6. The server writes the record in `owner-pages.json` (`:190-192`).
         No call goes to the pages service, so the plan limit of pages does
         not apply (`:197`).
   7. Owner to public: the owner id "means nothing to the pages Worker", so
      the page gets a new public link. After the upload, the server removes
      the owner files and record and draws each old card again
      (`publisher.ts:214-216`, `:243-251`). (Changed in v0.1.199,
      `2fcfc4ec9a`: the server also moves the old cards when a public page
      gets a new link because its old page is gone. The lines are
      `:243-252` at `551b3a887f`. See the section "Changes up to
      `551b3a887f`", item 1.)
   8. An unpublish of an owner page removes its folder, with no network
      call. A folder with no record is removed too (`publisher.ts:264-273`,
      `:265-274` at `551b3a887f`).
   9. **Who can open an owner page** (`server/pages/owner-links.ts`,
      `server/routes/published-pages.ts:103-124`):
      1. Only owner-trust loopback (the desktop app) or a session with the
         admin scope. A member, a guest or a bot shell with service trust
         gets 404 "Not found.", as for a page that does not exist
         (`published-pages.ts:116-118`, `server/request-auth.ts:74-78`).
      2. The stable link serves the page itself. A path with no last `/`
         gets 308 (`owner-links.ts:120-122`).
      3. An HTML file starts with `<!DOCTYPE html><base
         href="/api/owner-page-files/<token>/...">`, so its relative
         addresses load from a token folder (`:136-139`). The token is 32
         random bytes, one for each page and viewer. It lives one day after
         its last use. At most 2,000 tokens exist, and the oldest goes first
         (`:29-31`, `:78`, `:81-93`).
      4. The token folder answers only GET and HEAD. Else it gives 405
         "Read only." (`:163-166`). A token folder opened as a page goes
         back to the stable link with 303 (`:172-176`). Only the opaque
         origin `null` of the sandbox may read a file across origins
         (`:188-199`).
      5. A grant works only while the page is still owner-only and the
         session that asked is still signed in (`:79-80`,
         `published-pages.ts:119-121`). So "public", an unpublish or a sign
         out ends each grant.
      6. The system browser that the desktop app opens has no session. The
         desktop asks `POST /api/published-pages/<id>/open` for a one-time
         link with the query `omb_page_code`
         (`published-pages.ts:115`, `:122`, `owner-links.ts:26`). The code
         is spent on its first use, lives two minutes, and at most 200
         exist (`:30`, `:32`, `:206-209`). It becomes the cookie
         `omb_owner_page`: HttpOnly, SameSite=Lax, a path of this page
         only, one day, Secure on https (`:24`, `:211-222`).
      7. A request with that cookie gets its answer before the sign-in gate
         (`server/index.ts:12414`, `owner-links.ts:224-229`).
      8. The page has its own CSP. It is the CSP of a bot page, plus the
         origin of the server. `base-uri` is only the token folder prefix.
         The sandbox is `allow-scripts allow-forms allow-modals
         allow-downloads allow-top-navigation-by-user-activation`, with no
         same origin (`owner-links.ts:34-43`).
      9. Each answer has `cache-control: private, no-store`, `nosniff` and
         `referrer-policy: no-referrer` (`:94-95`, `:129-134`).
      10. Grants, codes and tokens are in memory only (`:75-76`). A restart
          ends each open copy.
   10. On the desktop, `openExternalLink` changes a link whose path is
       exactly `/api/published-pages/<id>/` into a one-time link. It keeps
       the old link when the call fails or the answer has another origin or
       path (`src/lib/app-links.ts:45-72`). So the card, the page tools, a
       reply and the Published apps page all get it.
   11. The window: the chat card shows a lock and an "Only you" pill
       (`src/components/PublishedPageCard.tsx:39-45`). The page tools show
       a chip "Only you" or "Anyone with the link" before the first Share
       (`src/components/app/PageTools.tsx:256-261`). After the Share, the
       chip is in the link row, and a press publishes again with the other
       value (`:311-317`). A switch gives a new link, so the line "Updated
       at the same link" does not show (`:72-77`). The texts are at
       `src/locales/en.json:8351-8355`. The Published apps list marks an
       owner page "Only you" (`server/host/published-apps.ts:135`, now `:137`
       after `f5983d4a0b`,
       `en.json:7479`).
   - Problems of section 5:
     - "A secret or an access right in the wrong place": it adds an access
       path, with the guards of item 9. `8128be149` and `6e2969fd6` removed
       a reusable token from the address bar in the same release. The
       folder token stays in the `<base>` of the page, so a script of the
       page can read it.
     - "A file written over after a failed read": `owner-pages.json` uses
       the same reader as `published-pages.json`. A read error, bad JSON or
       another version gives an empty list (`server/pages/store.ts:40-49`).
       The next owner publish writes the whole list over the file
       (`:51-54`). The folders of the lost records stay on disk, and no
       link serves them.
     - "State lost at a restart or a crash": the server forgets the public
       record before it writes the owner record
       (`publisher.ts:186`, `:190`). A crash between them leaves owner files
       with no record. An unpublish by the page id still removes them
       (`:266`).
     - "A feature added, then removed or reversed": none in the net. A
       wrong default between the window and the server came and went in the
       release (`e4a51ac47`).
     - "The size of the tool list": the description of `publish_page` got
       shorter by a few words, and `visibility` has no description
       (`server/drivers/agents-pages-tools.ts:20`, `:29`).
     - Also: publish and unpublish with a `page_id` find the record by the
       id only, with no check of the bot (`publisher.ts:117`, `:149`,
       `:351-353`). For an owner page the server saves the files before any
       other check (`:167`). Public pages had the same rule before this range.

2. **Point takes a text selection as a highlight** (`9275a9751`,
   `c2367fd86`, `87d83115c`). The release note says: "Point at a page:
   select text to highlight it and add a note." In the method names below,
   `<app>` replaces the product name.
   1. A pick can carry `range {start, end, fingerprint}`: UTF-16 offsets
      into the text of the element, and an FNV-1a hash of the selected
      text (`shared/app-frame/point.ts:36-41`, `:249-253`). `isPointRange`
      takes exactly three integer keys, `0 <= start < end <= 1,000,000` and
      at most 2,000 units (`:83-90`).
   2. The limits: 1,000 code points of selected text, and 100 picks for
      each message, up from 30 (`point.ts:23-34`). A pick past 100 is
      refused, and Point stops (`src/lib/pointed-chips.ts:46`,
      `PageTools.tsx:170-171`).
   3. Five Point messages now: `<app>/point`, `<app>/pointed`,
      `<app>/point-ended`, the new `<app>/point-selection` with the state
      `none`, `ready` or `too-long`, and `<app>/highlight-selection`.
      `<app>/marks` takes a selector or `{selector, range}` (`point.ts:3-8`,
      `:16-21`). The host reads them only from the frame's own window
      (`:104-107`). For a range pick, a selector over 300 units or with a
      control character drops the whole pick (`:120-131`).
   4. In the page, the element of a selection is the common parent of the
      range. When its selector is missing, too long or finds another
      element, the element is `body` (`point.ts:381-390`). A selection
      that is too long gives `too-long` (`:398-401`).
   5. A selection becomes a highlight when the mouse button goes up, or on
      Enter (`point.ts:449-453`, `:477`). The page then clears its
      selection (`:418-426`). The capture handlers now only stop the
      pointer events, so the browser can select text in Point mode
      (`:454-461`). A click with a selection picks nothing (`:465-468`).
   6. A text mark uses the CSS Custom Highlight API in the system colours
      `Mark` and `MarkText` (`point.ts:337-340`). Without that API, the
      script paints at most 64 boxes for each mark, and its comment calls
      this a "shortcut" (`:308-309`). A mark finds its element again and
      draws nothing when the text at the offsets changed (`:254-326`).
   7. Point counts only when the frame on screen shows the version of the
      card: `pointReady = arrived && current?.rev === rev`
      (`src/components/app/AppMessage.tsx:194`). The Point button is off
      while it is false (`PageTools.tsx:252`). The hook drops a pick and
      sends empty marks while it is false (`:167-168`, `:185-188`).
   8. Two highlights in one element are two chips. Two element picks of one
      selector are one chip (`src/lib/pointed-chips.ts:35-40`). A highlight
      chip shows a highlighter icon. The chip list scrolls after 8 rem
      (`src/components/app/PointedChips.tsx:18`, `:21`, `:25`).
   9. The hint while Point is on: "Click a part of the page, or select
      text, to point at it. Press Esc to stop.", or "This selection is too
      long. Select a shorter passage." (`PageTools.tsx:342`,
      `en.json:8364-8365`). The old text is now only the tooltip of the
      Point button (`PageTools.tsx:252`, `en.json:8363`).
   10. The citation button for selected page text does not show while Point
       is on (`AppMessage.tsx:398`).
   11. The server takes `range`. A range pick needs clean text of 1 to
       1,000 code points. An element pick keeps 400 characters
       (`server/pointed.ts:12-24`). The prompt line of a range pick is
       `N. <tag> role R; selected text: T; selector: S; text offsets: a–b;
       version V`, inside the records block. The notes of the person stay
       outside it (`server/pointed.ts:47-58`). (Changed after v0.1.198,
       `3f823c0fb7`: the same list now also takes comments on files. The
       page pick schema is at `:14-26`, the page block at `:110-121`, and
       the line of a range pick at `:112`, at `741b0e8684` and at
       `551b3a887f`. See the section "Changes up to `551b3a887f`", item 3.)
   12. Tests: `shared/app-frame/point.test.ts:173` (a highlight as the
       pointer lifts), `server/routes/bot-messages-apps.test.ts:339`,
       `src/components/app/PageTools.test.ts:160`, and a new browser test
       `scripts/testing/page-point-highlight-ui.e2e.test.ts`. The browser
       test runs only with the pinned browser or `OMB_UI_E2E=1`
       (`:15-17`).
   - Problems of section 5:
     - "Busy" and races: item 7 fixes a race. A pick or a mark from a frame
       that still shows another version no longer counts.
     - "A feature added, then removed or reversed": `9275a9751` added a
       "Highlight selection" button, a count row and "Clear all".
       `c2367fd86` removed them two days later. The net has none of them.
       The page script still handles `<app>/highlight-selection`, but the
       window no longer sends it (`point.ts:484`).
     - "Tests that fail by chance": the new browser test drags the mouse
       and waits up to 10 to 30 s. The run skips it when the browser is not
       there.
     - Prompt size: 100 picks of 1,000 code points each can put about
       100,000 characters of page text in one message
       (`point.ts:25`, `:30`).
     - The highlight runs only on `mouseup` (`point.ts:451`). A touch
       selection may give no `mouseup` (section 9).

3. **The live folder timer runs only while a live page exists**
   (`af71d3169`). The 5-second timer starts once after a start, to list the
   live rows. It starts again when the server watches a new live row. It stops after a pass
   that leaves no live row (`server/chat-apps.ts:551-562`, `:569`, `:631`,
   `:635`). `close()` stops it for good (`:663-666`). The limits stay: 5 s,
   50 rows, a retry after 60 s (`:495-498`). (Changed in v0.1.201,
   `76bee28698`: the limits are at `chat-apps.ts:502-510`, with a grace of
   15 s and a wake retry of 5 minutes. A folder that keeps refusing is now
   shown on the card, and a size refusal wakes the bot. See the section
   "Changes up to `3597bf62b6`", items 3 and 4.)
   - Problems of section 5: "Memory and the number of processes": it fixes
     a timer that ran on a quiet server.

4. **The table helpers move, and the CSV export has its own escape**
   (`2f8dffd9b`). All table code except `parseTableFile` moves to
   `src/lib/table-helpers.ts`. So the first load of the app does not load
   Papa Parse. `tableCsv` no longer calls `Papa.unparse`. Its own `csvCell`
   puts `'` before a cell that looks like a formula, with the same pattern.
   It quotes a cell with `"`, `,`, CR or LF (`table-helpers.ts:53-64`).
   Search and sort are at `:41-51`. The file limits stay in
   `src/lib/table-data.ts:15-17`, and the 10 MiB limit is at
   `table-helpers.ts:1`.
   - Problems of section 5: none.

5. **The row of a Gmail draft comes first** (`778262b8f`). A message with
   `emailDraft` has the row kind `widget`, and `RichMessageRow` draws
   `EmailDraftCard` before all other cards, view-only in a room
   (`src/components/RichMessageRow.tsx:17`, `:27-28`). The card itself is
   not in this file.
   - Problems of section 5: none here.

6. **A legacy SSE endpoint must be on the origin of the server**
   (`eb5eabc5f`). `RemoteMcpClient` refuses an `endpoint` event on another
   origin with "invalid endpoint event". Before, each later POST went there
   with the configured headers of the server (`server/mcp-http.ts:387-391`).
   The remote connection of an MCP application uses this client, so the fix
   covers it (`server/mcp-app-connections.ts:151-163`).
   - Problems of section 5: it fixes "A secret or an access right in the
     wrong place".

### Commits that change a cited file, but not this feature

- `88bd43fbc`, `8f0a3e130` (the sign-in of an MCP server): `appsFor` is now
  at `server/mcp-registry.ts:437-439`. The file has 603 lines.
- `b8ccb0d30` (a "Composio Connect" card): `src/lib/hosted-mcp-apps.ts` has
  170 lines.
- `2f8dffd9b` and `6638665dc` (a "promotions" row):
  `src/components/settings/settings-index.ts` gets two lines. The scores
  are now at `:293-303`, and the search of other places at `:307-346`.
- `b9bc3f6b4` (SQLite limits): the SQLite settings of the messages are at
  `server/message-db.ts:51`, now with `busy_timeout = 5000`. `synchronous
  = NORMAL` stays. `05540c4eb` moves `workingGoalRunMessages` out, so
  `liveAppRows` is at `:673-675`.
- `d92aa550c` and `05f3a389a` (`server/drivers/chat-mcp-tools.ts`): the
  cancel rule of `0888baa43` is now at `:293-300`. `d92aa550c` also moves
  `startCheckTimeout` from `server/host/mcp-servers-host.ts` to
  `server/mcp-start-time.ts`.
- `server/request-auth.ts` (`4fbe7f544`, `778262b8f`), `server/store.ts`,
  `server/routes/threads.ts`, `server/drivers/codex.ts`,
  `server/system-prompt.ts` and `src/components/Sidebar.tsx` change for
  other features. The shortcut hint of New bot is now at
  `src/components/Sidebar.tsx:1167`.
- `1f228ab60`, `1f6f9703c`, `51519a4aa`, `4fff71001`, `2b5e4c66d` and
  `bf5351f81` build `shared/app-frame/app-host.html` again. Only the hash
  on line 1 and the short names in the bundle change. No source of the
  bundle changed. The phone tests compare that hash. Six commits of one
  release changed the file ("Tests that fail by chance").
- `1c472d59b` adds a "1 point" label that `c2367fd86` removes with the
  count row. `42287c2cb` and its revert `658ee0755` change nothing in the
  net.

## Changes up to `b73c43d5e` (v0.1.192)

This section covers the range `54a74441f..b73c43d5e`, which ends at the tag
of the release v0.1.192 (2026-12-01). Each line number in this section is
at `b73c43d5e`. It gives the net change of the range. The GitHub release
v0.1.192 (published 2026-12-02) has this line for these changes: "**The
server keeps less in memory** (its caches are now bounded) and reuses
database statements." `announcements/releases.json` at `b73c43d5e` has no
entry after v0.1.187.

No source file of the feature changed in the range: a `git diff --stat`
of `server/chat-apps.ts`, `server/chat-apps-mcp.ts`, `server/mcp-app-*.ts`,
`server/routes/chat-apps.ts`, `server/routes/bot-page-rpc.ts`,
`server/page-files.ts`, `server/drivers/agents-app-tools.ts`,
`server/tool-summary.ts`, `shared/app-frame/` and
`packages/phone-protocol/src/app.ts` is empty. The changes are in the page
store and in the message database. One reader read them.

### The changes

1. **The page store keeps the metadata of 64 pages in memory.**
   1. `AppDocs` has a new map `metaCache` from a document id to its
      manifest and its parsed data (`server/app-docs.ts:55-56`, `:62`).
   2. A new private function `readMeta` reads the manifest and the data
      file one time. A hit moves the entry to the end of the map. A new
      entry removes the oldest when the map has more than 64
      (`META_CACHE_MAX`, `:106-126`).
   3. `readFile` and `video` use only `readMeta` (`:129-139`). `read` uses
      it, and it still reads the HTML file at each call (`:168-177`).
   4. The store is keyed by content: the document id is the SHA-256 of the
      ids of the HTML and of the data (`:1-3`, `:150`). A document id
      always names the same manifest, so a kept entry cannot be wrong.
   5. The sweep removes the entry of a removed manifest. It clears the
      whole map when it removes a data file (`:191-192`).
   6. A removed entry costs one more read and parse of two small JSON
      files. The person sees no change.
   7. `read` gives the same `data` object to each caller (`:173`). It is not
      verified that no caller changes that object.
   8. Commit `09cc1bf48` (the broker hot paths and other speed work).
      Sections: 3.1, 3.3, 4.6. Problems of section 5: none. It answers
      no release line.
2. **The message database: a page cache and kept statements.**
   1. The connection now has `PRAGMA cache_size = -16384`, a page cache of
      16 MiB (`server/message-db.ts:51`). `synchronous = NORMAL` stays, so
      the fact of section 8 item 8 does not change.
   2. The statements of `appDocRefs` (`:666-669`) and `liveAppRows`
      (`:671-674`) now come from the statement cache `prepared`
      (`:162-170`). The SQL text is the same.
   3. Commits `173f6235e`, `665f06f63`. The full account is in
      [`threads.md`](threads.md), section "Changes up to `b73c43d5e`".
      Problems of section 5: none.
3. **Line moves.**
   - `server/app-docs.ts` has 228 lines (203 at `54a74441f` and at
     `42f86aefd`, because the file did not change between them). Lines
     1 to 54 did not move. Lines 59 to 100 are 4 lines lower. The
     temporary file and the rename of a write (`:96-98` before) are at
     `:100-102`. The whole write is at `:91-104`. The content id of
     `put` (`:120-124` before) is at `:146-150`. `put` is at `:141-166`.
   - `server/message-db.ts` has 984 lines. The pragmas are still at
     `:51`. `liveAppRows` is at `:671-674` (`:673-675` at `54a74441f`).
   - `server/index.ts` has 15,153 lines. Each line from 1408 on has a
     number that is 4 lower. Two cited lines of the section before
     moved. `:11922` (the published pages) is now `:11918`. `:12414` (the
     file routes of the chat apps and the local apps) is now `:12410`.
   - `server/request-auth.ts` got one line of comment at `:523-524`. Its
     cited lines (`:74-78`, `:410-420`, `:428-429`) did not move.

## Changes up to `26a102f16` (v0.1.194, v0.1.195)

This section covers the range `eb9059671..26a102f16`. It ends at the tag
of the release v0.1.195 (2026-12-05). The release v0.1.194 (2026-12-04) is
in the range too. Each line number in this section is at `26a102f16`. One
reader read the two commits of this feature completely. It also read the
change of other commits to each backend file that this file cites.

The span `b73c43d5e..eb9059671` is not read for this file. Some line moves
below come from that span, and the section says so where it knows.

No source file of the core of the feature changed in the range. A
`git diff --stat` of `server/chat-apps.ts`, `server/chat-apps-mcp.ts`,
`server/mcp-app-*.ts`, `server/routes/chat-apps.ts`,
`server/routes/bot-page-rpc.ts`, `server/page-files.ts`,
`server/app-docs.ts`, `server/pages/`, `server/drivers/agents-app-tools.ts`,
`server/drivers/agents-pages-tools.ts`, `server/tool-summary.ts` and
`packages/phone-protocol/src/app.ts` is empty. The changes are in the frame
helper, the JSX page, a new caller of the page card, and the MCP proxies.

### The changes

1. **A page sent again on Windows gets no second card** (`8e8a96ea8e`,
   2026-12-04). The release note of v0.1.194 says: "Moving a Bot again no
   longer adds a copy".
   1. The move from the other bot product brings its pages
      (`ea6a3fee34`, `server/grok-assets.ts`, new in the range, 74 lines).
      It writes each page as a folder page in the bot's own folder
      (`:60-66`). Then it shows the folder with `show_html`, `path` and
      `live: true` in one thread of the bot (`:50`, `:72`).
   2. Before it makes a card, it looks for a card of the same folder. It
      reads each app row of the thread and compares the stored folder of
      its document with the page folder (`:69-71`).
   3. The card stores its folder from the async `realpath`
      (`server/pages/bundle.ts:88`). That form expands the 8.3 short names
      of Windows. The JS `realpathSync` does not. So the compare failed on
      Windows, and a page sent again got a second card.
   4. The fix uses `realpathSync.native` for the compare (`:69`). The
      comment says: "The card stores its folder as the async (native)
      realpath, which expands Windows 8.3 short names; the JS realpathSync
      does not, so compare in the same native form or a re-sent page gets
      a second card." (`:67-68`).
   5. The commit message says that `setup-import.test.ts` failed on each
      Windows shard of CI since #6845.
   6. A write goes only where its folder still resolves inside the bot's
      own folder (`:23-31`). The check uses `realpathSync` on both sides,
      so it compares one form with the same form.
   7. Problems of section 5: "The same work done or delivered two times,
      or lost", "Process control on Windows" and "Tests that fail by
      chance, and a red main branch".
   8. The same commit fixes a clippy lint in the relay
      (`relay/rust/src/metrics.rs:382-388`). It is not a fact of this file.
2. **A folder page whose React file is beside its `index.html`**
   (`9968086e66`, 2026-11-19, merged in the range).
   1. `jsxFolderPageHtml` makes the shell of such a page
      (`shared/app-frame/jsx-page.ts:282-288`). The shell fetches the file
      from the page's own folder and runs it in the frame. So a live folder
      page draws again when the file changes.
   2. When the fetch fails, the page shows "This page's file, <file>,
      couldn't be read." (`:284`).
   3. Its only caller at `26a102f16` is the move of pages
      (`server/grok-assets.ts:63`).
3. **Each bot page gets a base style** (`df39452596`, `0a740115c9`). The
   release note of v0.1.194 says: "bot pages look crisper by default".
   1. The theme style of the helper adds two rules with zero specificity
      (`shared/app-frame/helper.ts:40-41`). `:where(html)` smooths the font.
      `:where(body)` sets the sans font, a line height of 1.385 and the text
      colour. Any rule of the page wins over them (comment `:1-2`).
   2. The body rule of the JSX page keeps only `line-height:inherit` and
      the background (`shared/app-frame/jsx-page.ts:246`). The font and the
      colour now come from the helper.
4. **MCP tool search on every engine** (`dfd5e0fe70`). The release note of
   v0.1.195 says: "Tool search on every engine except Antigravity and other
   ACP engines". The rule for app-only tools stays on each path:
   1. The gate can now serve its own tool search for a command server
      (`OMB_GATE_SEARCH`, `server/mcp-gate.ts:51-53`). It drops app-only
      tools from the list (`:443-452`) before it builds the search catalog
      (`:463-468`). It refuses a call to an app-only tool before the search
      code runs, also through `call_tool` (`:362-364`, before `:369`).
   2. The remote proxy reads its catalog through `upstream("tools/list")`
      (`server/mcp-remote-proxy.ts:225-231`). That call already drops
      app-only tools (`:210-218`). A call to an app-only tool gets the
      refusal (`:209`).
   3. The chat runtime lists only tools that the model may see
      (`server/drivers/chat-mcp-tools.ts:368`). A call through its search
      runs the real tool (`:922-923`). The observer then gets the real
      tool name (`:840`).
   4. This is read from the code, and it was not run.
5. **More MCP servers for one bot** (`b13a408317`). The release note of
   v0.1.195 says: "A bot can use up to 100 MCP servers, up from 20 per
   bot."
   1. The per-bot limit of 20 is gone. The only limit is 100 servers in
      all (`server/mcp-registry.ts:117`).
   2. The chat runtime starts at most 8 configured servers at a time,
      first those that the turn waits for (`CONFIGURED_STARTS_AT_ONCE`,
      `server/drivers/chat-mcp-tools.ts:88`, `:742-744`).
   3. The app connections still have their own limit of 6
      (`server/mcp-app-connections.ts:16`, not changed in the range). So
      more servers can have apps than the pool keeps open.
6. **The settings index has a generated copy for the server.**
   1. `shared/settings-places.ts` (125 lines) is written by a script from
      the index of Settings and the English text (`:1`). A bot reads it to
      name a place in Settings.
   2. The range adds or renames these places: the AI keys (with MiniMax),
      the MCP link of the reference, Privacy, Off the grid, the daily
      check-in, the office network, Notifications, video and the chat text
      size.
   3. `6201bc8d27` ("Fix main") added a place that the index did not have.
      A test refused a line that named it.
   4. The search of 3.13 reads `src/components/settings/settings-index.ts`,
      which this update did not read.
7. **Line moves.**
   - `shared/app-frame/helper.ts` has one more line at the top and two at
     `:40-41`. `window.<app>` (`:4`) is `:5`, and `:19` is `:20`. The
     selection and heading lines `:44-51` are `:47-54`. The room checks
     `:305-306` and `:314-315` are `:308-309` and `:317-318`.
   - `server/drivers/chat-mcp-tools.ts` has 1,000 lines. The observer
     import `:20` is `:19`. The `initialize` cancel rule (`:287-294` at
     `238f2c67e`) is `:306-313`, with the comment at `:307`. The tool list
     with the observer (`:299-321` at `42f86aefd`) is `:346-368`. The
     observer map is `:512`, and `new AppObserver` is `:549`. The
     `returned` call is `:840`.
   - `server/mcp-http.ts`: `sameRemoteServerKey` is new at `:77-83`. The
     abort listener for a method that is not `initialize` (`:264`) is
     `:272`. The request body `:262-266` is `:270-274`. The check of an
     SSE endpoint on another origin (`:387-391` at `54a74441f`) is
     `:395-399`. `REMOTE_MCP_STARTUP_MS` stays at `:41`.
   - `server/mcp-registry.ts`: `apps?: false` stays at `:30-31` and
     `:69-70`. `appsFor` (`:426-429` at `238f2c67e`, `:440-442` at
     `eb9059671`) is `:420-422`.
   - `server/request-auth.ts`: the rule of the app routes for a `client`
     session (`:428-429` at `238f2c67e`) is `:459-460`. `ownerOrAdmin`
     (`:74-78` at `238f2c67e`) is `:81-85`. Part of each move comes from
     the span that is not read.
   - `server/drivers/codex.ts`: the app approval form (`:732`) is `:730`,
     and its text (`:847`) is `:845`.
   - `server/index.ts`: the published pages (`:11918` at `b73c43d5e`) are
     at `:11915`. The file routes of the chat apps (`:12410` at
     `b73c43d5e`) are at `:12407`. That line now runs the routes of the
     office network first.
   - `server/message-db.ts`: the pragmas are at `:53`, `appDocRefs` at
     `:674` and `liveAppRows` at `:680`. These moves come from the span
     `b73c43d5e..eb9059671`, which is not read. The range itself changes
     only a sort order at `:907` and `:910`.

Problems of section 5 of the range: "The same work done or delivered two
times, or lost", "Process control on Windows" and "Tests that fail by
chance, and a red main branch" (item 1).

### Commits that change a cited file, but not this feature

- `26f673797c` (owned): the Library route on a side branch. Main already
  had it, and the net change is none. It belongs to
  [`bot-settings-ui.md`](bot-settings-ui.md).
- `6315200f50`: the notice of the tool limit waits for a call to a tool
  that the limit left out (`server/drivers/chat-mcp-tools.ts`).
- `6d3cc08439`, `d860cd7ece`, `29c1044b86`: other changes to
  `server/drivers/codex.ts`. `b13a408317` moves the own MCP servers of a
  Codex bot to the thread config. The app approval path does not change.
- `511f982d56`, `1cd841ae0e`, `0f1f051311`: the broker and the office
  network in `server/bot-box/box.ts`.
- `c2145a5773`: a stable sort in `server/message-db.ts`.
- `f14e7def1e` and `a4f3367465` build `shared/app-frame/app-host.html`
  again. Both commits also change `packages/phone-protocol/src/wire.ts`,
  an input of that bundle. So they are not clearly a rebuild with no
  source change (section 9).

## 2. Files read completely

All paths are in the reference project. "spec" is
`docs/superpowers/specs/2026-10-14-chat-apps-design.md`.

### 2.1 By group

**Spec and wire types**

| File | Lines |
|---|---|
| `docs/superpowers/specs/2026-10-14-chat-apps-design.md` | 817 |
| `docs/verification/rich-tables.md` | 52 |
| `docs/verification/chat-polish.md` | 74 |
| `packages/phone-protocol/src/app.ts` | 570 |
| `packages/phone-protocol/src/app-rpc.ts` | 39 |
| `shared/app-samples.ts` | 139 |
| `shared/app.test.ts` | 190 |
| `apps/docs/content/docs/changelog/index.mdx` | 15 |

**Server: bot pages**

| File | Lines |
|---|---|
| `server/chat-apps.ts` | 659 |
| `server/chat-apps.test.ts` | 886 |
| `server/chat-apps.e2e.test.ts` | 102 |
| `server/routes/chat-apps.ts` | 175 |
| `server/routes/chat-apps.test.ts` | 284 |
| `server/routes/bot-page-rpc.ts` | 141 |
| `server/routes/bot-page-rpc.test.ts` | 238 |
| `server/routes/bot-messages-apps.test.ts` | 394 |
| `server/chat-pages.e2e.test.ts` | 140 |
| `server/open-page.ts` | 31 |
| `server/drivers/agents-app-tools.ts` | 23 |

Ranges: `server/drivers/chat-mcp-tools.ts` (953) 1-30, 285-330, 540-600,
780-790, 855-872. `server/index.ts` (15217) 239, 468, 471, 7778-7792,
9668-9674, 11900-11910, 11940-11951, 12190-12204, 12442, 12715-12730,
12835-12880. `server/message-db.ts` (1000) 23-24, 40-170, 195-237,
414-476, 670-690. `server/system-prompt.ts` (349) 81, 86-112, 305-316.
`server/store.ts` 1133-1150, 1234-1248. `server/app-docs.ts` (203) 1-12,
85-150. `server/drivers/agents-call-cards.ts` (91) 1-70.
`packages/phone-protocol/src/agents-tool-names.ts` 1-75.

**Server: MCP applications**

| File | Lines |
|---|---|
| `server/chat-apps-mcp.ts` | 501 |
| `server/chat-apps-mcp.test.ts` | 517 |
| `server/chat-apps-mcp.e2e.test.ts` | 116 |
| `server/mcp-app-observer.ts` | 241 |
| `server/mcp-app-observer.test.ts` | 359 |
| `server/mcp-app-catalog.ts` | 163 |
| `server/mcp-app-connections.ts` | 334 |
| `server/mcp-app-connections-box.test.ts` | 113 |
| `server/mcp-app-mounts.test.ts` | 152 |
| `server/mcp-app-cancellation.test.ts` | 197 |
| `server/host/mcp-servers-host.ts` | 261 |
| `server/drivers/codex-app-approval.ts` | 99 |
| `server/testing/fake-stdio-app-server.ts` | 128 |

Ranges: `server/mcp-registry.ts` (592) 25-90, 158-170, 230-240, 262-272,
360-372, 402-432, 500-540. `server/drivers/codex.ts` 725-750, 840-850.

**Shared frame core**

| File | Lines |
|---|---|
| `shared/app-frame/bridge.ts` | 529 |
| `shared/app-frame/bridge.test.ts` | 580 |
| `shared/app-frame/bridge-sdk.test.ts` | 141 |
| `shared/app-frame/csp.ts` | 148 |
| `shared/app-frame/csp.test.ts` | 151 |
| `shared/app-frame/document.ts` | 116 |
| `shared/app-frame/document.test.ts` | 121 |
| `shared/app-frame/helper.ts` | 353 |
| `shared/app-frame/helper.test.ts` | 374 |
| `shared/app-frame/host-page.ts` | 235 |
| `shared/app-frame/host-page.test.ts` | 166 |
| `shared/app-frame/app-host.html` | 10 |
| `shared/app-frame/heading.test.ts` | 147 |
| `shared/app-frame/jsx-page.ts` (role only) | 294 |
| `shared/app-frame/point.ts` (role only) | 293 |

**Desktop UI of the frames**

| File | Lines |
|---|---|
| `src/components/app/app-api.ts` | 144 |
| `src/components/app/app-blocked.ts`, `app-blocked.test.ts` | 17, 41 |
| `src/components/app/app-frame-host.ts`, `app-frame-host.test.ts` | 296, 378 |
| `src/components/app/app-host-context.ts`, `app-host-context.test.ts` | 128, 51 |
| `src/components/app/app-pool.ts`, `app-pool.test.ts` | 185, 191 |
| `src/components/app/AppChrome.tsx` | 202 |
| `src/components/app/AppFrame.tsx` | 134 |
| `src/components/app/AppMessage.tsx`, `AppMessage.test.ts`, `AppMessage.compact.test.ts` | 407, 372, 339 |
| `src/components/app/PageTools.tsx`, `PageTools.test.ts` | 377, 307 |
| `src/components/app/PointedChips.tsx` | 55 |
| `src/components/app/SaveAsApp.tsx`, `SaveAsApp.test.ts` | 53, 108 |
| `src/components/McpAppsSwitch.tsx`, `McpAppsSwitch.test.ts` | 39, 67 |
| `src/lib/hosted-mcp-apps.ts`, `hosted-mcp-apps.test.ts` | 160, 69 |
| `scripts/smoke-app-frames.mjs` | 387 |

Ranges: `src/locales/en.json` 7405-7409, 8136-8164, 8203-8246, 9922-9929.
`src/components/RichMessageRow.tsx` was read completely by the next group.

**Tables and chat polish**

| File | Lines |
|---|---|
| `src/components/RichTable.tsx`, `RichTable.test.ts`, `RichTable.fit.test.ts` | 225, 97, 117 |
| `src/components/MarkdownTable.tsx` | 44 |
| `src/components/TableFilePreview.tsx` | 100 |
| `src/components/HtmlFilePreview.tsx`, `.test.ts`, `.dom.test.ts` | 197, 102, 59 |
| `src/components/RichMessageRow.tsx` | 74 |
| `src/lib/table-data.ts`, `src/lib/table-fit.ts`, `src/lib/table-file.worker.ts` | 82, 31, 6 (`table-data.ts` has 36 at `54a74441f`, and the new `src/lib/table-helpers.ts` has 64) |
| `scripts/verify-rich-tables.ts` | 51 |
| `scripts/testing/check-rich-tables.mjs` | 107 |
| `scripts/testing/rich-table-composer-ui.e2e.test.ts` | 105 |
| `src/components/ShortcutHint.tsx`, `ShortcutHint.test.ts` | 12, 27 |
| `src/components/SettingsPrimitives.tsx` | 380 |
| `src/components/ToolActivity.tsx` | 82 |
| `server/tool-summary.ts` | 122 |
| `scripts/verify-chat-polish.ts` | 53 |

Ranges: `src/lib/copy-text.ts` (156) 3-9, 63, 74-143.
`src/lib/table-data.test.ts` 25-50. `src/components/AttachmentPreview.tsx`
224-249. `src/lib/keyboard-shortcuts.ts` (278) 1-60, 100-120, 245-278.
`src/components/settings/settings-index.ts` (344) 160-200, 265-344.
`src/components/settings/SettingsNav.tsx` (381) 150-381.
`src/components/settings/SettingsWindow.tsx` (219) 60-140.
`server/host/message-pages.ts` 8, 20-34. `server/routes/threads.ts` 190-215.
`server/tool-summary.test.ts` 15-66. `electron/save-file.mjs` 185, 190-229.
`src/locales/en.json` 116-174, 1033-1045, 1082, 1324-1329, 11427-11453.

Line counts at `54a74441f` (changed in v0.1.190): `server/chat-apps.ts` 672,
`server/chat-apps.test.ts` 932, `server/routes/bot-messages-apps.test.ts`
419, `shared/app-frame/point.ts` 487, `src/components/app/AppMessage.tsx`
410, `PageTools.tsx` 409, `PageTools.test.ts` 389, `PointedChips.tsx` 56,
`app-api.ts` 146, `src/lib/hosted-mcp-apps.ts` 170, its test 78,
`src/components/RichMessageRow.tsx` 77, `server/mcp-registry.ts` 603 and
`server/drivers/chat-mcp-tools.ts` 991. `src/lib/table-data.ts` has 36
lines, and the new `src/lib/table-helpers.ts` has 64.

### 2.2 Checks of the verifier and the main session

The verifier opened the cited lines of each key claim. Its result:

- **Partly right, now correct in this file:**
  1. The rpc route takes only the four MCP methods, and any other method
     gets 400. This is true only for an MCP row. For a bot page the same
     route also takes the six page methods, and any other method gets 404
     "That app has no server to call." (`server/routes/chat-apps.ts:121-123,
     141-165`).
  2. An app's change runs only at Full access. Two more kinds of tool run at
     any level: a read-only tool, and an app-only tool that is not marked
     destructive (`server/chat-apps-mcp.ts:333-336`).
  3. The full-screen view came from `371854811`. That commit added a pane
     beside the chat, and `9c701e24b` removed it the next day. The full
     screen of today comes from `9c701e24b`.
  4. The catalog file name is set at `server/chat-apps-mcp.ts:134`, not in
     `mcp-app-catalog.ts`.
  5. The throttle of 10 minutes is only for automatic probes. A change to a
     remote server queues a probe with no throttle
     (`chat-apps-mcp.ts:412-417, 433-435`).
- **Spec against code:** the cap of domains is 64, not 16 (`csp.ts:63`).
  `ui/message` from a bot page fills the message box and does not send.
  Apps show in rooms, view-only. The spec has an Allow bar in its Decision
  10 (spec:72-73) and says there is none in spec:312-316 and spec:482. The
  code has none.
- **The main session read again:** `shared/app-frame/csp.ts:11-25`,
  `app-frame-host.ts:5-7`, `chat-apps-mcp.ts:218-256, 331-337`,
  `mcp-app-connections.ts:239-243, 251, 292`, `app-pool.ts:5-11`,
  `AppMessage.tsx:205-210`, `table-data.ts:3-6, 77-82`,
  `HtmlFilePreview.tsx:14, 196`, `chat-apps.ts:411-417, 445-457`,
  `routes/chat-apps.ts:86-98, 111-140`, `mcp-app-catalog.ts:43-52`,
  `mcp-app-observer.ts:1-4, 233-239`, `index.ts:12855`,
  `app-docs.ts:11-12, 93-99`, `bridge.ts:22-40`, `server/page-files.ts:1-27,
  91-142` and `server/request-auth.ts:410-420`. All agree with this file.

## 3. How it works

### 3.1 A bot shows a page (`show_html`)

1. The model has one page tool, `show_html`, on the bot's own "agents" MCP
   server (`server/drivers/agents-app-tools.ts:3-21`). The input schema has
   `html`, `jsx`, `path`, `title`, `height`, `fallback_text`, `frameless`,
   `live`, `uses` and `app_id`, and refuses other keys (`:6-21`). The
   description gives the model these rules (`:5`):
   - no network requests, storage, popups or form posts.
   - scripts only from three CDNs and Google Fonts.
   - at most 256 KB. (Changed in v0.1.201, `76bee28698`: "html or jsx at
     most 256 KB, a folder's index.html 2 MB". See the section "Changes up
     to `3597bf62b6`", item 1.5.)
   - "Call again with its app_id to replace it".
   - "Never put secrets in it".
   - "In rooms everyone sees it, view-only".

   (Changed after v0.1.198, `442707e6ad` and `7d66156ff2`: the text now
   opens with a "Use for" cue that a prompt part repeats on each turn. The
   words "plain data in a markdown table" are gone. The rules above stay.
   See the section "Changes up to `741b0e8684`", items 1 and 2.)
2. The agents proxy parses the input (`parseShowHtmlInput`). On an error it
   gives the error text to the model as an error result
   (`server/drivers/agents-call-cards.ts:17-20, 36`). Else it posts
   `{tool, html|jsx|path, title, height, fallback_text, frameless, live,
   uses}` to `POST /api/internal/options-card` with the token of the turn
   (`:25-35`).
3. The server checks the internal capability of the turn. No capability
   gives 401. The bot must exist (`server/index.ts:12720-12728`). The
   conversation of the turn must belong to the sender, else 403 "source
   conversation does not belong to sender" (`:12846-12848`). The conversation
   comes from the capability, not from the input of the model (`:12851-12856`).
   For a conversation that a Cloud guest drives, the server forces
   `frameless: false` (`:12855`).
4. `createAgentCard` sends `show_html` to `createAppCard`
   (`server/chat-apps.ts:106-130`). The limits
   (`packages/phone-protocol/src/app.ts`):
   - exactly one of `html`, `jsx` or `path`, else "Send one of html, jsx or
     path." (`:311`).
   - `html` or `jsx` at most 256 KiB of UTF-8 after trim (`:12, :293-295`).
   - a fragment with no `<html` or `<body` tag is wrapped in a whole
     document with `<meta charset="utf-8">` (`:283-286`).
   - `jsx` needs `export default` (`:305`) and must compile, else the error
     has its line: "jsx: line 2: Unexpected token. Fix it and send the whole
     file again." (`chat-pages.e2e.test.ts:83, 89`).
   - `path` at most 4,096 characters (`:314`). It must be a folder with an
     `index.html` inside the bot's own folders: outside gives 403, missing
     gives 404, no `index.html` gives 400 (`chat-apps.ts:69, 81-90`).
     (Changed in v0.1.201, `76bee28698`: the index.html of a folder can be
     2 MiB, not 256 KiB, at `chat-apps.ts:71-97`. See the section "Changes
     up to `3597bf62b6`", item 1.)
     Hidden files (`.env`, `.git/`) and unknown types are left out with a
     note (`chat-apps.test.ts:283-299`).
   - `title` one line, 1 to 80 characters (`app.ts:325-330`).
   - `height` is clamped to 80..720 and rounded, not refused
     (`:460-462`).
   - `fallback_text` at most 1,500 characters (`:464-468`).
   - `live` only with `path` (`:341`).
   - `uses`: `data`, `state` and connector tools. At most 8 apps or servers
     and 24 tools. No `*`, no `composio`, no tool that ends in
     `_MANAGE_CONNECTIONS` or `_WAIT_FOR_CONNECTIONS` (`:355-362, 390,
     404-405`).
5. The server removes secrets from the HTML, the title and the fallback text
   with `redactSecretsInText`. The result says `masked` when it changed
   something (`chat-apps.ts:45-49, 101-102, 154`).
6. The server stores the page in AppDocs, a store keyed by content (the
   SHA-256 of the HTML and its data) under `<DATA_DIR>/app-docs`
   (`chat-apps.ts:92-96, 513`, `server/app-docs.ts:120-124`). It writes a
   temporary file with mode 0600 and renames it (`app-docs.ts:96-98`). The
   store has a ceiling of 512 MiB (`:11`). When the store refuses, the row
   is still written with `doc: ""` and `blocked: "too-large"`
   (`chat-apps.ts:144, 150`).
7. The server appends the row: role bot, kind `app`, text = the fallback
   text, and `app` = `{v: 1, source: "html", title, doc, rev: 0, bytes,
   height?, border, live?, network}` (`chat-apps.ts:142-152`). The fallback
   text is the given `fallback_text`, or `[App] <title>` and up to 600
   characters of the visible text (`app.ts:523-528`).
8. The route answers 201 `{messageId, masked?, leftOut?}`
   (`index.ts:12857-12858`). The tool result is: `Shown as app <id>. To
   change it, call show_html again with app_id "<id>".`
   (`agents-call-cards.ts:43`).

### 3.2 A bot replaces a page, and the versions

1. A `show_html` call with `app_id` is the "update" form. The old tool name
   `update_html` is now only an alias for it, for an engine session, a saved
   skill or a memory that still uses the old name
   (`packages/phone-protocol/src/agents-tool-names.ts:27, 34-35, 63`).
   Without `app_id`, the alias gets an empty id, so it refuses instead of
   making a new page (`:42-43`).
2. `app_id` must match `^[\w-]{1,128}$` (`app.ts:475`).
3. The row must be in this conversation and, when it has `from`, belong to
   this bot. Else 404 "No page with that id in this conversation."
   (`chat-apps.ts:23, 156-157`). An MCP row gives 409 (`:158`).
4. `replacePage` (`chat-apps.ts:166-199`):
   - when the new call does not name `uses`, the old `uses` and connectors
     stay (`:170-172`).
   - the same document and title change nothing (`:178-182`).
   - else it drops `context`, `blocked`, `format` and `live`, puts the old
     document id into `history`, keeps the last 9 (`APP_PAGE_VERSIONS - 1`,
     `app.ts:68`) and adds 1 to `rev` (`:184-190`).
   - it patches the same row: the same message id (`:198`).
5. The tool result is `Updated app <id>.` (`agents-call-cards.ts:40-44`).
6. The window fetches an old version with `?rev=N`. A version that is no
   longer kept gives 404 `serverError.page.versionGone`
   (`routes/chat-apps.ts:82-83, 105`, `chat-apps.ts:209-215`).
7. Edge case: a deleted row gives 404 to the model as an error result
   (`chat-apps.e2e.test.ts:50`).

### 3.3 The server builds the frame document

1. The window asks `GET /api/threads/:t/messages/:m/app[?rev=N]`
   (`routes/chat-apps.ts:61`). The route refuses:
   - an unknown conversation, with 404, before the store can make it
     (`:77-78`).
   - a viewer who cannot see the conversation, with 404 (`:79-80`).
   - a row that is not an app row, with 404 "no app on that message" (`:81`).
   - a `rev` that is not 1 to 6 digits, with 400 (`:82-83`).
   - a document that is not stored, with 404 "This app's page is not stored
     on this computer." (`:105`).
2. The answer has `cache-control: private, no-store`, because `can` and
   `blocked` change (`:106-107`).
3. `buildSrcdoc` writes, in this order (`shared/app-frame/document.ts:33-40`):
   1. `<!DOCTYPE html><meta http-equiv="Content-Security-Policy"
      content="...">`, with the policy escaped (`:10-14`).
   2. a `<base href>` for a folder page only.
   3. for a bot page only: the theme style, the helper (or the room helper)
      and the Point script (`:36-37`).
   4. the content, after it removes a leading BOM, white space, comments,
      `<?...>`, `<!...>` and the page's own doctype (`:16-31`). No byte of
      the page comes before the CSP tag.
4. The CSP of a bot page (`shared/app-frame/csp.ts:11-25`):
   - `default-src 'none'`.
   - Scripts with `'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'` from
     `cdnjs.cloudflare.com`, `cdn.jsdelivr.net` and `unpkg.com`.
   - Styles also from `fonts.googleapis.com`. Fonts also from
     `fonts.gstatic.com`.
   - Images from `data:`, `blob:` and the CDNs.
   - `connect-src` only the three CDNs. `worker-src blob:`.
   - `frame-src`, `object-src`, `base-uri`, `form-action` and
     `manifest-src` are `'none'`.
   - Images from other hosts are refused, so a page cannot load a tracking
     pixel (`:2-3`).
5. A folder page adds its files folder to the source lists and to
   `connect-src`, sets `base-uri` to that folder, and allows
   `https://extensions.duckdb.org` in `connect-src` (`csp.ts:46-57`). The
   folder URL is `/api/page-files/<token>/`. The token is 32 random bytes
   (43 characters), one for each viewer and document, kept in memory, at
   most 5,000, and forgotten after a day unused (`server/page-files.ts:1-12,
   25-27, 133-142`). The route answers before the sign-in gate, so the token
   is its whole authority. It answers only while the viewer can still see
   the conversation and the document is the current version or a kept one
   (`page-files.ts:1-7`, `chat-apps.ts:543-546`).
6. The CSP of an MCP application (`csp.ts:121-139`) uses the domains that
   the server declares in `_meta.ui.csp`, after a filter (`:82-119`):
   - only `https://host[:port]`, or `wss://` in the connect list. An entry
     with a path, query, fragment, user, quote, semicolon, comma, backslash
     or space is refused.
   - `*.` only as the leftmost label, with at least two labels after it, so
     `*.com` and `*` are refused.
   - `http://localhost` and `http://127.0.0.1` only when the MCP server is a
     command or a loopback server (`:93-96`).
   - at most 64 domains in each list (`:63`). The rest go to
     `network.refused`, cut to 120 characters (`:64, 115`).
   - `frameDomains` and `baseUriDomains` are ignored (`:4-5`).
   - `connect-src 'none'` when the connect list is empty, no `'self'`,
     because the origin is opaque (`:121, 132`).
7. `can` (what the frame may ask) is `BOT_HTML_CAN` for a bot page: no
   server tools or resources, but messages, links and model context
   (`document.ts:55`). Declared `uses` add `data`, `state` and `connectors`
   (`:81-86`). In a room it is `ROOM_CAN` (section 3.9). For an MCP row,
   `access()` computes it each time (section 3.7).

### 3.4 The window shows the frame

1. `RichMessageRow` draws `AppMessage` for a message of kind `app`
   (`src/components/RichMessageRow.tsx:34-35`, now `:37-38`, changed in v0.1.190). A row with no valid payload
   shows its text (`AppMessage.tsx:82-86`).
2. Only the newest 20 app rows of a conversation mount by themselves. An
   older row shows "Open app" (`app-pool.ts:10`, `AppMessage.tsx:59-70`,
   `AppChrome.tsx:190`).
3. An `IntersectionObserver` with a margin of 300 px asks the pool for a
   slot when the row comes into view (`app-pool.ts:158-166`).
4. The pool has 3 live frames for each window (`app-pool.ts:5-11`). When it
   is full, it tears down the frame that left the view longest ago, or else
   the visible frame that came into view first (`:41-52`). The new frame
   waits until that teardown ends. A frame that is in teardown still holds
   its slot (`:37-38, 54-74`).
5. With a slot, the row fetches the document with `?origin=<window
   origin>` (`src/components/app/app-api.ts:42-53`). A document younger
   than 60 s is used again, except on Reload (`AppMessage.tsx:25, 150-152`).
   Error paths:
   - no answer: the strip "Reconnect to use this app" and "Try again"
     (`AppMessage.tsx:243-246`).
   - a server error: the server's sentence, state "unavailable"
     (`:246, 257`).
   - a body with no `srcdoc` string or no `can`: "The app's page did not
     arrive whole." (`app-api.ts:46`).
6. `mountAppFrame` makes the iframe with `sandbox="allow-scripts
   allow-forms"`, `referrerpolicy="no-referrer"` and no `allow` attribute
   (`app-frame-host.ts:174-190`). It adds the `message` listener first and
   sets `srcdoc` after it (`:240-243`). The frame origin is `"null"`
   (`scripts/smoke-app-frames.mjs:302`).
7. The height starts at the cached height of this version, else the
   `height` of the payload, else 520 px for a page or 160 px for an MCP
   application (`AppMessage.tsx:110-111`, `PageTools.tsx:27`,
   `bridge.ts:25`). A size report is clamped to 48 px .. the maximum. The
   maximum is min(720, 70% of the window height) (`app-host-context.ts:96-99`).
   A page is capped at 560 px (`PageTools.tsx:27`).
8. Teardown: the host sends `ui/resource-teardown` and waits at most 1 s for
   the answer (`bridge.ts:29, 504-520`). When a row unmounts, the frame
   moves to a hidden, inert parking element and the teardown runs there
   (`app-frame-host.ts:269-293`). A new version of a page tears down the old
   frame first, and the new frame keeps the height (`AppMessage.tsx:155-156,
   179-182`).
9. Edge cases: the pool has no time limit of its own. A teardown that never
   ends would keep its slot, but the bridge ends each teardown after 1 s
   (`app-pool.ts:68-72`, `app-frame-host.test.ts:275-288`). There is no load
   time limit and no fetch time limit for a document (section 9). The
   full-screen frame is mounted outside the pool (`PageTools.tsx:369-372`,
   now `:401-404`, changed in v0.1.190).

### 3.5 The bridge: the handshake and the methods

1. The bridge drops a message, with no answer, when (`bridge.ts:136-150,
   479-481`):
   - `event.source` is not the frame's own window. This is the only origin
     check. It compares windows, not origin strings.
   - it is not JSON-RPC 2.0, or it is a batch.
   - it is larger than 1,000,000 bytes of UTF-8.
   - the method or a string id is longer than 200 characters.
2. The frame sends `ui/initialize`. The host answers with
   `protocolVersion: "2026-01-26"`, `hostInfo {name: "<app>", version}`,
   `hostCapabilities` and `hostContext` (`bridge.ts:381-389`). The host
   context has the theme, about 70 style variables with resolved values,
   `displayMode: "inline"`, the size, the locale, the time zone, the
   platform, the device capabilities and the user agent `<app>/<version>`.
   It has no token and no user id (`app-host-context.ts:114-128`).
3. Until the frame sends `ui/notifications/initialized`, the host answers
   no other request, not even with an error (`bridge.ts:390-391`). After
   it, an MCP application gets `tool-input` and then `tool-result`, one time
   each (`:328-333`).
4. The methods that the host answers (`bridge.ts:381-444`):
   - `ping` gives `{}`.
   - `ui/request-display-mode` always gives `{mode: "inline"}`.
   - `ui/open-link`: needs `can.openLinks` and engagement, only `http:` or
     `https:`, no user name or password, at most 2,048 characters, 1 each
     2 s (`:397-409, 175-182, 37`).
   - `ui/message`: needs `can.message` and engagement, text only, role
     `user`, 1 to 4,000 characters. At most 1 each 3 s and 10 each 10 minutes
     (`:410-423, 36`). A waiting model context goes first (`:417`).
   - `ui/update-model-context`: needs `can.modelContext`, no engagement.
     The latest wins, at most one each second (`:424-439, 32`).
   - `tools/call`, `tools/list`, `resources/read`, `resources/list`: only
     for an MCP application, and only when `can` allows (`:341-357`).
   - `<app>/data/query`, `<app>/state/get|set|keys`,
     `<app>/connectors/call|list`: only for a bot page that declared them
     (`:362-378`).
   - server calls and page calls share one limit: 10 each 10 s and 120 each
     10 minutes (`:38, 349, 371`).
5. Any other method gets -32601 "Method not found", for example
   `ui/download-file`, `sampling/createMessage` and `prompts/list`
   (`bridge.test.ts:166-173`). Unknown notifications are dropped
   (`bridge.ts:470-471`). Logs from the frame are kept up to 50 each minute
   (`:33, 464-466`).
6. Engagement on the desktop: focus came into the frame while the pointer
   was over it or within 40 px of it, or a Tab press came within 1 s, and
   the window has focus. A frame that takes focus by itself is not engaged
   (`app-frame-host.ts:11-14, 29-89`, `smoke-app-frames.mjs:374-377`). On a
   phone: a touch within 10 s (`bridge.ts:31`, `host-page.ts:182`).
7. Side channels beside the bridge: text selection
   (`<app>/notifications/selection`, at most 12,001 characters), the page
   heading (`<app>/notifications/heading`) and the Point messages
   (`helper.ts:44-51`, `point.ts:15-18`). The host reads them only from the
   frame's own window (`app-frame-host.ts:222`, `point.ts:76-79`). (changed in v0.1.190:
   Point now has five messages, `point.ts:16-21`, and the window check is at
   `point.ts:104-107`. See the section "Changes up to `54a74441f`", item 2.)
8. Phones use the same bridge in a host page, `app-host.html`, which is a
   built bundle with a SHA-256 on its first line. The iOS and Android code
   checks that each message comes from the main frame of that page
   (`host-page.ts:1-34`, `host-page.test.ts:39-49`).

### 3.6 MCP applications: from a tool call to an app row

1. **The catalog** (`server/mcp-app-catalog.ts`): the file
   `DATA_DIR/mcp-app-catalog.json` (`chat-apps-mcp.ts:134`). Each entry is
   keyed by the server name and a hash of its configuration. The hash leaves
   out the headers, so a new sign-in token is the same server, and the
   restart count, so a restarted server keeps its apps. Only the hash is
   stored, never a credential (`mcp-app-catalog.ts:43-52`). An entry is
   stale after 7 days (`:11`). It is written to a temporary file with mode
   0600 and renamed (`:98-108`). A file that cannot be read counts as empty
   (`:86-96`).
2. **How the catalog learns:** from the Settings "Test" (`chat-apps-mcp.ts:425-431`),
   from each tool list of the server's own app connection (`:141-147`), from
   each observed call (`:257`), and from background probes. A probe:
   - runs one at a time on one chain, up to 45 s each (`:28-29, 422, 452`).
   - for a turn whose bot may use a server with a stale entry, at most each
     10 minutes for each server (`:412-417, 464`).
   - 20 s after start, only for remote servers with a stale entry
     (`:24, 472-478`).
   - never starts a command server that no turn would start (`:407-408`).
   - skips a server of one person, a disabled server, a server with apps
     off, a `runsOn` server, a server that needs sign-in and a server whose
     key is off (`:442-448`).
3. **Turn mounts:** when the driver has the capability `customMcp`,
   `turnMounts` adds `integrations.mcpApps[name] = {extension}` for each
   server that has apps (`index.ts:7782-7786`, `chat-apps-mcp.ts:458-468`).
   A command server is wrapped in an observing `mcp-gate` with the variable
   `OMB_GATE_APPS`. A URL server goes through an observing
   `mcp-remote-proxy` with `OMB_REMOTE_MCP_APPS`. The variable holds the
   harness URL and the comms token of the turn. Only the innermost
   component observes, so a call is reported one time
   (`mcp-app-mounts.test.ts:30-63`, `mcp-app-observer.test.ts:256-272`).
4. **The proxy** adds the UI extension to `initialize`. A server that
   refuses it gets a second `initialize` without it, and the catalog records
   `uiExtension: "refused"` (`mcp-app-observer.ts:79-84`,
   `mcp-app-connections.ts:123-140`). The proxy removes the app-only tools
   from `tools/list` and refuses a model call to one with -32602 "This tool
   belongs to an app view." (`mcp-app-observer.ts:10, 74-77`). (changed in
   v0.1.195, `dfd5e0fe70`: the gate and the remote proxy can serve a tool
   search. Both build the search from the list with no app-only tools, and
   both still refuse a call to one. See the section "Changes up to
   `26a102f16`", item 4.)
5. **The observer** sees a result of a tool whose definition has a `ui://`
   page (`_meta.ui.resourceUri`, or the old flat key `_meta["ui/resourceUri"]`,
   at most 2,048 characters) (`mcp-app-observer.ts:54-59`). It builds a
   report from the whole result, before anything cuts it (`:210`). The
   report must fit in 900 KiB: first it drops `structuredContent` and sets
   `oversized`, then it keeps only text blocks, then it cuts the text. When
   the arguments alone are too large, it sends nothing (`:127-148`). It
   posts the report to `/api/internal/options-card` with the token, with a
   time limit of 10 s, and does not wait for it. A failure goes only to the
   log (`:150-172, 233-239`). "A report never delays or alters what is
   relayed to the engine." (`:1-4`).
6. **`recordMcpAppCall`** (`chat-apps-mcp.ts:193-260`):
   - refusals: no bot gives 404. A bad shape gives 400. No `ui://` page
     gives 400 "That tool has no app.". A server that is not mounted or not
     in the tool scope gives 404. Apps off gives 409 "Apps are off for that
     server." (`:198-213`). A room gets no row.
   - it reads the page with `resources/read`, with a time limit of 30 s and
     a cache of 10 minutes (`:160-191`). The MIME type must be
     `text/html;profile=mcp-app`, else `unavailable`. More than 2 MiB gives
     `too-large`. 401 gives `signed-out`.
   - it stores the HTML and `{tool, toolInput, toolResult, network}` in
     AppDocs and appends the row with `source: "mcp"` (`:239-255`). A page
     that cannot be read still gives a row, with `doc: ""` and `blocked`
     (`:250-252`).
   - the row text is `<server title> · <tool title>` and up to 600
     characters of the text result, with secrets removed (`:253-255`,
     `app.ts:530-537`). The stored tool result is not redacted (`:220-225`,
     spec:813). Section 8 has this point.
7. Each call of the server outside a turn uses the server's own app
   connections (`server/mcp-app-connections.ts`):
   - at most 6 open, the least recently used is closed first (`:16, 239-243`).
   - closed after 5 minutes idle (`:15, 257-260`).
   - 30 s to open (`:251`, `server/mcp-http.ts:41`).
   - the tool list is cached 60 s and dropped on `list_changed` (`:17,
     246-249`).
   - a command server starts in the bot box when the box is on
     (`:49-55`, `mcp-app-connections-box.test.ts:34-70`).
   - stderr is drained and never kept, "may carry secrets" (`:63-64`).
   - a cancel sends `notifications/cancelled` (`:108-112`). This stays
     true for the stdio connection. The remote connection no longer sends
     it for `initialize` (changed in v0.1.187, `0888baa43`;
     `server/mcp-http.ts:264` at `238f2c67e`). The remote connection also
     refuses a legacy SSE endpoint on another origin (changed in v0.1.190,
     `eb5eabc5f`, `server/mcp-http.ts:387-391` at `54a74441f`). A cancel or a
     JSON-RPC error keeps the connection. A lost transport closes it, and
     the next request opens a new one (`:292`).

### 3.7 An MCP application calls its server

1. The frame calls `POST /api/bots/:bot/apps/:row/rpc` with `{threadId,
   method, params}` (`app-api.ts:83-99`). The route reads at most 64 KiB +
   16 KiB (`routes/chat-apps.ts:114`).
2. The route refuses (`routes/chat-apps.ts:115-168`):
   - no `threadId`: 400, no bot: 404.
   - a room: 409 `ROOM_VIEW_ONLY`.
   - a conversation that is not a task of this bot: 404.
   - a Cloud guest conversation: 403.
   - a row that is not in this conversation, or is from another bot: 404.
   - a bot page that asks an MCP method: 404 "That app has no server to
     call.".
   - a method that is not one of the four: 400.
3. `chatAppsMcp.rpc` (`chat-apps-mcp.ts:379-405`):
   - signed out: 401 with `signIn: {server}`. The window shows "Sign in to
     <server> again" (`:391-392`).
   - server removed, disabled or apps off: 410 with `blocked` (`:393`).
   - more than 60 calls each minute for this row: 429 (`:149, 394`).
   - the server is the one in the row's own `mcp.server`. The frame cannot
     name another server (`:395`).
4. `tools/call` (`chat-apps-mcp.ts:307-338`):
   - the tool must exist and list `app` in its visibility, else 403.
   - a tool that the model can also see must be in the bot's tool
     selection. An app-only tool needs only the server in scope
     (`:308-314`).
   - arguments at most 64 KiB and valid for the schema, else 400
     (`:326-330`).
   - **the approval rule:** the call runs when the tool is read-only, or
     when it is app-only and not marked destructive, or when the bot is at
     Full access for this conversation. Else 403 -32000: "This bot asks
     before it changes anything, so its apps can only look. Ask the bot to
     make the change, or set it to Full access." No card is drawn
     (`:31-32, 331-337`).
   - the time limit is 120 s for `tools/call` and 30 s for the other
     methods (`:25-26, 338`). `resources/read` takes a URI of at most 2,048
     characters and gives 413 above 8 MiB (`:297-299`).
5. A change that runs, by a tool the model can also see, writes `app.done`
   on the row: the tool, a short text and an `https` link. The window shows
   "Done: <tool>" after a reload (`chat-apps-mcp.ts:340-344`,
   `app.ts:88-98, 545-558`, `AppChrome.tsx:157-165`).
6. Errors: 401 from the server means sign in. A JSON-RPC error gives 502
   with the detail cut to 1,000 characters, and the configured URL, header
   and environment values replaced by «redacted». Anything else, a time
   limit included, gives 502 "The app's server could not be reached."
   (`chat-apps-mcp.ts:286-291, 400-404`).
7. Each call is logged with the method and the tool name, never the
   arguments (`chat-apps-mcp.ts:383-387`).
8. `access(row, threadId)` runs each time a row opens
   (`chat-apps-mcp.ts:262-281`). These cases block the row: a removed
   server, a disabled server, apps off, a sign-in that is due, or a bot
   that lost the server. A blocked frame keeps messages, links and model
   context. It loses server calls and gets `blocked` with a sentence.

### 3.8 A frame talks back: a message and model context

1. **A message from a bot page in the chat** goes into the message box as a
   draft. Nothing is sent. The person presses Send (`AppMessage.tsx:205-210`,
   commit `972069a3c`).
2. **A message from an MCP application** (or from a page pinned to the
   sidebar, where no message box shows) is sent. The window first saves a
   bot setting that waits (`flushBotPatches`), then posts
   `POST /api/bots/:bot/messages` with `{threadId, sendId, appMessage:
   {messageId, text}}` (`AppFrame.tsx:87-93`, `app-api.ts:111-120`).
3. The send route checks that the app row is in this conversation and that
   the text has 1 to 4,000 characters. It allows at most 20 each hour for
   each row. A retry with the same `sendId` is free. A refused send gives
   its slot back (`chat-apps.ts:400-443`, `bot-messages-apps.test.ts:138-207`).
   Not with
   `widgetAction`, and never through a guarded send (`:159-172`).
4. The message is stored as a user line with `replyToId` = the app row and
   `fromApp {messageId, title}`. The window shows "Sent from <title>"
   (`RichMessageRow.tsx:62-69`). The prompt says: "The current message was
   sent from an app shown in this chat after the person pressed something
   in it: <title> (a page you made with show_html)."
   (`bot-messages-apps.test.ts:138-157`).
5. **Model context:** `POST /api/bots/:bot/apps/:row/context` with
   `{threadId, content?, structuredContent?}` (`app-api.ts:101-106`). The
   server joins the text blocks and the JSON, cuts to 4,000 characters,
   removes secrets, and stores `{text, at, delivered: false}` on the row.
   Empty content clears it (`chat-apps.ts:321-345`). At most 120 each
   minute for each row (`routes/chat-apps.ts:70, 137-138`).
6. The next accepted message of the person, by start, steer or queue, gets
   one block for each row with context that is not delivered. The block is
   inside `--- app context ---` fences with a note that it is untrusted
   content. The app text cannot close the fence (`chat-apps.ts:348-392`).
   The row is marked delivered only when `at` did not change in between
   (`:378-385`). A retry of an accepted send carries no context
   (`bot-messages-apps.test.ts:227-257`).

### 3.9 Rooms: everything is view-only

1. A room shows pages, applications and widgets to all members, with the
   same sandbox and CSP (commit `65c67319d`).
2. The document has `room: true` and `ROOM_CAN`: no message, no model
   context, no server calls, but links open "for whoever clicks them, and
   nothing acts for anyone" (`document.ts:56-57, 76, 112`). An MCP row loses
   its `blocked` in a room (`:113`).
3. The room helper makes `send` and `setContext` do nothing
   (`helper.ts:305-306, 314-315`).
4. The bridge refuses `ui/message` and `ui/update-model-context` with
   `ROOM_VIEW_ONLY`: "In a room, pages, apps and widgets are view-only: they
   cannot send messages or tell a bot what anyone sees." (`app.ts:222`).
5. The server refuses context, rpc and `appMessage` for a room with 409
   (`routes/chat-apps.ts:123-126`, `bot-messages-apps.test.ts:174-188`).
6. A folder page's files token is the viewer's own and stops when the
   viewer can no longer see the room (`routes/chat-apps.test.ts:195-212`).
7. The card in the window is a fifth layer (new in v0.1.187, `fa94fa1f8`;
   line numbers at `238f2c67e`). In a room, the preview of the card stays
   `inert` while a document is there, and one button over the whole card
   opens the page (`AppMessage.tsx:294`, `:363-367`). The footer has no open
   button in a room, because the room has no page pane
   (`AppMessage.tsx:128`). At `54a74441f` the lines are `:296` and `:365-369`
   (changed in v0.1.190), and `:128` stays.

### 3.10 Page data, state and connectors (beyond the spec)

1. A page declares `uses` in `show_html`. Each call answers only for what
   the current version declared, else 409 with a sentence that names the
   declaration (`server/routes/bot-page-rpc.ts:119-122`, `bridge.ts:185-191`).
2. **Data:** one `SELECT` on the bot's own database. At most 5,000 rows,
   1,000,000 bytes, 20,000 characters of SQL and 10 s. Over the byte limit
   it removes 10% of the rows at a time until the JSON fits, and sets
   `truncated` (`bot-page-rpc.ts:58-92`, `app.ts:35-38`). Writes, `ATTACH`,
   `COPY TO`, `INSTALL`, several statements and `read_csv('/etc/hosts')` are
   refused with 409 "A page runs one SELECT on its bot's own tables and
   views." (`bot-page-rpc.test.ts:87-102`). During a backup it answers 503
   (`bot-page-rpc.ts:23, 60`).
3. **State:** a small store for each conversation and row, shared by all
   versions of the page, under `<DATA_DIR>/app-state`. Key at most 200
   characters, value at most 64 KiB, 256 KiB and 200 keys in all
   (`app.ts:40-43`, `chat-apps.ts:464-465, 514`).
4. **Connectors:** a page may call only the connector tools that it
   declared. The call runs with the viewing person's own connection and the
   bot's grants (`app.ts:62-64`). The person needs the level "chat" or
   "edit" (403 "Only someone who can chat with <bot> can use this page's
   connected apps.") (`routes/chat-apps.ts:145-152`). A change needs Full
   access and a click. The host sets `engaged`, and a value that the page
   sends is dropped (`bridge.ts:244-248`, `chat-apps-mcp.test.ts:494-506`).
   Limits: 64 KiB of arguments, 512 KiB of result, 60 s, 30 calls each
   minute for each page (`app.ts:49-54`).
5. These page calls need the viewer to see the conversation, else 404
   (`routes/chat-apps.ts:133-135`). Context and MCP rpc do not have this
   check (section 8).

### 3.11 Other page tools (owned by other features)

These are on the same row. This file records only how they touch it:

- **Live folder page:** `show_html {path, live: true}` reloads when the
  folder changes. The server checks every 5 s, watches the 50 newest live
  rows, retries a failed read after 60 s and waits during a backup. After a
  restart it lists the live rows again from SQLite (`chat-apps.ts:495-498,
  550-614`, `server/message-db.ts:682-685`). (changed in v0.1.190, `af71d3169`:
  the 5 s timer now runs only while the server watches a live row, and it
  stops when none is left. At `54a74441f` the live block is at
  `chat-apps.ts:547-635`, and `liveAppRows` is at `message-db.ts:673-675`.
  See the section "Changes up to `54a74441f`", item 3.) (Changed in
  v0.1.201, `76bee28698`: a folder that keeps refusing for 15 s puts
  `liveHeld` on the card, and a size refusal wakes the bot in its direct
  chat. The live block is at `chat-apps.ts:502-547` and `:603-753`. See the
  section "Changes up to `3597bf62b6`", items 3 to 5.)
- **Download:** `GET .../app/download` gives the HTML as
  `application/octet-stream` with `content-security-policy: sandbox`,
  `nosniff` and `no-store`. "a bot's page is untrusted HTML; it leaves only
  as opaque bytes to save, never to render." A folder page with files gives
  409 (`routes/chat-apps.ts:84-98`).
- **Publish:** `POST .../app/publish {rev, visibility?}` (changed in v0.1.190,
  see the section "Changes up to `54a74441f`", item 1). With `public`, it makes a static copy at
  `https://<pageId>.<app>.page/`. (Changed in v0.1.199, `2fcfc4ec9a`: when
  that page is gone, a new publish of the same folder gives a new link, and
  each older card of the page moves to it. See the section "Changes up to
  `551b3a887f`", item 1.) The public copy has no CSP
  (`document.ts:50-53`, `chat-pages.e2e.test.ts:124-139`). With `owner`,
  the copy stays on this server at `/api/published-pages/<id>/`, and only
  the owner can open it. That copy has its own CSP
  (`server/pages/owner-links.ts:34-43` at `54a74441f`).
- **Save as app**, **Pin to sidebar** (Advanced mode, stored in
  `localStorage` `omb-web-panels`), **Full screen** and **Point** (the
  person picks parts of the page, and each part becomes a chip for the next
  message) (`SaveAsApp.tsx`, `PageTools.tsx:132-201, 330-377`,
  `point.ts:1-29`). (changed in v0.1.190: Point also takes a text selection as a
  highlight, up to 100 picks for each message. At `54a74441f` the lines are
  `PageTools.tsx:139-208`, `:362-409` and `point.ts:1-34`. See the section "Changes up to `54a74441f`",
  item 2.)
- **Open page:** when the person types while a page is open in the large
  view, the prompt names that page and its version (`server/open-page.ts:22-30`).
- **Pages from the other bot product** (changed in v0.1.194, `ea6a3fee34`,
  `8e8a96ea8e`): a move writes each page as a live folder page and shows
  it with `show_html`. It makes no second card for a folder that already
  has one (`server/grok-assets.ts:60-73` at `26a102f16`). See the section
  "Changes up to `26a102f16`", items 1 and 2.

### 3.12 Tool details in the chat (open part of `chat-polish.md`)

1. A tool step is a native `<details>` element, closed by default, with
   `aria-expanded` (`src/components/ToolActivity.tsx:29-34`).
2. The open body shows the status, the raw tool name when the label differs,
   the input in a `<pre>` of at most 13 rem and the output in a `<pre>` of
   at most 16 rem. All text is React text, so it is escaped
   (`ToolActivity.tsx:44-55`). The footer says "Shortened, automatically
   redacted preview. Review before sharing." (`en.json:1044`, `:1063` at
   `54a74441f`).
3. The server cuts the output of a plain activity step to 1,000 characters
   in pages and live frames, and marks it `clipped`
   (`server/host/message-pages.ts:8, 24-33`).
4. When the person opens a clipped step, the window fetches
   `GET /api/threads/:t/messages/:m/tool` one time. It shows "Loading the
   full result…" and, on a failure, "Showing the start of the result only"
   (`ToolActivity.tsx:19, 56, 63-82`). The route returns the stored output
   as it is (`server/routes/threads.ts:194-199`).
5. The input preview (`server/tool-summary.ts:5-89`):
   - a key that names a secret (`token`, `secret`, `password`, `cookie`,
     `authorization`, `api key`, `key`) becomes `[redacted]` (`:11, 74-75`).
   - then shape-based redaction runs on the whole value (`:85`). Redaction
     runs before the cut, so half a key is still found (`:1`).
   - budgets: 200 nodes, 256,000 characters of strings, depth 6, 40 items,
     40 fields, and 6,000 characters at the end with "[… preview
     shortened]" (`:7-8, 50, 70, 82, 88`).
   - `data:...;base64` and keys named `data`, `base64` or `blob` become
     "[binary content omitted]" (`:60, 78-79`).
   - new since the earlier research: an `error` value is kept, redacted,
     up to 500 characters, even when the rest is cut (`:10-56`).

### 3.13 Settings search and shortcut hints (open part of `chat-polish.md`)

1. The search is in `src/components/settings/`, not in
   `SettingsPrimitives.tsx`. The field has focus when Settings opens. `/`
   (when not typing) or Cmd/Ctrl+F gives it focus again
   (`SettingsWindow.tsx:119-133`).
2. Scores (`settings-index.ts:291-301`, `:293-303` at `54a74441f`):

   | Match | Score |
   |---|---|
   | A "top for" word | 100 |
   | The title | 90 |
   | A title prefix | 80 |
   | A word prefix | 70 |
   | All words in the title | 60 |
   | A synonym | 50 |
   | A synonym prefix, or a substring of more than 3 characters | 40 |
3. The search covers Advanced rows also in Simple mode and marks them
   "Advanced". Rows of another place come back as "elsewhere"
   (`settings-index.ts:305-344`, `:307-346` at `54a74441f`).
4. At most 8 hits here, 8 key hits and 8 hits elsewhere. No hit gives
   "Nothing matches “<query>”" and a Help Center link
   (`SettingsNav.tsx:261-292`).
5. Escape clears the query. A second Escape closes Settings
   (`SettingsNav.tsx:166-172`).
6. A shortcut hint reads the same table as the cheat sheet, so the label
   cannot drift. It shows `⌘ N` on macOS and `Ctrl N` on Windows and Linux,
   in `<kbd aria-hidden="true">` (`ShortcutHint.tsx:3-12`,
   `ShortcutHint.test.ts:9-21`). It is next to New bot (Advanced mode only),
   New thread, Find conversation and the Close button of Settings
   (`Sidebar.tsx:1168`, `:1167` at `54a74441f`, `ChatMoreMenu.tsx:102, 112`,
   `SettingsWindow.tsx:156`). It is also next to the Start fresh item of
   the more menu (changed in v0.1.187, `7101f691a`;
   `src/components/ChatMoreMenu.tsx:137` at `238f2c67e`).

### 3.14 Rich tables and file previews

1. **A Markdown table:** `MarkdownTable` takes the cells that react-markdown
   already cleaned and never draws raw HTML from the model
   (`MarkdownTable.tsx:30`). Columns come from the first header row, with
   left, right or centre alignment (`:37-40`).
2. **The view** (`RichTable.tsx`):
   - up to 8 rows: no search box and no count. More: a search box and
     "<shown> of <total> rows · <n> columns" (`:48, 100-105`).
   - search: a substring in any cell, without case (`table-data.ts:66-67`,
     now `src/lib/table-helpers.ts:41-43`, changed in v0.1.190).
   - sort by a header click: ascending, descending, off. Empty cells go
     last. Numbers sort as numbers (`RichTable.tsx:92`,
     `table-data.ts:68-73`, now `table-helpers.ts:44-50`).
   - more than 80 visible rows are virtualized, with a height of 400 px
     (`RichTable.tsx:157, 189`).
   - fit to width only when the minimum widths fit (`table-fit.ts:26-31`).
   - Expand opens a native modal `<dialog>`. Escape closes it and focus
     goes back (`RichTable.tsx:26-46`).
3. **Copy and download** use the visible rows, in the visible order, as CSV
   (`RichTable.tsx:71-83`). There is no size limit: the browser check copies
   50,000 rows (`check-rich-tables.mjs:53-56`). Copy tries the web
   clipboard for 3 s, then the desktop bridge, then an old method
   (`copy-text.ts:9, 76-88`). Download adds a UTF-8 BOM and a safe file
   name of at most 150 characters (`RichTable.tsx:76-83`).
4. **Formula cells:** a cell that starts with `=`, `+`, `-`, `@`, a tab or
   a carriage return gets a `'` in front, except a plain number such as
   `-12.50`. The header row too (`table-data.ts:77-82`,
   `table-data.test.ts:28-38`). (changed in v0.1.190, `2f8dffd9b`: the app's own
   `csvCell` adds the `'` and the quotes, not Papa Parse.
   `src/lib/table-helpers.ts:53-64` at `54a74441f`.)
5. **A CSV or TSV file preview** (`TableFilePreview.tsx`):
   - only for a file of a message (`RichTable.test.ts:43-49`).
   - the read stops above 10 MiB, and the text must be valid UTF-8
     (`TableFilePreview.tsx:13-38`).
   - the parse runs in a Web Worker. More than 100,000 rows, 200 columns or
     500,000 cells gives "too large". A NUL byte or a parse error gives
     "format". Rows of different lengths give "columns". An error shows a
     message and Retry. The file is never cut silently (`table-data.ts:3-6,
     16-32`, `TableFilePreview.tsx:80-97`). (changed in v0.1.190: the
     limits are now at `table-helpers.ts:1` and `table-data.ts:15-17`.)
6. **An HTML file preview** (`HtmlFilePreview.tsx`):
   - `<iframe sandbox="" referrerPolicy="no-referrer" srcDoc>`: no
     scripts, no forms, no popups, no navigation (`:196`).
   - CSP `default-src 'none'; img-src data:; style-src 'unsafe-inline';
     font-src data:; media-src data:` and `<base target="_blank">`, so a
     link becomes a popup that the sandbox blocks (`:13-14, 46-49`).
   - the read stops above 25 MiB (`:159`). The limit was 2 MiB until
     `b8445d7f2` (section 8).
   - "Open in browser" exists only on the desktop, for a local window. It
     writes a copy (mode 0600, at most 2 MiB) and opens it in the system
     browser with no sandbox (`:51-56, 128-136`,
     `electron/save-file.mjs:185, 198-213`).
7. **A PDF file preview** (new at `238f2c67e`, `2cf09aa76`, after
   v0.1.186; line numbers at `238f2c67e`):
   - a name that ends with `.pdf`, in any case, opens the preview, in a
     chip or in a link of a reply (`HtmlFilePreview.tsx:29-31`).
   - the read stops above 25 MiB (`:154`).
   - a `Blob` with the fixed type `application/pdf`, whatever type the
     server sent, so a page named `.pdf` never runs as a page on the
     origin of the app (`:152-154`).
   - `<iframe src=blob:... referrerPolicy="no-referrer">` with no
     `sandbox`. The HTML preview keeps `sandbox=""` (`:230`, `:255`).
   - where the browser has no PDF viewer, the name saves a copy
     (`:33-35`).

### 3.15 At a restart, and when a part fails

| What | After a restart | Where |
|---|---|---|
| The app row with `doc`, `rev`, `history`, `context`, `live`, `done` | Kept. SQLite, written before memory | `store.ts:1136-1139, 1239-1245`, `message-db.ts:52-61, 136-141` |
| The page bytes | Kept. Files in `app-docs`, written before the row, with a rename and no `fsync` | `chat-apps.ts:141, 152`, `app-docs.ts:96-98` |
| Page state | Kept. Files in `app-state` | `chat-apps.ts:514` |
| The app catalog | Kept. `mcp-app-catalog.json` | `mcp-app-catalog.ts:98-108` |
| The switch `apps: false` | Kept. `config.json` | `mcp-registry.ts:30-31` |
| Rate counters (20 each hour, 60 and 120 each minute) | Lost. Memory only | `chat-apps.ts:411-460`, `routes/chat-apps.ts:70-71` |
| App connections, tool list cache, page cache, probe throttle | Lost. Opened again on the next use | `chat-apps-mcp.ts:149-150, 410-411, 470-471` |
| Folder page tokens | Lost. A new document fetch makes a new token | `page-files.ts:91` |
| Live folder watches | Listed again from SQLite | `chat-apps.ts:565-570`, now `:577-582` (changed in v0.1.190) |
| Window caches (heights, headings, documents) | Lost at a window reload | `AppMessage.tsx:25-51` |
| What the page keeps in the frame | Nothing: storage and cookies fail in the sandbox | `smoke-app-frames.mjs:304-306` |

Unused documents are removed 30 s after start and 2 s after a conversation
is deleted. Files younger than 10 minutes stay (`chat-apps.ts:538-541`,
`app-docs.ts:12`).

When an MCP server dies or hangs:

1. A dead command server fails each waiting request and its process tree is
   killed (`mcp-app-connections.ts:65-66, 95-101`). The frame gets 502
   "The app's server could not be reached." (`chat-apps-mcp.ts:403`).
2. A hung server costs at most 30 s to open, 120 s for a call and 30 s for
   other methods (section 3.7).
3. The turn does not wait: a probe is only queued, and the observer does
   not wait for its report (`chat-apps-mcp.ts:440, 464`,
   `mcp-app-observer.ts:233-235`).
4. Two places couple the servers. The limit of 6 connections closes
   another server's connection (`mcp-app-connections.ts:239-243`). All
   probes share one chain, so one slow probe (up to 45 s) delays the next
   (`chat-apps-mcp.ts:422, 440`).

## 4. The data

### 4.1 The app row (`AppPayload`, `app.ts:112-148`)

The row never holds HTML (`app.ts:111`).

| Field | Type | Meaning |
|---|---|---|
| `v` | `1` | Version of the shape |
| `source` | `"html"` or `"mcp"` | Bot page or MCP application |
| `title` | string, at most 80 | Bot title, or the MCP tool title |
| `doc` | string | Content id of the stored document. `""` when nothing is stored (`:118-120`) |
| `rev` | number | Version. `+1` each time a page is replaced (`:121-122`) |
| `history` | string[] | Earlier document ids, oldest first, at most 9 (`:123-125`) |
| `format` | `"jsx"` | A React page (`:126-127`) |
| `bytes` | number | Size of the page |
| `height` | number | Start height, 80..720 |
| `border` | boolean | `false` for a frameless page or `prefersBorder: false` |
| `network` | `{connect, resources, refused?}` | The hosts that the CSP allows (`:74-78`) |
| `mcp` | `{server, serverTitle?, tool, resourceUri, isError?}` | MCP only (`:100-109`) |
| `context` | `{text, at, delivered}` | Model context that waits (`:82-86`) |
| `done` | `{tool, text?, url?, at}` | The last change that the card made (`:90-98`) |
| `blocked` | reason | Why the page cannot run (`:145`) |
| `live` | `true` | A folder page that reloads (`:146-147`) |

The reasons of `blocked` (`app.ts:165, 560-570`): `signed-out` "Sign in to
<name> again", `server-removed` "<name> is no longer connected",
`server-disabled` "<name> is switched off in Settings", `apps-off` "Apps
from <name> are switched off in Settings", `too-large` "This app is too
large to store", `unavailable` "<name> did not send this app's page".

A user line sent from a frame has `fromApp {messageId, title}`
(`app.ts:151-154`). A user line with picks has `pointed: [{appId, label}]`
(`:156-161`). (changed in v0.1.190: the send body of a pick can also carry
`range {start, end, fingerprint}`, `server/pointed.ts:20` at `54a74441f`.
`:22` at `551b3a887f`. Since `3f823c0fb7` the same `pointed` list can also
carry comments on files. See the section "Changes up to `551b3a887f`",
item 3.)

### 4.2 The frame document (`AppDocument`, `app.ts:199-219`)

Fetched only for a frame, never with a conversation load (spec:126).

| Field | Meaning |
|---|---|
| `v`, `messageId`, `rev` | Which version |
| `srcdoc` | Starts with `<!DOCTYPE html><meta http-equiv="Content-Security-Policy" ...>` |
| `csp` | The same policy, so that a phone can enforce it on the network too |
| `network` | The hosts |
| `tool`, `toolInput`, `toolResult` | MCP only. A document with `tool` is MCP (`:198`) |
| `can` | `{serverTools, serverResources, message, openLinks, modelContext, data?, state?, connectors?}` (`:168-179`) |
| `blocked` | `{reason, text}` |
| `room` | `true` in a room |

### 4.3 The JSON-RPC methods (`app-rpc.ts`)

- MCP methods: `tools/call`, `tools/list`, `resources/read`,
  `resources/list` (`:16-17`).
- Page methods: `<app>/data/query {sql, params?}` gives `{columns, rows,
  truncated}`, `<app>/state/get {key}`, `<app>/state/set {key, value?}`, no
  value removes the key, `<app>/state/keys`, `<app>/connectors/call
  {connector|server, tool, arguments?, engaged}` gives `{result,
  truncated?}`, `<app>/connectors/list` (`:20-28`).
- Error codes: -32601 not found, -32602 bad parameters, -32000 refused by
  the host (`:37-39`).

### 4.4 The observer report (`McpAppReport`, `mcp-app-observer.ts:95-104`)

`{tool: "mcp_app", server, serverInfo?, definition, call {arguments,
toolUseId?}, result {content, structuredContent?, _meta?, isError?},
oversized?}`. The mount that tells a proxy to observe is `{server,
harnessUrl, token, extension}` in `OMB_GATE_APPS` or `OMB_REMOTE_MCP_APPS`.
A bad value stops the proxy with "invalid MCP apps configuration", so that a
mount never stops observing in silence (`:18-46`).

### 4.5 The catalog entry (`mcp-app-catalog.ts:14-33`)

`{apps, uiExtension: "ok" | "refused" | "unknown", tools: {name: {title?,
visibility, resourceUri?, readOnly, destructive}}, at, hash}`, in a file
`{v: 1, servers: {...}}`. At most 500 tools for each server (`:12`). The
file is written when the content changes or one hour after `at` (`:130`).

### 4.6 Files on disk

| Path | Content | Where |
|---|---|---|
| `<DATA_DIR>/app-docs/{html,data,doc}/<sha256>` | Page HTML, page data, the pair. Files 0600, folders 0700. The same `ui://` page is stored one time | spec:775, `app-docs.ts:95-98` |
| `<DATA_DIR>/app-state/` | Page state | `chat-apps.ts:514` |
| `<DATA_DIR>/mcp-app-catalog.json` | The catalog, 0600 | `chat-apps-mcp.ts:134` |
| SQLite `messages` | The row, with its `app` in the JSON column. A partial index on `kind = 'app'` | `message-db.ts:52-61, 73` |

### 4.7 Limits

| Limit | Value | Where |
|---|---|---|
| Page HTML or JSX | 256 KiB | `app.ts:12` |
| Folder page | 5 MB | `agents-app-tools.ts:5` |
| The index.html of a folder page (added in v0.1.201, `76bee28698`; it was 256 KiB; see the section "Changes up to `3597bf62b6`", item 1) | 2 MiB | `app.ts:13-14` at `3597bf62b6` |
| MCP page | 2 MiB | `app.ts:25` |
| Title | 80 characters | `app.ts:13` |
| Fallback text, excerpt | 1,500, 600 | `app.ts:14-15` |
| Height | 80..720 (frame 48..min(720, 70% of window)) | `app.ts:16-17`, `app-host-context.ts:96-99` |
| Message from a frame | 4,000 characters. Frame: 1 each 3 s and 10 each 10 min. Server: 20 each hour | `app.ts:19, 31`, `bridge.ts:36` |
| Model context | 4,000 characters. Frame: 1 each second. Server: 120 each minute | `app.ts:21`, `bridge.ts:32`, `routes/chat-apps.ts:70` |
| Server and page calls | Frame: 10 each 10 s and 120 each 10 min. Server: 60 each minute for each row | `bridge.ts:38`, `app.ts:33` |
| Link | 2,048 characters, 1 each 2 s | `bridge.ts:28, 37` |
| Message from the frame | 1,000,000 bytes | `bridge.ts:23` |
| MCP arguments, resource | 64 KiB, 8 MiB | `app.ts:27, 29` |
| CSP domains | 64 for each list | `csp.ts:63` |
| Kept versions | 10 with the current one | `app.ts:68` |
| AppDocs store | 512 MiB | `app-docs.ts:11` |
| Live frames, auto mount | 3, newest 20 | `app-pool.ts:5-11` |
| App connections | 6, 5 min idle, 30 s to open | `mcp-app-connections.ts:15-16`, `mcp-http.ts:41` |
| MCP call time | 120 s `tools/call`, 30 s others | `chat-apps-mcp.ts:25-26` |
| Report | 900 KiB, 10 s | `mcp-app-observer.ts:11-12` |
| Table file preview | 10 MiB, 100,000 rows, 200 columns, 500,000 cells | `table-data.ts:3-6`, now `table-helpers.ts:1` and `table-data.ts:15-17` |
| HTML file preview | 25 MiB | `HtmlFilePreview.tsx:159` |
| PDF file preview (new in v0.1.187) | 25 MiB | `HtmlFilePreview.tsx:154` at `238f2c67e` |

## 5. The UI

### 5.1 Which component draws what

| Component | What it draws | Where |
|---|---|---|
| `RichMessageRow` | Chooses the row: settings card, helper key, burst, goal run, app, widget. Since v0.1.190 a Gmail draft card comes first. "Sent from <title>" under a user line | `RichMessageRow.tsx:23-74`, now `:24-77` |
| `AppMessage` | The app row: fetch, pool slot, frame, header, strips, page tools | `AppMessage.tsx:94-407` |
| `AppFrame` | Mounts one frame and connects the bridge to the server | `AppFrame.tsx:56-131` |
| `AppChrome` | Header, page footer, info panel, warning strip, "Done" line, placeholder | `AppChrome.tsx` |
| `PageTools` | Versions, Point, the chip "Only you" or "Anyone with the link" (new in v0.1.190), Share, Save to device, Open in new tab, Full screen, Pin | `PageTools.tsx:218-312`, now `:237-344` |
| `PointedChips` | Chips above the message box for picked parts, with a note | `PointedChips.tsx` |
| `McpAppsSwitch` | "Show its apps in chat" in the MCP settings | `McpAppsSwitch.tsx` |
| `RichTable`, `MarkdownTable`, `TableFilePreview`, `HtmlFilePreview` | Tables and previews | section 3.14 |
| `ToolActivity` | The tool step | section 3.12 |

### 5.2 Layout

- Width: at most 760 px for an app, 560 px for a page card
  (`AppMessage.tsx:21-22`).
- The header is outside the frame: the title, the origin "Page made by
  <bot>" or "App from <server>", "About this app" and "Reload app"
  (`AppChrome.tsx:24-72`, `en.json:8136-8148`, `:8273-8285` at `54a74441f`). The frame cannot draw over
  it (spec:454-463).
- In the chat, a page shows as a compact card with a preview of 296 px, a
  fade and a footer. The preview is covered until the page says if it opens
  with a heading (1.5 s, or 10 s when the page says it still draws). Then the
  title goes above it or not (`AppMessage.tsx:261-282`,
  `PageTools.tsx:324`).
- How the card takes a click (changed in v0.1.187, `fa94fa1f8`; line
  numbers at `238f2c67e`). At `42f86aefd`, a click anywhere on the card
  opened the page whole. Now, in a chat, the preview takes no click only
  while it is covered. After that, the person uses the page in the card,
  and a footer button "Open page" or "Close page" opens and closes the page
  in the pane. In a room, the card stays view-only, and a click anywhere on
  it opens the page (`AppMessage.tsx:293-294`, `:361-367`,
  `AppChrome.tsx:110-117`).
- "About this app" opens a panel in the card. It shows:
  - "It runs in a locked frame: it cannot see the rest of the app, your
    other chats or your files.".
  - the hosts it loads from and connects to.
  - the hosts that it asked for and that were refused.
  - the size.
  - "Always off: Camera, microphone, location, clipboard, pop-ups and
    downloads" (`AppChrome.tsx:118-139`,
  `en.json:8140-8147`).

### 5.3 States of a row

`data-app-state` is one of (`AppMessage.tsx:257-258`):

| State | When | What shows |
|---|---|---|
| `idle` | No slot yet | The placeholder at the kept height. Older rows: "Open app" |
| `loading` | Slot granted, document not here | "Opening the app" after 400 ms (`AppChrome.tsx:178`) |
| `live` | The frame runs | The frame |
| `unavailable` | No document, or a server error | The fallback text, cut to 6 lines, and the reason |
| `collapsed` | The frame asked to close | "Open again" |

The strips, by priority (`AppMessage.tsx:239-255`): sign-in ("Sign in to
<server> again" and "Sign in"), offline ("Reconnect to use this app" and
"Try again"), a blocked reason, a fetch error, then the `blocked` of the
document or the row.

### 5.4 Behaviour

- A 403 change refusal goes back to the frame as -32000. No Allow button
  and no strip show (`AppMessage.test.ts:314-330`).
- The "Sign in" button opens the MCP servers in Settings
  (`AppMessage.tsx:237`).
- Selected text in a frame gives a citation button, only when engaged, not
  in a room and when the person can write (`AppMessage.tsx:393-400`,
  `app-frame-host.ts:231-238`). In a chat, this now works in the card too,
  because the card is no longer `inert` after it settles (changed in
  v0.1.187, `fa94fa1f8`; `AppMessage.tsx:394-401` at `238f2c67e`). The
  button does not show while Point is on (changed in v0.1.190,
  `AppMessage.tsx:398` at `54a74441f`).
- The page tools: "v<n> of <count>", Earlier and Later, "Back to the
  latest" and an "Updated" badge for 2.5 s after a replace
  (`PageTools.tsx:39-55, 218-231`). "Open in new tab" stays off until the
  page is shared (`:254-257`). Full screen uses a dialog or the page pane.
  Escape stops Point first, then closes (`:330-377`). (changed in v0.1.190: these
  are now `PageTools.tsx:39-55`, `:237-250`, `:279-282` and `:362-409`.
  Before the first Share, the toolbar has the chip "Only you" or "Anyone
  with the link", `:256-261`. On the desktop, "Open in new tab" opens an
  owner page through a one-time link, `src/lib/app-links.ts:45-72`.)
- Point: "Click the part of the page you want changed. Press Esc to stop."
  A pick counts only from the frame's own window and only while Point is
  on, so a page cannot fill the message box by itself
  (`PageTools.tsx:132-160`). (changed in v0.1.190: that text is now only the
  tooltip of the Point button. The hint reads "Click a part of the page, or
  select text, to point at it. Press Esc to stop." A pick counts also only
  while the frame shows the version of the card. The lines are
  `PageTools.tsx:139-182`, `:252`, `:342`. See the section "Changes up to `54a74441f`", item 2.)
- `McpAppsSwitch` is hidden when the listing has no boolean `apps`. It is
  hidden while it is on for a server that was not seen to offer an app, and
  shown while it is off, so that the person can turn it on again. It sends
  `PATCH /api/mcp/servers/<name> {apps}` and shows an error in place
  (`McpAppsSwitch.tsx:14-36`).

## 6. The tests

The tests show what the reference guarantees. The spec numbers its
security rules and says "Every rule below is a test." (spec:19, 542-580).

| Test file | What it proves |
|---|---|
| `shared/app-frame/csp.test.ts` | Both policies byte for byte. 35 bad domain entries refused. Loopback `http` only with the loopback filter. The cap of 64. A folder page adds its folder to 7 places, never the whole origin |
| `shared/app-frame/document.test.ts` | The CSP tag is first. A comment that hides a second CSP is removed. The helper only in bot pages. `ROOM_CAN` in a room |
| `shared/app-frame/bridge.test.ts` | No answer before `initialize`. Refused methods. Rate limits. Message shape. Link rules. Drops by window and size. Teardown after 1 s. The host sets `engaged` for connector calls |
| `shared/app-frame/bridge-sdk.test.ts` | The official MCP Apps SDK `App` works with this bridge, unchanged |
| `shared/app-frame/helper.test.ts`, `heading.test.ts` | The helper in a real page: theme, `send`, room no-ops, the click rule, height rules, heading report |
| `shared/app-frame/host-page.test.ts` | The phone host page is the committed build, has no CSP and no outside URL. Exact sandbox. Android message checks |
| `src/components/app/app-frame-host.test.ts` | Exact sandbox, no `allow`, no-referrer. Answers only its own frame. Engagement cases, with a frame that focuses itself |
| `src/components/app/app-pool.test.ts` | 3 live frames. The fourth waits for the teardown. Eviction order |
| `src/components/app/AppMessage.test.ts`, `.compact.test.ts` | States, strips, the page draft, rooms, a replace, `request-teardown`, sign-in, no Allow button |
| `src/components/app/PageTools.test.ts` | Versions, Point, Share and Unpublish, Pin, full screen. Since v0.1.190: highlights with notes, and `visibility` on each Share (`:160`, `:228`) |
| `shared/app-frame/point.test.ts` (added in v0.1.190 to this table) | A selection becomes one range pick when the pointer lifts, only while Point is on, and a plain click still picks the element (`:173`) |
| `scripts/testing/page-point-highlight-ui.e2e.test.ts` (new in v0.1.190) | In a real browser: a drag makes a highlight chip, the CSS highlight and a numbered mark, a note, then an element pick. It runs only with the pinned browser or `OMB_UI_E2E=1` (`:15-17`) |
| `server/chat-apps.test.ts` | Limits, secret removal, store full, versions, folders, live pages, context fences, message rate. Since v0.1.190: the live folder timer stops with no live page and starts again for a new one |
| `server/routes/chat-apps.test.ts` | Document route refusals, download headers, rooms, per-viewer files token, rpc refusals, `confirmed` ignored |
| `server/routes/bot-page-rpc.test.ts` | Only one `SELECT` on the bot's own data. Row and byte caps. State caps. Visibility |
| `server/routes/bot-messages-apps.test.ts` | `appMessage` shape, rate, room 409, `fromApp` on start, steer and queue, context one time, Point records. Since v0.1.190: the selected text and its range in the records, and the note outside them (`:339`) |
| `server/chat-apps-mcp.test.ts` | Row from a report, rooms, "rule 17" refusals, the approval rule at "ask" and Full, `done`, rpc refusals, 60 each minute, probes, keys never logged |
| `server/mcp-app-observer.test.ts` | Report size steps, the gate and proxy hide app-only tools, the retry without the extension, one report only, a dead harness only logged |
| `server/mcp-app-connections-box.test.ts` | App connections start in the bot box and cannot see the data folder |
| `server/mcp-app-cancellation.test.ts` | A cancel keeps the connection. A transport failure replaces it |
| `server/chat-apps.e2e.test.ts`, `chat-apps-mcp.e2e.test.ts`, `chat-pages.e2e.test.ts` | Whole flows with a fake engine. The token of a turn stops working when the turn ends |
| `scripts/smoke-app-frames.mjs` | In real Electron: `fetch`, XHR, WebSocket, storage, cookies, parent DOM, navigation, popups and permissions all fail. A local HTTP sink gets 0 requests |
| `src/components/RichTable.test.ts`, `.fit.test.ts` | 8-row rule, virtualization, fit to width, sanitized cells |
| `scripts/testing/check-rich-tables.mjs` | 50,000-row CSV, sticky header, copy of all rows, malformed file errors, a late answer after Escape |
| `src/components/HtmlFilePreview.test.ts`, `.dom.test.ts` | Empty sandbox, CSP with no script source, a page over 2 MiB previews |
| `server/tool-summary.test.ts`, `ToolActivity.full.test.ts` | Redaction before the cut, budgets, error kept, full output loads one time |
| `src/components/ShortcutHint.test.ts` | Platform labels |

Not tested in `shared/app.test.ts`: `checkLive`, `checkFrameless`, `jsx`,
`path` and the refusal "Send one of html, jsx or path." (the reader searched
lines 1-190). The server tests cover them (`chat-apps.test.ts:136-149,
310-323, 692-700`).

## 7. Ours compared

We have none of this feature yet. Our crates are `bot-protocol`,
`bot-engine`, `bot-core`, `bot-cli` and `bot-desktop`. The window is React in
`crates/bot-desktop/ui` (decision D13). The table says where each part of
the reference would go.

| Part | Reference files | Our crate and module | Step |
|---|---|---|---|
| Wire types: `AppPayload`, `AppDocument`, `AppCan`, the limits, the blocked reasons | `packages/phone-protocol/src/app.ts`, `app-rpc.ts` | `bot-protocol`, a new module `app` (types only, no I/O) | after step 12 |
| The `show_html` tool | `server/drivers/agents-app-tools.ts`, `agents-call-cards.ts` | `bot-engine`, our tools MCP server | 12 |
| Store the page, versions, sweep | `server/chat-apps.ts`, `server/app-docs.ts` | `bot-core`, a module `apps` beside the store of step 8 | after 12 |
| Build the document: CSP, srcdoc, domain filter | `shared/app-frame/csp.ts`, `document.ts` | `bot-core::apps::document` (pure functions in Rust) | after 12 |
| Frame helper script | `shared/app-frame/helper.ts` (since v0.1.194 also a base style of zero specificity, `:40-41` at `26a102f16`) | a static script in `bot-core` that the document builder puts in, or in `bot-desktop/ui` | after 12 |
| A card made by a move from another product (new in v0.1.194) | `server/grok-assets.ts` (at `26a102f16`) | `bot-core::apps`, if the author takes the move. P1576 of the plan file | after 12 |
| Bridge, frame host, pool, engagement | `shared/app-frame/bridge.ts`, `src/components/app/app-frame-host.ts`, `app-pool.ts` | `bot-desktop/ui/src/features/chat/apps/` (TypeScript) | after 12 |
| The app row UI | `src/components/app/AppMessage.tsx`, `AppChrome.tsx`, `AppFrame.tsx` | `bot-desktop/ui/src/features/chat/apps/` | after 12 |
| The routes `/app`, `/rpc`, `/context` | `server/routes/chat-apps.ts` | Tauri commands in `bot-desktop/src`, which call `bot-core` | after 12 |
| Model context and `fromApp` on the send path | `server/chat-apps.ts:321-443` | `bot-core`, the send path of step 8 and 11 | after 12 |
| The approval rule for an app's change | `server/chat-apps-mcp.ts:331-337` | `bot-core`, the one approval function of step 10 | 10, 16 |
| MCP catalog, observer, app connections | `server/mcp-app-catalog.ts`, `mcp-app-observer.ts`, `mcp-app-connections.ts` | `bot-engine`, the MCP proxy of decision D12 | 16 |
| Switch "Show its apps in chat" | `src/components/McpAppsSwitch.tsx`, `server/mcp-registry.ts:30-31, 426-429` (`:437-439` at `54a74441f`) | `bot-core` settings, `bot-desktop/ui/src/features/settings` | 16 |
| Rich table, CSV preview, HTML preview | `src/components/RichTable.tsx`, `src/lib/table-data.ts`, `TableFilePreview.tsx`, `HtmlFilePreview.tsx` | `bot-desktop/ui/src/features/chat/` (TypeScript only) | after 1 |
| Tool details | `src/components/ToolActivity.tsx`, `server/tool-summary.ts` | `bot-desktop/ui/src/features/chat/`, and the preview in `bot-core` with the redaction of step 6 | 5, 6 |
| Settings search, shortcut hints | `src/components/settings/settings-index.ts`, `ShortcutHint.tsx` | `bot-desktop/ui/src/features/settings` | after 1 |

Differences of structure:

1. **Scope.** [`../../comparison.md`](../../comparison.md) section 10 lists
   "Pages made by a bot" under "More features that are not planned (scope
   Out)". [`../reference-features.md`](../reference-features.md) marks this
   row "later". The table above shows where the parts would go if the
   author takes them. The rich tables, the tool details and the settings
   search are window code only, and do not depend on that choice.
2. **No HTTP server.** We have no server routes (decision D10). The three
   routes become Tauri commands. The folder page files route has no
   equivalent: it needs a custom URL scheme, or we leave folder pages out.
3. **Our window has a CSP.** `crates/bot-desktop/tauri.conf.json:27-28` has
   `default-src 'self'; style-src 'self'`. Check if this policy also
   applies inside a `srcdoc` frame. If it does, it blocks the CDN scripts
   that a bot page needs.
4. **WebKit.** On macOS and Linux, Tauri uses WebKit, not Chromium.
   Decision D13 lists "not tested in the WebKit webviews of macOS and
   Linux" as an open risk. The spec of the reference lists the WebKit frame
   messages as not verified (spec:753-761). Check `sandbox="allow-scripts
   allow-forms"`, `postMessage` with the target `"*"` and the focus rule of
   engagement (`app-frame-host.ts:24-28`) in WebKit.
5. **Proxy.** The reference observes MCP traffic in its gate and its remote
   proxy. Decision D12 already puts a proxy of ours between each engine and
   each tool server, so the observer fits there with no new process.

## 8. Where we can be better

Each point has a reason. The author decides each one in
`docs/plan/chat-apps-and-tables.md`.

1. **One tool, `show_html` with `app_id`, from the first version.** The
   reference added `update_html` as a second tool on 2026-10-14
   (`a0a5d08ac`, first in v0.1.122) and merged it into `show_html` on
   2026-10-29 (`a96950e01`, first in v0.1.132). It still keeps the alias for old sessions
   (`agents-tool-names.ts:34-35, 63`). Reason: a feature that was added
   then removed, and one tool less in the tool list.
2. **No Allow bar. An app's change goes through the one approval
   function.** The reference added an Allow bar (`d5dba1449`, `a7bad77fe`,
   2026-10-14) and removed it eight days later (`ffb5c9aa0`). All three
   commits are first in v0.1.122, so no release had the bar. Its spec
   still describes it (spec:72-73). Today the rule is in its own function
   in `chat-apps-mcp.ts:331-337`, one more place that decides "ask or
   allow". Reason: the approval model changed about 10 times
   (`changelog.md` section 6). Our step 10 plans one pure function for
   this.
3. **A page's message fills the message box from the first version.** The
   reference sent it at once and changed this on 2026-11-22 (`972069a3c`,
   first in v0.1.178).
   Reason: a feature reversed, and the person sees the words before the bot
   gets them.
4. **Rooms view-only from the first version.** The spec made apps a
   non-goal in rooms (spec:25, 75). `65c67319d` (2026-11-07, first in
   v0.1.145) added them,
   view-only, on four layers. Reason: a non-goal reversed. One `can` value
   decided in one place is easier to test.
5. **Check that the viewer can see the conversation for each app route.**
   A `client` session may call `rpc` and `context`
   (`server/request-auth.ts:419-420`). The route checks the viewer only for
   page methods: "A page's data and state are a read of the conversation:
   only for whoever may see it." (`routes/chat-apps.ts:133-135`). Context
   and MCP rpc check the bot, the task and the row, but not the viewer
   (`:115-131`). Section 9 has the open question: a gate above the route
   may check it. If no gate checks it, take a signed-in person who cannot
   see the conversation but knows its ids. That person can put model
   context into it. That person can also run the bot's app tools with the
   bot's sign-in.
   Reason: "a secret or an access right in the wrong place" (`changelog.md`
   section 5, for example "Web pages no longer get owner access",
   v0.1.113).
6. **Redact the MCP tool result before we store it.** The row text is
   redacted (`chat-apps-mcp.ts:253-255`), but the stored `toolResult` is
   not (`:220-225`, spec:813). The document route gives that result to
   each viewer who can see the conversation, and a room document keeps it
   (`document.ts:111`). So the people of a room read the same data that the
   row text hides. Reason: "a secret in the wrong place". This is the
   second check of the same data in a different place. The frame's own
   hosts gain nothing new, because they belong to the server that made the
   result.
7. **One limit of connections for each server, not one shared limit.**
   With 6 connections in all, a seventh server closes the connection of
   another (`mcp-app-connections.ts:16, 239-243`). All probes wait on one
   chain (`chat-apps-mcp.ts:422, 440`). Reason: "one slow or stuck part
   blocks the others" (v0.1.153, v0.1.178). A busy app should not close the
   app of another server.
8. **`fsync` for the page files.** AppDocs writes a temporary file and
   renames it, with no `fsync` (`app-docs.ts:96-98`, `:100-102` at
   `b73c43d5e`). SQLite runs with
   `synchronous = NORMAL` (`message-db.ts:49-50`, `:51` at `54a74441f` and
   at `b73c43d5e`). After a power cut, the
   row can name a document that is empty or missing. The window then shows
   "This app's page is not stored on this computer." Reason: "state lost at
   a restart or a crash". This is a judgment call: the reference shows no
   release with this failure.
9. **A time limit on the frame pool and on the document fetch.** The pool
   has no time limit of its own (`app-pool.ts:68-72`). Only the bridge ends
   a teardown after 1 s. No time limit was found for a document fetch or a
   frame load (`AppMessage.tsx:169-172`). Reason: "a turn or a wait that
   does not end". A type that cannot exist without a limit (`changelog.md`
   section 7) makes this sure.
10. **A report that the server answers fast.** The observer stops after
    10 s (`mcp-app-observer.ts:12`). The server reads the page for up to
    30 s, after an open of up to 30 s (`chat-apps-mcp.ts:167`,
    `mcp-app-connections.ts:251`). It is not known if the row is still
    written after the proxy gives up (section 9). We can accept the report,
    answer, and then read the page. Reason: "the same work lost". This is a
    judgment call until the behaviour is verified.
11. **Remove what is left of old features.** The fallback "This app cannot
    reach its server on this computer yet." is still in the route, but the
    server always sets `mcpRpc` (`routes/chat-apps.ts:167`,
    `index.ts:11946`). The text `html.tooLarge` still says "(2 MB)" and no
    code uses it (`en.json:155`, `:157` at `54a74441f`). The test server still says that a change
    "needs the person's Allow" (`fake-stdio-app-server.ts:10-11, 41-42`).
    Reason: less code to read. A judgment call.
12. **Keep the design document true.** The spec contradicts itself and the
    code in six places (section 2.2). Decision D19 says each feature has
    one page in `docs/` that a pull request keeps up to date. Reason: the
    next reader trusts the page.
13. **Keep from the reference.** Each item has a test in the reference
    (section 6):
    - the exact sandbox.
    - the CSP tag before any byte of the page.
    - the domain filter.
    - the message checks by window.
    - the click rule.
    - the per-viewer files token.
    - `cache-control: no-store`.
    - the `sandbox` CSP on the download.
    - formula escaping in CSV.
    - the empty sandbox of the HTML file preview.
    - the redaction before the cut in tool previews.
14. **Know a page sent again by a key from stored data.** Since v0.1.194
    the reference finds the card of a moved page by comparing two forms of
    a folder path (`server/grok-assets.ts:67-70`,
    `server/pages/bundle.ts:88` at `26a102f16`). The two forms differed on
    Windows, and a page sent again got a second card. Reason: a key that
    the move stores with the card does not depend on how the OS writes a
    path.

### The problems of `changelog.md` section 5 that the reference has here

| Problem | Here | Where |
|---|---|---|
| A secret or an access right in the wrong place | Yes: context and MCP rpc do not check the viewer (if no gate above does), and the MCP tool result is stored without redaction. The sandbox itself is strict | `routes/chat-apps.ts:133-135`, `chat-apps-mcp.ts:220-225` |
| A feature added, then removed or reversed | Yes, six times: `update_html` (v0.1.122 to v0.1.132), the Allow bar (in and out before v0.1.122), `send` that sends at once (to v0.1.178), rooms (v0.1.145), the pane beside the chat (in and out before v0.1.125), the 2 MiB limit of the HTML preview (v0.1.117 to v0.1.180). Also the CSP cap 16 to 64 (v0.1.141) and the page card "glaze" (`e550d9c36` to `9147cedfd`) | sections 8.1-8.4, 3.14 |
| One slow or stuck part blocks the others | Partly: a turn never waits for apps, but app connections share one limit of 6 and probes share one chain | `mcp-app-connections.ts:239-243`, `chat-apps-mcp.ts:422` |
| State lost at a restart or a crash | Little: rows, pages, state and the catalog are on disk. Rates, connections and tokens are in memory, which is safe. Page files have no `fsync` | section 3.15 |
| A turn or a wait that does not end | Small: no time limit on the frame pool or the document fetch | `app-pool.ts:68-72` |
| The approval model changed | Yes: the Allow bar came and went in eight days | `ffb5c9aa0` |
| The size of the tool list | No longer: `update_html` left the list | `a96950e01` |

What v0.1.190 adds to this table (the section "Changes up to
`54a74441f`" has the detail):

- A secret or an access right in the wrong place: the owner-only page is a
  new access path, with its guards. A publish or an unpublish by a
  `page_id` does not check the bot
  (`server/pages/publisher.ts:117`, `:351-353`, `:352-354` at
  `551b3a887f`). The remote MCP connection
  now refuses a legacy SSE endpoint on another origin
  (`server/mcp-http.ts:387-391`).
- A file written over after a failed read: yes, new. An unreadable
  `owner-pages.json` loads as empty, and the next owner publish writes over
  it (`server/pages/store.ts:40-54`).
- State lost at a restart or a crash: a crash between `forgetPublic` and
  the owner record leaves files with no record
  (`server/pages/publisher.ts:186-192`).
- A feature added, then removed: the "Highlight selection" button, the
  count row and "Clear all" of Point came and went in the release
  (`c2367fd86`).
- "Busy" and races: Point no longer takes a pick from a frame that shows
  another version (`src/components/app/AppMessage.tsx:194`).
- Memory and the number of processes: the live folder timer stops with no
  live page (`server/chat-apps.ts:631`).
- Tests that fail by chance: six commits built the phone host page again
  with only a new hash (`shared/app-frame/app-host.html:1`), and the new
  browser test of Point waits up to 30 s.

What v0.1.194 and v0.1.195 add to this table (the section "Changes up to
`26a102f16`" has the detail):

- The same work done or delivered two times: a page sent again by a move
  got a second card on Windows (`server/grok-assets.ts:67-70`).
- Process control on Windows: the cause was the two forms of a real path
  (8.3 short names).
- Tests that fail by chance, and a red main branch: `setup-import.test.ts`
  failed on each Windows shard of CI until `8e8a96ea8e`.

"Web pages no longer get owner access" (v0.1.113): the release text is not
in the clone. The commit `a5f9183bc` ("Harden local access", 2026-10-15) is
in v0.1.113 and in no earlier tag. Its message says that browser pages no
longer get the owner's loopback trust. That rule is about requests from a
browser to the local server, not about app frames. An app frame cannot make
that request: its `connect-src` allows only the CDNs or the declared hosts,
and `http` hosts only for a loopback MCP server (`csp.ts:18, 93-96, 132`).

## 9. Not verified

- The update to `26a102f16`: how the CSP of a frame lets the shell of
  `jsxFolderPageHtml` fetch the React file of its folder
  (`shared/app-frame/jsx-page.ts:282-288`). The CSP code did not change in
  the range.
- The update to `26a102f16`: if the two builds of `app-host.html` in
  `f14e7def1e` and `a4f3367465` come from the change of
  `packages/phone-protocol/src/wire.ts` or only from the build machine.
- The update to `26a102f16`: the span `b73c43d5e..eb9059671`. Its commits
  are not read for this file.
- The update to `26a102f16`: the tool search paths of item 4 were read
  from the code, not run.

- If a gate above `routes/chat-apps.ts` checks that a `client` session can
  see the conversation before `context` and MCP `rpc`. `request-auth.ts`
  only allows the path (`:419-420`). Point 8.5 depends on this.
- If the row is still written when `recordMcpAppCall` takes longer than the
  10 s of the observer. The route code in `chat-widgets.ts` was not read for
  this.
- The read-only check inside `DataEngine.pageQuery`. Only the test results
  are known (`bot-page-rpc.test.ts:87-102`). (In part answered at
  `741b0e8684`: the query runs in a read-only transaction. See the section
  "Changes up to `741b0e8684`", item 4.)
- The Electron navigation guard (`electron/app-frame-guard.mjs`) and the
  permission handlers. Only the smoke test that uses them was read.
- The native checks on iOS and Android. Only the comments in
  `host-page.ts:32-34` were read.
- The `'` prefix of escaped CSV cells comes from Papa Parse. Its code was
  not read. The tests show the result (`table-data.test.ts:28-38`). (Wrong
  since v0.1.190: the app's own `csvCell` adds it,
  `src/lib/table-helpers.ts:53-64`. If Papa Parse also quoted a cell with a
  space at its start or end is not verified, so the new export can quote
  fewer cells.)
- If the stored tool output of a step is redacted before it is stored. The
  route returns it as it is (`server/routes/threads.ts:197-199`).
- `server/redact.ts`, `server/mcp-gate.ts`, `server/mcp-remote-proxy.ts`
  and `appMountFor` in `server/mcp-gate-config.ts`. They are known from
  their tests only.
- What a page opened with "Open in browser" can reach in the system
  browser.
- Why direct turns pass the custom servers without the lent mounts to
  `turnMounts` (`index.ts:7786`), and the other path passes them
  (`index.ts:9674`).
- If Codex at Full access answers an app access form by itself
  (`server/drivers/codex-app-approval.ts`, `codex.ts` was read only at
  725-750 and 840-850).
- The publish route, the host of `*.<app>.page` and the headers of a
  published page. (Since v0.1.190 the owner-only page is read: its route,
  its headers and its CSP are in the section "Changes up to `54a74441f`".
  The public host is still not read.)
- `scripts/build-app-host.ts`, which builds `app-host.html`.
- Section 7, points 2 and 3: the CSP of our window in a `srcdoc` frame, and
  the frame in WebKit. Nothing was run.
- The release notes: the clone has no release text. The changelog page of
  its docs site reads them from GitHub
  (`apps/docs/content/docs/changelog/index.mdx:9-14`).

Not verified in the update to `238f2c67e`:

- That a page in the card of a chat can now fill the message box and offer
  the citation button. This is a reading of `AppMessage.tsx:205-210`,
  `:394-401` and the focus rule of `app-frame-host.ts`. No test checks it.
- That a command server of an MCP application whose program is under
  `/opt`, outside the browser folders, still runs in the bot box. The bot
  box now binds only the browser folders under `/opt` (`7af1a66f3`;
  `server/bot-box/plan.ts:215`, `:242`). It puts back the paths of the
  arguments, but not the command path (`plan.ts:194-202`, `:363`).
  `server/bot-box/box.ts` was not read.
- The line ranges of `server/system-prompt.ts` and
  `src/components/AttachmentPreview.tsx` in section 2 were not checked
  again at `238f2c67e`.

Not verified in the update to `54a74441f`:

- That the net change of `shared/app-frame/app-host.html` is only the hash
  and new short names. No source of the bundle changed in the range, but
  the reader did not check each changed word.
- What the sign-in gate answers to a request with no sign-in for an owner
  page link. The route gives 404 "Not found." to a signed-in caller who is
  not the owner (`server/routes/published-pages.ts:117-118`).
- If a live owner page reloads its open copies. The text of the bot for an
  owner page does not say so (`server/pages/publisher.ts:199`, against
  `:257`). `server/pages/publisher.ts` was read in the range 55-357, and
  `refreshLive` for owner pages was not read. (In part answered at
  `551b3a887f`: batch 25 read `publisher.ts` (358 lines) completely.
  `refreshLive` takes the owner records too, because `store.list` gives
  both files (`server/pages/store.ts:115-117`, `publisher.ts:297`). The
  owner branch posts nothing to the pages service (`publisher.ts:162-203`).
  The text for a public page is at `:258` now. If an open copy of an owner
  page reloads is still not verified.)
- That a touch selection never becomes a highlight. The page listens only
  to `mouseup` (`shared/app-frame/point.ts:451`). Nothing was run.
- That the click after a drag never picks the element. It depends on the
  order of `click` and the `setTimeout(0)` that clears the selection
  (`point.ts:452`, `:468`).
- `shared/app-frame/point.ts` was read in the ranges 1-140, 249-342 and
  370-487. `PageTools.tsx`, `AppMessage.tsx` and `server/pages/store.ts`
  were read in ranges. (Batch 25 read `server/pages/store.ts` (137 lines)
  completely at `551b3a887f`. The file did not change from `54a74441f`.)

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batch 23 checked the notes that batches 20 and 22 left for this feature.
Each line in this section is at `68e42e6e61`, the tag v0.1.198. Only the
backend was read (`MEMORY.md`, 2026-12-02).

A `git diff --stat 26a102f16 68e42e6e61` of the server files of this
feature (`server/chat-apps.ts`, `server/chat-apps-mcp.ts`,
`server/mcp-app-*.ts`, `server/routes/chat-apps.ts`,
`server/routes/bot-page-rpc.ts`, `server/page-files.ts`,
`server/app-docs.ts`, `server/pages/`, `server/tool-summary.ts`,
`server/mcp-http.ts`, `server/mcp-registry.ts`,
`server/drivers/chat-mcp-tools.ts`, `server/mcp-gate.ts`,
`server/mcp-remote-proxy.ts`, `server/message-db.ts`,
`packages/phone-protocol/src/app.ts` and `shared/app-frame/`) shows three
changes. `shared/app-frame/app-host.html` is built again in
`26a102f16..2bd09a761d` (only the hash, 3 lines). The other two are below.

1. **The masks of an MCP app row take the bot** (`6a5d8a1370`, #8718,
   v0.1.198: "Vault: mask a login only in the text of the bots allowed to
   use it").
   - Three texts of an MCP app now get the bot's id for the mask:
     - the done note and its link, with the id of the bot of the request
       (`server/chat-apps-mcp.ts:116-120`, called at `:343`);
     - the fallback text of the row, with the id of the bot of the tool
       call (`:254`);
     - the error text of the app's server, with the bot's id (`:286-291`,
       called at `:370` and `:402`).
   - `redactSecretsInText(text, botId)` first masks the held values. With
     a bot id it masks only the values held for that bot and for the bots
     that share its browser. With no bot id it masks every held value
     (`shared/redact.ts:149-157`, `:159-162`).
   - So a value of another bot's login stays as it is in these texts. A
     link that holds such a value is now kept on the done note. Before, the
     mask of every held value dropped it (`:119`).
   - The stored `toolResult` is still not masked (`:220-225`). Section 8,
     item 6 stays as it is.
   - [`write-only-secrets.md`](write-only-secrets.md) and
     [`vault-bitwarden.md`](vault-bitwarden.md) own the masks.
2. **The live pages after a restart read an index** (`c84d30bc90`,
   #8752, v0.1.198). `liveAppRows` gives the live rows that a server
   watches again after a restart (section 3.11, "Live folder page"). Its SQL now says
   `INDEXED BY messages_app` (`server/message-db.ts:679-684`). The
   comment says that, with no hint, `ORDER BY rowid` makes SQLite 3.53 and
   3.54 "read the whole table backwards instead of the app rows' index"
   (`:679-680`). The index covers only the app rows
   (`messages_app ON messages(at) WHERE kind = 'app'`, `:76`). The rows,
   the order and the limit of 100 do not change.
   [`store-and-data-format.md`](store-and-data-format.md) has the other
   changes of that commit.
   - Problem of section 5 of `changelog.md`: "One slow or stuck part
     blocks all the others" (v0.1.198: "A smaller Cloud wakes faster").
3. **Lines that moved.** From the citations of the section "Changes up to
   `26a102f16`" to `68e42e6e61`:

   | Cite at `26a102f16` | Line at `68e42e6e61` |
   |---|---|
   | `server/message-db.ts:680` (`liveAppRows`) | `:682-684`, with its SQL at `:681` |
   | `server/index.ts:11915` (the published pages) | `:11914` |
   | `server/index.ts:12407` (the file routes of the chat apps) | `:12406` |
   | `server/chat-apps-mcp.ts:253-255` (the row text, at `42f86aefd`) | `:254` |
   | `server/request-auth.ts:459-460`, `:81-85` | do not move |

## Changes up to `741b0e8684` (after v0.1.198)

This section covers five commits after the tag v0.1.198 (`68e42e6e61`).
`741b0e8684` is the `main` of the original project on 2026-12-07. No tag
contained these commits then, so no release note named them. (Changed in
v0.1.199: the tag v0.1.199 (`e096d48b4c`, 2026-12-08) contains all five.
Its note names only the cues. See the section "Changes up to
`551b3a887f`", item 4.) Each line in this section is at `741b0e8684`. Only the backend was read (`MEMORY.md`,
2026-12-02). The evals under `evals/tool-cues/` and the catalog goldens
were read only as diffs, to learn which tool text changed.

| Change | Commit | Date | File and line |
|---|---|---|---|
| Five tools open with a "Use for" cue, and each turn lists the cues | `442707e6ad` (#8708) | 2026-12-06 | `server/drivers/agents-tool-cues.ts:1-16`, `server/index.ts:8235`, `:9999`, `server/system-prompt.ts:323-324` |
| The cue of `show_html` covers a small tool, game or tracker, and its text explains page state | `7d66156ff2` (#8709) | 2026-12-07 | `server/drivers/agents-app-tools.ts:5` |
| An owner page that a crash left under its backup name is found again | `3c67e759f5` (#8909) | 2026-12-07 | `server/pages/owner-files.ts:34`, `:60`, `:69`, `:76-86` |
| `data_sql` cannot take the result table of a saved card | `7eb96f177e` (#8911) | 2026-12-07 | `server/data/tools.ts:616-619` |
| Two imports at the same time get different attach names | `33902d9563` (#8910) | 2026-12-07 | `server/data/tools.ts:512` |

1. **Tool cues: a bot uses a page, a chart or a choice card without a
   request** (`442707e6ad`).
   1. The commit message gives the reason: on Claude most agents tools are
      deferred, so a bot sees only their names before it chooses.
   2. Five tool texts now open with one sentence "Use for ...". For this
      file: `show_html` (`server/drivers/agents-app-tools.ts:5`) and
      `show_widget` (`server/drivers/agents-widget-tools.ts:6`). The other
      three are `coordinate_bots`, `start_thread` and `attach_file`
      (`server/drivers/agents-catalog.ts:185`, `:270`, `:330`).
   3. `toolCues` takes each listed tool whose text matches
      `^Use for ([^.\n]{1,160})\.`. It writes one line `<tool>: <use>.`
      under the heading "Call unasked when a request fits (ToolSearch loads
      by name):" (`server/drivers/agents-tool-cues.ts:3-4`, `:6-16`).
   4. The block has a limit in bytes. At the first tool that does not fit,
      the loop stops, so the tools after it get no cue (`:11-12`). The
      limit was 512 bytes in this commit. It is 640 at `741b0e8684`
      (`:1`), from a later commit of another feature (`2c91b4e170`, the
      cue of `app_settings`). A test wants six cues in less than 600 bytes
      (`server/drivers/agents-tool-cues.test.ts:30-37`).
   5. The prompt part `tool-cues` ("When to use tools") is in the prompt
      of a direct turn (`beginTurn`, `server/index.ts:8235`) and of a room
      member's turn (`runClaimedGroupMemberTurn`, `:9999`). It is there
      when the bot has the agents tools. The list comes from
      `availableTools(catalogProfileFromEnv(...))`, so a tool that is off
      gets no cue. A test checks that `OMB_TOOLS_OFF=pages` removes the cue
      of `show_html` (`agents-tool-cues.test.ts:37`).
   6. No engine capability gates the part. The heading names ToolSearch,
      the deferred-tool search of Claude, for each engine
      (`agents-tool-cues.ts:3`, `server/index.ts:8235`). This is read from
      the code.
   7. The cue lines come from the static tool texts of the catalog, not
      from model output.
2. **The words of the page tool** (`442707e6ad`, `7d66156ff2`).
   1. The `show_html` text now opens: "Use for a diagram, or a small tool,
      game or tracker to make: it runs here, not as a zip unless a file is
      asked for." (`server/drivers/agents-app-tools.ts:5`).
   2. "Forms and choices go in show_widget, plain data in a markdown table"
      became "Charts, forms and choices go in show_widget." (`:5`).
   3. The state part now says: `"state": await <app>.state.get(key) and
      set(key, value) keep its data, as localStorage throws here; a room's
      page gets no uses.` (`:5`). This agrees with the code: a room
      document gets `ROOM_CAN`, which has no data and no state
      (`shared/app-frame/document.ts:57`, `:76`).
   4. The cue of `show_html` does not name state, because a room page does
      not get it. A test checks this (`agents-tool-cues.test.ts:35`).
   5. Sizes. `442707e6ad` made the tool list 297 bytes smaller in each
      profile (the default profile went from 64,150 to 63,853 bytes in
      `server/drivers/agents-catalog-goldens/profiles.json`). `7d66156ff2`
      added 174 bytes (63,853 to 64,027). The wire budgets of
      `server/drivers/agents-catalog-wire.test.ts` went down with the first
      commit.
3. **The files of an owner page after a crash** (`3c67e759f5`).
   1. A save writes a staging folder, renames the page folder to
      `<id>.old`, then renames the staging folder to the page name
      (`server/pages/owner-files.ts:21-51`).
   2. Before this commit, a crash between the two renames left the whole
      page under `<id>.old`. A read and a check said "missing", so the
      owner link served nothing until the next save. An unpublish removed
      only the page folder. The `.old` folder stayed, and a later save of
      the same id brought the removed page back. The tests name both cases
      (`server/pages/owner-files.test.ts`, "finds a complete page after a
      restart between the directory renames" and "removes an interrupted
      replacement's backup instead of reviving it later").
   3. Now a private `restore` renames `<id>.old` back when the page folder
      is missing (`:82-86`). `save` (`:34`), `read` (`:60`) and `has`
      (`:69`) call it first. `remove` deletes `<id>.old`, then the page
      folder (`:76-80`).
   4. A read can now write: the owner link calls `read`
      (`server/pages/owner-links.ts:66`), and an unpublish of a page with
      no record calls `has` (`server/pages/publisher.ts:266`, `:267` at
      `551b3a887f`). A rename
      that fails inside `read` or `has` gives "missing" (`:59-64`,
      `:68-73`).
   5. A crash while the staging folder is written leaves
      `<id>.<12 hex>.tmp` (`:22`). No code removes such a folder. A search
      of `server/pages/` finds no listing of the folder. This was so before
      the commit.
   6. A new test of the stable link serves the earlier page after a
      restart in the middle of a replacement
      (`server/pages/owner-links.test.ts`, "serves the complete prior page
      after restarting during a directory replacement").
4. **The Data tools** (`server/data/tools.ts`, 922 lines, read completely
   for the first time).
   1. Why this file is here. A bot page with `uses: ["data"]` runs one
      read-only query on the bot's own database (section 3.10). The page
      may read the schemas `main` and `omb_results`
      (`server/data/page-query.ts:24`, found by search), so it can read the
      result tables of the Data cards. `pageQuery` runs inside `BEGIN
      TRANSACTION READ ONLY` and rolls back after
      (`server/data/engine.ts:426-444`). The `data_show` text says that a
      chart is drawn in the chat and a table gets an "Open in Data" link
      (`tools.ts:95`).
   2. Five tools (`tools.ts:50-119`): `data_load`, `data_describe`,
      `data_sql`, `data_show` and `data_export`. A call is checked against
      the schema of its tool with Ajv before it runs (`:121-131`).
   3. **The SQL gate** (`:141-226`). The verb decides, and the verb after a
      `WITH` list too, so `WITH … DELETE` is not a read (`:149`, `:160-181`).
      `EXPLAIN` classifies its operand (`:182-190`). `CREATE [OR REPLACE]
      [TEMP] TABLE|VIEW … AS …` passes only where the caller allows it, and
      only `data_sql` allows it (`:192-207`, `:604`). A statement with a
      non-ASCII space is refused, because DuckDB 1.5 reads a failed
      statement again with those spaces removed (`:150-154`).
   4. **Limits of an answer.** A cell keeps 2,000 characters. Then the
      rows lose 10% at a time until the JSON fits the byte limit
      (`:228-242`). Columns lose samples, then min and max, then all but
      name and type (`:247-258`).
   5. **Load** (`:396-458`, `:465-540`):
      - a Google Sheets address loads through its public CSV export, with
        a warning that the sheet must be shared by link (`:400-407`).
      - a `postgres://` or `mysql://` string is attached read-only, and
        each chosen table is copied. More than 25 tables need a `sheet`
        name (`:408-412`, `:460`, `:525-527`).
      - a URL uses `httpfs` or `azure`. A folder gets one glob for each
        suffix, with a pattern that ignores case (`:413-451`).
      - the recorded source has no password: `stripCredentials` removes a
        password in the address, a `password=` key and query keys that
        look like a token or a signature (`:374-387`).
      - a "filename" column of the file and the column that a multi-file
        reader adds can collide. The load then runs again with
        `source_filename` (`:485-493`).
      - the attached database is detached in a `finally` block
        (`:535-537`).
   6. **Run** (`:601-631`). A read that can be kept becomes a result table
      `omb_results.q_<n>`, or takes the name that the call gives. The
      engine writes it with `CREATE OR REPLACE TABLE`
      (`server/data/engine.ts:455-470`).
   7. **Show** (`:661-774`). Each sheet keeps a map of the card runs. A
      new edit of a card stops the edit before it (`:655-689`). An edit
      writes a new table `<card id>_<uuid>` and drops the old table only
      after the card points to the new one (`:719`, `:751-756`). A table
      that was not committed is dropped (`:772`). A failure marks the card
      `failed` (`:768`).
   8. **Export** (`:802-886`). The path must be inside the folders that
      the caller allows, after links are resolved (`:783-793`, `:814-817`).
      A file that exists gets a new name `-2`, `-3` and so on. A set of
      paths in progress stops two exports from taking the same name while
      each one waits (`:795-835`).
   9. **Errors** (`:888-922`). An error goes back as text with its code
      and hint, and the whole error object goes in `structuredContent`
      (`:894-896`).
5. **`data_sql` cannot take a card's table** (`7eb96f177e`).
   1. Before, `data_sql` with `name: "c_1"` ran `CREATE OR REPLACE TABLE
      omb_results.c_1 AS …`. That replaced the table that card `c_1`
      shows, and the SQL of the card stayed the same. So the card showed
      rows that its SQL did not make.
   2. Now a name that is the result table of a card, or the id of a card
      that runs and has no table yet, gets `invalid_input`: "Result name
      "<name>" belongs to a saved card." The hint says to choose another
      name or to update the card with `data_show` (`tools.ts:616-619`).
      `tableNameFrom` makes the name lower case first, so `C_1` is `c_1`
      (`:389-394`).
   3. Gaps that the code still has (read from the code, not run):
      - The check and the write are two steps with an `await` between them
        (`:617`, `:620`). A `data_show` that makes card `c_1` in that time
        is not seen.
      - The other direction is open. A named result `c_7` is allowed while
        no card `c_7` exists. A test keeps this on purpose ("keeps an
        existing unowned named result replaceable",
        `server/data/card-result-tables.test.ts`). The cards and the
        results share one counter (`server/data/sheet.ts:113-131`). So the
        next card can get the id `c_7`, and its first run writes
        `omb_results.c_7` over the named result.
      - The `CREATE` path of `data_sql` returns before the new check
        (`tools.ts:605-609`). A search of `server/data/engine.ts` and
        `tools.ts` finds no guard on a write to `omb_results`. So
        `CREATE OR REPLACE TABLE omb_results.c_1 AS …` may still replace a
        card's table (section "Not verified" below).
   4. Problem of section 5 of `changelog.md`: "The same work done or
      delivered two times, or lost".
6. **Two imports at the same time** (`33902d9563`).
   1. The attach name was `omb_src_<Date.now() in base 36>`. Two loads in
      one millisecond got the same name. The second `ATTACH` failed with
      "already exists", or the `DETACH` of one load removed the source
      that the other load still read (`server/data/load-attachment-aliases.test.ts`).
   2. Now the name is `omb_src_<a random UUID with no dashes>`
      (`tools.ts:512`).
   3. Problems of section 5: "'Busy' and races between bots" and "The same
      work done or delivered two times, or lost".
7. **A connection string in an error.** This is not a change of the range.
   It came out of the check of item 6.
   1. The `ATTACH` statement holds the whole connection string, password
      included (`tools.ts:513`). The recorded source is stripped, the
      statement is not.
   2. When a statement fails, the engine puts the statement in the error
      as `sql` (`server/data/engine.ts:202-210`, `:236-237`). The error goes
      to the bot in `structuredContent` (`tools.ts:894-896`).
   3. The same string is already in the input of the call (`source`,
      `tools.ts:55`). If a later step masks it in the stored tool output
      is not verified.
   4. Problem of section 5: "A secret or an access right in the wrong
      place".

**Problems of section 5 of `changelog.md` in this range.**

| Problem | Here | Where |
|---|---|---|
| State lost at a restart or a crash | Fixed: an owner page that a crash left under `.old` opens again. Open: staging folders that a crash leaves stay on disk | `server/pages/owner-files.ts:82-86`, `:22` |
| A feature added, then removed or reversed | A reversal of a rule for the bot: "data goes in a markdown table" (prompt and tool text) became "never a table of the same data" | `server/system-prompt.ts:323-324`, `server/drivers/agents-app-tools.ts:5` |
| The same work done or delivered two times, or lost | Fixed in part: a card's table is safe from a named `data_sql`. Open: the other direction, the `CREATE` path, and the gap between check and write | `server/data/tools.ts:605-620` |
| "Busy" and races between bots | Fixed: two imports in one millisecond | `server/data/tools.ts:512` |
| A secret or an access right in the wrong place | Open: the failed `ATTACH` statement goes back with its connection string | `server/data/engine.ts:210`, `server/data/tools.ts:894-896` |
| The size of the tool list | The tool list got 297 bytes smaller, then 174 bytes larger. The prompt gets a cue block of up to 640 bytes | `server/drivers/agents-tool-cues.ts:1` |
| A turn or a wait that does not end | None in these commits | |
| The approval model changed | None. A cue tells the bot to show a page or a card without a request, but a page or a card changes nothing by itself | |

**Lines that moved.** From the citations of the section "Changes up to
`68e42e6e61` (v0.1.198), batch 23" to `741b0e8684`:

| Cite at `68e42e6e61` | Line at `741b0e8684` |
|---|---|
| `server/message-db.ts:681` (the SQL of `liveAppRows`) | `:682` |
| `server/message-db.ts:682-684` (`liveAppRows`) | `:683-685` |
| `server/request-auth.ts:459-460` (the rule of `rpc` and `context` for a `client` session) | `:466`, one line. It is `:460` at `68e42e6e61` |
| `server/request-auth.ts:81-85` (`ownerOrAdmin`) | does not move |
| `server/index.ts:11914`, `:12406` | do not move |
| `server/host/published-apps.ts:135` (the "Only you" mark of an owner page) | `:137`, after `f5983d4a0b`. That commit lists a Netlify site once when the folders of several bots hold it: the key is `netlify-<siteId>` (`:159`) |

**Not verified in the update to `741b0e8684`:**

- That `CREATE OR REPLACE TABLE omb_results.c_<n> AS …` through `data_sql`
  replaces a card's table. Only a search for a guard was done.
- That a later step masks the connection string in the stored output of a
  failed `data_load`.
- How each engine reads the cue heading that names ToolSearch. Only Claude
  defers tools, says the commit message. Nothing was run.
- `server/data/page-query.ts` was not read beyond line 24, and
  `server/data/engine.ts` was read only at 125-145, 195-260, 372-480. So the
  page query check of section 9 is only in part answered: `pageQuery` runs
  in a read-only transaction (`engine.ts:430-431`).
- The evals in `evals/tool-cues/` were not read. They are not backend core.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers the range `741b0e8684..551b3a887f`. `551b3a887f` is the
`main` of the original project on 2026-12-08. The tag v0.1.199
(`e096d48b4c`, 2026-12-08) is inside the range. Each line in this section
is at `551b3a887f`, except where a line names another commit. Only the
backend was read (`MEMORY.md`, 2026-12-02).

A `git diff --stat 741b0e8684 551b3a887f` of the server files of this
feature (`server/chat-apps.ts`, `server/chat-apps-mcp.ts`,
`server/mcp-app-*.ts`, `server/routes/chat-apps.ts`,
`server/routes/bot-page-rpc.ts`, `server/page-files.ts`,
`server/app-docs.ts`, `server/pages/`, `server/routes/published-pages.ts`,
`server/host/published-apps.ts`, `server/pointed.ts`, `server/data/`,
`server/tool-summary.ts`, `server/mcp-http.ts`, `server/mcp-registry.ts`,
`server/message-db.ts`, `server/drivers/agents-app-tools.ts`,
`server/drivers/agents-pages-tools.ts`, `server/drivers/agents-tool-cues.ts`,
`packages/phone-protocol/src/app.ts` and `shared/app-frame/`) shows one
change of this feature: `server/pages/publisher.ts` and its test. Other
commits change `server/index.ts`, `server/request-auth.ts`,
`server/system-prompt.ts`, `server/mcp-gate.ts` and
`server/drivers/chat-mcp-tools.ts`. Items 5 and 6 give what that means for
this file.

| Change | Commit | Tag | File and line |
|---|---|---|---|
| A public page whose old page is gone gets a new link, and each older card of the page moves to the new link | `2fcfc4ec9a` (#8908) | v0.1.199 | `server/pages/publisher.ts:243-252`, test `server/pages/published-pages.test.ts:129-148` |
| (A batch 24 note) The `pointed` list takes page picks and comments on files | `3f823c0fb7` (#8786) | v0.1.199 | `server/pointed.ts:45`, `:49`, `:125` |

1. **Older cards move to the replacement link** (`2fcfc4ec9a`, 2026-12-07).
   The note of v0.1.199 has no line for this fix.
   1. The case. A bot published a folder as a public page. The page was
      later unpublished somewhere else, for example on another device of
      the same account. The bot then publishes the same folder again, with
      no `page_id`.
   2. The publish of the remembered page gets the failure `gone`. The
      server forgets the old record and publishes again with no page id,
      so the page gets a new id and a new link (`publisher.ts:217-221`).
   3. Before this commit, only a switch from owner-only to public carried
      the older cards (`earlierCards`) into the new record and drew them
      again. So after a replacement, the older cards kept the dead link.
      The new record had only the new card. An unpublish of the new page
      then drew only the new card as unpublished, and the older cards
      stayed "live".
   4. Now `moved` is true when the old record was owner-only or when the
      new page id is not the old one (`:243`). When `moved` is true, the
      new record gets the older cards (`:245`), and `patchOtherCards` draws
      each of them again with the new link (`:252`). It skips only the new
      card of this call (`:156-161`).
   5. The record merges its cards in this order: the cards of a record
      with the same id, then the older cards, then the new card. It keeps
      the last 50 (`server/pages/store.ts:28`, `:76`). So a later unpublish
      of the new page draws all of them as unpublished
      (`publisher.ts:98-107`).
   6. The comment above `patchOtherCards` already said "a visibility
      switch, or a public page that was replaced" before this commit
      (`:155`). The commit makes the code agree with it. The comment of
      `published` still names only "a visibility switch"
      (`server/pages/store.ts:69-71`).
   7. The test publishes one folder in two threads, deletes the page in the
      fake pages service, and publishes again. Each of the three cards
      shows the new id and link, the stored record lists all three, and an
      unpublish marks all three "unpublished"
      (`server/pages/published-pages.test.ts:129-148`).
   8. Gaps that the code still has (read from the code, not run). Each one
      was so before the commit:
      - The server forgets the old record before the second publish
        (`publisher.ts:219`). When that publish fails, the server forgets
        the new pending record too (`:229`) and returns the failure
        (`:230-239`). The older cards then keep the dead link, and no
        record lists them. A later unpublish cannot draw them again.
      - When the answer of the second publish is lost, the server writes
        an uncertain record with no older cards (`:206-207`, `:223-227`).
        The older cards are lost from the record in the same way.
      - The retry runs only for a publish with no `page_id` (`:218`). A
        live page names its page id (`:319`), so a live page that is gone
        is marked unpublished instead (`:322`).
   9. Problems of section 5 of `changelog.md`:

      | Problem | Here |
      |---|---|
      | The same work done or delivered two times, or lost | Yes. Fixed: older cards no longer keep a dead link after a replacement. Open: a failed or uncertain retry loses the older cards from the record (`:219`, `:229`, `:206-207`) |
      | A secret or an access right in the wrong place | No. The publish by `page_id` still finds the record by the id only (`:117`, `:149`), as before |
      | A file written over after a failed read | No change. `published-pages.json` and `owner-pages.json` still read as empty after a failed read (`server/pages/store.ts:40-49`) |
      | A turn or a wait that does not end | No |
      | The approval model changed | No |
      | A feature added, then removed or reversed | No |

2. **The publisher and the page store, read completely.** Batch 25 read
   `server/pages/publisher.ts` (358 lines) and `server/pages/store.ts` (137
   lines) completely. Facts that the earlier sections did not have:
   1. One publish at a time for each bot and source, and an update also
      waits on its page. An unpublish waits for both, "so an update's late
      answer can't bring back its record" (`publisher.ts:84-96`,
      `:136-142`, `:353-354`).
   2. A page that may be public is recorded before its upload, so that it
      can always be taken down (`:204-213`). A lost answer gives a card
      that says the page "may be live" (`:42`, `:223-227`).
   3. The limit card of the plan shows once in a conversation. The server
      keeps at most 500 such conversations in memory (`:81-82`,
      `:230-237`).
   4. `refreshLive` takes each live record of both files (`store.ts:115-117`,
      `publisher.ts:297`). A page waits at least 60 s after its last
      publish, and 10 minutes after a folder that cannot be published
      (`:53-56`, `:298`, `:313`). A record whose bot no longer reads the
      folder stops being live (`:299-303`).
   5. The store keeps at most 5,000 records and 50 cards for each record
      (`store.ts:28`). It writes the whole file with `writeFileAtomic` and
      mode 0600 (`:51-54`).

3. **Page picks and comments on files in one list** (`3f823c0fb7`,
   2026-12-07, in `68e42e6e61..741b0e8684`). Batch 24 did not apply this
   note to this file. `server/pointed.ts` does not change in
   `741b0e8684..551b3a887f`.
   1. `pointed` of `POST /api/bots/:id/messages` is one list of page picks
      and comments on files, 1 to 100 items
      (`server/pointed.ts:45`, `shared/app-frame/point.ts:30`).
   2. The refusal text is now "pointed must list 1 to 100 parts of a page
      or comments on files in this conversation." (`server/pointed.ts:49`).
      A comment from another conversation gets "a comment on a file can
      only be sent in the conversation it was made in." (`:50`, `:95`).
   3. The page block, with its note "To change them, call show_html with
      that page's app_id.", goes into the message only when the message
      has page picks (`:82`, `:125`). Each picked page must still be a
      bot page in this conversation, else 404 (`:105-106`).
   4. The page pick schema is at `:14-26`. The line of a range pick is at
      `:112`, and the page block at `:110-121`.
   5. A message with only comments on files needs no typed text. A
      message with only page picks still needs text
      (`server/routes/bot-messages.ts:268`, `server/pointed.ts:84-86`).
   6. The release note of v0.1.199 says: "**Word, spreadsheet, PDF and
      code files open beside the chat.** Select part of one to leave the
      bot a comment." (`announcements/releases.json:24`). The file side of
      this feature belongs to [`bot-attachments.md`](bot-attachments.md).

4. **The release note of v0.1.199 for the commits of batch 24.** The tag
   v0.1.199 (`e096d48b4c`) contains `442707e6ad`, `7d66156ff2`,
   `3c67e759f5`, `7eb96f177e`, `33902d9563` and `2c91b4e170`
   (`git merge-base --is-ancestor`). The note has one line for them:
   "**Asked for a small tool, a bot opens it working in the chat,** and
   bots use charts, choice cards and pages without being asked."
   (`announcements/releases.json:25`). It names the cues of items 1 and 2
   of the section "Changes up to `741b0e8684`". It has no line for the
   repair of owner page files or for the two fixes of the Data tools.

5. **Other commits that change a cited file.** They belong to other
   features. This file records them only so that its lines stay correct.
   1. `bfefcb28e6` (#8996) puts a "list front" in the gate. For a slow
      server, the Claude CLI gets the last saved answers of the server
      while the server starts (`server/mcp-list-front.ts:1-14`). A mount
      that observes MCP applications never uses the saved answers. The
      comment says: "an MCP app's view needs the live handshake, so those
      always wait for it." (`server/mcp-gate.ts:403-405`). The gate still
      refuses a call to an app-only tool (`:369`) and drops app-only tools
      from the list (`:461-464`).
   2. `37e62952ef` (#8982) changes `server/drivers/chat-mcp-tools.ts`
      (977 lines). The lines of the observer path at `551b3a887f`: the
      import at `:21`, the `initialize` cancel comment at `:327`, the tool
      list with the UI extension at `:363-388` (the `modelVisible` filter
      at `:388`), the observer map at `:532`, `new AppObserver` at `:569`,
      `CONFIGURED_STARTS_AT_ONCE` at `:92` with the start slots at
      `:762-764`, and `returned` at `:886`. These moves span
      `26a102f16..551b3a887f`. This file did not split them by commit.
   3. `016ad5873d` and `74723688cc` change `server/request-auth.ts`. The
      cited lines do not move: the rule of `rpc` and `context` for a
      `client` session at `:466`, `ownerOrAdmin` at `:83-85`.
   4. `37e62952ef` changes `server/system-prompt.ts` (`computerPrompt`
      only). The widget rule stays at `:323-324`.

6. **Lines that moved.** From the citations of the section "Changes up to
   `741b0e8684`" and older sections to `551b3a887f`:

   | Cite | Line at `551b3a887f` |
   |---|---|
   | `server/pages/publisher.ts:243-251` (owner to public, at `54a74441f` and `741b0e8684`) | `:243-252` |
   | `server/pages/publisher.ts:264-273` (an unpublish of an owner page) | `:265-274` |
   | `server/pages/publisher.ts:266` (`has` for a page with no record) | `:267` |
   | `server/pages/publisher.ts:257` (the live text of a public page) | `:258` |
   | `server/pages/publisher.ts:351-353` (an unpublish by `page_id`) | `:352-354` |
   | `server/pages/publisher.ts` lines before `:243` | do not move |
   | `server/index.ts:8235`, `:9999` (the prompt part "tool-cues") | `:8234`, `:9998` |
   | `server/index.ts:11914` (the published pages) | `:11913` |
   | `server/index.ts:12406` (the file routes of the chat apps, the local apps and the published pages) | `:12459` |
   | `server/message-db.ts:683-685` (`liveAppRows`) | do not move |
   | `server/request-auth.ts:466`, `:83-85` | do not move |
   | `server/system-prompt.ts:323-324` | do not move |
   | `server/host/published-apps.ts:137` | does not move |

**Not verified in the update to `551b3a887f`:**

- The three gaps of item 1.8. They are read from the code. No test makes
  the second publish fail or lose its answer.
- That a phone or another client draws a moved card with the new link. Only
  the server patch was read (`publisher.ts:156-161`).
- `server/pointed.ts` (131 lines) was read completely at `551b3a887f`,
  but `shared/file-comment.ts`, which it imports, was not read.
- `server/mcp-list-front.ts` was read only at `:1-30`.
- `server/drivers/chat-mcp-tools.ts` was read only by search for the lines
  of item 5.2.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers the range `551b3a887f..3597bf62b6`. The tag v0.1.200
is `a475ee0999` (2026-12-09). The tag v0.1.201 is `3597bf62b6`
(2026-12-10). Each line in this section is at `3597bf62b6`, except where a
line names another commit. Only the backend was read (`MEMORY.md`,
2026-12-02).

| Change | Commit | Tag | File and line |
|---|---|---|---|
| A live page tells the person when its folder stops making a page, and wakes the bot for a size refusal | `76bee28698` (#9330) | v0.1.201 | `server/chat-apps.ts:502-547`, `:633-752`, `server/host/live-page-wake.ts:16-27` |
| The index.html of a folder page can be 2 MiB, not 256 KiB | `76bee28698` (#9330) | v0.1.201 | `packages/phone-protocol/src/app.ts:12-14`, `server/chat-apps.ts:71-86` |
| A refusal of a page bundle has a type | `76bee28698` (#9330) | v0.1.201 | `server/pages/bundle.ts:46-56`, `:143-144`, `:152`, `:187`, `:195` |
| The live page test uses the root of the temp folder (Windows) | `3597bf62b6` (#9342) | v0.1.201 | `server/chat-apps.test.ts:1121-1123` |

The file `announcements/releases.json` at `3597bf62b6` has no note for
v0.1.201. Its newest note is v0.1.200 (`announcements/releases.json:7`).

1. **The index.html of a folder page can be 2 MiB** (`76bee28698`).
   1. `APP_LIMITS` has a new limit `pageIndexBytes` of 2 MiB: "A folder
      page's index.html (show_html `path`), UTF-8 bytes: as much as an MCP
      server's UI, which every client loads" (`app.ts:13-14`).
   2. `htmlBytes` stays 256 KiB. It is now only for `html` and `jsx`
      (`app.ts:11-12`).
   3. `bundlePage` checks the index.html against `pageIndexBytes`. Over
      the limit, it returns the refusal `page-too-large` and the text
      "index.html is N bytes, over the 2097152-byte limit for a page's
      index.html. Keep the data out of it: save it in files beside
      index.html and fetch them from the page by relative path."
      (`chat-apps.ts:79-82`). Before, the limit was `htmlBytes`, and the
      text was "path: index.html is over the 262144-byte limit; move data
      into files beside it." (`chat-apps.ts:71-72` at `551b3a887f`).
   4. `bundlePage` returns the refusal `no-index` for a folder with no
      index.html (`chat-apps.ts:74`). `folderPage` now adds the prefix
      "path: " to each refusal (`:88-97`).
   5. The tool text changes. `show_html` now says "html or jsx at most
      256 KB, a folder's index.html 2 MB". The `live` field adds "keep
      its data in files beside index.html"
      (`server/drivers/agents-app-tools.ts:5`, `:17`). The folder limit
      stays 5 MB and 200 files
      (`packages/phone-protocol/src/published-page.ts:41-42`).
   6. The skill `skills/data-dashboards/SKILL.md` says the same limits.
      "A live folder page never embeds its data in index.html"
      (`skills/data-dashboards/SKILL.md:70-71`).
   7. Test: "shows and reloads a folder page whose index.html is past the
      256 KB inline limit, up to 2 MB" (`chat-apps.test.ts:698`).
   8. Problems of section 5 of `changelog.md`: none. The limit is larger,
      but the folder limit of 5 MB is still the cap of the whole page.

2. **A page bundle refusal has a type** (`76bee28698`).
   `PageRefusal` is `page-too-large`, `folder-too-large`, `too-many-files`
   or `no-index` (`server/pages/bundle.ts:46`). `PageBundleError` keeps it
   in `refusal` (`:48-56`). The single-file check gives `page-too-large`
   (`:152`). The folder check gives `too-many-files` (`:143-144`) and
   `folder-too-large` (`:187`). A folder with no index.html gives
   `no-index` (`:195`). The texts do not change.

3. **A live page that stops updating is "held"** (`76bee28698`). Before
   this commit, a folder that could not make a page was read again only on
   its next change, and the card kept the last page with no sign. Now:
   1. The wire type. `AppLiveHeldReason` is the four reasons of item 2
      and `missing` (`app.ts:114`). `AppLiveHeld` has `reason`, `detail`
      ("The host's own words for it, as the bot is told (English, no page
      content)"), `since` and `told` (`:117-124`). The card has
      `liveHeld` while the folder cannot make a page (`:163-164`).
   2. The refusal. `liveRefusal` maps a `PageBundleError` with a
      `refusal` to that reason and its message. A 404 or `ENOENT` gives
      `missing` with the text "The folder is gone, or is no longer where
      the page was shown from. Put it back, or call update_html with the
      page's new path." Any other error gives null, and the read is tried
      again after 60 s (`chat-apps.ts:512-525`, `:672-675`).
   3. `reload` calls `refuse` for each refusal: a folder that is gone
      (`pageSignature` null, or a bundle from another folder), a refused
      bundle and a refused `bundlePage` (`:637-676`). `refuse` keeps
      `since` from the entry, else from the card, else now (`:633-635`).
      So after a restart the grace does not start again.
   4. The grace. `showHeld` writes `liveHeld` on the card only when the
      refusal is 15 s old or more (`LIVE_HELD_GRACE_MS`, `:507`). It
      writes again only when the reason or the text changes, and it keeps
      `told` (`:678-686`). "a folder half written, or rewritten in place,
      makes a page again well within it" (`:505-506`).
   5. The end of a hold. A good reload clears `entry.held` (`:666`).
      `replacePage` drops `liveHeld` from the card, also when the page is
      the same document (`:185-191`). A new version from `update_html`
      clears the hold (`:721-725`). When the bot can no longer read the
      folder, the card drops `live` and `liveHeld` (`:729-735`).
   6. A backup. `showHeld` and the wake run only when the server is not
      paused (`:742`, `:747`). Test: "writes nothing and wakes nobody while
      the workspace is being backed up" (`chat-apps.test.ts:1150`).

4. **The bot is woken for a size refusal** (`76bee28698`).
   1. Which reasons. Only `page-too-large`, `folder-too-large` and
      `too-many-files` wake the bot. "A folder with no index.html, or none
      at all, is also what a rewrite in progress or a deliberate clean-up
      looks like, so the card says so but no bot is started"
      (`chat-apps.ts:545-547`).
   2. One note for each conversation. `wakeHeld` collects each held page
      with a wake reason, no `told`, and a `wakeAt` in the past. It groups
      them by thread and sends one note for each thread (`:688-711`). The
      bot is the speaker of the first page (`:695`, `:699`).
   3. The note. `liveHeldPrompt` starts with "[Live page: A live page you
      showed in this chat has stopped updating, because its folder no
      longer makes a page." It lists each page as its title, `app_id`,
      folder and the refusal text. Each of the three goes through
      `quoteInNote` (`:535-543`). `quoteInNote` puts `(` and `)` in place
      of `[` and `]` and redacts secrets
      (`server/peer-provenance.ts:25-30`). The note tells the bot to keep
      the data in files beside index.html, or past a few MB in its
      database with `uses "data"`. It tells the bot to check the fix with
      `update_html` and to tell the person in a sentence what changed.
   4. The host side. `createLivePageWake` answers `skip` when the bot is
      gone, when the thread is a room, or when the thread is not the
      bot's own direct chat. It answers `busy` when a turn runs or waits
      there. Else it calls `startTurn` with `cardContinuation: true`,
      `ownRoot: true` and the origin `OUTSIDE`. An error gives `refused`
      (`server/host/live-page-wake.ts:16-27`). The server wires it with
      `directChatOf` and `threadBusy || queuedThreadPosition !== null`
      (`server/index.ts:11886`). Tests:
      `server/host/live-page-wake.test.ts:16`, `:22`, `:30`.
   5. The answers. `started` writes `told` on the card, but only when
      `since` is still the same hold (`chat-apps.ts:704-708`). `refused`
      asks again after 5 minutes (`LIVE_WAKE_RETRY_MS`, `:509`, `:701`).
      `skip` never asks again for this hold (`:702`). `busy` asks again at
      the next check, 5 s later.
   6. The wait. `refreshOnce` starts `wakeHeld` and does not wait for it:
      "Starting a turn can take a while; the next check must not wait for
      it" (`:746-747`). `refreshLive` and `settleLive` wait for it
      (`:753`, `:781`). The backup flush calls `settleLive`
      (`server/index.ts:11850`).
   7. Test: "wakes the bot once for every held page in a conversation, and
      not again on a later check or after a restart"
      (`chat-apps.test.ts:1001`). Test: "clears once a reload works, even
      to the same page as before, and a later refusal wakes the bot once
      more" (`:1100`).

5. **Can a wake loop or not end?** Read from the code, not run.
   1. One hold wakes the bot once. `told` is on the card row, so a restart
      does not wake it again (`chat-apps.ts:683`, `:692`).
   2. A fix by the bot that still fails keeps the hold and its `told`
      (`:683`). The bot is not woken again. But `update_html` gives a new
      document, and a new document clears the hold (`:721-725`). If the
      folder of the new document still refuses, a new hold starts with no
      `told`, and after 15 s the bot is woken again. So a bot that keeps
      sending a page that its folder cannot make gets a new wake after
      each attempt. Nothing caps the wakes of one page. The `update_html`
      call itself returns the refusal at once when the folder is refused
      (`:88-97`), so a refused call makes no new document. Only a call
      that works and a folder that breaks again starts this cycle.
   3. A `refused` answer asks again every 5 minutes with no cap. The time
      is kept only in memory (`:607`, `:701`). A turn that cannot start,
      for example because the workspace is paused for maintenance
      (`workspaceMaintenance.assertAvailable`, `server/index.ts:7423`),
      gives `refused`.
   4. A `skip` answer is kept only in memory (`:702`). After a restart, the
      server asks the host again. The host skips again, so no turn starts.
   5. `startTurn` returns after the setup of the turn
      (`server/index.ts:7375`, `:8464`). The run itself is a `void async`
      block (`:7623`). So `settleLive`
      waits only for the setup, not for the whole turn. If the setup does
      not end, `settleLive` and the backup flush do not end. This was not
      seen in a test.
   6. A wake that starts during a backup flush is possible. `wakeHeld`
      checks `paused` before each thread (`chat-apps.ts:697`). After the
      flush, the backup checks again that the work is idle
      (`server/workspace-backup-maintenance.ts:21-27`). A turn that the
      wake started then makes the backup refuse with "still finishing
      background work". It does not corrupt the backup.

6. **The wake turn and the approval model.** Read from the code, not run.
   1. The turn is a new turn that no person started. It runs at the
      approval level of the bot in that conversation. Its origin is
      `OUTSIDE`, not `OUTSIDE_EVENT`
      (`server/peer-provenance.ts:21-22`). So it is not the person's
      request, and on a Team Cloud it is not confined as an outside event
      (`server/host/outside-lineage.ts:73-81`). It is a `cardContinuation`,
      so the server makes a message for it that it does not store
      (`server/index.ts:7524`).
   2. The note is built by the host. It holds the stored title of the
      page, which the model wrote earlier, the folder path and the refusal
      text. All three are escaped. `AGENTS.md` asks that text that opens a
      delegated turn is built from stored data. The title is stored data
      that a model wrote.
   3. Problems of section 5 of `changelog.md`: "A turn or a wait that does
      not end" (item 5.5) and "The approval model changed" (a turn that no
      person started). The 2 MiB limit (item 1) is a change of a limit,
      not "A feature added, then removed or reversed".

7. **The Windows test** (`3597bf62b6`, 2026-12-10). The test of item
   3.5 gives `liveRoots` the root of the temp folder,
   `parse(tmpdir()).root`, in place of `/`. On Windows `/` is the root of
   another drive (`chat-apps.test.ts:1121-1123`). Only the test changes.

8. **Other commits that change files this file cites.** These commits are
   in the range. This file gives only what moves its lines.
   1. `e6447a8aed` (v0.1.200) adds picks from the bot's browser to the
      `pointed` list. `AppPointedRef` gets `picture?`. The text `BAD` is
      now "pointed must list 1 to 100 parts of a page or the browser, or
      comments on files in this conversation." (`server/pointed.ts:52`).
      The release note says "Point at part of a page in the bot's browser
      and attach a note saying what to change."
      (`announcements/releases.json:22`). This file does not read the
      browser pick.
   2. `abb4627265` gives `server/chat-apps-mcp.ts` a `signedInServer`, and
      `server/mcp-app-connections.ts` capabilities and a private `client()`
      helper. These files were not read again.
   3. `b7974662a0` and `33b48293fd` build `app-host.html` again. That is
      UI, not read.

9. **Lines that moved.** From the citations of the older sections to
   `3597bf62b6`:

   | Cite | Line at `3597bf62b6` |
   |---|---|
   | `server/chat-apps.ts:495-498` (the live limits) | `:502-510` |
   | `server/chat-apps.ts:69`, `:81-90` (`bundlePage`, `folderPage`) | `:71-86`, `:88-97` |
   | `server/chat-apps.ts:514` (`app-state`) | `:570` |
   | `server/chat-apps.ts:553` (`disarmLive`), `:634` (`refreshLive`), `:663` (`close`) | `:611`, `:753`, `:782` |
   | `server/message-db.ts:683-685` (`liveAppRows`), `:682` (its SQL) | `:669-671`, `:668` |
   | `server/index.ts:8234`, `:9998` (the prompt part "tool-cues") | `:8223`, `:9994` |
   | `server/index.ts:11913` (the published pages) | `:11893` |
   | `server/index.ts:12459` (the file routes) | `:12443` |
   | `server/request-auth.ts:466` (`rpc` and `context`) | `:482` |
   | `server/request-auth.ts:83-85` (`ownerOrAdmin`) | `:92-94` |
   | `server/system-prompt.ts:323-324` (`WIDGET_PROMPT`) | `:340-341` |
   | `server/pointed.ts:45`, `:49`, `:82`, `:125` | `:47`, `:52`, `:86`, `:131` |
   | `server/drivers/chat-mcp-tools.ts:327`, `:388`, `:569`, `:762-764`, `:886` | `:337`, `:398`, `:579`, `:772-774`, `:896` |
   | `server/mcp-gate.ts:369`, `:461-464` | do not move |

**Not verified in the update to `3597bf62b6`:**

- The wake was read from the code. No test runs a whole wake turn with a
  real engine. The cycle of item 5.2 and the backup case of item 5.6 are
  not in a test.
- `startTurn` and `beginTurn` (`server/index.ts:7375-8464`) were read only
  for the lines of items 5 and 6. What a turn with the origin `OUTSIDE`
  may do, beyond the lines of item 6.1, was not followed.
- `server/pages/bundle.ts` (281 lines) was read only as the diff and at
  `:40-60` and `:238-254`.
- `skills/data-dashboards/SKILL.md` was read only for its limit lines.
- `server/index.ts` was read in ranges only. The ranges are in the report
  of this update.
- `server/chat-apps-mcp.ts` and `server/mcp-app-connections.ts` were not
  read again (item 8.2).
