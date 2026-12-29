/* eslint-disable @typescript-eslint/no-unused-expressions */
// The 3D road, vans, showroom and UK map. One canvas sits behind the page and
// the scroll position (see scroll.ts) decides what it shows.
import * as THREE from "three";
import { POSTCODE_AREAS, MAP_LABELS, TOWNS, areaOf } from "@/lib/postcodes";

const { Vector3: V3, Color } = THREE,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  lerp = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
const PC = POSTCODE_AREAS.map((p) => ({ a: p.code, lat: p.lat, lon: p.lon })),
  NAMES = MAP_LABELS,
  TOWN = TOWNS;
const ACCENT = "#F36F21";
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*8.7)*.08;}`;

// world.dat is gzip: 4 bytes with the length of the JSON part, the JSON, then the raw geometry
async function loadWorld(url, on) {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw Error("3D data: " + r.status);
  const total = +(r.headers.get("content-length") || 0) || 1.2e6;
  let n = 0;
  const count = new TransformStream({
    transform(c, k) {
      n += c.length;
      on(clamp(n / total));
      k.enqueue(c);
    },
  });
  const buf = await new Response(r.body.pipeThrough(count).pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const len = new DataView(buf).getUint32(0, true);
  return { data: JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), bin: buf.slice(4 + len) };
}
const texture = async (url, r) => {
  const b = await (await fetch(url)).blob(),
    im = new Image(),
    u = URL.createObjectURL(b);
  await new Promise((ok, no) => {
    im.onload = ok;
    im.onerror = () => no(Error("picture " + url));
    im.src = u;
  });
  const t = new THREE.Texture(im);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  return t;
};

export async function mount(o) {
  const { root, canvas, scroll } = o,
    win = window,
    doc = document,
    small = () => win.innerWidth < 700,
    calm = { matches: !!o.paused };
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = false;
  const prog = (p) => o.onProgress && o.onProgress(p);
  const { data, bin } = await loadWorld("/3d/world.dat", (p) => prog(p * 0.8));
  const T = {};
  let k = 0;
  const FILES = {
      sky: "sky.jpg",
      logo_n: "logo.webp",
      info_n: "info.webp",
      mark_n: "mark.webp",
      plate_w: "plate-front.webp",
      plate_y: "plate-rear.webp",
    },
    names = Object.keys(FILES);
  await Promise.all(
    names.map(async (n) => {
      T[n] = await texture("/3d/" + FILES[n], r);
      prog(0.8 + (0.15 * ++k) / names.length);
    }),
  );
  // ---- light from the sky
  const [eo, ew, eh] = data.env,
    px = new Uint8Array(bin, eo, ew * eh * 4),
    hf = new Uint16Array(ew * eh * 4);
  for (let i = 0; i < ew * eh; i++) {
    const e = 2 ** (px[i * 4 + 3] - 128) / 255;
    for (let c = 0; c < 3; c++)
      hf[i * 4 + c] = THREE.DataUtils.toHalfFloat(Math.min(px[i * 4 + c] * e * [0.58, 0.8, 1.0][c], 2.6));
    hf[i * 4 + 3] = 15360;
  }
  const hdr = new THREE.DataTexture(hf, ew, eh, THREE.RGBAFormat, THREE.HalfFloatType);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  hdr.flipY = true;
  hdr.minFilter = hdr.magFilter = THREE.LinearFilter;
  hdr.needsUpdate = true;
  // DataTexture ignores flipY on some drivers, so flip by hand
  {
    const c = new Uint16Array(hf.length),
      w = ew * 4;
    for (let y = 0; y < eh; y++) c.set(hf.subarray(y * w, (y + 1) * w), (eh - 1 - y) * w);
    hdr.image.data = c;
    hdr.flipY = false;
    hdr.needsUpdate = true;
  }
  const pm = new THREE.PMREMGenerator(r),
    envDawn = pm.fromEquirectangular(hdr).texture;
  const studio = new THREE.Scene();
  studio.background = new Color(0.012, 0.017, 0.028);
  const soft = (x, y, z, w, h, i, c = "#fff") => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: 2 }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  soft(0, 9, 0, 16, 3.4, 9);
  soft(-1, 3.2, 11, 20, 1.1, 5, "#dfe9ff");
  soft(2, 4, -11, 20, 1.4, 5, "#ffe2b4");
  soft(-12, 3, 2, 5, 3, 4, "#ffe7c4");
  soft(12, 3, -3, 5, 3, 3, "#cfe0ff");
  const envStudio = pm.fromScene(studio, 0.02).texture;
  // ---- materials
  const S = (p) => new THREE.MeshStandardMaterial(p),
    P = (p) => new THREE.MeshPhysicalMaterial(p),
    dec = (t, x = {}) =>
      S({
        map: t,
        transparent: true,
        roughness: 0.42,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        depthWrite: false,
        ...x,
      });
  const M = {
    paint: P({ color: "#e6e9ed", roughness: 0.4, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.09 }),
    trim: S({ color: "#060607", roughness: 0.35 }),
    glass: P({ color: "#05080c", roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 }),
    seam: S({ color: "#030304", roughness: 0.8 }),
    plastic: S({ color: "#17181a", roughness: 0.58 }),
    black: S({ color: "#030303", roughness: 0.85 }),
    chrome: S({ color: "#dfe2e6", metalness: 1, roughness: 0.08 }),
    lampbase: S({ color: "#1b1c20", roughness: 0.2, metalness: 0.3 }),
    lens: P({ color: "#eef6ff", transparent: true, opacity: 0.14, roughness: 0.02, clearcoat: 1, depthWrite: false }),
    led: new THREE.MeshBasicMaterial({ color: new Color(3.4, 3.2, 2.8) }),
    beam: new THREE.MeshBasicMaterial({ color: new Color(5, 4.6, 3.8) }),
    amber: S({ color: "#c24a08", roughness: 0.25, emissive: "#ff6a00", emissiveIntensity: 0.35 }),
    tail: S({ color: "#7a0306", roughness: 0.15, emissive: "#ff0a0a", emissiveIntensity: 1.5 }),
    reverse: S({ color: "#c9ccd2", roughness: 0.15 }),
    platew: S({ map: T.plate_w, roughness: 0.4 }),
    platey: S({ map: T.plate_y, roughness: 0.4 }),
    gold: S({ color: ACCENT, roughness: 0.4 }),
    logo: dec(T.logo_n),
    info: dec(T.info_n),
    markd: dec(T.mark_n),
    rubber: S({ color: "#0d0d0e", roughness: 0.8 }),
    alloy: S({ color: "#c4c9cf", metalness: 1, roughness: 0.26 }),
    disc: S({ color: "#6a6c70", metalness: 1, roughness: 0.35 }),
    rib: S({ color: "#d3d8dd", roughness: 0.45 }),
    alu: S({ color: "#cfd4d9", metalness: 1, roughness: 0.3 }),
  };
  const geo = (p) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Uint16Array(bin, p.p, p.n * 4), 4, true));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(bin, p.q, p.n * 4), 4, true));
    if (p.u !== undefined) g.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(bin, p.u, p.n * 2), 2, true));
    g.setIndex(
      new THREE.BufferAttribute(p.w ? new Uint32Array(bin, p.i, p.t * 3) : new Uint16Array(bin, p.i, p.t * 3), 1),
    );
    // quantised to a box: normals must not be skewed, so scale is uniform and lives on the mesh
    g.boundingSphere = new THREE.Sphere(new V3(0.5, 0.5, 0.5), 0.9);
    return g;
  };
  // the small and large vans are the long van, reshaped with two lookup tables (length and height)
  const warped = (p, w) => {
    const n = p.n,
      a = new Uint16Array(bin, p.p, n * 4),
      c = new Int8Array(bin, p.q, n * 4),
      P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      at = (t, o, d, v) => {
        const f = clamp((v - o) / d, 0, t.length - 1.001),
          i = Math.floor(f);
        return [lerp(t[i], t[i + 1], f - i), Math.max((t[i + 1] - t[i]) / d, 0.05)];
      };
    for (let i = 0; i < n; i++) {
      const X = at(w.x, w.x0, w.dx, (a[i * 4] / 65535) * p.s + p.lo[0]),
        Y = at(w.z, w.z0, w.dz, (a[i * 4 + 1] / 65535) * p.s + p.lo[1]);
      P[i * 3] = X[0];
      P[i * 3 + 1] = Y[0];
      P[i * 3 + 2] = ((a[i * 4 + 2] / 65535) * p.s + p.lo[2]) * w.y;
      const nx = c[i * 4] / X[1],
        ny = c[i * 4 + 1] / Y[1],
        nz = c[i * 4 + 2] / w.y,
        l = Math.hypot(nx, ny, nz) || 1;
      N[i * 3] = nx / l;
      N[i * 3 + 1] = ny / l;
      N[i * 3 + 2] = nz / l;
    }
    const g = new THREE.BufferGeometry(),
      o = p.g || (p.g = geo(p));
    g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    if (o.attributes.uv) g.setAttribute("uv", o.attributes.uv);
    g.setIndex(o.index);
    g.computeBoundingSphere();
    return g;
  };
  const build = (name) => {
    const d = data.models[name],
      V = data.models.van,
      g = new THREE.Group(),
      wheels = [];
    const mesh = (par, p, gm) => {
      const e = new THREE.Mesh(gm || p.g || (p.g = geo(p)), M[p.m]);
      if (!gm) {
        e.scale.setScalar(p.s);
        e.position.set(...p.lo);
      }
      if (p.m === "lens") e.renderOrder = 3;
      if (["logo", "info", "markd"].includes(p.m)) e.renderOrder = 2;
      par.add(e);
    };
    if (d.warp) {
      V.body.forEach((p) => {
        if (p.m !== "logo" && p.m !== "info") mesh(g, p, warped(p, d.warp));
      });
      d.dec.forEach((p) => mesh(g, p));
    } else d.body.forEach((p) => mesh(g, p));
    d.axles.forEach(([x, y]) =>
      [1, -1].forEach((s) => {
        const piv = new THREE.Group(),
          w = new THREE.Group();
        piv.position.set(x, d.r, s * y);
        piv.rotation.y = s === 1 ? Math.PI : 0;
        piv.scale.setScalar(d.ws || 1);
        V.wheel.forEach((p) => mesh(w, p));
        piv.add(w);
        g.add(piv);
        wheels.push([w, s, d.r]);
      }),
    );
    g.userData.wheels = wheels;
    return g;
  };
  const van = build("van"),
    small_ = build("small"),
    large = build("large"),
    luton = build("luton"),
    all = [van, small_, large, luton];
  const fleet = { small: small_, large, van, luton },
    SIZE = { small: [4.45, 1.85, 1.85], large: [5.93, 2.05, 2.72], van: [7.37, 2.02, 2.72], luton: [6.83, 2.14, 3.26] };
  // ---- road world
  const W = new THREE.Scene();
  W.environment = envDawn;
  W.environmentIntensity = 0.75;
  W.add(...all);
  const skyM = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { t: { value: T.sky }, dim: { value: 0 }, rot: { value: 0.5 } },
    vertexShader:
      "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}",
    fragmentShader:
      `varying vec3 d;uniform sampler2D t;uniform float dim,rot;void main(){vec3 n=normalize(d);float v=acos(clamp(max(n.y,.004),-1.,1.))/3.14159265;float u=fract(atan(n.z,n.x)/6.2831853+rot);vec4 s=textureLod(t,vec2(u,1.-v*1024./560.),0.);vec3 c=s.rgb*1.05;vec3 st=mix(vec3(.004,.008,.018),vec3(.012,.022,.045),exp(-max(n.y,0.)*3.));gl_FragColor=vec4(mix(c,st,dim),1.);#include <tonemapping_fragment>
#include <colorspace_fragment>
}`.replace("1.);#include", "1.);\n#include"),
  });
  T.sky.wrapS = THREE.RepeatWrapping;
  T.sky.generateMipmaps = false;
  T.sky.minFilter = THREE.LinearFilter;
  T.sky.needsUpdate = true;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), skyM);
  sky.frustumCulled = false;
  sky.renderOrder = -5;
  W.add(sky);
  let rt = new THREE.WebGLRenderTarget(512, 512, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    samples: 0,
  });
  const U = {
    ref: { value: rt.texture },
    rm: { value: new THREE.Matrix4() },
    dist: { value: 0 },
    dim: { value: 0 },
    time: { value: 0 },
    lamp: { value: new THREE.Vector4(0, 0, 0, 0) },
    v0: { value: new THREE.Vector4(3.7, 0, 3.6, 0.95) },
    v1: { value: new THREE.Vector4(0, 99, 1, 1) },
    v2: { value: new THREE.Vector4(0, 99, 1, 1) },
    v3: { value: new THREE.Vector4(0, 99, 1, 1) },
    ring: { value: 0 },
    routes: { value: 0 },
    skyc: { value: new Color("#2a3d57") },
    pxl: { value: 1 },
  };
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader:
        "varying vec3 w;varying vec4 q;uniform mat4 rm;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=rm*p;gl_Position=projectionMatrix*viewMatrix*p;}",
      fragmentShader: `varying vec3 w;varying vec4 q;uniform sampler2D ref;uniform float dist,dim,time,ring,routes;uniform vec4 lamp,v0,v1,v2,v3;uniform vec3 skyc;${NOISE}
float bx(vec2 p,vec4 b){vec2 d=abs(p-b.xy)-b.zw;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float ln(float z,float c,float h){float a=fwidth(z)*1.2;return 1.-smoothstep(h,h+a,abs(z-c));}
void main(){vec2 g=vec2(w.x+dist,w.z);float D=length(w-cameraPosition);vec3 V=(cameraPosition-w)/D;
float onroad=(1.-smoothstep(13.6,14.4,w.z))*smoothstep(-12.2,-11.7,w.z);onroad=mix(onroad,1.,dim);
float far=smoothstep(10.,90.,D);float big=fbm(g*.33),fine=vn(g*38.)*.6+vn(g*90.)*.4;fine=mix(fine,.5,smoothstep(4.,22.,D));
float wet=smoothstep(.36,.62,big);wet=mix(wet,.85,dim);float rough=mix(.62,.16,wet);rough=mix(rough,.32,far*.5);
vec3 asph=vec3(.020,.023,.029)*(.65+.7*fine)*(1.-.35*wet);asph=mix(asph,vec3(.007,.010,.017),dim);
// lane paint
float dash=step(fract(g.x/9.),.45);float paint=ln(w.z,2.36,.085)+dash*ln(w.z,-2.31,.06)+dash*ln(w.z,-6.05,.06)+ln(w.z,-9.68,.085);paint*=(1.-dim)*(.7+.3*fine)*(1.-smoothstep(120.,300.,D));asph=mix(asph,vec3(.62,.63,.62),clamp(paint,0.,1.));
// reflection, blurred by how rough and how far
vec2 uv=q.xy/q.w;vec2 nn=(vec2(vn(g*7.),vn(g*7.+31.))-.5)*.007*(1.-wet*.8)*(1.-far)*(1.-dim*.6);float lod=rough*6.5;vec3 R=vec3(0.);float sm=0.;for(int i=-2;i<=2;i++){float k=1.-abs(float(i))*.22;R+=k*textureLod(ref,uv+nn+vec2(0.,float(i)*.020*rough*2.),lod).rgb;sm+=k;}R/=sm;R=clamp(R,vec3(0.),vec3(12.));if(!(R.x>=0.))R=skyc*.3;
float F=.05+.95*pow(1.-max(V.y,0.),4.);F*=mix(.50,1.,wet);F=clamp(F*mix(1.,1.25,dim),0.,.92);
// soft contact shadows
float sh=1.;sh*=mix(.10,1.,smoothstep(-.55,.85,bx(w.xz,v0)));sh*=mix(.10,1.,smoothstep(-.6,.95,bx(w.xz,v1)));sh*=mix(.10,1.,smoothstep(-.6,.95,bx(w.xz,v2)));sh*=mix(.10,1.,smoothstep(-.6,.95,bx(w.xz,v3)));
vec3 amb=mix(skyc,vec3(.25,.28,.34),dim);vec3 c=asph*(amb*3.2)*sh;
// headlamp pools
vec2 lp=w.xz-lamp.xy;float ah=-lp.x;float lw=(abs(lp.y)-.35)/(.55+max(ah,0.)*.26);float cone=exp(-lw*lw)*smoothstep(.2,2.4,ah)*exp(-max(ah,0.)*.12);c+=asph*vec3(1.,.86,.62)*cone*lamp.w*15.;c+=vec3(1.,.84,.58)*cone*lamp.w*.05*wet;
c=mix(c,R*mix(1.,sh,.35),F);
// verge
vec3 gr=vec3(.030,.044,.040)*(.45+1.1*fbm(g*1.7))*(.6+.8*vn(g*21.))*(amb*4.2);c=mix(gr,c,onroad);
// showroom rings and glowing routes
float rr=length(w.xz-vec2(v0.x,0.));float ra=ring*(ln(rr,ring*6.4,.018)+.5*ln(rr,ring*6.75,.008)+.35*ln(rr,ring*9.2,.01));c+=vec3(1.25,.42,.09)*ra*1.3;c+=vec3(.11,.045,.014)*ring*exp(-rr*rr/49.)*.5;
if(routes>0.){float pr=0.;for(int i=0;i<3;i++){float z=float(i)*-3.75;float wob=0.;float dz=abs(w.z-z-wob);float run=fract(w.x*.018+time*.35+float(i)*.37);pr+=(exp(-dz*dz*90.)*1.2+exp(-dz*dz*3.)*.10)*(.35+1.3*pow(run,6.));}c+=vec3(1.,.42,.12)*pr*routes*(1.-smoothstep(60.,160.,abs(w.x)));}
float fog=1.-exp(-pow(D/210.,1.6));vec3 fc=mix(skyc*1.1,vec3(.004,.008,.018),dim);c=mix(c,fc,fog*mix(.96,1.,dim));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    }),
  );
  W.add(road);
  // barriers and hills give the eye something to pass
  const rail = new THREE.Group();
  const rm = S({ color: "#8b929b", metalness: 0.8, roughness: 0.42 });
  for (const z of [15.2, -11.2]) {
    for (const [y, h] of [
      [0.71, 0.14],
      [0.53, 0.1],
    ]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(620, h, 0.05), rm);
      b.position.set(0, y, z);
      rail.add(b);
    }
  }
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.76, 0.09), rm, 400);
  {
    const m = new THREE.Matrix4();
    for (let i = 0; i < 400; i++) {
      m.makeTranslation(((i >> 1) - 100) * 3.2, 0.38, i & 1 ? 15.29 : -11.29);
      post.setMatrixAt(i, m);
    }
    post.frustumCulled = false;
  }
  rail.add(post);
  W.add(rail);
  const hillM = [];
  const hills = new THREE.Group();
  [
    [-150, 15, 0.018],
    [-300, 30, 0.01],
    [170, 14, 0.018],
    [320, 28, 0.01],
  ].forEach(([z, h], j) => {
    const n = 220,
      p = [],
      ix = [];
    for (let i = 0; i < n; i++) {
      const x = -800 + (1600 * i) / (n - 1),
        y =
          h *
          (0.42 + 0.3 * Math.sin(x * 0.011 + j * 2) + 0.2 * Math.sin(x * 0.027 + j) + 0.06 * Math.sin(x * 0.09 + j));
      p.push(x, -2, z, x, Math.max(y, 0.6), z);
      if (i < n - 1) {
        const a = 2 * i;
        ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    const m = new THREE.MeshBasicMaterial({ color: j % 2 ? "#1c2f49" : "#0e1c30", side: 2, transparent: true });
    hillM.push(m);
    const e = new THREE.Mesh(g, m);
    e.frustumCulled = false;
    hills.add(e);
  });
  W.add(hills);
  // long-exposure light trails
  const nT = 44,
    tg = new THREE.InstancedBufferGeometry();
  {
    const p = new THREE.PlaneGeometry(1, 1, 40, 1);
    tg.index = p.index;
    tg.attributes.position = p.attributes.position;
    tg.attributes.uv = p.attributes.uv;
    const a = [],
      b = [];
    for (let i = 0; i < nT; i++) {
      const side = i % 3,
        z =
          side === 0 ? -8 - Math.random() * 1.4 : side === 1 ? -3.4 - Math.random() * 1.6 : -5.2 - Math.random() * 1.4;
      a.push(z, 0.25 + Math.random() * 1.0 + (i % 9 === 0 ? 1.1 : 0), Math.random(), 0.4 + Math.random());
      const c = side === 0 ? [1, 0.13, 0.08] : side === 1 ? [1, 0.5, 0.16] : [0.55, 0.75, 1];
      b.push(...c);
    }
    tg.setAttribute("a", new THREE.InstancedBufferAttribute(new Float32Array(a), 4));
    tg.setAttribute("c", new THREE.InstancedBufferAttribute(new Float32Array(b), 3));
    tg.instanceCount = nT;
  }
  const tU = { k: { value: 0 }, time: { value: 0 } };
  const trails = new THREE.Mesh(
    tg,
    new THREE.ShaderMaterial({
      uniforms: tU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: 2,
      vertexShader:
        "attribute vec4 a;attribute vec3 c;uniform float time,k;varying vec2 u;varying vec3 vc;varying float f;void main(){u=uv;vc=c;float L=46.+60.*k;float x=(fract(a.z+time*.55*a.w)*2.-1.)*120.;vec3 p=vec3(x+position.x*L,a.y+position.y*(.05+.05*a.w)+sin((x+position.x*L)*.03+a.z*9.)*.10,a.x);f=1.-abs(x)/120.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
      fragmentShader:
        "uniform float k;varying vec2 u;varying vec3 vc;varying float f;void main(){float e=pow(max(sin(u.x*3.14159),0.),1.5)*pow(max(1.-abs(u.y*2.-1.),0.),1.6);gl_FragColor=vec4(vc*e*k*f*2.4,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
    }),
  );
  trails.frustumCulled = false;
  W.add(trails);
  // headlamp glow
  const gc = doc.createElement("canvas");
  gc.width = gc.height = 128;
  {
    const x = gc.getContext("2d"),
      g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,244,220,1)");
    g.addColorStop(0.12, "rgba(255,232,190,.55)");
    g.addColorStop(0.4, "rgba(255,210,140,.12)");
    g.addColorStop(1, "rgba(255,200,120,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  const gt = new THREE.CanvasTexture(gc);
  const glow = (v, x, y, z, s) =>
    [1, -1].map((k) => {
      const m = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: gt, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
      );
      m.position.set(x, y, z * k);
      m.scale.setScalar(s);
      v.add(m);
      return m;
    });
  const lamps = [
    ...glow(van, -0.02, 0.965, 0.74, 1.45),
    ...glow(large, -0.02, 0.965, 0.74, 1.45),
    ...glow(luton, -0.02, 0.965, 0.74, 1.45),
    ...glow(small_, -0.02, 0.858, 0.66, 1.25),
  ];
  // cartons and pallets for the service scenes
  const card = S({ color: "#a77b4c", roughness: 0.85 }),
    tape = S({ color: ACCENT, roughness: 0.5, metalness: 0.3 }),
    wood = S({ color: "#7a5b39", roughness: 0.9 });
  const carton = (w, h, d) => {
    const g = new THREE.Group(),
      b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), card),
      t = new THREE.Mesh(new THREE.BoxGeometry(w * 1.004, h * 1.004, 0.055), tape);
    g.add(b, t);
    return g;
  };
  const pallets = [0, 1, 2, 3].map((i) => {
    const g = new THREE.Group();
    for (let a = -1; a <= 1; a++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.12), wood);
      s.position.set(0, 0.05, a * 0.42);
      g.add(s);
    }
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 1), wood);
    t.position.y = 0.115;
    g.add(t);
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 2; x++)
        for (let z = 0; z < 2; z++) {
          if (y === 2 && (x + z + i) % 4 === 3) continue;
          const c = carton(0.56, 0.44, 0.46);
          c.position.set((x - 0.5) * 0.58, 0.36 + y * 0.45, (z - 0.5) * 0.48);
          g.add(c);
        }
    W.add(g);
    g.visible = false;
    return g;
  });
  const parcels = [
    [0, 0, 0.7, 0.5, 0.55],
    [0.8, 0, 0.55, 0.42, 0.5],
    [0.15, 0.5, 0.5, 0.36, 0.42],
    [-0.75, 0, 0.5, 0.6, 0.45],
    [0.85, 0.42, 0.42, 0.3, 0.36],
    [-0.7, 0.6, 0.4, 0.28, 0.36],
  ].map(([x, y, w, h, d]) => {
    const c = carton(w, h, d);
    c.userData.h = [x, y + h / 2 + 0.01, h];
    W.add(c);
    c.visible = false;
    return c;
  });
  // measuring lines for the showroom
  const dimG = new THREE.Group(),
    dm = new THREE.MeshBasicMaterial({ color: new Color(ACCENT).multiplyScalar(1.4), transparent: true });
  const bar = () => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), dm);
      dimG.add(m);
      return m;
    },
    D = [...Array(6)].map(bar);
  W.add(dimG);
  // ---- map world
  const Q = new THREE.Scene();
  Q.environment = envStudio;
  Q.environmentIntensity = 0.55;
  const K = Math.cos((54.4 * Math.PI) / 180),
    XY = (lat, lon) => [(lon + 3.1) * K * 1.0, (lat - 54.6) * 1.0];
  const mapG = new THREE.Group();
  mapG.rotation.x = -Math.PI / 2;
  Q.add(mapG);
  const topM = P({ color: "#1a4070", roughness: 0.42, metalness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
    sideM = S({ color: "#d8631f", metalness: 0.35, roughness: 0.4, emissive: "#6a2606", emissiveIntensity: 0.45 }),
    ieM = S({ color: "#0c1a2e", roughness: 0.7 });
  const land = (rs, d, mt, ms) => {
    const sh = rs.map((a) => {
      const s = new THREE.Shape();
      for (let i = 0; i < a.length; i += 2) {
        const [x, y] = XY(a[i + 1], a[i]);
        i ? s.lineTo(x, y) : s.moveTo(x, y);
      }
      return s;
    });
    const g = new THREE.ExtrudeGeometry(sh, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.012,
      bevelSegments: 2,
      curveSegments: 1,
    });
    mapG.add(new THREE.Mesh(g, [mt, ms]));
  };
  const Dp = 0.26;
  land(data.uk.gb, Dp, topM, sideM);
  land(data.uk.ie, 0.1, ieM, ieM);
  const Zt = Dp + 0.02;
  const key = new THREE.DirectionalLight("#ffe3b8", 2.1);
  key.position.set(-4, 5, 2);
  Q.add(key);
  const fil = new THREE.DirectionalLight("#7fb0ff", 1.1);
  fil.position.set(5, 3, -4);
  Q.add(fil);
  const grid = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time: tU.time },
      vertexShader:
        "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 p;uniform float time;void main(){vec2 g=abs(fract(p*1.)-.5);float l=1.-smoothstep(0.,fwidth(p.x)*1.4,min(.5-g.x,.5-g.y));float r=length(p-vec2(.4,-.6));float f=exp(-r*r*.022);float w=exp(-(r-mod(time*1.6,14.))*(r-mod(time*1.6,14.))*2.56)*.5;gl_FragColor=vec4(vec3(.32,.46,.68)*l*.15*f+vec3(.07,.13,.23)*f*.5+vec3(.95,.42,.14)*w*f*.16,smoothstep(0.,.25,f));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
    }),
  );
  grid.position.z = -0.03;
  mapG.add(grid);
  const dg = new THREE.BufferGeometry();
  {
    const p = [],
      s = [];
    PC.forEach((c, i) => {
      const [x, y] = XY(c.lat, c.lon);
      c.x = x;
      c.y = y;
      c.i = i;
      p.push(x, y, Zt + 0.03);
      s.push((i * 0.61803) % 1, 0);
    });
    dg.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    dg.setAttribute("s", new THREE.Float32BufferAttribute(s, 2));
  }
  const dU = { time: tU.time, px: { value: 1 }, on: { value: 1 } };
  const dots = new THREE.Points(
    dg,
    new THREE.ShaderMaterial({
      uniforms: dU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        "attribute vec2 s;uniform float time,px;varying float b;varying float h;void main(){float t=fract(time*.28+s.x);b=.38+1.1*exp(-(t-.5)*(t-.5)*81.);h=s.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=px*(.20+.16*b+.42*h)/-m.z;gl_Position=projectionMatrix*m;}",
      fragmentShader:
        "varying float b,h;uniform float on;void main(){float r=length(gl_PointCoord-.5)*2.;float c=smoothstep(.34,.20,r)*1.4+exp(-r*r*5.)*.55;float ring=h*smoothstep(.10,.0,abs(r-.78))*.9;if(r>1.)discard;gl_FragColor=vec4(mix(vec3(1.,.52,.18),vec3(1.,.95,.82),h)*(c*b*.85+ring)*on,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
    }),
  );
  mapG.add(dots);
  const tag = (txt, sub) => {
    const c = doc.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const x = c.getContext("2d");
    x.font = "700 60px Archivo, Arial, sans-serif";
    x.textBaseline = "middle";
    x.shadowColor = "#061020";
    x.shadowBlur = 14;
    x.fillStyle = "#fff";
    x.fillText(txt, 16, 66);
    const w = x.measureText(txt).width;
    if (sub) {
      x.font = '500 44px "Instrument Sans", Arial, sans-serif';
      x.fillStyle = "#ffc9a3";
      x.fillText(sub, 16 + w + 18, 68);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }),
    );
    s.center.set(0, 0.5);
    s.renderOrder = 9;
    return s;
  };
  const tags = Object.entries(NAMES).map(([a, n]) => {
    const c = PC.find((p) => p.a === a),
      s = tag(a, n);
    s.position.set(c.x + 0.1, c.y + 0.06, Zt + 0.14);
    s.userData.a = a;
    mapG.add(s);
    return s;
  });
  const rtU = { p: { value: 0 }, time: tU.time };
  const routeM = new THREE.ShaderMaterial({
    uniforms: rtU,
    transparent: true,
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec2 u;uniform float p,time;void main(){if(u.x>p)discard;float f=.75+.55*sin(u.x*60.-time*9.);gl_FragColor=vec4(vec3(1.7,.62,.15)*f+vec3(.6,.24,.05)*exp(-(p-u.x)*30.),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
  });
  let route = null,
    curve = null,
    pair = null;
  const mini = new THREE.Group(),
    mv = build("van"),
    mw = P({ color: "#f2f4f7", roughness: 0.35, clearcoat: 1, emissive: "#8a93a0", emissiveIntensity: 0.35 });
  mv.traverse((e) => {
    if (e.material === M.paint) e.material = mw;
    if (["logo", "info", "markd"].some((k) => e.material === M[k])) e.visible = false;
  });
  mv.position.set(-3.7, 0, 0);
  mini.add(mv);
  mini.rotation.x = Math.PI / 2;
  const miniH = new THREE.Group();
  miniH.add(mini);
  miniH.scale.setScalar(0.135);
  mapG.add(miniH);
  miniH.visible = false;
  const setRoute = (a, b) => {
    const key = a.a + b.a;
    if (pair === key) return;
    pair = key;
    const s = dg.attributes.s;
    for (let i = 0; i < PC.length; i++) s.array[i * 2 + 1] = 0;
    s.array[a.i * 2 + 1] = s.array[b.i * 2 + 1] = 1;
    s.needsUpdate = true;
    const A = new V3(a.x, a.y, Zt + 0.05),
      B = new V3(b.x, b.y, Zt + 0.05),
      m = A.clone().lerp(B, 0.5),
      d = A.distanceTo(B),
      n = new V3(-(B.y - A.y), B.x - A.x, 0).normalize();
    m.addScaledVector(n, d * 0.16 * (a.x < b.x ? 1 : -1));
    m.z += 0.1 + d * 0.05;
    curve = new THREE.QuadraticBezierCurve3(A, m, B);
    const g = new THREE.TubeGeometry(curve, 90, 0.022, 8);
    if (route) {
      route.geometry.dispose();
      route.geometry = g;
    } else {
      route = new THREE.Mesh(g, routeM);
      mapG.add(route);
    }
    rT = 0;
    o.onRoute && o.onRoute(TOWN[a.a] + " to " + TOWN[b.a]);
  };
  let rT = 0,
    auto = 0,
    autoT = 99;
  const demo = [
    ["ST", "EH"],
    ["PL", "AB"],
    ["CF", "NR"],
    ["BT", "SW"],
    ["L", "HU"],
    ["IV", "SO"],
    ["EX", "NE"],
    ["G", "BS"],
  ];
  // ---- cameras
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 1200),
    cm = new THREE.PerspectiveCamera(),
    look = new V3(),
    mir = new V3();
  // pos, target, field of view, sideways shift, upward shift; second set is for phones
  const HERO = [
    [0, [-6.9, 1.05, 5.6], [2.5, 1.2, 0.1], 34, -0.17, -0.02],
    [0.3, [-5.0, 0.72, 5.2], [1.5, 1.05, 0.2], 36, -0.19, -0.02],
    [0.44, [-4.4, 0.66, 5.6], [1.7, 1.05, 0.2], 36, -0.19, -0.02],
    [0.56, [2.2, 0.95, 7.2], [3.5, 1.25, 0], 46, 0, -0.04],
    [0.7, [12.0, 1.35, 4.6], [4.4, 1.2, 0], 38, -0.13, 0],
    [0.84, [13.0, 1.45, 4.6], [4.4, 1.2, 0], 38, -0.13, 0],
    [1, [17.5, 2.3, 4.6], [0, 1.1, 0], 36, 0, 0],
  ];
  const HEROm = [
    [0, [-8.4, 1.4, 7.2], [3.1, 1.1, 0], 46, 0, -0.27],
    [0.3, [-5.2, 0.8, 5.4], [1.6, 1.0, 0.2], 46, 0, 0.12],
    [0.44, [-4.6, 0.85, 5.8], [1.8, 1.0, 0.2], 46, 0, 0.12],
    [0.54, [-1.6, 1.25, 8.6], [3.6, 1.25, 0], 58, 0, 0.1],
    [0.74, [13.2, 1.5, 6.2], [4.6, 1.2, 0], 44, 0, 0.14],
    [1, [20, 2.4, 5], [0, 1.1, 0], 40, 0, 0.1],
  ];
  const mix = (K, p) => {
    let i = 0;
    while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const a = K[i],
      b = K[i + 1],
      t = ss(a[0], b[0], p);
    return {
      p: a[1].map((v, j) => lerp(v, b[1][j], t)),
      l: a[2].map((v, j) => lerp(v, b[2][j], t)),
      f: lerp(a[3], b[3], t),
      x: lerp(a[4], b[4], t),
      y: lerp(a[5], b[5], t),
    };
  };
  let w = 1,
    h = 1,
    dpr = 1,
    q = 1;
  const size = () => {
    w = canvas.clientWidth || win.innerWidth;
    h = canvas.clientHeight || win.innerHeight;
    dpr = Math.min(win.devicePixelRatio || 1, small() ? 1.6 : 1.75) * q;
    r.setPixelRatio(dpr);
    r.setSize(w, h, false);
    const s = small() ? 0.6 : 0.55;
    rt.setSize(Math.max(64, Math.round(w * dpr * s)), Math.max(64, Math.round(h * dpr * s)));
  };
  size();
  const setCam = (c) => {
    cam.fov = c.f;
    cam.aspect = w / h;
    cam.position.set(...c.p);
    look.set(...c.l);
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    cam.setViewOffset(w, h, c.x * w, c.y * h, w, h);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  };
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const reflect = () => {
    cm.position.set(cam.position.x, -cam.position.y, cam.position.z);
    mir.set(look.x, -look.y, look.z);
    cm.up.set(0, -1, 0);
    cm.lookAt(mir);
    cm.projectionMatrix.copy(cam.projectionMatrix);
    cm.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    cm.updateMatrixWorld();
    cm.matrixWorldInverse.copy(cm.matrixWorld).invert();
    U.rm.value.copy(bias).multiply(cm.projectionMatrix).multiply(cm.matrixWorldInverse);
    road.visible = false;
    r.setRenderTarget(rt);
    r.clear();
    r.render(W, cm);
    r.setRenderTarget(null);
    road.visible = true;
  };
  // ---- sections and scroll
  const secs = scroll.sections,
    by = scroll.byName;
  const st = {
    show: o.van || "van",
    shown: o.van || "van",
    swap: 1,
    spin: -0.62,
    spinV: 0,
    drag: null,
    colour: 0,
    colT: 0,
    from: null,
    to: null,
    dist: 0,
    speed: 0,
  };
  const hide = () => {
    pallets.forEach((p) => (p.visible = false));
    parcels.forEach((p) => (p.visible = false));
    dimG.visible = false;
    for (const g of all) {
      g.visible = false;
      g.position.set(0, 0, 0);
      g.rotation.y = 0;
    }
    U.v0.value.set(0, 99, 1, 1);
    U.v1.value.set(0, 99, 1, 1);
    U.v2.value.set(0, 99, 1, 1);
    U.v3.value.set(0, 99, 1, 1);
    U.lamp.value.w = 0;
    U.routes.value = 0;
    U.ring.value = 0;
  };
  const place = (g, k, x, z, u) => {
    g.visible = true;
    g.position.set(x, 0, z);
    const s = SIZE[k];
    u.value.set(x + s[0] / 2, z, s[0] / 2 - 0.12, s[1] / 2 - 0.06);
  };
  const dim = (g, on) => {
    dimG.visible = on > 0.02;
    if (!dimG.visible) return;
    dm.opacity = on;
    const s = SIZE[g],
      L = s[0],
      z = s[1] / 2 + 0.75,
      t = 0.018,
      a = ss(0, 1, on);
    dimG.position.copy(fleet[g].position);
    dimG.rotation.y = fleet[g].rotation.y;
    const set = (m, x, y, zz, sx, sy, sz) => {
      m.position.set(x, y, zz);
      m.scale.set(sx, sy, sz);
    };
    set(D[0], L / 2, 0.03, z, L * a, t, t);
    set(D[1], L / 2 - (L / 2) * a, 0.03, z, t, t, 0.34);
    set(D[2], L / 2 + (L / 2) * a, 0.03, z, t, t, 0.34);
    set(D[3], L + 0.55, s[2] / 2, 0, t, s[2] * a, t);
    set(D[4], L + 0.55, s[2] / 2 - (s[2] / 2) * a + 0.01, 0, t, t, 0.34);
    set(D[5], L + 0.55, s[2] / 2 + (s[2] / 2) * a, 0, t, t, 0.34);
  };
  const pr = new V3(),
    pin = (el, x, y, z, g, on) => {
      if (!el) return;
      pr.set(x, y, z).applyMatrix4(g.matrixWorld).project(cam);
      el.style.transform = `translate(-50%,-50%) translate(${clamp((pr.x * 0.5 + 0.5) * w, el.offsetWidth / 2 + 10, w - el.offsetWidth / 2 - 10).toFixed(1)}px,${((0.5 - pr.y * 0.5) * h).toFixed(1)}px)`;
      el.style.opacity = on.toFixed(2);
    };
  const lbL = root.querySelector("[data-label=length]"),
    lbH = root.querySelector("[data-label=height]");
  let last = performance.now(),
    tm = 0,
    slow = 0,
    frames = 0,
    dead = false,
    raf = 0,
    active = "";
  function scene(dt) {
    const m = small();
    let a = "";
    for (const s of secs) if (s.visible && (s.middle || !a)) a = s.name;
    active = a;
    canvas.style.visibility = a ? "visible" : "hidden";
    if (!a) return;
    const mv_ = calm.matches ? 0 : 1;
    let sp = 16;
    hide();
    U.time.value = tU.time.value = tm * mv_;
    if (a === "map") {
      mapScene(dt, m);
      return;
    }
    let c,
      dm_ = 0,
      tr = 0.12,
      ei = 0.62;
    rail.visible = hills.visible = true;
    skyM.uniforms.rot.value = 0.5;
    if (a === "hero") {
      const p = by.hero.progress;
      c = mix(m ? HEROm : HERO, p);
      const b = mv_ * Math.sin(tm * 0.6) * 0.03;
      c.p[1] += b;
      place(van, "van", -ss(0.86, 1, p) * 26, 0, U.v0);
      U.lamp.value.set(van.position.x - 0.1, 0, 0, 1);
      ei = lerp(0.62, 0.3, ss(0.55, 0.7, p));
      sp = lerp(13, 34, ss(0.7, 1, p));
      tr = lerp(0.1, 1, ss(0.62, 0.95, p));
    } else if (a === "services") {
      const p = by.services.progress * 4,
        i = Math.min(3, Math.floor(p)),
        f = p - i,
        inn = i === 0 ? 1 : ss(0, 0.16, f),
        out = i === 3 ? 0 : ss(0.86, 1, f),
        x = (1 - inn) * 46 - out * 46;
      tr = 0.1 + 0.9 * Math.max(1 - inn, out);
      sp = 18 + 22 * Math.max(1 - inn, out);
      if (i === 0) {
        place(luton, "luton", x, 0, U.v0);
        U.lamp.value.set(x - 0.1, 0, 0, 1);
        const t = ss(0, 1, f);
        c = m
          ? { p: [-8.6 + t * 3, 1.5, 8.8], l: [2.7, 1.6, 0], f: 52, x: 0, y: 0.2 }
          : { p: [-6.0 + t * 3, 1.0 + t * 0.7, 7.0 - t * 0.4], l: [2.9, 1.55, 0], f: 38, x: -0.16, y: 0 };
      } else if (i === 1) {
        sp *= 0;
        ei = 0.42;
        place(van, "van", x, 0, U.v0);
        U.lamp.value.set(x - 0.1, 0, 0, 0.6);
        const t = ss(0.1, 0.95, f);
        pallets.forEach((g, j) => {
          const u = ss(0.08 + j * 0.09, 0.36 + j * 0.09, f);
          g.visible = u > 0.005 && inn > 0.98 && out < 0.02;
          g.position.set(8.75 + (j % 2) * 1.35 + (1 - u) * 9, 0, -1.75 - (j >> 1) * 1.15);
          g.scale.setScalar(0.98);
        });
        c = m
          ? { p: [18.6 - t * 2, 2.8, 10.4], l: [5.7, 1.3, -0.5], f: 52, x: 0, y: 0.2 }
          : { p: [14.6 - t * 2.6, 2.1, 6.8], l: [6.6, 1.3, -0.5], f: 41, x: -0.15, y: 0 };
      } else if (i === 2) {
        sp *= 0;
        place(small_, "small", x, 0, U.v0);
        U.lamp.value.set(x - 0.1, 0, 0, 0.8);
        parcels.forEach((g, j) => {
          const [px, py] = g.userData.h,
            u = ss(0.14 + j * 0.07, 0.34 + j * 0.07, f) * (1 - out);
          g.visible = u > 0.01 && inn > 0.98;
          g.position.set(x + 2.35 + px, py + (1 - u) * 2.6, 1.95 + (j % 2) * 0.12);
          g.rotation.y = (1 - u) * 1.6 + (j - 2) * 0.09;
          g.scale.setScalar(lerp(0.4, 1, u) * 0.8);
        });
        parcels.forEach((g) => {
          g.position.y *= 0.8;
        });
        const t = ss(0, 1, f);
        c = m
          ? { p: [-3.4 + t * 1.6, 1.5, 8.6], l: [2.2, 0.95, 0.5], f: 46, x: 0, y: 0.2 }
          : { p: [-1.9 + t * 2.0, 1.05, 6.1], l: [2.05, 0.92, 0.55], f: 40, x: -0.19, y: 0 };
      } else {
        const t = ss(0, 1, f);
        place(van, "van", -2 + x * 0.4, 0, U.v0);
        place(luton, "luton", 2.4 + x * 0.7, -3.75, U.v1);
        place(small_, "small", -5.4 + x * 0.7, -3.75, U.v3);
        place(large, "large", -1.4 + x, -7.5, U.v2);
        U.lamp.value.set(-2.1 + x * 0.4, 0, 0, 1);
        U.routes.value = ss(0.05, 0.4, f);
        sp = 20;
        tr = 0.5;
        c = m
          ? { p: [-13 + t * 5, 13.5, 17 - t * 2.5], l: [1.0, 0, -3], f: 49, x: 0, y: 0.16 }
          : { p: [-11.5 + t * 5, 7.2 + t * 1.2, 10.4 - t * 1.2], l: [1.3, 0.4, -3.2], f: 38, x: -0.18, y: 0 };
      }
    } else {
      // showroom
      dm_ = 1;
      tr = 0;
      sp = 0;
      rail.visible = hills.visible = false;
      const p = by.showroom.progress;
      if (st.show !== st.shown) {
        st.swap -= dt * 3;
        if (st.swap <= 0) {
          st.shown = st.show;
          st.swap = 0;
          o.onShown && o.onShown(st.shown);
        }
      } else st.swap = Math.min(1, st.swap + dt * 1.7);
      const k = st.shown,
        g = fleet[k],
        s = SIZE[k],
        e = ss(0, 1, st.swap);
      if (!st.drag) {
        st.spin += dt * 0.16 * mv_ + st.spinV * dt;
        st.spinV *= Math.exp(-dt * 2.6);
      }
      const an = st.spin + p * 1.1;
      g.visible = true;
      const co = Math.cos(an),
        si = Math.sin(an),
        L = s[0] / 2;
      g.rotation.y = an;
      g.position.set(3.7 - L * co, -0.0 - (1 - e) * 0.0, L * si);
      g.scale.setScalar(1);
      U.v0.value.set(3.7, 0, 0.1, 99);
      U.v0.value.set(
        3.7,
        0,
        Math.abs(co) * L + (Math.abs(si) * s[1]) / 2 - 0.4,
        Math.abs(si) * L + (Math.abs(co) * s[1]) / 2 - 0.4,
      );
      const d = { small: 0.76, large: 0.92, van: 1, luton: 1.08 }[k];
      U.ring.value = ss(0.0, 1, e) * 0.86 * Math.max(0.7, L / 3.685);
      g.updateMatrixWorld();
      c = m
        ? { p: [3.7 - 8 * d, 3.4 * d, 23.5 * d], l: [3.7, 1.1 * Math.sqrt(d), 0], f: 44, x: 0, y: -0.035 }
        : { p: [3.7 - 4.4 * d, 1.9 * d, 11.6 * d], l: [3.7, 1.25 * Math.sqrt(d), 0], f: 36, x: -0.06, y: -0.105 };
      ei = 1.55;
      veil = 1 - e;
    }
    setCam(c);
    const want = dm_ ? envStudio : envDawn;
    if (W.environment !== want) W.environment = want;
    W.environmentIntensity = ei;
    W.environmentRotation.y = dm_ ? 0 : -1.45;
    skyM.uniforms.dim.value = U.dim.value = dm_;
    tU.k.value = tr * (calm.matches ? 0.25 : 1);
    trails.visible = tr > 0.01;
    if (a !== "showroom") veil = 0;
    canvas.style.opacity = 1 - veil * 0.96;
    st.speed += (sp * mv_ - st.speed) * Math.min(1, dt * 3);
    st.dist -= st.speed * dt;
    U.dist.value = st.dist % 3600;
    post.position.x = -(((st.dist % 3.2) + 3.2) % 3.2) * 1;
    hills.position.x = 0;
    for (const g of all)
      if (g.visible)
        for (const [wh, s, R] of g.userData.wheels)
          wh.rotation.z = (s * (st.dist + (a === "showroom" ? 0 : g.position.x))) / R;
    const lk = dm_ ? 0.55 : 1;
    lamps.forEach((l) => {
      const g = l.parent;
      l.material.opacity =
        lk *
        clamp(
          (g
            .localToWorld(pr.copy(l.position))
            .sub(cam.position)
            .normalize()
            .dot(new V3(1, 0, 0).applyQuaternion(g.quaternion)) -
            0.05) *
            1.7,
        );
    });
    if (a === "showroom") {
      const on = o.measured.includes(st.shown) ? ss(0.25, 1, st.swap) : 0,
        side = on * ss(0.72, 0.9, Math.abs(Math.cos(fleet[st.shown].rotation.y))),
        k = st.shown,
        s = SIZE[k];
      dim(k, side);
      dimG.updateMatrixWorld();
      pin(lbL, s[0] / 2, 0.03, s[1] / 2 + 1.2, dimG, side);
      pin(lbH, m ? s[0] / 2 : s[0] + 1.75, m ? s[2] + 0.75 : s[2] / 2, 0, dimG, side);
    }
    reflect();
    r.render(W, cam);
  }
  let veil = 0;
  function mapScene(dt, m) {
    canvas.style.opacity = 1;
    const p = by.map.progress;
    const a = st.from,
      b = st.to;
    if (a && b && a !== b) setRoute(a, b);
    else {
      autoT += dt;
      if (autoT > 5.2) {
        autoT = 0;
        const [x, y] = demo[auto++ % demo.length];
        setRoute(
          PC.find((c) => c.a === x),
          PC.find((c) => c.a === y),
        );
      }
    }
    rT += dt;
    const g = calm.matches ? 1 : ss(0, 2.6, rT);
    rtU.p.value = g;
    const t = ss(0, 1, p),
      rise = ss(0, 0.28, p);
    mapG.position.y = -(1 - rise) * 1.4;
    const ang = lerp(-0.55, 0.32, t) + (calm.matches ? 0 : Math.sin(tm * 0.18) * 0.05);
    mapG.rotation.z = ang * 0.55;
    if (curve) {
      const u = clamp(g, 0.001, 0.999),
        q0 = curve.getPoint(u),
        q1 = curve.getTangent(u);
      miniH.visible = true;
      miniH.position.copy(q0);
      miniH.position.z += 0.02;
      miniH.rotation.z = Math.atan2(-q1.y, -q1.x);
    }
    const zoom = lerp(1.22, 1.1, t);
    const c = m
      ? { p: [0.1, 10.4 * zoom, 9.4 * zoom], l: [-0.25, -0.2, 0.2], f: 58, x: 0, y: -0.16 }
      : { p: [0.2, 7.6 * zoom, 7.4 * zoom], l: [0.1, 0, 0.35], f: 46, x: -0.17, y: -0.03 };
    setCam(c);
    dU.px.value = h * dpr * 0.9;
    const ts = m ? 1.15 : 1.12;
    tags.forEach((s) => {
      const on = pair && (pair.startsWith(s.userData.a) || pair.endsWith(s.userData.a));
      s.scale.set(ts * 4 * 0.42, ts * 0.42, 1);
      s.material.opacity = on ? 1 : m ? 0 : 0.62;
      s.visible = s.material.opacity > 0;
    });
    r.setClearColor("#050d19", 1);
    r.clear();
    r.render(Q, cam);
    r.setClearColor(0, 1);
  }
  // Resizing empties the canvas, so it happens right before a frame is drawn, never after.
  let resized = false;
  function frame(now) {
    if (dead) return;
    if (resized) {
      resized = false;
      size();
    }
    raf = win.requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tm += dt;
    scroll.update(dt, calm.matches);
    scene(dt);
    if (active) {
      frames++;
      slow += dt;
      if (frames === 45) {
        const f = slow / 45;
        if (f > 0.03 && q > 0.55) {
          q *= 0.8;
          resized = true;
        }
        frames = 0;
        slow = 0;
      }
    }
  }
  const ro = new ResizeObserver(() => (resized = true));
  ro.observe(canvas);
  // drag to turn
  const stage = root.querySelector("[data-stage=showroom]"),
    off = [];
  if (stage) {
    const listen = (t, f) => {
      stage.addEventListener(t, f);
      off.push(() => stage.removeEventListener(t, f));
    };
    stage.style.touchAction = "pan-y";
    const dn = (e) => {
        if (e.target.closest("button,a,input")) return;
        st.drag = [e.clientX, st.spin, performance.now()];
        stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
      },
      mvv = (e) => {
        if (!st.drag) return;
        const d = (e.clientX - st.drag[0]) * 0.009;
        const n = st.drag[1] + d;
        st.spinV = (n - st.spin) * 30;
        st.spin = n;
      },
      up = () => {
        st.drag = null;
        st.spinV = clamp(st.spinV, -3, 3);
      };
    listen("pointerdown", dn);
    listen("pointermove", mvv);
    listen("pointerup", up);
    listen("pointercancel", up);
  }
  scroll.update(0, true);
  r.compile(W, cam);
  hide();
  all.forEach((g) => (g.visible = true));
  r.compile(W, cam);
  hide();
  van.visible = true;
  prog(1);
  raf = win.requestAnimationFrame((t) => {
    last = t;
    frame(t);
  });
  return {
    vehicle(k) {
      st.show = k;
    },
    turn(d) {
      st.spinV += d;
    },
    pause(on) {
      calm.matches = on;
    },
    route(f, t) {
      st.from = areaOf(f);
      st.to = areaOf(t);
      if (!(st.from && st.to)) autoT = 99 * (autoT > 5 ? 1 : 0) + autoT;
    },
    destroy() {
      dead = true;
      win.cancelAnimationFrame(raf);
      ro.disconnect();
      off.forEach((f) => f());
      for (const s of [W, Q, studio])
        s.traverse((x) => {
          x.geometry?.dispose();
          [x.material].flat().forEach((m) => m?.dispose());
        });
      Object.values(T).forEach((t) => t.dispose());
      rt.dispose();
      pm.dispose();
      r.dispose();
    },
  };
}
