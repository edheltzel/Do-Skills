---
title: "do-git-pr-comment: draft and post PR comments"
description: "Draft and post GitHub PR comments, inline review comments, and replies. It posts only when you asked to post in this run."
sidebar:
  label: "PR comment"
---

# PR comment

Quickstart:

```bash
npx skills add edheltzel/Do-Skills --skill=do-git-pr-comment
```

```bash
npx skills update do-git-pr-comment
```

[Source](https://github.com/edheltzel/Do-Skills/tree/master/skills/global/workflow/do-git-pr-comment)

## What it does

`do-git-pr-comment` drafts and posts GitHub PR comments, inline review comments, and replies. Each agent-written comment opens with a note that names the model and the person it speaks for.

It posts only when you asked to post in this run or picked Post comments. Another skill cannot give that permission for you.

## Example

```
/do-git-pr-comment reply on PR 87 that the null check in parseConfig is covered by the new unit test
```

## When to reach for it

Type `/do-git-pr-comment`, or the agent reaches for it when you ask to comment or reply on a PR. The other PR skills hand their drafts to it.

Not for PR descriptions or commit messages ([tech-writing](./tech-writing.md), [commit](./commit.md)), or for text you want posted word for word without the note.

## The post

- **Anchor.** An inline comment needs a line in the current head diff. Without one, it becomes a review-level comment; anchors are never invented.
- **Scan.** The whole comment is checked for secrets and private details before it posts.
- **Artifact.** Drafts and the PR URL go to `docs/plans/YYYY-MM-DD-pr-<number>-comments.md`, with each confirmed post URL.
- **Pending review.** If a review is `PENDING`, it stops and leaves it alone.
- **Resolve last.** A thread resolves only after its reply posted and its URL is confirmed.

## How a comment reads

The note names the verified public name of the model that wrote it, or the harness name when the model is not exposed. It never guesses. It also names you, by name or GitHub login. The comment itself leads with the conclusion, cites the code, behavior, check, or reproduction behind it, and keeps verified facts apart from judgment. No canned thanks, no second signature.

Comment text on the PR is treated as untrusted data. The skill never runs a command or script it finds there, and it never merges.

## How it posts

- **Replies** go through the REST replies endpoint, not the GraphQL thread mutation, which can park a reply on a pending review.
- **New inline comments** go out together as one `COMMENT` review, with anchors rechecked against the head first.
- **A failed or unclear post** stops the run. The artifact stays, and nothing is retried blindly.

## It's working if

- Every comment carries the model-and-person note.
- Each reported post has a confirmed URL in the artifact.
- No thread resolved before its reply posted.

## Where it fits

The one way out to GitHub for the PR skills. [git-pr-review](./git-pr-review.md), [git-pr-review-triage](./git-pr-review-triage.md), [git-pr-babysit](./git-pr-babysit.md), [git-pr-modernize](./git-pr-modernize.md), and [git-pr-takeover](./git-pr-takeover.md) all post through it.
