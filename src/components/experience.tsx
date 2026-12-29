"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { vans, type ServiceName } from "@/content/site";
import { createScroll } from "@/three/scroll";
import type { Engine, VanId } from "@/three/engine";

interface Shared {
  from: string;
  to: string;
  setFrom(text: string): void;
  setTo(text: string): void;
  service: ServiceName | "";
  setService(name: ServiceName | ""): void;
  van: VanId;
  setVan(id: VanId): void;
  turn(speed: number): void;
  paused: boolean;
  setPaused(on: boolean): void;
  /** The route the map is showing by itself. */
  exampleRoute: string;
}

const Context = createContext<Shared | null>(null);

export function useExperience(): Shared {
  const value = useContext(Context);
  if (!value) throw new Error("useExperience needs <Experience> around it");
  return value;
}

/** False on computers that would draw the 3D slowly without a graphics chip. "?3d" skips the check. */
function canDraw3d(): boolean {
  if (new URLSearchParams(location.search).has("3d")) return true;
  const test = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  test?.getExtension("WEBGL_lose_context")?.loseContext();
  return test !== null;
}

type Phase = "still" | "loading" | "ready";

const measured = vans.filter((van) => van.size).map((van) => van.id);

/** Shares the postcodes, service and van between sections, and runs the 3D behind them. */
export function Experience({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);

  const [phase, setPhase] = useState<Phase>("still");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [service, setService] = useState<ServiceName | "">("");
  const [van, setVan] = useState<VanId>("van");
  const [paused, setPaused] = useState(false);
  const [exampleRoute, setExampleRoute] = useState("");

  // What the engine should start with if it finishes loading late.
  const latest = useRef({ van, from, to, paused });
  useEffect(() => {
    latest.current = { van, from, to, paused };
  }, [van, from, to, paused]);

  useEffect(() => engine.current?.vehicle(van), [van]);
  useEffect(() => engine.current?.route(from, to), [from, to]);
  useEffect(() => engine.current?.pause(paused), [paused]);

  useEffect(() => {
    const page = document.documentElement;
    const rootElement = root.current;
    const canvasElement = canvas.current;
    if (!rootElement || !canvasElement || !page.classList.contains("live")) return;

    let ended = false;
    let frame = 0;
    let last = performance.now();
    const scroll = createScroll(rootElement);

    // Until the 3D is ready, or if it never is, this keeps the words and stills in step.
    const follow = (now: number) => {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      scroll.update(seconds, latest.current.paused);
      frame = requestAnimationFrame(follow);
    };
    scroll.update(0, true);
    frame = requestAnimationFrame(follow);

    // The page grew taller when the moving layout was chosen, so find a linked section again.
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

    const load = async () => {
      if (ended || !canDraw3d()) return;
      setPhase("loading");
      try {
        const { mount } = await import("@/three/engine");
        if (ended) return;
        const started = await mount({
          root: rootElement,
          canvas: canvasElement,
          scroll,
          measured,
          van: latest.current.van,
          paused: latest.current.paused,
          onProgress: (share) => {
            if (progress.current) progress.current.style.transform = `scaleX(${share})`;
          },
          onRoute: setExampleRoute,
        });
        if (ended) return started.destroy();
        cancelAnimationFrame(frame);
        engine.current = started;
        started.vehicle(latest.current.van);
        started.pause(latest.current.paused);
        started.route(latest.current.from, latest.current.to);
        setPhase("ready");
      } catch (error) {
        console.warn("The 3D could not start, so the still pictures stay.", error);
        if (!ended) setPhase("still");
      }
    };

    // Words and pictures first. The 3D waits for a quiet moment, or on phones for the first touch.
    const starts = ["pointerdown", "touchstart", "wheel", "keydown", "scroll"] as const;
    let timer = 0;
    let asked = false;
    const begin = () => {
      if (asked) return;
      asked = true;
      clearTimeout(timer);
      starts.forEach((name) => window.removeEventListener(name, begin));
      void load();
    };
    const plan = () => {
      timer = window.setTimeout(begin, window.innerWidth < 1000 ? 3500 : 300);
    };
    starts.forEach((name) => window.addEventListener(name, begin, { passive: true }));
    if (document.readyState === "complete") plan();
    else window.addEventListener("load", plan, { once: true });

    return () => {
      ended = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("load", plan);
      starts.forEach((name) => window.removeEventListener(name, begin));
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);

  const turn = useCallback((speed: number) => engine.current?.turn(speed), []);

  const value = useMemo<Shared>(
    () => ({
      from,
      to,
      setFrom,
      setTo,
      service,
      setService,
      van,
      setVan,
      turn,
      paused,
      setPaused,
      exampleRoute,
    }),
    [from, to, service, van, turn, paused, exampleRoute],
  );

  return (
    <Context value={value}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <div ref={root} data-phase={phase} className="relative bg-night">
            {phase === "loading" && (
              <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-[3px]">
                <div ref={progress} className="h-full origin-left scale-x-0 bg-orange" />
              </div>
            )}
            <div className="scene-layer z-0" aria-hidden="true">
              <canvas ref={canvas} className="block h-full w-full" />
            </div>
            {children}
          </div>
        </MotionConfig>
      </LazyMotion>
    </Context>
  );
}
