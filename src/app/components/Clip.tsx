"use client";

import { type MouseEvent, useCallback, useRef } from "react";

import { prefersReducedMotion } from "@/lib/motion";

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
  const pausedByReader = useRef(false);
  const size = height > width * 1.5 ? "w-[240px]" : "w-full";

  const playWhileVisible = useCallback((video: HTMLVideoElement | null) => {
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

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    const video = event.currentTarget.querySelector("video");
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
          ref={playWhileVisible}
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
