import { useRef, useEffect, Suspense, lazy } from 'react';
import './Hero.css';

const HeroDysonSphere = lazy(() => import('./HeroDysonSphere'));

export default function Hero({ isAppReady }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (sectionRef.current) {
      sectionRef.current.classList.add('visible');
    }
  }, []);

  return (
    <section
      id="hero"
      className="section hero-section"
      ref={sectionRef}
      style={{
        backgroundImage: `linear-gradient(
          to bottom,
          rgba(10,10,10,0.5) 0%,
          rgba(10,10,10,0.75) 50%,
          rgba(10,10,10,0.95) 100%
        )`,
      }}
    >
      <div className="section-container">
        <div className="hero-layout">

          {/* LEFT — text */}
          <div className="hero-left fade-up visible">
            <div className="hero-hud-label">
              <span className="hero-dot">●</span> NAVIGATION SYSTEM: ORBITAL STATUS [ACTIVE]
            </div>
            <div className="hero-line" />
            <h1 className="hero-title">
              MISSION<br />DOSSIER //<br /><span className="hero-title-gold">KUSH</span><br />YADAV
            </h1>
            <p className="hero-subtitle">
              SOFTWARE ENGINEER · AI BUILDER · CS AI/ML '27
            </p>
            <a href="#dossier" className="hero-cta">
              <span className="cta-arrow">↓</span> SCROLL TO EXPLORE DOSSIER
            </a>
          </div>

          {/* CENTER — 3D Dyson Sphere canvas placed next to Kush's cutout */}
          <div className="hero-center">
            <Suspense fallback={<div style={{ width: '100%', height: '100%', minHeight: '420px' }} />}>
              <HeroDysonSphere isAppReady={isAppReady} />
            </Suspense>
          </div>

          {/* RIGHT — photo + HUD card */}
          <div className="hero-right">
            <div className="kush-glow-backdrop" />
            <img
              src="/assets/images/kush-cutout.png"
              alt="Kush Yadav"
              className="kush-photo"
            />
            <div className="hero-profile-card hud-card">
              <div className="profile-header">PERSONNEL PROFILE</div>
              <div className="profile-row">
                <span className="plabel">ID:</span>
                <span className="pval">KY-2026</span>
              </div>
              <div className="profile-row">
                <span className="plabel">ROLE:</span>
                <span className="pval">AI Systems Builder</span>
              </div>
              <div className="profile-row">
                <span className="plabel">STATUS:</span>
                <span className="pval"><span className="status-dot" />ACTIVE</span>
              </div>
              <div className="profile-row">
                <span className="plabel">LOCATION:</span>
                <span className="pval">EARTH ORBIT</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
