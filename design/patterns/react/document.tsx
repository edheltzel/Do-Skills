import type { ReactNode } from "react";
import {
  blockSeed, codeLines, diffLines, resolveId, statusLabel, toneLabel, treeSeed,
  type CalloutProps, type CodeProps, type DiffProps, type DocProps, type FigureProps, type FileTreeProps,
  type StatProps, type StatsProps, type StepProps, type StepsProps, type TableProps, type TabProps, type TabsProps, type TreeEntry,
} from "../document";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "poncho-tabs": { class?: string; id?: string; "data-block-id"?: string; "data-block"?: string; "data-label"?: string; children?: ReactNode };
    }
  }
}

type Kids = { children?: ReactNode };

export function Doc({ id, children }: DocProps & Kids) {
  return <article className="doc" id={id}>{children}</article>;
}

export function Callout({ tone = "note", title, id, children }: CalloutProps & Kids) {
  const bid = resolveId("callout", id, blockSeed(tone, title));
  return (
    <div className="doc-callout" id={bid} data-block-id={bid} data-block="callout" data-tone={tone} role="note">
      <p className="doc-callout__head"><span className="doc-callout__tone">{toneLabel[tone]}</span>{title ? <span className="doc-callout__title">{title}</span> : null}</p>
      <div className="doc-callout__body">{children}</div>
    </div>
  );
}

export function Figure({ caption, number, id, children }: FigureProps & Kids) {
  const bid = resolveId("figure", id, caption);
  return (
    <figure className="doc-figure" id={bid} data-block-id={bid} data-block="figure" style={number ? { counterSet: `figure ${number}` } : undefined}>
      <div className="doc-figure__body">{children}</div>
      <figcaption><span className="doc-figure__n">{number ? `Figure ${number}` : null}</span>{caption}</figcaption>
    </figure>
  );
}

export function Table({ columns, rows, caption, rowHeaders = false, align, id }: TableProps) {
  const bid = resolveId("table", id, caption ?? columns.join("|"));
  const cls = (j: number) => (align?.[j] && align[j] !== "left" ? `is-${align[j]}` : undefined);
  return (
    <div className="doc-table" id={bid} data-block-id={bid} data-block="table" role="region" tabIndex={0} aria-label={caption ?? `Table: ${columns.join(", ")}`}>
      <table className="table">
        {caption ? <caption>{caption}</caption> : null}
        <thead><tr>{columns.map((c, j) => <th key={j} scope="col" className={cls(j)}>{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>{row.map((cell, j) => (rowHeaders && j === 0 ? <th key={j} scope="row" className={cls(j)}>{cell}</th> : <td key={j} className={cls(j)}>{cell}</td>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CodeHead({ file, lang }: { file?: string; lang?: string }) {
  if (!file && !lang) return null;
  return <figcaption className="doc-code__head"><span className="doc-code__file">{file ?? ""}</span><span className="doc-code__lang">{lang ?? ""}</span></figcaption>;
}

export function Code({ code, lang, file, highlight = [], id }: CodeProps) {
  const bid = resolveId("code", id, `${file ?? ""}|${code}`);
  const marks = new Set(highlight);
  return (
    <figure className="doc-code" id={bid} data-block-id={bid} data-block="code">
      <CodeHead file={file} lang={lang} />
      <pre className="doc-code__pre" tabIndex={0}><code>{codeLines(code).map((line, i) => (marks.has(i + 1) ? <mark key={i} className="doc-code__line">{`${line}\n`}</mark> : <span key={i} className="doc-code__line">{`${line}\n`}</span>))}</code></pre>
    </figure>
  );
}

export function Diff({ patch, file, id }: DiffProps) {
  const bid = resolveId("diff", id, `${file ?? ""}|${patch}`);
  return (
    <figure className="doc-code doc-diff" id={bid} data-block-id={bid} data-block="diff">
      <CodeHead file={file} lang="diff" />
      <pre className="doc-code__pre" tabIndex={0}><code>{diffLines(patch).map((line, i) => (line.kind === "add" ? <ins key={i} className="doc-code__line" data-kind="add">{`${line.text}\n`}</ins> : line.kind === "del" ? <del key={i} className="doc-code__line" data-kind="del">{`${line.text}\n`}</del> : <span key={i} className="doc-code__line" data-kind={line.kind}>{`${line.text}\n`}</span>))}</code></pre>
    </figure>
  );
}

export function Tabs({ label, id, children }: TabsProps & Kids) {
  const bid = resolveId("tabs", id, label);
  return (
    <poncho-tabs class="doc-tabs" id={bid} data-block-id={bid} data-block="tabs" data-label={label}>
      <p className="doc-tabs__label">{label}</p>
      {children}
    </poncho-tabs>
  );
}

export function Tab({ label, id, children }: TabProps & Kids) {
  const bid = resolveId("tab", id, label);
  return (
    <section className="doc-tab" id={bid} data-block-id={bid} data-block="tab" aria-labelledby={`${bid}-label`}>
      <p className="doc-tab__label" id={`${bid}-label`}>{label}</p>
      <div className="doc-tab__body">{children}</div>
    </section>
  );
}

export function Steps({ label, id, children }: StepsProps & Kids) {
  const bid = resolveId("steps", id, label);
  return <ol className="doc-steps" id={bid} data-block-id={bid} data-block="steps" aria-label={label}>{children}</ol>;
}

export function Step({ title, status, id, children }: StepProps & Kids) {
  const bid = resolveId("step", id, title);
  return (
    <li className="doc-step" id={bid} data-block-id={bid} data-block="step" data-status={status}>
      <p className="doc-step__title"><span className="doc-step__name">{title}</span>{status ? <span className="doc-step__status">{statusLabel[status]}</span> : null}</p>
      <div className="doc-step__body">{children}</div>
    </li>
  );
}

function TreeList({ entries }: { entries: TreeEntry[] }) {
  return (
    <ul className="doc-tree__list">
      {entries.map((entry, i) => (
        <li key={i}>
          <span className="doc-tree__name" data-kind={entry.children ? "dir" : "file"}>{entry.name}</span>
          {entry.note ? <span className="doc-tree__note">{entry.note}</span> : null}
          {entry.children?.length ? <TreeList entries={entry.children} /> : null}
        </li>
      ))}
    </ul>
  );
}

export function FileTree({ entries, label, id }: FileTreeProps) {
  const bid = resolveId("tree", id, `${label}|${treeSeed(entries)}`);
  return (
    <div className="doc-tree" id={bid} data-block-id={bid} data-block="tree" role="group" aria-label={label}>
      <TreeList entries={entries} />
    </div>
  );
}

export function Stats({ label, id, children }: StatsProps & Kids) {
  const bid = resolveId("stats", id, label);
  return (
    <div className="doc-stats" id={bid} data-block-id={bid} data-block="stats" role="group" aria-label={label}>
      <dl className="doc-stats__list">{children}</dl>
    </div>
  );
}

export function Stat({ label, value, delta }: StatProps) {
  return (
    <div className="doc-stat">
      <dt>{label}</dt>
      <dd className="doc-stat__value">{value}</dd>
      {delta ? <dd className="doc-stat__delta">{delta}</dd> : null}
    </div>
  );
}
