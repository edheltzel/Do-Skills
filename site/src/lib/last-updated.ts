import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const repoRoot = resolve(process.cwd(), "..");

export function docLastUpdated(id: string): Date | undefined {
  try {
    const stamp = execFileSync("git", ["log", "-1", "--format=%cI", "--", `docs/${id}.md`], {
      cwd: repoRoot,
      encoding: "utf8",
    }).trim();
    return stamp ? new Date(stamp) : undefined;
  } catch {
    return undefined;
  }
}
