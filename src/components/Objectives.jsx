import { useRef, useState, useEffect } from 'react';
import useFadeUp from '../hooks/useFadeUp';
import useInView from '../hooks/useInView';
import SectionHeader from './SectionHeader';
import './Objectives.css';

const DEFAULT_GOALS = [
  { id: 1, title: 'Learn 3D printing',          desc: 'Design and print first functional part',         status: 'IN_PROGRESS' },
  { id: 2, title: 'Build and fly first drone',   desc: 'From kit to autonomous hover',                  status: 'IN_PROGRESS' },
  { id: 3, title: 'Reach conversational Spanish',desc: '550+ day streak, keep going',                   status: 'IN_PROGRESS' },
  { id: 4, title: 'Ship ARIA v2',                desc: 'Equipped with voice wake word dongle',           status: 'IN_PROGRESS' },
  { id: 5, title: 'Build hardware IoT project',  desc: 'Sensors + edge AI integration',                 status: 'LOCKED' },
  { id: 6, title: 'Contribute to open source AI',desc: 'Meaningful code contribution / PR',             status: 'LOCKED' },
  { id: 7, title: 'Get first freelance contract',desc: 'Provide real value to a client project',        status: 'LOCKED' },
  { id: 8, title: 'Build Raspberry Pi build',    desc: 'Create dedicated physical hardware module',     status: 'LOCKED' },
];

const CYCLE = { LOCKED: 'IN_PROGRESS', IN_PROGRESS: 'COMPLETED', COMPLETED: 'LOCKED' };

function load() {
  try {
    const raw = localStorage.getItem('ky-quest-board');
    return raw ? JSON.parse(raw) : [...DEFAULT_GOALS];
  } catch { return [...DEFAULT_GOALS]; }
}

export default function Objectives() {
  const ref = useRef(null);
  useFadeUp(ref);
  const bgReady = useInView(ref, { rootMargin: '250px 0px', once: true, initial: false });
  const [goals, setGoals] = useState(load);
  const [inputVal, setInputVal] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Enable secret Admin/Edit mode if '?edit=true' is in the URL query parameters
    const params = new URLSearchParams(window.location.search);
    setIsAdmin(params.get('edit') === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('ky-quest-board', JSON.stringify(goals));
  }, [goals]);

  const cycle = (id) => {
    if (!isAdmin) return; // Prevent unauthorized editing in public view
    setGoals(prev =>
      prev.map(g => g.id === id ? { ...g, status: CYCLE[g.status] } : g)
    );
  };

  const addGoal = (e) => {
    e.preventDefault();
    const title = inputVal.trim();
    if (!title) return;
    setGoals(prev => [...prev, { id: Date.now(), title, desc: 'User-added objective.', status: 'IN_PROGRESS' }]);
    setInputVal('');
  };

  return (
    <section
      id="objectives"
      className="section"
      style={{
        backgroundImage: bgReady
          ? `linear-gradient(to bottom, rgba(10,10,10,0.90) 0%, rgba(10,10,10,0.75) 50%, rgba(10,10,10,0.95) 100%), url('/assets/images/mercury-mining.png')`
          : 'linear-gradient(to bottom, rgba(10,10,10,0.90) 0%, rgba(10,10,10,0.75) 50%, rgba(10,10,10,0.95) 100%)',
      }}
    >
      <div className="section-container fade-up" ref={ref}>
        <SectionHeader
          sub="// 04 Mission Objectives"
          title="ACTIVE GOALS · YEAR 2026"
          right={isAdmin ? "SECURE DB // PROTOCOL AUTHORIZED" : "SECURE DB // READ ONLY"}
        />

        <div className="obj-grid">
          {goals.map((g) => (
            <div
              key={g.id}
              className={`obj-card hud-card obj-${g.status}${isAdmin ? ' admin-enabled' : ' read-only'}`}
              onClick={() => cycle(g.id)}
              role={isAdmin ? "button" : undefined}
              tabIndex={isAdmin ? 0 : undefined}
              onKeyDown={(e) => isAdmin && e.key === 'Enter' && cycle(g.id)}
            >
              <div className="obj-stamp">{g.status.replace('_', ' ')}</div>
              <div className="obj-title">{g.title}</div>
              <div className="obj-desc">{g.desc}</div>
              {isAdmin && <div className="obj-hint">[CLICK TO RE-ROUTE]</div>}
            </div>
          ))}
        </div>

        {isAdmin && (
          <form className="obj-form" onSubmit={addGoal}>
            <input
              type="text"
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              placeholder="ENTER NEW OBJ BRIEFING..."
              className="obj-input"
            />
            <button type="submit" className="obj-submit-btn">ADD OBJECTIVE</button>
          </form>
        )}
      </div>
    </section>
  );
}
