# Mac Design

This reference is the review checklist for a native Mac app: the window shell, sidebar, toolbar placement per column, Settings, and menus; Liquid Glass kept behind an availability check; the 4 pt spacing grid and the probes that enforce it; a per-feature UX audit covering names, flow, surface, states, copy, and VoiceOver; rules for AI features; accent color and semantic colors; an opt-in custom design kit; and how to measure a reference app's screenshots. Use it when building or reviewing any window, sidebar, toolbar, menu, panel, or Settings screen.

## Table of contents

- [Review lens](#review-lens)
- [Window shell](#window-shell)
- [Toolbar placement](#toolbar-placement)
- [Settings](#settings)
- [Menus](#menus)
- [Liquid Glass, behind availability](#liquid-glass-behind-availability)
- [The 4 pt grid and layout probes](#the-4-pt-grid-and-layout-probes)
- [UX audit, one feature at a time](#ux-audit-one-feature-at-a-time)
- [AI features](#ai-features)
- [Accent color and semantic colors](#accent-color-and-semantic-colors)
- [Custom design kit](#custom-design-kit)
- [Measuring a reference app](#measuring-a-reference-app)
- [References](#references)

## Review lens

Review every screen against Apple's eight principles: purpose, agency, responsibility, familiarity, flexibility, simplicity, craft, and delight. Each feature costs people time, attention, and trust, so cut what does not earn it. Every screen answers three questions at a glance: Where am I? What can I do? Where can I go?

Write four things before the views: the archetype (sidebar window, document window, menu bar extra, or quick-capture panel), the sidebar pages (two levels at most), the command map (every action, its menu, its shortcut), and the empty state of each page.

## Window shell

`NavigationSplitView` is the default structure: sidebar, content, detail. Drop the sidebar when navigation is one level and give that width to the content. Global actions go in the toolbar, navigation in the sidebar, content in the center. Selection details go in `.inspector` or the detail column.

The system sidebar floats, rounded and inset, with a soft shadow. SwiftUI's `.inspector` does not: it is a flat full-height column with a line along its edge. Start with the inspector, because it is less code and people can resize it. Build a floating panel only when the two sides must match, and decide before the toolbar, because the choice changes how the toolbar splits. Put `.inspector` on the `NavigationSplitView`, not on a column, or toolbar items cross the divider.

```swift
NavigationSplitView {
    Sidebar()                          // no toolbar items of your own; the system adds the toggle
} content: {
    ItemList()
} detail: {
    ItemEditor()
}
.inspector(isPresented: $showInspector) { ItemInfo() }   // on the split view, not a column
```

Sidebar rules: an SF Symbol per item, hideable but never hidden by default, nothing critical pinned at the bottom, and no action rows such as "New…" in the list. Actions belong in the toolbar and the menus. Add `SidebarCommands()` so View > Show Sidebar (Control-Command-S) exists.

A window opens calm. Nothing is focused when a window or sheet opens: no focus ring, no cursor, no selected text. The exception is a window whose only job is typing, such as search or quick add. A sheet or popover grows to fit its content and scrolls only past roughly 640 pt. System scroll bars, never restyled.

## Toolbar placement

In a `NavigationSplitView` the toolbar splits at the column dividers, and each item sits over the column whose view declares it. No `.toolbar` goes on the split view itself: a `.primaryAction` declared there lands at the leading edge of the detail column.

| Column | Holds | Placement |
| --- | --- | --- |
| Sidebar | Nothing of yours. The system draws the sidebar toggle | - |
| Content | Title, subtitle, and actions that make or order rows (New, Sort) | `ToolbarItem` on the content column's view. On macOS, `.primaryAction` means the leading edge of the toolbar ([Apple](https://developer.apple.com/documentation/swiftui/toolbaritemplacement/primaryaction)), so confirm where it lands with a snapshot |
| Detail | Actions on the selection (Share, Flag, Delete) | plain `ToolbarItem` after `ToolbarSpacer(.flexible)` |
| Inspector | The inspector toggle, once | `sidebar.trailing` after `ToolbarSpacer(.flexible)`, in the inspector's own toolbar |

`ToolbarSpacer` is macOS 26 or later. Below 26, wrap the spacers in `if #available(macOS 26, *)` and rely on placement and item order alone: declare each item on the column view it belongs to, and use a `ToolbarItemGroup` to keep related items together. There is no flexible toolbar spacer before 26. At most three groups in the whole toolbar, split with `ToolbarSpacer(.fixed)`. Borderless monochrome SF Symbols, each with a title and `.help` that starts with a verb and ends with the shortcut ("Create a note (Command-N)"). At most one prominent action, trailing and alone, and only for a completing action such as Done or Send. Most main windows have none. "New" is not one.

Every toolbar item also has a menu bar command, because people can hide the toolbar. There is no Settings button: Settings opens from the app menu with Command-comma. The window title names the content in under 15 characters, never the app name. Search for the whole window uses `.searchable(text:placement: .toolbar)` on the split view; a search that filters only the sidebar uses `placement: .sidebar`.

Check by snapshot with the sidebar collapsed and the inspector closed. Every item stays over its own column, in the same order. These are Mac toolbars at the top of the window: `.bottomBar`, `.topBarLeading`, large titles, and 44 pt buttons are iOS and do not belong here. Mac controls are about 28 pt tall, with a 20 pt minimum hit area, and their height comes from `.controlSize`.

## Settings

A `Settings` scene, opened with Command-comma. Never a sheet, a page in the main window, or a custom window. One `TabView`, one tab per topic, each tab a single `Form` with `.formStyle(.grouped)` at about 520 pt wide. macOS draws the tabs as icons in the toolbar and the window title follows the tab. Add a tab only when a topic has more than about three rows, and keep the total between two and six.

Settings apply at once. No Save, Apply, or Cancel button. Use `@AppStorage` for simple values so every view that reads one updates on its own, and reopen on the last used tab.

| Tab | Holds |
| --- | --- |
| General | Startup, menu bar and Dock behavior, defaults |
| Appearance | Accent color, density. Light and dark follow the Mac |
| Shortcuts | The global shortcut and the list of key commands |
| One per feature | Options for one large feature |
| Permissions | Each system permission and its current state |
| Advanced | Data folder, export, reset, debug options |

Row labels are statements ("Show the app in the menu bar"), with help text in the section footer. A `Toggle` in a grouped form is a switch; use `.controlSize(.mini)` so rows stay one height. Radio buttons for two to five choices, a menu `Picker` past that. Destructive buttons go at the bottom of Advanced, with `role: .destructive` and a confirmation or Undo. Do not repeat a system setting such as text size or appearance; offer a button that opens the right System Settings pane.

Size the window to its content with `.windowResizability(.contentSize)`. A tab taller than about 640 pt should be split rather than scrolled. Nothing is focused when Settings opens.

## Menus

The menu bar order is App, File, Edit, Format, View, your own menus, Window, Help. Every command in the app lives in the menu bar, even rare ones, because Full Keyboard Access and Help search reach it there.

| Menu | Holds |
| --- | --- |
| App | About, Settings… (Command-comma), Services, Hide, Quit |
| File | New <Noun> (never bare "New"), Open…, Open Recent, Close, Rename…, Move To… |
| Edit | Undo and Redo that name the action ("Undo Typing"), Cut, Copy, Paste, Delete, Select All, Find |
| View | Show/Hide Sidebar, Toolbar, and Inspector, Enter Full Screen |
| Window | Minimize, Zoom, Bring All to Front, then the open windows. Keep it even with one window |
| Help | <App> Help, then a few items after a separator |

Labels are verb phrases in title case, with an ellipsis when the command asks for more input before it acts. A toggled item changes its label with the state ("Show Map", "Hide Map"). Items that do not apply stay visible and get disabled. Standard shortcuts keep their meaning: Command-C, V, X, Z, W, Q, N, and comma are never repurposed.

Menu icons are few and on purpose: all items in a group get one, or none do, and in a group of related items only the first carries the symbol. In SwiftUI menu bar commands an item shows its icon only with `.labelStyle(.titleAndIcon)`.

Context menus hide items that do not apply (Cut, Copy, and Paste may stay dimmed), show no shortcuts, keep about three groups with the most frequent first, and go one submenu deep at most. Every context menu command also lives in the menu bar. Set the undo action name so Edit reads "Undo Add Task":

```swift
undoManager?.setActionName("Add Task")
```

The Dock menu holds a few high-value items for when the app is not in front, through `applicationDockMenu(_:)`, and each of those items also exists elsewhere in the app.

## Liquid Glass, behind availability

This skill's floor is macOS 14. The `do-new-mac-app` scaffold targets 15 because it uses `onScrollGeometryChange`. Liquid Glass and the macOS 26 toolbar APIs (`ToolbarSpacer`, `GlassEffectContainer`, `.glassEffect()`, `sharedBackgroundVisibility`) exist only on macOS 26 and later, so every one of them goes behind a check.

```swift
if #available(macOS 26, *) {
    content.glassEffect(.regular, in: .rect(cornerRadius: 16))
} else {
    content.background(.regularMaterial, in: RoundedRectangle(cornerRadius: 16))
}
```

On the systems that have it, the rules are:

- Glass is for the navigation and control layer: toolbars, sidebars, floating buttons, popovers. Rows, cards, and documents get none.
- Never glass on glass. Group neighboring custom glass in one `GlassEffectContainer`.
- Standard components adopt glass on their own. Delete custom backgrounds behind bars and sheets.
- Tint only to carry meaning, and tint the background rather than the glyph.
- Interactive glass, the bounce on click, goes on controls only, and sparingly.
- Custom chrome dims with the window. Read `@Environment(\.appearsActive)`.

On macOS 14 and 15 the fallback is the system material, and the screen must still read clearly without glass.

## The 4 pt grid and layout probes

Every padding, spacing, and size comes from one scale: `xs 4`, `sm 8`, `md 12`, `lg 16`, `xl 20`, `xxl 24`, `section 32`, with `margin` at 20. Raw numbers are 0, 1, 2, or a multiple of 4. Pages and windows get a 20 pt margin, cards pad 16, related controls sit 8 apart, groups 20 to 24, and sections 32. Each column has one leading edge. Let containers align things: `Form` with `.formStyle(.grouped)`, `Grid` and `GridRow`, `LabeledContent`, and `HStack(alignment: .firstTextBaseline)`. Sheets are 360, 480, or 640 wide. Nested corners are concentric: inner radius equals outer radius minus padding. `.offset` and `.position` move a view after layout, so nothing lines up with it. Reserve them for motion and drag previews, and mark the line `// grid: ok <why>`.

Three checks, in the `do-new-mac-app` scaffold. How they run and what they exit with is in `testing-and-observability.md`.

1. `tools/grid-lint.sh` flags spacing numbers off the grid and any use of `.offset` or `.position`.
2. `tools/check-layout.swift` reads the `<page>-<mode>-layout.json` that snapshot mode writes. Mark containers with `.gridArea` and the views inside them with `.gridProbe`. It checks that each probe starts on a whole or half point, starts a multiple of 4 pt from its area's leading edge, stays inside the area's inset, shares one leading edge with the probes on the same edge, sits a multiple of 4 pt below the probe above it, and never overlaps another probe. System lists, forms, sidebars, and toolbars align themselves and need no probes. A check only sees what you marked, so read the probe count in the PASS line.
3. `APP_GRID=1` draws an 8 pt grid, each area, and each probe over the window when a failure's cause is not obvious.

Views in different areas that must share an edge, such as text inside a scroll view and a field outside it, use a probe edge that starts with `=`. `=name` matches left and right, `=name<` the left, `=name>` the right, `=name|` the center, and `=name_` the bottom. Those probes skip the grid rules, so a view can match a system edge that is not on the grid. Run the snapshots once with `-AppleShowScrollBars Always`: with a mouse attached, a scroll bar takes about 16 pt and shifts centered content by 8 pt, which the default hides.

| Failure | Usual cause | Fix |
| --- | --- | --- |
| starts 23 pt into page | raw padding on one child | the stack's `Space` padding |
| 2 leading edges | a centered stack, or one child with extra padding | `alignment: .leading` |
| gap 10 pt | `spacing: 10` or a `Spacer(minLength:)` | a `Space` token |
| inside its 20 pt inset | a fixed width wider than the parent | `maxWidth` instead of `width` |
| overlap | `.offset`, `.position`, or a fixed height | let the stack size the view |
| `=name` has different left edges | a scroll bar that takes width | an overlay scroller style |

## UX audit, one feature at a time

Run this once per feature that adds a screen, an action, or words, before writing the view. Record the result as a short block: flow, surface, states, words, access.

**Names.** Every thing has exactly one name, and the same word is used in buttons, menus, titles, tooltips, and errors. Use the person's words, not the code's: "Task", not "TaskEntity". Use Apple's words for system actions: Settings, Quit, Close, Undo, Move to Trash when it can come back, Delete when it cannot. Name a feature for what it does for the person ("Enhance Dialogue", not "Isolate Vocals").

**Flow.** Write it as one line, from every entry point to a visible end. List the menu command, shortcut, toolbar button, context menu, and drag and drop. Fill in good defaults and ask only for what you cannot guess. Every step has a way back: Escape cancels, Command-Z undoes.

**Surface.** Go down the list and use the first that fits. Lighter is better.

| The feature | Opens as |
| --- | --- |
| Changes one value already on screen | Inline |
| Details of the selection, while work continues | Inspector |
| A few choices tied to one control | Popover |
| Input repeated while watching the result, or a tool kept open | Panel |
| One short task that must finish or cancel first | Sheet |
| A long or self-contained task, kept open beside the main window | New window |
| A place people come back to | Sidebar page |
| A rare action that destroys data and cannot be undone | Confirmation dialog |
| A problem people must act on right now | Alert |

Show one modal at a time. Never open a popover from a popover or a sheet from a sheet. A modal's title names its task ("Rename Project", not "Edit"), Return confirms, Escape cancels, and the confirm button names the action. Information that needs no action goes inline, never in an alert. Ask before closing only when typed work would be lost.

**Confirmations.** Ask only for rare actions that cannot be undone. Everything else happens at once, with Undo. The title is the question ("Delete 3 Tasks?") and the button repeats the verb. Never "Are you sure?" with Yes and No. For which button is the default, keep this skill's rule in `standard-ui.md`: Cancel is the default on a destructive confirmation, so Return is the safe choice. Apple's HIG says the same thing: make the safe choice the default for a destructive action.

**States.** Each view needs an empty state that says what the page is for and offers the first action as a button, a loading state only past half a second (with words for what is happening, "Importing 12 photos"), an error inline next to the problem with the fix, truncation with the full text in a tooltip, and visible feedback in the same frame when an action completes.

**Copy.** Buttons and menu items start with a verb, in title case. Labels, descriptions, and messages are sentence case. An ellipsis means the command asks for more input before it acts. Errors say what happened and how to fix it, without blame: "Unable to save the task. The disk is full." Say "click" on a Mac, never "tap". Every field has a visible label; the placeholder shows an example, never the only label. Say "you", never "we".

**Hover help.** Every icon-only button gets `.help` that says what it does, starting with a verb, then the shortcut: "Add a task to this list (⌘N)". Do not repeat the control's name. Hover may reveal secondary actions on a row, but the same actions also live in the context menu and on the keyboard. Hover never shifts the layout.

**Accessibility.** Run this on a built app:

1. Build and open the app.
2. Open Accessibility Inspector (`open -a "Accessibility Inspector"`, it ships with Xcode), pick the app as the target, and run the Audit tab on each new view.
3. Turn on keyboard navigation in System Settings > Keyboard and run the whole flow with Tab, arrows, Return, Escape, and Space.
4. Turn on VoiceOver with Command-F5 and run the flow again with Control-Option and the arrow keys.
5. Turn on Increase Contrast, Reduce Motion, and Reduce Transparency one at a time, and look at each new view in light and dark.

The VoiceOver label matches the words on screen. An icon-only button keeps its title as the label. A row reads as one element through `.accessibilityElement(children: .combine)`, with its actions available from the actions menu. Decorative images are `.accessibilityHidden(true)`. Status color always comes with an icon or a word. Body text is at least 4.5 to 1 against its background, and nothing is under 10 pt. Replace slides and springs with a fade when Reduce Motion is on, and give custom materials a solid fallback when Reduce Transparency is on. A custom control answers four things: what it is, what it is set to, what people can do, and what changed. A control that only works with a drag also offers actions, so Switch Control and Voice Control reach it.

macOS has no Dynamic Type. An app people read in adds View > Bigger, Smaller, and Actual Size, scaling its reading text from one setting up to 200%.

## AI features

A model is sometimes wrong, so the design plans for that.

- Mark generated content, for example a `sparkles` symbol and the word "Summary". Never present it as written by a person.
- Edit, Undo, and Retry sit next to every result. Accepting is one click, and so is throwing it away.
- Show a preview before anything changes. Confirm before an action that cannot be undone, and never let a model start a destructive action on its own.
- Say what the model is doing, specifically: "Summarizing key themes from 14 notes…", not "Thinking…".
- Prefer an on-device model for personal data, and check `SystemLanguageModel.default.availability` before showing the feature. When data goes to a server, say what goes, where, and why, before the first use.
- When the model is unavailable the feature explains why and the app still works. Every AI action has a manual path.
- A wrong result costs one click to undo, never a person's work.

## Accent color and semantic colors

The app keeps Apple's look. Only the accent changes. With no brand color named, follow the accent the person set for their Mac.

A brand accent has three shades: a light one for accent text in dark mode, a base for fills and tint, and a deep one for accent text in light mode. Mark it `darkText` when white text on the base is hard to read, which is true for yellow, mint, and cyan. Keep the default choice as the system accent. The brand then shows only while the Mac's accent is Multicolor, and any accent the person chose for their Mac wins. Use the brand color sparingly: the app icon, an empty state, one hero element. Keep it off most controls.

```swift
struct Accent {
    var light: Color    // accent text in dark mode
    var base: Color     // fills and tint
    var deep: Color     // accent text in light mode
    var darkText = false

    var accentText: Color { Color(light: deep, dark: light) }
    var onAccent: Color { darkText ? Color(white: 0.09) : .white }
}
```

Text and symbols on an accent fill use the on-accent color, never a fixed white: white fails on yellow and green. Never hard-code a hex accent. Use `.tint` or the palette, so a change in Settings redraws the whole app.

Semantic colors only for text and surfaces: `.primary`, `.secondary`, `.tertiary`, and the system backgrounds. Never redefine or copy a semantic color, because the values change per release. Every custom color has four values: light, dark, and a stronger one of each for Increase Contrast. Status color always comes with an icon or a word. Offer an accent picker in Settings > Appearance so people can still choose their own, and compare candidates by snapshot before settling on one. Light and dark mode follow the Mac. Add an in-app appearance picker only when the owner asks for one, with System as the default.

## Custom design kit

Most apps stop at the accent color. Build a kit only when the parts themselves must change: your own sidebar row, button, checkbox, icons. Keep it opt-in, and keep the native controls underneath.

A kit has three layers, and parts read only the middle one:

1. **Palette.** Raw colors named by hue and step (`gray50`, `blue600`). Only the token file reads it.
2. **Meaning.** `Ink.text`, `Ink.accent`, `Ink.selection`, `Ink.divider`, each with a light and a dark value.
3. **Scales.** Type roles (`title`, `body`, `label`, `meta`), sizes, and named motions (`hover`, `press`).

A rebrand changes the palette. A dark mode fix changes the meaning layer. Neither touches a part. `grep` for the palette type outside the token file should find nothing.

Every part is a real control. Style a `Button` with a `ButtonStyle`, a `Toggle` with a `ToggleStyle`, a field with a `TextFieldStyle`. A shape with a tap gesture loses the keyboard, focus, and VoiceOver. Each part has every state: rest, hover, pressed, selected, focused, disabled, in light and dark. Hover uses `onHover`, pressed uses `configuration.isPressed`, and disabled reads `isEnabled`.

```swift
struct KitButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .padding(.horizontal, 12)
            .background(configuration.isPressed ? Ink.accent.opacity(0.8) : Ink.accent, in: .rect(cornerRadius: 6))
            .foregroundStyle(Ink.onAccent)
    }
}
```

Window chrome can be custom, but the traffic lights, menus, context menus, sheets, and alerts stay native, because people depend on them. SwiftUI cannot move the traffic lights; a small `NSViewRepresentable` reaches the `NSWindow`. A custom sidebar dims its selection when the window is inactive, through `@Environment(\.appearsActive)`.

Ship a gallery that shows every part in every state, in light and dark, and show it instead of the app's pages when `APP_KIT_GALLERY=1`. The normal snapshot command then captures it. Review a new part there before it goes into a screen.

## Measuring a reference app

To match an app the user names, measure its screenshots instead of guessing.

- **Pane widths.** A horizontal scan through an empty band: each run of one color is a pane.
- **Row pitch.** A vertical scan over a narrow column of icons. The distance between content-band centers is the pitch. Start below the title bar, or the window edge counts as content.
- **Left edges.** A scan across one row shows where the checkbox, the text, and the details start. Do it for two rows to confirm a shared edge.
- **Colors.** Sample the strongest color of each kind of text (primary, secondary, accent, status), ignoring the background and the antialiased edge.

A band over a word is its cap height, not its font size. Do not convert it with a formula. Build the screen at a first guess, measure the same word in both images, and scale by the ratio of the widths. If every ratio comes out the same, the reference was zoomed, which is common for web apps. Keep the reference's own sizes and one scale factor, so the kit can run at native size later.

Traps: a fixed frame on a window with a hidden title bar adds the title bar's height, so use `.defaultSize`; a restored frame overrides `.defaultSize` during snapshots; the first control gets the system focus ring; a window that cannot resize grays out the green button; JPEG and WebP shift colors by a few steps, so round to the nearest clean value and sample large flat areas.

**Replace the identity before shipping.** Measurements are numbers, not permission to copy. Another app's name, icon, palette, illustrations, and wording come out before the screen ships. Keep the spacing, type scale, and structure you measured, and put this app's own identity on top.

## References

- Apple Human Interface Guidelines, Designing for macOS: `https://developer.apple.com/design/human-interface-guidelines/designing-for-macos`
- HIG Design principles: `https://developer.apple.com/design/human-interface-guidelines/design-principles`
- HIG Toolbars, Sidebars, The menu bar, Menus, Context menus, Settings, Color, Typography, Materials, Layout, Windows, Sheets, Search fields, Accessibility: `https://developer.apple.com/design/human-interface-guidelines`
- WWDC25 session 219, Meet Liquid Glass; session 323, Build a SwiftUI app with the new design; session 356, Get to know the new design system.
- `references/standard-ui.md` — NSAlert button order. Cancel is the default on a destructive confirmation.
- `references/testing-and-observability.md` — the snapshot, self-test, grid lint, and layout probe commands, and what each exits with.
- `references/app-icons.md` — turning a brand mark into the Mac app icon.
- `do-new-mac-app` — the scaffold that ships the grid, the probes, and the snapshot tools.

Adapted in part from BAMA (github.com/daveebbelaar/bama, MIT, commit 22dc792).
