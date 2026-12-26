"use client";

import { Toggle } from "@base-ui/react/toggle";
import { Volume2, VolumeX, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useCallback, useRef } from "react";

import { useDrawer } from "@/hooks/use-drawer";
import { useDrawerDrag } from "@/hooks/use-drawer-drag";
import { useHydrated } from "@/hooks/use-hydrated";
import { usePointerSwipe } from "@/hooks/use-pointer-swipe";
import { usePrefetchArticles } from "@/hooks/use-prefetch-articles";
import { useScrollMemory } from "@/hooks/use-scroll-memory";
import { useSwipeHint } from "@/hooks/use-swipe-hint";
import { useTickSound } from "@/hooks/use-tick-sound";
import { useTrackpadSwipe } from "@/hooks/use-trackpad-swipe";
import { ARTICLE_TITLE_ID, isIndexPage } from "@/lib/article";

import { ArticleBody } from "./ArticleBody";
import { LastReadContext } from "./LastReadDot";
import { SectionScrubber } from "./SectionScrubber";

const PANEL =
  "fixed inset-0 m-auto h-dvh max-h-none w-drawer max-w-full border-0 bg-bg p-0 text-text outline-none transition-[translate] duration-(--duration-drawer) ease-drawer backdrop:bg-transparent data-offscreen:translate-x-[100vw] motion-reduce:transition-none";
const SCROLLER =
  "h-full touch-pan-y touch-pinch-zoom overflow-y-auto overscroll-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const CHROME_BUTTON =
  "flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-code-bg hover:text-text focus-visible:outline-1 focus-visible:outline-muted";
const PREVIEW_TITLE_ID = "article-preview-title";

export function ArticleDrawer({ article, children }: { article: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { drawer, state } = useDrawer();
  const { phase } = state;
  const shown = phase === "opening" || phase === "open";
  const articleHref = isIndexPage(pathname) ? null : pathname;
  const lastRead = shown ? null : state.lastArticle;
  const waiting = state.preview && state.preview.href !== pathname ? state.preview : null;
  const hasPreview = waiting !== null;

  const indexRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rememberScroll = useScrollMemory(scrollerRef, articleHref ?? undefined);
  const sound = useTickSound();
  useSwipeHint(indexRef, articleHref === null);
  usePrefetchArticles(indexRef, hydrated);

  const slidingOut = useRef<AbortController | null>(null);
  const syncDialog = useCallback(
    (dialog: HTMLDialogElement | null) => {
      panelRef.current = dialog;
      if (!dialog || !hydrated) {
        return;
      }
      if (phase === "opening" || phase === "open") {
        slidingOut.current?.abort();
        slidingOut.current = null;
        if (!dialog.matches(":modal")) {
          const shownByServer = dialog.open;
          if (shownByServer) {
            dialog.close();
          } else {
            dialog.setAttribute("data-offscreen", "");
          }
          dialog.showModal();
          void getComputedStyle(dialog).translate;
          if (!hasPreview) {
            scrollerRef.current?.focus({ preventScroll: true });
          }
        }
        dialog.removeAttribute("data-offscreen");
      } else if (phase === "closing") {
        if (!slidingOut.current) {
          const slideOut = new AbortController();
          slidingOut.current = slideOut;
          dialog.setAttribute("data-offscreen", "");
          void Promise.allSettled(
            dialog.getAnimations().map((animation) => animation.finished),
          ).then(() => {
            if (!slideOut.signal.aborted) {
              dialog.close();
              drawer.slidOut();
            }
          });
        }
      } else {
        slidingOut.current?.abort();
        slidingOut.current = null;
        dialog.setAttribute("data-offscreen", "");
        if (dialog.open) {
          dialog.close();
        }
      }
    },
    [phase, hydrated, drawer, hasPreview],
  );

  const drag = useDrawerDrag({ panelRef, indexRef, drawer });
  usePointerSwipe(drag, hydrated);
  useTrackpadSwipe(drag, hydrated);

  return (
    <>
      <div
        ref={indexRef}
        data-open={shown ? "" : undefined}
        className="touch-pan-y touch-pinch-zoom transition-[translate,opacity,filter] duration-(--duration-drawer) ease-drawer [--index-shift:calc(var(--spacing-peek)-(100vw+min(var(--container-xl),100vw))/2)] motion-reduce:transition-none data-open:translate-x-(--index-shift) data-open:opacity-(--index-opacity) data-open:not-data-swipe-arming:blur-(--index-blur)"
      >
        <LastReadContext value={lastRead}>{children}</LastReadContext>
      </div>

      <dialog
        ref={syncDialog}
        open={hydrated ? undefined : shown}
        aria-labelledby={waiting ? PREVIEW_TITLE_ID : ARTICLE_TITLE_ID}
        closedby="any"
        onCancel={(event) => {
          event.preventDefault();
          drawer.requestClose();
        }}
        className={PANEL}
      >
        <div
          key={articleHref ?? "none"}
          ref={scrollerRef}
          onScroll={(event) => {
            if (articleHref) {
              rememberScroll(articleHref, event.currentTarget.scrollTop);
            }
          }}
          tabIndex={-1}
          inert={hasPreview}
          className={SCROLLER}
        >
          {article}
        </div>

        {waiting && (
          <div className="absolute inset-0 overflow-hidden bg-bg">
            <ArticleBody title={waiting.title} titleId={PREVIEW_TITLE_ID} />
          </div>
        )}

        <div className="absolute top-4 right-4 flex gap-1">
          <Toggle
            pressed={sound.enabled}
            onPressedChange={sound.setEnabled}
            aria-label="Section navigation sound"
            className={CHROME_BUTTON}
          >
            {sound.enabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </Toggle>
          <button
            type="button"
            onClick={() => drawer.requestClose()}
            aria-label="Close article"
            className={CHROME_BUTTON}
          >
            <X className="size-4" />
          </button>
        </div>

        {hydrated && articleHref && phase !== "closed" && !waiting && (
          <SectionScrubber
            key={`scrubber:${articleHref}`}
            scrollerRef={scrollerRef}
            onSnap={() => sound.play()}
          />
        )}
      </dialog>
    </>
  );
}
