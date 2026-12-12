---
title: "do-new-mac-app: scaffold a macOS SwiftUI app"
description: "Scaffolds a new macOS SwiftUI app as a Swift package with a build script, Icon Composer icon, snapshots and a self-test. It never commits for you."
sidebar:
  label: "New Mac app"
---

# New Mac app

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-new-mac-app
```

```bash
npx skills update do-new-mac-app
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/project/swift/do-new-mac-app)

## What it does

`new-mac-app` creates a new macOS app from a template that builds on the first try: a Swift package, a `build.sh` that makes a real `.app` bundle without opening Xcode, an Icon Composer icon, and checks for light and dark snapshots, an in-app self-test and a 4 pt spacing grid. The template comes from [BAMA](https://github.com/daveebbelaar/bama) (MIT). The script never commits, and the minimum macOS version is a flag: macOS 15 by default, or a newer version such as 26.

## Example

```
/do-new-mac-app start a notes app called Jot with bundle id com.me.jot
```

## When to reach for it

Type `/do-new-mac-app`, or the agent reaches for it automatically when you start a new macOS app. For an app that already exists, use [macos-swift-desktop](./macos-swift-desktop.md).

## Prerequisites

Swift 6.2 or later and Xcode command line tools. Icon builds need Xcode 26 or later for `actool` and Icon Composer files.

## What you get

- `build.sh` builds, bundles, signs for local use and installs into `~/Applications`. Release signing and notarization follow the distribution guide in [macos-swift-desktop](./macos-swift-desktop.md).
- `tools/snap.sh` and `tools/selftest.sh` prove a change works before you call it done.
- `tools/make_icon.sh` and `tools/icon_review.sh` build the icon and preview every look.

## Where it fits

It is the first step for a new Mac app. After the first build, [macos-swift-desktop](./macos-swift-desktop.md) guides the work, and [cleanup-swift](./cleanup-swift.md) tidies each session.
