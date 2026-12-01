"use client";

import { Toggle } from "@base-ui/react/toggle";
import { Volume2, VolumeX, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useCallback, useRef, useState } from "react";

import { useDrawerDrag } from "@/hooks/use-drawer-drag";
import { useHydrated } from "@/hooks/use-hydrated";
import { usePointerSwipe } from "@/hooks/use-pointer-swipe";
import { usePrefetchArticles } from "@/hooks/use-prefetch-articles";
import { useScrollMemory } from "@/hooks/use-scroll-memory";
import { markSwipeLearned, useSwipeHint } from "@/hooks/use-swipe-hint";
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

function isBehind(pathname: string) {
  if (typeof navigation === "undefined" || !navigation.currentEntry) {
    return false;
  }
  const behind = navigation.entries()[navigation.currentEntry.index - 1];
  return behind?.url ? new URL(behind.url).pathname === pathname : false;
}

export function ArticleDrawer({ article, children }: { article: ReactNode; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const onIndex = isIndexPage(pathname);
  const [route, setRoute] = useState({
    pathname,
    index: onIndex ? pathname : "/",
    lastArticle: onIndex ? null : pathname,
    slotArticle: onIndex ? null : pathname,
  });
  const [open, setOpen] = useState(!onIndex);
  if (route.pathname !== pathname) {
    setRoute({
      pathname,
      index: onIndex ? pathname : route.index,
      lastArticle: onIndex ? route.lastArticle : pathname,
      slotArticle: onIndex ? route.slotArticle : pathname,
    });
    setOpen(!onIndex);
  }
  const loading = useRef<string | null>(null);
  const beforeSwipe = useRef<string | null>(null);
  const dropPreview = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastRead = open ? null : route.lastArticle;
  const [preview, setPreview] = useState<{ href: string; title: string } | null>(null);
  if (preview && preview.href === route.slotArticle) {
    setPreview(null);
  }
  const waiting = preview && preview.href !== route.slotArticle ? preview : null;

  const indexRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rememberScroll = useScrollMemory(scrollerRef, route.slotArticle ?? undefined);
  const sound = useTickSound();
  useSwipeHint(indexRef, onIndex);
  usePrefetchArticles(indexRef, hydrated);

  const slidingOut = useRef<AbortController | null>(null);
  const syncDialog = useCallback(
    (dialog: HTMLDialogElement | null) => {
      panelRef.current = dialog;
      if (!dialog || !hydrated) {
        return;
      }
      if (open) {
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
          scrollerRef.current?.focus({ preventScroll: true });
        }
        dialog.removeAttribute("data-offscreen");
      } else if (dialog.open && !slidingOut.current) {
        const slideOut = new AbortController();
        slidingOut.current = slideOut;
        dialog.setAttribute("data-offscreen", "");
        void Promise.allSettled(dialog.getAnimations().map((animation) => animation.finished)).then(
          () => {
            if (!slideOut.signal.aborted) {
              slidingOut.current = null;
              dialog.close();
            }
          },
        );
      }
    },
    [open, hydrated],
  );

  function goToIndex() {
    if (isBehind(route.index)) {
      router.back();
    } else {
      router.push(route.index, { scroll: false });
    }
  }

  const targetOf = (row: HTMLElement | null) => row?.dataset.swipeArticle ?? route.lastArticle;

  function close() {
    setOpen(false);
    goToIndex();
  }

  const drag = useDrawerDrag({
    open,
    panelRef,
    indexRef,
    setOpen,
    canOpen: (row) => targetOf(row) !== null,
    onOpenStart: (row) => {
      clearTimeout(dropPreview.current);
      beforeSwipe.current = route.lastArticle;
      const href = targetOf(row);
      if (!href || href === route.slotArticle) {
        return setPreview(null);
      }
      loading.current = href;
      setPreview({ href, title: row?.querySelector("a")?.textContent ?? "" });
      router.push(href, { scroll: false });
    },
    onCommit: (closing, row) => {
      if (closing) {
        return goToIndex();
      }
      markSwipeLearned();
      const href = targetOf(row);
      if (href === loading.current) {
        loading.current = null;
      } else if (href) {
        router.push(href, { scroll: false });
      }
    },
    onSpringBack: (ms) => {
      const href = loading.current;
      if (!href) {
        return;
      }
      loading.current = null;
      setRoute((current) => ({ ...current, lastArticle: beforeSwipe.current }));
      if (pathname === href) {
        router.back();
      } else {
        router.replace(route.index, { scroll: false });
      }
      dropPreview.current = setTimeout(() => setPreview(null), ms);
    },
  });
  usePointerSwipe(drag, hydrated);
  useTrackpadSwipe(drag, hydrated);

  return (
    <>
      <div
        ref={indexRef}
        data-open={open ? "" : undefined}
        className="touch-pan-y touch-pinch-zoom transition-[translate,opacity,filter] duration-(--duration-drawer) ease-drawer [--index-shift:calc(var(--spacing-peek)-(100vw+min(var(--container-xl),100vw))/2)] motion-reduce:transition-none data-open:translate-x-(--index-shift) data-open:opacity-(--index-opacity) data-open:not-data-swipe-arming:blur-(--index-blur)"
      >
        <LastReadContext value={lastRead}>{children}</LastReadContext>
      </div>

      <dialog
        ref={syncDialog}
        open={hydrated ? undefined : open}
        aria-labelledby={ARTICLE_TITLE_ID}
        closedby="any"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        className={PANEL}
      >
        <div
          key={route.slotArticle ?? "none"}
          ref={scrollerRef}
          onScroll={(event) => {
            if (route.slotArticle) {
              rememberScroll(route.slotArticle, event.currentTarget.scrollTop);
            }
          }}
          tabIndex={-1}
          className={SCROLLER}
        >
          {article}
        </div>

        {waiting && (
          <div className="absolute inset-0 overflow-hidden bg-bg">
            <ArticleBody title={waiting.title} titleId={null} />
          </div>
        )}

        <div className="absolute top-4 right-4 flex gap-1">
          <Toggle
            pressed={sound.enabled}
            onPressedChange={sound.setEnabled}
            aria-label="Scrubber sound"
            className={CHROME_BUTTON}
          >
            {sound.enabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </Toggle>
          <button type="button" onClick={close} aria-label="Close" className={CHROME_BUTTON}>
            <X className="size-4" />
          </button>
        </div>

        {hydrated && route.slotArticle && !waiting && (
          <SectionScrubber
            key={`scrubber:${route.slotArticle}`}
            scrollerRef={scrollerRef}
            onSnap={() => sound.play()}
          />
        )}
      </dialog>
    </>
  );
}
