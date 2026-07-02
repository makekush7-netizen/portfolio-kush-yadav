import { useRef } from 'react';
import useFadeUp from '../hooks/useFadeUp';
import useInView from '../hooks/useInView';
import SectionHeader from './SectionHeader';
import './Dossier.css';

const stats = [
  { num: '3',    label: 'Projects Shipped', sub: 'OPERATIONAL' },
  { num: '2',    label: 'Hackathons',        sub: 'COMPETED' },
  { num: '550+', label: 'Duolingo Streak',   sub: 'DAYS (SPANISH)' },
  { num: '1700+',label: 'Chess Rating',      sub: 'RAPID (CHESS.COM)' },
];

export default function Dossier() {
  const ref = useRef(null);
  useFadeUp(ref);
  const bgReady = useInView(ref, { rootMargin: '250px 0px', once: true, initial: false });

  return (
    <section
      id="dossier"
      className="section"
      style={{
        backgroundImage: bgReady
          ? `linear-gradient(to bottom, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.80) 50%, rgba(10,10,10,0.95) 100%), url('/assets/images/starfield-deep.png')`
          : 'linear-gradient(to bottom, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.80) 50%, rgba(10,10,10,0.95) 100%)',
      }}
    >
      <div className="section-container fade-up" ref={ref}>
        <SectionHeader
          sub="// 01 Dossier"
          title="CLASSIFIED PERSONNEL BRIEF"
          right="SECURE FEED"
        />

        <div className="dossier-layout">
          <div className="dossier-bio">
            <p>Kush Yadav is a second-year Computer Science (AI/ML) student who builds real things. Not demos. Not tutorials. Autonomous desktop agents, voice platforms that reach 500M people, AI systems that actually ship.</p>
            <p>He uses modern AI tooling to move fast — Copilot, Codex, Replit — but knows the stack deep enough to go further when it matters. His work sits at the intersection of agentic AI, automation, and real-world impact.</p>
            <p>Currently exploring: 3D printing, drone systems, and what happens when software meets physical hardware.</p>
          </div>

          <div className="dossier-stats">
            {stats.map(({ num, label, sub }) => (
              <div key={label} className="stat-card hud-card">
                <span className="stat-num">{num}</span>
                <span className="stat-label">{label.toUpperCase()}</span>
                <span className="stat-sub">{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
