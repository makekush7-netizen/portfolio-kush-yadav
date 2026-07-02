import { useEffect, useRef, useState } from 'react';
import { FaAws } from 'react-icons/fa';
import {
  SiDocker,
  SiFastapi,
  SiFlask,
  SiGithubcopilot,
  SiGooglegemini,
  SiGit,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiReplit,
  SiSupabase,
  SiTailwindcss,
} from 'react-icons/si';
import { TbBrowserCheck, TbBrandThreejs, TbBrandTwilio, TbDatabase } from 'react-icons/tb';
import useInView from '../hooks/useInView';
import SectionHeader from './SectionHeader';
import './Systems.css';

const TECH = [
  { name: 'Python', icon: SiPython },
  { name: 'FastAPI', icon: SiFastapi },
  { name: 'Flask', icon: SiFlask },
  { name: 'Node.js', icon: SiNodedotjs },
  { name: 'React', icon: SiReact },
  { name: 'Three.js', icon: TbBrandThreejs },
  { name: 'Next.js', icon: SiNextdotjs },
  { name: 'Tailwind CSS', icon: SiTailwindcss },
  { name: 'PostgreSQL', icon: SiPostgresql },
  { name: 'MySQL', icon: SiMysql },
  { name: 'MongoDB', icon: SiMongodb },
  { name: 'Supabase', icon: SiSupabase },
  { name: 'AWS Lambda', icon: FaAws },
  { name: 'AWS Bedrock', icon: FaAws },
  { name: 'DynamoDB', icon: FaAws },
  { name: 'S3', icon: FaAws },
  { name: 'Playwright', icon: TbBrowserCheck },
  { name: 'ChromaDB', icon: TbDatabase },
  { name: 'Twilio', icon: TbBrandTwilio },
  { name: 'Docker', icon: SiDocker },
  { name: 'Git', icon: SiGit },
  { name: 'GitHub Copilot', icon: SiGithubcopilot },
  { name: 'Replit', icon: SiReplit },
  { name: 'Gemini API', icon: SiGooglegemini },
];

export default function Systems() {
  const ref = useRef(null);
  const [triggered, setTriggered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const bgReady = useInView(ref, { rootMargin: '250px 0px', once: true, initial: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('visible');
            setTriggered(true);
          } else {
            el.classList.remove('visible');
            setTriggered(false);
          }
        });
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const displayedTech = expanded ? TECH : TECH.slice(0, 12);

  return (
    <section
      id="systems"
      className="section"
      style={{
        backgroundImage: bgReady
          ? `linear-gradient(to bottom, rgba(10,10,10,0.96) 0%, rgba(10,10,10,0.85) 50%, rgba(10,10,10,0.96) 100%), url('/assets/images/starfield-deep.png')`
          : 'linear-gradient(to bottom, rgba(10,10,10,0.96) 0%, rgba(10,10,10,0.85) 50%, rgba(10,10,10,0.96) 100%)',
      }}
    >
      <div className="section-container fade-up" ref={ref}>
        <SectionHeader
          sub="// 03 Systems Status"
          title="ALL CORE SYSTEMS OPERATIONAL"
          right="OPERATOR: KUSH YADAV · CLEARANCE: LEVEL 7 · SYSTEMS: 100% OPERATIONAL"
        />

        <div className="systems-grid">
          {displayedTech.map((t, i) => {
            const Icon = t.icon;
            return (
              <div
                key={t.name}
                className="sys-card"
                style={triggered ? { animation: `bootFlicker 0.4s ease-out ${i * 60}ms both` } : { opacity: 0 }}
              >
                <div className="sys-top">
                  <span className="sys-name">{t.name}</span>
                  <span className="sys-dots">...</span>
                </div>
                <div className="sys-icon" aria-hidden="true">
                  <Icon />
                </div>
                <div className="sys-status">
                  <span className="status-dot" style={{ width: 6, height: 6 }} />
                  ONLINE
                </div>
              </div>
            );
          })}
        </div>

        <div className="sys-expand-container">
          <button className="sys-expand-btn" onClick={() => setExpanded(v => !v)}>
            {expanded ? '[ COLLAPSE SYSTEM ARCHIVE ]' : '[ EXPAND SYSTEM ARCHIVE ]'}
          </button>
        </div>
      </div>
    </section>
  );
}
