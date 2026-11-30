import { type ComponentProps, isValidElement, type ReactNode } from "react";
import { mdxComponents } from "@/components/mdx-components";

export interface TableOfContentsItem {
  id: string;
  text: string;
  depth: 2 | 3;
}

export function getTableOfContents(content: string): TableOfContentsItem[] {
  const headings: TableOfContentsItem[] = [];
  const existingIds = new Set<string>();
  const contentWithoutCodeBlocks = content.replace(/```[\s\S]*?```/g, "");
  const headingPattern = /^(#{2,3})\s+(.+?)\s*#*\s*$/gm;

  for (const match of contentWithoutCodeBlocks.matchAll(headingPattern)) {
    const marker = match[1];
    const rawText = match[2];

    if (!(marker && rawText)) {
      continue;
    }

    const text = normalizeHeadingText(rawText);

    if (!text) {
      continue;
    }

    headings.push({
      id: createHeadingId(text, existingIds),
      text,
      depth: marker.length as 2 | 3,
    });
  }

  return headings;
}

export function TableOfContents({ items }: { items: TableOfContentsItem[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Table of contents"
      className="mb-10 rounded-lg border border-border bg-muted/30 px-5 py-4"
    >
      <h2 className="mb-3 font-medium text-muted-foreground text-sm uppercase tracking-wider">
        Contents
      </h2>
      <ol className="space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.id} className={item.depth === 3 ? "pl-4" : undefined}>
            <a
              href={`#${item.id}`}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function createMdxComponentsWithHeadingIds() {
  const headingIds = new Set<string>();

  return {
    ...mdxComponents,
    h2: createHeadingComponent("h2", headingIds),
    h3: createHeadingComponent("h3", headingIds),
  };
}

function createHeadingId(text: string, existingIds = new Set<string>()) {
  const baseId = text
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  const fallbackId = baseId || "section";
  let id = fallbackId;
  let index = 2;

  while (existingIds.has(id)) {
    id = `${fallbackId}-${index}`;
    index += 1;
  }

  existingIds.add(id);
  return id;
}

function createHeadingComponent(Tag: "h2" | "h3", existingIds: Set<string>) {
  return function Heading({ children, ...props }: ComponentProps<typeof Tag>) {
    const id =
      typeof props.id === "string"
        ? props.id
        : createHeadingId(getNodeText(children), existingIds);

    return (
      <Tag {...props} id={id}>
        {children}
      </Tag>
    );
  };
}

function getNodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getNodeText).join("");
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getNodeText(node.props.children);
  }

  return "";
}

function normalizeHeadingText(text: string) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
