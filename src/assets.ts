// Central loader & GPU cache for all downloaded CC0 Poly Haven + MIT Three.js assets.
// Loaded via staticFile() with Remotion delayRender/continueRender so frames never capture unloaded textures/models.
import * as THREE from 'three';
import { staticFile } from 'remotion';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type PBRSet = {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
};

export type LoadedAssets = {
  hdrDay: THREE.DataTexture;
  hdrSunset: THREE.DataTexture;
  waterNormals: THREE.Texture;
  pbr: Record<'brick_red' | 'brick_yellow' | 'cobble' | 'quay_stone' | 'slate' | 'deck_wood', PBRSet>;
  models: Record<'barrel_03' | 'combination_wrench' | 'cross_pein_hammer' | 'bench_vice_01' | 'metal_toolbox' | 'flathead_screwdriver' | 'pipe_wrench' | 'potted_plant_04' | 'planter_box_01', THREE.Group>;
};

let PROMISE: Promise<LoadedAssets> | null = null;
export let ASSETS: LoadedAssets | null = null;

const loadTex = (loader: THREE.TextureLoader, path: string, srgb: boolean): Promise<THREE.Texture> =>
  new Promise((resolve, reject) => {
    loader.load(
      staticFile(path),
      (t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = 8;
        t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        resolve(t);
      },
      undefined,
      reject,
    );
  });

const loadHdr = (loader: RGBELoader, path: string): Promise<THREE.DataTexture> =>
  new Promise((resolve, reject) => {
    loader.load(
      staticFile(path),
      (t) => {
        t.mapping = THREE.EquirectangularReflectionMapping;
        resolve(t);
      },
      undefined,
      reject,
    );
  });

const loadGltf = (loader: GLTFLoader, path: string): Promise<THREE.Group> =>
  new Promise((resolve, reject) => {
    loader.load(
      staticFile(path),
      (g) => {
        g.scene.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        resolve(g.scene);
      },
      undefined,
      reject,
    );
  });

export const loadAllAssets = (): Promise<LoadedAssets> => {
  if (ASSETS) return Promise.resolve(ASSETS);
  if (PROMISE) return PROMISE;

  const tl = new THREE.TextureLoader();
  const rl = new RGBELoader();
  const gl = new GLTFLoader();

  const pbrKeys = ['brick_red', 'brick_yellow', 'cobble', 'quay_stone', 'slate', 'deck_wood'] as const;
  const modelKeys = ['barrel_03', 'combination_wrench', 'cross_pein_hammer', 'bench_vice_01', 'metal_toolbox', 'flathead_screwdriver', 'pipe_wrench', 'potted_plant_04', 'planter_box_01'] as const;

  PROMISE = Promise.all([
    loadHdr(rl, 'assets/hdr/day.hdr'),
    loadHdr(rl, 'assets/hdr/sunset.hdr'),
    loadTex(tl, 'assets/tex/waternormals.jpg', false),
    Promise.all(
      pbrKeys.map(async (k) => {
        const [map, normalMap, roughnessMap] = await Promise.all([
          loadTex(tl, `assets/tex/${k}_diff.jpg`, true),
          loadTex(tl, `assets/tex/${k}_nor.jpg`, false),
          loadTex(tl, `assets/tex/${k}_rough.jpg`, false),
        ]);
        return [k, { map, normalMap, roughnessMap }] as const;
      }),
    ),
    Promise.all(
      modelKeys.map(async (k) => {
        const scene = await loadGltf(gl, `assets/models/${k}/${k}.gltf`);
        return [k, scene] as const;
      }),
    ),
  ]).then(([hdrDay, hdrSunset, waterNormals, pbrEntries, modelEntries]) => {
    const pbr = Object.fromEntries(pbrEntries) as LoadedAssets['pbr'];
    const models = Object.fromEntries(modelEntries) as LoadedAssets['models'];
    ASSETS = { hdrDay, hdrSunset, waterNormals, pbr, models };
    return ASSETS;
  });

  return PROMISE;
};

// Clone a cached PBR texture set with custom repeat tiling cleanly
export const clonePbr = (key: keyof LoadedAssets['pbr'], rx: number, ry: number): {
  map: THREE.Texture; bump: THREE.Texture; rough?: THREE.Texture;
} | null => {
  if (!ASSETS) return null;
  const src = ASSETS.pbr[key];
  const dup = (t: THREE.Texture) => {
    const c = t.clone();
    c.repeat.set(rx, ry);
    c.wrapS = c.wrapT = THREE.RepeatWrapping;
    c.needsUpdate = true;
    return c;
  };
  return {
    map: dup(src.map),
    bump: dup(src.normalMap),
    rough: dup(src.roughnessMap),
  };
};
