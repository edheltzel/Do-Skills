# Source

Content adapted from [BAMA](https://github.com/daveebbelaar/bama) (Dave Ebbelaar) at commit `22dc792ea040a35270c219c669f626594267aa1f`. MIT; see [LICENSE-bama](LICENSE-bama).

Adapted, not copied. BAMA targets macOS 26 and Swift 6.2; this skill keeps its macOS 14 floor (the `do-new-mac-app` scaffold is macOS 15, because its template uses `onScrollGeometryChange`) and puts macOS 26 APIs behind `if #available`.

## Files with adapted content

| File | Adapted from |
| --- | --- |
| `references/mac-design.md` | `skills/design/mac-design/`, `skills/design/layout-grid/`, `skills/design/ux-design/`, `skills/design/design-system/`, `skills/design/design-kit/`, `skills/design/design-from-app/measuring.md` |
| `references/app-icons.md` | `skills/design/app-icon/`, `skills/start/new-mac-app/template/tools/make_icon.sh` and `icon_review.sh` |
| `references/agent-cli.md` | `skills/code/agent-cli/` (`SKILL.md`, `rules.md`, `teach-agents.md`, `template/Agent/`, `scripts/check-agent-cli.sh`) |
| `references/performance.md` | `skills/code/performance/` (`SKILL.md`, `recipes.md`, `gpu-media.md`) |
| `references/architecture-review.md` | `skills/code/improve-architecture/` (`SKILL.md`, `architecture.md`) |
| `references/testing-and-observability.md` (Visual and self-test gate) | `skills/start/new-mac-app/template/Sources/` (`Snapshot.swift`, `SelfTest.swift`, `UI/Grid.swift`), `skills/ship/build-and-verify/SKILL.md`, `skills/ship/test-mac-app/SKILL.md`, `skills/plan/user-stories/SKILL.md` |
| `references/swift-concurrency.md` (Closures that inherit the main actor) | `skills/code/swift-swiftui/SKILL.md` |
| `references/persistence.md` (SwiftData identity) | `skills/code/swift-swiftui/SKILL.md` |
| `references/app-lifecycle.md` (SwiftUI Commands go stale) | `skills/code/swift-swiftui/SKILL.md` |
| `references/system-integration.md` (permission matrix, asking, signing, one action enum, App Shortcuts rewrite) | `skills/code/os-integrations/SKILL.md`, checked against Apple's [App Shortcuts HIG](https://developer.apple.com/design/human-interface-guidelines/app-shortcuts) |
| `references/menu-bar-apps.md` (Carbon hotkey needs no permission) | `skills/code/os-integrations/SKILL.md` |

`SKILL.md` only gained routing rows, a new-app pointer, and an acceptance-checks section. No BAMA prose.

## Updates

Check new upstream commits under `skills/code`, `skills/design`, and `skills/ship`. Diff them against `22dc792ea040a35270c219c669f626594267aa1f`, re-adapt anything that still earns its place, and keep this skill's floors: macOS 14 here, macOS 15 for the scaffold. Record the new commit in the table above.
