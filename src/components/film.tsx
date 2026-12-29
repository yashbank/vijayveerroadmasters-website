"use client";

import { useEffect, useRef } from "react";
import { useExperience } from "./experience";

export function Film() {
  const { paused } = useExperience();
  const video = useRef<HTMLVideoElement>(null);

  // Plays only while it is on screen. It stays a still picture when less motion is wanted.
  useEffect(() => {
    const element = video.current;
    if (!element || paused || !document.documentElement.classList.contains("live")) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => {});
      else element.pause();
    });
    watcher.observe(element);
    return () => {
      watcher.disconnect();
      element.pause();
    };
  }, [paused]);

  return (
    <section
      aria-label="Our vans on the road"
      className="relative z-20 h-[clamp(520px,100svh,860px)] overflow-hidden bg-night max-sm:h-[520px]"
    >
      <video
        ref={video}
        src="/film.mp4"
        poster="/images/film.webp"
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(9_24_43/.55),rgb(9_24_43/.04)_28%,rgb(9_24_43/.1)_42%,rgb(9_24_43/.72)_72%,rgb(9_24_43/.94))]" />
      <div className="absolute inset-x-0 bottom-[clamp(40px,7vw,84px)]">
        <div className="wrap">
          <h2 className="display max-w-[780px] text-[clamp(32px,5vw,66px)] leading-[1.03]">
            Collected where it is. Delivered where you need it.
          </h2>
        </div>
      </div>
    </section>
  );
}
