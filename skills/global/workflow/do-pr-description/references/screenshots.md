# Screenshots

## When

Required whenever anything a user sees changed: UI code, styles, tokens, icons, UI copy, or email templates. If you cannot capture them, stop before publishing and report the missing shots to the caller.

Pick 1 to 3 rows: the screens or states that changed most. A sweep across 40 screens shows the 2 most representative and ends with `Same change on N other screens.` under the table.

## Rows

| Case | Before cell | After cell |
| --- | --- | --- |
| Changed screen | `![Before: <name>](./before-<name>.png)` | `![After: <name>](./after-<name>.png)` |
| New screen | empty | image; the name cell says `new` |
| Removed screen | image | one line on why it went |

Light and dark both changed: one row each. Motion (hover, transition): a short GIF in the cell. Long flows: an `.mp4` on its own line under the table, with a bold **Before** or **After** label above it. Video has no alt text and never goes in a table cell.

## Capture

1. **Before** comes from a worktree at the merge base, outside your branch checkout:

   ```sh
   mb=$(git merge-base "$head" "$base")
   git worktree add --detach .worktrees/pr-before "$mb"
   ```

   Use the project's worktree folder if it names one. Install and run the app there on its own port or simulator. Remove the worktree when done (`git worktree remove .worktrees/pr-before`).
2. **After** comes from the pinned `$head`, run the same way. If the current checkout is not clean at that SHA, use a separate detached worktree at `$head`.
3. **Match the pair.** Same viewport or device, theme, text size, scroll position, fixture data, account, locale and clock. Seed both runs from the same fixture, freeze time, wait for fonts and network to settle, and drive the same steps (hover the same element, click the same button). Crop to the component when only one component changed.
4. Use a clean browser profile, simulator, or throwaway account. Screenshots are published: no real names, hosts, tokens or messages in the frame.
5. **Look at every image** before posting. It must show what its row claims, at a readable size, with matching crops.

For web, Playwright works for both runs: same `viewport`, `colorScheme`, `deviceScaleFactor`, then `locator.hover()` or `click()` and `locator.screenshot()`. iOS: `xcrun simctl io booted screenshot <path>` after `xcrun simctl status_bar booted override --time 9:41`. Android: `adb exec-out screencap -p > <path>`.

## Hosting

Images never go on the feature branch. Each forge's upload gives every file a fresh URL, so a new capture can never show a stale cached copy. Commands: [forges.md](forges.md).

When the forge upload is unavailable, use an orphan `pr-assets` branch, never merged, in its own worktree. Put each capture at a fresh path, `<pr>/<head-short-sha>/<name>.png`, and link it pinned to the `pr-assets` commit SHA, so a cached URL never changes underneath a reviewer. Never overwrite a path that was already linked.

## Screenshot comments

Screenshots live in the body. Never post them as a new PR comment. If the PR already has a screenshot comment, from a bot or an earlier agent run, update that one comment in place (GitHub: `gh api --method PATCH repos/{owner}/{repo}/issues/comments/<id> -f body=...`) instead of adding another.
