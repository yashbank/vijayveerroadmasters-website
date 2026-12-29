import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SimplePage } from "@/components/simple-page";
import { site } from "@/content/site";

export default function NotFound() {
  return (
    <SimplePage>
      <title>{`Page not found | ${site.name}`}</title>
      <Header />
      <main className="relative flex min-h-[min(100svh,860px)] items-center overflow-hidden">
        <picture>
          <source media="(max-width: 640px)" srcSet="/images/hero-phone.webp" />
          <img src="/images/hero.webp" alt="" className="still" />
        </picture>
        <div className="scrim scrim-top" />
        <div className="wrap relative py-[120px]">
          <h1 className="display max-w-[620px] text-[clamp(38px,5vw,68px)]">We cannot find that page</h1>
          <p className="mt-[22px] max-w-[460px] text-[20px] leading-normal text-[#dce4ed]">
            The link may be old or mistyped. Go back to the home page, or call us on{" "}
            <a href={site.phone.link} className="font-bold underline underline-offset-4">
              {site.phone.text}
            </a>
            .
          </p>
          <Link href="/" className="button mt-[30px]">
            Go to the home page
          </Link>
        </div>
      </main>
      <Footer />
    </SimplePage>
  );
}
