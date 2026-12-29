// Turns the full 3D export (world.dat, in this repo's history up to commit 72eefe9) into the two small
// files the site downloads: scene.dat for everything needed first, and luton.dat, fetched after.
// Run: node scripts/shrink-3d.mjs path/to/world.dat
import fs from "node:fs";
import zlib from "node:zlib";
import { MeshoptEncoder } from "meshoptimizer";

const POSITION_BITS = 14; // under half a millimetre on the longest van
await MeshoptEncoder.ready;

const all = zlib.gunzipSync(fs.readFileSync(process.argv[2]));
const jsonLength = all.readUInt32LE(0);
const data = JSON.parse(all.subarray(4, 4 + jsonLength).toString());
const bin = all.buffer.slice(all.byteOffset + 4 + jsonLength, all.byteOffset + all.length);

const zigzag = (v) => (v < 0 ? -2 * v - 1 : 2 * v);

/** Stores each column as differences, low bytes first, which gzip packs far better. */
function columns(source, stride, use, order, wide, scale = (v) => v) {
  const out = [];
  for (let c = 0; c < use; c++) {
    let last = 0;
    const steps = Array.from(order, (from) => {
      const value = scale(source[from * stride + c]);
      const step = zigzag(value - last);
      last = value;
      return step;
    });
    out.push(Buffer.from(steps.map((s) => s & 255)));
    if (wide) out.push(Buffer.from(steps.map((s) => s >> 8)));
  }
  return Buffer.concat(out);
}

function part(p, bytes) {
  const index = new Uint32Array(p.w ? new Uint32Array(bin, p.i, p.t * 3) : new Uint16Array(bin, p.i, p.t * 3));
  const [remap, count] = MeshoptEncoder.reorderMesh(index, true, true);
  const order = new Uint32Array(count);
  remap.forEach((to, from) => {
    if (to !== 0xffffffff) order[to] = from;
  });
  const top = 2 ** POSITION_BITS - 1;
  bytes.push(
    columns(new Uint16Array(bin, p.p, p.n * 4), 4, 3, order, true, (v) => Math.round((v / 65535) * top)),
    columns(new Int8Array(bin, p.q, p.n * 4), 4, 3, order, true),
  );
  if (p.u !== undefined) bytes.push(columns(new Uint16Array(bin, p.u, p.n * 2), 2, 2, order, true, (v) => v >> 1));
  const faces = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(index.buffer), index.length, 4);
  bytes.push(Buffer.from(faces));
  return { m: p.m, n: count, t: p.t, lo: p.lo, s: p.s, uv: p.u !== undefined, f: faces.length };
}

function model(m, bytes) {
  const out = { ...m };
  for (const key of ["body", "wheel", "dec"]) if (m[key]) out[key] = m[key].map((p) => part(p, bytes));
  return out;
}

function write(file, json, bytes) {
  const text = Buffer.from(JSON.stringify(json));
  const head = Buffer.alloc(4);
  head.writeUInt32LE(text.length);
  const packed = zlib.gzipSync(Buffer.concat([head, text, ...bytes]), { level: 9 });
  fs.writeFileSync(file, packed);
  console.log(file, packed.length);
}

const first = [];
const { luton, ...others } = data.models;
const models = Object.fromEntries(Object.entries(others).map(([name, m]) => [name, model(m, first)]));
const [offset, width, height] = data.env;
const light = new Uint8Array(bin, offset, width * height * 4);
for (let c = 0; c < 4; c++) first.push(Buffer.from(Array.from({ length: width * height }, (_, i) => light[i * 4 + c])));
write("public/3d/scene.dat", { models, env: [width, height], uk: data.uk }, first);

const second = [];
write("public/3d/luton.dat", { models: { luton: model(luton, second) } }, second);
