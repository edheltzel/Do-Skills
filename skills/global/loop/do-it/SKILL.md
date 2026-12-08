---
name: do-it
description: >-
  LFG runner. Let's go: take an explicit end-to-end ask from request to done
  with no menus. Use when the user invokes do-it, says LFG, or says let's go
  on autonomous end-to-end work. A vague idea runs do-brainstorm when the user
  is present, otherwise do-plan in assumption mode. A feature runs do-plan,
  do-work, do-docs learning mode only when a wrong belief was corrected,
  do-commit cpp, then do-git-pr-babysit. A bug starts at do-debug's fix path.
  An external PR review runs do-git-pr-review. `/do-it commit` stops at a
  local commit. `/do-it land` merges after babysit reports ready. Do NOT use
  for step-by-step review; use `do-plan`, `do-work`, `do-debug`, or
  `do-commit` for those.
---

# LFG

One run, no menus. The user already chose end-to-end. Fire only on an explicit LFG, "let's go", `/do-it`, or an ask to take this all the way. A vague "continue" is not a trigger.

Pass `mode:return-to-caller` to every child. Children return `status: done | blocked | needs-human` plus the artifact path. Do not print their Next blocks. Plain `/do-it` never lands or merges. `/do-it land` is the user's explicit go to merge, and only after babysit reports ready. Do not post review replies; external PR review comments post only when the user's ask named commenting, never on a caller's permission.

## Route

1. **External PR.** A PR URL or number the user is reviewing, or an ask to review a PR. Invoke `do-git-pr-review` with `mode:return-to-caller` and the original user ask. That child owns posting: if the ask named commenting, it runs Post through `do-git-pr-comment` before it returns. Never invoke `do-git-pr-comment` again after it returns. Never edit code. If it returns `blocked` or `needs-human`, stop without posting.
2. **Bug.** A concrete report of failing or wrong behavior. Invoke `do-debug`, if installed, on the fix path (not diagnosis-only). A verified fix is the work source: skip `do-plan` and `do-work`, then run Learnings before Ship. `rethink` or any `needs-human` stops the run.
3. **Vague idea.** A request with no settled behavior, scope, or success test, and no requirements or plan path. When the user is present (interactive), invoke `do-brainstorm`, if installed, with `mode:return-to-caller`. Caller mode suppresses its Next block, so when it returns `done`, invoke `do-plan` yourself with the returned requirements path and `mode:return-to-caller`. Anything but `done` stops. When the user is not present, invoke `do-plan` in assumption mode (`mode:return-to-caller` plus `mode:assumption`) so it writes its stated assumptions into the plan instead of stopping `needs-human`. Either plan path is the work source: continue at Build, do not plan again. A missing `do-brainstorm` in interactive mode stops and names it.
4. **Feature.** A settled change to the product. When the user names a plan path, that path is the work source: hand it straight to `do-work` and do not invoke `do-plan` on it. `do-plan` revises an existing plan in place, so calling it would change the plan the user gave you. Otherwise invoke `do-plan`, if installed, with the request. Missing plan input (`blocked` or `needs-human`, including no requirements to plan from) stops. Do not search `docs/plans/` for a plan you were not given. A plan path assumption mode just wrote is the work source; do not replan over it.
5. **Build.** After the vague-idea route or the feature route returns `done` with a plan path, or when the user named a plan path, invoke `do-work`, if installed, with that plan path. `do-work` owns simplify and review. Anything but `done` stops. A verified bug fix skips this step and goes to Learnings.
6. **Learnings.** After Build returns `done`, or after a verified bug fix, and only when this run corrected a wrong belief (a diagnosis, plan, or fix that was believed and then disproved). Invoke `do-docs` learning mode, if installed, with `mode:return-to-caller`. Its caller return is `done` for either outcome: a saved note, or a justified skip when the code, tests, or docs already carry the reason. The artifact path is present only when a note was written (the solutions path the project's AGENTS.md names, otherwise `docs/solutions/`). Continue to Ship on that `done`. `blocked` or `needs-human` stops. Skip this step when no wrong belief was corrected. A missing `do-docs` does not stop the run; say the learning was not written.
7. **Ship.** This is the single-branch publishing route. If the work is on an explicit stack, stop here and route publishing to `do-gh-stack`; do not run `cpp` against the top layer. Otherwise invoke `do-commit`, if installed. Default is `cpp` (commit, push, PR). `/do-it commit` is a local commit and stops there. Roborev runs when this checkout opted in, by the test `do-commit` owns; findings it cannot clear in three rounds return `needs-human` and stop. Otherwise `do-commit` runs `do-adversarial-review`, plus `do-redteam` for plan or design choices, under the same three-round limit. A `blocked` or `needs-human` result stops. Never pass `land` on this step. After successful `cpp`, invoke `do-git-pr-babysit` with the PR URL and `mode:return-to-caller`; it waits for CI, and for Pullfrog only when this checkout opted in. Plain `/do-it` stops at ready. `/do-it land` continues to Merge.
8. **Merge.** `/do-it land` only, and only after babysit returns `done` (ready). Invoke `do-commit land` with `mode:return-to-caller`, the grant `user-go: do-it land`, the PR URL, and the head SHA babysit cleared. The user typing `/do-it land` is the explicit go, so do-commit merges instead of returning `needs-human`. Anything but `done` stops and reports. Deploy stays out of scope. Plain `/do-it` never reaches this step.

A missing child skill stops the run. Say which one.

If the user stops mid-run, the exit is `/do-handoff`. Do not invent a substitute summary.

## Stop

Stop, say why, and leave nothing newly pushed, when:

- plan input is missing, or planning returns `blocked` (assumption mode writes the gap into the plan and does not stop here)
- debug returns `rethink` or will not fix
- a child returns anything but `done`. Exception: a babysit `blocked` or `needs-human` after `cpp` returned `done` stops and reports; it never unpublishes, closes, or resets the PR or its branch

## Report

Short. What ran, each artifact path, the PR URL when one exists, and why a stop happened. On the external PR route, stop after reporting. Do not offer Post comments and do not invoke `do-git-pr-comment`; posting already happened inside `do-git-pr-review` when the ask named it, and an unauthorized review returns `needs-human` instead of a menu. On `/do-it commit`, Next is `do-commit cp` (publish the local commit). After `/do-it land` merges, report the merged PR and skip the block below. After babysit returns ready on plain `/do-it`, use the block below; otherwise report the stop without offering land.

## Next

End with this block after the report. Run the next skill only when the user picks it.

Next: `do-commit land` - only when the user says go.

Other moves:

1. `do-git-pr-review-triage` - when review comments land, passing the PR URL.
2. Stop - the PR is already open.

Reply with a number, the label, or what you want instead.

Ask with the harness's blocking question tool when it has one, and drop the last line. Otherwise print the block and wait. A pick loads that skill now, in this session.
