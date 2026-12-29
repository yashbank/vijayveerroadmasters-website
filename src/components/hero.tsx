"use client";

import { useExperience } from "./experience";
import { MotionToggle } from "./motion-toggle";
import { Still } from "./still";

export function Hero() {
  const { from, to, setFrom, setTo } = useExperience();

  return (
    <section id="top" data-sec="hero" className="relative z-10">
      <div className="stage">
        <Still
          first
          name="hero"
          alt="White Mercedes-Benz Sprinter van with the Vijay Veer Roadmaster name on the side, on a wet road before sunrise"
        />
        <div data-r="-2 -1 .13 .24" data-y="0" data-first="" className="scrim scrim-top" />
        <div data-r=".18 .30 .90 .98" data-y="0" className="only-live scrim" />
        <div
          data-r="-2 -1 .13 .24"
          data-y="60"
          data-first=""
          className="absolute inset-x-0 top-[clamp(104px,17svh,190px)]"
        >
          <div className="wrap">
            <h1 className="display text-[clamp(39px,6.1vw,84px)] leading-[1.02]">
              From anywhere
              <br />
              to anywhere
              <br />
              in the UK
            </h1>
            <p className="mt-5 max-w-[460px] text-[clamp(17px,1.5vw,20px)] leading-normal text-[#dce4ed]">
              Van haulage, freight and courier work, 24 hours a day, 7 days a week. Enter two postcodes to get a price.
            </p>
            <form action="#quote" className="mt-[26px] flex max-w-[540px] flex-wrap items-end gap-3">
              <PostcodeBox id="hero-from" label="Collect from" value={from} onChange={setFrom} example="M1 1AE" />
              <PostcodeBox id="hero-to" label="Deliver to" value={to} onChange={setTo} example="EH1 1BB" />
              <a href="#quote" className="button max-sm:w-full">
                Get a quote
              </a>
            </form>
          </div>
        </div>
        <div
          data-r="-2 -1 .03 .08"
          data-y="0"
          aria-hidden="true"
          className="only-live absolute inset-x-0 bottom-[26px] text-center text-[15px] font-semibold max-[820px]:invisible!"
        >
          Scroll to drive
          <span className="cue mx-auto mt-2 block h-[26px] w-[2px] bg-orange" />
        </div>
        <Caption range=".27 .35 .44 .50" title="Mercedes-Benz Sprinter XLWB">
          The extra-long one. 7.37 metres from bumper to bumper, with a high roof you can stand up under.
        </Caption>
        <Caption range=".62 .70 .84 .92" title="Two doors at the back, one at the side">
          Pallets and long loads go in from behind. Parcels go in from the kerb.
        </Caption>
        <MotionToggle />
      </div>
    </section>
  );
}

function PostcodeBox(props: {
  id: string;
  label: string;
  value: string;
  example: string;
  onChange(text: string): void;
}) {
  return (
    <div className="flex-[1_1_130px]">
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
        className="h-14 w-full rounded-[4px] bg-white px-4 text-[18px] font-semibold text-navy placeholder:font-normal placeholder:text-[#66758a]"
      />
    </div>
  );
}

function Caption({ range, title, children }: { range: string; title: string; children: React.ReactNode }) {
  return (
    <div data-r={range} className="only-live caption">
      <h2 className="display text-[clamp(30px,3.9vw,52px)]">{title}</h2>
      <p className="mt-3.5 text-[19px] leading-normal text-[#dce4ed]">{children}</p>
    </div>
  );
}
