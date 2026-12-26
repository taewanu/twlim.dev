"use client";

import {
  type PointerEvent,
  type RefObject,
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { vibrateTick } from "@/lib/haptics";
import { prefersReducedMotion } from "@/lib/motion";
import { scrollPercent, scrollPositionForKey } from "@/lib/scroll-percent";
import { cn } from "@/lib/utils";

import { HapticSwitch } from "./HapticSwitch";

const MINOR_STEP = 9;
const MAJOR_CLEARANCE = 4;
const HEADING_OFFSET = 24;
const LIFT = 12;
const LIFT_SIGMA = 22;
const MAJOR_WIDTH = 16;
const MINOR_WIDTH = 7;
const CURRENT_WIDTH = 22;

type Tick = { key: string; pos: number; y: number; major: boolean };
type Section = { pos: number; label: string };
type Layout = { ticks: Tick[]; sections: Section[]; range: number };

function measure(scroller: HTMLElement, railHeight: number): Layout {
  const range = scroller.scrollHeight - scroller.clientHeight;
  if (range <= 0 || railHeight <= 0) {
    return { ticks: [], sections: [], range: 0 };
  }
  const contentTop = scroller.getBoundingClientRect().top - scroller.scrollTop;
  const sections = [...scroller.querySelectorAll("h2")].map((heading) => ({
    pos: Math.min(
      range,
      Math.max(0, heading.getBoundingClientRect().top - contentTop - HEADING_OFFSET),
    ),
    label: heading.textContent ?? "",
  }));
  const majors = sections.map(({ pos }, index) => ({
    key: `section-${index}`,
    pos,
    y: (pos / range) * railHeight,
    major: true,
  }));
  const minors: Tick[] = [];
  for (let y = 0; y <= railHeight; y += MINOR_STEP) {
    if (majors.every((major) => Math.abs(major.y - y) > MAJOR_CLEARANCE)) {
      minors.push({ key: `minor-${y}`, pos: (y / railHeight) * range, y, major: false });
    }
  }
  return { sections, ticks: [...majors, ...minors].toSorted((a, b) => a.pos - b.pos), range };
}

function nearest(ticks: Tick[], key: "pos" | "y", value: number) {
  return ticks.reduce((best, tick) =>
    Math.abs(tick[key] - value) < Math.abs(best[key] - value) ? tick : best,
  );
}

export function SectionScrubber({
  scrollerRef,
  onSnap,
}: {
  scrollerRef: RefObject<HTMLElement | null>;
  onSnap: () => void;
}) {
  const dragging = useRef(false);
  const moved = useRef(false);
  const [layout, setLayout] = useState<Layout>({ ticks: [], sections: [], range: 0 });
  const [pointerY, setPointerY] = useState<number | null>(null);
  const [snapped, setSnapped] = useState<Tick | null>(null);
  const [touch, setTouch] = useState(false);

  const subscribeToScroll = useCallback(
    (notify: () => void) => {
      const scroller = scrollerRef.current;
      scroller?.addEventListener("scroll", notify, { passive: true });
      return () => scroller?.removeEventListener("scroll", notify);
    },
    [scrollerRef],
  );
  const scrollTop = useSyncExternalStore(
    subscribeToScroll,
    () => scrollerRef.current?.scrollTop ?? 0,
    () => 0,
  );

  const measureOnResize = useCallback(
    (rail: HTMLDivElement | null) => {
      const scroller = scrollerRef.current;
      if (!rail || !scroller) {
        return undefined;
      }
      const observer = new ResizeObserver(() => setLayout(measure(scroller, rail.clientHeight)));
      observer.observe(rail);
      observer.observe(scroller);
      for (const child of scroller.children) {
        observer.observe(child);
      }
      return () => observer.disconnect();
    },
    [scrollerRef],
  );

  const { ticks, sections, range } = layout;
  const current = ticks.length > 0 ? nearest(ticks, "pos", scrollTop) : null;
  const sliderMax = Math.min(100, range);
  const progress = scrollPercent(scrollTop, range);

  function track(event: PointerEvent<HTMLDivElement>) {
    const rail = event.currentTarget;
    const scroller = scrollerRef.current;
    if (!event.isPrimary || !scroller || ticks.length === 0) {
      return undefined;
    }
    const y = Math.min(
      rail.clientHeight,
      Math.max(0, event.clientY - rail.getBoundingClientRect().top),
    );
    const next = nearest(ticks, "y", y);
    setPointerY(y);
    if (next !== snapped) {
      setSnapped(next);
      if (dragging.current) {
        onSnap();
        vibrateTick();
      }
    }
    if (dragging.current && moved.current) {
      scroller.scrollTop = next.pos;
    }
    return next;
  }

  function release(event: PointerEvent) {
    if (!event.isPrimary) {
      return;
    }
    dragging.current = false;
    if (event.pointerType !== "mouse") {
      setPointerY(null);
    }
  }

  const section = snapped ? sections.findLastIndex(({ pos }) => pos <= snapped.pos + 1) : -1;

  return (
    <div
      ref={measureOnResize}
      data-swipe-ignore
      className="absolute top-1/2 right-3 h-90 w-10 -translate-y-1/2 cursor-ns-resize touch-none select-none has-[:focus-visible]:rounded-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-muted"
      onPointerEnter={track}
      onPointerMove={(event) => {
        if (event.isPrimary && dragging.current) {
          moved.current = true;
        }
        track(event);
      }}
      onPointerLeave={() => {
        if (!dragging.current) {
          setPointerY(null);
        }
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || ticks.length === 0) {
          return;
        }
        dragging.current = true;
        moved.current = false;
        if (event.pointerType === "mouse") {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        setTouch(event.pointerType !== "mouse");
        track(event);
      }}
      onPointerUp={(event) => {
        if (!dragging.current || !event.isPrimary || event.button !== 0) {
          return;
        }
        const next = track(event);
        if (!moved.current && next) {
          scrollerRef.current?.scrollTo({
            top: next.pos,
            behavior: prefersReducedMotion() ? "instant" : "smooth",
          });
        }
        release(event);
      }}
      onPointerCancel={release}
    >
      {range > 0 && (
        <input
          type="range"
          min={0}
          max={sliderMax}
          value={Math.round((progress / 100) * sliderMax)}
          aria-label="Article scroll position"
          aria-orientation="vertical"
          aria-valuetext={`${progress}%`}
          onKeyDown={(event) => {
            const scroller = scrollerRef.current;
            if (!scroller) {
              return;
            }
            const position = scrollPositionForKey(event.key, scroller.scrollTop, range);
            if (position !== undefined) {
              event.preventDefault();
              scroller.scrollTop = position;
            }
          }}
          onChange={(event) => {
            const scroller = scrollerRef.current;
            if (scroller) {
              scroller.scrollTop = (event.currentTarget.valueAsNumber / sliderMax) * range;
            }
          }}
          className="pointer-events-none sr-only"
        />
      )}
      {ticks.map((tick) => {
        const isCurrent = tick === current;
        const base = tick.major ? MAJOR_WIDTH : MINOR_WIDTH;
        const lift =
          pointerY === null
            ? 0
            : LIFT * Math.exp(-((tick.y - pointerY) ** 2) / (2 * LIFT_SIGMA ** 2));
        let color = tick.major ? "bg-muted" : "bg-underline";
        if (isCurrent || tick.pos < scrollTop) {
          color = "bg-text";
        }
        return (
          <span
            key={tick.key}
            className={cn(
              "pointer-events-none absolute right-0 -translate-y-1/2 rounded-full transition-[width,background-color] duration-100 ease-out",
              isCurrent ? "h-0.5" : "h-tick",
              color,
            )}
            style={{
              top: tick.y,
              width: (isCurrent ? Math.max(base, CURRENT_WIDTH) : base) + lift,
            }}
          />
        );
      })}

      {pointerY !== null && snapped && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute right-full mr-2.5 -translate-y-1/2 rounded-sm bg-bg px-2 py-0.5 text-meta whitespace-nowrap text-text outline outline-underline",
            touch && "mr-3 -translate-y-[calc(50%+--spacing(8))] px-3 py-1.5 text-tip-touch",
          )}
          style={{ top: snapped.y }}
        >
          <span className="mr-2 text-muted tabular-nums">
            {section + 2}/{sections.length + 1}
          </span>
          {section < 0 ? "Intro" : sections[section].label}
        </span>
      )}

      {range > 0 && <HapticSwitch />}
    </div>
  );
}
