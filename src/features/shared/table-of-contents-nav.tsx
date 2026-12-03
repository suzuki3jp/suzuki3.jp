"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TableOfContentsItem } from "./table-of-contents";

export function TableOfContentsNav({
  items,
}: {
  items: TableOfContentsItem[];
}) {
  const navRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const headings = items
      .map(({ id }) => document.getElementById(id))
      .filter((heading): heading is HTMLElement => heading !== null);
    const article = navRef.current?.closest("article");
    const page = document.documentElement;
    let frame: number | undefined;

    function updateActiveHeading() {
      frame = undefined;
      const readingOffset = 96;
      const isAtBottom =
        window.scrollY > 0 &&
        Math.ceil(window.scrollY + page.clientHeight) >= page.scrollHeight;

      if (isAtBottom) {
        setActiveId(headings.at(-1)?.id);
        return;
      }

      let currentId: string | undefined;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > readingOffset) {
          break;
        }
        currentId = heading.id;
      }
      setActiveId(currentId);
    }

    function scheduleUpdate() {
      frame ??= requestAnimationFrame(updateActiveHeading);
    }

    const observer = new ResizeObserver(scheduleUpdate);
    if (article) {
      observer.observe(article);
    }
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    scheduleUpdate();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scroll", scheduleUpdate);
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
    };
  }, [items]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !activeId) {
      return;
    }

    const activeLink = nav.querySelector('[aria-current="location"]');
    if (!activeLink) {
      return;
    }

    const observer = new ResizeObserver(() => {
      if (nav.scrollHeight <= nav.clientHeight) {
        return;
      }

      const navTop = nav.getBoundingClientRect().top + nav.clientTop;
      const navBottom = navTop + nav.clientHeight;
      const { top, bottom } = activeLink.getBoundingClientRect();
      if (top < navTop) {
        nav.scrollTop += top - navTop;
      } else if (bottom > navBottom) {
        nav.scrollTop += bottom - navBottom;
      }
    });
    observer.observe(nav);
    return () => observer.disconnect();
  }, [activeId]);

  return (
    <nav
      ref={navRef}
      aria-label="目次"
      className="mb-10 rounded-lg border border-border bg-muted/30 p-3 lg:sticky lg:top-6 lg:col-start-2 lg:row-start-2 lg:mb-0 lg:max-h-[calc(100dvh-3rem)] lg:self-start lg:overflow-y-auto"
    >
      <ol className="space-y-1 text-sm">
        {items.map((item) => (
          <li key={item.id} className={item.depth === 3 ? "pl-4" : undefined}>
            <Link
              href={`#${item.id}`}
              aria-current={activeId === item.id ? "location" : undefined}
              className="wrap-break-word block rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:bg-accent aria-[current=location]:font-medium aria-[current=location]:text-accent-foreground"
            >
              {item.text}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
