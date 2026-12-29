// Downloads and unpacks the 3D files made by scripts/shrink-3d.mjs.
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

/** One piece of a van, ready for three.js. */
export interface Part {
  m: string;
  n: number;
  lo: [number, number, number];
  s: number;
  positions: Uint16Array;
  normals: Int8Array;
  uvs?: Uint16Array;
  faces: Uint32Array;
}

interface PackedPart extends Part {
  t: number;
  uv: boolean;
  f: number;
}

export interface Models {
  // The rest of a model (axles, wheel size, reshaping tables) is only read by engine.js.
  [name: string]: Record<string, unknown> & { body?: Part[]; wheel?: Part[]; dec?: Part[] };
}

export interface World {
  models: Models;
  light: { width: number; height: number; pixels: Uint8Array<ArrayBuffer> };
  uk: { gb: number[][]; ie: number[][] };
}

export interface Files {
  world: Promise<World>;
  pictures: Promise<Record<string, Blob>>;
  /** The Luton is big and not needed for the first picture, so it is asked for after. */
  luton: () => Promise<Models[string]>;
}

const PICTURES = {
  sky: "sky.jpg",
  logo_n: "logo.webp",
  info_n: "info.webp",
  mark_n: "mark.webp",
  plate_w: "plate-front.webp",
  plate_y: "plate-rear.webp",
};

/** Everything the first picture needs, in bytes. Only the loading bar uses it. */
const EXPECTED = 500_000;
const POSITION_TOP = 2 ** 14 - 1;

async function get(name: string, onBytes: (count: number) => void): Promise<Response> {
  const response = await fetch(`/3d/${name}`);
  if (!response.ok || !response.body) throw new Error(`3D file ${name}: ${response.status}`);
  const count = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
    transform(chunk, controller) {
      onBytes(chunk.length);
      controller.enqueue(chunk);
    },
  });
  return new Response(response.body.pipeThrough(count), { headers: response.headers });
}

async function unpack(name: string, onBytes: (count: number) => void) {
  const [response] = await Promise.all([get(name, onBytes), MeshoptDecoder.ready]);
  const stream = response.body!.pipeThrough(new DecompressionStream("gzip"));
  const buffer = await new Response(stream).arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const length = new DataView(buffer).getUint32(0, true);
  const json = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + length)));
  let at = 4 + length;

  /** Reads columns of differences back into rows. */
  const columns = (
    into: Uint16Array | Int8Array,
    count: number,
    stride: number,
    used: number,
    scale: (v: number) => number,
  ) => {
    for (let c = 0; c < used; c++) {
      let value = 0;
      for (let i = 0; i < count; i++) {
        const step = bytes[at + i]! | (bytes[at + count + i]! << 8);
        value += step & 1 ? -((step + 1) >> 1) : step >> 1;
        into[i * stride + c] = scale(value);
      }
      at += count * 2;
    }
  };

  const part = (p: PackedPart) => {
    p.positions = new Uint16Array(p.n * 4);
    columns(p.positions, p.n, 4, 3, (v) => Math.round((v / POSITION_TOP) * 65535));
    p.normals = new Int8Array(p.n * 4);
    columns(p.normals, p.n, 4, 3, (v) => v);
    if (p.uv) {
      p.uvs = new Uint16Array(p.n * 2);
      columns(p.uvs, p.n, 2, 2, (v) => v * 2);
    }
    p.faces = new Uint32Array(p.t * 3);
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(p.faces.buffer), p.t * 3, 4, bytes.subarray(at, at + p.f));
    at += p.f;
  };

  const models: Models = json.models;
  for (const model of Object.values(models))
    for (const key of Object.keys(model))
      if (key === "body" || key === "wheel" || key === "dec") (model[key] as PackedPart[]).forEach(part);
  return { json, models, rest: bytes.subarray(at) };
}

async function world(onBytes: (count: number) => void): Promise<World> {
  const { json, models, rest } = await unpack("scene.dat", onBytes);
  const [width, height] = json.env as [number, number];
  const size = width * height;
  const pixels = new Uint8Array(size * 4);
  for (let i = 0; i < size; i++) for (let c = 0; c < 4; c++) pixels[i * 4 + c] = rest[c * size + i]!;
  return { models, uk: json.uk, light: { width, height, pixels } };
}

async function pictures(onBytes: (count: number) => void) {
  const entries = Object.entries(PICTURES).map(
    async ([key, name]) => [key, await (await get(name, onBytes)).blob()] as const,
  );
  return Object.fromEntries(await Promise.all(entries));
}

async function luton() {
  return (await unpack("luton.dat", () => {})).models.luton!;
}

/** Starts every download at once, so nothing waits in a queue behind something else. */
export function fetchFiles(onProgress: (share: number) => void): Files {
  let total = 0;
  const onBytes = (count: number) => {
    total += count;
    onProgress(Math.min(0.95, total / EXPECTED));
  };
  const files = { world: world(onBytes), pictures: pictures(onBytes), luton };
  // mount() reports a failure. This stops the browser calling it "unhandled" before then.
  files.world.catch(() => {});
  files.pictures.catch(() => {});
  return files;
}
