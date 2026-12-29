"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

/** Call and quote buttons that stay on screen on phones, and step aside for the form. */
export function CallBar() {
  const [formOnScreen, setFormOnScreen] = useState(false);

  useEffect(() => {
    const form = document.getElementById("quote");
    if (!form) return;
    const watcher = new IntersectionObserver(([entry]) => setFormOnScreen(entry.isIntersecting), {
      rootMargin: "0px 0px -20% 0px",
    });
    watcher.observe(form);
    return () => watcher.disconnect();
  }, []);

  return (
    <div
      inert={formOnScreen}
      className={`fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t border-line bg-navy px-3.5 pt-[11px] pb-[calc(11px+env(safe-area-inset-bottom))] transition-transform duration-200 sm:hidden ${
        formOnScreen ? "translate-y-full" : ""
      }`}
    >
      <a
        href={site.phone.link}
        className="flex h-[54px] flex-1 items-center justify-center rounded-[4px] border-2 border-orange font-bold"
      >
        Call now
      </a>
      <a href="#quote" className="button h-[54px] min-h-0 flex-1 px-0 text-[17px]">
        Get a quote
      </a>
    </div>
  );
}
