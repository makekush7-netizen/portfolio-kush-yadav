import { useRef } from 'react';
import useFadeUp from '../hooks/useFadeUp';
import useInView from '../hooks/useInView';
import SectionHeader from './SectionHeader';
import './Commendations.css';

const commendations = [
  {
    id: '001',
    date: '2026',
    title: 'YANTRIKA: THE RPA PRE-HACKATHON 2026',
    award: 'RUNNER-UP',
    desc: 'Theme: Showcase Your Innovation Through Automation. Issued by Acropolis Institute of Technology & Research. Recognized for contribution to RPA and emerging technology.',
    source: 'ACROPOLIS',
    certLink: '/assets/Yantrika_RPA_Pre_Hackathon_Certificate.pdf',
    certText: 'DOWNLOAD YANTRIKA CERTIFICATE',
  },
  {
    id: '002',
    date: '03/06/2026',
    title: 'AI FOR BHARAT HACKATHON 2026',
    award: 'PROTOTYPE ROUND - SELECTED & SHIPPED',
    desc: 'Powered by AWS & Hack2skill. Successfully built and shipped VaaniSeva - a qualified prototype using generative AI on AWS to solve real-world challenges for India.',
    source: 'AWS / HACK2SKILL',
    certLink: '/assets/2026H2S04AIFB-P03690.pdf',
    certText: 'DOWNLOAD AWS CERTIFICATE',
  },
  {
    id: '003',
    date: '2026',
    title: 'FLUXUS - IIT INDORE',
    award: 'TECHNICAL WORKSHOP CERTIFICATION',
    desc: 'AI & Machine Learning workshop organized by FLUXUS, the technical club of IIT Indore. Attended and certified.',
    source: 'IIT INDORE',
    certLink: '/assets/Fluxus_IIT_Indore_Certificate.pdf',
    certText: 'DOWNLOAD FLUXUS CERTIFICATE',
  },
  {
    id: '004',
    date: '10/2025',
    title: 'SMART INDIA HACKATHON 2025',
    award: 'INTERNAL ROUND NOMINATION',
    desc: 'Selected to represent the department in local software categories solving national operational briefs.',
    source: 'SIH INTERNAL',
  },
  {
    id: '005',
    date: '01/2025',
    title: 'GLOBAL GAME JAM 2025',
    award: 'INDIE STAGE SUBMISSION',
    desc: 'Developed and shipped an interactive WebGL space flight survival canvas prototype within a 48-hour development window.',
    source: 'GLOBAL GAME JAM',
  },
  {
    id: '006',
    date: '05/2026',
    title: 'CHESS.COM RAPID TOURNAMENT',
    award: 'TOP 10% PERCENTILE',
    desc: 'Maintained 1700+ ELO rating. Strategic match performance applying quick calculation and tactical positional play.',
    source: 'CHESS.COM',
  },
];

export default function Commendations() {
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
      id="commendations"
      className="section"
      style={{
        backgroundImage: bgReady
          ? `linear-gradient(to bottom, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.80) 50%, rgba(10,10,10,0.95) 100%), url('/assets/images/solar-farm.png')`
          : 'linear-gradient(to bottom, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.80) 50%, rgba(10,10,10,0.95) 100%)',
      }}
    >
      <div className="section-container fade-up" ref={ref}>
        <SectionHeader
          sub="// 05 Commendations"
          title="VERIFIED FIELD CITATIONS"
          right="SECURE FEED: ENCRYPTED - TRANSMISSIONS: 6"
        />

        <div className="carousel-controls">
          <button className="carousel-arrow" onClick={() => scroll('left')} aria-label="Scroll left">&lt;</button>
          <span className="carousel-status-text">SWIPE OR USE HUD CONTROLS TO SCAN DECK</span>
          <button className="carousel-arrow" onClick={() => scroll('right')} aria-label="Scroll right">&gt;</button>
        </div>

        <div className="comm-scroll-container" ref={scrollRef}>
          {commendations.map((c) => (
            <div key={c.id} className="comm-card hud-card comm-carousel-item">
              <div className="comm-header">
                <span className="comm-id">TRANSMISSION // {c.id}</span>
                <span className="comm-date">[DATE: {c.date}]</span>
              </div>
              <h3 className="comm-title">{c.title}</h3>
              <div className="comm-award">{c.award}</div>
              <p className="comm-desc">{c.desc}</p>

              {c.certLink && (
                <a href={c.certLink} download className="comm-download-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  {c.certText}
                </a>
              )}

              <div className="comm-footer">
                <span>SOURCE: {c.source}</span>
                <span className="comm-verified">VERIFIED</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
