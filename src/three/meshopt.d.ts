declare module "three/examples/jsm/libs/meshopt_decoder.module.js" {
  export const MeshoptDecoder: {
    ready: Promise<void>;
    decodeIndexBuffer(target: Uint8Array, count: number, size: number, source: Uint8Array): void;
  };
}
