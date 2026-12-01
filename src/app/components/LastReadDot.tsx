"use client";

import { createContext, use } from "react";

export const LastReadContext = createContext<string | null>(null);

export function LastReadDot({ href }: { href: string }) {
  if (use(LastReadContext) !== href) {
    return null;
  }
  return (
    <span aria-hidden className="absolute top-0 -left-3.5 flex h-lh items-center">
      <span className="size-1.25 rounded-full bg-muted" />
    </span>
  );
}
