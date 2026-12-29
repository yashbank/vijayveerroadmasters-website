"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { site } from "@/content/site";
import { Logo } from "./logo";

const links = [
  { href: "/#services", text: "Services" },
  { href: "/#vans", text: "Vans" },
  { href: "/#coverage", text: "Coverage" },
  { href: "/#about", text: "About" },
];

export function Header({ solid = false }: { solid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const check = () => setScrolled(window.scrollY > window.innerHeight * 0.12);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-30 -mb-[78px] transition-colors duration-300 ${
        solid || scrolled || open ? "bg-night/92" : "bg-gradient-to-b from-night/85 to-transparent"
      }`}
    >
      <div className="wrap flex h-[78px] items-center justify-between gap-5">
        <Link href="/#top" aria-label={`${site.name}, home`} onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-[30px] text-[16px] font-medium min-[1001px]:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-orange-pale">
              {link.text}
            </Link>
          ))}
          <a href={site.phone.link} className="font-semibold whitespace-nowrap hover:text-orange-pale">
            {site.phone.text}
          </a>
          <Link href="/#quote" className="button min-h-[46px] px-[22px] text-[16px]">
            Get a quote
          </Link>
        </nav>
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
          className="min-h-[44px] rounded-[4px] border border-[#8595a9] bg-night/55 px-4 text-[16px] font-semibold min-[1001px]:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <m.nav
            id="menu"
            aria-label="Menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-x-0 top-full border-y border-line bg-night px-6 pt-1.5 pb-6 min-[1001px]:hidden"
          >
            {[...links, { href: "/#quote", text: "Get a quote" }].map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`display block border-line py-3 text-[26px] ${index < links.length ? "border-b" : "text-orange"}`}
              >
                {link.text}
              </Link>
            ))}
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
