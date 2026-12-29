"use client";

import { services } from "@/content/site";
import { useExperience } from "./experience";
import { MotionToggle } from "./motion-toggle";
import { Still } from "./still";

// When each scene and its words come and go, as shares of the section's scroll.
const timing = [
  { picture: "-2 -1 .235 .255", words: "-2 -1 .205 .235" },
  { picture: ".235 .255 .485 .505", words: ".285 .325 .455 .485" },
  { picture: ".485 .505 .735 .755", words: ".535 .575 .705 .735" },
  { picture: ".735 .755 2 3", words: ".785 .825 2 3" },
];

export function Services() {
  const { setService } = useExperience();

  return (
    <section id="services" data-sec="services" aria-label="Services" className="relative z-10">
      <div className="stage services">
        {services.map((service, index) => (
          <div key={service.id} className="pane">
            <div data-r={timing[index].picture} data-y="0" className="absolute inset-0">
              <Still name={service.id} alt={service.picture} />
            </div>
            <div className="scrim" />
            <div data-r={timing[index].words} className="caption">
              <h2 className="display text-[clamp(34px,4.6vw,62px)] leading-[1.03]">{service.name}</h2>
              <p className="mt-3.5 text-[19px] leading-normal text-[#dce4ed]">{service.text}</p>
              <a
                href="#quote"
                onClick={() => setService(service.name)}
                className="inline-block py-3 text-[18px] font-bold text-orange-light underline underline-offset-4 hover:text-white"
              >
                {service.action}
              </a>
            </div>
          </div>
        ))}
        <MotionToggle />
      </div>
    </section>
  );
}
