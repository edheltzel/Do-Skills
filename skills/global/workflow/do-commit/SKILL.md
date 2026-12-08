---
name: do-commit
description: >-
  Commit local changes as a Conventional Commit. Use when the user says
  commit, push, ship, or open a single-branch PR, or when a do-* hand-off names do-commit
  with a mode (commit, cp, cpp, land). Never pushes unless the mode or the
  user asks. NOT FOR sync, conflicts, or undo (do-git-safe-pr-workflow),
  stacked PRs (do-gh-stack), or review-comment triage (do-git-pr-review-triage).
---

# Commit

Commit all local changes in Conventional Commits form. Never push unless the mode or the user asks.

Read [references/procedure.md](references/procedure.md) and follow it. A "stop" after the commit or after `cpp` means that action is done; continue to Watch or Next. `land` ends after its verify.

## Git workflow routes

Route by what the user wants done, not by the presence of a PR URL. Use explicit mode names when handing work to another skill.

| Ask | Route |
| --- | --- |
| Record changes locally | `do-commit commit` |
| Publish a single branch | `do-commit cp` |
| Open a single-branch PR | `do-commit cpp` → `do-pr-description` → `do-git-pr-babysit` |
| Draft or edit only a PR body | `do-pr-description`; no posting unless asked |
| Watch our open PR | `do-git-pr-babysit`; fixes return through `do-commit cp` |
| Review a PR vs. handle feedback on our PR | `do-git-pr-review` for review; `do-git-pr-review-triage` for existing feedback |
| Sync, resolve conflicts, or recover one branch | `do-git-safe-pr-workflow` |
| Create, sync, or publish dependent PRs | `do-gh-stack`; it owns each layer's base |
| Create or remove a separate checkout | `do-git-worktree` |
| Land | `do-commit land` for one branch; `do-gh-stack` for a named stack or layer. Both need explicit merge approval. |

Publishing does not imply merge approval. When a publishing caller starts babysit itself, use `mode:return-to-caller` so only one watcher starts.

## Modes

Pick the mode from the argument (`/do-commit cpp`, or a caller passing `cpp`) or the user's words. Shorthands are case-insensitive. A passed mode wins over a bare "commit" reading of the same turn.

| Mode | Shorthand | Does |
|------|-----------|------|
| Commit (default) | none, `commit` | Commit. Then Next. |
| Push | `push`, `cp` | Commit, push. Then Watch, or Next when no PR is open. Roborev runs first when this checkout opted in; otherwise adversarial review does. |
| Commit, push, PR | `cpp` | Commit, push, open a PR. Then Watch. Roborev runs first when this checkout opted in; otherwise adversarial review does. |
| Land | `land` | Commit, push, open a PR, land it. No Next. Roborev runs first when this checkout opted in; otherwise adversarial review does. |

- **Commit (default).** Any request that does not ask to push and passes no push mode. Do not push, do not run roborev or adversarial review, and skip gates 4-6 and Step 5.
- **Every other mode** runs the push path: the roborev local review when this checkout opted in, otherwise `do-adversarial-review`, plus `do-redteam` for plan or design choices (see the procedure), then the push, gates 4-6, and Step 5. Nothing leaves the machine until that review passes. `cpp` and `land` then run Step 6. If there is nothing uncommitted, skip the commit and publish existing commits.
- **`land` only on the user's explicit go.** They typed `land` or picked it. `/do-it land` is that go: when `do-it` passes `land` with `mode:return-to-caller` the grant `user-go: do-it land`, the PR URL, and the head SHA babysit cleared, merge that PR at that head only: commit and publish nothing new, and return `needs-human` if the local or remote head differs. Any other caller that passes `land` with `mode:return-to-caller` is not that go: return `status: needs-human` and do not merge.

## Caller

`do-it`, `do-work`, and `do-debug` may call this with a mode. `mode:return-to-caller` (used by `do-it` and `do-work`) skips Next. Return `status: done | blocked | needs-human` plus the artifact: the PR URL if this run opened or reused one, otherwise the commit SHA.

- `done` - the mode finished (push path: Gate 6 passed).
- `needs-human` - review findings still failing after three fix rounds, `land` without an explicit go (a `do-it` grant of `user-go: do-it land` counts as that go), or `gh pr merge` refused (protected branch, missing approval).
- `blocked` - no feature branch, roborev opted in but unavailable, `do-adversarial-review` or `do-pr-description` not installed when it is needed, or push/PR failed.

## Watch

After `cp` or `cpp` passes Gate 6 and a PR is open for the branch, invoke `do-git-pr-babysit`, if installed, with the PR URL. The push or PR ask already includes the watch, so do not offer it as a menu. Babysit waits for CI, and for Pullfrog only when this checkout opted in, and routes any fix back here as `do-commit cp`, which runs roborev again before the push when roborev is opted in. Its own Next block ends the run. With `mode:return-to-caller`, skip this step: the caller starts the watch.

## Related skills

- Writing the PR body: `do-pr-description`, required for `cpp` and `land`.
- Watching the PR through CI, and through roborev and Pullfrog when this checkout opted in: `do-git-pr-babysit`, if installed.
- Review comments on the PR: `do-git-pr-review-triage`, if installed.
- Syncing, conflicts, undo, or merging after the commit: `do-git-safe-pr-workflow`, if installed.
- Work that should land as dependent PRs: `do-gh-stack`, if installed.

## Next

End with this block, except where Watch hands off. Run the next skill only when the user picks it. When a caller started this run (`mode:return-to-caller`, used by `do-it` and `do-work`), skip the block and return `status: done | blocked | needs-human` plus the artifact path.

Offer the block for the mode that just finished, and only after that mode's gates passed. A blocked or needs-human push does not get the push-path block.

**Commit:**

Next: `do-commit cp` - push this commit, passing `<commit SHA>`.

Other moves:

1. `do-commit cpp` - also open a PR.
2. Stop - the commit is already saved.

**cp with no PR** (after the push is verified):

Next: Stop - the push is verified.

Other moves:

1. `do-commit cpp` - open a PR for this branch, then watch it.

**cp or cpp with a PR:** no block here. Watch runs `do-git-pr-babysit`, and its Next block ends the run.

**land:** no block.

A pick of `do-commit` with a mode continues in this skill with that mode. `land` still needs the user's go in that pick.

Reply with a number, the label, or what you want instead.

Ask with the harness's blocking question tool when it has one, and drop the last line. Otherwise print the block and wait. A pick loads that skill now, in this session.
