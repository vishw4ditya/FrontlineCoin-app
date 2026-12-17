import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createCustomCoinTextures,
  createEdgeBumpTexture,
  METAL_PRESETS,
} from './CoinTextures';

function useSafeTexture(url) {
  return useMemo(() => {
    if (!url) return null;
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [url]);
}

function useImageEmbossBump(url) {
  return useMemo(() => {
    if (!url || typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(canvas);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.drawImage(img, 0, 0, 256, 256);
      const imgData = ctx.getImageData(0, 0, 256, 256);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const boosted = Math.min(255, Math.max(0, (lum - 128) * 1.45 + 128));
        d[i] = d[i + 1] = d[i + 2] = boosted;
      }
      ctx.putImageData(imgData, 0, 0);
      tex.needsUpdate = true;
    };
    img.src = url;
    return tex;
  }, [url]);
}

function createShapedCoinGeometry(shapeType, radius, depth) {
  if (shapeType === 'round') return null;

  const shape = new THREE.Shape();
  if (shapeType === 'hexagon') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
  } else if (shapeType === 'shield') {
    shape.moveTo(0, radius * 1.05);
    shape.lineTo(radius * 0.88, radius * 0.72);
    shape.quadraticCurveTo(radius * 0.92, -radius * 0.35, 0, -radius * 1.08);
    shape.quadraticCurveTo(-radius * 0.92, -radius * 0.35, -radius * 0.88, radius * 0.72);
    shape.closePath();
  } else if (shapeType === 'dogtag') {
    const w = radius * 0.78;
    const h = radius * 1.15;
    const r = 0.24;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);
  }

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.045,
    bevelThickness: 0.045,
  });
  extrude.center();
  return extrude;
}

export default function CoinMesh3D({
  frontImage,
  backImage,
  finishPreset = 'antique-gold',
  edgeStyle = 'reeded',
  shape = 'round',
  scale = 1,
  autoRotate = true,
  targetSide = 'free', // 'free' | 'front' | 'back'
  initialRotation = [0, 0, 0],
  customConfig = null,
}) {
  const groupRef = useRef();
  const frontTex = useSafeTexture(frontImage);
  const backTex = useSafeTexture(backImage || frontImage);
  const frontEmbossBump = useImageEmbossBump(customConfig ? null : frontImage);
  const backEmbossBump = useImageEmbossBump(customConfig ? null : backImage || frontImage);

  const preset = METAL_PRESETS[finishPreset] || METAL_PRESETS['antique-gold'];
  const edgeBump = useMemo(() => createEdgeBumpTexture(edgeStyle), [edgeStyle]);

  const customTextures = useMemo(() => {
    if (!customConfig) return null;
    const front = createCustomCoinTextures({ ...customConfig, side: 'front' });
    const back = createCustomCoinTextures({ ...customConfig, side: 'back' });
    return { front, back };
  }, [customConfig]);

  useEffect(() => {
    return () => {
      if (customTextures) {
        customTextures.front.map.dispose();
        customTextures.front.bumpMap.dispose();
        customTextures.back.map.dispose();
        customTextures.back.bumpMap.dispose();
      }
    };
  }, [customTextures]);

  const shapedGeometry = useMemo(
    () => createShapedCoinGeometry(shape, 1.32, 0.14),
    [shape]
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (targetSide === 'front') {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, Math.min(1, delta * 7));
    } else if (targetSide === 'back') {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, Math.PI, Math.min(1, delta * 7));
    } else if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.55;
    }
  });

  const activeFrontMap = customTextures ? customTextures.front.map : frontTex;
  const activeBackMap = customTextures ? customTextures.back.map : backTex;
  const activeFrontBump = customTextures ? customTextures.front.bumpMap : frontEmbossBump;
  const activeBackBump = customTextures ? customTextures.back.bumpMap : backEmbossBump;

  const isPolished = customConfig?.finish === 'polished';
  const faceRoughness = isPolished ? 0.14 : preset.roughness;

  if (shape !== 'round' && shapedGeometry) {
    return (
      <group ref={groupRef} rotation={initialRotation} scale={scale}>
        <mesh geometry={shapedGeometry} castShadow receiveShadow>
          <meshStandardMaterial
            color={preset.color}
            metalness={preset.metalness}
            roughness={faceRoughness}
            bumpMap={edgeBump}
            bumpScale={0.015}
          />
        </mesh>
        {/* Front medallion plate */}
        <mesh position={[0, 0, 0.125]} castShadow>
          <circleGeometry args={[0.92, 64]} />
          <meshStandardMaterial
            map={activeFrontMap}
            bumpMap={activeFrontBump}
            bumpScale={0.025}
            metalness={0.55}
            roughness={0.28}
          />
        </mesh>
        {/* Back medallion plate */}
        <mesh position={[0, 0, -0.125]} rotation={[0, Math.PI, 0]} castShadow>
          <circleGeometry args={[0.92, 64]} />
          <meshStandardMaterial
            map={activeBackMap}
            bumpMap={activeBackBump}
            bumpScale={0.025}
            metalness={0.55}
            roughness={0.28}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef} rotation={initialRotation} scale={scale}>
      {/* Main solid metallic coin body */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.38, 1.38, 0.24, 80, 1, false]} />
        <meshStandardMaterial
          color={preset.rimColor}
          metalness={preset.metalness}
          roughness={faceRoughness}
          bumpMap={edgeBump}
          bumpScale={0.045}
        />
      </mesh>

      {/* Beveled outer front & back rim rings */}
      <mesh position={[0, 0, 0.112]} castShadow>
        <torusGeometry args={[1.34, 0.06, 20, 80]} />
        <meshStandardMaterial
          color={preset.color}
          metalness={preset.metalness}
          roughness={0.16}
        />
      </mesh>
      <mesh position={[0, 0, -0.112]} castShadow>
        <torusGeometry args={[1.34, 0.06, 20, 80]} />
        <meshStandardMaterial
          color={preset.color}
          metalness={preset.metalness}
          roughness={0.16}
        />
      </mesh>

      {/* Front Die-Struck Face */}
      <mesh position={[0, 0, 0.123]} receiveShadow>
        <circleGeometry args={[1.31, 72]} />
        <meshStandardMaterial
          map={activeFrontMap}
          bumpMap={activeFrontBump}
          bumpScale={0.045}
          metalness={0.54}
          roughness={0.24}
        />
      </mesh>

      {/* Back Die-Struck Face */}
      <mesh position={[0, 0, -0.123]} rotation={[0, Math.PI, 0]} receiveShadow>
        <circleGeometry args={[1.31, 72]} />
        <meshStandardMaterial
          map={activeBackMap}
          bumpMap={activeBackBump}
          bumpScale={0.045}
          metalness={0.54}
          roughness={0.24}
        />
      </mesh>
    </group>
  );
}
