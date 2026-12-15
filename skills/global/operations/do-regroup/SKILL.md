---
name: do-regroup
description: >-
  Check project status and write the check-in to docs/plans/regroups/,
  keeping only the last five per scope. Defaults to the current project;
  covers every active project on request. Surfaces work that is active,
  blocked, or stalled, grouped by project, then phase, then task. Triggers
  include "regroup", "regroup all", "regroup everything", "all projects",
  "all open projects", "open projects", "just this project", "only this
  project", "check in", "status report", "status update", "just <project>".
---

# Regroup

A status check-in across the projects in scope. This skill is portable. Do not assume a harness, an agent framework, a ticket prefix, or a runtime. Read the source of truth the user named (a board, issues, notes, a repo, or a todo.txt file). If they did not name one, use the project files in the current workspace plus todo.txt (below) when it exists, and say which sources were read.

Resolve the live directory once, before reading or writing: `docs/plans/regroups/` in the workspace the user named, or the current workspace when they named none. That workspace is the main checkout, never a linked worktree. If the project `AGENTS.md` names another plans directory, the live directory is `<plans>/regroups/` instead. Every read, write, and prune in this run uses that one path.

Read the previous regroup file of the same mode (and, for one project, the same project) in the live directory. Live files live only there: the newest five check-ins per scope. A check-in is the agent file, with its `.human.md` companion when one exists. Older check-ins are not kept. If the live directory has none, look once in the old `regroup/` and `regroup/archive/` directories for a previous file, and say the previous file came from there. The all-projects reply and file say what changed since that file. Do not call other services to fill a gap the named source and the previous file do not already contain. If a fact is not there, say it is not in the source.

## todo.txt

Read only. Never edit `todo.txt` or `done.txt`, and never complete, archive, or reprioritize a task.

- **Files.** In all-projects mode, always start from `$HOME/todo.txt`, ignoring any exported `TODO_FILE` or `TODO_DIR`; use another file only when the user names it. Each open line tagged `@route` with `todo:<path>` points at a project's local list; read that file too, plus its sibling `done.txt`. A route is not a task: never report it as one. A done route means the project is finished or parked: list it under that heading without reading its file. A missing routed file: say so for that project. With tuxedo installed, read each standard list from its folder using absolute paths: `env -C "<dir>" TODO_FILE="<dir>/todo.txt" DONE_FILE="<dir>/done.txt" tuxedo --json lsa`. When the user names a list file that is not `todo.txt`, read that exact file and its sibling `done.txt` directly: tuxedo looks for `todo.txt` in the folder it runs from, so `env -C` into that folder reads the wrong list or none. Otherwise read the lines. Format and routing conventions: the `do-todo` skill, if installed.
- **Projects.** Each route is a project; its local list's tasks belong to it. In the global list, each `+project` tag is a project and a task with two tags appears under both. Untagged global tasks go under "No project". todo.txt has no phases. In one-project mode, read that project's routed list (or, inside the repo, `<repo root>/todo.txt`) plus global tasks tagged with its name.
- **Statuses.** Map each line, first match wins:
  - Starts with `x `: **done**, with its completion date.
  - Names a wait (`@waiting`, or "waiting on ..." in the text), or has a `dep:` whose `id:` task is not confirmed done in the lists read: **blocked** on that wait or task.
  - `t:` date still in the future: **backlogged** until that date.
  - No previous regroup file, or no task there with the same words (ignoring priority, dates, and tags): **not started**. Never stalled on a first run.
  - Same words, but the raw line changed (priority, `due:`, tags): **active**.
  - Otherwise (unchanged since the previous file): **stalled**.
- **Up next.** Priority `(A)`-`(Z)`, then the soonest `due:`. Call out an overdue `due:` in the task's sentence.
- **Last completed.** The newest completion dates across `todo.txt` and `done.txt`.
- **Percent.** todo.txt never states one.

In the regroup file, keep each todo.txt task's raw line so the next regroup can tell what changed.

## GitHub Projects board

Read a board when the user names one or the workspace docs (`AGENTS.md`, `README.md`) name one. Read only: never move cards, edit fields, or close issues.

- **Gather.** Fetch every item, not the 30-item default: `gh project item-list <num> --owner <owner> --format json --limit 1000`, then check `items` length equals `totalCount`; if it is short, raise `--limit` and fetch again. For recent completions, `gh issue list --repo <owner>/<repo> --state closed --json number,title,closedAt --limit 1000`. Use the repo the board tracks (`origin` or the repo the user named). Omit `--repo` only for the current repo with no `upstream` remote. `do-gh-pm`'s Status recipe (`references/Status.md`), if installed, adds the rest of the Gather step, but override its smaller limits. Missing `project` scope: say so and skip the board; do not run `gh auth refresh`.
- **Projects and phases.** The board is the project; its Phase field gives the phases. No Phase field: say so and list tasks under the project.
- **Statuses.** Map each item, first match wins:
  - Done column or closed issue: **done**, with its close date.
  - A blocked label or field, or the item says what it waits on: **blocked**.
  - Backlog column: **backlogged**.
  - Ready or Todo column: **not started**.
  - In Progress: **active** on a first run, or when its column, fields, or issue activity changed since the previous regroup file; otherwise **stalled**.
- **Up next.** Ready items ordered as `do-gh-pm`'s Continue recipe orders them (status, then priority, then dependencies); without it, by the board's Priority field.
- **Percent.** Only a number a board field states. Closed/total issues per phase may go on the phase line, labelled as a count.

In the regroup file, keep each board item's number, column, and fields so the next regroup can tell what changed.

## Modes

Pick the mode from the words in the request. If the request names no mode, run one project.

- **One project** (default). Triggers: "regroup" or "status check-in" with no scope, "just this project", "only this project", "this project", "just <name>", "only <name>". "This project" is the project in the current workspace: its repo root. A name means that project. Run the one-project brief below and skip the full check-in. If the current workspace is not inside a project and no name was given, run all projects and say so.
- **All projects.** Only on explicit scope: "all projects", "all open projects", "open projects", "every project", "everything", "regroup all", "regroup everything". Run the full check-in in the sections from Statuses through The reply.

## Task refs

Every task line in the reply and the file starts with a ref, so the user can hand that task off without searching for it.

- **todo.txt.** `id:<slug>` when the line has an `id:` tag. Otherwise, for an open task, `<list>#<n>`, where `n` is the task's `n` in the `todo` array of the `lsa` read from Files on that list (its position among non-blank lines). A done task without an `id:`, in either file, gets no number: quote its text. `<list>` is the project tag for a repo's local list, `~` for `$HOME/todo.txt`, and the list's absolute path for any other list the user named or when two read lists share a project tag. A `#<n>` ref is valid only until that list changes: say so once in the reply when any appears.
- **GitHub board.** The issue as `#<number>`, or `<owner>/<repo>#<number>` when the board spans repos. A draft item has no number: quote its title.
- **Any other source.** Its own ID when it has one; otherwise the task name in quotes.

## Statuses

Mark every task with one of these:

- **Active.** Work is moving, or the task changed since the previous regroup file.
- **Blocked.** It cannot move until a named wait is resolved. The task line says what it is waiting on.
- **Stalled.** It is still open, it is not blocked on a named wait, and it has not changed since the previous regroup file. If there is no earlier regroup file, do not call anything stalled. Say there is no earlier check-in to compare.
- **Not started.** It exists and nobody has begun it. Say "not started" in those words.
- **Backlogged.** It is recorded and explicitly deferred. Say "backlogged" in those words.
- **Done.** The task line says what was completed.

A project is active only when at least one of its tasks is active. Do not count a project that only has blocked, stalled, not-started, backlogged, or done work.

## Shape

Group by project. Under each project, list its phases. Under each phase, list its tasks. If a project has no phases, say so and list the tasks under the project.
Per project, show the newest file in `docs/plans/handoffs/` (filename date, then mtime) as its resume point, including the one-project brief. Read only, same as the rest of this skill.

Each task shows:

- its ref (Task refs above)
- its name
- its status
- percent complete, only when the source states a number. If it does not, write "percent not stated". Never invent a percent.
- one short sentence: what it is waiting on, what it is doing, or what was completed

## Open decisions

After the project list, add a short section for decisions the previous regroup file left open that this source still does not resolve, each naming the ref of the task it unblocks. One decision at a time in the reply when someone must choose. If the previous file named none, say there is no open decision on record. Do not invent a decision.

## The file

Always write two markdown files with the same stem. The chat reply never replaces them.

Filename: `YYYY-MM-DD-regroup-status-check.md` for the agent version, and `YYYY-MM-DD-regroup-status-check.human.md` for the human version. The date is the date of this request. If the user names a date, use that date. Do not use a later "today" once the request date is known.

The human version follows the GAP plans contract: a diagram or table first, then what changed, what is blocked, and what is next, on one screen. It carries the same projects and status as the agent version and no raw task lines.

Put both files in the live directory resolved above. Create it if it is missing.

Do not overwrite an existing regroup file. Before writing, scan the live directory and the old `regroup/` and `regroup/archive/` directories for the date in the filename, not a later today, and for this scope, across every stem that scope uses: `regroup-status-check` and `regroup-all` for all projects, `regroup-<project-slug>` and any older name for the same project. Take the highest numeric suffix already used (none counts as 1), then write this check-in with the next one (none, then `-2`, then `-3`). Before writing, check both filenames against every scope in the live directory and in the old `regroup/` and `regroup/archive/` directories, not only this scope. If either filename is already taken, step to the next free suffix until both are free everywhere.

After both files are written, keep only the last five check-ins of this scope in the live directory. A check-in is the agent file, with its `.human.md` companion when one exists; an agent file with no companion still counts. Scope comes from the `Scope:` header line when the file has one: `all projects` is one scope, and each project name is its own. A file with no `Scope:` line takes its scope from the filename only when that name matches exactly one scope. `regroup-status-check` and `regroup-all` are all projects. `regroup-<slug>` is that project. A trailing `-<number>` of 2 or more is a run suffix only after the file's own title or `Scope:` line is checked against both readings, the full slug and the slug with the number removed, whether or not this run already knows both projects. A title that names exactly one of them resolves it (`regroup-doskills-2` titled for DoSkills is DoSkills; `regroup-api-2` titled for API-2 is API-2). When the file names neither, or could name both, leave it out of the ranking. A file whose scope is missing stays out of the ranking and is never deleted. Order by the filename date, then the numeric suffix (none, then `-2`, then `-3`).

If the check-in just written falls outside those five because its date is older than them, say so and leave it: do not trash the file this run just wrote. `do-cleanup` ranks it with the rest later. Otherwise, before deleting, search for each older check-in's path and file name in this repo, in `$HOME/todo.txt` and `$HOME/done.txt`, and in every task list this run read and its sibling `done.txt`. Delete an unreferenced one, both files, with `trash`. Leave a referenced one in place and name it: `do-cleanup` retires it once its references are updated. Never delete another scope's files, and never delete a file outside the live directory. Files still sitting in the old `regroup/` or `regroup/archive/` directories stay where they are; this skill does not move them.

The file contains, in this order:

1. A title, the request date, a `Scope:` line (`all projects` or the project name), and the source that was read.
2. Counts of active projects, blocked tasks, and stalled tasks.
3. What changed since the previous regroup file, or a line that there is no earlier file.
4. Every project, then its phases, then its tasks, in the shape above.
5. Decisions still open from the previous file.

## The reply

Count active projects before writing the reply.

- Five or fewer active projects: the reply is the full synopsis, the same substance as the file.
- More than five active projects: the reply lists only the most recently worked-on projects, one or two lines each, and points at the markdown file. Still write the full file.

Lead with the counts, then what changed since the last file. In the short form, still name every blocked task and every stalled task, with its ref, even when their project is not in the brief list.

End the reply with the hand-off list (One-project brief, below) for every project with open work: one bold project line, then its items, numbered straight through the whole reply so each number is unique. A task that belongs to several projects gets one verb and one number, under its first project; the other projects point to that number.

Do not start or change the work. The only files this skill writes are the new regroup file and its human version, and the only files it deletes are unreferenced check-ins of this scope past the last five in the live directory.

## One-project brief

Keep it short and scannable. No phase tree, no counts, no percents. The reply is one header line and one hand-off list:

```
**doskills**: last done `id:regroup-modes` Split regroup modes (2026-11-24)

1. **Do** `id:regroup-ids` (A) Link regroup items to task IDs
2. **Do** `doskills#9` (B) Pages cutover. Overdue: due 2026-11-20
3. **Answer** `doskills#10` Pick the regroup layout. Which layout: A, B or C?
4. **Open** `doskills#12` Tidy do-make-logo references. Stalled
5. **Wait** `doskills#11` do-gh-pm Continue reads regroup. Blocked on `id:regroup-ids`
6. **Later** `id:font-audit` do-make-font licence check. Backlogged until 2026-12-01

Say a number to start it.
```

- **Header.** The project name, then the most recently done task or tasks with ref and date. If the source does not say what finished last, write "last done not in source". Add the resume-point handoff file from Shape when one exists.
- **Hand-off list.** Each open task once, as `<n>. **<Verb>** <ref> (<priority>) <name>`, then a short sentence only when it adds something: overdue, active, stalled, or what it waits on. Each open task gets exactly one verb: the first of these rules that fits it.
  1. **Later.** Backlogged, with the date or reason.
  2. **Answer.** Blocked on a question or decision the user can settle. Write the question after the task name.
  3. **Wait.** Every other blocked task: on another task (`dep:`), on someone other than the user, or on an unstated reason. Name what it waits on, with that task's ref when it has one, or write "reason not in source".
  4. **Do.** Ready, and among the one to three tasks the source explicitly marks as next (a priority, a "next" label, a plan step, an in-progress flag), ranked by priority, then soonest `due:`. Display order alone is not a priority. If the source gives no cue, put "Up next not specified" above the list and use no Do lines.
  5. **Open.** Every other ready task.

  List them in the order Do, Answer, Open, Wait, Later.
- **Close.** End with "Say a number to start it." When the user picks one, that is a new request: this skill still does not start the work. If nothing is open, write "Nothing remaining" and drop the closing line.

If the source does not say what finished last or what comes next, say that instead of guessing.

Still write both files in the live directory, with the same no-overwrite and last-five rule. Filename: `YYYY-MM-DD-regroup-<project-slug>.md` and `YYYY-MM-DD-regroup-<project-slug>.human.md`. The agent version holds a title, the request date, a `Scope:` line with the project name, the source that was read, the header line, the same hand-off list, and each todo.txt task's raw line. The human version holds the header line and the same hand-off list, short, with a table first.
