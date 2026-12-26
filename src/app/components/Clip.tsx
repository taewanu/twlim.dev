"use client";

import { useCallback, useId, useRef, useState } from "react";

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const captionId = useId();
  const size = height > width * 1.5 ? "w-[240px]" : "w-full";

  const playWhileVisible = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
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
    const video = videoRef.current;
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
        aria-label={playing ? "Pause video" : "Play video"}
        aria-describedby={captionId}
        data-swipe-ignore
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
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="w-full rounded-lg border border-underline"
        />
      </button>
      <figcaption id={captionId} className="mt-2 text-meta text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
