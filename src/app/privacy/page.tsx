import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SimplePage } from "@/components/simple-page";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: `How ${site.name} uses the details you send through this website.`,
};

export default function Privacy() {
  const { address } = site;
  return (
    <SimplePage>
      <Header solid />
      <main className="bg-white pt-[78px] text-ink">
        <article className="wrap max-w-[800px] py-[clamp(48px,7vw,96px)] [&_a]:text-orange-deep [&_a]:underline [&_a]:underline-offset-4 [&_h2]:display [&_h2]:mt-10 [&_h2]:text-[24px] [&_h2]:text-navy [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
          <h1 className="display text-[clamp(34px,5vw,56px)] text-navy">Privacy notice</h1>
          <p className="text-[19px] text-slate">
            This notice explains what happens to the details you send us through this website.
          </p>

          <h2>Who we are</h2>
          <p>
            {site.legalName} (company number {site.companyNumber}), {address.street}, {address.town} {address.postcode}.
            We decide how your details are used. Contact us at <a href={`mailto:${site.email}`}>{site.email}</a> or{" "}
            <a href={site.phone.link}>{site.phone.text}</a>.
          </p>

          <h2>What we collect</h2>
          <ul>
            <li>What you type in the quote form: postcodes, name, company, phone, email and what needs moving.</li>
            <li>Your internet address, used for a short time to stop spam and keep the website safe.</li>
          </ul>
          <p>
            We use no advertising or tracking cookies. The postcodes you type on the map stay in your browser until you
            send the form.
          </p>

          <h2>Why we use it</h2>
          <p>
            To answer your enquiry and give you a price. You asked us to, so this is a step before a possible contract.
            We also have a legitimate interest in keeping the website secure. We do not sell your details or use them
            for marketing.
          </p>

          <h2>Who helps us</h2>
          <ul>
            <li>Vercel hosts this website.</li>
            <li>Resend delivers the enquiry email.</li>
            <li>Google provides our mailbox (Gmail).</li>
            <li>Our website developer receives enquiries and passes them on to us.</li>
          </ul>
          <p>
            These companies may handle details outside the UK. They use the safeguards that UK data protection law asks
            for.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep your enquiry only for as long as we need it to answer you and do the job. Then we delete it. If you
            become a customer, the law may ask us to keep some records for longer.
          </p>

          <h2>Your rights</h2>
          <p>
            You can ask us for a copy of your details, or ask us to correct or delete them, or to stop using them. Write
            to <a href={`mailto:${site.email}`}>{site.email}</a>. You can also complain to the{" "}
            <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner&apos;s Office</a>.
          </p>
        </article>
      </main>
      <Footer />
    </SimplePage>
  );
}
