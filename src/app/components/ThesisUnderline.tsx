"use client";

import type { ReactNode } from "react";

import { revealThesisUnderline } from "@/lib/thesis-underline";

export function ThesisUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="relative">
      <span ref={revealThesisUnderline}>{children}</span>
    </span>
  );
}
