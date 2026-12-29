// Turns the scroll position into a 0 to 1 progress for each section, and fades
// text marked with data-r="in-start in-end out-start out-end" in and out.
// It works on its own, so the page behaves the same with or without 3D.

interface Reveal {
  element: HTMLElement;
  range: number[];
  shift: number;
}

export interface Section {
  element: HTMLElement;
  name: string;
  /** Smoothed progress, 0 to 1. */
  progress: number;
  target: number;
  visible: boolean;
  /** True while the section covers the middle of the screen. */
  middle: boolean;
  reveals: Reveal[];
}

export interface Scroll {
  sections: Section[];
  byName: Record<string, Section>;
  update(seconds: number, instant: boolean): void;
  reset(): void;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (from: number, to: number, value: number) => {
  const x = clamp((value - from) / (to - from));
  return x * x * (3 - 2 * x);
};

export function createScroll(root: HTMLElement): Scroll {
  const sections = [...root.querySelectorAll<HTMLElement>("[data-sec]")].map((element): Section => ({
    element,
    name: element.dataset.sec ?? "",
    progress: 0,
    target: 0,
    visible: false,
    middle: false,
    reveals: [...element.querySelectorAll<HTMLElement>("[data-r]")].map((child) => ({
      element: child,
      range: (child.dataset.r ?? "").split(" ").map(Number),
      shift: Number(child.dataset.y ?? 34),
    })),
  }));

  const reveal = (section: Section) => {
    for (const { element, range, shift } of section.reveals) {
      const [start, end, leave = 2, gone = 3] = range;
      const shown = ease(start, end, section.progress);
      const left = leave > 1.5 ? 0 : ease(leave, gone, section.progress);
      const opacity = shown * (1 - left);
      element.style.opacity = opacity.toFixed(3);
      element.style.visibility = opacity < 0.01 ? "hidden" : "visible";
      element.style.transform = shift ? `translate3d(0,${((1 - shown) * shift - left * shift).toFixed(1)}px,0)` : "";
    }
  };

  return {
    sections,
    byName: Object.fromEntries(sections.map((section) => [section.name, section])),
    update(seconds, instant) {
      const view = window.innerHeight;
      for (const section of sections) {
        const box = section.element.getBoundingClientRect();
        section.visible = box.top < view && box.bottom > 0;
        section.middle = box.top <= view / 2 && box.bottom > view / 2;
        section.target = clamp(-box.top / Math.max(1, box.height - view));
        section.progress += (section.target - section.progress) * (instant ? 1 : 1 - Math.exp(-seconds * 7));
        if (Math.abs(section.target - section.progress) < 0.0002) section.progress = section.target;
        if (section.visible) reveal(section);
      }
    },
    reset() {
      for (const section of sections) {
        for (const { element } of section.reveals) element.removeAttribute("style");
      }
    },
  };
}
