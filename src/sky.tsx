// Real photographic CC0 Poly Haven HDRI Sky Dome + PMREM Environment Map for true glass/steel/chrome reflections!
// Uses kloofendal_48d_partly_cloudy_puresky (day) & belfast_sunset_puresky (golden-hour finale).
import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ASSETS } from './assets';
import { shotNo, todOf } from './cues';

export const AtmosphericSky: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene } = useThree();
  const n = shotNo(t);
  const tod = todOf(n);
  const isDark = tod === 'xray' || tod === 'workshop';
  const isSunset = tod === 'backlit';

  useEffect(() => {
    if (!ASSETS) return;
    if (isDark) {
      scene.background = new THREE.Color(tod === 'xray' ? '#071624' : '#261F2A');
      return;
    }
    const hdr = isSunset ? ASSETS.hdrSunset : ASSETS.hdrDay;
    const pm = new THREE.PMREMGenerator(gl);
    pm.compileEquirectangularShader();
    const env = pm.fromEquirectangular(hdr).texture;
    scene.environment = env;
    scene.environmentIntensity = isSunset ? 0.55 : tod === 'overcast' ? 0.42 : 0.62;
    scene.background = hdr;
    return () => {
      pm.dispose();
    };
  }, [gl, scene, isDark, isSunset, tod]);

  return null;
};
