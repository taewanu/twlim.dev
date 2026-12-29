"use client";

import type { ReactNode } from "react";

import { drawWhenVisible } from "@/lib/draw-when-visible";

export function Highlight({ children }: { children: ReactNode }) {
  return (
    <mark ref={drawWhenVisible} className="highlight">
      {children}
    </mark>
  );
}
