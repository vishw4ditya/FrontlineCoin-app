import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  buildExtrudedWebsiteCoin,
  createDefaultCircleOutline,
} from './extrudedCoinBuilder';

class CoinViewerErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function CoinScene({
  frontImage,
  backImage,
  outline,
  thickness,
  scale,
  bevelThickness,
  bevelSize,
  presetId,
  edgeStyle,
  viewMode, // '3d' | 'front' | 'back' | 'edge'
  zoom,
  autoRotate,
  lightPreset,
  onReady,
}) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const [coinObj, setCoinObj] = useState(null);
  const userInteractingRef = useRef(false);
  const idleTimerRef = useRef(0);
  const targetDirRef = useRef(null);

  const baseDistance = scale > 1.58 ? 6.15 : 5.85;
  const targetDistance = baseDistance / Math.max(0.7, zoom);

  const viewDirections = useMemo(
    () => ({
      '3d': new THREE.Vector3(0.24, 0.1, 0.96).normalize(),
      front: new THREE.Vector3(0, 0.015, 1).normalize(),
      back: new THREE.Vector3(0, 0.015, -1).normalize(),
      edge: new THREE.Vector3(0.95, 0.09, 0.28).normalize(),
    }),
    []
  );

  // Build extruded website-grade 3D coin geometry & PBR maps
  useEffect(() => {
    let cancelled = false;
    let built = null;

    buildExtrudedWebsiteCoin({
      frontImage,
      backImage,
      outline: outline || createDefaultCircleOutline(),
      thickness,
      presetId,
      edgeStyle,
      scale,
      bevelThickness,
      bevelSize,
    })
      .then((res) => {
        if (cancelled) {
          res.dispose();
          return;
        }
        built = res;
        setCoinObj(res);
        onReady?.(res.hasBackArtwork);
      })
      .catch(() => {
        if (!cancelled) setCoinObj(null);
      });

    return () => {
      cancelled = true;
      built?.dispose();
    };
  }, [frontImage, backImage, outline, thickness, presetId, edgeStyle, scale, bevelThickness, bevelSize, onReady]);

  // Smoothly animate camera when switching between 3D Spin / Front / Back / Edge
  useEffect(() => {
    targetDirRef.current = viewDirections[viewMode]?.clone() || viewDirections['3d'].clone();
  }, [viewMode, viewDirections]);

  // Apply zoom smoothly without fighting manual orbit
  useEffect(() => {
    if (!controlsRef.current) return;
    const currentDir = camera.position.clone().sub(controlsRef.current.target).normalize();
    if (currentDir.lengthSq() > 0.001) {
      camera.position.copy(controlsRef.current.target).addScaledVector(currentDir, targetDistance);
      controlsRef.current.update();
    }
  }, [targetDistance, camera]);

  const scratchRef = useRef({
    vec: new THREE.Vector3(),
    sphA: new THREE.Spherical(),
    sphB: new THREE.Spherical(),
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const controls = controlsRef.current;
    if (!controls) return;
    const { vec, sphA, sphB } = scratchRef.current;

    if (idleTimerRef.current > 0) {
      idleTimerRef.current = Math.max(0, idleTimerRef.current - dt);
    }

    // Camera transition to selected view tab (Front / Back / Edge / 3D)
    if (targetDirRef.current && !userInteractingRef.current) {
      vec.copy(camera.position).sub(controls.target);
      sphA.setFromVector3(vec);
      sphB.setFromVector3(targetDirRef.current);

      let dTheta = sphB.theta - sphA.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;
      const dPhi = sphB.phi - sphA.phi;

      const step = Math.min(1, dt * 6.5);
      sphA.theta += dTheta * step;
      sphA.phi += dPhi * step;
      sphA.radius = THREE.MathUtils.lerp(sphA.radius, targetDistance, step);

      vec.setFromSpherical(sphA);
      camera.position.copy(controls.target).add(vec);

      if (Math.abs(dTheta) < 0.008 && Math.abs(dPhi) < 0.008) {
        targetDirRef.current = null;
      }
      controls.update();
      return;
    }

    // Slow realistic vertical-axis rotation in 3D Spin mode when not dragging
    if (viewMode === '3d' && autoRotate && !userInteractingRef.current && idleTimerRef.current <= 0) {
      const spinSpeed = (Math.PI * 2) / 14; // 14s per smooth full rotation
      vec.copy(camera.position).sub(controls.target);
      sphA.setFromVector3(vec);
      sphA.theta += spinSpeed * dt;
      vec.setFromSpherical(sphA);
      camera.position.copy(controls.target).add(vec);
      controls.update();
    }
  });

  const isSilver = presetId === 'silver' || presetId === 'antique-silver';

  return (
    <>
      <ambientLight intensity={lightPreset === 'tactical' ? 0.22 : 0.28} color="#FFFFFF" />

      {/* Key directional studio light casting subtle shadow onto floor plane */}
      <directionalLight
        position={[3.5, 4.5, 5.2]}
        intensity={lightPreset === 'gold' ? 2.1 : 1.85}
        color={lightPreset === 'gold' ? '#FFE9BA' : '#FFF7E8'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />

      {/* Rim light matching metal finish */}
      <directionalLight
        position={[-4.2, 2.4, -4.4]}
        intensity={1.35}
        color={isSilver ? '#DCE8FA' : '#F4DFB6'}
      />

      {/* Bottom warm bounce fill */}
      <directionalLight position={[1.6, -3.4, 3.2]} intensity={0.72} color="#FFEBD2" />

      {/* Studio Softboxes matching website's PMREM lightboxes */}
      <Environment resolution={256}>
        <group>
          <Lightformer
            form="rect"
            intensity={3.1}
            color="#FFFDF8"
            scale={[10, 6, 1]}
            position={[0, 6.5, 2.5]}
            rotation={[Math.PI / 2.3, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.3}
            color="#FFF1D8"
            scale={[6, 5, 1]}
            position={[-6.5, 2.2, 4]}
            rotation={[0, Math.PI / 3.2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.0}
            color="#DDE8F8"
            scale={[5, 5, 1]}
            position={[6.5, 1.5, 3.2]}
            rotation={[0, -Math.PI / 2.8, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.05}
            color="#D6CFC2"
            scale={[8, 4, 1]}
            position={[0, -5.5, 3.5]}
            rotation={[-Math.PI / 2.4, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.85}
            color="#EAF0FA"
            scale={[9, 5, 1]}
            position={[0, 3, -7]}
          />
        </group>
      </Environment>

      {coinObj && <primitive object={coinObj.root} />}

      {/* Ground shadow catcher */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.86, 0]} receiveShadow>
        <circleGeometry args={[3.2, 48]} />
        <shadowMaterial opacity={0.14} />
      </mesh>

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.82}
        onStart={() => {
          userInteractingRef.current = true;
          targetDirRef.current = null;
        }}
        onEnd={() => {
          userInteractingRef.current = false;
          idleTimerRef.current = 0.85;
        }}
      />
    </>
  );
}

export default function RealisticProductCoin3D({
  frontImage,
  backImage = null,
  outline = null,
  thickness = 0.21,
  scale = 1.6,
  bevelThickness = 0.024,
  bevelSize = 0.022,
  presetId = 'antique-gold',
  edgeStyle = 'reeded',
  viewMode = '3d', // '3d' | 'front' | 'back' | 'edge'
  zoom = 1,
  autoRotate = true,
  lightPreset = 'studio',
  fallbackImage,
  alt = '3D Challenge Coin',
  className = 'h-full w-full',
  onReady,
}) {
  const initialCamPos = useMemo(() => {
    const dir = new THREE.Vector3(0.24, 0.1, 0.96).normalize();
    const dist = (scale > 1.58 ? 6.15 : 5.85) / Math.max(0.7, zoom);
    return [dir.x * dist, dir.y * dist, dir.z * dist];
  }, [scale, zoom]);

  const fallback = (
    <div className="flex h-full w-full items-center justify-center p-4">
      <img
        src={fallbackImage || frontImage}
        alt={alt}
        className="h-44 w-44 rounded-full object-cover shadow-xl"
      />
    </div>
  );

  return (
    <div className={`relative select-none touch-none cursor-grab active:cursor-grabbing ${className}`}>
      <CoinViewerErrorBoundary fallback={fallback}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: initialCamPos, fov: 33, near: 0.1, far: 50 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <Suspense fallback={null}>
            <CoinScene
              frontImage={frontImage}
              backImage={backImage}
              outline={outline}
              thickness={thickness}
              scale={scale}
              bevelThickness={bevelThickness}
              bevelSize={bevelSize}
              presetId={presetId}
              edgeStyle={edgeStyle}
              viewMode={viewMode}
              zoom={zoom}
              autoRotate={autoRotate}
              lightPreset={lightPreset}
              onReady={onReady}
            />
          </Suspense>
        </Canvas>
      </CoinViewerErrorBoundary>
    </div>
  );
}
