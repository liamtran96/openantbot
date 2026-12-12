# Look and design

The research of the feature "Look and design": the layout rules of the
window, the command palette, Simple mode and Advanced mode, skins, themes that
a bot makes, right-to-left text and the rail of places. Group "later", crate
`bot-desktop`. The reference project is the clone at commit `95f3c9f16`.
Eight readers read the files of eight groups. The lead checked the key
findings against the code.

**Updated on 2026-12-01 to commit `54a74441f`** (the tag of v0.1.190). This
file is correct at `54a74441f` for the changes that the section "Changes up
to `54a74441f` (v0.1.190)" names. That section gives its line numbers at
`54a74441f`. The other parts stay at the commit that their section names.

**Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** The
section "Changes up to `26a102f16` (v0.1.195)" covers only the range
`eb9059671..26a102f16`. It gives its line numbers at `26a102f16`. The range
`54a74441f..eb9059671` is still not read for this feature. It belongs to
the catch-up batch.

**Updated on 2026-12-12 to commit `3597bf62b6` (v0.1.201), batch 26.** The
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" covers the
range `551b3a887f..3597bf62b6` and gives its line numbers at `3597bf62b6`.

Borders with the files that are done. This file adds only what they do not
have:

- [`chat-ui.md`](chat-ui.md) has the chat window, the streaming and the
  inspector. This file adds the floating chat header, the side panel widths
  and the per-block direction of text.
- [`threads.md`](threads.md) has the order of the thread list and its limits.
  This file adds only where the tree shows (Advanced mode) and the rule of
  DESIGN.md for Simple mode.
- [`bot-settings-ui.md`](bot-settings-ui.md) and
  [`bot-profile.md`](bot-profile.md) have the bot settings dialog. This file
  adds the shell of the Simple bot panel and how settings open in it.
- [`desktop-shell.md`](desktop-shell.md) has the window shell and the failed
  read of `environments.json`. This file adds the rail view and its IPC gates.
- [`environments-and-flags.md`](environments-and-flags.md) (section 3.16) has
  the local workspaces: `profiles.json`, the wait with no time limit, the
  removal to the Trash. This file adds the rail UI that drives them.
- [`app-settings.md`](app-settings.md) (section 3.9) has the five theme
  actions of the `app_settings` tool, and the card Undo that a restart loses.
  This file adds the theme format, the CSS checks, the files on disk, the
  history and the HTTP routes.
- [`onboarding.md`](onboarding.md) has the key `omb-advanced-mode`.
  [`mentions.md`](mentions.md) has the mirror of the composer and the
  contrast of mention colours. This file adds the whole mode history and the
  skin contrast check.
- The feature "sidebar-and-departments" (another worktree) owns the sidebar
  rows, "mark all as read", sounds and departments.

## 1. In short

The reference project has one written set of design rules, `DESIGN.md`. A
reviewer cites a section number of it. The window has three places only: the
sidebar, the chat and the bot panel. No new place, no new header button, no
count badge and no confirm dialog is allowed. Undo takes the place of a
confirm dialog.

The look comes from **skins**. A skin is a block of CSS custom properties
(colour, radius, font tokens) under `[data-skin="<name>"]`. There are 13
skins. The default choice "system" follows the light or dark setting of the
operating system. A script checks the contrast of each skin in CI.

On top of a skin, a person can wear a **theme**. A bot makes a theme with the
`app_settings` tool, or the person makes one in Settings. A theme has colours,
a font, pictures and free CSS. The server checks the CSS, and the window
removes each part of the CSS that could load a file from outside. The server
keeps the last 30 changes of the look, so the person can go back. A key
combination and an address parameter take a broken theme off.

The window has two **modes**. Simple mode is for most people and is the
default of a new install. Advanced mode adds tokens, logs and developer
tools. The mode is one value in the local storage of the browser. The mode
changed three times in the releases: Simple became the default (v0.1.94),
Simple became the only mode (v0.1.151), and Advanced came back one day later
(v0.1.152). The second change deleted eight settings of the person, and the
third change did not bring them back.

**Right-to-left text** (Arabic, Hebrew) in messages finds its direction line
by line and block by block. Code stays left-to-right. The window chrome is
always left-to-right, because no right-to-left language pack exists.

The **rail of places** is a strip, 36 px wide, at the left edge of the
desktop window. It shows a tile for each place where bots live: this
computer, a Cloud, a server of the person, and more local workspaces. Each
place can have a colour and a banner picture.

### Special terms

- **Place**: a server where bots live. "This computer", a Cloud, a server of
  the person or a local workspace.
- **Rail**: the strip of place tiles at the left edge. It is a separate
  Electron view with its own page, `/rail`.
- **Local workspace** (in code: profile): a second data folder on this
  computer, `<data>-profiles/<id>`, with its own bots.
- **Skin**: a named set of CSS custom properties (tokens). Built into the
  app.
- **Token**: a CSS custom property such as `--color-app` or `--radius-lg`.
  Components use tokens, never raw colours.
- **Theme**: a look that a bot or a person makes. It is stored on the server
  for each person. It sits on top of a skin.
- **Look**: the pair (worn theme, skin). The look history records each change
  of it.
- **Safe look**: a window that starts without the theme, opened with the
  address parameter `?safe-look`.
- **Simple mode, Advanced mode**: the two levels of the window. One switch
  for the whole window.
- **Side panel**: a panel at the end edge of the chat: the bot panel, the
  computer panel, the inspector, a room thread.
- **Floating chat header**: in Simple mode, the chat header has no band. The
  transcript runs to the top of the window under the header controls.
- **Command palette**: a search box that Cmd+K or Ctrl+K opens. It finds bots,
  group chats, one command and messages.
- **Banner picture**: a picture for each workspace. It fades into the top of
  the sidebar.
- **IME**: an input method editor, the tool that composes Chinese, Japanese
  or Korean text from keys.
- **Bidi**: bidirectional text, a mix of left-to-right and right-to-left
  scripts.

## Changes up to `fa1a92378` (after v0.1.187)

This file was read at `95f3c9f16`. The 231 commits from `95f3c9f16` to
`238f2c67e` (v0.1.187) are not read yet for this feature. The theme files of
this update (`server/themes/store.ts`, `server/themes/store.test.ts` and
`shared/theme.ts`) have no change in that gap
(`git diff --stat 95f3c9f16 238f2c67e`).

From `238f2c67e` to `fa1a92378` (2026-11-30, upstream `main`), two commits
change this feature. Each line number in this section is at `fa1a92378`.
v0.1.188 has no tag and no release yet, so the Tag column says
"after v0.1.187". The commit `d5b7dcf74` is dated 2026-11-24, but it came
to `main` only in the merge `0b42f0c1c` (2026-11-28, #7393), after the tag.
The commit `156db35c3` came in the merge `224b7f1a7`.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The SVG check of a theme file is one forward pass, not a regular expression. The old expression could try again and again on an open `<!--` with no end, and the server stalled. By a reading of the code, it accepts the same documents: an optional `<?xml ...>`, any number of comments, an optional `<!doctype svg ...>`, then `<svg` | `d5b7dcf74` | after v0.1.187 | `server/themes/store.ts:51-80`, `:92-93`, `:111-114`; test `server/themes/store.test.ts:59-72` | 4.3, 6 |
| A bot picture has a new theme hook, `data-bot-state`, with the state that its caller gives. The theme guide does not name it | `156db35c3` | after v0.1.187 | `src/components/Avatar.tsx:289`; `shared/theme.ts:220` | 3.4 (point 6) |

**The stall.** The commit message says that 26 repeats of a comment, 186
bytes, kept `pictureKind` busy for 3,503 ms. The comment in the code says:
"One forward pass. A nested match over an unclosed `<!--` retries until the
server stalls." (`store.ts:51`). The new test makes the input
`<!--` followed by 26 copies of `--><!--`. It expects `pictureKind` to give
null and `addAsset` to refuse, each in less than 500 ms. It also expects an
SVG with a prolog, a comment and a doctype to be accepted
(`store.test.ts:59-72`). The check runs in the request of three callers:

1. `addAsset` refuses a file whose first bytes do not match its name
   (`store.ts:252`). The `app_settings` tool calls it when a bot adds a
   picture to a theme (`server/themes/tool.ts:246`).
2. `importTheme` calls `addAsset` for each file of an imported theme
   (`store.ts:306-317`). `POST /api/themes/import` calls it with the body of
   the request (`server/themes/routes.ts:81-85`). So one theme file from
   another person could stall the server before this fix.
3. The tool reads the first 4,096 bytes of a file that the bot picks and
   calls `pictureKind` on them (`tool.ts:38-42`).

One small change has no effect: the byte order mark in the SVG case of
`looksLike` is now the escape `﻿`, not the raw character
(`store.ts:112`).

**The new face hook.** [`avatars.md`](avatars.md) records the
`data-bot-state` attribute. For this feature, it is one more stable hook
that a theme can select, on the picture face only (`Avatar.tsx:289`). The
list of hooks in the theme guide still names only `data-avatar` and
`data-avatar-kind` for faces (`shared/theme.ts:220`). The value is often a
fixed mood, such as `happy`, and not the work state of the bot. The mascot
feature ([`mascot.md`](mascot.md)) owns the moods.

**Lines that moved.** Section 2 and the sections after it cite
`server/themes/store.ts` at `95f3c9f16`, where it had 302 lines. Those
lines did not change before `238f2c67e`. At `fa1a92378` the file has 333
lines. Each cited line from 51 on is 31 lines lower now, for example
`store.ts:176-184` is `:207-215` and `:261-265` is `:292-296`. The cited
lines of `store.test.ts` from 59 on are 15 lines lower.

## Changes up to `54a74441f` (v0.1.190)

This section covers the range `fa1a92378..54a74441f`. The commit
`54a74441f` (2026-12-01) is the tag of the release v0.1.190. Each line
number in this section is at `54a74441f`. The section describes the net
change of the range (`git diff fa1a92378 54a74441f`). The 231 commits from
`95f3c9f16` to `238f2c67e` are still not read for this feature. They belong
to the catch-up batch. The range `238f2c67e..fa1a92378` is in the section
"Changes up to `fa1a92378`".

The release note of v0.1.190 has these lines for this feature:

- "**Ask a bot to change a layout setting** from either mode. It changes
  just that setting, and Simple mode stays Simple."
- "**Plan usage as bars or one ring** (Settings › Appearance in Advanced
  mode, or ask a bot)."
- "**Faster start-up and less background work:** rarely used screens load
  when opened, timers pause while the window is hidden, and stream
  keep-alives share one timer."

The changes:

1. **The theme file has a second validator for the window.** The theme
   constants, the types and the URL checks moved out of `shared/theme.ts`
   into a new file with no zod, `shared/theme-tokens.ts` (262 lines). The
   aim is a smaller first load of `main.tsx` and `rail.tsx`
   (`shared/theme-tokens.ts:1-2`). `shared/theme.ts` imports them back and
   exports them again (`shared/theme.ts:6-47`). The rules did not change.
   - `ThemeFile` is now a written interface, not the zod type
     (`shared/theme-tokens.ts:53`). The zod schema stays for the server
     (`shared/theme.ts:58-73`).
   - A new function `parseThemeFile` repeats the zod schema by hand. It
     gives null for any problem (`shared/theme-tokens.ts:213-262`). The
     colour and font rules are `:148-151` and `:167-173`.
   - The window now checks the cached theme and the theme of the server
     with `parseThemeFile`, not with zod (`src/lib/theme/runtime.ts:3`,
     `:118`, `:131`).
   - One test compares the two validators on 2 valid and 12 invalid inputs
     (`shared/theme.test.ts:82-110`).
   - Commit `2f8dffd9b`. Problems of section 5: it fixes none of them. The two
     validators can drift. If they do, the window drops a theme that the
     server accepted, with no message (`runtime.ts:131-132`). No release
     names this risk.
2. **A bot can change an Advanced-only layout setting while the window is
   in Simple mode.** At `fa1a92378` the server refused such a change: "…
   shows only in Advanced mode and this app is on Simple, so nothing
   changed". That refusal is gone. The server now saves the change. The
   card adds "(shows in Advanced mode)" for the sidebar tools layout, the
   pinned circles and the pinned pages. The pinned pages show in Simple
   mode while the window frame is on (`server/app-settings/registry-window.ts:10-12`,
   `:24-27`, `:30-33`). The window stays in Simple mode.
   - Commit `04eeb54b6`. Problems of section 5: "A feature added, then
     removed or reversed" (the range removes the refusal). "The approval
     model changed", in a small way: the server applies a change that it
     refused before, with Undo on its card.
3. **"Threads in the sidebar" now applies in Simple mode too.** Simple mode
   lists the threads under each bot row when the person turned threads on
   with an explicit `"1"`. An unset value reads as off in Simple mode
   (`src/lib/thread-preferences.ts:27-35`,
   `src/lib/thread-fold-preferences.ts:58-60`,
   `src/components/SidebarThreadLabels.tsx:34-39`). The window reports the
   value that Simple mode shows (`src/lib/window-prefs.ts:48`). The help
   text of the setting says the same (`registry-window.ts:22`).
   - Commit `04eeb54b6`. Problems of section 5: none.
4. **Two new window preferences: the usage indicator and the order of the
   composer buttons.**
   - `appearance.usageIndicator` is `"bars"` (the default) or `"ring"`.
     The window keeps it in `localStorage["omb-usage-indicator"]`
     (`src/lib/composer-layout.ts:11`). Settings, Appearance has a "Usage"
     select in Advanced mode only
     (`src/components/settings/pages/AppPages.tsx:179`,
     `src/components/AppearanceSelectRows.tsx:72-91`).
   - The window keeps `appearance.composerOrder` in
     `localStorage["omb-composer-order"]` (`composer-layout.ts:12`). It has
     no row in Settings. Only a bot changes it.
   - Both go through the window preferences, as the mode does
     (`src/lib/window-prefs.ts:51-52`).
   - Commit `556b87855`. [`chat-ui.md`](chat-ui.md) records the composer
     side. Problems of section 5: none.
5. **Fewer timers in the window.** A new shared clock keeps one timer for
   each interval for all components. It does not tick while the page is
   hidden, and it ticks at once when the page shows again
   (`src/lib/shared-clock.ts:20-56`). The sidebar row, the status line, the
   Inbox and the update row use it. Rarely used screens load only when they
   open (`src/components/lazy-views.tsx:4-15`). One `MutationObserver`
   replaces a poll of 1 second that looked for other open dialogs before a
   notice shows (`src/components/notice-dialogs.ts:15-18`, `:27-64`).
   - Commits `2f8dffd9b`, `16e795aa4`. Problems of section 5: fixes a part
     of "Memory and the number of processes". The release note says
     "timers pause while the window is hidden".
6. **Firefox scrollbars.** Firefox does not take `scrollbar-color` from
   `:root`. Each element with a Tailwind overflow class now gets a thin
   thumb in `--color-scrollbar` in Firefox only. The gate is
   `@supports (-moz-appearance: none)`, so Chromium never sees the rule
   (`src/styles.css:2316-2329`). In Chromium, `scrollbar-color` on an
   element turns off its `::-webkit-scrollbar` rules and drops the track
   margins of `.glass-scroller` (comment `:2321-2323`). An element that
   hides its scrollbar by a Tailwind class keeps `scrollbar-width: none`
   (`:2330-2333`). The range had an ungated step and a removed Settings
   rule. Neither is in the net change.
   - Commits `9f4e86eca`, `51cae5d5a`, `a786dcfe5`, `29fc0f92f`. Problems
     of section 5: none. Our web views are not Gecko, so this does not
     apply to us.
7. **Line moves and small facts.**
   - `src/styles.css` now starts with 8 lines of Tailwind `@source` rules
     (`src/styles.css:1-8`, commits `daa5d2e32`, `8e6564f32`). The range
     also added the Firefox block at `:2316-2333` and the composer order at
     `:4018-4024`. The file has 4,024 lines.
   - Thai is a new language pack. It is left-to-right, so the chrome stays
     left-to-right (`src/locales/index.ts:23`, `:50`, `:81`, commit
     `a68ebe741`).
   - `src/locales/vocabulary.test.ts` lets two Boat sign-in files name the
     vendor (`:61-62`, commits `f443b899a`, `fc5944c51`). The file has 203
     lines.
   - `scripts/testing/file-size-ratchet.test.ts` changed only its pinned
     line counts (`:18-47`).

This update marks older text that the range changed with "(changed in
v0.1.190)". It updates the cited lines of `shared/theme.ts` in place,
because that file did not change from `95f3c9f16` to `fa1a92378`. It does
not update the cited lines of
`src/styles.css`, `src/App.tsx`, `src/components/AppNotices.tsx`,
`src/components/ComputerPanel.tsx` and `src/state/new-chat.ts`. These files changed in the unread gap too, so a shift from
`fa1a92378` does not give their line at `54a74441f` (section 9).

## Changes up to `26a102f16` (v0.1.195)

This section covers the range `eb9059671..26a102f16` (batch 20, worktree
`update-images-195`). The commit `26a102f16` is the tag of the release
v0.1.195. Each line number in this section is at `26a102f16`. One reader
read the backend files of the owned commits and the change to each file
that this file cites. The lead checked seven claims against the code, and
all agree. The window (`src/`) was not read.

1. **A bot page has a base style** (commits `df39452596` and `0a740115c9`,
   v0.1.194). The note says that "bot pages look crisper by default".
   - Each page that a bot shows with the bot helper, and each published
     page, gets `APP_THEME_STYLE` (`shared/app-frame/document.ts:37`,
     `:52`, `shared/app-frame/jsx-page.ts:300`).
   - The style sets `color-scheme: light dark`, six fixed `light-dark()`
     colour variables, `--font-sans` and `--font-mono`
     (`shared/app-frame/helper.ts:31-39`).
   - New: a base with zero specificity. `:where(html)` makes the text
     antialiased. `:where(body)` sets `font-family: var(--font-sans)`,
     `line-height: 1.385` and `color: var(--color-text-primary)`
     (`helper.ts:40-41`). Each rule of the page itself wins, because
     `:where()` has zero specificity (`helper.ts:1-2`).
   - The shell of a JSX page keeps only `margin: 0`, `line-height:
     inherit` and the background `var(--color-background-primary, #fff)`
     (`shared/app-frame/jsx-page.ts:245-246`). The commit `0a740115c9`
     removed a `font-size: inherit` that did nothing.
   - The colours of a bot page are fixed pairs. They probably do not follow
     the theme that the person wears. The window code was not read. No
     section of this file had bot pages before.
2. **A folder page** (commit `9968086e66`, v0.1.194): a new
   `jsxFolderPageHtml` fetches the React file beside its `index.html`. When
   the fetch fails, the page shows "This page's file, <file>, couldn't be
   read." (`shared/app-frame/jsx-page.ts:282-288`). Its only caller is the
   import of pages from the other bot product. It is a fact for the pages
   feature, not for the look.
3. **The theme guide moved the window card** (commit `82d8301596`, "Train
   O2", v0.1.194). The hook `[data-look="window"]` is now "the desktop
   app's rounded card holding the chat, beside the sidebar (not in the web
   app)" (`shared/theme.ts:131`). Before, the card held the sidebar and the
   chat. So a theme that styles this hook now paints only the chat area.
   The selector did not change, and no cited line of `shared/theme.ts`
   moved. The guide still names the face hooks at `:136` and still does
   not name `data-bot-state`.
4. **The chat text size** (commit `82d8301596`). The note says: "Settings →
   Appearance → Chat sets message text to Small, Medium or Large on this
   device." The settings place "tool-calls" has three more search words:
   "text size", "font size" and "larger text"
   (`shared/settings-places.ts:112`). `WINDOW_PREFS` has no key for the
   text size (`packages/phone-protocol/src/app-settings.ts:38-54`). So a bot
   can point the person to the place, but it cannot change the size with
   `app_settings`. The window part of the commit (a flat window frame,
   folder headings, an Archived section) was not read.
5. **No change to the themes.** No commit of the range changes
   `server/themes/`, `shared/theme-tokens.ts` or the look history.
6. **Line moves of files that this file cites** (changes of other
   worktrees):
   - `UNDO_STALE` is at `server/direct-apply.ts:16`, not `:15`. The file has
     39 lines (commit `c9de4d9379`).
   - The banner GET is client-allowed at `server/request-auth.ts:540-541`.
     This file cites `:493-494`, which was stale before the range too.
   - A task PATCH accepts only a `pinnedMessageId` of its thread, else 400
     "pinnedMessageId must belong to this thread"
     (`server/routes/tasks.ts:401-404`). This file cites `:370-374`.
     At `551b3a887f` it is `:422-425`.
   - `pinnedMessageId` on a bot PATCH is at
     `server/routes/bot-patch.ts:247-251`. This file cites `:239-244`.
   - `server/app-settings/registry-window.ts` and
     `server/app-settings/registry.ts` changed only lines that this file
     does not cite (`registry-window.ts:46-49`, `registry.ts:125`). The
     cited lines did not move.

Claims of this file that the range makes wrong or incomplete:

- Section 5.1 names the font and chat width selects of the Chat group.
  The group now also has the chat text size (point 4).
- Section 9 says that no rule that was read sets the 15 px chat font size.
  The person can now change the size. Whether 15 px is still the default
  is not verified.
- Section 2 says that `server/direct-apply.ts` has 32 lines. It has 39.

Problems of section 5 in this range: none in the backend of this feature.
The guide of the window card needed a separate fix after the frame
changed (point 3). The plan proposal P1530 raises a test for it.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section checks the section before against `68e42e6e61`.

- `pinnedMessageId` on a bot PATCH is now at
  `server/routes/bot-patch.ts:271-275`. The image model route came before
  it (`:247-269`, `f655fd89e6`, v0.1.196). The 400 "pinnedMessageId must
  be a message id" is at `:275`.
- These files have no change in the range: `server/routes/tasks.ts`,
  `server/request-auth.ts` at the cited lines, `shared/theme.ts`,
  `shared/settings-places.ts`, `server/direct-apply.ts`, `server/themes/`,
  `server/app-settings/` and
  `packages/phone-protocol/src/app-settings.ts`.
- In `shared/app-frame/` only `app-host.html` changes (3 lines). This file
  cites no line of it. The other cited files of `shared/app-frame/` do not
  change.
- The UI of the range (`src/styles.css` and others) was not read, by the
  rule of `MEMORY.md` (2026-12-02).

## Changes up to `741b0e8684` (after v0.1.198)

This section covers the range `68e42e6e61..741b0e8684` (2026-12-07,
upstream `main`). Each line number in this section is at `741b0e8684`.
What was checked: a log of the 132 backend paths that this file and its
plan cite, the diff of `server/app-settings/host.ts` and
`server/drivers/agents-app-settings-tool.ts` in the range, and the cited
lines of the other changed files. The themes store (`server/themes/`
without tests), `shared/theme.ts` and `shared/theme-tokens.ts` did not
change.

1. **A refused theme change now says why** (`73f80c29d0`, after v0.1.198).
   Before, each refusal said "This turn was not started by them here, so
   nothing changed." Now `themeRefusal` gives the reason of the owner test,
   as a refused setting does (`server/app-settings/host.ts:207-214`, used at
   `:223`):
   - For the reasons `shared`, `service` and `unknown`, the text keeps the
     general words. The comment says that on a Team Cloud each person has a
     theme, and every turn there answers `shared` (`:207-208`).
   - For the other reasons (for example `someone-else` or `guest`), the text
     names the reason and the place "Settings → Appearance → Theme"
     (`:213`, `whyNotOwners` at `:317-333`). A test checks the
     `someone-else` case (`server/themes/tool.test.ts`, the test "says why
     the owner's own chat was refused").
   - The guard did not change: a theme changes only for the person who
     started the turn (`:222-223`).
2. **On a shared server, a refused setting says that no chat can change
   it** (`c678d30066`, after v0.1.198). A `set` refusal now starts with
   "Bots can't change settings on this server." (`host.ts:169-172`). A
   `show_card` refusal starts with "Bots can't show settings cards on this
   server." (`:241-244`). The reason text adds "Asking again in another
   chat won't help." (`:321-323`). The guard did not change.
3. **The same tool now has `about` and `doctor`** (`2c91b4e170`, after
   v0.1.198). The tool description starts with them
   (`server/drivers/agents-app-settings-tool.ts:10`), and the action list
   has them (`:15`). The host answers them at `host.ts:281-286`.
   [`app-settings.md`](app-settings.md) owns these actions. For this file:
   the `theme` field of `set_theme` is still 120,000 characters at most,
   now at `agents-app-settings-tool.ts:21`.
4. **The bot look is a safe setting of the same tool now**
   (`8da3d5f4e1`). The `bots.settings` entry takes the mascot body, face
   colour, body colour and material (`server/app-settings/registry-bots.ts:60-63`).
   It applies at once with a card and Undo, as a theme change does
   (`host.ts:148-154`). The Undo data is in the same memory map
   (`host.ts:92`, `:153`). [`bot-settings-ui.md`](bot-settings-ui.md) has
   the facts.
5. **`DESIGN.md` changed two motion rules** (UI side, `627ce1e9b1` and
   `31b1bb2e6e`; the diff of `DESIGN.md` only, the window code was not
   read):
   - "300ms ceiling": now only first-run onboarding may run longer. The
     first words of a streaming reply show in the frame where they arrive.
     Each block after them fades in over 180 ms, once. Before, the blocks
     of a streaming reply faded in over 600 ms.
   - "Panes keep their width while they move": a side panel now takes or
     gives back its room at once, then slides with transform and opacity
     only, so the chat wraps again once and not on each frame.
6. **Lines that moved.** The cites of `server/app-settings/host.ts` in this
   file are at `95f3c9f16` (299 lines). The file has 333 lines now:

| Cited in this file | At `741b0e8684` |
|---|---|
| `host.ts:19` (`WRITE_BUDGET`) | `:19` |
| `host.ts:88` (the memory map of Undo) | `:92` |
| `host.ts:100-106` (the write budget) | `:104-110` |
| `host.ts:144-150` (the card, Undo, "auto-approved") | `:148-154` (`undoable.set` at `:153`) |
| `host.ts:149` | `:153` |
| `host.ts:206-207` (the theme refusal) | `:222-223`, text in `themeRefusal` `:207-214` |
| `host.ts:212-214` (`add_theme_asset` spends a write, no card) | `:228-230` |
| `host.ts:266-267` (409 "This change can't be undone here.") | `:298` |
| `host.ts:268-269` (the stale check) | `:299-300` |
| `server/drivers/agents-app-settings-tool.ts:20` (`theme`, 120,000) | `:21` |
| `server/routes/bot-patch.ts:271-275` (`pinnedMessageId`) | `:272-276` |
| `server/request-auth.ts:540-541` (the banner GET) | `:546-547` |

Problems of `changelog.md` section 5 in this range:

- A secret or an access right in the wrong place: no change. T1 still
  holds. The theme tier is still "safe", and a theme still applies with no
  approval (`host.ts:148-154`).
- State lost at a restart or a crash: no change. The card Undo of a theme
  and of a bot look is still in a memory map (`host.ts:92`, `:298`).
- The same work two times or lost, a wait that does not end, a feature
  added then removed: not found in this range.

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers the range `741b0e8684..551b3a887f` (2026-12-08,
upstream `main`). The release v0.1.199 (`e096d48b4c`) is in the range.
Each line number in this section is at `551b3a887f`.

**No commit of the range changes the backend of this feature.** These
files did not change: `server/themes/`, `shared/theme.ts`,
`shared/theme-tokens.ts`, `server/app-settings/host.ts`,
`server/app-settings/registry-window.ts`, `server/app-settings/registry.ts`,
`server/routes/app-settings.ts`, `server/routes/undo.ts`,
`server/direct-apply.ts`, `server/workspace-banner.ts`,
`server/routes/workspace-banner.ts`, `server/routes/bot-patch.ts`,
`server/drivers/agents-app-settings-tool.ts`, `shared/app-frame/`,
`shared/settings-places.ts` and `packages/phone-protocol/src/app-settings.ts`.
The command `git diff --stat 741b0e8684 551b3a887f -- <those paths>` gives
no output. The window (`src/`, `electron/`) was not read, by the rule of
`MEMORY.md` (2026-12-02).

What was checked:

1. A log of each backend path that this file and its plan cite:
   `git log --oneline --no-merges --full-history 741b0e8684..551b3a887f -- <paths>`.
   It shows 12 commits. Three cited files changed:
   - `server/index.ts` (11 commits): only line moves for the cites of this
     file (list below).
   - `server/request-auth.ts` (`016ad5873d`, `74723688cc`): two new
     loopback routes in `mutatingPublicRoute` (`:711-718`). The banner GET
     did not move (`:546-547`).
   - `server/routes/tasks.ts` (`897e11112c`, `bfefcb28e6`): a conversation
     that the server made ahead for a folder. The pin rule of a task PATCH
     did not change. It moved to `:422-425` (the 400 "pinnedMessageId must
     belong to this thread" is at `:425`).
2. A search of the diff of each backend commit of the range for the words
   theme, look, skin, appearance and picture. No commit changes a theme, a
   skin, the look history, the window preferences or the banner.
3. The commit `2501e7f04d` moves the routes of routines, connectors and the
   soul history of a bot out of `server/index.ts`. This file cites no line
   in that area.

**Lines that moved** (`server/index.ts`, found by content):

| Cited in this file | At `551b3a887f` |
|---|---|
| `server/index.ts:12226` (at `95f3c9f16`; the person of a theme, and the `theme` frame to that person or to the admin windows) | `:12188` (`createThemeRoutes`, `themeChanged`) |
| `server/index.ts:12035` (at `95f3c9f16`; the route `/api/today`) | `:11997` (`createTodayRoutes`) |
| `server/index.ts:9284-9330` (at `95f3c9f16`; the server Undo) | `undoAppliedChange` starts at `:9249`, `code: "changed-since"` at `:9290`, the route at `:12137-12139` |
| `server/index.ts:11953` (at `95f3c9f16`; the kept set of "Clear") | `:11915` |
| `server/routes/tasks.ts:401-404` (at `26a102f16`) | `:422-425` |
| `server/request-auth.ts:546-547` (the banner GET) | no move |
| `server/routes/bot-patch.ts:272-276` (`pinnedMessageId`) | no move |

**An open point of section 9, checked at `551b3a887f`.** The kept set of
"Clear" names the banner picture that the record names now:
`workspaceBannerStore.current()?.name` (`server/index.ts:11915`). It does
not name an older picture. So a picture that a failed record write left
behind (3.17, point 9) is not in the kept set. Whether "Clear" then
deletes it also depends on the message references, which this update did
not trace.

### Notes from other groups and worktrees

- Batch 25 (store group): the theme person and `createAppSettings` line is
  `server/index.ts:12188` (was `:12189` at `741b0e8684`). Applied in the
  table above, with the older cite `:12226`.
- Batch 24 (team group F): with the flag `allPlaces` on, the sidebar groups
  bots under a header for each place, and the rail of places steps aside.
  Not applied: the source is `docs/feature-flags.md:63` and two UI commits
  that nobody read (`2f31579d17`, `e67019b0e6`). This batch reads the
  backend only (`MEMORY.md`, 2026-12-02).
- No other note of batch 24 or batch 25 names this file.

Problems of `changelog.md` section 5 in this range: none for the look.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section covers the range `551b3a887f..3597bf62b6` (2026-12-10). The
releases v0.1.200 (`a475ee0999`) and v0.1.201 are in the range. Each line
number in this section is at `3597bf62b6`.

**No commit of the range changes the backend of this feature.** These
files did not change: `server/themes/`, `shared/theme.ts`,
`shared/theme-tokens.ts`, `server/app-settings/`,
`server/routes/app-settings.ts`, `server/routes/undo.ts`,
`server/workspace-banner.ts`, `server/routes/workspace-banner.ts`,
`server/drivers/agents-app-settings-tool.ts`, `server/routes/tasks.ts` and
`packages/phone-protocol/src/app-settings.ts`. In `shared/app-frame/` only
`app-host.html` changed (`76bee28698`, live pages). That is a fact of the
pages feature, not of the look. The window (`src/`, `electron/`) was not
read, by the rule of `MEMORY.md` (2026-12-02).

What was checked:

1. A log of each backend path that this file and its plan cite:
   `git log --oneline --no-merges --full-history 551b3a887f..3597bf62b6 -- <paths>`.
   It shows 33 commits. The cited files that changed:
   - `server/index.ts`: only line moves for the cites of this file (table
     below).
   - `server/request-auth.ts` (`372ee8c9fb`, `4af3a242ed`, `15d2d6af85`):
     the paired phone, the per-bot computer of a member, and the sign-in
     of a browser extension. The banner GET moved to `:562-563`. Its rule
     did not change.
   - `server/routes/bot-patch.ts` (`372ee8c9fb`): the paired phone. The
     `pinnedMessageId` rule did not change (`:273-277`, the 400 text at
     `:277`).
   - `server/direct-apply.ts` (`abb4627265`): a new skill import case. The
     text `UNDO_STALE` moved to `:17` and did not change.
   - `shared/settings-places.ts` (`959987995d`): the path of one settings
     place (a tool server) moved to Import & export. No look place
     changed.
2. A search of the diff of each backend commit of the range for the words
   theme, look, skin, appearance and picture. No commit changes a theme, a
   skin, the look history, the window preferences or the banner.
3. **A UI rule in `DESIGN.md` changed** (`f659ce9b13`, a UI commit, in
   v0.1.200 and v0.1.201). The Simple bot panel is 370 px wide. Below
   970 px (was 920 px), where the chat would get less than 320 px beside
   the panel, the panel floats over the edge of the chat
   (`DESIGN.md:232-235`). The other breakpoints did not change: the
   sidebar stays beside a side panel from 1040 px with a 320 px panel, and
   from 1280 px with a wider one (`:229-231`). The window code of this
   change was not read. Section 3.1, item 9, and the table of section 7
   have a note.
4. Two more UI commits, one line each, not read: `4922931431` removes the
   dependency `vega-themes` (no effect on the look of the window), and
   `3ea8a06f15` (v0.1.201) makes the "+N" chip of a group stack tighter.

**Lines that moved** (found by content):

| Cited in this file at `551b3a887f` | At `3597bf62b6` |
|---|---|
| `server/index.ts:12188` (`createThemeRoutes`, `themeChanged`) | `:12169` |
| `server/index.ts:11997` (`createTodayRoutes`) | `:11978` |
| `server/index.ts:9249` (`undoAppliedChange`) | `:9244` |
| `server/index.ts:9290` (`code: "changed-since"`) | `:9285` |
| `server/index.ts:12137-12139` (the Undo route) | `:12118-12120` |
| `server/index.ts:11915` (the kept set of "Clear", with the banner name) | `:11895` |
| `server/request-auth.ts:546-547` (the banner GET) | `:562-563` |
| `server/routes/bot-patch.ts:272-276` (`pinnedMessageId`) | `:273-277` |
| `server/direct-apply.ts:16` (`UNDO_STALE`) | `:17` |
| `server/routes/tasks.ts:422-425` (the pin rule of a task) | no move |

### Notes from other groups and worktrees

- No note of batch 25 or batch 26 names this file. The notes of batch 25
  for this file are already in the section "Changes up to `551b3a887f`".

Problems of `changelog.md` section 5 in this range: none for the look.

## 2. Files read completely

The paths are in the reference project. The count is the number of lines.

**Design rules, accessibility, right-to-left (group A):** `DESIGN.md` (445),
`docs/localization.md` (82), `docs/verification/bidi.md` (60),
`docs/verification/mentions.md` (196), `scripts/verify-bidi.ts` (103),
`src/components/chat-dir-auto.test.ts` (31), `src/lib/i18n.ts` (113),
`src/locales/index.ts` (79), `src/components/PartlyDoneRow.tsx` (23),
`src/components/touch-actions.test.ts` (142),
`src/components/Select.guard.test.ts` (63), `src/lib/copy-text.guard.test.ts`
(34), `src/locales/vocabulary.test.ts` (202),
`src/locales/everyday-words.test.ts` (140), `src/locales/words.test.ts` (52),
`src/locales/welcome-words.test.ts` (23),
`scripts/testing/file-size-ratchet.test.ts` (75), `src/lib/menu-keys.ts`
(23), `src/lib/menu-keys.test.ts` (37), `src/components/model-menu-keys.ts`
(117), `src/components/menu-recipe.ts` (32), `src/components/MenuMotion.tsx`
(52), `src/components/MenuMotion.test.ts` (128),
`src/components/mascot-motion.ts` (408),
`src/components/mascot-motion.test.ts` (104), and the three JSON files
`docs/verification/evidence/mentions/rtl-dom.json` (142),
`rtl-messages.json` (153), `rtl-wait.json` (156).

**The stylesheet (group B):** `src/styles.css` (3989, in the ranges 1-500,
501-1000, 1001-1500, 1501-2000, 2001-2500, 2501-3000, 3001-3500,
3501-3989), `src/lib/control-scale.test.ts` (57),
`src/components/DigestChip.tsx` (84), `src/lib/use-media-query.ts` (32),
`src/components/bot-panel/side-panel.ts` (80).

**Themes on the server (group C):** `apps/docs/content/docs/features/themes.mdx`
(54), `shared/theme.ts` (283; 199 at `54a74441f`, with the new
`shared/theme-tokens.ts` of 262 lines), `shared/theme.test.ts` (80),
`server/themes/store.ts` (302), `server/themes/store.test.ts` (141),
`server/themes/history.ts` (65), `server/themes/routes.ts` (130),
`server/themes/routes.test.ts` (115), `server/themes/tool.ts` (265),
`server/themes/tool.test.ts` (275), `server/themes.tool.e2e.test.ts` (123),
`server/themes.ui.e2e.test.ts` (150), `server/app-settings/host.ts` (299),
`server/drivers/agents-app-settings-tool.ts` (27).

**Themes in the window, and skins (group D):** `src/lib/theme/palette.ts`
(92), `palette.test.ts` (36), `runtime.ts` (192), `runtime.dom.test.ts` (89),
`hooks.test.ts` (29), `theme-css.ts` (90), `theme-css.dom.test.ts` (47),
`theme-css.chromium.test.ts` (88), `src/components/CustomThemesSettings.tsx`
(209), `src/components/ThemeRow.tsx` (43),
`src/components/AppearanceSelectRows.tsx` (68),
`src/components/NewLookNotice.tsx` (78), `NewLookNotice.test.ts` (112),
`src/components/CommandPalette.theme.dom.test.ts` (101),
`src/rail.theme.test.ts` (29), `src/lib/skins.ts` (145), `skins.test.ts`
(118), `skins.default.test.ts` (108), `src/components/SkinPicker.tsx` (151),
`electron/skin-overlay.cjs` (38), `electron/skin-overlay.test.mjs` (81),
`scripts/check-skin-contrast.mjs` (345),
`src/components/ChromeRail.skin.test.ts` (64), `src/main.tsx` (94),
`index.html` (19), `src/components/ChromeRail.tsx` (21),
`src/lib/prior-run.ts` (10), `src/lib/color-scheme.ts` (25),
`src/lib/browser-chrome.ts` (47), `src/lib/window-pref-changes.ts` (17),
`apps/docs/content/docs/changelog/index.mdx` (15).

**Modes and reversals (group E):** `src/lib/interface-mode.ts` (78),
`interface-mode.test.ts` (101), `src/lib/simple-only.ts` (2),
`src/lib/new-look.ts` (105), `new-look.test.ts` (204),
`src/lib/simple-mode-prompt.ts` (47), `simple-mode-prompt.test.ts` (35),
`src/components/SimpleModePrompt.tsx` (103), `SimpleModePrompt.test.ts`
(134), `src/components/AppSettingsRows.tsx` (423),
`src/components/bot-panel/AdvancedSettingsRow.tsx` (22),
`src/lib/window-prefs.ts` (125), `server/routes/app-settings.ts` (51),
`src/components/ChatView.simple-only.test.ts` (84),
`src/components/Composer.simple.test.ts` (376),
`src/components/Composer.advanced.test.ts` (248),
`src/components/BotSettingsDialog.simple.test.ts` (1609, in four ranges),
`src/components/notice-dialogs.ts` (31). Also the file
`src/lib/interface-mode.ts` (87) at commit `b9ab44b97`.

**Layout parts (group F):** `src/components/CommandPalette.tsx` (278),
`CommandPalette.ime.test.ts` (90), `src/lib/palette-rank.ts` (12),
`palette-rank.test.ts` (34), `src/components/bot-panel/side-panel.dom.test.ts`
(102), `src/hooks/use-remembered-side-panel.ts` (62) and its DOM test (164),
`src/components/NewThreadHeaderButton.tsx` (27),
`server/host/room-new-thread.ts` (24), `src/components/PinnedMessagesMenu.tsx`
(133), `PinnedMessagesMenu.test.ts` (11), `PinnedMessagesMenu.dom.test.ts`
(119), `server/routes/undo.ts` (23), `src/components/UndoToast.tsx` (29),
`src/components/BotThreads.test.ts` (147), `src/state/new-chat.ts` (122),
`src/components/GlassScrollFrame.tsx` (136), `src/components/elevated.ts`
(11), `src/components/SidebarTiles.tsx` (181), `SidebarTiles.test.ts` (155),
`src/components/bot-panel/PanelShell.tsx` (189), `PanelShell.dom.test.ts`
(442), `page-registry.ts` (94), `page-registry.test.ts` (54),
`panel-link.ts` (61), `panel-link.test.ts` (62),
`src/components/BotSettingsDialog.tsx` (288), `src/lib/last-bot-section.ts`
(39), `last-bot-section.test.ts` (57), `src/lib/search-disclosure.ts` (66),
`server/direct-apply.ts` (32), `src/components/SidebarGroupThreadList.tsx`
(52), `docs/verification/threads.md` (193).

**The rail in the window (group G):** `docs/verification/cloud-rail.md` (231),
`src/components/PlacesRail.tsx` (522), `PlacesRail.test.ts` (957, in three
ranges), `PlacesRail.frame.test.ts` (65), `src/rail.tsx` (28), `rail.html`
(12), `src/lib/places.ts` (166), `src/lib/two-places.ts` (32),
`src/lib/places-together.ts` (179) and its test (48),
`src/components/PlacesTogetherSwitch.tsx` (26),
`src/components/TwoPlacesCard.tsx` (46), `scripts/verify-cloud-rail.ts`
(134), `scripts/testing/rail-preview.tsx` (266),
`scripts/testing/rail-profile-ui.e2e.test.ts` (479, in two ranges),
`src/components/ChromeRailToggle.tsx` (43), `electron/start-place.mjs` (38),
`electron/local-profiles.mjs` (258), `electron/home-places.mjs` (115),
`electron/place-switch.mjs` (64).

**The rail in the main process, the colour, the banner (group H):**
`electron/cloud-rail.mjs` (308), `cloud-rail.d.mts` (102),
`cloud-rail.node-test.mjs` (537), `electron/chrome-rail.mjs` (219),
`chrome-rail.d.mts` (46), `chrome-rail.node-test.mjs` (406),
`electron/rail-accounts.mjs` (48), `rail-accounts.node-test.mjs` (175),
`electron/place-look.mjs` (107), `place-look.d.mts` (28),
`place-look.node-test.mjs` (193), `src/lib/place-look.ts` (65),
`src/lib/place-banner.ts` (103), `place-banner.test.ts` (83),
`server/workspace-banner.ts` (193), `workspace-banner.test.ts` (97),
`workspace-banner.e2e.test.ts` (109), `server/routes/workspace-banner.ts`
(104), `server/routes/workspace-banner.test.ts` (96),
`electron/environments-file.mjs` (39).

**Read in ranges only, for single facts:** `src/components/ChatMarkdown.tsx`
(150-205, 745-770), `src/components/Composer.tsx` (820-835),
`src/components/ChatView.tsx` (320-335, 720-790, 880-1060),
`src/components/Sidebar.tsx` (440-668 and four short ranges),
`src/components/SidebarThreadRow.tsx` (1-200), `src/App.tsx` (120-140,
255-270, 470-542), `src/state/store.tsx` (1366-1392, 2025-2042, 2090-2100),
`src/lib/sidebar-preferences.ts` (160-200, 400-512),
`src/lib/sidebar-layout.ts` (120-160), `src/components/AppNotices.tsx` (five
ranges), `src/components/settings/SettingsNav.tsx` (235-280),
`server/app-settings/registry-window.ts` (1-40), `server/atomic.ts` (1-130),
`server/index.ts` (9270-9330, 12160-12200, 14050-14080, and single lines),
`electron/main.mjs` (1488-1535, 1928-1985, 2240-2275, 2445-2470, 2580-2625),
`electron/preload.cjs` (60-100, 160-256), `electron/account-places.mjs`
(30-59), `server/move-waits.ts` (1-40), `announcements/releases.json` (by
search). Each range is in the report of its reader.

**Named only, not opened:** the screenshots in `docs/pr-screenshots/cloud-rail/`,
`rail-this-mac/`, `rail-workspaces/`, `docs/verification/evidence/rail-collapse/`,
`mentions/rtl-*.png`, and `src/mascot-preview.css` (a developer page).

## 3. How it works

### 3.1 The layout rules of DESIGN.md

1. The window has three places: the sidebar, the chat and the bot panel. A
   new thing goes into one of them. There is no fourth place
   (`DESIGN.md:39-41`).
2. No new header buttons (`DESIGN.md:43-44`). The chat header shows the bot,
   its model and its screen. Two exceptions:
   - A button that exists only while the conversation has what it shows. The
     pinned message is the example. It opens a menu and goes away when there
     is nothing to show (`DESIGN.md:45-47`).
   - "New thread": a plus button with the shortcut Cmd+T, at the end of the
     header in both modes. With "Thread tabs" on, the threads of the bot are
     tabs in the header, and the plus is at their end (`DESIGN.md:47-51`).
3. No count badges and no "needs you" summary above the sidebar list or in
   the header. A status mark on the row that owns it is allowed
   (`DESIGN.md:52-53`).
4. The settings of one bot are only in its bot panel. The settings of the
   app are only in Settings (`DESIGN.md:54-55`).
5. No new global settings, switches or hidden flags. The one exception is
   "Settings → Features": an on/off switch for a whole feature, only when
   "off" hides the whole feature and loses nothing that the person made
   (`DESIGN.md:56-63`).
6. No new asks: no permission asks, approval cards, confirm dialogs, nags or
   waits, and no default below Full access. A change that may need a way back
   gets "Undo" (`DESIGN.md:64-66`).
7. A bot sets itself up by a conversation (`/setup`), not by form fields
   (`DESIGN.md:67-68`).
8. Simple mode is the default of a new install and is designed first. An
   everyday feature is at most two clicks from the chat in Simple mode
   (`DESIGN.md:69-72`).
9. Layout numbers (`DESIGN.md:193-234`, `src/lib/use-media-query.ts:16-32`):
   - The sidebar is 280 px in both modes. A person can drag it from 240 to
     480 px, and the chat keeps at least 320 px
     (`src/lib/sidebar-preferences.ts:170-174` at `54a74441f`). Simple and
     Advanced keep separate widths (`:11-12` at `54a74441f`).
   - A side panel is 320 px in Simple mode and `min(420px, 42vw)` in Advanced
     mode (`src/components/bot-panel/side-panel.ts:12`).
   - The sidebar stays open beside a side panel while the chat keeps 440 px:
     from 1040 px with a 320 px panel, from 1280 px with a wider one. Two
     side panels fit from 1536 px. Narrower, the sidebar folds to its avatars
     (`DESIGN.md:213-215`).
   - Below 920 px, the Simple bot panel floats over the edge of the chat. It
     never moves the sidebar (`DESIGN.md:216-219`). (Changed in v0.1.200:
     the panel is 370 px, and it floats below 970 px, `DESIGN.md:232-235`
     at `3597bf62b6`. See "Changes up to `3597bf62b6`", item 3.)
   - Below 768 px (the phone layout), the sidebar is a full-screen bot list, a
     side panel covers the window and Settings is a bottom sheet
     (`src/styles.css:1786-1799`, `:3634-3639`).
   - Pinned bot tiles are 95 × 92 px with a 60 px avatar
     (`DESIGN.md:195-196`).
   - The window is designed for 1440 × 900. Nothing may clip or overlap at
     the smallest window (`DESIGN.md:233-234`).
10. Layout uses logical properties only (`ms-`, `me-`, `ps-`, `pe-`,
    `start-`, `end-`). A directional icon flips with `rtl:-scale-x-100`
    (`DESIGN.md:230-232`). No automatic check enforces this rule
    (`DESIGN.md:419-432`).
11. Motion: an animation lasts 300 ms at most. Hover changes colour and
    opacity in 120 ms. Nothing grows from zero, only from about 96 %. Nothing
    loops except a status that is really live (`DESIGN.md:305-322`). A mascot
    holds still at rest and moves only while its bot works, for a beat that
    explains a change, or under the pointer (`DESIGN.md:323-326`).
12. The rules are rules, not advice. A pull request that breaks one changes
    `DESIGN.md` in the same pull request (`DESIGN.md:7-9`). The pull request
    checklist asks for screenshots in Midnight and Daylight, in Simple mode,
    at 1440 × 900 and narrow, with test data only (`DESIGN.md:434-445`).

### 3.2 Choose and wear a skin

1. At start, `src/main.tsx` applies the skin and the cached theme at module
   top level, before React renders (`src/main.tsx:26-32`). The skin is the
   attribute `data-skin` on `<html>` (`src/lib/skins.ts:97-98`).
2. The stored choice is `localStorage["omb-skin"]` (`src/lib/skins.ts:39`).
   "system" follows `(prefers-color-scheme: dark)`: Daylight on a light
   system, Midnight on a dark system (`src/lib/skins.ts:32-40`). A browser
   with a prior run and no valid stored skin gets Midnight (`:37`,
   `src/lib/prior-run.ts:2`).
3. The picker opens each skin as a live miniature. This works because a skin
   block uses `[data-skin=...]`, not `:root[data-skin=...]`, so any subtree
   can open its own skin (`src/styles.css:94-96`,
   `src/components/SkinPicker.tsx:15-21`).
4. A pick in the picker also takes off the custom theme
   (`SkinPicker.tsx:93`). The "Theme" row (System, Light, Dark) and the
   palette command "Toggle light/dark" do not take it off (`ThemeRow.tsx:32`,
   `CommandPalette.tsx:115`).
5. The skin choice goes to the main process, which paints the native window
   background, the talk panel and the rail (`src/lib/skins.ts:104`,
   `electron/main.mjs:2250-2262`). The table of `--color-app` for each skin
   in `electron/skin-overlay.cjs` is a hand-kept copy. A test keeps it equal
   to the stylesheet (`electron/skin-overlay.test.mjs:28-32`).
6. Before the renderer loads, Electron paints `#121212` or `#fcfcfc` by the
   light or dark setting of the system, not by the stored skin
   (`electron/window-chrome.mjs:3-6`). On Windows the window waits up to 5 s
   for the skin before it shows (`electron/main.mjs:1970-1977`). On macOS and
   Linux it shows at once. Thus a person with a pinned skin of the other mode
   may see a flash of the wrong colour. Nobody measured it.
7. A person can also set a font (`:root[data-font=system|inter|poppins|serif]`)
   and a chat width (`:root[data-chat-width=wide|full]`). The font outranks
   the skin (`src/styles.css:221-247`, `:1413-1435`).

### 3.3 A bot makes a theme

The five actions are in [`app-settings.md`](app-settings.md) section 3.9.
This is the path of `set_theme`.

1. The bot calls `app_settings` with `action: "set_theme"` and a JSON string
   `theme` of 120,000 characters at most
   (`server/drivers/agents-app-settings-tool.ts:20`).
2. The host finds the person. A thread that a guest drives, or a turn that
   the person did not start, gets 403: "A theme changes only for the person
   who asked, in their own conversation…" (`server/app-settings/host.ts:206-207`).
   At `741b0e8684` the refusal also names the reason, except on a shared
   server (`host.ts:207-214`, `:222-223`, see "Changes up to `741b0e8684`").
   On a server of the person, the person is "owner". On a Team Cloud, it is
   the person who asked (`server/index.ts:12226`;
   `:12188` at `551b3a887f`, see "Changes up to `551b3a887f`").
3. The theme passes the zod schema of `shared/theme.ts:58-73`, and
   `themeCssProblem` checks the CSS (`shared/theme.ts:107-118`) (lines at
   `54a74441f`, changed in v0.1.190). A refusal is
   a 400 with a sentence that a bot can act on.
4. The write spends one of the 10 writes of the turn
   (`server/app-settings/host.ts:19`, `:100-106`; `:104-110` at
   `741b0e8684`). Over the budget: 429.
5. The theme setting has the tier "safe" (`server/themes/tool.ts:77`). So the
   change applies at once, with no approval card. The host posts a card
   with `autoApplied: true` and Undo, keeps the Undo data in a memory map, and
   logs the decision as "auto-approved" (`server/app-settings/host.ts:144-150`;
   `:148-154` at `741b0e8684`).
6. The store writes the theme file, then `active.json`, then one history
   entry (`server/themes/store.ts:176-184`). These are three separate atomic
   writes, not one transaction.
7. The server pushes a `theme` frame. On a Team Cloud it goes only to the
   windows of that person. On a server of the person it goes to the admin
   windows (`server/index.ts:12226`; `:12188` at `551b3a887f`). Each window calls `loadTheme()` and
   paints the theme (`src/lib/theme/runtime.ts:137-142`).
8. `add_theme_asset` copies a picture from the folders of the bot, or from
   an attachment of this conversation. A HEIC photo is refused by its bytes.
   Over 10 MB gives 413. With no theme worn, it makes an unworn theme named
   "Background" (`server/themes/tool.ts:166-191`, `:216-260`). It spends a
   write but posts no card and records no look change
   (`server/app-settings/host.ts:212-214`).

### 3.4 The checks on theme CSS

The checks run in two places. The server check is an early answer in words.
The window check is the guard (`shared/theme.ts:103-106`).

1. The server refuses (`shared/theme.ts:107-118`):
   - `@import`,
   - a backslash outside a quoted string,
   - `image-set()`, `image()` and `src()`,
   - a `url()` that it cannot read,
   - a `url()` whose target is not `data:`, `#id` or
     `/api/theme-assets/<theme>/<file>` without `..`
     (`shared/theme-tokens.ts:104-106`).
2. A colour value may not contain `url`, `image`, `src` or `attr`
   (`shared/theme.ts:49-53`; the window check of v0.1.190 has the same
   rule at `shared/theme-tokens.ts:150`, `:167-173`). The lines of this
   section are at `54a74441f` (changed in v0.1.190).
3. The window puts the CSS into one adopted stylesheet after the app styles
   (`src/lib/theme/theme-css.ts:74-78`). It calls `replaceSync(css)` and then
   walks the parsed rules from last to first (`:43-64`, `:80-81`):
   - In `@keyframes` and in each rule with a style, it deletes each
     declaration that loads a file (`:47-53`, `:59-60`).
   - It deletes an `@property` whose initial value loads (`:54-58`).
   - It walks into `@media` and nested rules (`:61`).
   - It deletes each other rule kind, except a `@layer` statement (`:62`).
   The browser decodes escapes such as `u\72l(` before this walk, so an
   escape cannot hide a load (`:1-4`).
4. Any error empties the sheet. Then the theme has no CSS at all
   (`theme-css.ts:82-84`).
5. A test in real Chromium proves that no request leaves the page
   (`theme-css.chromium.test.ts:81-84`).
6. The checks limit only loads. They do not limit selectors or properties. A
   theme can hide, move or relabel any element. The theme guide lists
   `[data-look="approval-card"]` and `[data-look="ask-card"]` as stable hooks
   (`shared/theme.ts:147-148`). A bot picture now also has
   `data-bot-state`, which the guide does not list (`Avatar.tsx:289` at
   `fa1a92378`, `shared/theme.ts:136` at `54a74441f`) (changed after
   v0.1.187).

### 3.5 Wear a theme in the window

1. The runtime paints the theme colours as inline `--color-<role>` values on
   `<html>`, over the skin tokens (`src/lib/theme/runtime.ts:81-86`). The
   order of the merge is: the canvas palette, the accent palette, then
   `theme.colors`, then the colours of the light or dark block
   (`:75-80`).
2. Derived colours keep contrast floors: ink 12:1 on the canvas, secondary
   and tertiary ink 4.5:1 on hover, accent text and focus 4.5:1 on the ground
   (`src/lib/theme/palette.ts:54`, `:74-75`, `:84`). Explicit `colors` skip
   these floors (`runtime.ts:78-79`). `parseHex` turns a bad colour into
   black with no error (`palette.ts:9-14`).
3. A theme with both a light and a dark block, and no own skin, follows the
   light or dark choice of the person. Else the skin of the theme, or the
   mode of its canvas, wins (`runtime.ts:67-70`).
4. A font sets `--font-sans` and sets the tracking to 0 (`runtime.ts:91-95`).
5. The runtime sets `data-theme=<id>` and applies the CSS (`runtime.ts:96-97`).
6. It caches the theme in `localStorage["omb-theme"]` (`runtime.ts:10`,
   `:105-113`). At the next start the cache paints before the server
   answers. A cache that fails the check gives no theme (`:115-123`).
   Since v0.1.190 the check is the hand validator `parseThemeFile`, not
   the zod schema (`runtime.ts:118`, `shared/theme-tokens.ts:213-262`).
7. `loadTheme()` asks `GET /api/themes/active`. An error keeps what is
   painted. An answer whose theme fails the check of the window takes the
   theme off and clears the cache (`runtime.ts:126-135`, `:131-132` at
   `54a74441f`). Thus a schema change between versions drops the theme of
   the person with no message. Since v0.1.190 a drift between the two
   validators can do the same (changed in v0.1.190, see the section
   "Changes up to `54a74441f`").
8. A picture background stays readable through a veil of `--color-app`. The
   veil keeps main text at 4.5:1 over a black or white pixel in the default
   skins (`palette.test.ts:24-35`).
9. The rail page is a separate web page. It runs the same first-paint steps
   and asks the server itself, because it gets no `theme` frames
   (`src/rail.tsx:15-25`).

### 3.6 The ways back from a theme

1. **Reset key:** Cmd+Option+Shift+R on a Mac, Ctrl+Alt+Shift+R elsewhere. A
   capture listener on `window` catches it (`runtime.ts:169-182`).
   `resetLook()` sets the default skin, takes the theme off and sends
   `PUT /api/themes/active {id: null, skin}` (`runtime.ts:162-167`).
2. **Safe look:** the parameter `?safe-look` opens one window without the
   theme. The server state stays. The window keeps the flag in
   `sessionStorage["omb-safe-look"]` (`runtime.ts:11`, `:29-36`,
   `server/themes.ui.e2e.test.ts:71-77`).
3. **"Reset look"** in Settings (`CustomThemesSettings.tsx:202-204`).
4. **The skin picker** (`SkinPicker.tsx:93`).
5. **The bot:** `set_theme` with the id `none` (`server/themes/tool.ts:126`),
   or `undo_theme`.
6. **Error path:** `takeOffTheme()` and `resetLook()` do not read the answer
   of the PUT (`runtime.ts:144-153`, `:162-167`). When the PUT fails, the
   window shows the default look. At the next start or the next `theme`
   frame, `loadTheme()` wears the old theme of the server again.
7. A phone keeps its own look (`themes.mdx:7`).

### 3.7 The history of looks and Undo

1. Each change of the look adds one entry to `history.json`: the look before
   and after, and a snapshot of each theme file that it wrote over. The file
   keeps the last 30 entries (`shared/theme-tokens.ts:82` at `54a74441f`,
   `server/themes/history.ts:15-33`, `:46-51`).
2. A snapshot keeps the names of pictures and fonts, not their bytes
   (`history.ts:18-20`). A restore brings back `theme.json` but not a deleted
   picture. The tool names the missing files (`store.ts:210-213`,
   `tool.ts:154-156`).
3. A restore is a new entry of the kind `undid`. So the Undo of an Undo is a
   Redo (`server/themes/store.ts:200-207`).
4. Card Undo: the card keeps `undoTo`, the newest history number before the
   change (`server/themes/tool.ts:79`). A restore undoes every entry after
   it (`history.ts:58`). The stale check compares only the name of the worn
   theme (`tool.ts:72-75`, `host.ts:268-269`). So a later edit in Settings
   that keeps the theme name is undone too, with no stale warning.
5. The Undo data of the card is in a memory map. After a restart the card
   gives 409 "This change can't be undone here." (`host.ts:88`, `:266-267`;
   `:92`, `:298` at `741b0e8684`).
   `undo_theme` and "Recent changes" in Settings still work, because they
   read `history.json`.
6. **Error path, failed read:** `readHistory` returns `[]` on a read, JSON or
   schema error. The next `appendHistory` writes that empty list plus one
   entry over the file. All the earlier history is lost
   (`server/themes/history.ts:37-51`).
7. **Error path, failed read of a theme:** `read` returns null for a damaged
   `theme.json` (`store.ts:95-103`). A save then treats the theme as new, and
   writes over the damaged file. The snapshot records `file: null`, so the
   old content cannot come back (`store.ts:177-178`, `:182`).
8. A damaged `active.json`, or a worn theme that no longer parses, gives the
   default look with no message (`store.ts:121-128`).
9. A crash between the theme write and the history write leaves a change
   with no history entry. It cannot be undone (`store.ts:178-184`).

### 3.8 "Your themes" in Settings and the HTTP routes

1. Settings, Appearance lists the themes of the person with Edit, Use and
   Stop using. The editor has Name, Background, Accent, Custom CSS,
   Duplicate, Export, Delete, Cancel and Save. There are Import, New theme and
   "Recent changes" with Restore (`CustomThemesSettings.tsx:50-121`,
   `:176-208`).
2. The routes (`server/themes/routes.ts:30-128`):
   - `GET /api/themes`, the list,
   - `GET|PUT /api/themes/active`,
   - `GET /api/themes/history`, and `POST` with an index to restore,
   - `POST /api/themes/import`,
   - `GET|PUT|PATCH|DELETE /api/themes/<id>`, and `/<id>/export`,
     `/<id>/duplicate`,
   - `GET|HEAD /api/theme-assets/<id>/<file>`.
3. Each route needs a person. On a server of the person, the owner or an
   admin maps to "owner", so admins share the themes of the owner. On a Team
   Cloud, it is the person of the session (`server/index.ts:12226`; `:12188`
   at `551b3a887f`).
4. A theme file is served with `nosniff`, `private, no-cache`, a sandbox CSP
   and `Cross-Origin-Resource-Policy: same-origin`. So an SVG with a script
   cannot run as a page (`routes.ts:39-43`, `routes.test.ts:93-96`).
5. PUT (an edit) is recorded in the history. PATCH (a rename) is not. DELETE
   of a theme that is not worn records nothing and removes the folder at
   once. DELETE of an unknown id answers 200 (`store.ts:261-265`,
   `routes.ts:122-127`).
6. Delete in Settings has an Undo that lives in the state of the component.
   A move to another page or a restart loses it
   (`CustomThemesSettings.tsx:164-172`).
7. Duplicate copies the pictures before the save. If the save refuses, the
   copied folder stays with no `theme.json`. It counts against the limit of
   50 themes but does not show in the list (`store.ts:105-111`, `:254-258`,
   `:293-296`).

### 3.9 Switch between Simple mode and Advanced mode

1. The mode is `localStorage["omb-advanced-mode"]`: `"1"` is Advanced, `"0"`
   is Simple (`src/lib/interface-mode.ts:7`, `:26-27`). It is per browser
   and per device, not per account.
2. With no stored value, a browser with a prior run (`omb-skin`,
   `omb-installed`, `omb-email-gate`, `omb-drafts` or `omb-show-threads`)
   gets Advanced, and a new browser gets Simple (`interface-mode.ts:28`,
   `src/lib/prior-run.ts:2-7`). The default is written once at start, so it
   does not drift (`interface-mode.ts:34-39`, `src/main.tsx:26-27`).
3. A storage error reads as Simple. A write error still switches the mode
   for the session (`interface-mode.ts:29-31`, `:67-71`). An unknown stored
   value, for example `'true'`, falls back to the prior-run default
   (`interface-mode.ts:26-28`).
4. Entry points:
   - the "Advanced mode" switch at the foot of the Settings page list
     (`src/components/settings/SettingsNav.tsx:245-259`),
   - a popup shown one time (`SimpleModePrompt.tsx:28-31`),
   - the "Advanced" row of the Simple bot panel, which switches the whole app
     to reach one setting (`bot-panel/AdvancedSettingsRow.tsx:13-16`),
   - the computer panel (`ComputerPanel.tsx:1472`),
   - a bot, through `app_settings` (`server/app-settings/registry.ts:168`).
5. The server learns the mode only from a report of the window:
   `PUT /api/window-prefs`, owner or admin, kept in a memory map
   (`src/lib/window-prefs.ts:41`, `:114-125`,
   `server/routes/app-settings.ts:29-37`). A bot write of a window
   preference is refused while no window is open, or before the window
   reported that preference (`server/routes/app-settings.ts:43-48`). The
   push goes to every admin window, so a bot switches the mode of each open
   window at once.
6. In Simple mode a bot can change the settings that only Advanced mode
   shows (tool layout, pinned circles, pinned pages). The server saves the
   change, the card adds "(shows in Advanced mode)", and the window stays
   in Simple mode (`server/app-settings/registry-window.ts:10-12`,
   `:24-27`, `:30-33` at `54a74441f`). "Threads in the sidebar" now
   applies in Simple mode too. Before v0.1.190 the server refused these
   changes in Simple mode (`registry-window.ts:10-14` at `95f3c9f16`)
   (changed in v0.1.190, see the section "Changes up to `54a74441f`").
7. Settings search in Simple mode can show an Advanced section, marked, with
   no switch (`src/components/settings/AdvancedSection.tsx:25-31`).
8. A paired remote client keeps the Advanced controls in Simple mode
   (`src/components/ChatView.tsx:740`).

### 3.10 The mode history (added, then reversed)

1. v0.1.94, commit `b9ab44b97` (2026-10-02): "Simple mode by default, an
   Advanced mode switch, and the Meadow skin".
2. v0.1.151, commit `1de1164d5` (2026-11-09): "Make Simple the only mode".
   The compile-time switch `SIMPLE_ONLY` (`src/lib/simple-only.ts:2`) made
   Advanced unreadable. At start, the migration deleted eight settings that
   only Advanced mode could change: the font, the chat width, the thread
   list, the run card, the web panels, the sidebar tools layout, the pinned
   circles and the pinned pages (`src/lib/new-look.ts:17-18`, `:49-56`).
3. v0.1.152, commit `6f83379a8` (2026-11-10): "Bring Advanced mode back".
   `SIMPLE_ONLY` is `false` at HEAD. A browser whose key `omb-new-look` is
   "due" or "seen" goes back to Advanced and gets an "Advanced mode is back"
   notice one time (`new-look.ts:40-45`, `AppNotices.tsx:182-183`, `:368`).
4. The eight deleted settings did not come back. A test makes that the
   intended result (`src/lib/new-look.test.ts:160-168`). This breaks the rule
   "Switching modes never loses data" (`DESIGN.md:394`).
5. Code that stays: `SIMPLE_ONLY` branches in at least 8 files, the dead
   export `AdvancedModeRow` (`AppSettingsRows.tsx:280-293`), and the keys
   `omb-new-look` and `omb-advanced-back` in each browser that ran v0.1.151
   or v0.1.152 (`new-look.ts:13`, `:21`).
6. Other reversed features of the same kind:
   - The Today page: added in v0.1.120 (`93b4f40dc`), replaced by the brief in
     v0.1.123 (`b7fe18b04`). The route `/api/today` and its test stay, with no
     caller in the app (`server/index.ts:12035`, `:11997` at `551b3a887f`,
     `server/routes/today.test.ts:42-65`).
   - The inline chip that quotes selected text into the prompt: added in
     v0.1.111 (`17325fc0c`), reverted in v0.1.112 (`0f1d6176e`) with no
     reason in the message. The older citation chip for selected text stays
     (`src/components/CitationUI.tsx`).
7. v0.1.137, the blank window after an update: commit `03065106b` keeps a
   preload function (`desktopNotices.shown`) that v0.1.136 removed. A Cloud
   page of v0.1.135 needed it. The cause was not a skin, a theme or the skin
   overlay. The theme runtime did not exist at v0.1.137.

### 3.11 The command palette

1. Cmd+K or Ctrl+K (no Shift, no Alt) on `window` opens and closes it. Other
   code opens it with the window event `omb:open-command-palette`
   (`src/components/CommandPalette.tsx:24-28`, `:41-46`).
2. The entries, in this order: bots (not hidden ones), group chats, the one
   command "Toggle light/dark", then message hits from
   `GET /api/search?q=&limit=12`, 150 ms after the last key, only for a query
   that is not empty (`CommandPalette.tsx:69-103`).
3. The rank: prefix matches first, then substring matches, with no case.
   Each tier keeps the input order. There is no fuzzy match
   (`src/lib/palette-rank.ts:1-12`).
4. IME: a key event with `isComposing`, or `keyCode === 229`, stops and does
   nothing. So an Enter or Escape of the input method never picks or closes
   (`src/lib/send-key.ts:22-24`, `CommandPalette.tsx:126`).
5. Error path: a failed search shows no hits and no message
   (`CommandPalette.tsx:79`).

### 3.12 Side panels, New thread, pinned messages, Undo

1. **Side panel:** from 768 px it stands beside the chat or floats over it.
   Below 768 px it covers the window (`side-panel.ts:10-17`). When a panel
   beside the chat closes, an inert copy slides out in 240 ms. There is no
   slide with reduced motion, for a floating panel, or when another panel
   takes its place (`side-panel.ts:19-72`).
2. **Remembered panel:** one global value per device,
   `localStorage["omb-side-panel-open"]`, `computer` or `inspector`. The bot
   settings panel is not remembered. Below 768 px nothing is remembered. A
   remote client never opens the inspector again
   (`src/hooks/use-remembered-side-panel.ts:5-61`). The value is not per
   bot, so after a restart the panel opens for whichever bot the chat shows.
3. **New thread:** the header button only dispatches `newTask`. The window
   opens a blank chat `new-chat-<botId>`. The server call
   `POST /api/bots/<botId>/tasks` comes with the first send, one time for
   each blank chat (`NewThreadHeaderButton.tsx:18`,
   `src/state/new-chat.ts:20-23`, `:65-78`). The shortcut is Cmd/Ctrl+T or
   Cmd/Ctrl+Shift+N (`src/App.tsx:261-266`). A reload before the first send
   loses the blank chat and its model and approval choices
   (`new-chat.ts:5`, `:24-27`). The page `docs/verification/threads.md:38-40`
   says the thread is made at once. The code does not do that.
4. **A room thread from a Chief bot:** `openRoomThread` allows 4 per turn, a
   title of 80 characters and one line, with secrets redacted
   (`server/host/room-new-thread.ts:6-24`).
5. **Pinned message:** one pinned message per thread (`pinnedMessageId`). A
   header menu has Jump and Unpin. A new pin replaces the old one. A remote
   client has no Unpin (`PinnedMessagesMenu.tsx:16-23`,
   `ChatView.tsx:328-331`). The task PATCH accepts only an id that is in the
   thread (`server/routes/tasks.ts:370-374`; `:422-425` at `551b3a887f`). The PATCH of a bot accepts any
   id that matches `^[\w-]+$` on purpose (`server/routes/bot-patch.ts:239-244`).
   A pin to a message that is not loaded shows no button.
6. **Undo on the server:** `POST /api/threads/:id/undo {requestId}`, allowed
   to whoever may answer the card with "allow". It covers changes to
   routines, webhooks, app triggers, waits, the profile, the model, skills,
   team memory, team setup and app settings. It has no time limit. A stale
   change refuses with `code: "changed-since"` (`server/routes/undo.ts:1-23`,
   `server/index.ts:9284-9330`, `server/direct-apply.ts:15`; at `551b3a887f`
   `undoAppliedChange` is `server/index.ts:9249`, see "Changes up to
   `551b3a887f`").
7. Each kind keeps its earlier state on the stored card (profile, model,
   routine, webhook, app trigger, team setup), so its Undo works after a
   restart. The app setting kind keeps it in a memory map with no size limit
   and no expiry, so only that kind fails after a restart
   (`server/app-settings/host.ts:88`, `:149`, `server/profile-requests.ts:387-405`,
   `server/model-requests.ts:245-268`).
8. **UndoToast:** a separate toast of 6 seconds in React state, for "Thread
   hidden". It does not use the server route (`UndoToast.tsx:7-17`). A reload
   in those 6 seconds loses the Undo. The hide itself is stored.

### 3.13 Threads tree, floating header, pinned bot tiles, bot panel

1. **Threads tree:** only Advanced mode shows the threads as a tree under the
   bot row. Simple mode may unfold them on a click of a small chevron, never
   on hover (`DESIGN.md:387-391`). Since v0.1.190, Simple mode lists the
   threads under each bot row when the person turned threads on
   (`src/lib/thread-fold-preferences.ts:58-60`,
   `src/components/SidebarThreadLabels.tsx:34-39` at `54a74441f`) (changed
   in v0.1.190). The order and the limits are in
   [`threads.md`](threads.md). "Show all N threads" is remembered for each bot
   in `openmausbot.sidebarShowAllThreads.v1`, for 100 bots at most
   (`src/lib/sidebar-preferences.ts:461-506` at `54a74441f`). The open state of the tree and
   of folders is in memory only (`src/lib/search-disclosure.ts:3`, `:30-55`).
2. **Floating chat header:** the header is a glass bar over the transcript.
   It never hides or shrinks on scroll. Advanced mode has a blurred band.
   Simple mode has no band: the transcript fades in over 60 px under the
   floating controls, and only the controls take clicks
   (`src/components/GlassScrollFrame.tsx:89-101`, `src/styles.css:2102-2128`).
   The model pill folds to the mark of its AI while a side panel narrows the
   chat, in 240 ms (`src/styles.css:1704-1749`).
3. **Pinned bot tiles** (Simple mode, desktop only): a centred grid of
   95 × 92 tiles, at most 40 % of the window height. The main bot is first
   and never moves. The order is per device in
   `openmausbot.pinnedCircleOrder.v1` (`src/components/SidebarTiles.tsx:78`,
   `:169-180`, `src/lib/sidebar-layout.ts:137-145`).
4. **Bot panel in Simple mode:** three tabs (Details, Library, Computer), a
   page stack with Back, and a top bar with Share, a gear for Bot settings,
   and Close. Escape closes the avatar editor, then goes back one page, then
   closes the panel (`bot-panel/PanelShell.tsx:80-115`, `:135-163`). Settings
   open in the panel through `openBotSettings(dispatch, section, {page,
   anchor})`, which maps a section to a tab, a page and a card
   (`bot-panel/panel-link.ts:27-49`, `bot-panel/page-registry.ts:74-94`).
   Advanced mode shows a dialog with 12 sections instead
   (`BotSettingsDialog.tsx:54-55`).

### 3.14 Right-to-left text in messages

1. The direction of a message does not depend on the language of the UI.
   The chrome stays left-to-right (`docs/verification/bidi.md:15-17`).
2. Plain text bodies use the class `.chat-text`: `unicode-bidi: plaintext`
   and `text-align: start`. Each line takes the direction of its first strong
   character (`src/styles.css:1233-1243`). The inner text element must carry
   the class, because `unicode-bidi` is not inherited (`bidi.md:21-24`).
3. A Markdown reply sets the direction of each block in JavaScript. The
   script with more words wins. Addresses, versions, paths, flags and
   camelCase names are not counted (`src/components/ChatMarkdown.tsx:156-201`,
   `bidi.md:25-31`). So a block that opens on "Chrome 158" is still
   right-to-left.
4. The code does not use `dir="auto"` for blocks, because `dir="auto"`
   ignores children that carry their own `dir`. A quote or table whose
   children set their own direction would find no text and fall back to
   left-to-right (`bidi.md:43-47`).
5. A table has one direction for all cells (`ChatMarkdown.tsx:771-810`,
   `bidi.md:32-34`).
6. Code blocks and inline code are always left-to-right and isolated
   (`ChatMarkdown.tsx:299`, `:759`). Links use `dir="auto"` and are isolated
   (`ChatMarkdown.tsx:746`, `ChatLinks.tsx:7`).
7. The composer uses `dir="auto"`. Its mirror of mention colours gets the same
   `dir` and `unicode-bidi: plaintext`, so mirror and text agree line by line
   (`Composer.tsx:829`, `MentionTextarea.tsx:59-62`, `src/styles.css:47-53`).
   A message reads the same while typed and after it is sent.
8. Right-to-left lines in Markdown get line height 1.75. The chat font maps
   Arabic and Hebrew ranges to local faces (`src/styles.css:1245-1257`,
   `:1339-1342`).
9. The UI chrome: `show()` sets `<html dir="rtl">` only for `ar`, `fa`, `he`
   or `ur` (`src/lib/i18n.ts:16`, `:44-47`). None of these packs is
   registered, so the chrome is always left-to-right
   (`src/locales/index.ts:7-23`).
10. Menus swap the meaning of Left and Right by the computed direction of the
    menu (`src/components/model-menu-keys.ts:32-62`).

### 3.15 Reduced motion, keyboard and touch

1. Two switches control reduced motion:
   - The media query of the system. A blanket rule on `*` stops every
     animation and sets each transition to 0.01 ms (`src/styles.css:3110-3124`).
   - The attribute `:root[data-reduced-motion="true"]`, which the onboarding
     preview sets. It covers only a listed set of classes
     (`src/styles.css:2627-2642`). With the attribute on and the system
     setting off, the caret, the thinking sheen, mascots and the chat
     backdrop of a theme keep moving.
2. Menus close at once under reduced motion (`MenuMotion.tsx:6-10`,
   `:28-31`). A mascot holds still, because its motion strength becomes 0
   (`CursorAvatar.tsx:597-598`). The mascot hook reads only the media query
   (`src/components/mascot-clock.ts:161-173`).
3. `prefers-reduced-transparency` makes glass solid. Forced colours use
   `Canvas` and `CanvasText` (`src/styles.css:1818-1844`, `:2202-2216`).
4. Keyboard: menus move with the arrows, Home, End, Enter, Escape and
   type-ahead. Type-ahead resets after 500 ms. One repeated letter cycles
   through the rows with that letter (`src/lib/menu-keys.ts:1-23`). Tab never
   lands on a hidden element (`model-menu-keys.ts:22-30`). A global
   `:focus-visible` ring is 2 px of `--color-focus` (`src/styles.css:2218-2223`).
5. Touch: the custom variant `touch:` is `(hover: none), (pointer: coarse)`
   (`src/styles.css:11-15`). Tailwind puts `hover:` only under
   `(hover: hover)`, so each control that hover reveals also needs `touch:`.
   A test enforces it (`touch-actions.test.ts:117-133`). Touch targets grow
   to 40 or 44 px (`src/styles.css:117`, `:1365-1385`). The composer text is
   16 px on a coarse pointer, so Safari does not zoom (`:75-77`).

### 3.16 The rail of places

1. **When it shows:** with two places or more. With a Cloud of the person's
   own, one place is enough, so that ＋ can buy another one
   (`electron/cloud-rail.mjs:18`, `:103`). Buying a Cloud and the Cloud
   plans are out of scope here. The rail shows them only as tiles, the ＋
   sheet and the progress ring of a Cloud that is set up.
2. **What it is:** a separate Electron `WebContentsView` with its own page,
   `/rail` on the local server, at x 0, 36 px wide, the full height of the
   window (`electron/chrome-rail.mjs:21-22`, `:53-57`, `:101-116`,
   `electron/main.mjs:2602-2604`). The view is sandboxed, denies pop-ups and
   blocks each navigation away from its own address (`chrome-rail.mjs:103-109`).
3. **The page beside it** moves over by 36 px. The shared preload injects
   `padding-left` and tells the page the width with `rail:beside`. The page
   exposes it as `--rail-beside` (`electron/preload.cjs:71-82`,
   `chrome-rail.mjs:60`). A test fails each fixed element at the left edge
   that does not add `--rail-beside` (`src/components/rail-safe-fixed.test.ts:28`).
4. **Who may read the list:** only the main frame of the rail view. Each
   other page gets `{places: [], beside: true}`. The list has no addresses
   and no Cloud ids (`cloud-rail.mjs:6-10`, `:150-151`, `:181-182`). Each
   action acts only on an id that main listed itself (`cloud-rail.mjs:199-248`).
   The preload asks for a user click (`navigator.userActivation.isActive`)
   for each place action from a remote page (`preload.cjs:175-221`).
5. **Tiles:** at most 8 (`RAIL_SHOWN`, `PlacesRail.tsx:30`). Past 8, the
   first 7 and the place on screen show, and "Show all {count}" opens a
   searchable list (`PlacesRail.tsx:69-73`, `:383-408`). A tile is 24 px. It
   shows the colour of the place with white initials, a laptop icon for this
   computer, or a person icon. An offline or ended place is grey at 55 %
   (`PlacesRail.tsx:105-114`). A red dot means "needs you" and an accent dot
   means an update (`:163-164`). With several accounts, a divider separates
   the tiles of each account (`:85`).
6. **Open a place:** a click marks the tile active and pending at once. A
   newer click replaces it, and only the answer to the latest click clears
   the mark. The rail covers the window with "Opening {name}…" or "Waking My
   Cloud…" (`PlacesRail.tsx:411-412`, `:430-468`, `:517-520`).
7. **Switch between local workspaces:** one local server runs at a time. A
   switch waits for the work under way, and the tile says "{name} opens once
   {bot} finishes" with a pulsing ring. The wait has no time limit. The full
   flow is in `environments-and-flags.md` section 3.16.
8. **Menus:** right-click on a tile. A workspace has Rename, Color, "Show
   bots together" and "Remove from this computer". A listed place has
   Rename, Color, "Show bots together", "Make {name} my home" and "Remove
   from list" (`PlacesRail.tsx:250-284`, `:353-380`). Remove asks first:
   "Its bots, chats and files on this computer are deleted. Its folder goes
   to the Trash first." (`PlacesRail.tsx:323-350`).
9. **Colour:** six swatches: blue, green, amber, rose, violet, and slate for
   "None". A place starts with no colour (`electron/place-look.mjs:37-52`).
   Colours are names, never CSS (`electron/environments.cjs:6-7`,
   `electron/cloud-list.mjs:11-12`). The colour of a Cloud is on the Admin
   service: the owner or a team admin may change it, and a member sees it
   locked. This computer and hand-saved servers keep a local colour in
   `environments.json` (`localColor`). Workspaces keep theirs in
   `profiles.json`. A change goes to the Admin first and is saved here only
   when the Admin answers "saved" (`place-look.mjs:89-94`).
10. **The tint:** the sidebar head paints the colour of the place at 16 % (26 %
    on dark skins) down to 16 px below the glass top (`src/styles.css:2129-2138`).
11. **Hide the rail:** a button in the top row of the sidebar ("Hide your
    computers") and a switch in Settings. The choice is per desktop
    (`railHidden` in `desktop-prefs.json`). Main hides the rail only beside a
    document that offered the button. After a navigation, a crash or an
    error, it waits 5 s and shows the rail again if no offer came
    (`chrome-rail.mjs:24`, `:63`, `:91-97`, `:134-135`).
12. **Restart:** the place open at close is in `home-place.json` and opens
    again. A place that cannot open gives My Cloud (or This Mac) with no
    dialog, and the choice is forgotten for good
    (`electron/home-places.mjs:19-21`, `electron/start-place.mjs:19-38`).
13. **Simple and Advanced:** the mode changes only the border of a rail with
    no frame. Simple mode has a 0.5 px edge line, Advanced mode a hairline at
    50 % (`PlacesRail.tsx:418`, `:489`).

### 3.17 The banner picture

1. The window takes a PNG, JPEG or WebP file. It shrinks it to 1600 px on
   each side and encodes it as WebP (or JPEG) under 400 KB, with qualities
   from 0.86 down to 0.5 (`src/lib/place-banner.ts:8-12`, `:48-78`).
2. `PUT /api/workspace/banner` needs an admin. `GET` needs any signed-in
   client (`server/request-auth.ts:493-494`).
3. The server trusts nothing. It checks the type by its first bytes, the
   size, the sides and that the picture is still. It removes metadata by the
   structure of the container: PNG keeps a fixed chunk list, JPEG drops
   APP1 to APP15 except APP14 and COM, WebP keeps only VP8X, VP8, VP8L and
   ALPH. EXIF (with GPS), XMP, ICC, text and trailing bytes go
   (`server/workspace-banner.ts:36-135`, `:151-163`).
4. A bad file gets a typed refusal with a sentence: 415 for the type, 413 for
   the size, 422 for the sides, an animation or damage. The old banner stays
   (`server/routes/workspace-banner.ts:45`, `:84-88`).
5. The picture is stored as an attachment. `DATA_DIR/workspace-banner.json`
   names it (`routes/workspace-banner.ts:33-41`). The page sees only a
   version, the first 16 characters of a hash of the name (`:17-22`).
6. `GET` serves it with `private, no-cache`, an ETag, `nosniff` and
   `default-src 'none'` (`routes/workspace-banner.ts:74-79`).
7. The sidebar shows it at opacity 0.3 (0.26 and darker on dark skins), with
   a 1.5 px blur and a fade mask. Reduced transparency or forced colours hide
   it, and the tint shows (`src/styles.css:2145-2174`).
8. **Error path, failed read:** `current()` caches null on a read error. The
   next PUT then does not remove the old picture and writes over the record
   (`server/workspace-banner.ts:177-181`, `routes/workspace-banner.ts:89-93`).
9. **Error path, write order:** the new picture is saved before the record.
   If the record write fails, the picture is an orphan and the answer is not
   a typed refusal (`routes/workspace-banner.ts:90-92`).

## 4. The data

### 4.1 Stored in the window (per browser, per device)

| Key | Where | Value | Source |
|---|---|---|---|
| `omb-skin` | `localStorage` | a skin id or `system` | `src/lib/skins.ts:39` |
| `omb-theme` | `localStorage` | `{id, theme}`, the cache of the worn theme | `src/lib/theme/runtime.ts:10` |
| `omb-safe-look` | `sessionStorage` | `"1"` in a safe-look window | `runtime.ts:11` |
| `omb-advanced-mode` | `localStorage` | `"1"` Advanced, `"0"` Simple | `src/lib/interface-mode.ts:7` |
| `omb-new-look`, `omb-advanced-back` | `localStorage` | migration marks of v0.1.151 and v0.1.152 | `src/lib/new-look.ts:13`, `:21` |
| `omb-side-panel-open` | `localStorage` | `computer` or `inspector` | `src/hooks/use-remembered-side-panel.ts:7` |
| `openmausbot.sidebarShowAllThreads.v1` | `localStorage` | bot ids, 100 at most | `src/lib/sidebar-preferences.ts:461-506` at `54a74441f` |
| `openmausbot.pinnedCircleOrder.v1` | `localStorage` | the order of pinned bot tiles | `sidebar-preferences.ts:19`, `:301-302` at `54a74441f` |
| `openmausbot.lastBotSection.v1` | `localStorage` | the last section of bot settings | `src/lib/last-bot-section.ts:3-39` |
| Sidebar width | `localStorage`, one key for each mode | an integer from 240 to 480 | `sidebar-preferences.ts:11-12`, `:170-194` at `54a74441f` |
| `omb-usage-indicator` (new in v0.1.190) | `localStorage` | `"ring"`; no key means bars | `src/lib/composer-layout.ts:11` at `54a74441f` |
| `omb-composer-order` (new in v0.1.190) | `localStorage` | a JSON list of composer buttons | `src/lib/composer-layout.ts:12` at `54a74441f` |

The font and the chat width are attributes on `<html>` (`data-font`,
`data-chat-width`) from settings of the window (`src/styles.css:221-247`,
`:1413-1435`).

### 4.2 Stored on the server

| File | Content | Source |
|---|---|---|
| `<dataDir>/themes/<person>/<id>/theme.json` | one theme file | `server/themes/store.ts:133` |
| `<dataDir>/themes/<person>/<id>/assets/<file>` | pictures and fonts of the theme | `store.ts:147` |
| `<dataDir>/themes/<person>/active.json` | the worn theme and skin | `store.ts:227` |
| `<dataDir>/themes/<person>/history.json` | `{entries: [...]}`, 30 at most | `server/themes/history.ts:50` |
| `DATA_DIR/workspace-banner.json` | the name of the banner attachment | `server/routes/workspace-banner.ts:33` |
| `DATA_DIR/attachments/<name>` | the banner picture | `routes/workspace-banner.ts:38` |

- A person key that is not plain becomes `h_<sha256>` (`store.ts:19`).
- Each theme write is a temp file, `fsync` and a rename (`server/atomic.ts:57-81`).
  The banner record is a temp file and a rename with no `fsync`
  (`server/workspace-banner.ts:186-188`).
- The window preferences (the mode included) are in a memory map on the
  server, not on disk (`server/routes/app-settings.ts:29`).

### 4.3 The theme file

`shared/theme.ts:58-73` at `54a74441f`, a strict zod schema. Since
v0.1.190 the window checks the same shape with the hand validator
`parseThemeFile` (`shared/theme-tokens.ts:213-262`) (changed in v0.1.190):

| Field | Rule |
|---|---|
| `name` | 60 characters at most |
| `skin` | a built-in skin id, optional |
| `canvas`, `accent` | hex colours |
| `colors` | up to 31 roles of `THEME_COLOR_ROLES`. A value may not contain `url`, `image`, `src` or `attr` (`:49-53` at `54a74441f`) |
| `light`, `dark` | the same colour fields for one mode |
| `font` | a list of font names |
| `css` | 100,000 characters at most |

Limits (`shared/theme-tokens.ts:10-16` at `54a74441f`): 10 MB for each file, 40 MB for each theme,
40 files for each theme, 50 themes for each person. A theme id matches
`^[a-z0-9][a-z0-9-]{0,47}$`. A file name matches
`^[a-z0-9][a-z0-9_-]{0,79}\.(png|jpe?g|webp|gif|avif|svg|woff2?|ttf|otf)$`,
and its first bytes must match the extension (`shared/theme-tokens.ts:18-19` at `54a74441f`,
`server/themes/store.ts:66-86`). An SVG is checked only by its opening tag
(`store.ts:80-83`). The check of the opening tag is now one forward pass,
`svgDocument`, not a regular expression (`server/themes/store.ts:51-80`,
used at `:93` and `:113`, at `fa1a92378`) (changed after v0.1.187).

### 4.4 One entry of the look history

`server/themes/history.ts:15-33`:

- `seq`: a number that grows by one,
- `at`: the time as ISO text,
- `change`: what changed, for example a theme worn, an edit, `undid`,
- `before`, `after`: a look, `{id: string | null, skin?}`,
- `themes`: for each theme written, `{file: ThemeFile | null, assets:
  string[]}`. `file: null` means "the theme did not exist yet".

### 4.5 The places of the rail

The list that main sends to the rail page (`electron/cloud-rail.mjs`, types
in `cloud-rail.d.mts`): an id, a name, a kind (local, cloud, team, server),
a colour name, a group (the account), the flags `opens`, `pairs`,
`removable`, `paint`, `together`, and the states `settling`, `waiting`,
`progress`, `attention`, `ended`, `offline`, `update`. It never holds an
address, a Cloud id or an account id (`cloud-rail.mjs:6-10`, `:151`). The
type file lacks `together` (`cloud-rail.d.mts:101`).

The files of main:

| File | Content | Source |
|---|---|---|
| `userData/environments.json` | saved places and `localColor` | `electron/main.mjs:1493-1495` and `desktop-shell.md` |
| `<data>-profiles/profiles.json` | `{v: 1, profiles: [{id, name, color, createdAt}]}` | `electron/local-profiles.mjs:20-31` |
| `home-place.json` | `{team}`, `{cloud}`, `{profile}` or `{server}` | `electron/home-places.mjs:19-21` |
| `account-places.json` | the kept places of each waiting account | `electron/account-places.mjs:41-44` |
| `desktop-prefs.json` | `railHidden` and the window frame | `electron/desktop-prefs.mjs:152-156` |

### 4.6 The skins

13 skins: midnight, atelier, foundry, lagoon, graphite, linen, dusk, daylight,
meadow, pop, halloween, diwali, aurora (`src/styles.css:285` to `:1092`,
`src/lib/skins.ts:16-30`). Each one declares the same tokens:

- surfaces: `app`, `panel`, `frame`, `raised`, `raised-hover`, `composer`,
  `composer-ring`, `menu`, `menu-hover`, `menu-active`, `card`, `inset`,
  `control`, `hairline`, `edge`,
- ink: `ink`, `ink-secondary`, `ink-tertiary`,
- accent: `accent`, `accent-border`, `accent-text`, `focus`, `accent-ink`,
- status: `success`, `danger`, `warning` and their ink colours,
- `bubble-user` and its ink, `scrollbar`, the mascot line,
- `--font-sans`, `--tracking-ui`, `--code-color-scheme` (light or dark),
- radii `xs` to `4xl`,
- twelve identity colours `--identity-*` for bots.

The radius scale of Midnight and Daylight is 2, 4, 6, 8, 12, 16, 16 and
18 px (`src/styles.css:326-333`). Other skins change `lg` and `xl` from 4/8
(Foundry) to 12/18 (Pop). The default tokens in `@theme` are the Midnight
values, so the app is never without style (`src/styles.css:84-104`).

## 5. The UI

### 5.1 Settings, Appearance

- The skin picker: one live miniature for each skin. A pick takes off a
  custom theme (`src/components/SkinPicker.tsx:93`).
- The "Theme" row: System, Light, Dark (`src/components/ThemeRow.tsx:32`).
- Selects for the font and the chat width
  (`src/components/AppearanceSelectRows.tsx`). Since v0.1.190 also a
  "Usage" select (bars or one ring), in Advanced mode only
  (`AppearanceSelectRows.tsx:72-91`,
  `src/components/settings/pages/AppPages.tsx:179` at `54a74441f`).
- "Your themes": a list with Edit, Use or Stop using, an editor with Name,
  Background, Accent, Custom CSS, Duplicate, Export, Delete, Cancel and Save,
  Import and New theme, "Recent changes" with Restore, "Reset look"
  (`src/components/CustomThemesSettings.tsx:50-121`, `:176-208`). The export
  file name and one import error carry the name of the reference product
  (`CustomThemesSettings.tsx:75`).
- The rail switch: in General in Simple mode, in Appearance in Advanced mode.

### 5.2 The mode

- The "Advanced mode" switch at the foot of the Settings page list
  (`SettingsNav.tsx:245-259`).
- The one-time popup about Simple mode (`SimpleModePrompt.tsx`). Its doc
  comment says "Settings → General", but the switch is at the foot of the
  Settings list (`SimpleModePrompt.tsx:17`).
- The look notice (`NewLookNotice.tsx`) is about the move to Simple mode, not
  about skins. Done, ×, Escape or a click outside closes it for good
  (`NewLookNotice.tsx:16-27`).
- Simple mode and Advanced mode differ in many places. Examples: the bot
  settings are a tabbed panel in Simple mode and a dialog of 12 sections in
  Advanced mode (`BotSettingsDialog.tsx:54-55`). The + menu of the composer
  has 3 rows in Simple mode and 7 in Advanced mode
  (`Composer.simple.test.ts:131`, `Composer.advanced.test.ts:147`). The
  Simple header is 48 px with no band, the Advanced header is 42 px with a
  band (`src/styles.css:3957-3958`). About 199 files read the mode.

### 5.3 The chat frame

- The chat column is at most 60 rem wide (80 rem "wide", 100 % "full").
  Bubbles are at most 35 rem or 80 % (`src/styles.css:221-247`).
- With thread tabs, from 768 px, the sidebar and the header band are one
  frame in the panel colour, and the chat is a card with round top corners
  (`src/styles.css:3925-3961`).
- Each header control is 32 px tall (`src/styles.css:3959-3961`).
- Buttons are 32, 28, 24 or 36 px. A pill is 28 px, a chip 22 px, a menu row
  30 px. All use weight 500 (`src/styles.css:1455-1594`). In Midnight and
  Daylight the primary button is a neutral ink pill, and the other skins use
  the accent fill (`src/styles.css:1172-1191`).

### 5.4 The command palette

A dialog with a search field. The rows are grouped: bots, group chats, the
command "Toggle light/dark", messages. An empty query shows bots, group chats
and the command. There is no error state for a failed search
(`CommandPalette.tsx:69-103`, `:79`).

### 5.5 The rail

- The accessible name of the strip is "Where your bots live".
- ＋ says "Add a place for your bots" when a local workspace can be added,
  else "Add a Cloud or your own server".
- The tooltip of a tile names its state: "opens once {bot} finishes",
  "needs you", offline, last seen, ended.
- The active tile has a bar of 3 px at the edge, 16 px tall (8 px on hover),
  and `aria-current="page"`.
- Rename: a field of 80 characters, but main cuts the name to 40 with no
  message (`PlacesRail.tsx:309`, `local-profiles.mjs:21`, `:29`).
- At 20 workspaces, main refuses with `full`, and the rail shows "That didn't
  work. Try again in a moment." with no reason (`local-profiles.mjs:85`,
  `:217`).
- The words are in `src/locales/en.json:803-913`.

### 5.6 Right-to-left

The text of each line and block follows its own script. Code stays
left-to-right. Some chrome parts do not flip in a right-to-left document,
because they use physical properties:

- three header chevrons with `-ml-*` and `ChevronRight`
  (`ChatView.tsx:974`, `ChatHeadPill.tsx:95`, `RoomHeader.tsx:185`),
- `text-left` in the shared menu rows (`menu-recipe.ts:3`, `:10`, `:14`) and
  in `.ui-menu-row` (`src/styles.css:1588`),
- the side panel at `right-0` with `border-l` (`side-panel.ts:13-15`),
- the Settings switch knob, the Settings rail border, the row dividers, the
  thread tab indicator, the progress fill, `panel-in` and the run-log reveal
  (`src/styles.css:1876`, `:1884`, `:1924`, `:1937`, `:1986`, `:2309`,
  `:2498`, `:3851`, `:3965-3971`).

The guard for `<Select>` allows `ml-` and `mr-` but not `ms-` and `me-`
(`Select.guard.test.ts:42`). Thus the guard pushes code away from the rule.

## 6. The tests

| Test | What it proves |
|---|---|
| `scripts/check-skin-contrast.mjs` (`pnpm check:contrast`, CI `.github/workflows/ci.yml:108`) | Text 4.5:1 on 9 surfaces of each skin, the focus ring 3:1, surface steps 1.03 to 1.06, frame equal to panel, the inverted bubbles 4.5:1, also the phone variants. Two known Midnight baselines (3.65 and 3.10) (`:147-203`) |
| `src/lib/skins.test.ts`, `skins.default.test.ts` | The skin list, the default "system", Midnight for a prior install |
| `src/lib/control-scale.test.ts` | Button heights 32, 28 and 24 px, the pill, the chip, the code chip and the menu row, no hex colour in those rules. It reads only the first matching rule, so the Midnight and Daylight overrides and Pop are not covered (`:15-21`) |
| `src/components/touch-actions.test.ts` | Each `group-hover:` reveal has a `touch:` twin and a focus twin. 18 exemptions with reasons, and no stale exemption |
| `src/components/Select.guard.test.ts` | No native `<select>`, and only layout classes on `<Select>` |
| `src/components/chat-dir-auto.test.ts` | `dir="auto"` within 280 characters before 12 markers (inputs, the find bar, pinned message text). A text check, not a render check. The main composer is not in its list |
| `src/lib/copy-text.guard.test.ts` | Each clipboard write goes through `copyText` |
| `src/locales/vocabulary.test.ts`, `everyday-words.test.ts`, `words.test.ts`, `welcome-words.test.ts` | Retired and internal words, "Organization", no em dash in the welcome, copy names a control as its label |
| `scripts/testing/file-size-ratchet.test.ts` | A listed file over 1,000 lines can only shrink. Cap 2,000 lines |
| `src/lib/menu-keys.test.ts`, `MenuMotion.test.ts`, `mascot-motion.test.ts` | Type-ahead, a closing menu stays 200 ms inert, or closes at once with reduced motion, a mascot holds still at strength 0 |
| `shared/theme.test.ts`, `server/themes/store.test.ts`, `routes.test.ts`, `tool.test.ts` | The schema, CSS with no internet, paths and links refused, history and `undo_theme`, HEIC refused, a forged attachment tag cannot open `config.json`, the serve headers. An open comment does not stall the SVG check, in less than 500 ms (`server/themes/store.test.ts:59-72` at `fa1a92378`) (changed after v0.1.187) |
| `server/themes.tool.e2e.test.ts`, `server/themes.ui.e2e.test.ts` | A real server: a bot writes a theme, the reset key clears the server theme (`:67-69`), `?safe-look` keeps the server state (`:71-77`), the chat backdrop stops under reduced motion (`:139-142`) |
| `src/lib/theme/theme-css.dom.test.ts`, `theme-css.chromium.test.ts` | Loads are removed from the parsed rules, in real Chromium no request leaves (`:81-84`) |
| `src/lib/theme/runtime.dom.test.ts`, `palette.test.ts`, `hooks.test.ts` | The merge order, the light and dark blocks, the veil over a picture |
| `src/components/CommandPalette.theme.dom.test.ts`, `src/rail.theme.test.ts`, `ChromeRail.skin.test.ts` | The palette toggle, the rail page wears the theme, the rail follows the skin |
| `src/lib/interface-mode.test.ts`, `new-look.test.ts`, `simple-mode-prompt.test.ts`, `SimpleModePrompt.test.ts` | The default by prior run, the migrations of v0.1.151 and v0.1.152, that the deleted settings stay deleted (`new-look.test.ts:160-168`) |
| `ChatView.simple-only.test.ts`, `Composer.simple.test.ts`, `Composer.advanced.test.ts`, `BotSettingsDialog.simple.test.ts` | What each mode shows. The `SIMPLE_ONLY` path is tested with a mock, but it never runs in the shipped build |
| `CommandPalette.ime.test.ts`, `palette-rank.test.ts` | The IME rule, prefix before substring |
| `side-panel.dom.test.ts`, `use-remembered-side-panel.dom.test.ts` | The slide out, what is remembered and where |
| `PinnedMessagesMenu.dom.test.ts`, `BotThreads.test.ts`, `SidebarTiles.test.ts`, `PanelShell.dom.test.ts`, `page-registry.test.ts`, `panel-link.test.ts` | One pin, the tree, the tiles, the panel shell and links |
| `PlacesRail.test.ts`, `PlacesRail.frame.test.ts`, `scripts/testing/rail-profile-ui.e2e.test.ts` | 8 tiles and ⋯, the pending mark, the switch waits for a turn, the place after a restart (`:323-375`), more than eight (`:376-391`) |
| `electron/cloud-rail.node-test.mjs`, `chrome-rail.node-test.mjs`, `rail-accounts.node-test.mjs`, `place-look.node-test.mjs` | Only the rail reads the list, ids only from the list, the hide rule with the 5 s grace, colour ownership |
| `src/lib/place-banner.test.ts`, `server/workspace-banner.test.ts`, `workspace-banner.e2e.test.ts`, `routes/workspace-banner.test.ts` | The re-encode, metadata removed from PNG, JPEG and WebP fixtures, admin only for PUT and DELETE, typed refusals |
| Manual: `docs/verification/bidi.md` with `scripts/verify-bidi.ts`, `docs/verification/cloud-rail.md` with `scripts/verify-cloud-rail.ts` | Right-to-left blocks, tables and code, the rail in each mode and skin. No assertions |

## 7. Ours compared

Our window is `crates/bot-desktop/ui` (React, Astryx and StyleX, decision
D13). Its layout follows decision D16. All data in it is mock data today.

| Topic | The reference | Ours now | Where it goes |
|---|---|---|---|
| Three places | Sidebar, chat, bot panel. No new places, header buttons or badges (`DESIGN.md:39-72`) | Sidebar, chat and a Settings dialog (D16). No bot panel yet | `bot-desktop`, `ui/src/features/` |
| Sidebar width | 280 px, 240 to 480 by drag, one width for each mode (`DESIGN.md:195`, `sidebar-preferences.ts:170-174` at `54a74441f`) | 320 px, fixed (`features/sidebar/Sidebar.tsx:150`, D16) | `features/sidebar/Sidebar.tsx` |
| Colour tokens | 13 skins as `[data-skin]` blocks of custom properties, `system` follows the OS (`src/styles.css`, `src/lib/skins.ts:32-40`) | One Astryx theme (`themes/brand.ts`, built to `themes/built/`) and five backdrops, each with a fixed colour mode (`features/backdrop/backdrops.ts`, `docs/backgrounds.md`). The choice is React state, not stored (`app/App.tsx:18`) | `ui/src/themes/`, `features/backdrop/` |
| Contrast check | A script in CI for each skin (`scripts/check-skin-contrast.mjs`) | None | a test in `ui/` |
| Themes from a bot | Stored for each person, CSS checked in two places, a history of 30 looks | None. `docs/plan/app-settings.md` keeps themes for later | `bot-core` (the store and the history), `bot-desktop` (the runtime), `bot-engine` (the tool) |
| Content security policy | Theme CSS as an adopted stylesheet, colours as inline custom properties on `<html>` (`theme-css.ts:74-81`, `runtime.ts:81-86`) | `default-src 'self'; style-src 'self'` (`crates/bot-desktop/tauri.conf.json:28`). D13 says a `<style>` added at run time is blocked | `tauri.conf.json` |
| Simple and Advanced mode | One value per browser in `localStorage`, about 199 files read it | No mode | a decision first |
| Command palette | Cmd/Ctrl+K: bots, group chats, one command, messages | None | `features/palette/` |
| Side panels | 320 px (Simple) or `min(420px, 42vw)`, beside or floating, breakpoints at 768, 920, 1040, 1280 and 1536 px. (Changed in v0.1.200: the Simple bot panel is 370 px and floats below 970 px, not 920 px. See "Changes up to `3597bf62b6`", item 3.) | None. Settings is a dialog | `features/` |
| Floating chat header | No band in Simple mode, the transcript fades in over 60 px | `features/chat/ChatHeader.tsx` with the bot pill and the model selector (D16) | `features/chat/` |
| Right-to-left text | Per line and per block, code left-to-right, the chrome always left-to-right | Not handled | `features/chat/` |
| Reduced motion | The OS query stops all motion, plus a partial app attribute | Not handled in our code. Astryx has a motion tempo token (`themes/built/brand.css:173`) | `ui/src/global.css` |
| Rail of places | A 36 px Electron view, 8 tiles, colours, banner | None. We have one place | later, with [P669](../../plan/remote-bots.md) and [P551](../../plan/environments-and-flags.md) |
| Banner picture | Per workspace, metadata removed on the server | The backdrop gradient fades into the top of the sidebar (D16). No upload | later |
| Undo | One server route for applied changes, plus a client toast | None | `bot-core`, with P291 |

The reference files and our modules:

- `DESIGN.md`, `src/styles.css`, `src/lib/skins.ts`, `scripts/check-skin-contrast.mjs`
  → `crates/bot-desktop/ui/src/themes/`, `ui/src/global.css`, a new
  `ui/src/features/look/`.
- `shared/theme.ts`, `server/themes/*.ts` → `bot-core` (a `look` module with
  tables in the SQLite store of step 8) and `bot-protocol` (the theme type).
- `src/lib/theme/*.ts`, `CustomThemesSettings.tsx`, `SkinPicker.tsx` →
  `ui/src/features/look/`.
- `src/lib/interface-mode.ts`, `src/lib/new-look.ts` → a setting in the
  settings file of step 6, if T2 keeps two modes.
- `src/components/CommandPalette.tsx`, `src/lib/palette-rank.ts` →
  `ui/src/features/palette/`.
- `src/components/ChatMarkdown.tsx` (direction), `src/styles.css:1233-1243`
  → `ui/src/features/chat/`.
- `electron/chrome-rail.mjs`, `electron/cloud-rail.mjs`, `src/components/PlacesRail.tsx`
  → `bot-desktop` (a second Tauri webview and its commands) and
  `ui/src/features/rail/`, later.
- `server/workspace-banner.ts` → `bot-core` attachments, later.

Update to `26a102f16`: we have no bot page yet. When the page step comes,
its shell can follow the reference: the theme variables and a `:where()`
base that the page can override (plan P1528).

## 8. Where we can be better

The proposals are numbered T1, T2, … The main session gives the P numbers.
"Follows the reference" means we copy the reference. "Better than the
reference" starts with the problem it avoids.

**T1. Theme CSS cannot reach the cards that ask the person (better than the
reference, before any theme step).**
- Problem in the reference: a theme may restyle any element. The checks
  block only loads (`shared/theme.ts:107-118` at `54a74441f`). The theme
  guide gives `[data-look="approval-card"]` and `[data-look="ask-card"]` as
  stable hooks (`shared/theme.ts:147-148` at `54a74441f`). The theme change needs no approval, because
  its tier is "safe" (`server/themes/tool.ts:77`,
  `server/app-settings/host.ts:144-150`). So a bot that a prompt injection
  controls can hide the Deny button of an approval card, or relabel it with
  `content:`, in one tool call. The only guards are the check that the person
  started the turn (`host.ts:206-207`) and one sentence in the tool
  description. This is the release problem "A secret or an access right in
  the wrong place" (section 5). No release note names this case. The lead
  found it by reading the code and did not reproduce it.
- Options: (a) theme CSS applies with `@scope (body) to ([data-trusted])`,
  and the approval and question cards carry `data-trusted`. (b) the cards
  render in a shadow root that theme CSS cannot select. (c) themes have
  tokens only and no free CSS.
- Why: a look must never change what the person allows.

**T2. Decide if we have two modes. If yes, a switch never deletes a setting
(better than the reference, a decision before the first mode-gated UI).**
- Problem in the reference: the mode changed three times: Simple by default
  in v0.1.94 (`b9ab44b97`), Simple as the only mode in v0.1.151
  (`1de1164d5`), Advanced back in v0.1.152 (`6f83379a8`). The v0.1.151 start
  deleted eight settings of the person (`src/lib/new-look.ts:17-18`, `:53`),
  and v0.1.152 did not bring them back. A test pins that loss
  (`src/lib/new-look.test.ts:160-168`). This breaks its own rule
  (`DESIGN.md:394`). The release problem: "A feature added, then removed or
  reversed" (section 6, "The UI mode").
- What: (a) one level only, as our window is now. (b) two modes. Then the
  mode is one field in the settings of step 6, not one value per browser. A
  setting that only Advanced mode shows stays stored when the mode changes.
  The UI gates by the mode in one place, not in 199 files.
- Why: each reversal of the reference left dead code (`SIMPLE_ONLY` in 8
  files) and lost data.

**T3. One change of the look is one transaction (better than the reference,
with the store of step 8).**
- Problem in the reference: a change writes the theme file, then
  `active.json`, then `history.json`, as three files
  (`server/themes/store.ts:178-184`). A crash between them leaves a change
  with no history entry, so it cannot be undone. The release problem: "State
  lost at a restart or a crash" (v0.1.24, v0.1.74, v0.1.107, v0.1.165).
- What: the themes, the worn look and the history are rows of the SQLite
  store. One transaction writes the change and its history row.
- Why: this is the rule of `AGENTS.md`: "Every state change in the runtime
  writes the row and its event in one transaction".

**T4. The Undo of a look change undoes only that change (better than the
reference, with T3).**
- Problem in the reference: the card keeps the newest history number before
  the change (`server/themes/tool.ts:79`), and a restore undoes every entry
  after it (`server/themes/history.ts:58`). The stale check compares only the
  name of the worn theme (`tool.ts:72-75`, `host.ts:268-269`). So an Undo on
  an old card also undoes a later edit of the same theme, with no warning.
  The release problem: none. This is a judgment call.
- What: the stale check compares the whole look and the theme rows that the
  change wrote. A later change makes the card stale.

**T5. Skins follow the reference: token blocks, a default that follows the
system, a contrast test (follows the reference, a change of D16).**
- The reference: 13 skins as `[data-skin]` blocks (`src/styles.css:285` to
  `:1092`), `system` follows the OS (`src/lib/skins.ts:32-40`), and a CI
  script checks text 4.5:1 and focus 3:1 (`scripts/check-skin-contrast.mjs:147-203`).
- Ours: five backdrops, each with a fixed colour mode (`docs/backgrounds.md`),
  and a choice that is not stored (`app/App.tsx:18`).
- What: keep the Astryx theme as the token source, add a `data-skin` set of
  token overrides (start with Midnight and Daylight, the two reference
  skins, `DESIGN.md:107-109`), store the choice with the window settings, and
  add a contrast test. The backdrop picture stays as the picture of a skin.
- Also: the sidebar is 280 px in the reference (`DESIGN.md:195`) and 320 px in
  D16 (`features/sidebar/Sidebar.tsx:150`). The author decides if we follow
  the reference.

**T6. A reset of the look stays reset (better than the reference, with the
theme step).**
- Problem in the reference: the reset key and "Stop using" do not read the
  answer of the server (`src/lib/theme/runtime.ts:144-153`, `:162-167`).
  When the write fails, the next start wears the broken theme again
  (`runtime.ts:125-135`, `src/main.tsx:86`). The release problem: none. This
  is a judgment call.
- What: the safe look stays on until the server confirms the reset, and the
  window says when the reset did not reach the server.

**T7. The history keeps what a restore needs (better than the reference,
with T3).**
- Problem in the reference: a snapshot keeps the names of pictures, not their
  bytes (`server/themes/history.ts:18-20`). A delete removes the pictures at
  once (`store.ts:264`). So a restore gives a theme with missing pictures
  (`store.ts:210-213`). A delete of a theme that is not worn records nothing
  (`store.ts:261-265`). The release problem: none. This is a judgment call.
- What: a deleted theme and its files stay until the last history row that
  names them is gone, and a delete is a history row.

**T8. One reduced-motion setting stops all motion (better than the
reference, with the first animation).**
- Problem in the reference: the system setting stops all motion with one rule
  (`src/styles.css:3110-3124`). The app attribute covers only a list of
  classes (`src/styles.css:2627-2642`). The mascot hook reads only the system
  setting (`src/components/mascot-clock.ts:161-173`). The release problem:
  none. This is a judgment call.
- What: one source (the system setting, or our setting when the person sets
  it) and one rule in `global.css`.

**T9. Right-to-left text follows the reference, and a check guards the
logical properties (follows the reference, with a check that the reference
lacks).**
- The reference: per-line `unicode-bidi: plaintext` (`src/styles.css:1233-1243`),
  per-block direction by the script with more words
  (`src/components/ChatMarkdown.tsx:156-201`), code left-to-right and
  isolated (`ChatMarkdown.tsx:759`), `dir="auto"` on inputs.
- Problem in the reference: the rule of logical properties
  (`DESIGN.md:230-232`) has no check. Physical margins stay in the header
  (`ChatView.tsx:974`, `ChatHeadPill.tsx:95`, `RoomHeader.tsx:185`), and the
  `<Select>` guard allows `ml-` but refuses `ms-` (`Select.guard.test.ts:42`).
  The release problem: none. This is a judgment call.
- What: a lint rule on our StyleX that refuses `left`, `right`,
  `marginLeft`, `paddingRight` and the like.

**T10. The command palette follows the reference, and shows a failed search
(follows the reference, a later window step).**
- The reference: Cmd/Ctrl+K, prefix before substring, the IME rule
  (`CommandPalette.tsx:24-28`, `palette-rank.ts:1-12`, `send-key.ts:22-24`).
- Problem in the reference: a failed search shows no hits and no message
  (`CommandPalette.tsx:79`). The release problem: none. This is a judgment
  call.

**T11. The rail follows the reference when we have more than one place
(follows the reference, later, after P669 and P551).**
- Keep: the list never holds an address or a Cloud id
  (`electron/cloud-rail.mjs:6-10`), each action names an id from the list
  (`:199-248`), at most 8 tiles (`PlacesRail.tsx:30`), colours as names
  (`electron/environments.cjs:6-7`), the hidden rail comes back beside a page
  that does not offer the button (`chrome-rail.mjs:91-97`).
- Problem in the reference: the remembered start place is forgotten after one
  failed open (`electron/start-place.mjs:25-26`). A short outage loses the
  choice of the person. The release problem: "State lost at a restart or a
  crash". We keep the choice and say that the place did not answer.

**T12. The banner follows the reference (follows the reference, later).**
- Keep: the server removes metadata by the structure of the container and
  trusts no upload (`server/workspace-banner.ts:36-135`), typed refusals
  (`routes/workspace-banner.ts:45`), the serve headers (`:74-79`).
- Problem in the reference: the picture is saved before its record, and a
  failed record write leaves an orphan with an untyped error
  (`routes/workspace-banner.ts:90-92`). In our store, the record and the
  attachment row go in one transaction.

### New facts for open proposals

- **P664** (a desktop file that cannot be read is never written over). More
  files of the reference do the same:
  - `history.json` of the themes: a failed read gives `[]`, and the next
    append writes over all the history (`server/themes/history.ts:37-51`),
  - a damaged `theme.json` is treated as new and written over
    (`server/themes/store.ts:95-103`, `:177-182`),
  - `account-places.json` gives `{}`, and the next `put` drops the other
    accounts (`electron/account-places.mjs:41-44`),
  - the banner record caches null after a failed read
    (`server/workspace-banner.ts:177-181`),
  - `home-place.json` (`electron/home-places.mjs:44-47`).
  `profiles.json` is already in `environments-and-flags.md` section 3.16.
- **P291** (the Undo record is stored with its card). The theme card uses the
  same memory map (`server/app-settings/host.ts:88`, `:149`). The client
  Undo of a theme delete (`CustomThemesSettings.tsx:164-172`) and of a
  hidden thread (`UndoToast.tsx:7-17`) are in React state only.
- **P296** (window preferences). The mode is a window preference. The server
  keeps all of them in a memory map (`server/routes/app-settings.ts:29`) and
  pushes a change to every admin window (`:47`). Two windows in two modes
  disagree, and the last report wins (`:35-37`).

### The problems of changelog.md section 5 in this feature

| Problem | In this feature | Proposal |
|---|---|---|
| A feature added, then removed or reversed | Yes. The UI mode (v0.1.94, v0.1.151, v0.1.152) lost eight settings (`src/lib/new-look.ts:17-18`, `:53`). The Today page (v0.1.120 to v0.1.123) left the route `/api/today` (`server/index.ts:12035`; `:11997` at `551b3a887f`). The quote chip lasted one release (v0.1.111 to v0.1.112) | T2 |
| A secret or an access right in the wrong place | Yes, found by reading the code. Theme CSS can hide or relabel approval cards (`shared/theme.ts:107-118`, `:148` at `54a74441f`). Remote loads are blocked in two places. CSS may still request theme files of this server from attribute selectors, and nobody checked if a bot can see those requests | T1 |
| A file written over after a failed read | Yes. `history.json`, `theme.json`, `profiles.json`, `account-places.json`, the banner record, `environments.json` | P664 |
| State lost at a restart or a crash | Yes. The three writes of a look change (`store.ts:178-184`). The card Undo (`host.ts:88`). The window preferences on the server (`server/routes/app-settings.ts:29`). The blank New thread chat (`new-chat.ts:5`). The start place after one failed open (`start-place.mjs:25-26`). The remembered panel is global, not per bot | T3, P291, P296, T11 |
| The updater loops, sticks or breaks the window | No. The blank window of v0.1.137 came from a removed preload function, not from a skin or a theme (`03065106b`) | none |

Update to `26a102f16`:

- **The theme guide drifts from the window.** The window card stopped
  holding the sidebar in v0.1.194, and the guide that a bot reads to make
  a theme needed its own fix (`shared/theme.ts:131`). The guide still does
  not name `data-bot-state` (`:136`). A theme of a bot can then paint the
  wrong area or miss a hook. Better: one list of hooks, and a test that
  compares the window and the guide (plan P1530). No theme of section 5
  matches. A judgment call.
- **A bot page does not take the colours of the worn theme.** Its colours
  are fixed pairs (`shared/app-frame/helper.ts:31-39`). A judgment call
  (plan P1529).

## 9. Not verified

- The behaviour of our content security policy (`style-src 'self'`) with an
  adopted stylesheet and with custom properties set from script on `<html>`.
  T1 and T5 depend on it.
- If a bot can observe requests that theme CSS makes to theme files of the
  same server (a side channel from attribute selectors).
- If an approval shows anywhere outside the themed page, for example in a
  native dialog. That would make T1 less severe.
- A flash of the wrong skin at start on macOS and Linux. Nobody ran the app.
- The rules of `themeValueLoads` in `shared/theme.ts`, beyond the parts that
  the readers quoted.
- If `ChatMarkdown.test.ts` and `ChatView.controls.test.ts` cover the cases
  that `docs/verification/bidi.md:51-57` lists. They were not read.
- Where each root attribute (`data-skin`, `data-font`, `data-chat-width`,
  `data-reduced-motion`, `data-chat-tabs-frame`) is set, other than
  `data-skin`.
- The 15 px chat font size: a comment says it (`src/styles.css:1245`), but no
  rule that was read sets it.
- If a switch to a Cloud or a hand-saved server waits for a running turn on
  this computer. The end-to-end test shows the wait only between local
  workspaces.
- How `clean.open` and `leave` stop a server with a running turn
  (`electron/clean-workspace.mjs` was only searched).
- An indirect path where the "hurry" branch cuts a running turn with no
  warning (click a waiting tile, then the place on screen, then the waiting
  tile again, `electron/local-profiles.mjs:155-177`). Found by reading the
  code. No test covers it.
- If the leftovers sweep removes an orphan banner picture
  (`server/index.ts:11953`). Partly checked at `551b3a887f`: the kept set
  names only the banner of the record (`:11915`), see "Changes up to
  `551b3a887f`".
- The release notes of v0.1.94 (the release card history starts at
  v0.1.151) and the reason for the revert of the quote chip (`0f1d6176e`).
- The order of `/api/search` results on the server.
- No test of the reference was run. Each fact comes from reading the source
  at commit `95f3c9f16`.

Not verified in the update to `54a74441f`:

- The cited lines of `src/styles.css`, `src/App.tsx`,
  `src/components/AppNotices.tsx`, `src/components/ComputerPanel.tsx` and
  `src/state/new-chat.ts` at `54a74441f`. They were read at `95f3c9f16`,
  and these files changed in the unread gap to `238f2c67e` too. The range
  `fa1a92378..54a74441f` added 8 lines at the top of `src/styles.css` and
  18 lines at `:2316-2333`.
- If `parseThemeFile` and the zod schema agree on each input. The test has
  14 inputs only (`shared/theme.test.ts:82-110`).
- How Thai text breaks lines in the chat. The font rules for scripts were
  not read again.
- If a window in Simple mode that a bot switched to circles or a toolbar
  shows anything new. The card says "(shows in Advanced mode)", and the
  render path of Simple mode was not traced for these two settings.
- Update to `26a102f16`: whether the window replaces the fixed colours of a
  bot page with the worn theme, how the window stores the chat text size,
  and whether 15 px is still the default. The window was not read.
