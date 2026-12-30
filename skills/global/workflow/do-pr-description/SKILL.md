---
name: do-pr-description
description: >-
  Write every pull or merge request body in one fixed shape: a two-sentence
  TL;DR, before/after screenshots when the UI changed, and a one-row-per-file
  table. Use to write or rewrite a PR description, fill a PR
  body, or another skill (do-commit, ce-commit-push-pr, do-gh-stack) needs a
  PR body. Works on GitHub, GitLab and Bitbucket. Opening a PR routes through
  do-commit for one branch or do-gh-stack for dependent branches; they call this
  skill. NOT FOR commits, review comments, or PR titles.
---

# PR description

Every PR body has the same shape, so a reviewer always knows where to look. [template.md](references/template.md) is the contract. Copy it, fill it, delete its comments.

This skill overrides the body rules of any other skill that writes PR bodies, including "never list changed files". The Files table is required.

## The shape

1. **TL;DR** comes first. Only a ticket line or a `Stacked on #N` line may sit above it. Two sentences: what was wrong, missing, or impossible, with a concrete example; then what is different now. A necessary "why" gets one more sentence under it, nothing else.
2. **Screenshots**, required whenever anything renders differently. Drop the section only when nothing visual changed. Rules and hosting: [references/screenshots.md](references/screenshots.md).
3. **Files**: one row per changed file, one clause per row, starting with a verb: "adds retry to `fetchUser`", "removes dead `beta` flag". Collapse mechanical groups into one glob row: `*.snap` "regenerated snapshots", lockfiles, locale copies, renames. Keep the table on non-UI PRs too.
4. **Start here**: optional, one line, only when the file a reviewer should open first is not obvious.

No other sections and no other prose. A "why" that belongs to one file goes on that file's row. Never write "this PR", "updated X to improve Y", what you could not run, or review history.

## Process

1. **Forge.** Read `git remote get-url origin`. `github.com`, or a host `gh auth status --hostname <host>` knows, is GitHub. `gitlab.com`, or a host in `glab auth status`, is GitLab. `bitbucket.org` is Bitbucket Cloud. Anything else: ask the user. Commands per forge: [references/forges.md](references/forges.md).
2. **Range.** On an existing PR, query the forge for that PR’s source and target refs (including their repositories), fetch both, and pin them as `$head` and `$base` commit SHAs. Never substitute the local `HEAD` for an existing PR’s head, even in a stack. For a new PR, pin the branch being published as `$head` and the fetched target branch as `$base`. Read `git log --oneline "$base..$head"` and `git diff --name-status -M "$base...$head"`. The final diff wins over stale commit subjects.
3. **Ownership.** If the PR exists, fetch its body. Write it only when it is empty, is confirmed to be machine-generated (for example, the caller just created it), or ends with `<!-- do-pr-description -->`. Otherwise a human wrote it: show the user your body and ask before replacing it. A human deletes the marker to keep agents out.
4. **Visual or not.** Visual means something renders differently, including a newly published docs page. A source-only Markdown change is not visual. If visual, take the screenshots now, before writing a word.
5. **Write** the body into a fresh file next to the images (`mktemp -d`), never a shared `body.md`.
6. **Check** it: `python3 <this skill>/scripts/check-body.py <body> --base "$base" --head "$head"`. It fails on a missing section, a TL;DR that is not two sentences, a changed file missing from the Files table, a row for a file the diff does not touch, filler clauses, leftover template comments, and a UI diff without Screenshots. Pass `--visual` for rendered changes the file heuristic misses and `--not-visual` only when no UI-looking file renders differently. Fix and rerun until it prints `ok`.
7. **Publish** with the forge's create or update command, uploading images as described in the references.
8. **Verify** the posted body: fetch it back and rerun the checker with the same `--base` and `--head` plus `--posted`. It also fails on any image left as a local path or otherwise has no uploaded HTTPS URL. Open the PR page as a signed-in reviewer and confirm every image renders.

Report to the user, outside the PR: the URL, and any screenshot or state you could not capture and why.

## Callers

An ask to write or show a body means `body-only`. Publish only when the user asked to create the PR or update its body, or when a caller passes that authorization. Never commit, push, merge, or start a watcher here.

`do-commit`, `ce-commit-push-pr`, `do-gh-stack` and other PR skills hand the body to this skill. A caller passes the title, base, and head, plus the PR number when it exists. To replace a machine-generated body, the caller must identify the PR it just created and pass the original body it read. If the body has since changed, apply the normal ownership check. This skill writes, checks, and publishes the body, then returns the PR URL. With `body-only`, it stops after step 6 and returns the body file path and the image paths, and the caller publishes them following [references/forges.md](references/forges.md).

## Sources

Adapted with credit from MIT-licensed work: [SOURCE.md](SOURCE.md).
