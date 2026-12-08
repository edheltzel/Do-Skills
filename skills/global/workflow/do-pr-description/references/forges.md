# Forges

All examples assume the body file and images sit in one folder, the body references images as `./name.png`, Run from that folder when using GitHub attachments, and pass `-R <owner>/<repo>` if it is outside the checkout. For post checks, use the authenticated PR page.

## GitHub

Needs a `gh` whose `gh pr create --help` lists `--attach`.

```sh
gh pr create --base <base> --title "<title>" --body-file "$body" \
  --attach './before-cards.png#Before: cards' --attach './after-cards.png#After: cards'
gh pr edit <n> --body-file "$body" --attach ./after-cards.png
gh pr view <n> --json body --jq .body > posted.md
```

`--attach` uploads each file to GitHub's attachment storage and rewrites the matching `![alt](./file)` reference, table cells included, to the uploaded URL. Every upload gets a new URL. Reference every attached file: an unreferenced one is appended to the end of the body. `<img src="./x.png">` is not rewritten, so use Markdown images. When some uploads fail, gh still creates or edits the PR and exits non-zero: rerun `gh pr edit` with the failed files.

On a fork, pass `-R <owner>/<repo>` for the base repo. With an older gh you cannot upgrade, or a token without upload rights, use the `pr-assets` fallback below.

## GitLab

```sh
host=gitlab.com
project=$(printf %s "<group>/<project>" | jq -sRr @uri)
token=$(glab config get token --host "$host")
curl -s --header "PRIVATE-TOKEN: $token" --form "file=@before-cards.png" \
  "https://$host/api/v4/projects/$project/uploads" | jq -r .markdown
```

Each upload returns its own Markdown link under a fresh secret path. Swap it in for the `./` path, then:

```sh
glab mr create --target-branch <base> --title "<title>" --description "$(cat "$body")"
glab mr update <iid> --description "$(cat "$body")"
glab mr view <iid> --output json | jq -r .description > posted.md
```

## Bitbucket Cloud

Bitbucket has no upload API for PR descriptions. Host images on the `pr-assets` branch and link `https://bitbucket.org/<workspace>/<repo>/raw/<pr-assets sha>/<path>`. Open the PR page and check they render for a signed-in viewer; if they do not, ask the user where PR images may live.

```sh
curl -s -u "<email>:$BITBUCKET_API_TOKEN" -H 'Content-Type: application/json' \
  -X POST "https://api.bitbucket.org/2.0/repositories/<workspace>/<repo>/pullrequests" \
  -d "$(jq -n --arg t "<title>" --rawfile d "$body" --arg s "<branch>" --arg b "<base>" \
        '{title:$t, description:$d, source:{branch:{name:$s}}, destination:{branch:{name:$b}}}')"
```

Update with `PUT .../pullrequests/<id>` and `{description}`. Bitbucket Server and Data Center use a different API: ask the user.

## `pr-assets` fallback

```sh
git worktree add --detach .worktrees/pr-assets
cd .worktrees/pr-assets
git ls-remote --exit-code --heads origin refs/heads/pr-assets
# If it exists, run git fetch origin refs/heads/pr-assets, then: git switch --detach FETCH_HEAD
# Only on exit 2 (no branch), run: git switch --orphan pr-assets
# Stop on other failures.
mkdir -p "<pr>/<head-short-sha>"
capture=$(mktemp -d "<pr>/<head-short-sha>/capture.XXXXXXXX")
cp "$shots"/*.png "$capture/"
git add "$capture" && git commit -m "PR <pr> screenshots at <head-short-sha>"
git push origin HEAD:refs/heads/pr-assets && git rev-parse HEAD
```

Link with that commit SHA. GitHub public repo: `https://raw.githubusercontent.com/<owner>/<repo>/<sha>/<path>`. GitHub private repo: `https://github.com/<owner>/<repo>/blob/<sha>/<path>?raw=true`. Remove the worktree afterwards. Only use this when the repo allows an extra branch; otherwise ask.
