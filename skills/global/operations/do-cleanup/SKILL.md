---
name: do-cleanup
description: >-
  Tidy a project's working records against what has actually landed, keeping
  only the last five regroup check-ins per scope and trashing the older
  ones. Also closes todo.txt tasks that have proof, archives finished plans
  and superseded handoffs, and lists merged worktrees and branches. Use when
  the user says cleanup, clean up, tidy up, sync todos, or archive old
  plans. Dry run first; moves files into archive/ folders. NOT FOR a status
  check (`do-regroup`, if installed) or writing a handoff (`do-handoff`, if
  installed).
---

# Cleanup

Bring `todo.txt`, plans, handoffs, and regroup files in line with what is merged, and move finished records out of the way. Every change needs evidence. Nothing is deleted: finished files move to an `archive/` folder beside them, so git history and search still find them. Regroup check-ins are the exception: only the last five per scope stay in the live directory, and older ones are removed with `trash`.

## Scope

- **This project (default).** The repo root of the current workspace: the main checkout, never a linked worktree.
- **All projects.** Only when the user says "all", "all projects", or "everything". Walk the `@route` lines in `$HOME/todo.txt` (`do-todo`) and run each step per routed repo, plus the global list itself for step 2.

## 1. Gather evidence

Read only, before any change:

- The default branch's log from the existing remote-tracking ref (`origin/master` or `origin/main`). Do not fetch during a dry run; if the ref looks stale, say so. Run `git fetch origin` only at the start of apply, then re-check every row.
- Merged and closed PRs: `gh pr list --state merged --limit 100 --json number,title,headRefName,mergedAt,url`. Skip when `gh` is unavailable and say so.
- `git worktree list` and local branches with `git branch --merged origin/<default>`.
- The files each record names, checked on the default branch with `git cat-file -e origin/<default>:<path>`.

## 2. todo.txt

Follow `do-todo`. Every command names both files, quoted and absolute: `TODO_FILE="<root>/todo.txt" DONE_FILE="<root>/done.txt" tuxedo --json ...`. Re-list before each mutation, because task numbers shift.

Close an open task only when the evidence shows the outcome the task asks for, not just a mention of it:

- its `pr:` URL is merged, the merge reached the default branch (not only a stacked base branch), and that PR's diff makes the change the task describes;
- a merged PR or default-branch commit whose diff makes that change (a commit that only names the task, or plans it, does not count);
- its `report:` file exists on the default branch and records the task as done.

A path that already existed before the task was created is not evidence: the file must carry the requested change.

Append the evidence (`app N pr:<url>` or `app N report:<path>`) when the line lacks it, then `do N`. After all closes, `archive`. A route line (`@route`) is never closed here unless its repo has no open task and the user confirms.

Anything that looks done but lacks that proof stays open and goes on the **Needs you** list with what is missing. Never delete a task line, never change priority, never rewrite a task's wording.

## 3. Plans

Plans live in the plans directory the project `AGENTS.md` names, else `docs/plans/`, with their `.human.md` pair. The `research/`, `handoffs/`, and `regroups/` folders are not plans.

- **Finished.** Every implementation unit's `Done when` and `Verify` is met on the default branch (a merged PR that delivers the units, or the checks passing there), and no line in its `## todo.txt` section is still open. An empty or all-done todo section alone is not enough. Move the plan and its `.human.md` pair to `archive/` inside that plans directory with `git mv`.
- **Open.** Leave it in place. You may tick a step that has the same hard evidence as step 2. Never rewrite its goal, steps, or decisions.

## 4. Handoffs

Handoffs live in the handoff directory the project `AGENTS.md` names, else `docs/plans/handoffs/`.

- **Superseded.** A newer handoff explicitly replaces this one (it says it supersedes or continues it and carries its open work forward), or every task in its `## todo.txt` section is done with step 2's evidence and its `Next step` and `Open questions` hold nothing unresolved. A newer handoff that only links this one as a dependency does not supersede it. Move it to `archive/` inside that handoff directory with `git mv`.
- **Still live.** Leave the body alone. Append one dated line under a `## Status` heading at the end only when a linked PR merged or a listed task closed since it was written.

## 5. Regroup files

Resolve the live directory once: `docs/plans/regroups/`, or `<plans>/regroups/` when the project `AGENTS.md` names another plans directory. The same path is where `do-regroup` reads, writes, and prunes. `do-regroup` names every file `YYYY-MM-DD-regroup-status-check[-N].md` or `YYYY-MM-DD-regroup-<project-slug>[-N].md`; older files may use `regroup-all`. Read the scope from the file's `Scope:` header line. For files without one, use the filename only when it names the scope (`regroup-all`, `regroup-<project-slug>`); leave any other file in place.

Collect every check-in of a scope from the live directory and from the old `regroup/` and `regroup/archive/` directories before deciding anything. A check-in is the agent file, with its `.human.md` companion when one exists. An agent file with no companion still counts. Rank that one list by filename date, then numeric suffix (none, then `-2`, then `-3`), across every stem of the scope: `regroup-status-check` and `regroup-all` are one scope, and so are `regroup-<project-slug>` and an older name for the same project. A headerless filename joins a scope only when it matches exactly one. A trailing `-<number>` of 2 or more is a run suffix only after the file's own title or `Scope:` line is checked against both readings, the full slug and the slug with the number removed, whether or not this run already knows both projects. A title that names exactly one of them resolves it (`regroup-doskills-2` titled for DoSkills is DoSkills; `regroup-api-2` titled for API-2 is API-2). When the file names neither, or could name both, leave it in place. Keep the newest five. Move a kept check-in that is not already in the live directory into it: `git mv` when git tracks it, `mv` when it does not, after creating the live directory. Remove every check-in outside that five, the agent file and its companion, with `trash`, wherever it sits. Never move a regroup file into an archive: `do-regroup` keeps only the last five and does not read one. If a move's destination name already exists, leave that row blocked.

## Moving a file

Before any move or removal, find live references to the file: `grep` this repo for its path and file name, and search `$HOME/todo.txt`, `$HOME/done.txt`, and every task list this run read plus its sibling `done.txt` the same way, since a routed project's check-in can be named from another list. For a move, update each to the file's real destination in the same apply, and rewrite the moved file's own relative links (anchors kept) so they still resolve from there, or list the move as blocked when a reference cannot be updated. A plan or handoff lands in its `archive/` folder. A kept regroup check-in lands in the live directory, so point its references there, not at an archive. Never move onto an existing file: if the destination exists, list the row as blocked.

A `note:` or `report:` tag only works as a file path, so never replace one with a commit hash. For a regroup check-in past the last five, point a prose citation that records where a fact came from at the exact file in the last commit that holds it: `git log -1 --format=%H -- <path>`, then confirm with `git cat-file -e <sha>:<path>` and that the sha is on the remote (`git branch -r --contains <sha>`). The link is `<repo>/blob/<sha>/<path>`. Leave the row blocked when that link cannot be opened. Drop a mention that is only a pointer to an older check-in. A `note:` or `report:` tag leaves the row blocked: it has to keep pointing at a file, and git history still holds the check-in.

## 6. Worktrees and branches

List a linked worktree or local branch only when its tip is an ancestor of the default branch (`git merge-base --is-ancestor <branch> origin/<default>`), or equals the head commit of a PR whose merge reached the default branch (squash merges leave the tip outside that history). A branch with commits after that point is not merged; leave it off the list. For a squash-merged branch, removing it needs `git branch -D`: say so in the row, and check the branch can be deleted before offering to remove its worktree. For each, say whether it has uncommitted changes (`git -C <path> status --porcelain`). Remove them only on the user's yes: `git worktree remove <path>`, then `git branch -d <branch>`. Never force-remove one with uncommitted changes; it may hold another agent's work.

## Dry run, then apply

Default is a dry run: make no change, print one table, then the Needs you list.

| Area | Item | Action | Evidence |
|---|---|---|---|
| todo.txt | `doskills#4` Re-pin do-skills | close, archive | `report:` path on master |
| plans | `2026-11-19-drop-gitbutler.md` | move to `docs/plans/archive/` | all todo lines done |
| regroup | `2026-11-22-regroup-doskills.md` | trash | past the last 5 in `docs/plans/regroups/` |
| worktrees | `.worktrees/x` (`feat/x`) | remove on yes | PR #70 merged, clean |

Apply on the user's yes, or straight away when they said `apply`. Moves use `git mv` so they stage as renames; a file git does not track moves with `mv` into the same destination folder, which for a kept regroup check-in is the live directory. Never use `rm`. Regroup check-ins past the last five leave with `trash`; so does any other file that must leave the repo.

After applying, re-run the dry run and show it: every row should be gone or marked done. This skill never commits. Hand the result to `do-commit`, if installed, with one line: `chore(cleanup): archive finished records and close landed tasks`.

## Related skills

- Status and what to work on next: `do-regroup`, if installed.
- Writing or resuming a handoff: `do-handoff`, if installed.
- Task list commands and format: `do-todo`, if installed.
