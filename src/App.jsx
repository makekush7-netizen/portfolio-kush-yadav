import { Suspense, lazy, useState, useEffect } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Dossier from './components/Dossier';
import Operations from './components/Operations';
import Systems from './components/Systems';
import Objectives from './components/Objectives';
import Commendations from './components/Commendations';
import Contact from './components/Contact';
import './index.css';

const Starfield = lazy(() => import('./components/Starfield'));
const SpaceshipDivider = lazy(() => import('./components/SpaceshipDivider'));
const NovaGuide = lazy(() => import('./components/NovaGuide'));

const SECTIONS = ['hero', 'dossier', 'operations', 'systems', 'objectives', 'commendations', 'contact'];

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [loadedPercent, setLoadedPercent] = useState(0);
  const [isAppReady, setIsAppReady] = useState(false);

  // Warp flash + active section tracking via IntersectionObserver
  useEffect(() => {
    const flash = document.getElementById('warp-flash');
    let prev = 'hero';

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            if (id !== prev) {
              if (flash) {
                flash.style.opacity = '0.08';
                setTimeout(() => { flash.style.opacity = '0'; }, 300);
              }
              prev = id;
              setActiveSection(id);
            }
          }
        });
      },
      { threshold: 0.25 }
    );

    SECTIONS.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Cybernetic Game-like loading bar simulation to wait for background asset caching
  useEffect(() => {
    let cancelled = false;
    let progress = 0;
    let intervalId = null;

    const criticalModules = [
      import('./components/Starfield'),
      import('./components/SpaceshipDivider'),
      import('./components/NovaGuide'),
      import('./components/HeroDysonSphere'),
      import('./components/NovaAvatar'),
    ];

    const criticalAssets = [
      '/assets/models/Dyson_Sphere.glb',
      '/assets/models/nova.vrm',
      '/assets/models/Idle.fbx',
      '/assets/models/Talking.fbx',
    ];

    const preloadAsset = (url) =>
      fetch(url, { cache: 'force-cache' })
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .catch(() => null);

    const startTick = () => {
      intervalId = setInterval(() => {
        const increment = progress < 72
          ? Math.floor(Math.random() * 8) + 4
          : Math.floor(Math.random() * 3) + 1;
        progress = Math.min(progress + increment, 96);
        setLoadedPercent(progress);
      }, 120);
    };

    startTick();

    Promise.allSettled([
      ...criticalModules,
      ...criticalAssets.map(preloadAsset),
    ]).then(() => {
      if (cancelled) return;

      const finalize = () => {
        if (cancelled) return;
        if (intervalId) clearInterval(intervalId);
        setLoadedPercent(100);
        setTimeout(() => {
          if (!cancelled) setIsAppReady(true);
        }, 220);
      };

      if (progress < 100) {
        progress = 100;
        setLoadedPercent(100);
      }

      finalize();
    });

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!isAppReady) return undefined;

    const preloadSpaceship = () => {
      fetch('/assets/models/spaceship.glb', { cache: 'force-cache' }).catch(() => null);
    };

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(preloadSpaceship, { timeout: 5000 });
      return () => window.cancelIdleCallback(id);
    }

    const id = window.setTimeout(preloadSpaceship, 1200);
    return () => window.clearTimeout(id);
  }, [isAppReady]);

  return (
    <>
      {/* Game loading screen overlay */}
      {!isAppReady && (
        <div 
          className="game-loader-screen"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: '#0A0A0A',
            zIndex: 10000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Space Mono, monospace',
            color: 'var(--gold)'
          }}
        >
          <div style={{ position: 'relative', width: '300px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', letterSpacing: '0.15em' }}>
              <span>SYSTEM BOOTING...</span>
              <span>{loadedPercent}%</span>
            </div>
            
            {/* Themed Loading bar outer frame */}
            <div 
              style={{
                width: '100%',
                height: '10px',
                border: '1px solid var(--border)',
                padding: '2px',
                borderRadius: '2px'
              }}
            >
              {/* Inner progress bar */}
              <div 
                style={{
                  width: `${loadedPercent}%`,
                  height: '100%',
                  backgroundColor: 'var(--gold)',
                  boxShadow: '0 0 10px var(--gold)',
                  transition: 'width 0.1s ease-out'
                }}
              />
            </div>
            
            <div style={{ fontSize: '8px', color: 'var(--muted)', textAlign: 'center', letterSpacing: '0.1em', marginTop: '6px' }}>
              LOADING CLASSIFIED 3D RESOURCES & VOICE SYSTEMS
            </div>
          </div>
        </div>
      )}

      <div id="warp-flash" />
      <Suspense fallback={null}>
        <Starfield />
      </Suspense>
      <Nav />
      {/* Hide original page render until assets load */}
      <main style={{ visibility: isAppReady ? 'visible' : 'hidden' }}>
        <Hero isAppReady={isAppReady} />
        <Suspense fallback={<div style={{ height: '140px' }} />}>
          <SpaceshipDivider />
        </Suspense>
        <Dossier />
        <Operations />
        <Systems />
        <Objectives />
        <Commendations />
        <Contact />
      </main>
      <Suspense fallback={null}>
        <NovaGuide activeSection={activeSection} isAppReady={isAppReady} />
      </Suspense>
    </>
  );
}
