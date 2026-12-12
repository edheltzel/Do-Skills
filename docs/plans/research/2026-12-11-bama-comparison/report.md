# BAMA vs our macOS skills

Source: [daveebbelaar/bama](https://github.com/daveebbelaar/bama) at `22dc792` (2026-11-05), MIT, v1.1.1, 21 skills, 104 files. As of 2026-12-11, `gh api` reports 2.2k stars and 27 commits, with the last push on 2026-11-05.
Ours: `skills/project/swift/do-macos-swift-desktop` (one skill, 15 references), `do-cleanup-swift`, `do-review-ios`.

## Verdict

Do not install BAMA whole with GAP, and do not install only part of it either. Pull its strongest parts into our skills instead.

| Option | Verdict | Why |
| --- | --- | --- |
| Install all 21 with GAP | No | Generic names (`research`, `performance`, `clone`, `design-system`, `user-stories`, `improve-architecture`) would compete with our `do-*` routing in every project. Two skills (`new-mac-app`, `improve-loop`) run `git commit` on their own. The template defaults to macOS 26. |
| Install a subset with GAP (`names = [...]`) | Possible fallback | `names` in `gap.toml` picks which skills are installed. It cannot rename them: renaming is `gap add --rename`, one skill per command (`GAP/README.md:402-408, 486-511`). A subset still leaves two Mac skills that compete for the same tasks (see Trigger overlap). |
| **Pull into Do-Skills** | **Yes** | The new value is narrow and concrete: a verification loop, a working template, Mac design checks and a few code traps. It fits as new references plus one new scaffold skill. Our broader guidance on distribution, persistence and concurrency stays in charge. |

## Trigger overlap and load cost

- **Trigger overlap**: our `do-macos-swift-desktop` description matches any Swift, AppKit or SwiftUI desktop task (`SKILL.md:3`). BAMA's `swift-swiftui`, `mac-design`, `os-integrations`, `performance` and `build-and-verify` match the same tasks. With both installed, which skill the agent picks depends on the wording, and the two give different floors and defaults. Pulling the content in keeps one entry point.
- **Load cost**: skills not marked auto-load in GAP are loaded only by name, so each one costs just its description line until it is used (`GAP/README.md:285-293`). All 21 descriptions would add about 21 lines to every session in every project, even ones with no Mac code. That is small, but it is a cost every session pays, not only Mac work, and it widens the overlap above.
- **Upkeep cost of pulling**: vendored content does not get upstream fixes by itself. Mitigation: a `SOURCE.md` with the pinned commit and an update procedure (the `modern-web-guidance` pattern), and a recheck only when BAMA tags a release. Pulling about 10 targeted pieces, rather than all 104 files, keeps that recheck small.

## How the two sides compare

| Area | BAMA has | We have | Gap for us |
| --- | --- | --- | --- |
| Verification | Real-window light and dark snapshots with layout JSON, an in-app self-test that exits nonzero, grid lint and layout checks | XCTest/Swift Testing, UI tests, OSLog, Instruments | **Large**: no visual or self-test gate |
| Starter | A working SwiftPM template with `build.sh` (no Xcode GUI), an icon pipeline, and snapshot and self-test hooks. **It built here in 10.6 s on macOS 27.2 with Swift 6.4.2.** | Only a setup checklist | **Large** |
| Mac design | HIG and Liquid Glass rules, toolbar and shell recipes, settings, menus, Mac UX audit, AI-feature UX | `standard-ui`, `user-interaction`, `windows-and-geometry` | Medium |
| App icon | Icon Composer `.icon` file, built with `actool`, previewed with `ictool` | Nothing Mac-specific (`do-make-logo` is for brand marks) | Medium |
| Code | `@Sendable` runtime trap, SwiftData identity, stale menu `Commands` state, `ForEach($items)` crash | Deeper concurrency, persistence, XPC and Metal guidance | Small and specific |
| Performance | Measured targets, a measure-fix-remeasure loop, media backpressure, thumbnails | Metal and canvas rendering | Medium |
| OS integration | API and permission decision matrix, ask-on-use, keeping privacy grants across builds | XPC, SMAppService, App Intents, FileProvider, Handoff | Medium |
| Agent CLI | A CLI and MCP server that drives the running app over a private socket: dry-run, `--yes`, exit codes | URL schemes and App Intents only | **Large and new** |
| Architecture | Check-in triggers (600-line files, edits touching more than 6 files), a proposal card, edits as pure values | Hybrid shell architecture, `do-cleanup-swift` | Medium |
| Planning | A Mac lifecycle router, a brief, a research workflow, app cloning, user stories tagged `[snap]/[unit]/[self]/[manual]`, 12 app specs | `do-brainstorm`, `do-plan`, `do-it`, `do-tech-writing` | Small: the story tags are the useful part |
| Release | Development signing only (ad hoc or Apple Development), no notarization | Developer ID, hardened runtime, notarization, stapling, Sparkle | We are ahead |

## What to pull

| # | Pull | From BAMA | Into |
| --- | --- | --- | --- |
| 1 | Starter template and `new-app.sh`, **with the automatic commit removed** and the macOS floor configurable (default 14, 26 APIs only behind availability checks) | `skills/start/new-mac-app/**` | new `skills/project/swift/do-new-mac-app/` plus a `SOURCE.md` pin (same pattern as `modern-web-guidance`) |
| 2 | Snapshot, self-test and grid checks as a "done" gate for UI work | `ship/build-and-verify`, `ship/test-mac-app`, template `Snapshot.swift`, `SelfTest.swift`, `Grid.swift`, `tools/grid-lint.sh`, `tools/check-layout.swift` | `references/testing-and-observability.md`; the tools go with #1 |
| 3 | Mac HIG review checklist, toolbar and shell rules, UX audit, AI-feature UX, Mac accent rules, design-kit opt-in rules | `design/mac-design`, `ux-design`, `layout-grid`, `design-system`, `design-kit` | new `references/mac-design.md` |
| 4 | Icon Composer build and review | `design/app-icon`, `tools/make_icon.sh`, `tools/icon_review.sh` | new `references/app-icons.md` |
| 5 | Agent CLI contract (single writer, private socket, dry-run, exit codes, bounded JSON) | `code/agent-cli` | new `references/agent-cli.md` |
| 6 | Performance method and media recipes | `code/performance` | new `references/performance.md` |
| 7 | Architecture check-in triggers and proposal gate | `code/improve-architecture` | new `references/architecture-review.md` |
| 8 | Four code traps | `code/swift-swiftui/SKILL.md:32-38, 48-50, 57-60, 67-97` | `swift-concurrency.md`, `persistence.md`, `app-lifecycle.md` |
| 9 | Permission matrix, ask-on-use, keeping grants across builds, one action enum shared by menu, URL and intent | `code/os-integrations` | `system-integration.md`, `menu-bar-apps.md` |
| 10 | Acceptance tags `[snap]/[unit]/[self]/[manual]` | `plan/user-stories` | a short section in `do-macos-swift-desktop`, not the global planners |

## What to skip

- `bama` router, `app-brief`, `research`: `do-it`, `do-brainstorm` and `do-plan` already do this.
- `improve-loop`: its loop includes a commit step after each story (`improve-loop/SKILL.md:75-83`; the commit message there is an example). That goes against our "commit only when asked" rule. `new-app.sh:38-41` commits on every run, with no way to turn it off.
- `clone` and `design-from-app`: niche. Keep only `window-shot.sh` and the measuring recipes, and require the copied app's identity to be replaced before anything ships.
- `specs/`: link to them; do not copy.

## Conflicts to settle while pulling

- **macOS floor**: ours is 14+ and Swift 6.1+ (`do-macos-swift-desktop/SKILL.md:90-97`); BAMA is 26+ and Swift 6.2 (`template/Package.swift:6`), with a documented macOS 15 fallback (`new-mac-app/SKILL.md:45-53`), and `make_icon.sh` also hardcodes 26. **Unverified**: whether 14 is still the right default now that macOS 27 is out. Decide this before the template is pulled.
- **Destructive confirmation**: in our `standard-ui.md:73-92`, Cancel is the default button; BAMA sometimes defaults to confirm. Check current HIG.
- **App Shortcuts on macOS**: BAMA says they are not supported (`os-integrations/recipes.md:162-168`); our `system-integration.md:176-193` shows `AppShortcutsProvider` with no caveat. **Unverified** either way: check the current SDK before changing either guide.
- **SwiftData default**: the template uses SwiftData (`new-mac-app/SKILL.md:25-28`). Our `persistence.md:21-33` points to GRDB only when you need SQL or FTS5, so the two do not conflict. Say this in the scaffold skill.
- **Plugin metadata**: BAMA's `.claude-plugin/` and `agents/openai.yaml` files are not needed for GAP or for the pull. Do not copy them.
- **CLI and SwiftData**: the app must stay the only writer; the CLI goes through it.
- **Licensing**: BAMA is MIT. Keep its LICENSE and `SOURCE.md` attribution next to anything copied.

## Evidence

- The four comparison agents' full notes are in `.empryo/dispatch/` (code, design, ship, flow).
- Template build: `new-app.sh ReviewApp com.example.review` into `/tmp` with a temporary HOME, then `build.sh`. Result: build complete, `Assets.car` and `AppIcon.icns` generated, app signed ad hoc. Tested on macOS 27.2 only.
- GAP install: `[components.bama]` with `repo`, `ref` and `names` gives a subset install; `gap.toml` has no rename or prefix key. Renaming is only `gap add --rename`, one skill per command. No exact name collides today.
- Red-team pass: a first round failed this report on the points above (GAP rename wording, trigger overlap and load cost, unverified claims). This version fixes them.
