import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export default function ContactSatellite() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const width  = mount.clientWidth  || 320;
    const height = mount.clientHeight || 240;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(1.0); // performance cap
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.8;
    renderer.shadowMap.enabled = false;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Wide FOV + very close camera so the satellite fills the frame
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.01, 100);
    camera.position.set(0, 0, 1.8);
    camera.lookAt(0, 0, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment()).texture;
    pmrem.dispose();

    scene.add(new THREE.AmbientLight(0xffffff, 2.5));
    const dir = new THREE.DirectionalLight(0xffffff, 4.0);
    dir.position.set(3, 4, 3);
    scene.add(dir);
    const gold = new THREE.DirectionalLight(0xffd700, 2.0);
    gold.position.set(-3, -2, 2);
    scene.add(gold);

    let satellite = null;
    const loader = new GLTFLoader();

    loader.load('/assets/models/satellite.glb', (gltf) => {
      satellite = gltf.scene;

      // Compute bounding box to auto-scale the model to fill the view
      const box = new THREE.Box3().setFromObject(satellite);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      // Target: fill roughly 1.2 world-units (close camera at z=1.8, fov=55)
      const targetSize = 1.1;
      const scaleFactor = targetSize / (maxDim > 0 ? maxDim : 1);
      satellite.scale.setScalar(scaleFactor);

      // Re-center after scaling
      box.setFromObject(satellite);
      const center = box.getCenter(new THREE.Vector3());
      satellite.position.sub(center);

      satellite.traverse((child) => {
        if (child.isMesh) {
          child.castShadow    = false;
          child.receiveShadow = false;
        }
      });
      scene.add(satellite);
    });

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pause when off-screen
    let isVisible = true;
    const visObs = new IntersectionObserver(
      ([entry]) => { isVisible = entry.isIntersecting; },
      { threshold: 0.01 }
    );
    visObs.observe(mount);

    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      if (satellite) {
        satellite.position.y  = Math.sin(t * 1.1) * 0.10;
        satellite.rotation.y  = Math.sin(t * 0.55) * 0.70;
        satellite.rotation.z  = Math.cos(t * 0.55) * 0.12;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      visObs.disconnect();
      window.removeEventListener('resize', onResize);
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '240px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    />
  );
}
