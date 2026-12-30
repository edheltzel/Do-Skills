---
name: do-work
description: >-
  Execute a named plan, or the accepted list from a PR feedback file, unit by
  unit in the current checkout. Use when implementing from a plan or spec path,
  when triage hands over accepted review items, or when do-it needs the build.
  NOT FOR open-ended bugs (do-debug), shaping the plan (do-plan), or committing
  (do-commit).
---

# Work

Finish the named work in the checkout you are already in. A unit is one
Implementation Unit from the plan, or one accepted item from the feedback file.

Done when every in-scope unit is implemented and verified, the UI check has
passed or been skipped on purpose, simplify and review have run on the lane
that fits the diff or been skipped on purpose, accepted findings are applied
and re-verified, and the run either returns to its caller or offers the Next
block.

## Stay here

Work in the current checkout. Do not create a branch, add a worktree, run a
unit-workspace script, commit, push, or open a PR.
Commits happen only when the user picks `do-commit`.
Git changes go through do-commit.

Edit only files the unit owns. Leave other dirty files alone. If a unit needs
a file that already has unrelated edits, stop that unit and return
`status: blocked` with the path. Do not stash, reset, or include that file.

A project `AGENTS.md` may override artifact locations. Use that, then the
defaults below.

## Input

1. A plan path. Default name: `docs/plans/YYYY-MM-DD-<topic>-plan.md`. Units are
   the `### U1. <name>` packets under `## Implementation Units`. Each packet's
   `Change:` is the work, `Files:` lists the only paths that unit may create or
   edit, `Done when:` is the bar, `Verify:` is the check, and `Depends on:`
   names earlier units only.
2. A PR feedback file. Default name:
   `docs/plans/YYYY-MM-DD-pr-<number>-feedback.md`. Each `###` item under
   `## Accepted` is one unit, and its `Change:` is the work. `Reply:` lines and
   everything under `## Held` are not units.
3. `mode:return-to-caller` plus a path, from `do-it`. Strip the token. It
   changes only how the run ends.

A plan with no Implementation Units, or with a blocking question still open,
is not executable. Return `status: needs-human` and name `do-plan`, if
installed. Do not invent units. A feedback file with no `## Accepted` list is
the same: return `status: needs-human` and name `do-git-pr-review-triage`, if
installed.

When a Muse handoff for the plan exists (`agent-handoff.json` beside `plan.md` or `plan.mdx`; for any other name, the file name without its extension plus `.agent-handoff.json`), compare its `approvalDigest` with `shasum -a 256 <plan>` before the first edit. When they differ, the plan changed after it was approved: return `status: needs-human` and say so, unless the user already told you to build it as it is.

Before editing, read a unit's `Change:`, `Files:`, `Done when:` (plans), and
`Verify:`. Run units in listed order, one at a time. A unit may touch only its
`Files:` list. A feedback item without `Files:` may touch only the file it
names.

## Each unit

1. Implement that unit only. Match patterns already in the files it owns. A
   settled decision in the plan stays settled. Remove code from approaches
   that did not pan out before calling the unit done.
2. Verify before the next unit. Run the unit's `Verify:` checks; for feedback,
   run the narrowest tests that cover the changed behavior. Run the app or
   command when the behavior is observable that way. A failure stops the unit.
   Fix it or return `status: blocked` with the command and failure. Do not
   weaken a test to go green.
3. UI a person can see: drive the page with `chrome-devtools-axi`, if
   installed. If it is not installed, say so and record what you could not see.

A unit is done when its checks pass and its requirements show up in the diff.

## Before ship

When the diff touches UI, run `do-ui-review` with `mode:return-to-caller`
before the run can count as done. A UI file is one a person sees rendered:
markup, style, or view code (`.html`, `.css`, `.scss`, `.vue`, `.svelte`,
`.astro`, `.tsx`, `.jsx`), or a file under a `components`, `pages`, `views`,
or `templates` directory. Tests, docs, config, and generated files do not
count. Read the diff's paths; do not guess from the plan.

`do-ui-review` drives a real browser: it captures each changed screen and
probes it. `Ready to ship: no`, or any blocking finding, returns
`status: blocked` with that finding. Apply a concrete fix inside the unit's
owned files, re-run the check, and review again. A finding that needs a
product decision returns `status: needs-human`. If `do-ui-review` is not
installed, name the skip and record that the screens were not seen. Do not
invent a browser check, and do not treat `do-behavioral-testing` as one: that
skill writes tests, it does not open a browser. A later simplify or review
fix invalidates this result when it can change what a reviewed screen renders,
including a hook, helper, or other file a UI file imports. Keep the result
only when the later edits leave that reviewed behavior unchanged. Run the
browser check again on the final diff, after those fixes and before returning
`done`. A skip stays a skip only when no later fix can change rendered behavior.

## After the last unit

Skip both passes when the diff is docs-only, or about ten lines of mechanical
change (format, rename, lockfile, generated file). Name the skip and why.

Count changed lines across the same files the adversarial review will read
(added plus deleted). Start with `git diff --numstat` against the review
base. That omits untracked files, so add the line count of every untracked
text file in that same scope with `git diff --numstat --no-index -- /dev/null <path>`.
That counts an unterminated last line the same way tracked lines are counted.
Do not stage them: `git add -N` writes intent-to-add into the index, so it is
not a way to leave the index untouched. Under about 30 changed lines, skip
`do-simplify` and run one adversarial round: load
`do-adversarial-review` once with `mode:return-to-caller`, then apply and
re-verify as in steps 3 and 4. Do not repeat review unless that round leaves
a material finding unresolved. Name the lane.

Otherwise, as caller:

1. Load `do-simplify`, if installed, with `mode:return-to-caller`. It reports
   and applies. If it is missing, do a short pass for duplicate or dead code
   in the diff and say you did.
2. Load `do-adversarial-review`, if installed, with `mode:return-to-caller`.
   It reports and does not edit. Follow its `references/review-loop.md` for
   scoped rounds, the ledger, verification, and stop conditions. The caller
   owns the loop; the reviewer does not start another. If the skill is missing,
   return `status: blocked`; a self-review is not that skill.
3. Apply accepted findings within the unit's owned files. Interactive: ask which
   findings to apply, with the harness's blocking question tool when it has
   one. `mode:return-to-caller`: apply a finding that names a concrete fix and
   does not need a product decision. A finding that needs a decision returns
   `status: needs-human` with that finding. Do not guess.
4. Re-run verification from the units touched and repeat review when the loop
   requires it. Report an incomplete review as `blocked`, not approved. On the
   small-diff lane this step runs once, and again only for a material finding
   still unresolved.

`mode:return-to-caller` then returns `status: done | blocked | needs-human`
plus the plan or feedback path, and stops. Do not rename those status words.
`done` means the units are verified, the UI check passed or was explicitly
skipped, and the review loop is complete or explicitly skipped under the rules
above. An incomplete review returns `blocked`; a decision returns
`needs-human`. Do not offer a commit as though review passed.

## Next

End with this block. Run the next skill only when the user picks it. When a caller started this run (`mode:return-to-caller`, used by `do-it` and `do-work`), skip the block and return `status: done | blocked | needs-human` plus the artifact path.

Next: `do-commit` - local commit of the verified change, passing the plan or feedback path.

Other moves:
1. `do-commit cpp` - commit, push, and open a PR when the change should leave the machine.
2. `do-behavioral-testing` - the change lacks tests, if installed.
3. Review in Muse - annotate or approve the plan or feedback file first. (Only when that artifact is a `.md` or `.mdx` file and the `do-muse` skill is installed.)
4. Stop - the change is already in the checkout.

Reply with a number, the label, or what you want instead.

Ask with the harness's blocking question tool when it has one, and drop the last line. Otherwise print the block and wait. A pick loads that skill now, in this session.

Review in Muse: load the `do-muse` skill and run its `muse open <absolute path> --json`. It opens the file in the browser, saves comments in the same file, and waits for the user. When the shell limits how long a command runs, add `--timeout <seconds>`. The result is `{events, timedOut, nextSequence}`. One result can hold several events, and they are not sent again, so handle all of them before you wait again. After an approval, stop waiting:

- `timedOut: true`, exit code 1: the user is not finished. Continue with `muse watch <absolute path> --json`, with the same timeout.
- An event with `type: chat.message`: answer with `muse say <absolute path> --message "<text>"`. When the result holds no `review.completed` event, wait again with `muse watch`.
- A `review.completed` event: act on its `outcome`.
  - `approved` or `approved_with_notes`: read the notes, leave the file unchanged, and offer the Next rung. The file changed after approval when `shasum -a 256 <absolute path>` differs from `approvalDigest` in the handoff file. Then ask for approval again.
  - `changes_requested`: handle every item, answer each with `muse reply` or `muse resolve`, run `muse report <absolute path> <sequence> done`, then wait again with `muse watch`.
  - No `outcome`: the user finished without approving. Show the block again.

Muse keeps comments in a YAML block at the end of the file. Leave that block there. Approval also writes two handoff files, named in `handoff`. Do not commit them.
