#!/usr/bin/env python3
"""Check a PR body against the do-pr-description shape.

usage: check-body.py BODY_FILE --base REF [--head REF] [--visual | --not-visual] [--posted]
"""
import argparse
import fnmatch
import re
import subprocess
import sys

MARKER = "<!-- do-pr-description -->"
SECTIONS = ["TL;DR", "Screenshots", "Files"]
UI_EXT = {
    ".tsx", ".jsx", ".vue", ".svelte", ".astro", ".css", ".scss", ".sass", ".less",
    ".html", ".hbs", ".erb", ".swift", ".xib", ".storyboard", ".kt", ".dart", ".svg",
    ".xaml", ".ejs", ".pug", ".liquid", ".mdx",
}
UI_DIRS = re.compile(r"(^|/)(components?|views?|screens?|pages|ui|styles|themes?|tokens|icons|layouts?|locales?|i18n)/")
FILLER = {
    "update", "updates", "updated", "change", "changes", "changed", "modify", "modifies",
    "modified", "tweak", "tweaks", "tweaked", "misc", "various", "minor", "improve",
    "improves", "improved", "refactor", "cleanup", "wip",
}
FILLER_PHRASES = re.compile(r"\b(to improve|in order to|to better|various|etc\.?|misc|some changes|this pr)\b", re.I)
VERBISH = re.compile(r"^[a-z][a-z-]*(s|ed)$")
VERBS = {"fix", "add", "drop", "move", "split", "wire", "bump", "pin", "keep", "make", "let", "run", "set", "cut", "gate", "skip", "use"}
TAGS = {"img", "br", "details", "summary", "kbd", "sub", "sup", "picture", "source", "video", "a", "b", "i", "em", "strong", "code", "p"}
PRE = re.compile(r"([A-Z][A-Z0-9]+-\d+|stacked on #\d+|(closes|fixes|resolves|refs?) #\d+|https?://)", re.I)


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True, text=True).stdout


def changed(base, head):
    mb = git("merge-base", base, head).strip()
    rows = []
    fields = iter(git("diff", "--name-status", "-z", "-M", f"{mb}..{head}").rstrip("\0").split("\0"))
    for status in fields:
        if not status:
            break
        path = next(fields)
        rows.append((next(fields), path) if status[0] in "RC" else (path, None))
    return rows


def visual(path):
    lower = path.lower()
    return any(lower.endswith(e) for e in UI_EXT) or bool(UI_DIRS.search(lower))


def strip_code(text):
    return re.sub(r"\x60[^\x60]*\x60", "CODE", re.sub(r"\(https?://[^)]*\)|https?://\S+", "URL", text))


def sentences(text):
    flat = " ".join(strip_code(text).split())
    if not flat:
        return []
    return [s for s in re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"'(\[])", flat) if s.strip()]


def cells(line):
    inner = line.strip()
    if inner.startswith("|"):
        inner = inner[1:]
    if inner.endswith("|"):
        inner = inner[:-1]
    return [c.strip() for c in inner.split("|")]


def is_sep(line):
    return bool(re.fullmatch(r"\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?", line.strip()))


def table_has_delimiter(lines, header, width):
    for i, line in enumerate(lines[:-1]):
        if line == header:
            return is_sep(lines[i + 1]) and len(cells(lines[i + 1])) == width
    return False


def matches(token, path):
    if any(ch in token for ch in "*?["):
        pattern = token.replace("**/", "\x00").replace("**", "\x00")
        if fnmatch.fnmatchcase(path, pattern.replace("\x00", "*")):
            return True
        return fnmatch.fnmatchcase(path.rsplit("/", 1)[-1], token)
    return path == token.rstrip("/") or (token.endswith("/") and path.startswith(token))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("body")
    ap.add_argument("--base", required=True)
    ap.add_argument("--head", default="HEAD")
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--visual", action="store_true")
    mode.add_argument("--not-visual", action="store_true")
    ap.add_argument("--posted", action="store_true")
    a = ap.parse_args()

    text = sys.stdin.read() if a.body == "-" else open(a.body, encoding="utf-8").read()
    lines = text.replace("\r\n", "\n").split("\n")
    errors, warnings = [], []

    body_lines = [l for l in lines]
    while body_lines and not body_lines[-1].strip():
        body_lines.pop()
    if not body_lines or body_lines[-1].strip() != MARKER:
        errors.append(f"last line must be {MARKER}")
    else:
        body_lines.pop()

    for i, l in enumerate(body_lines, 1):
        if "<!--" in l:
            errors.append(f"line {i}: template comment left in the body")
        for tag in re.findall(r"<(/?[A-Za-z][^<>]*)>", strip_code(l)):
            name = re.split(r"[\s/>]", tag.lstrip("/"), maxsplit=1)[0].lower()
            if name not in TAGS:
                errors.append(f"line {i}: placeholder <{tag}> left in the body")

    heads = [(i, l) for i, l in enumerate(body_lines) if re.match(r"^#{1,6}\s", l)]
    if not heads or heads[0][1].strip() != "## TL;DR":
        errors.append("the body must open with ## TL;DR")
    pre = [l for l in body_lines[: heads[0][0] if heads else 0] if l.strip()]
    if len(pre) > 1 or any(not PRE.search(l) for l in pre):
        errors.append("only one ticket or 'Stacked on #N' line may come before ## TL;DR")

    sections, order = {}, []
    for n, (i, l) in enumerate(heads):
        m = re.match(r"^(#{1,6})\s+(.*?)\s*$", l)
        assert m is not None
        level, name = len(m.group(1)), m.group(2)
        end = heads[n + 1][0] if n + 1 < len(heads) else len(body_lines)
        if level != 2:
            errors.append(f"heading '{l.strip()}' is not allowed; no other prose sections")
            continue
        if name not in SECTIONS:
            errors.append(f"section '## {name}' is not allowed; no other prose sections")
            continue
        sections[name] = body_lines[i + 1 : end]
        order.append(name)
    known = [s for s in order if s in SECTIONS]
    if known != [s for s in SECTIONS if s in known]:
        errors.append("sections must be in the order TL;DR, Screenshots, Files")
    for need in ("TL;DR", "Files"):
        if need not in sections:
            errors.append(f"missing ## {need}")

    tldr = sections.get("TL;DR", [])
    paras = [p for p in re.split(r"\n\s*\n", "\n".join(tldr)) if p.strip()]
    if not paras:
        errors.append("TL;DR is empty")
    else:
        if any(re.match(r"^\s*([-*+]|\d+\.|\|)", p) for p in paras):
            errors.append("TL;DR holds prose only: no lists or tables")
        first = sentences(paras[0])
        if len(first) != 2:
            errors.append(f"TL;DR must be exactly two sentences (found {len(first)})")
        if len(paras) > 2:
            errors.append("TL;DR allows two sentences plus at most one 'why' sentence")
        if len(paras) == 2 and len(sentences(paras[1])) != 1:
            errors.append("the 'why' line under the TL;DR must be one sentence")
        if re.search(r"\bthis pr\b", " ".join(paras), re.I):
            errors.append("TL;DR: drop 'this PR'")

    try:
        files = changed(a.base, a.head)
    except subprocess.CalledProcessError as e:
        print(f"error: git failed: {e.stderr.strip()}", file=sys.stderr)
        return 2
    ui = [p for p, _ in files if visual(p)]

    shots = sections.get("Screenshots")
    if shots is None:
        if a.visual or (ui and not a.not_visual):
            errors.append("UI files changed but ## Screenshots is missing (" + ", ".join(ui[:4]) + ("…" if len(ui) > 4 else "") + "); pass --not-visual only when none of them renders differently")
    else:
        table = [l for l in shots if l.strip().startswith("|")]
        rest = [l for l in shots if l.strip() and not l.strip().startswith("|")]
        if not table or [c.lower() for c in cells(table[0])] != ["screen / state", "before", "after"]:
            errors.append("Screenshots table header must be | Screen / state | Before | After |")
        elif not table_has_delimiter(shots, table[0], 3):
            errors.append("Screenshots table needs a three-column delimiter directly under its header")
        rows = table[2:]
        if not rows:
            errors.append("Screenshots table has no rows")
        for r in rows:
            c = cells(r)
            if len(c) != 3 or not c[0]:
                errors.append(f"Screenshots row needs a name and two cells: {r.strip()}")
                continue
            before = re.search(r"!\[([^\]]*)\]\(([^)]+)\)", c[1])
            after = re.search(r"!\[([^\]]*)\]\(([^)]+)\)", c[2])
            if before and not before.group(1).startswith("Before:"):
                errors.append(f"Before image alt must start 'Before:': {c[0]}")
            if after and not after.group(1).startswith("After:"):
                errors.append(f"After image alt must start 'After:': {c[0]}")
            if not before and not after:
                errors.append(f"Screenshots row has no image: {c[0]}")
            elif after and not before and "new" not in (c[0] + " " + c[1]).lower():
                errors.append(f"After-only row must be labelled 'new': {c[0]}")
            elif before and not after and len(re.sub(r"[^A-Za-z ]", " ", c[2]).split()) < 3:
                errors.append(f"Before-only row needs one line on why the screen was removed: {c[0]}")
        for l in rest:
            if not re.match(r"^\s*(\*\*(Before|After)[^*]*\*\*|https?://\S+|\./\S+\.(mp4|mov|webm)|Same change on \d+ other screens\.?)\s*$", l):
                errors.append(f"Screenshots holds the table and video lines only: {l.strip()}")
        if not ui and not a.visual:
            warnings.append("## Screenshots present but no UI-looking file changed")

    flines = sections.get("Files", [])
    ftable = [l for l in flines if l.strip().startswith("|")]
    tail = [l for l in flines if l.strip() and not l.strip().startswith("|")]
    if "Files" in sections:
        if not ftable or [c.lower() for c in cells(ftable[0])] != ["file", "what changed"]:
            errors.append("Files table header must be | File | What changed |")
        elif not table_has_delimiter(flines, ftable[0], 2):
            errors.append("Files table needs a two-column delimiter directly under its header")
        tokens = []
        for r in ftable[2:]:
            c = cells(r)
            if len(c) != 2:
                errors.append(f"Files row needs two cells: {r.strip()}")
                continue
            toks = re.findall(r"\x60([^\x60]+)\x60", c[0])
            if not toks:
                errors.append(f"Files row names no path in backticks: {r.strip()}")
            tokens += [(t, r.strip()) for t in toks]
            clause = c[1].strip()
            words = clause.split()
            if not words:
                errors.append(f"Files row has no clause: {r.strip()}")
                continue
            w0 = words[0].lower().strip(",.")
            if w0 in FILLER or FILLER_PHRASES.search(clause):
                errors.append(f"filler clause, say what it does: {clause}")
            elif not (VERBISH.match(w0) or w0 in VERBS):
                warnings.append(f"clause should start with a verb: {clause}")
            if len(words) > 14 or re.search(r"[;]|\.\s+\S", clause):
                errors.append(f"one short clause per row: {clause}")
        all_paths = [p for p, _ in files] + [o for _, o in files if o]
        for t, row in tokens:
            if not any(matches(t, p) for p in all_paths):
                errors.append(f"Files row names a path this diff does not change: {t}")
        for p, old in files:
            hits = [t for t, _ in tokens if matches(t, p) or (old and matches(t, old))]
            if not hits:
                errors.append(f"changed file missing from the Files table: {p}")
            if len(hits) > 1:
                errors.append(f"file listed more than once: {p}")
        if len(tail) > 1 or (tail and not re.match(r"^Start here: \x60[^\x60]+\x60\s*$", tail[0])):
            errors.append("after the Files table only one 'Start here: \x60path\x60' line is allowed")
        elif tail:
            entry = tail[0].split(chr(96))[1]
            if not any(p == entry for p, _ in files):
                errors.append(f"Start here names a file this diff does not change: {entry}")

    if a.posted:
        for ref in re.findall(r"!\[[^\]]*\]\(([^)]+)\)", "\n".join(sections.get("Screenshots", []))):
            if not re.fullmatch(r"https://[^/\s]+/[^\s]+", ref):
                errors.append(f"image must use an uploaded HTTPS URL: {ref}")

    for w in warnings:
        print(f"warning: {w}")
    for e in errors:
        print(f"error: {e}")
    if errors:
        return 1
    print(f"ok: {len(files)} changed files covered, screenshots {'present' if shots is not None else 'not needed'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
