# Architecture review: a check-in for a growing codebase

Features pile up, and an app that was easy to change gets hard to change. A check-in catches that early: survey, propose, let the user pick, then refactor in small steps that keep behavior the same. Use this at the end of a milestone, before a big feature, or when one of the signals below shows up. It is not an end-of-session polish pass. That is `do-cleanup-swift`, which reviews only the files changed in the session.

## Table of contents

- [When to run one](#when-to-run-one)
- [Words](#words)
- [Survey](#survey)
- [Proposal card](#proposal-card)
- [Refactor in steps](#refactor-in-steps)
- [Edits as pure values](#edits-as-pure-values)
- [Seams with two adapters](#seams-with-two-adapters)
- [Atomic save and revisions](#atomic-save-and-revisions)
- [Record it](#record-it)
- [References](#references)

## When to run one

Any one signal is enough:

- The end of a milestone, or just before a big feature. Ask what change to the code would make the feature easy.
- A Swift file over about 600 lines (act by 1,000), a type over about 400 lines, or the compiler error "unable to type-check this expression".
- One change touched more than about 6 files, or more than 2 targets.
- The same area shows up in three fix-log entries, or the same kind of bug happens twice.
- State that changes more than about 10 times a second sits on a model that many views observe.
- A dependency cannot be replaced in a test.

The numbers are starting points, not laws. A generated file or a flat list of cases can be long and still be fine.

## Words

Use these words so proposals stay comparable.

| Word | Means |
| --- | --- |
| Module | Anything with an interface and an implementation: a type, a file group, a target |
| Interface | Everything a caller must know: signatures, ordering, error modes, threading, performance |
| Depth | How much a module does per unit of interface. Deep modules hide a lot behind a small interface. Shallow modules only pass calls through |
| Seam | A place where you can swap behavior without editing callers |
| Adapter | One implementation behind a seam. One adapter is a hypothetical seam. Two (production and test) make it real |
| Locality | A change touches one place |
| Leverage | Callers get a lot for little |

## Survey

Change no code in this step.

1. Read `AGENTS.md`, `ARCHITECTURE.md`, and any decision records or fix log the repo keeps.
2. Find hot spots:

```bash
git log --since=30.days --name-only --format= | sort | uniq -c | sort -rn | head -20
find Sources -name '*.swift' | xargs wc -l | sort -n | tail -20
```

3. Map the structure: targets and their dependencies, protocols and their conformers, `@MainActor` types that do I/O, and what runs on which queue.
4. Look for friction:
   - A view model that owns everything.
   - Wrappers that only forward calls.
   - App code that reaches into a library's internals.
   - Test hooks compiled into the app target.
   - Fast-changing state published to every view.
   - Slow work on the main thread or a real-time queue.
   - Protocols with one conformer and no test adapter.
   - Drifted copies: the same `private struct` defined in two files.
   - A settings or detail page that lives far from its feature.
   - Pure logic trapped inside a `@MainActor` store, which tests cannot compile alone. Move it into a plain type that takes plain values.
5. Run the deletion test on each candidate. If you deleted the module, would its complexity concentrate in one place (keep it) or spread to every caller (it earns its place)? Pass-throughs fail the test.

For the AppKit and SwiftUI boundary itself (hosting, the responder chain, who owns the window), see `appkit-swiftui-hybrid.md`. A check-in names the seam. It does not redo that bridging.

## Proposal card

Write one card per candidate, in a file such as `docs/architecture-review-<date>.md`:

```markdown
## <Title in domain nouns>  [Strong | Worth exploring | Speculative]

Files: Sources/App/EditorModel.swift (1,750 lines)
Signal: <which trigger above>
Problem: <what is hard to change today, with one example>
Proposal: <the new module and its interface, 15 lines of Swift at most>
Benefits: <locality and leverage; which tests get simpler>
Proof of same behavior: <tests, golden files, snapshots, a performance baseline>
Plan: <one step at a time>
```

End with a top recommendation and a short "considered, not recommended" list. "The code is fine" is a valid result: then every card is `Speculative`, or there are none.

Stop and ask the user which candidate to do. Do not start a refactor until the user picks. In an unattended loop, write the cards to a file and stop; no refactor runs without that pick.

## Refactor in steps

- **Before:** record the proof. Tests at the interface, golden outputs (file bytes or hashes, snapshot PNGs, old files that must still load), and a performance baseline where speed matters.
- One refactor per step. Behavior stays the same. No features mixed in.
- New types go in new files that compile first. Then move callers over. The project builds after every step.
- Replacing an engine: keep the old path behind a flag for one milestone, then delete it.
- Replace tests, do not layer them. Delete the old shallow tests that the new interface tests cover.
- If a diff passes about 10 files, split it.
- If the interface is open, design it twice. Sketch two or three under different constraints (fewest entry points, simplest common caller, ports and adapters) and pick one with a reason.

No commits unless the user asks. Leave the steps as a reviewable diff, or commit only when the user says to.

## Edits as pure values

Every change to the user's document is an operation applied to a value. One entry point serves the UI, Undo, the CLI, and tests.

```swift
enum EditOp: Codable, Sendable {
    case rename(id: ID, to: String)
    case move(id: ID, to: Int)
}

extension Document {
    func apply(_ ops: [EditOp]) throws -> Document   // all or nothing, returns a new value
}

@discardableResult
func perform(_ ops: [EditOp], named name: String) -> Bool {
    do {
        let next = try doc.apply(ops)
        guard next != doc else { return false }
        pushUndo(name)
        doc = next
        scheduleSave()
        return true
    } catch {
        errorMessage = error.localizedDescription
        return false
    }
}
```

Because `apply` is a pure function on a value, the agent CLI (`agent-cli.md`) and the test suite call the same function the menu item calls. Nothing reaches into the store behind it.

Split state by how fast it changes. A value that changes many times a second (a playhead, a meter, a timer) lives in its own small observable object, and only the views that show it observe it. Engines own their real-time state and the UI reads snapshots at a rate a person can see: about 15 Hz for meters, about 1 Hz for device lists. Real-time paths never throw. They count what went wrong and expose a snapshot the self-test prints. See `performance.md`.

When the app grows a CLI, an engine, or a second contributor, split targets so the dependency direction is one way: the app (SwiftUI, menus, windows) depends on feature and engine targets, which depend on a core of values, rules, and math. Core knows nothing about SwiftUI, AVFoundation, or Metal. A CLI built on the same core keeps the core free of UI by force. Most apps never need this split. Reach for it when the survey says the single target is the problem.

## Seams with two adapters

Add a protocol only where you swap behavior: network, clock, file system, an external service. Give it a production adapter and a test adapter on day one. A protocol with one conformer is a pass-through.

```swift
protocol Transport: Sendable {
    func data(for request: URLRequest) async throws -> (Data, HTTPURLResponse)
}

struct URLSessionTransport: Transport { /* production */ }
struct RecordedTransport: Transport { /* tests: replays saved responses */ }
```

Errors are a typed `enum` per module that conforms to `LocalizedError`. The UI shows `errorMessage`. Media and real-time paths degrade (drop a preview frame, fall back to the CPU) and count it instead of throwing.

## Atomic save and revisions

Write to a temporary file, then rename. A rename on the same volume is atomic, so a crash mid-save never leaves a half-written document. Keep a revision number in the file. When the file on disk changed under you (another process, or a sync), reload it and replay the unsaved operations instead of overwriting. Never overwrite an output another feature points at: write a new version and let the feature move its pointer.

Watch synthesized `Codable`. Adding a property can change the bytes of old files (it writes `"items": []`). Keep a test that loads and re-saves an old file byte for byte. See `document-apps.md` for `NSDocument` autosave and file coordination, which already give you atomic writes. Use this section for stores you write yourself.

## Record it

- Update `ARCHITECTURE.md` so targets, layers, dependency direction, and seams match the code.
- Add a decision record only when the decision is hard to reverse, surprising without context, and a real trade-off.
- Add a fix-log entry for any bug the refactor found, and end it with the rule that would have caught it.

A check-in is done when the review file exists, the user has picked, the chosen refactor landed in steps with the proof giving the same results before and after, and `ARCHITECTURE.md` matches the code.

For the smaller pass at the end of a session (simplification, type design, platform conventions, comment hygiene, on the files changed that session only), use `do-cleanup-swift`. It proposes and waits. It does not survey the whole codebase.

## References

- `appkit-swiftui-hybrid.md` - hosting SwiftUI in AppKit, the responder chain, and who owns the window.
- `agent-cli.md` - the CLI and MCP server that call the same model functions as the UI.
- `performance.md` - measuring, and why fast-changing state gets its own object.
- `document-apps.md` - `NSDocument` autosave, file coordination, and atomic document writes.
- `persistence.md` - SwiftData, GRDB, and stable identifiers.
- `do-cleanup-swift` - end-of-session cleanup of the files changed in the session. Not a substitute for this check-in.
- Adapted in part from BAMA (github.com/daveebbelaar/bama, MIT, commit 22dc792).
