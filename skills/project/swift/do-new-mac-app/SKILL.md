---
name: do-new-mac-app
description: "Scaffold a new macOS SwiftUI app as a Swift package with no Xcode project: build script, Icon Composer icon, snapshot and self-test tools. Use for a new macOS app, a SwiftUI starter, or a Swift package app without Xcode. NOT FOR existing apps (use do-macos-swift-desktop)."
---

# New Mac app

The template builds and runs as is. The first build proves the toolchain works before you write feature code.

This skill creates a new app. It never commits. The user commits. An existing app goes to `do-macos-swift-desktop`.

## What the template is

A Swift package with one executable target, plus a script that wraps the binary in a real `.app` bundle. An agent can read and edit every file. SwiftData is the template default. GRDB guidance lives in `do-macos-swift-desktop` `references/persistence.md`.

```text
<AppName>/
  Package.swift          deployment target from --min-macos (default macOS 15), Swift 6.2 tools, main-actor default isolation
  Info.plist.in          bundle id, name, icon, LSMinimumSystemVersion
  Icon/AppIcon.icon      the app icon: Icon Composer file, JSON plus SVG layers
  build.sh               swift build, then a .app bundle, then a local codesign, then ~/Applications
  CLAUDE.md              build, check, and design rules for agents
  Sources/<AppName>/
    App.swift            window, menus, Settings, database location
    Models.swift         SwiftData models, sidebar pages, AppModel
    ContentView.swift    NavigationSplitView: sidebar, list, detail
    Snapshot.swift       APP_SNAPSHOT mode: PNG and layout file per page and Settings tab, light and dark
    SelfTest.swift       in-app self-test against a test store, line-buffered PASS/FAIL
    UI/Theme.swift       accent colors, saved choice, accent tokens
    SettingsView.swift   Settings window: one tab per topic, sized to content
    UI/AppearanceSettings.swift  Settings: accent picker (mode follows the Mac)
    UI/WindowBehavior.swift  no focus ring on open, fit to content, onScrollGeometryChange (macOS 15+)
    UI/Grid.swift        the 4 pt spacing scale, layout probes, grid overlay
  tools/
    selftest.sh          runs the in-app self-test
    snap.sh              light and dark snapshots with sample data
    grid-lint.sh         flags spacing numbers off the 4 pt grid
    check-layout.swift   checks the layout files from snapshot mode
    make_icon.sh         Icon/AppIcon.icon to Resources/Assets.car and AppIcon.icns (actool)
    icon_review.sh       renders every icon look into one PNG (ictool)
    icon_sheet.swift     joins the renders for icon_review.sh
```

## Steps

1. Check the toolchain:

   ```bash
   swift --version            # Swift 6.2 or later
   sw_vers -productVersion    # the Mac you are building on
   ```

   The floor is macOS 15. The template uses `onScrollGeometryChange`, which fails to compile at 14. Pass `--min-macos 26` when the app should require macOS 26. The script writes that version in three places: `.macOS(.vNN)` in `Package.swift`, `LSMinimumSystemVersion` (`NN.0`) in `Info.plist.in`, and `--minimum-deployment-target NN.0` in `tools/make_icon.sh`.

2. Pick the name (one UpperCamelCase word) and bundle id (reverse DNS). If `docs/BRIEF.md` exists, use its name.

3. Run `scripts/new-app.sh` from this skill folder with the parent folder. It copies the template, fills in the name and bundle id, and runs `git init` only when the folder has no `.git`. It does not add or commit. It keeps a folder that holds only a brief.

   ```bash
   <this skill>/scripts/new-app.sh Tasks com.yourname.tasks ~/Developer
   <this skill>/scripts/new-app.sh --min-macos 26 Tasks com.yourname.tasks ~/Developer
   ```

   In a Dropbox or iCloud Drive folder the script can take minutes: run it in the background.

4. Build the app and its icon, then open it:

   ```bash
   cd ~/Developer/Tasks && ./build.sh --open
   ```

   `build.sh` is local development only. It signs with the first Apple Development certificate, or ad hoc. Release signing, Developer ID, and notarization go through `do-macos-swift-desktop` `references/distribution.md`.

5. Run the checks the template ships with. The snapshot and self-test gate is `do-macos-swift-desktop` `references/testing-and-observability.md`.

   ```bash
   swift test --scratch-path ~/Library/Developer/Tasks/test-build   # Kit unit tests
   tools/selftest.sh                                                # PASS per check, exit 0
   tools/snap.sh                                                    # sample data, light and dark PNGs
   tools/grid-lint.sh
   swift tools/check-layout.swift /tmp/Tasks-shots/*-layout.json
   ```

6. If `docs/BRIEF.md` exists, rename `Item` to the brief's main type and the sidebar pages to the brief's pages. Nothing else until the user asks. Build and snapshot. Do not commit.

## When to switch to an Xcode project

The Swift package covers most personal apps. Switch to an XcodeGen project (`project.yml` to a generated `.xcodeproj`, built with `xcodebuild`) when the app needs App Intents for Shortcuts and Spotlight, an asset catalog, app extensions, or widgets. Keep `project.yml` in git and the `.xcodeproj` out of it. Put build output outside Dropbox with `-derivedDataPath`.

## Signing

`build.sh` is for local development. It signs with the first "Apple Development" certificate in the keychain, or ad hoc without one. Permissions (Accessibility, Screen Recording, camera) are stored per signature and path. Ad hoc builds ask again after every rebuild. A free Apple ID makes a certificate in Xcode > Settings > Accounts > Manage Certificates. Install to the same path every time.

A release build uses Developer ID and notarization. Follow `do-macos-swift-desktop` `references/distribution.md`. Do not ship an ad hoc build.

## A CLI for agents

To let an agent or a script read and change the running app's data, follow `do-macos-swift-desktop` `references/agent-cli.md`. The app stays the single writer.

## When the build fails

- `cannot find 'X' in scope` after adding a file: SwiftPM cached the file list. Run `swift package clean --scratch-path ~/Library/Developer/<AppName>/build`.
- `binary is older than ...`: a file did not compile. Read the first errors.
- Concurrency errors: read `do-macos-swift-desktop` `references/swift-concurrency.md`.
- `--min-macos` below 15 is rejected on purpose. The template uses `onScrollGeometryChange` and fails to compile at 14.

Done when the app opens from `~/Applications` and the snapshots show every page in light and dark. There is no commit until the user makes one.
