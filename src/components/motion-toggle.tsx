"use client";

import { useExperience } from "./experience";

/** Stops everything that moves by itself. Scrolling still works. */
export function MotionToggle() {
  const { paused, setPaused } = useExperience();
  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      aria-label={paused ? "Play background motion" : "Pause background motion"}
      title={paused ? "Play background motion" : "Pause background motion"}
      className="dark-control only-live absolute right-6 bottom-6 z-10 h-11 w-11 max-[820px]:bottom-[calc(100lvh-100svh+92px)]"
    >
      <svg viewBox="0 0 20 20" className="mx-auto h-5 w-5" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M6 4l10 6-10 6z" /> : <path d="M5 4h3.5v12H5zM11.500 4H15v12h-3.500z" />}
      </svg>
    </button>
  );
}
