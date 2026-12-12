# App Icons

This reference turns a brand mark into a macOS app icon. The mark itself comes from the `do-make-logo` skill. This file covers what happens after: an Icon Composer `.icon` file of JSON plus SVG layers, compiled with `actool`, reviewed in every look with `ictool`, and checked in the Dock. Icon Composer ships with Xcode 26 and later. The `do-new-mac-app` scaffold includes `Icon/AppIcon.icon` and the `tools/make_icon.sh` and `tools/icon_review.sh` scripts.

## Table of contents

- [The .icon file](#the-icon-file)
- [Compile with actool](#compile-with-actool)
- [Review every look](#review-every-look)
- [Check the Dock](#check-the-dock)
- [What makes it read at 16 px](#what-makes-it-read-at-16-px)
- [Common failures](#common-failures)
- [Other cases](#other-cases)
- [References](#references)

## The .icon file

The icon is a folder in git, not a picture. macOS adds the glass, the highlights, the shadow, the rounded mask, and the dark, tinted, and clear looks. Draw none of those yourself.

```text
Icon/AppIcon.icon/
  icon.json
  Assets/front.svg     1024 x 1024 canvas
  Assets/back.svg
```

```json
{
  "fill": { "automatic-gradient": "srgb:0.20000,0.42000,0.96000,1.00000" },
  "groups": [
    {
      "layers": [
        { "glass": true, "image-name": "front.svg", "name": "front" },
        { "glass": true, "image-name": "back.svg", "name": "back", "opacity": 0.6 }
      ],
      "shadow": { "kind": "neutral", "opacity": 0.5 },
      "translucency": { "enabled": true, "value": 0.5 }
    }
  ],
  "supported-platforms": { "squares": ["macOS"] }
}
```

- `fill` is the background: `solid`, `automatic-gradient` (one color, and the system adds a soft gradient), or `linear-gradient` with two colors. Colors are `srgb:r,g,b,a` or `display-p3:r,g,b,a`.
- The first layer in the list sits on top.
- Shadow `kind` is `neutral`, `layer-color`, or `none`.
- A different look per appearance goes in a `<key>-specializations` entry, for example `fill-specializations` with a `dark` value.
- The art fills the whole square. Never draw the rounded square, a margin, a shadow, or a sheen. The system adds them, and drawing your own fights the mask.

Layers are SVG (or PNG) on a 1024 x 1024 canvas: filled shapes, `rect` with `rx`, `circle`, `path`, in white or one tint. Two or three layers are enough. Glass supplies the depth, so put the main shape on top and a softer one behind it.

## Compile with actool

`tools/make_icon.sh` runs `actool` and writes two files: `Resources/Assets.car`, which holds the Liquid Glass icon in its light, dark, tinted, and clear looks, and `Resources/AppIcon.icns`, the flat fallback for Finder views and for macOS 15. `actool` fails on a missing layer image, so the compile doubles as the check. The build script runs it whenever the `.icon` changed.

```bash
xcrun actool Icon/AppIcon.icon --compile "$work" --platform macosx \
  --minimum-deployment-target 15.0 --app-icon AppIcon \
  --output-partial-info-plist "$work/partial.plist"
```

The app needs `CFBundleIconName` = `AppIcon` in `Info.plist` and `Assets.car` inside `Contents/Resources`. `AppIcon.icns` covers the older views.

Set `--minimum-deployment-target` to the app's own floor. The `do-new-mac-app` scaffold rewrites it when you pass `--min-macos`.

## Review every look

`tools/icon_review.sh` renders the icon with Icon Composer's `ictool` into one contact sheet: Default, Dark, Tinted, and Clear at 256 pt, then Default again at 32 and 16 pt.

```bash
ictool="$(xcode-select -p)/../Applications/Icon Composer.app/Contents/Executables/ictool"
"$ictool" Icon/AppIcon.icon --export-image --output-file /tmp/icon-default.png \
  --platform macOS --rendition Default --width 256 --height 256 --scale 2
```

Read the sheet. The glyph has to read in every look and stay recognizable at 16 pt. If it does not, make it bigger, bolder, or simpler, and change one thing per round: glyph size, layer opacity, or background color. Compile before you review. `ictool` exits 0 and draws an empty background when a layer file is missing, while `actool` fails and names it.

The user can fine-tune the file by hand with `open -a "Icon Composer" Icon/AppIcon.icon`. Run `tools/make_icon.sh` again after they save.

## Check the Dock

Install with the scaffold's `./build.sh --open` and look at the Dock. If it still shows the old icon, macOS cached it: `touch` the `.app` bundle and relaunch. `killall Dock` is the last resort.

Confirm the icon is distinct from its neighbors. List the Dock's apps without a screenshot:

```bash
defaults read com.apple.dock persistent-apps | grep file-label
```

## What makes it read at 16 px

1. One idea. One object that says what the app does: a check for tasks, a stack of cards for a reader, a waveform for audio.
2. No text, no letters, no screenshot of the UI.
3. Your own drawing. Never an SF Symbol, and never a shape that looks like one. The SF Symbols license forbids symbols in app icons.
4. Large. The glyph covers about 45 to 55 percent of the canvas width. Thin parts vanish at 16 px.
5. Filled shapes only. A stroke on an open path leaves a faint glass line.
6. One background hue. `automatic-gradient` looks right almost every time.

## Common failures

| What you see | Cause | Fix |
| --- | --- | --- |
| `actool` exits 0 but writes nothing | the folder is not named `AppIcon.icon` | rename it; the script checks the output and fails |
| `actool` fails naming a layer | `image-name` has no file in `Assets/` | add the file, or drop the layer and delete unused SVGs |
| Review sheet shows an empty background | a missing layer; `ictool` exits 0 anyway | compile first, fix what `actool` names |
| A layer renders blank | the layer is a PDF | use SVG or PNG |
| `xcrun ictool` is the wrong tool | Xcode's `ictool` is not Icon Composer's | use the path inside `Icon Composer.app` |
| Dock shows the old icon | icon cache | `touch` the `.app`, relaunch, then `killall Dock` |
| Glass line around a shape | a stroke on an open path | filled shapes only |
| Glyph disappears at 16 pt | too thin or too small | bigger, bolder, simpler |

## Other cases

**Xcode or XcodeGen projects.** Xcode 26 compiles a `.icon` on its own, so no `make_icon.sh` is needed. Put `AppIcon.icon` inside the target's sources, delete `AppIcon.appiconset` from the asset catalog (two icons named AppIcon clash), and keep `ASSETCATALOG_COMPILER_APPICON_NAME` = `AppIcon`. Check the built app for `Assets.car`, `AppIcon.icns`, and `CFBundleIconName`.

**Converting a flat icon.** Keep the shapes and drop the rounded body, drop shadows, rim light, sheens, and glows. The background color moves to `fill`. Art drawn inside the old 824 px body keeps its coordinates: give the group `"position": {"scale": 1.2427, "translation-in-points": [0, 0]}` and it fills the 1024 square. One shape per layer when each should catch its own light. Shapes that never overlap can share a layer.

**A Dock icon that changes with a theme.** `NSApp.applicationIconImage` shows a flat picture: the system adds no glass to it and it ignores the dark, tinted, and clear looks. So the default look clears the override (`NSApp.applicationIconImage = nil`) and lets the real `.icon` show, and every other variant is rendered ahead of time with `ictool` and shipped in the bundle. `ictool` draws the rounded square edge to edge, but Dock pictures need Apple's margin: render at 412 px and pad to 512 px, which is the 824/1024 ratio. HEIC keeps the transparency at a fraction of the PNG size. Use the same pictures inside the app, so the icon picker shows what the Dock shows.

## References

- Apple, Icon Composer (ships with Xcode 26 and later): `https://developer.apple.com/icon-composer/`
- `do-make-logo` — designs the brand mark. This file turns that mark into the app icon.
- `do-new-mac-app` — the scaffold that ships `Icon/AppIcon.icon`, `tools/make_icon.sh`, and `tools/icon_review.sh`.
- `references/mac-design.md` — where the accent color comes from, and the rule that brand color stays off most controls.
- `references/distribution.md` — signing and notarization. The scaffold's build script is for local development only.

Adapted in part from BAMA (github.com/daveebbelaar/bama, MIT, commit 22dc792).
