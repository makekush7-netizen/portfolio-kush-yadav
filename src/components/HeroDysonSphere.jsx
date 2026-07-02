import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import './HeroDysonSphere.css';

// ─── Production config (from debug session) ───────────────────────────────────
const FINAL_SCALE      = 1.75;
const INTRO_SCALE      = 0.30;
const CINEMATIC_SECS   = 2.8;   // seconds to grow from intro to final scale

// Camera offset direction + distance from sphere centre (at FINAL_SCALE)
const CAM_OFFSET_RAW   = new THREE.Vector3(605.741, 0, 217.681); // camera - target
const CAM_OFFSET_DIST  = CAM_OFFSET_RAW.length();                // ~643.7
const CAM_OFFSET_DIR   = CAM_OFFSET_RAW.clone().normalize();

// Only these 4 animation clips play (one rotation per gyroscope layer)
const ACTIVE_CLIPS = [
  'Sphere.047|Sphere.004Action.001',
  'Sphere.192|Sphere.004Action.001',
  'Sphere.003|Sphere.003Action',
  'Sphere.004|Sphere.072Action',
];

// ─── Ease-out cubic ───────────────────────────────────────────────────────────
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// ─── Radial-gradient glow texture ────────────────────────────────────────────
function makeGlowTex(size, stops) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const h = size / 2;
  const g = ctx.createRadialGradient(h, h, 1, h, h, h);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export default function HeroDysonSphere({ isAppReady = true }) {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const modelLoadedRef = useRef(false);
  const isAppReadyRef = useRef(isAppReady);
  const cinematicStartRef = useRef(-1);

  // Keep a ref to the loaded model and parameters so we can animate it
  const loadedModelRef = useRef(null);
  const localCenterRef = useRef(new THREE.Vector3());
  const starCoreRef = useRef(null);
  const coronaRef = useRef(null);
  const starPtRef = useRef(null);

  // Trigger cinematic scale animation once APP is ready and MODEL is loaded
  useEffect(() => {
    isAppReadyRef.current = isAppReady;
    if (isAppReady && modelLoadedRef.current && cinematicStartRef.current === -1) {
      // Set to 0 to trigger the animation time diff logic in render loop
      cinematicStartRef.current = 0; 
    }
  }, [isAppReady]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // ── Renderer ──────────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.5;
    renderer.shadowMap.enabled = false;
    renderer.outputColorSpace  = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    // ── Scene ─────────────────────────────────────────────────────────────────
    const scene = new THREE.Scene();

    // ── Camera ────────────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 2000);
    camera.position.set(0, 0, 7);
    camera.lookAt(0, 0, 0);

    // ── OrbitControls — horizontal rotation ONLY ──────────────────────────────
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping   = true;
    controls.dampingFactor   = 0.06;
    controls.enableZoom      = false;
    controls.enablePan       = false;
    controls.minPolarAngle   = Math.PI / 2; // lock at equatorial plane
    controls.maxPolarAngle   = Math.PI / 2;
    controls.mouseButtons    = {
      LEFT:   THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT:  THREE.MOUSE.ROTATE,
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.target.set(0, 0, 0);
    controls.update();

    // ── Environment ───────────────────────────────────────────────────────────
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment()).texture;
    pmrem.dispose();

    // ── Lights ────────────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xffffff, 2.0));

    const dirLight = new THREE.DirectionalLight(0xffffff, 3.5);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = false;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xffd700, 2.0);
    fillLight.position.set(-5, 2, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 2.5);
    rimLight.position.set(0, 5, -10);
    scene.add(rimLight);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.5));

    // Star PointLight — repositioned after model loads
    const starPt = new THREE.PointLight(0xffd700, 8.0, 80);
    scene.add(starPt);
    starPtRef.current = starPt;

    // ── Star glow sprites ─────────────────────────────────────────────────────
    const starCore = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTex(256, [
        [0,    'rgba(255,255,220,1)'],
        [0.05, 'rgba(255,230,100,1)'],
        [0.18, 'rgba(255,180,20,0.85)'],
        [0.4,  'rgba(255,120,0,0.4)'],
        [0.65, 'rgba(255,60,0,0.1)'],
        [1,    'rgba(0,0,0,0)'],
      ]),
      transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    starCore.scale.set(1.2, 1.2, 1.2);
    scene.add(starCore);
    starCoreRef.current = starCore;

    const corona = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTex(512, [
        [0,   'rgba(255,200,60,0.55)'],
        [0.2, 'rgba(255,140,0,0.25)'],
        [0.5, 'rgba(255,80,0,0.07)'],
        [1,   'rgba(0,0,0,0)'],
      ]),
      transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    corona.scale.set(3.5, 3.5, 3.5);
    scene.add(corona);
    coronaRef.current = corona;

    // ── Move all glow/light objects to a given world position ─────────────────
    const placeStarAt = (pos) => {
      starCore.position.copy(pos);
      corona.position.copy(pos);
      starPt.position.copy(pos);
    };

    // ── Load GLB ──────────────────────────────────────────────────────────────
    let mixer = null;
    let localCenter = new THREE.Vector3(); // sphere centre at scale=1

    const loader = new GLTFLoader();
    loader.load('/assets/models/Dyson_Sphere.glb', (gltf) => {
      const model = gltf.scene;
      model.scale.set(1, 1, 1);
      model.position.set(0, 0, 0);

      model.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = false;
        child.receiveShadow = false;
        child.frustumCulled = false; // prevent ring culling
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach(m => {
          m.needsUpdate = true;
          if (m.roughness !== undefined) m.roughness = Math.min(m.roughness, 0.4);
          if (m.metalness !== undefined) m.metalness = Math.max(m.metalness, 0.9);
        });
      });

      scene.add(model);
      loadedModelRef.current = model; 

      // ── Find true geometric centre at scale=1 ─────────────────────────────
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      box.getCenter(localCenter);
      localCenterRef.current.copy(localCenter);

      // ── World centre at FINAL_SCALE (what the user liked) ────────────────
      const finalCenter = localCenter.clone().multiplyScalar(FINAL_SCALE);

      // ── Position camera at user's preferred angle ─────────────────────────
      camera.position.copy(
        finalCenter.clone().addScaledVector(CAM_OFFSET_DIR, CAM_OFFSET_DIST)
      );
      camera.lookAt(finalCenter);

      // ── Start at INTRO_SCALE (small) ─────────────────────────────────────
      const introCenter = localCenter.clone().multiplyScalar(INTRO_SCALE);
      model.scale.setScalar(INTRO_SCALE);
      placeStarAt(introCenter);
      controls.target.copy(introCenter);
      controls.update();

      // ── Play the 4 selected animations ───────────────────────────────────
      if (gltf.animations?.length > 0) {
        mixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach((clip) => {
          if (ACTIVE_CLIPS.includes(clip.name)) {
            const action = mixer.clipAction(clip);
            action.reset();
            action.setLoop(THREE.LoopRepeat, Infinity);
            action.play();
          }
        });
      }

      // Pre-compile shaders and upload textures to GPU to avoid first-frame freeze
      renderer.compile(scene, camera);

      // Hide loader and state that model has finished loading
      setLoading(false);
      modelLoadedRef.current = true;
      if (isAppReadyRef.current && cinematicStartRef.current === -1) {
        cinematicStartRef.current = 0;
      }

    }, undefined, (err) => {
      console.warn('GLB error:', err);
      setLoading(false);
    });

    // ── Resize ────────────────────────────────────────────────────────────────
    const syncSize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(mount);

    // ── Render loop ───────────────────────────────────────────────────────────
    const clock = new THREE.Clock();
    let animId = null;
    let isVisible = true;
    let localCinematicStart = -1;
    const cinematicCenter = new THREE.Vector3();

    const start = () => {
      if (animId === null && isVisible && !document.hidden) {
        animId = requestAnimationFrame(animate);
      }
    };

    const stop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const animate = () => {
      animId = null;
      if (!isVisible || document.hidden) {
        return;
      }

      const dt = clock.getDelta();
      const el = clock.elapsedTime;

      if (mixer) mixer.update(dt);

      // ── Cinematic scale animation starts ONLY when isAppReady turns true ───
      if (cinematicStartRef.current >= 0 && loadedModelRef.current) {
        if (localCinematicStart === -1) {
          localCinematicStart = el; // Capture initial animation timestamp
        }
        const progress = Math.min((el - localCinematicStart) / CINEMATIC_SECS, 1);
        const eased    = easeOutCubic(progress);
        const s        = INTRO_SCALE + (FINAL_SCALE - INTRO_SCALE) * eased;
        
        loadedModelRef.current.scale.setScalar(s);
        cinematicCenter.copy(localCenterRef.current).multiplyScalar(s);
        placeStarAt(cinematicCenter);
        controls.target.copy(cinematicCenter);
      }

      controls.update();

      // ── Gentle star glow pulse ───────────────────────────────────────────────────
      const pulse = 1 + 0.10 * Math.sin(el * 1.6);  
      starPt.intensity = 5.0 * pulse;
      starCore.scale.setScalar(1.1 + 0.07 * Math.sin(el * 1.6));
      corona.scale.setScalar(3.0 + 0.25 * Math.sin(el * 1.2 + 0.5));

      renderer.render(scene, camera);
      start();
    };

    const visObs = new IntersectionObserver(
      ([e]) => {
        isVisible = e.isIntersecting;
        if (isVisible && !document.hidden) start();
        else stop();
      },
      { threshold: 0.01 }
    );
    visObs.observe(mount);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else if (isVisible) {
        start();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    start();

    return () => {
      stop();
      visObs.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      ro.disconnect();
      controls.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="dyson-mount-container">
      {loading && (
        <div className="dyson-loader">
          <div className="loader-spinner" />
          <div className="loader-text">INITIALIZING ORBITAL SPHERE...</div>
        </div>
      )}
      <div ref={mountRef} className="dyson-mount" style={{ opacity: loading ? 0 : 1, transition: 'opacity 0.5s ease' }}>
        <div className="dyson-hint">⟳ Drag to rotate</div>
      </div>
    </div>
  );
}
