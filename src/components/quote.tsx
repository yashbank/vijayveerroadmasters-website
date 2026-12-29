import { site } from "@/content/site";
import { QuoteForm } from "./quote-form";

export function Quote() {
  return (
    <section id="quote" className="relative z-20 bg-night py-[clamp(64px,8vw,110px)]">
      <div className="wrap grid items-start gap-x-[72px] gap-y-11 min-[821px]:grid-cols-[.8fr_1.2fr]">
        <div>
          <h2 className="display text-[clamp(30px,4vw,50px)]">Get a quote</h2>
          <p className="mt-5 max-w-[420px] text-mist">
            Tell us what needs moving, where from and where to. We will call or email you back with a price.
          </p>
          <dl className="mt-[34px] grid gap-[22px]">
            <div>
              <dt className="text-mist">Call us</dt>
              <dd>
                <a href={site.phone.link} className="display text-[28px] hover:text-orange-pale">
                  {site.phone.text}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-mist">Email us</dt>
              <dd>
                <a
                  href={`mailto:${site.email}`}
                  className="font-semibold [overflow-wrap:anywhere] underline underline-offset-4 hover:text-orange-pale"
                >
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-mist">Open</dt>
              <dd className="font-semibold">{site.hours}</dd>
            </div>
            <div>
              <dt className="text-mist">Based in</dt>
              <dd className="font-semibold">{site.base}</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-[6px] bg-white p-[clamp(22px,3vw,40px)] text-ink scheme-light">
          <QuoteForm />
        </div>
      </div>
    </section>
  );
}
