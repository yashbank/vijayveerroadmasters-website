"use client";

import { routeText } from "@/lib/postcodes";
import { useExperience } from "./experience";
import { MotionToggle } from "./motion-toggle";
import { Still } from "./still";

export function Coverage() {
  const { from, to, setFrom, setTo, exampleRoute } = useExperience();
  const route = routeText(from, to);

  return (
    <section id="coverage" data-sec="map" className="relative z-10">
      <div className="stage">
        <Still name="map" alt="Three-dimensional map of the United Kingdom with a light on every postcode area" />
        <div className="pointer-events-none absolute inset-x-0 top-[clamp(92px,15svh,170px)]">
          <div className="wrap">
            <div className="pointer-events-auto max-w-[440px]">
              <h2 className="display text-[clamp(32px,4.4vw,58px)] leading-[1.04]">Any postcode to any postcode</h2>
              <p className="mt-4 text-[18px] leading-normal text-mist max-[820px]:hidden">
                Every light is a UK postcode area. We collect from any of them and deliver to any other. Type two and
                watch the route.
              </p>
              <div className="mt-[22px] flex gap-3">
                <MapBox id="map-from" label="From" value={from} onChange={setFrom} example="M1 1AE" />
                <MapBox id="map-to" label="To" value={to} onChange={setTo} example="EH1 1BB" />
              </div>
              <p role="status" className="mt-3.5 font-semibold text-orange-pale empty:hidden">
                {route}
              </p>
              {!route && exampleRoute && (
                <p aria-hidden="true" className="mt-3.5 font-semibold text-orange-pale">
                  {exampleRoute}
                </p>
              )}
            </div>
          </div>
        </div>
        <MotionToggle />
      </div>
    </section>
  );
}

function MapBox(props: { id: string; label: string; value: string; example: string; onChange(text: string): void }) {
  return (
    <div className="flex-1">
      <label htmlFor={props.id} className="mb-1.5 block text-[15px] font-semibold">
        {props.label}
      </label>
      <input
        id={props.id}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        placeholder={props.example}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={10}
        className="h-[52px] w-full rounded-[4px] border border-[#7c8fa6] bg-night/80 px-3.5 text-[18px] font-semibold placeholder:font-normal placeholder:text-[#9fb0c3]"
      />
    </div>
  );
}
