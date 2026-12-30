# Operations

Operating AI agents - delegation, handoffs, result reports, prompt audits, project status check-ins, and skill drift repair.

## Installation

Every skill in this group:

```bash
npx skills add https://github.com/edheltzel/Do-Skills/tree/master/skills/global/operations -g -y
```

See what is in it first, without installing:

```bash
npx skills add https://github.com/edheltzel/Do-Skills/tree/master/skills/global/operations --list
```

One skill by exact name:

```bash
npx skills add edheltzel/Do-Skills --skill=<skill-name>
```

## Skills

| Skill | Description |
|-------|-------------|
| [`do-bitter-pill`](./do-bitter-pill/) | Audits AI instruction sets for over-prompting. |
| [`do-cleanup`](./do-cleanup/) | Tidy a project's working records against what has actually landed, keeping only the last five regroup check-ins per scope and trashing the older ones. |
| [`do-delegation`](./do-delegation/) | Routes independent work through the harness's subagent tool: background execution, role briefs, worktree isolation, and coordinator-managed synthesis. |
| [`do-handoff`](./do-handoff/) | Write a pointer-first session handoff, or resume from a source the user names. |
| [`do-regroup`](./do-regroup/) | Check project status and write the check-in to docs/plans/regroups/, keeping only the last five per scope. |
| [`do-skill-drift`](./do-skill-drift/) | Resolve skill drift that gap sync or gap status reports: tell a stale but untouched copy from a real local edit, restore the stale ones, and route real edits back to their source repo. |
| [`do-tldr`](./do-tldr/) | Report a finished task as its result, not its transcript. |

## See Also

- [Global skills](../README.md)
- [Skill catalog](../../../README.md)
