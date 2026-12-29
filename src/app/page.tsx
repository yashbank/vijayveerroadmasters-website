import { About } from "@/components/about";
import { CallBar } from "@/components/call-bar";
import { Coverage } from "@/components/coverage";
import { Experience } from "@/components/experience";
import { Film } from "@/components/film";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Quote } from "@/components/quote";
import { Services } from "@/components/services";
import { Vans } from "@/components/vans";
import { services, site } from "@/content/site";

// Business details in the form Google reads. It repeats only what the page says.
const businessData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": `${site.url}/#business`,
      name: site.name,
      alternateName: site.otherName,
      legalName: site.legalName,
      url: site.url,
      logo: `${site.url}/images/logo.png`,
      image: `${site.url}/images/about.webp`,
      telephone: site.phone.link.replace("tel:", ""),
      email: site.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.address.street,
        addressLocality: site.address.town,
        postalCode: site.address.postcode,
        addressCountry: "GB",
      },
      areaServed: { "@type": "Country", name: "United Kingdom" },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "00:00",
        closes: "23:59",
      },
      makesOffer: services.map((service) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: service.name, description: service.text },
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      alternateName: [site.otherName, "vijayveerroadmasters.co.uk"],
      publisher: { "@id": `${site.url}/#business` },
    },
  ],
};

export default function Home() {
  return (
    <Experience>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(businessData).replace(/</g, "\\u003c") }}
      />
      <a href="#quote" className="button fixed top-2 left-2 z-50 -translate-y-24 focus:translate-y-0">
        Skip to the quote form
      </a>
      <Header />
      <main>
        <Hero />
        <Services />
        <Vans />
        <Film />
        <Coverage />
        <About />
        <Quote />
      </main>
      <Footer />
      <CallBar />
    </Experience>
  );
}
