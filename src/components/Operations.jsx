import { useRef } from 'react';
import useFadeUp from '../hooks/useFadeUp';
import useInView from '../hooks/useInView';
import SectionHeader from './SectionHeader';
import './Operations.css';

const projects = [
  {
    id: 'aria',
    name: 'ARIA',
    sub: 'OPERATION',
    desc: 'Autonomous desktop agent with a 3D avatar that fills forms, conducts research, and generates presentations using your own accounts. Browser automation meets persistent AI memory.',
    status: 'ACTIVE',
    priority: 'HIGH',
    tech: ['Python', 'FastAPI', 'Playwright', 'AWS Bedrock', 'React', 'Three.js', 'Tauri'],
    link: 'https://ariaos.me',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="9" width="4" height="6" rx="1" />
        <rect x="18" y="9" width="4" height="6" rx="1" />
        <rect x="5" y="5" width="14" height="14" rx="2" />
        <circle cx="9" cy="10" r="1.5" fill="currentColor" />
        <circle cx="15" cy="10" r="1.5" fill="currentColor" />
        <path d="M9 15h6" />
        <path d="M12 2v3" />
      </svg>
    ),
  },
  {
    id: 'vaaniseva',
    name: 'VAANISEVA',
    sub: 'OPERATION',
    desc: 'Voice-first AI platform for 500M+ Indians excluded from digital services. Dial any phone, speak any language, get answers. No smartphone required.',
    status: 'SHIPPED',
    priority: 'CRITICAL',
    tech: ['AWS Lambda', 'Bedrock', 'Twilio', 'Sarvam AI', 'DynamoDB'],
    link: 'https://vaaniseva.me',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2a10 10 0 0 1 10 10c0 2.29-.77 4.4-2.06 6.1l-1.42-1.42A7.95 7.95 0 0 0 20 12c0-4.42-3.58-8-8-8s-8 3.58-8 8c0 1.76.57 3.38 1.54 4.7L4.1 18.1A9.96 9.96 0 0 1 2 12 10 10 0 0 1 12 2z"/>
        <path d="M12 6a6 6 0 0 1 6 6c0 1.38-.46 2.65-1.24 3.66l-1.42-1.42a3.97 3.97 0 0 0 .66-2.24 4 4 0 0 0-8 0c0 .87.28 1.67.75 2.32L7.33 17.8A5.97 5.97 0 0 1 6 12a6 6 0 0 1 6-6z"/>
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'gikoproof',
    name: 'GIKOPROOF',
    sub: 'OPERATION',
    desc: "AI-powered skill verification platform. Professors create campaigns, candidates get unique AI-generated challenges. Copy-paste skills don't survive here.",
    status: 'ACTIVE',
    priority: 'HIGH',
    tech: ['Next.js', 'FastAPI', 'Gemini', 'Supabase', 'Vercel'],
    link: 'https://gikoproof.app',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="m9 11 2 2 4-4"/>
      </svg>
    ),
  },
  {
    id: 'secure-terminal',
    name: 'COMMAND HUD',
    sub: 'OPERATION',
    desc: 'Futuristic real-time operations command dashboard displaying orbital telemetry and network nodes. Integrated with custom reactive animations.',
    status: 'ACTIVE',
    priority: 'MEDIUM',
    tech: ['React', 'Vite', 'Three.js', 'WebAudio API', 'Tailwind'],
    link: 'https://github.com/makekush7-netizen',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M9 17h6M21 9H3M9 9v8" />
      </svg>
    ),
  },
  {
    id: 'drone-mesh',
    name: 'DRONE SWARM',
    sub: 'OPERATION',
    desc: 'Pre-flight calibration parameters for coordinate-based multi-agent hardware grids and camera computer vision feedback chains.',
    status: 'LOCKED',
    priority: 'LOW',
    tech: ['Python', 'OpenCV', 'Raspberry Pi', 'Edge AI', 'IoT'],
    link: 'https://github.com/makekush7-netizen',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2v20M2 12h20M12 12m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0" />
      </svg>
    ),
  },
];

export default function Operations() {
  const ref = useRef(null);
  const scrollRef = useRef(null);
  useFadeUp(ref);
  const bgReady = useInView(ref, { rootMargin: '250px 0px', once: true, initial: false });

  const scroll = (direction) => {
    if (scrollRef.current) {
      const amt = direction === 'left' ? -380 : 380;
      scrollRef.current.scrollBy({ left: amt, behavior: 'smooth' });
    }
  };

  return (
    <section
      id="operations"
      className="section"
      style={{
        backgroundImage: bgReady
          ? `linear-gradient(to bottom, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.70) 50%, rgba(10,10,10,0.95) 100%), url('/assets/images/mars-city.png')`
          : 'linear-gradient(to bottom, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.70) 50%, rgba(10,10,10,0.95) 100%)',
      }}
    >
      <div className="section-container fade-up" ref={ref}>
        <SectionHeader
          sub="// 02 Active Operations"
          title="CLASSIFIED. REAL-WORLD IMPACT. HUMANITY FIRST."
          right="CLEARANCE: LEVEL 7 · ALL SYSTEMS NOMINAL"
        />

        {/* Carousel controls */}
        <div className="carousel-controls">
          <button className="carousel-arrow" onClick={() => scroll('left')} aria-label="Scroll left">◂</button>
          <span className="carousel-status-text">SWIPE OR USE HUD CONTROLS TO SCAN DECK</span>
          <button className="carousel-arrow" onClick={() => scroll('right')} aria-label="Scroll right">▸</button>
        </div>

        <div className="ops-scroll-container" ref={scrollRef}>
          {projects.map((p) => (
            <div key={p.id} className="op-card hud-card op-carousel-item">
              <div className="op-icon-row">
                <div className="op-icon">{p.icon}</div>
                <span className="op-dots">···</span>
              </div>
              <div className="op-sub">{p.sub}</div>
              <h3 className="op-name">{p.name}</h3>
              <p className="op-desc">{p.desc}</p>
              <div className="op-meta">
                <div className="op-meta-row">
                  <span>STATUS</span>
                  <span>{p.status}</span>
                </div>
                <div className="op-meta-row">
                  <span>PRIORITY</span>
                  <span>{p.priority}</span>
                </div>
              </div>
              <div className="op-tech">
                {p.tech.map((t, i) => (
                  <span key={t}>{t}{i < p.tech.length - 1 && <span className="op-sep"> · </span>}</span>
                ))}
              </div>
              <a href={p.link} target="_blank" rel="noopener noreferrer" className="op-link">
                VIEW DOSSIER
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
