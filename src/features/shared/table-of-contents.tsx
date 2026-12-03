import { type ComponentProps, isValidElement, type ReactNode } from "react";
import { mdxComponents } from "@/components/mdx-components";
import { cn } from "@/lib/utils";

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
      <Tag {...props} className={cn("scroll-mt-20", props.className)} id={id}>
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
