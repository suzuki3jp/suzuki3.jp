import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { TableOfContentsItem } from "./table-of-contents";
import { TableOfContentsNav } from "./table-of-contents-nav";

interface Props {
  header: ReactNode;
  items: TableOfContentsItem[];
  children: ReactNode;
}

export function ArticleLayout({ header, items, children }: Props) {
  return (
    <article
      className={cn(
        "mx-auto max-w-3xl px-6 pt-16 md:pt-24",
        items.length > 0 &&
          "lg:grid lg:max-w-[66rem] lg:grid-cols-[minmax(0,1fr)_15rem] lg:grid-rows-[auto_1fr] lg:gap-x-12",
      )}
    >
      <div className="min-w-0">{header}</div>
      {items.length > 0 && <TableOfContentsNav items={items} />}
      <div className="prose prose-neutral dark:prose-invert min-w-0 max-w-none pb-16 md:pb-24 lg:col-start-1 lg:row-start-2">
        {children}
      </div>
    </article>
  );
}
