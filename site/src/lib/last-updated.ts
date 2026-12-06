import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const repoRoot = resolve(process.cwd(), "..");

const git = (args: string[]) => execFileSync("git", args, { cwd: repoRoot, encoding: "utf8" }).trim();

export function docLastUpdated(id: string): Date | undefined {
  try {
    if (git(["rev-parse", "--is-shallow-repository"]) !== "false") return undefined;
    const stamp = git(["log", "-1", "--format=%cI", "--", `docs/${id}.md`]);
    return stamp ? new Date(stamp) : undefined;
  } catch {
    return undefined;
  }
}
