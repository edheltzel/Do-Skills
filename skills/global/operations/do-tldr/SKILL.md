---
name: do-tldr
description: >-
  Report a finished task as its result, not its transcript. Or tell the user
  what happened since their last message. Read this skill before your final
  report on a task that changed files, made an artifact, or ran a check.
  Examples are a build, a workflow, a background agent, an implement or
  verify run, or a release. Use it also when the user asks what happened
  since their last message, or to catch up on this session. Use it when the
  user says visually, show me visually, walk me through it visually, give
  me some examples, draw it, diagram it, or picture. NOT FOR cross-project
  status (`do-regroup`, if installed) or a file for the next agent
  (`do-handoff`, if installed).
---

A task just finished, or the user asks what happened. Give the result, not the transcript.

Rules:

- When the user asks what happened since their last message, report as [catch-up.md](references/catch-up.md) says. Its reply order and its picture rules replace the rules below on the first line, the last line, and visuals. The other rules still apply. Earlier sessions are out of scope. A file that resumes one is `do-handoff` resume, if installed. A status check across projects is `do-regroup`, if installed.
- Write in plain words, short sentences, active voice: one meaning per word, no idioms. Answer first, then the support, then next steps as questions when something needs the user.
- Fit the length to the task. A small task gets two or three lines. A large task, or one with much output, gets more. The reply is never longer than the result needs.
- Choose the form that the user reads fastest for this result. Use prose for a few outcomes. Use bullets or a table when the user must scan several separate items.
- Start with the result: what the task made or decided.
- Give the outcomes that matter. Keep exact paths, commands, names, and error strings. Link commits, PRs, and files.
- Redact secrets. Replace a token, key, password, or connection string in a command or an error with a placeholder. Never copy it.
- End with what needs the user now, as a question, or "nothing" when the task is done.
- Add one small visual when the result is a new structure that prose would only list. Examples are a tree of files or calls, a flow between parts, or a layout. One new or moved file is a path in prose, not a tree. Build the visual as [visual.md](references/visual.md) says. Add one visual at most. A second visual is transcript again. The same file also routes a picture the user asks for. Words that fire it are visually, show me visually, walk me through it visually, give me some examples, draw it, diagram it, and picture. A small inline tree, diff, or text diagram stays here. An architecture, flow, blueprint, or system diagram goes to `do-diagram-design` if installed, styled as `do-art` if installed styles a technical diagram. A technical object explainer goes to `anatomy` if installed. Generated art or an infographic goes to `do-art` if installed. Asked-for examples are concrete worked examples, and a picture only when it helps. `do-show-me` if installed is for a quick tree or sketch, and only when the user types it. `do-illo` if installed is only when the user says illo.
- Leave out the story of the tool calls. Keep the outcomes. If the task made nothing, say so. Never invent progress.
- Unless asked, never explain what you were about to do, how you reasoned, or why the approach is sound.
- The user sees the diff and the output. Do not repeat them, except the evidence the run's checks require: what ran, and what it showed. Those checks are the verification from `do-work` or `do-it`, if installed, or the checks this run executed.
- This register applies to this reply only. It never becomes the standard register of the session. The reasoning that it leaves out still goes into `do-plan` plans and `do-docs` learnings, if installed.
- When another skill defines its own final output, that format wins. Examples are the `do-commit` Next block, the `do-regroup` hand-off list, and a `do-it` or `do-work` return to its caller. This skill only shapes the prose around that output.
- Write no introduction and no closing words. The summary is the whole reply. Stop.
