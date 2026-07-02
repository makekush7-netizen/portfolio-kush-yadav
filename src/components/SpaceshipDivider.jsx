import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import useInView from '../hooks/useInView';

function SpaceshipModel() {
  const meshRef = useRef();
  const materialsRef = useRef([]);
  const opacityRef = useRef(1);
  const [model, setModel] = useState(null);

  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load('/assets/models/spaceship.glb', (gltf) => {
      const materials = new Set();
      gltf.scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = false;
          child.receiveShadow = false;
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((mat) => {
            mat.transparent = true;
            materials.add(mat);
          });
        }
      });
      materialsRef.current = Array.from(materials);
      setModel(gltf.scene);
    });
  }, []);

  useFrame((state, delta) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime();

      // Move forward continuously
      meshRef.current.position.x += delta * 0.85;

      // ── WARP STRETCH EFFECT ──
      // When approaching the right edge (x > 5.5), simulate speed-up and elongation (warp-out)
      // When reappearing on the left edge (x < -5.5), simulate deceleration/shrink back (warp-in)
      let scaleX = 8.5;
      let scaleYZ = 8.5;
      let opacity = 1.0;

      if (meshRef.current.position.x > 5.5) {
        const factor = (meshRef.current.position.x - 5.5) / 2.5; // 0 to 1
        scaleX = 8.5 + factor * 25.0;     // stretch heavily horizontally
        scaleYZ = Math.max(8.5 - factor * 6.0, 1.5); // squeeze vertically
        opacity = Math.max(1.0 - factor * 1.2, 0.0); // fade out
      } else if (meshRef.current.position.x < -5.5) {
        const factor = (meshRef.current.position.x + 8.0) / 2.5; // 0 to 1
        scaleX = 8.5 + (1 - factor) * 20.0;
        scaleYZ = Math.max(8.5 - (1 - factor) * 6.0, 1.5);
        opacity = Math.min(factor * 1.5, 1.0);
      }

      // Apply dynamic scale
      meshRef.current.scale.set(scaleX, scaleYZ, scaleYZ);

      if (Math.abs(opacityRef.current - opacity) > 0.01) {
        opacityRef.current = opacity;
        materialsRef.current.forEach((mat) => {
          mat.opacity = opacity;
        });
      }

      // Wrap-around bounds check
      if (meshRef.current.position.x > 8.0) {
        meshRef.current.position.x = -8.0;
      }

      // Restores the original horizontal-pointing angle and subtle tilt calculations
      meshRef.current.position.y = Math.sin(t * 1.5) * 0.15;
      meshRef.current.rotation.y = -Math.PI / 2 + Math.sin(t * 0.5) * 0.1;
      meshRef.current.rotation.z = Math.cos(t * 1.0) * 0.05;
    }
  });

  if (!model) return null;

  return (
    <primitive 
      ref={meshRef}
      object={model} 
      scale={8.5} 
      position={[-8, 0, 0]} 
    />
  );
}

export default function SpaceshipDivider() {
  const mountRef = useRef(null);
  const isInView = useInView(mountRef, { rootMargin: '600px 0px', once: false, initial: false });

  return (
    <div 
      ref={mountRef}
      className="spaceship-divider-container"
      style={{
        width: '100%',
        height: '140px',
        borderTop: '1px solid rgba(201,168,76,0.1)',
        borderBottom: '1px solid rgba(201,168,76,0.1)',
        background: 'rgba(10, 10, 10, 0.4)',
        position: 'relative',
        zIndex: 5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
      }}
    >
      <div 
        style={{
          position: 'absolute',
          top: '8px',
          left: '20px',
          fontFamily: 'Space Mono, monospace',
          fontSize: '9px',
          color: 'var(--gold-dim)',
          letterSpacing: '0.2em'
        }}
      >
        // TRANSIT VECTOR: SPACESHIP PASSING...
      </div>
      {isInView ? (
        <Canvas
          camera={{ position: [0, 0, 4.0], fov: 40 }}
          style={{ background: 'transparent', width: '100%', height: '100%' }}
          gl={{ alpha: true, antialias: false, powerPreference: 'high-performance' }}
          dpr={[1, 1.25]}
          frameloop="always"
        >
          <ambientLight intensity={1.8} />
          <directionalLight position={[0, 5, 5]} intensity={2.5} color="#ffffff" />
          <directionalLight position={[0, -3, 2]} intensity={1.0} color="#ffd700" />
          <SpaceshipModel />
        </Canvas>
      ) : (
        <div style={{ width: '100%', height: '100%' }} aria-hidden="true" />
      )}
    </div>
  );
}
