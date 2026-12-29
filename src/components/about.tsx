import Image from "next/image";
import { site } from "@/content/site";

const facts = [
  { term: "Open", detail: site.hours },
  { term: "Vans", detail: "Small, large, extra large and Luton" },
  { term: "Area", detail: "Anywhere in the UK" },
];

export function About() {
  return (
    <section id="about" className="relative z-20 bg-white py-[clamp(64px,8vw,116px)] text-ink">
      <div className="wrap grid items-center gap-x-[72px] gap-y-10 min-[821px]:grid-cols-[1.15fr_1fr]">
        <Image
          src="/images/about.webp"
          alt="Close view of the front of the Sprinter van"
          width={1300}
          height={1040}
          sizes="(max-width: 820px) 100vw, 620px"
          className="aspect-[5/4] w-full rounded-[4px] object-cover"
        />
        <div>
          <h2 className="display text-[clamp(30px,4vw,50px)] text-navy">A transport firm you can ring and talk to</h2>
          <p className="mt-[22px] text-slate">
            {site.name} is a road transport company based in {site.base}. We collect from anywhere in the UK and deliver
            to anywhere in the UK.
          </p>
          <p className="mt-3.5 text-slate">
            You deal with us directly, from the first call until the load is delivered. Call at any hour, any day of the
            week.
          </p>
          <dl className="mt-[30px] border-t-2 border-navy">
            {facts.map((fact) => (
              <div
                key={fact.term}
                className="flex flex-wrap justify-between gap-x-5 gap-y-0.5 border-b border-[#d5dce4] py-3.5"
              >
                <dt className="font-semibold text-navy">{fact.term}</dt>
                <dd className="text-slate">{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
