import Link from "next/link";
import { site } from "@/content/site";
import { Logo } from "./logo";

export function Footer() {
  const { address } = site;
  return (
    <footer className="relative z-20 bg-night pb-11 text-[15px] text-mist max-sm:pb-[116px]">
      <div className="wrap">
        <div className="flex flex-wrap justify-between gap-x-12 gap-y-6 border-t border-line pt-[34px]">
          <Logo />
          <p className="max-w-[620px]">
            {site.legalName}. Registered in {site.registeredIn}, company number {site.companyNumber}. Registered office:{" "}
            {address.street}, {address.town} {address.postcode}.
          </p>
          <nav aria-label="Footer" className="flex gap-6">
            <Link href="/privacy" className="text-white underline underline-offset-4 hover:text-orange-pale">
              Privacy
            </Link>
            <Link href="/#top" className="text-white underline underline-offset-4 hover:text-orange-pale">
              Back to top
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
