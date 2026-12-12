# Source

Vendored from [daveebbelaar/bama](https://github.com/daveebbelaar/bama) at commit `22dc792ea040a35270c219c669f626594267aa1f`. Original path: `skills/start/new-mac-app`. MIT; see LICENSE.

Copied: `scripts/new-app.sh`, the whole `template/` tree (`Icon/AppIcon.icon`, `tools/`, `Sources/`, `Tests/`, `.gitignore`, `Package.swift`, `Info.plist.in`, `build.sh`, `CLAUDE.md`), and the upstream LICENSE. Not copied: `agents/openai.yaml`, and the local `.build` cache that was sitting in the review clone.

## Local modifications

- `scripts/new-app.sh` no longer runs `git add` or `git commit`. It still runs `git init -q` only when the destination has no `.git`.
- `scripts/new-app.sh` takes `--min-macos <NN>` (default 15). It rewrites `.macOS(.vNN)` in `Package.swift`, `LSMinimumSystemVersion` (`NN.0`) in `Info.plist.in`, and `--minimum-deployment-target NN.0` in `tools/make_icon.sh`. Values below 15 are rejected: the template uses `onScrollGeometryChange`, which fails to compile at macOS 14.
- Positional arguments stay `name`, `bundle id`, `parent dir`. `--min-macos` may come anywhere. The bundle id must be reverse DNS (letters, digits, hyphens, dots) before it reaches `sed`.
- `template/CLAUDE.md` drops the BAMA plugin skill list and the instruction to commit after each change. It points at `do-macos-swift-desktop` references: `testing-and-observability.md`, `mac-design.md`, `app-icons.md`, `agent-cli.md`. It says the scaffold never commits.
- `SKILL.md` is rewritten for this repo (`name: do-new-mac-app`). It documents `--min-macos`, the snapshot, self-test, grid, and icon tools, the Xcode-project escape hatch, and that `build.sh` is local development only. Release signing goes through `do-macos-swift-desktop` `references/distribution.md`. SwiftData stays the template default; GRDB lives in `references/persistence.md`.
- `AppModel.selection` is the item's stable `uuid`, not `PersistentIdentifier`, because a new item's persistent id is temporary until the first save (`Models.swift`, `ContentView.swift`, `SelfTest.swift`).
- The template sources still default to macOS 26 until `new-app.sh` rewrites them. That is the upstream snapshot. The script's default of 15 is what a new app gets.

## Updates

Diff upstream `skills/start/new-mac-app` against commit `22dc792ea040a35270c219c669f626594267aa1f`. Re-copy `scripts/` and `template/`, skip `agents/openai.yaml` and any `.build` cache, and reapply the modifications above: no commit, `--min-macos` with the floor of 15, the CLAUDE.md skill pointers, and this skill's SKILL.md. Then rebuild a throwaway app at the default and at `--min-macos 26`, and confirm `--min-macos 14` is rejected:

```bash
S=$(mktemp -d)
HOME=$S/home skills/project/swift/do-new-mac-app/scripts/new-app.sh Demo com.example.demo $S/p
HOME=$S/home $S/p/Demo/build.sh
HOME=$S/home skills/project/swift/do-new-mac-app/scripts/new-app.sh --min-macos 26 Demo26 com.example.demo26 $S/q
HOME=$S/home $S/q/Demo26/build.sh
skills/project/swift/do-new-mac-app/scripts/new-app.sh --min-macos 14 Old com.example.old $S/r
```
