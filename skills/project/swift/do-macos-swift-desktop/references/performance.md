# Performance: measure, then fix

Fast means two numbers: the first frame after a key press shows in under about 100 ms, and nothing on the main thread blocks for more than about 50 ms. A block past that is a hang. These are starting points, not laws. A panel that waits 90 ms on purpose, so a quick tap never flashes, measures from the end of that wait. Every change starts and ends with a measurement, on a release build, so you know it helped. Use this when the app freezes, a shortcut feels slow, dragging stutters, the fan spins, memory grows, or the user asks to profile.

## Table of contents

- [The loop](#the-loop)
- [Which tool for which symptom](#which-tool-for-which-symptom)
- [Signposts](#signposts)
- [Off the main actor](#off-the-main-actor)
- [Show first, work after](#show-first-work-after)
- [SwiftUI view updates](#swiftui-view-updates)
- [Images](#images)
- [Media and GPU pipelines](#media-and-gpu-pipelines)
- [Timers and energy](#timers-and-energy)
- [Frame counters in the self-test](#frame-counters-in-the-self-test)
- [References](#references)

## The loop

```text
reproduce -> measure (release build) -> find the line -> fix -> measure again
```

1. **Reproduce.** Write the exact steps, or add a probe that runs the slow action and logs the time of each step.
2. **Measure the release build.** Debug Swift is 3 to 10 times slower and points at the wrong code. One analyzer took 190 ms per frame in debug and 2.5 ms in release.
3. **Find the line** with the tool that matches the symptom.
4. **Fix** with the matching section below.
5. **Measure again** with the same steps. Record both numbers: "Picker opens in 40 ms, was 600 ms".

Run a probe six times. The first run is the cold one, so report it apart. For the first frame, log three times: blocked (how long the call took), visible (window on screen), and frame (the first frame committed, after Core Animation's commit):

```swift
let start = CACurrentMediaTime()
let observer = CFRunLoopObserverCreateWithHandler(nil,
    CFRunLoopActivity.beforeWaiting.rawValue, false, CFIndex.max) { observer, _ in
    log("frame \((CACurrentMediaTime() - start) * 1000) ms")
    CFRunLoopRemoveObserver(CFRunLoopGetMain(), observer, .commonModes)
}
CFRunLoopAddObserver(CFRunLoopGetMain(), observer, .commonModes)
```

## Which tool for which symptom

| Symptom | Tool |
| --- | --- |
| App freezes, spinning pointer | `sample <App> 5`, then the main thread stack |
| Slow action, where CPU time goes | Time Profiler: `xcrun xctrace record --template 'Time Profiler' --attach <App> --time-limit 10s` |
| Short freezes while typing or dragging | Hangs: `--template 'Hangs'` |
| Stutter while moving or animating | `--template 'Animation Hitches'` |
| Memory grows | `footprint <App>`, `leaks <App>`, `--template 'Allocations'` |
| Fan, battery | Energy Log: `--template 'Energy Log'`, then look for timers and polling |
| SwiftUI body churn | SwiftUI instrument, paired with `OSSignposter` intervals |

`sample` finds freezes. It misses events under 100 ms, so use a trace around a probe loop for those. Read traces as text, not in the Instruments window:

```bash
xcrun xctrace export --input /tmp/App.trace --toc
xcrun xctrace export --input /tmp/App.trace \
  --xpath '/trace-toc/run[@number="1"]/data/table[@schema="time-profile"]'
```

The XML refers to repeated frames by `ref` id. Resolve the ids and print the callee tree under the slow function. Delete every `.trace` and the XML afterwards. A trace stores the app's full environment, and an app launched from an agent's shell inherits that shell's tokens. Never commit or share one.

For the full Instruments setup, `Logger`, and `OSSignposter` basics, see `testing-and-observability.md`.

## Signposts

Wrap the work you care about so traces show it by name, in the Points of Interest track:

```swift
let signposter = OSSignposter(subsystem: "com.example.myapp", category: "capture")
let state = signposter.beginInterval("freeze")
defer { signposter.endInterval("freeze", state) }
```

## Off the main actor

The main thread does UI only. File, network, database, image decoding, Accessibility calls, and audio go elsewhere. A main-thread call that waits on another process (CoreAudio, AX) can freeze the app for minutes.

- `NSSound.play()` has blocked the main thread for minutes while CoreAudio was busy. Play with `AudioServicesPlaySystemSound` and a sound ID made once, off the main thread.
- Accessibility calls (`AXUIElementCopyAttributeValue`) wait for the other app to answer, and a stuck app stalls you. Set `AXUIElementSetMessagingTimeout(AXUIElementCreateSystemWide(), 1.0)` once at launch, and never call AX in a loop on the main thread.
- Load data in a `.task { }` that awaits a `nonisolated` function, not in `body` or `onAppear`.

With main-actor default isolation, everything runs on the main actor unless you say otherwise. Heavy pure work goes in a `nonisolated` function marked `@concurrent`, awaited from the view. Shared mutable state used off the main thread goes in an `actor`. Use `Task.detached` only when the work must not inherit the caller's actor or priority. Hand results back to the main actor before touching UI state. See `swift-concurrency.md`.

## Show first, work after

A shortcut feels slow when the UI waits for the work before it appears. Show the window, panel, or picker in the same frame as the key press, then load, and fill it in when the result lands. Optimistic UI is the same rule for data: close the panel on Return, show the new row, save in the background, offer Undo.

Do not animate what must be fast. Search results and switchers update in place. A cross-fade at most.

## SwiftUI view updates

- One `@Observable` model per area. A view reads only the properties it shows, so a change re-renders only those views. Mark caches and timers `@ObservationIgnored`.
- A value that changes many times a second (a playhead, a meter, a timer) lives in its own small observable object. Putting it on the page model re-renders every view on the page. See `architecture-review.md`.
- Sort and filter in the model, not in `body`. `body` runs often.
- `LazyVStack` loads rows on demand. A plain `VStack` builds every row. A `List` with `Section`s can also build every row on a page switch, so count row `body` calls before you trust it.
- Never build a publisher inside `body` and pass it to `.onReceive`. It resubscribes forever.
- `.drawingGroup()` flattens a complex static view into one Metal texture. Do not put it on views with text fields or system controls.
- Many shadows and blurs on list rows cost a lot. Use one shadow on the container, not one per row.
- A panel with a text field re-runs SwiftUI's focus graph on every first-responder change (10 to 15 ms each). Do not call `makeFirstResponder` inside `show()`.

For SwiftData, read sort keys once and then sort: reading `@Model` properties inside a comparator pays an observation and a fault per comparison. Take min and max with a `FetchDescriptor` sorted and `fetchLimit = 1`, not a fetch of every object. A `body` that reads thousands of model properties maps them to plain structs first.

## Images

Decode thumbnails at the size you show, with ImageIO, and cache them. A full `NSImage` decode of a large photo for a 200 px cell wastes both CPU and memory.

```swift
let source = CGImageSourceCreateWithURL(url as CFURL, nil)!
let thumb = CGImageSourceCreateThumbnailAtIndex(source, 0, [
    kCGImageSourceCreateThumbnailFromImageAlways: true,
    kCGImageSourceThumbnailMaxPixelSize: 400,
    kCGImageSourceCreateThumbnailWithTransform: true
] as CFDictionary)
```

Cache the decoded thumbnails in an `NSCache` keyed by URL and pixel size, and set `countLimit` and `totalCostLimit`. Text recognition (`RecognizeTextRequest`) runs off the main thread, after the picture is on screen.

Let the GPU composite. Put a large image in a `CALayer` once (`layer.contents = cgImage`) and, on pointer movement, change only a small layer's `frame` or `path`. Turn off implicit animations on layers that follow the pointer:

```swift
layer.actions = ["position": NSNull(), "bounds": NSNull(), "frame": NSNull(),
                 "contents": NSNull(), "path": NSNull()]
```

Never redraw a full-screen image in `draw(_:)` or a SwiftUI `Canvas` per mouse move. A 5K screen is about 15 million pixels per frame. On Apple silicon, unified memory means a `CGImage` from ScreenCaptureKit passes to a layer without a copy. Keep it as a `CGImage` or `IOSurface`. Converting to `NSImage` and back costs copies.

## Media and GPU pipelines

Core Animation, Core Image (one shared `CIContext`, made once), Vision, and AVFoundation already run on the GPU or the Neural Engine. Hand them the work instead of looping over pixels in Swift. Write Metal only when a measurement shows Core Animation or Core Image is too slow. Most apps never need it. For `MTKView`, `CAMetalLayer`, and canvas rendering, see `advanced-rendering.md`. This section covers the pipeline around them.

- **One stage per queue.** Capture, decode, process, and encode each hand off to the next and never wait on it. Pixels stay on the GPU: `CVPixelBuffer` and `IOSurface` pass between AVFoundation, VideoToolbox, Core Image, and Metal without a copy.
- **Keep the GPU off the capture queue.** `makeCommandBuffer` and `commit` have blocked the capture callback for hundreds of milliseconds and dropped frames. Use a one-slot mailbox: the capture queue only hands off, and the GPU queue skips the frame when it is still busy.
- **Backpressure without drops.** A FIFO per track, drained on the writer queue and retried while `isReadyForMoreMediaData` is false. Copy frames past the first two into your own pool so capture gets its buffers back. Cap the queue (90 frames is about 3 seconds) and count when you hit the cap. When the queue empties, call `CVPixelBufferPoolFlush(pool, .excessBuffers)` at most once a second, or memory stays high after a stall. Give the encoder buffers from its own adaptor pool.
- **Cache caps.** A texture cached per item with no limit has grown a process from under 1 GB to tens of GB. Evict textures unused for N frames, put an LRU cap on images, and call `CVMetalTextureCacheFlush` every 120 frames. Check that rebuilt textures are pixel-identical.
- **Autorelease.** A long-running media loop on a plain `Thread` needs an autorelease pool per frame (`while autoreleasepool(invoking: { step() }) {}`), or memory grows steadily. GCD worker threads have 512 KB stacks, so deep recursion crashes with SIGBUS. Use a small pool of `Thread`s with a larger `stackSize`.
- **Prove the output.** Every new fast path gets an on-off switch (an environment variable or a default) so you can compare and fall back. Prove the frames match with hashes or `ffmpeg -f framemd5`.
- **AVFoundation lifetimes.** Keep every `AVURLAsset` that went into an `AVMutableComposition` alive, or you get errors -11800 and -12780. Image generators call back on the main queue, so never block the main queue with a semaphore while you wait for them.

Measure one benchmark at a time and write down the background load. Another process pegging the CPU causes drops that look like an app bug.

## Timers and energy

- Poll fast only while it matters. A permission check runs every 1 to 2 seconds while the permission is missing or its view is open, and every 20 seconds otherwise.
- Give every repeating timer a tolerance (`timer.tolerance = interval / 10`) so macOS can group wake-ups.
- Sample system stats only while someone looks at them. Stop the timer when the popover closes.
- Prefer notifications to polling: `NSWorkspace` notifications for app launch and activation, Darwin notifications for pings from a CLI, and `NSPasteboard.changeCount` checks at most twice a second.

## Frame counters in the self-test

Real-time paths never throw. They count what went wrong and expose a snapshot.

```swift
struct WriterStats: Sendable {
    var appended = 0, stalls = 0, dropped = 0, fallbacks = 0
}
```

A headless self-test processes N frames and prints the counters: drops, timestamp gaps, max queue depth, fallbacks, and milliseconds per stage. A non-zero `dropped` fails it. Read memory inside the process with `task_info` and `TASK_VM_INFO` (`phys_footprint`). `vmmap`, `sample`, and `footprint` pause the process, so do not use them mid-run. See `testing-and-observability.md` for the self-test harness.

## References

- `testing-and-observability.md` - `Logger`, `OSSignposter`, Instruments templates, and the in-app self-test.
- `advanced-rendering.md` - Metal, `CAMetalLayer`, and infinite canvas rendering. Not repeated here.
- `swift-concurrency.md` - `@MainActor`, `@concurrent`, actors, and the closure isolation trap.
- `architecture-review.md` - splitting state by update rate, and engines that report counters.
- `persistence.md` - SwiftData fetch limits and stable identifiers.
- Apple documentation - `OSSignposter`, `xctrace`, `CGImageSource`, `CVPixelBuffer`. Verify signatures against the current SDK.
- Adapted in part from BAMA (github.com/daveebbelaar/bama, MIT, commit 22dc792).
