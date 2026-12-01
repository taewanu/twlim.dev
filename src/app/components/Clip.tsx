"use client";

import { useEffect, useRef } from "react";

import { prefersReducedMotion } from "@/lib/motion";

// Loops like a GIF while on screen, but holds still for reduced motion and pauses on tap.
export function Clip({
  src,
  poster,
  caption,
  width = 390,
  height = 844,
}: {
  src: string;
  poster: string;
  caption: string;
  width?: number;
  height?: number;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const pausedByReader = useRef(false);
  const size = height > width * 1.5 ? "w-[240px]" : "w-full";

  // A closed article panel stays mounted, so its clips would otherwise keep playing out of sight.
  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion()) {
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) {
        video.pause();
      } else if (!pausedByReader.current) {
        video.play().catch(() => {});
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) {
      return;
    }
    pausedByReader.current = !video.paused;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  return (
    <figure className="my-6">
      <button
        type="button"
        onClick={toggle}
        aria-label="Play or pause the clip"
        className={`block cursor-pointer ${size}`}
      >
        <video
          ref={ref}
          src={src}
          poster={poster}
          width={width}
          height={height}
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full rounded-lg border border-underline"
        />
      </button>
      <figcaption className="mt-2 text-meta text-muted">{caption}</figcaption>
    </figure>
  );
}
