export type Tone = "note" | "tip" | "warn" | "stop";
export type StepStatus = "done" | "current" | "todo";
export type Align = "left" | "center" | "right";
export type Cell = string | number;
export type TreeEntry = { name: string; note?: string; children?: TreeEntry[] };

export type DocProps = { id?: string };
export type CalloutProps = { tone?: Tone; title?: string; id?: string };
export type FigureProps = { caption: string; number?: number; id?: string };
export type TableProps = { columns: string[]; rows: Cell[][]; caption?: string; rowHeaders?: boolean; align?: Align[]; id?: string };
export type CodeProps = { code: string; lang?: string; file?: string; highlight?: number[]; id?: string };
export type DiffProps = { patch: string; file?: string; id?: string };
export type TabsProps = { label: string; id?: string };
export type TabProps = { label: string; id?: string };
export type StepsProps = { label: string; id?: string };
export type StepProps = { title: string; status?: StepStatus; id?: string };
export type FileTreeProps = { entries: TreeEntry[]; label: string; id?: string };
export type StatsProps = { label: string; id?: string };
export type StatProps = { label: string; value: Cell; delta?: string };

export type DiffLine = { kind: "add" | "del" | "hunk" | "meta" | "same"; text: string };

export const toneLabel: Record<Tone, string> = { note: "Note", tip: "Tip", warn: "Warning", stop: "Stop" };
export const statusLabel: Record<StepStatus, string> = { done: "Done", current: "Now", todo: "Next" };

export function blockId(kind: string, seed: string): string {
  let h = 0x811c9dc5;
  const s = `${kind}\u0000${seed}`;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `${kind}-${(h >>> 0).toString(36)}`;
}

export function resolveId(kind: string, id: string | undefined, seed: string): string {
  return id ?? blockId(kind, seed);
}

export function codeLines(code: string): string[] {
  return code.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");
}

export function diffLines(patch: string): DiffLine[] {
  let oldLeft = 0;
  let newLeft = 0;
  return codeLines(patch).map((text): DiffLine => {
    if (text.startsWith("\\")) return { kind: "meta", text };
    if (oldLeft > 0 || newLeft > 0) {
      if (text.startsWith("+")) { newLeft--; return { kind: "add", text }; }
      if (text.startsWith("-")) { oldLeft--; return { kind: "del", text }; }
      oldLeft--;
      newLeft--;
      return { kind: "same", text };
    }
    const hunk = text.match(/^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/);
    if (hunk) {
      oldLeft = Number(hunk[1] ?? 1);
      newLeft = Number(hunk[2] ?? 1);
      return { kind: "hunk", text };
    }
    if (text.startsWith("@@")) return { kind: "hunk", text };
    if (/^(diff |index |--- |\+\+\+ )/.test(text)) return { kind: "meta", text };
    if (text.startsWith("+")) return { kind: "add", text };
    if (text.startsWith("-")) return { kind: "del", text };
    return { kind: "same", text };
  });
}

export function blockSeed(...parts: (string | number | undefined)[]): string {
  return parts.map((part) => String(part ?? "").replace(/\s+/g, " ").trim()).join("|");
}

export function duplicateBlockIds(html: string): string[] {
  const counts = new Map<string, number>();
  for (const m of html.matchAll(/\sdata-block-id="([^"]+)"/g)) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1);
  return [...counts].filter(([, n]) => n > 1).map(([id]) => id);
}

export function assertUniqueBlockIds(html: string): void {
  const dupes = duplicateBlockIds(html);
  if (dupes.length) throw new Error(`Duplicate data-block-id: ${dupes.join(", ")}. Add an explicit id to each of these blocks.`);
}

export function treeSeed(entries: TreeEntry[]): string {
  return entries.map((e) => (e.children ? `${e.name}/(${treeSeed(e.children)})` : e.name)).join(",");
}
