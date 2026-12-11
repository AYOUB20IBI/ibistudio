import { Fragment, type ReactNode } from "react";
import { safeExternalUrl } from "@/lib/utils";

/**
 * Safe, dependency-free renderer for a small Markdown subset:
 * ## / ### headings, paragraphs, - and 1. lists, > quotes, **bold**, *italic*,
 * `code` and [links](https://…). Output is plain React elements — raw HTML in
 * the source is rendered as text, so stored content can never inject markup.
 */
export function Markdown({ source, className }: { source: string; className?: string }) {
  const blocks = parseBlocks(source);
  return <div className={className}>{blocks.map((b, i) => renderBlock(b, i))}</div>;
}

type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] };

function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;

  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^###\s+(.*)$/))) {
      flush();
      blocks.push({ type: "h3", text: m[1] });
    } else if ((m = line.match(/^#{1,2}\s+(.*)$/))) {
      flush();
      blocks.push({ type: "h2", text: m[1] });
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      flush();
      blocks.push({ type: "quote", text: m[1] });
    } else if ((m = line.match(/^[-*]\s+(.*)$/))) {
      if (para.length) {
        blocks.push({ type: "p", text: para.join(" ") });
        para = [];
      }
      if (!list || list.type !== "ul") {
        if (list) blocks.push(list);
        list = { type: "ul", items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = line.match(/^\d+[.)]\s+(.*)$/))) {
      if (para.length) {
        blocks.push({ type: "p", text: para.join(" ") });
        para = [];
      }
      if (!list || list.type !== "ol") {
        if (list) blocks.push(list);
        list = { type: "ol", items: [] };
      }
      list.items.push(m[1]);
    } else {
      if (list) {
        blocks.push(list);
        list = null;
      }
      para.push(line);
    }
  }
  flush();
  return blocks;
}

function renderBlock(block: Block, key: number): ReactNode {
  switch (block.type) {
    case "h2":
      return <h2 key={key}>{inline(block.text)}</h2>;
    case "h3":
      return <h3 key={key}>{inline(block.text)}</h3>;
    case "quote":
      return <blockquote key={key}>{inline(block.text)}</blockquote>;
    case "ul":
      return (
        <ul key={key}>
          {block.items.map((it, i) => (
            <li key={i}>{inline(it)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol key={key}>
          {block.items.map((it, i) => (
            <li key={i}>{inline(it)}</li>
          ))}
        </ol>
      );
    default:
      return <p key={key}>{inline(block.text)}</p>;
  }
}

const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function inline(text: string): ReactNode {
  const parts = text.split(INLINE);
  return parts.map((part, i) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const href = safeExternalUrl(link[2]);
      return href ? (
        <a key={i} href={href} target="_blank" rel="noopener noreferrer nofollow">
          {link[1]}
        </a>
      ) : (
        <Fragment key={i}>{link[1]}</Fragment>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}
