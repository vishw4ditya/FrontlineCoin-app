import React, { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, OrbitControls } from '@react-three/drei';
import CoinMesh3D from './CoinMesh3D';
import { METAL_PRESETS } from './CoinTextures';

class Coin3DErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function CSSCoinFallback({ frontImage, backImage, targetSide, finishPreset, floating = true }) {
  const preset = METAL_PRESETS[finishPreset] || METAL_PRESETS['antique-gold'];
  const flipped = targetSide === 'back';
  return (
    <div className="flex h-full w-full items-center justify-center p-4" style={{ perspective: 900 }}>
      <div
        className={`relative h-48 w-48 rounded-full transition-transform duration-700 shadow-[0_24px_48px_rgba(0,0,0,0.45)] ${
          floating ? 'animate-coin-float' : ''
        }`}
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(-22deg) rotateX(6deg)',
          background: preset.swatch,
          padding: '8px',
        }}
      >
        <img
          src={flipped ? backImage || frontImage : frontImage}
          alt="3D Challenge Coin Preview"
          className="h-full w-full rounded-full object-cover ring-2 ring-[#C49A4A]/60"
        />
      </div>
    </div>
  );
}

export default function CoinViewer3D({
  frontImage = '/images/coin-armed-forces.jpg',
  backImage = '/images/coin-us-army.jpg',
  finishPreset = 'antique-gold',
  edgeStyle = 'reeded',
  shape = 'round',
  scale = 1,
  zoom = 1,
  autoRotate = true,
  interactive = true,
  targetSide = 'free',
  initialRotation = [0, 0, 0],
  floating = true,
  customConfig = null,
  lightPreset = 'studio', // 'studio' | 'gold' | 'tactical'
  className = 'h-full w-full',
  showShadows = true,
}) {
  const camZ = Math.max(2.2, 4.45 / Math.max(0.6, zoom));

  const fallback = (
    <CSSCoinFallback
      frontImage={frontImage}
      backImage={backImage}
      targetSide={targetSide}
      finishPreset={finishPreset}
      floating={floating}
    />
  );

  return (
    <div
      className={`relative select-none ${
        interactive ? 'touch-none' : 'pointer-events-none'
      } ${className}`}
    >
      <Coin3DErrorBoundary fallback={fallback}>
        <Canvas
          shadows="percentage"
          dpr={[1, 2]}
          camera={{ position: [0, 0, camZ], fov: 35 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={lightPreset === 'tactical' ? 0.45 : 0.7} />
          <directionalLight
            position={[4, 6, 5]}
            intensity={lightPreset === 'gold' ? 2.4 : 1.9}
            color={lightPreset === 'gold' ? '#FFE4A3' : '#FFFFFF'}
            castShadow
          />
          <directionalLight
            position={[-4, -2, 3]}
            intensity={0.95}
            color={lightPreset === 'tactical' ? '#6092D8' : '#D9B76F'}
          />
          <spotLight position={[0, 5, -4]} intensity={1.4} angle={0.5} penumbra={1} color="#C49A4A" />

          {/* Procedural Studio HDR Environment — works offline with crisp metallic highlights */}
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 1]}>
              <Lightformer
                form="rect"
                intensity={2.5}
                color="#FFFFFF"
                scale={[6, 2, 1]}
                position={[0, 4, 2]}
              />
              <Lightformer
                form="ring"
                intensity={1.8}
                color="#F2D492"
                scale={4}
                position={[3, 1, 2]}
              />
              <Lightformer
                form="rect"
                intensity={1.4}
                color="#A7C4E8"
                scale={[5, 3, 1]}
                position={[-4, -1, 2]}
              />
              <Lightformer
                form="circle"
                intensity={2}
                color="#FFFFFF"
                scale={2.5}
                position={[0, -3, 3]}
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            {floating ? (
              <Float speed={2.1} rotationIntensity={0.22} floatIntensity={0.32}>
                <CoinMesh3D
                  frontImage={frontImage}
                  backImage={backImage}
                  finishPreset={finishPreset}
                  edgeStyle={edgeStyle}
                  shape={shape}
                  scale={scale}
                  autoRotate={autoRotate && targetSide === 'free'}
                  targetSide={targetSide}
                  initialRotation={initialRotation}
                  customConfig={customConfig}
                />
              </Float>
            ) : (
              <CoinMesh3D
                frontImage={frontImage}
                backImage={backImage}
                finishPreset={finishPreset}
                edgeStyle={edgeStyle}
                shape={shape}
                scale={scale}
                autoRotate={autoRotate && targetSide === 'free'}
                targetSide={targetSide}
                initialRotation={initialRotation}
                customConfig={customConfig}
              />
            )}

            {showShadows && (
              <ContactShadows
                position={[0, -1.72, 0]}
                opacity={0.42}
                scale={6}
                blur={2.4}
                far={3.5}
                color="#060D16"
              />
            )}
          </Suspense>

          {interactive && (
            <OrbitControls
              enablePan={false}
              enableZoom={false}
              rotateSpeed={0.9}
              dampingFactor={0.08}
              enableDamping
            />
          )}
        </Canvas>
      </Coin3DErrorBoundary>
    </div>
  );
}
