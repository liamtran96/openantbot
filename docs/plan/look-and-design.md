# Plan: The look and design

The proposals from the research file
[`../research/features/look-and-design.md`](../research/features/look-and-design.md)
(batch 13, reference commit `95f3c9f16`). The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** P691 goes to step 8, and P690 (option b) adds a field to step
  6. P693 goes to a window step after step 1. P692, P694 and P695 go to a
  theme step after step 8 and the `app_settings` tool. P696 goes with the
  first animation in `bot-desktop`. P697 goes to the step that renders the
  Markdown of a bot. P698 is a later window step. P699 and P700 wait for
  P669 and P551.
- **State:** all open. Decide P689 and P690 first: they are new decisions,
  and each one changes what a later step may build.
- **Updated on 2026-12-12 to commit `3597bf62b6` (v0.1.201).** No backend
  change and no new proposal. New lines, and one UI fact for P693, are in
  the section "Update to `3597bf62b6`", at the end of this file.
- **Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** Only
  the range `eb9059671..26a102f16`. New proposals: P1528 to P1531, at the end
  of this file. No proposal is overtaken.
- **Updated on 2026-12-01 to reference commit `54a74441f`** (v0.1.190).
  New proposals: P1124 and P1125, at the end of this file. P690 has a new
  fact. The lines of `shared/theme.ts` in P689 are at `54a74441f`.
- **The main finding:** a theme that a bot writes can restyle any element of
  the window, also the approval and question cards, and the change needs no
  approval (`shared/theme.ts:107-118`, `:147-148` at `54a74441f`,
  `server/themes/tool.ts:77`). The UI mode of the reference changed three
  times, and one change deleted eight settings of the person
  (`src/lib/new-look.ts:17-18`, `:53`).

## Proposals

Decide P689 and P690 first.

### P689. Theme CSS cannot reach the cards that ask the person (a new decision, before any theme step)

- Kind: a decision. Better than the reference.
- **Problem in the reference:** a theme may restyle any element. The checks
  block only loads (`shared/theme.ts:107-118` at `54a74441f`). The theme
  guide gives `[data-look="approval-card"]` and `[data-look="ask-card"]` as
  stable hooks (`shared/theme.ts:147-148` at `54a74441f`). The theme change needs no approval, because
  its tier is "safe" (`server/themes/tool.ts:77`,
  `server/app-settings/host.ts:144-150`). So a bot that a prompt injection
  controls can hide the Deny button of an approval card, or relabel it with
  `content:`, in one tool call. The only guards are the check that the
  person started the turn (`host.ts:206-207`) and one sentence in the tool
  description. This is the release problem "A secret or an access right in
  the wrong place" (`changelog.md` section 5). No release note names this
  case. The research agent found it by reading the code and did not
  reproduce it.
- Options:
  - (a) Theme CSS applies with `@scope (body) to ([data-trusted])`, and the
    approval and question cards carry `data-trusted`.
  - (b) The cards render in a shadow root that theme CSS cannot select.
  - (c) Themes have tokens only and no free CSS.
- Recommended: (a) or (b), because (c) drops a feature of the reference.
  The choice depends on how our CSP
  (`crates/bot-desktop/tauri.conf.json:28`, `style-src 'self'`) treats an
  adopted stylesheet. Not verified.
- Decision text if accepted: "Theme CSS never reaches the surfaces that ask
  the person." Also an open risk in D13: how the CSP
  `default-src 'self'; style-src 'self'` treats an adopted stylesheet and
  custom properties set from script. The reference uses both
  (`src/lib/theme/theme-css.ts:74-81`, `src/lib/theme/runtime.ts:81-86`).
- Why: a look must never change what the person allows.

### P690. Decide if we have two modes; if yes, a switch never deletes a setting (a new decision, before the first mode-gated UI)

- Kind: a decision. Better than the reference.
- **Problem in the reference:** the mode changed three times: Simple by
  default in v0.1.94 (`b9ab44b97`), Simple as the only mode in v0.1.151
  (`1de1164d5`), Advanced back in v0.1.152 (`6f83379a8`). The v0.1.151
  start deleted eight settings of the person (`src/lib/new-look.ts:17-18`,
  `:53`), and v0.1.152 did not bring them back. A test pins that loss
  (`src/lib/new-look.test.ts:160-168`). This breaks the rule of the
  reference itself (`DESIGN.md:394`). The release problem: "A feature
  added, then removed or reversed" (`changelog.md` section 6, "The UI
  mode").
- Options:
  - (a) One level only, as our window is now.
  - (b) Two modes. The mode is one field in the settings of step 6, not one
    value for each browser. A setting that only Advanced mode shows stays
    stored when the mode changes. The UI gates by the mode in one place,
    not in 199 files.
- Reference files: `src/lib/interface-mode.ts:7`, `:26-31`;
  `src/lib/new-look.ts:13-21`, `:40-56`; `src/lib/simple-only.ts:2`;
  `server/routes/app-settings.ts:29-48`;
  `server/app-settings/registry-window.ts:10-14`; `DESIGN.md:378-394`.
- Why: each reversal of the reference left dead code (`SIMPLE_ONLY` in 8
  files) and lost data.
- **New fact at `54a74441f` (v0.1.190, commit `04eeb54b6`).** The refusal
  of `registry-window.ts:10-14` is gone. In Simple mode a bot can now change
  a setting that only Advanced mode shows. The server saves it, and its card
  adds "(shows in Advanced mode)"
  (`server/app-settings/registry-window.ts:10-12`, `:24-27`, `:30-33`).
  "Threads in the sidebar" now applies in Simple mode, when the person
  turned it on (`src/lib/thread-preferences.ts:27-35`,
  `src/lib/window-prefs.ts:48`). So the reference moved towards option (b):
  a setting stays stored when the mode does not show it. The setting is
  still one value for each browser, and the mode still gates the UI in many
  files.

### P691. One change of the look is one transaction (step 8)

- Kind: a change of a step. Better than the reference.
- **Problem in the reference:** a change writes the theme file, then
  `active.json`, then `history.json`, as three files
  (`server/themes/store.ts:178-184`). A crash between them leaves a change
  with no history entry, so it cannot be undone. The release problem:
  "State lost at a restart or a crash" (v0.1.24, v0.1.74, v0.1.107,
  v0.1.165).
- What: the themes, the worn look and the history are rows of the SQLite
  store. One transaction writes the change and its history row.
- Reference: `server/themes/store.ts:176-184`,
  `server/themes/history.ts:46-51`, `server/atomic.ts:57-81`.
- Why: the rule of `AGENTS.md`: "Every state change in the runtime writes
  the row and its event in one transaction".

### P692. The Undo of a look change undoes only that change (the theme step, with P691)

- Kind: a choice. Better than the reference. A judgment call: no release
  problem names it.
- **Problem in the reference:** the card keeps the newest history number
  before the change (`server/themes/tool.ts:79`), and a restore undoes each
  entry after it (`server/themes/history.ts:58`). The stale check compares
  only the name of the worn theme (`tool.ts:72-75`, `host.ts:268-269`). So
  an Undo on an old card also undoes a later edit of the same theme, with
  no warning.
- Options:
  - (a) The stale check compares the whole look and the theme rows that the
    change wrote. A later change makes the card stale (recommended).
  - (b) Keep the reference: Undo goes back to the history number.
- Reference: `server/themes/tool.ts:70-80`, `server/themes/history.ts:58`,
  `server/app-settings/host.ts:264-270`.

### P693. Skins as token sets, a default that follows the system, a contrast test (a window step after step 1, a change of D16)

- Kind: a change of D16. Option a follows the reference.
- The reference: 13 skins as `[data-skin]` blocks (`src/styles.css:285` to
  `:1092`), `system` follows the OS (`src/lib/skins.ts:32-40`), and a CI
  script checks text at 4.5:1 and focus at 3:1
  (`scripts/check-skin-contrast.mjs:147-203`).
- Ours: five backdrops, each with a fixed colour mode
  (`docs/backgrounds.md`,
  `crates/bot-desktop/ui/src/features/backdrop/backdrops.ts`), and a choice
  that is not stored (`crates/bot-desktop/ui/src/app/App.tsx:18`).
- Options:
  - (a) Follow the reference: keep the Astryx theme as the token source,
    add a `data-skin` set of token overrides (start with Midnight and
    Daylight, the two reference skins, `DESIGN.md:107-109`), default
    `system` (`src/lib/skins.ts:32-40`), store the choice with the window
    settings (`src/lib/skins.ts:39`), and add a contrast test. The backdrop
    picture stays as the picture of a skin.
  - (b) Keep our five backdrops with a fixed mode (D16). Then D16 says
    "Different from the reference: each backdrop fixes the colour mode",
    with its reason.
- The sidebar width: (a) 280 px as the reference (`DESIGN.md:195`,
  `src/lib/sidebar-preferences.ts:171-175`), or (b) keep 320 px
  (`crates/bot-desktop/ui/src/features/sidebar/Sidebar.tsx:150`, D16).
- Also a rule for D16: a contrast test for each token set
  (`scripts/check-skin-contrast.mjs:147-203`).

### P694. A reset of the look stays reset (the theme step)

- Kind: a choice. Better than the reference. A judgment call: no release
  problem names it.
- **Problem in the reference:** the reset key and "Stop using" do not read
  the answer of the server (`src/lib/theme/runtime.ts:144-153`,
  `:162-167`). When the write fails, the next start wears the broken theme
  again (`runtime.ts:125-135`, `src/main.tsx:86`).
- Options:
  - (a) The safe look stays on until the server confirms the reset, and the
    window says when the reset did not reach the server (recommended).
  - (b) Keep the reference.

### P695. The history keeps what a restore needs (the theme step, with P691)

- Kind: a choice. Better than the reference. A judgment call: no release
  problem names it.
- **Problem in the reference:** a snapshot keeps the names of pictures, not
  their bytes (`server/themes/history.ts:18-20`). A delete removes the
  pictures at once (`store.ts:264`). So a restore gives a theme with
  missing pictures (`store.ts:210-213`). A delete of a theme that is not
  worn records nothing (`store.ts:261-265`).
- Options:
  - (a) A deleted theme and its files stay until the last history row that
    names them is gone, and a delete is a history row (recommended).
  - (b) Keep the reference.
- Reference: `server/themes/history.ts:18-20`,
  `server/themes/store.ts:210-213`, `:261-265`,
  `server/themes/routes.ts:122-127`.

### P696. One reduced-motion setting stops all motion (with the first animation in `bot-desktop`)

- Kind: a choice. Better than the reference. A judgment call: no release
  problem names it.
- **Problem in the reference:** the system setting stops all motion with one
  rule (`src/styles.css:3110-3124`). The app attribute covers only a list
  of classes (`src/styles.css:2627-2642`). The mascot hook reads only the
  system setting (`src/components/mascot-clock.ts:161-173`).
- What: one source (the system setting, or our setting when the person sets
  it) and one rule in `global.css`.
- Reference: `src/styles.css:2627-2642`, `:3110-3124`,
  `src/components/MenuMotion.tsx:6-10`,
  `src/components/mascot-clock.ts:161-173`.

### P697. Right-to-left text as the reference, and a check for logical properties (the step that renders the Markdown of a bot)

- Kind: a choice. Follows the reference, with a check that the reference
  does not have. The check is a judgment call: no release problem names it.
- The reference: `unicode-bidi: plaintext` for each line
  (`src/styles.css:1233-1243`), the direction of each block by the script
  with more words (`src/components/ChatMarkdown.tsx:156-201`), code
  left-to-right and isolated (`ChatMarkdown.tsx:759`), and `dir="auto"` on
  inputs (`src/components/Composer.tsx:829`).
- **Problem in the reference:** the rule of logical properties
  (`DESIGN.md:230-232`) has no check. Physical margins stay in the header
  (`ChatView.tsx:974`, `ChatHeadPill.tsx:95`, `RoomHeader.tsx:185`), and
  the `<Select>` guard allows `ml-` but refuses `ms-`
  (`Select.guard.test.ts:42`).
- What: a lint rule on our StyleX that refuses `left`, `right`,
  `marginLeft`, `paddingRight` and the like. A D16 rule: the layout uses
  logical properties only, and a lint enforces it.
- Reference: `src/styles.css:1233-1243`,
  `src/components/ChatMarkdown.tsx:156-201`, `:299`, `:746`, `:759`,
  `:771-810`, `src/components/Composer.tsx:829`,
  `docs/verification/bidi.md:15-47`, `DESIGN.md:230-232`, `:416-417`,
  `src/components/menu-recipe.ts:3`, `:10`, `:14`, `src/lib/i18n.ts:16`,
  `:44-47`, `src/locales/index.ts:7-23`.

### P698. The command palette as the reference, with a message for a failed search (a later window step)

- Kind: a choice. Follows the reference, with one small change. The change
  is a judgment call: no release problem names it.
- The reference: Cmd/Ctrl+K, a prefix match before a substring match, and
  the IME rule (`src/components/CommandPalette.tsx:24-28`,
  `src/lib/palette-rank.ts:1-12`, `src/lib/send-key.ts:22-24`).
- **Problem in the reference:** a failed search shows no hits and no
  message (`CommandPalette.tsx:79`).
- Reference: `src/components/CommandPalette.tsx:24-28`, `:41-46`,
  `:69-103`, `:79`, `:126`.

### P699. The places rail as the reference; keep the start place after a failed open (later, after P669 and P551)

- Kind: a choice. Follows the reference, with one change.
- Keep: the list never holds an address or a Cloud id
  (`electron/cloud-rail.mjs:6-10`), each action names an id from the list
  (`:199-248`), at most 8 tiles (`src/components/PlacesRail.tsx:30`),
  colours as names (`electron/environments.cjs:6-7`), and the hidden rail
  comes back beside a page that does not offer the button
  (`electron/chrome-rail.mjs:91-97`).
- **Problem in the reference:** the remembered start place is forgotten
  after one failed open (`electron/start-place.mjs:25-26`). A short outage
  loses the choice of the person. The release problem: "State lost at a
  restart or a crash".
- What: keep the choice, and say that the place did not answer.
- Reference: `electron/chrome-rail.mjs:21-24`, `:53-57`, `:91-116`,
  `electron/cloud-rail.mjs:6-10`, `:18`, `:103`, `:150-151`, `:181-182`,
  `:199-248`, `electron/preload.cjs:71-82`, `:175-221`,
  `src/components/PlacesRail.tsx:30`, `:69-73`, `:430-468`,
  `electron/place-look.mjs:37-52`, `:89-94`,
  `electron/home-places.mjs:19-21`, `electron/start-place.mjs:19-38`.

### P700. The banner as the reference; the record and the picture in one transaction (later)

- Kind: a choice. Follows the reference, with one change.
- Keep: the server removes metadata by the structure of the container and
  trusts no upload (`server/workspace-banner.ts:36-135`), typed refusals
  (`server/routes/workspace-banner.ts:45`), and the serve headers
  (`:74-79`).
- **Problem in the reference:** the picture is saved before its record, and
  a failed record write leaves an orphan with an untyped error
  (`server/routes/workspace-banner.ts:90-92`). The release problem: "State
  lost at a restart or a crash".
- What: in our store, the record and the attachment row go in one
  transaction.
- Reference: `src/lib/place-banner.ts:8-12`, `:48-78`,
  `server/workspace-banner.ts:36-135`, `:151-163`, `:177-188`,
  `server/routes/workspace-banner.ts:17-22`, `:33-45`, `:74-93`,
  `server/request-auth.ts:493-494`.

## New facts for open proposals

- **P664** (a desktop file that cannot be read is never written over). More
  files of the reference do the same:
  - `history.json` of the themes: a failed read gives `[]`, and the next
    append writes over all the history (`server/themes/history.ts:37-51`);
  - a damaged `theme.json` is treated as new and written over
    (`server/themes/store.ts:95-103`, `:177-182`);
  - `account-places.json` gives `{}`, and the next `put` drops the other
    accounts (`electron/account-places.mjs:41-44`);
  - the banner record keeps null after a failed read
    (`server/workspace-banner.ts:177-181`);
  - `home-place.json` (`electron/home-places.mjs:44-47`).

  `profiles.json` is already in section 3.16 of
  [`environments-and-flags.md`](../research/features/environments-and-flags.md).
- **P291** (the Undo record is stored with its card). The theme card uses
  the same memory map (`server/app-settings/host.ts:88`, `:149`). The Undo
  of a theme delete in the window (`CustomThemesSettings.tsx:164-172`) and
  of a hidden thread (`UndoToast.tsx:7-17`) are in React state only.
- **P296** (window preferences). The mode is a window preference. The server
  keeps all of them in a memory map (`server/routes/app-settings.ts:29`) and
  sends a change to each admin window (`:47`). Two windows in two modes
  disagree, and the last report wins (`:35-37`).

## The problems of `changelog.md` section 5 in this feature

| Problem | In this feature | Proposal |
|---|---|---|
| A feature added, then removed or reversed | Yes. The UI mode (v0.1.94, v0.1.151, v0.1.152) lost eight settings (`src/lib/new-look.ts:17-18`, `:53`). The Today page (v0.1.120 to v0.1.123) left the route `/api/today` (`server/index.ts:12035`; `:11997` at `551b3a887f`). The quote chip lasted one release (v0.1.111 to v0.1.112) | P690 |
| A secret or an access right in the wrong place | Yes, found by reading the code. Theme CSS can hide or relabel approval cards (`shared/theme.ts:107-118`, `:148` at `54a74441f`). Remote loads are blocked in two places. CSS may still request theme files of this server from attribute selectors, and nobody checked if a bot can see those requests | P689 |
| A file written over after a failed read | Yes. `history.json`, `theme.json`, `profiles.json`, `account-places.json`, the banner record, `environments.json` | P664 |
| State lost at a restart or a crash | Yes. The three writes of a look change (`store.ts:178-184`). The card Undo (`host.ts:88`). The window preferences on the server (`server/routes/app-settings.ts:29`). The blank New thread chat (`new-chat.ts:5`). The start place after one failed open (`start-place.mjs:25-26`). The remembered panel is global, not for each bot | P691, P291, P296, P699, P700 |
| The updater loops, sticks or breaks the window | No. The blank window of v0.1.137 came from a removed preload function, not from a skin or a theme (`03065106b`) | none |

## New proposals from the update to `fa1a92378` (after v0.1.187)

The research of this update is the section "Changes up to `fa1a92378`
(after v0.1.187)" of
[`look-and-design.md`](../research/features/look-and-design.md). The main
session gives the P-numbers.

### P933. Check the start of an SVG theme file in one forward pass, with a time test (the theme step)

- Kind: follows the reference. The reference fixed a stall after
  v0.1.187, and we copy the fixed form.
- Step: the theme step after step 8 and the `app_settings` tool
  ([`README.md`](README.md), with P692, P694 and P695).
- What the reference does now:
  - `svgDocument(head)` walks the first 4,096 characters of the file one
    time: spaces, an optional `<?xml ...>`, any number of
    `<!-- ... -->`, an optional `<!doctype svg ...>`, then `<svg` with a
    space or `>` after it (`server/themes/store.ts:51-80`). A comment with
    no end gives "not an SVG" at once (`:67-72`).
  - `pictureKind` and the SVG case of `looksLike` both call it
    (`:92-93`, `:111-114`).
  - The test sends `<!--` and 26 copies of `--><!--`. It expects null from
    `pictureKind` and a refusal from `addAsset`, each in less than 500 ms.
    It also expects a file with a prolog, a comment and a doctype before
    `<svg>` to pass (`server/themes/store.test.ts:59-72`).
- Problem that the reference had (until `d5b7dcf74`, after v0.1.187): a
  regular expression with a repeated lazy group tried again and again on
  an open comment. The comment of the fix says it "retries until the
  server stalls" (`store.ts:51`). The commit message gives 3,503 ms for
  186 bytes. The input came from a bot (`server/themes/tool.ts:246`) or
  from the import route, which takes a theme file from any source
  (`server/themes/routes.ts:81-85`, `store.ts:306-317`, `:312`). This is the
  release problem "One slow or stuck part blocks all the others" of
  section 5 of [`changelog.md`](../research/changelog.md). No release note
  names this case yet, because v0.1.188 has no release.
- What we do: in the theme module of `bot-core`, check the start of an SVG
  file with one loop over the bytes, as the reference does. Do not add a
  regular expression for this check. Add the same two tests: the stall
  input with a time limit, and the accepted prolog, comment and doctype.
- Crates: `bot-core` (the theme store). No new dependency.

## The problems of `changelog.md` section 5 in this update

| Problem | In this update | Proposal |
|---|---|---|
| One slow or stuck part blocks all the others | Yes. The old SVG check could stall the server on 186 bytes (`server/themes/store.ts:51`, fixed in `d5b7dcf74`) | P933 |

## New proposals from the update to `54a74441f` (v0.1.190)

The research of this update is the section "Changes up to `54a74441f`
(v0.1.190)" of
[`look-and-design.md`](../research/features/look-and-design.md). The
labels P1124 and P1125 are temporary. The main session gives the P-numbers.
Line numbers are at `54a74441f`.

### P1124. One definition of the theme file for the server and the window (the theme step)

- Kind: a choice. Better than the reference. A judgment call: no release
  problem of section 5 of [`changelog.md`](../research/changelog.md)
  names it.
- Step: the theme step after step 8 and the `app_settings` tool
  ([`README.md`](README.md), with P692, P694 and P695).
- What the reference does now (`2f8dffd9b`, in v0.1.190):
  - The server checks a theme with a zod schema
    (`shared/theme.ts:58-73`).
  - The window checks the cached theme and the theme of the server with a
    second validator. It repeats the schema by hand, so that the first load
    of the window has no zod (`shared/theme-tokens.ts:1-2`, `:213-262`,
    `src/lib/theme/runtime.ts:118`, `:131`).
  - One test compares the two on 2 valid and 12 invalid inputs
    (`shared/theme.test.ts:82-110`).
- **Problem in the reference:** two validators must agree on each field.
  When they drift, the window refuses a theme that the server accepted.
  Then it takes the theme off and clears its cache, with no message
  (`src/lib/theme/runtime.ts:131-132`). The test sees only its 14 inputs.
  The drift did not happen yet.
- Options:
  - (a) One Rust type of the theme file in `bot-protocol`, with
    `#[serde(deny_unknown_fields)]` and one `validate` function. The window
    gets a generated TypeScript type. It asks the core to check a theme, or
    it trusts a theme that the core checked (recommended).
  - (b) Follow the reference: two validators and a parity test.
- Why (a): one definition cannot drift. Our Tauri window loads its files
  from the disk. So the size of its first load matters less than for a web
  page.
- Crates: `bot-protocol` (the type), `bot-core` (the check),
  `bot-desktop` (the window).

### P1125. A shared clock that stops while the window is hidden (a window step after step 1)

- Kind: a choice. Follows the reference.
- Step: the first window step that shows a relative time or polls the core
  (for example the sidebar times of step 11, or step 7).
- What the reference does now (`2f8dffd9b`, `16e795aa4`, in v0.1.190):
  - `useSharedClock(intervalMs, enabled)` keeps one timer and one
    `visibilitychange` listener for each interval, for all components. It
    does not tick while the page is hidden, ticks at once when the page
    shows again, and stops when the last user goes
    (`src/lib/shared-clock.ts:20-56`).
  - The relative times of the sidebar, the status line, the Inbox and the
    update row use it. Before, some of these had their own timer that ran
    while the window was hidden.
  - A notice that waits for other dialogs to close watches the page with
    one shared `MutationObserver`, not a poll of 1 second
    (`src/components/notice-dialogs.ts:15-18`, `:27-64`).
- Problem that the reference fixed: the release note of v0.1.190 says
  "timers pause while the window is hidden". This is the release problem
  "Memory and the number of processes" of section 5 of
  [`changelog.md`](../research/changelog.md).
- What we do: one clock hook in `crates/bot-desktop/ui` from the first
  component that needs a timer, with the same rules. A component does not
  make its own `setInterval`.
- Crate: `bot-desktop` (`ui/src/`).

## The problems of `changelog.md` section 5 in the update to `54a74441f`

| Problem | In this update | Proposal |
|---|---|---|
| Memory and the number of processes | The reference fixed it in the window: timers pause while the window is hidden (`src/lib/shared-clock.ts:20-56`) | P1125 |
| A feature added, then removed or reversed | The Simple mode refusal of a bot layout change is gone (`server/app-settings/registry-window.ts:10-12`) | P690 (new fact) |
| None (a judgment call) | Two validators of one theme file (`shared/theme.ts:58-73`, `shared/theme-tokens.ts:213-262`) | P1124 |

## New proposals from the update to `26a102f16` (v0.1.195)

The research of this update is the section "Changes up to `26a102f16`
(v0.1.195)" of [`look-and-design.md`](../research/features/look-and-design.md).
Line numbers are at `26a102f16`.

### P1528. The base style of a bot page follows the reference (the bot page step)

- Kind: follows the reference.
- What the reference does: the shell of each bot page has the theme
  variables and a base with zero specificity. `:where(html)` makes the text
  antialiased. `:where(body)` sets the sans font, `line-height: 1.385` and
  the primary text colour (`shared/app-frame/helper.ts:31-41`, v0.1.194). Each
  rule of the page wins over it (`helper.ts:1-2`).
- For us: the page shell of the bot page step (P1033 of
  [`agent-tools.md`](agent-tools.md)) adds the same base. A test checks
  that a rule of the page wins.

### P1529. A bot page takes the colours of the worn skin (the bot page step)

- Kind: a choice. No release theme.
- What the reference does: the colours of a bot page are six fixed
  `light-dark()` pairs (`shared/app-frame/helper.ts:33-37`). They probably
  do not follow the theme that the person wears. The window code was not
  read.
- Options:
  - (a) Follow the reference (recommended if we follow the reference by
    default).
  - (b) The page shell gets the tokens of the skin that the person wears
    (P693), so a page of a bot looks like the window.

### P1530. One list of window hooks, and a test that compares it with the theme guide (the theme step, with P928 and P1124)

- Kind: better than the reference. A judgment call: no theme of section 5
  matches.
- Problem in the reference: the guide that a bot reads to make a theme
  drifts from the window. In v0.1.194 the window card stopped holding the
  sidebar, and the guide text needed its own fix (`82d8301596`,
  `shared/theme.ts:131`). The hook `data-bot-state` is still not in the
  guide (`shared/theme.ts:136`). A theme of a bot can then paint the wrong
  area, or miss a hook.
- For us: one list of hooks in `bot-protocol`, with the text of each one.
  The window sets only attributes from that list. A test fails when a hook
  of the window is not in the guide, or the reverse.

### P1531. The chat text size is a window preference for each device (a window step)

- Kind: a choice. A design choice of the reference, not a fault.
- What the reference does: Settings → Appearance → Chat sets the message
  text to Small, Medium or Large on this device (note of v0.1.194). The
  settings place has the words "text size", "font size" and "larger text",
  so a bot can point the person to it (`shared/settings-places.ts:112`).
  `WINDOW_PREFS` has no key for it
  (`packages/phone-protocol/src/app-settings.ts:38-54`), so a bot cannot
  change it.
- Options:
  - (a) Follow the reference (recommended).
  - (b) A window preference that a bot can change, like the font and the
    chat width (`server/app-settings/registry.ts:169-170`).

## New facts for open proposals from the update to `26a102f16`

- **P689, P690, P928, P1124**: still needed. The range does not change
  `shared/theme.ts:58-73`, `:107-118`, `:145-148`,
  `server/app-settings/registry-window.ts:10-33` or
  `shared/theme-tokens.ts`. The guide still does not name
  `data-bot-state` (`shared/theme.ts:136`).
- **P700** (the banner): the banner GET is client-allowed at
  `server/request-auth.ts:540-541`. P700 cites `:493-494`, which was stale
  before the range too.
- A fact for the pages feature, not this one: a folder page shows "This
  page's file, <file>, couldn't be read." when its React file cannot be
  read (`shared/app-frame/jsx-page.ts:282-288`, `9968086e66`).

## The problems of `changelog.md` section 5 in the update to `26a102f16`

- None in the backend of this feature. P1530 is a judgment call. P1529 and
  P1531 are choices.

## Update to `741b0e8684` (after v0.1.198)

The research of this update is the section "Changes up to `741b0e8684`
(after v0.1.198)" of [`look-and-design.md`](../research/features/look-and-design.md).
Line numbers are at `741b0e8684`. No proposal is overtaken, and there is
no new proposal.

New facts for open proposals:

- **P689** (theme CSS cannot reach the cards that ask the person): still
  needed. The theme tier is still "safe" and the card applies at once
  (`server/app-settings/host.ts:148-154`, was `:144-150`). The guard is
  still the owner test (`:222-223`, was `:206-207`). Only the words of the
  refusal changed: they now name the reason, except on a shared server
  (`themeRefusal`, `:207-214`, `73f80c29d0`).
- **P692** (the Undo of a look change): the stale check is now at
  `host.ts:299-300` (was `:268-269`), and the 409 at `:298`. The logic did
  not change.
- **P291** (the Undo record is stored with its card): the memory map is
  now `host.ts:92` and `:153` (was `:88`, `:149`). Since `8da3d5f4e1` the
  mascot look of a bot, or of many bots in one call, also keeps its Undo in
  this map (`server/app-settings/registry-bots.ts:60-63`, `:292`). A
  restart loses the Undo of a group restyle too.
- **P700** (the banner): the banner GET is now client-allowed at
  `server/request-auth.ts:546-547`.
- The UI rule of motion in `DESIGN.md` changed (the 300 ms ceiling and the
  side panel slide). The window code was not read.

## Update to `551b3a887f` (v0.1.199 and after)

The research of this update is the section "Changes up to `551b3a887f`
(v0.1.199 and after)" of
[`look-and-design.md`](../research/features/look-and-design.md). Line
numbers are at `551b3a887f`. No commit of the range
`741b0e8684..551b3a887f` changes the backend of this feature: the themes
store, the theme file, the `app_settings` host, the window preferences,
the server Undo and the banner did not change. No proposal is overtaken,
and there is no new proposal.

New facts for open proposals:

- **P689, P691, P692, P695, P1124**: still needed. `server/themes/`,
  `shared/theme.ts`, `shared/theme-tokens.ts` and
  `server/app-settings/host.ts` have no diff in the range. The cites of the
  update to `741b0e8684` stay correct (`host.ts:148-154`, `:207-214`,
  `:222-223`, `:298-300`).
- **P291** (the Undo record is stored with its card): the server Undo of a
  card is `undoAppliedChange` (`server/index.ts:9249`), and the route is at
  `:12137-12139`. The memory map of the app settings Undo did not move
  (`host.ts:92`, `:153`).
- **P690** (the modes): the theme person and the `theme` frame are at
  `server/index.ts:12188`. The `/api/today` route that the Today page left
  is at `:11997`.
- **P700** (the banner): the banner GET did not move
  (`server/request-auth.ts:546-547`). The kept set of "Clear" names only
  the banner of the record (`server/index.ts:11915`), so a picture that a
  failed record write left behind is not kept by name.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research of this update is the section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)" of
[`look-and-design.md`](../research/features/look-and-design.md). Line
numbers are at `3597bf62b6`. No commit of the range
`551b3a887f..3597bf62b6` changes the backend of this feature. No proposal
is overtaken, and there is no new proposal.

New facts for open proposals:

- **P689, P691, P692, P695, P1124**: still needed. `server/themes/`,
  `shared/theme.ts`, `shared/theme-tokens.ts` and `server/app-settings/`
  have no diff in the range. The cites `host.ts:148-154`, `:207-214`,
  `:222-223` and `:298-300` stay correct.
- **P291** (the Undo record is stored with its card): `undoAppliedChange`
  is `server/index.ts:9244`, `code: "changed-since"` is `:9285`, and the
  route is `:12118-12120`. `UNDO_STALE` is `server/direct-apply.ts:17`.
- **P690** (the modes): the theme person and the `theme` frame are at
  `server/index.ts:12169`. The `/api/today` route is at `:11978`.
- **P693** (skins and the sidebar width): a UI rule changed. The Simple
  bot panel is 370 px, and it floats over the chat below 970 px, not
  920 px (`DESIGN.md:232-235`, `f659ce9b13`, v0.1.200). The sidebar width
  choice of P693 does not change. The window code was not read.
- **P700** (the banner): the banner GET is client-allowed at
  `server/request-auth.ts:562-563`. The kept set of "Clear" names only the
  banner of the record (`server/index.ts:11895`).
