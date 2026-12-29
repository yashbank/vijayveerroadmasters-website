"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { vans } from "@/content/site";
import { useExperience } from "./experience";
import { MotionToggle } from "./motion-toggle";
import { Still } from "./still";

export function Vans() {
  const { van: chosen, setVan, turn } = useExperience();
  const van = vans.find((item) => item.id === chosen) ?? vans[0];

  return (
    <section id="vans" data-sec="showroom" className="relative z-10">
      <div className="stage" data-stage="showroom">
        <Still key={van.picture} name={van.picture} alt={`${van.name} white van on a dark showroom floor`} />
        <div className="pointer-events-none absolute inset-x-0 top-[clamp(92px,13svh,130px)]">
          <div className="wrap">
            <h2 className="display max-w-[620px] text-[clamp(32px,4.4vw,58px)]">The right size of van for the load</h2>
            <div aria-live="polite" className="mt-3.5 min-h-[54px] max-w-[420px] text-[18px] leading-normal text-mist">
              <AnimatePresence mode="wait" initial={false}>
                <m.p
                  key={van.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                >
                  {van.text}
                </m.p>
              </AnimatePresence>
            </div>
            <p className="only-3d mt-2 font-semibold text-orange-pale">Drag to turn it.</p>
          </div>
        </div>
        <SizeLabel side="length">{van.size?.length}</SizeLabel>
        <SizeLabel side="height">{van.size?.height}</SizeLabel>
        <div className="absolute inset-x-0 bottom-9 max-[1340px]:bottom-[84px] max-[820px]:bottom-[calc(100lvh-100svh+150px)]">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div role="group" aria-label="Choose a van" className="flex flex-wrap gap-2">
              {vans.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === chosen}
                  onClick={() => setVan(item.id)}
                  className="dark-control min-h-12 px-5 max-sm:px-[13px] max-sm:text-[15px]"
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="only-3d max-sm:hidden!">
              <div className="flex gap-2">
                <TurnButton label="Turn left" path="M12.500 4L6.500 10l6 6" onClick={() => turn(-2.4)} />
                <TurnButton label="Turn right" path="M7.500 4l6 6-6 6" onClick={() => turn(2.4)} />
              </div>
            </div>
          </div>
        </div>
        <MotionToggle />
      </div>
    </section>
  );
}

function SizeLabel({ side, children }: { side: "length" | "height"; children?: React.ReactNode }) {
  return (
    <div
      data-label={side}
      aria-hidden="true"
      className="size-label only-3d display text-[clamp(17px,1.7vw,24px)] text-orange-pale"
    >
      {children}
    </div>
  );
}

function TurnButton({ label, path, onClick }: { label: string; path: string; onClick(): void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="dark-control h-12 w-12">
      <svg
        viewBox="0 0 20 20"
        className="mx-auto h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
    </button>
  );
}
