import type { Files } from "./files";
import type { Scroll } from "./scroll";

export type VanId = "small" | "large" | "van" | "luton";

export interface Engine {
  vehicle(van: VanId): void;
  turn(speed: number): void;
  pause(on: boolean): void;
  route(from: string, to: string): void;
  destroy(): void;
}

export function mount(options: {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  scroll: Scroll;
  files: Files;
  van: VanId;
  /** Vans whose confirmed size may be drawn. */
  measured: VanId[];
  paused: boolean;
  onProgress?: (share: number) => void;
  /** Called when the map starts a new example or typed route. */
  onRoute?: (text: string) => void;
}): Promise<Engine>;
