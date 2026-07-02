import { useState, useRef, useEffect, Suspense, lazy } from 'react';
import './NovaGuide.css';

const LazyNovaAvatar = lazy(() => import('./NovaAvatar'));

const BRIEFINGS = {
  hero: 'NOVA online. Mission archive loaded. Personnel: Kush Yadav. Initiating dossier briefing.',
  dossier: 'Personnel file: confirmed. Builder. Shipper. Currently plotting expansion into hardware.',
  operations: 'Three active operations on record. ARIA — OS-level agent. VaaniSeva — digital inclusion at scale. GikoProof — proof of skill, not illusion of it.',
  systems: 'Systems check complete. 24 modules operational. AI integrations, cloud infrastructure, browser automation — all nominal.',
  objectives: 'Mission objectives loaded. 4 active. 4 locked. The queue expands as the operator does.',
  commendations: 'Three verified commendations on record. Runner-up. National selection. IIT certification. Field performance: exceeds baseline.',
  contact: "Channel open. Transmission window active. I'll make sure he gets your message.",
};

const AUDIO_PATHS = {
  hero: '/assets/audio/hero.mp3',
  dossier: '/assets/audio/dossier.mp3',
  operations: '/assets/audio/operations.mp3',
  systems: '/assets/audio/systems.mp3',
  objectives: '/assets/audio/objectives.mp3',
  commendations: '/assets/audio/commendations.mp3',
  contact: '/assets/audio/contact.mp3',
};

const AUDIO_CLIPS = new Map();

function getAudioClip(section) {
  if (!AUDIO_CLIPS.has(section)) {
    const audio = new Audio(AUDIO_PATHS[section]);
    audio.preload = 'none';
    AUDIO_CLIPS.set(section, audio);
  }
  return AUDIO_CLIPS.get(section);
}

export default function NovaGuide({ activeSection, isAppReady = true }) {
  const [isMuted, setIsMuted] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [displayedText, setDisplayedText] = useState('');
  const [isTalking, setIsTalking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('nova_api_key') || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInput, setModalInput] = useState('');
  const inputRef = useRef(null);
  const audioRef = useRef(null);
  const typingIntervalRef = useRef(null);
  const prevTextRef = useRef('');

  const targetText = chatOpen ? response : BRIEFINGS[activeSection];

  // Play audio when activeSection changes OR app becomes ready
  useEffect(() => {
    if (!isAppReady || chatOpen || isMuted) return;

    // Stop any playing clip
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const audio = getAudioClip(activeSection);
    if (audio) {
      audioRef.current = audio;
      audio.volume = 0.85;
      audio.play().catch(() => {
        // Autoplay blocked by browser
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [activeSection, chatOpen, isMuted, isAppReady]);

  // Progressive text typing synced with app readiness
  useEffect(() => {
    if (!isAppReady || !targetText) return;

    if (prevTextRef.current === targetText) {
      return;
    }
    prevTextRef.current = targetText;

    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }

    setDisplayedText('');
    setIsTalking(true);
    let index = 0;

    typingIntervalRef.current = setInterval(() => {
      setDisplayedText(() => {
        const next = targetText.slice(0, index + 1);
        index++;
        if (index >= targetText.length) {
          clearInterval(typingIntervalRef.current);
          typingIntervalRef.current = null;
          setIsTalking(false);
        }
        return next;
      });
    }, 18);

    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
      setIsTalking(false);
    };
  }, [targetText, isAppReady]);

  const sendQuery = async () => {
    if (cooldown || !query.trim()) return;
    if (!apiKey) {
      setResponse('Interactive mode requires API key. Use the ⚙ gear to configure.');
      return;
    }

    setLoading(true);
    setCooldown(true);
    const userQ = query;
    setQuery('');
    setResponse('Transmitting query packet...');

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
          'anthropic-dangerous-direct-external-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-3-5-sonnet-20240620',
          max_tokens: 150,
          system: `You are NOVA, an AI guide for Kush Yadav's portfolio. Speak in a terse, professional space-ops mission briefing style. Max 2-3 short sentences.`,
          messages: [{ role: 'user', content: userQ }],
        }),
      });

      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      setResponse(data.content[0].text);
    } catch {
      setResponse('Transmission failed. Verify API key in settings or try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setCooldown(false), 3000);
    }
  };

  const saveKey = () => {
    const k = modalInput.trim();
    setApiKey(k);
    sessionStorage.setItem('nova_api_key', k);
    setModalOpen(false);
    setResponse('Authorization code saved. Secure terminal channel established.');
  };

  // Hide UI entirely during load screen
  if (!isAppReady) return null;

  return (
    <>
      <div id="nova-hud">
        {/* Speech bubble */}
        {bubbleOpen && (
          <div className="nova-bubble">
            <div className="nova-bubble-header">
              <span>NOVA // AI GUIDE</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button 
                  onClick={(e) => { 
                    e.stopPropagation(); 
                    setIsMuted(!isMuted); 
                    if (!isMuted && audioRef.current) {
                      audioRef.current.pause();
                    }
                  }} 
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--gold)',
                    cursor: 'pointer',
                    fontSize: '10px',
                    padding: 0,
                    margin: 0
                  }}
                  title={isMuted ? "Unmute Voice" : "Mute Voice"}
                >
                  {isMuted ? '🔇' : '🔊'}
                </button>
                <span className="nb-enc">ENCRYPTED LINK</span>
              </div>
            </div>

            <p className="nova-speech">
              {displayedText}
            </p>

            {chatOpen ? (
              <div className="nova-chat-area">
                <div className="nova-input-row">
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendQuery()}
                    placeholder="TYPE SIGNAL..."
                    className="nova-chat-input"
                    disabled={loading || cooldown}
                  />
                  <button onClick={sendQuery} className="nova-send-btn" disabled={loading || cooldown}>SEND</button>
                </div>
                <button onClick={() => { setChatOpen(false); setResponse(''); }} className="nova-cancel-btn">
                  × Cancel Signal
                </button>
              </div>
            ) : (
              <button className="nova-ask-btn" onClick={() => { setChatOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}>
                Ask NOVA ▸
              </button>
            )}
          </div>
        )}

        {/* 3D VRM Avatar */}
        <div className="nova-avatar-wrap">
          <button className="nova-gear" onClick={() => { setModalInput(apiKey); setModalOpen(true); }} title="API Settings">⚙</button>
          <div className="nova-avatar-3d-box" onClick={() => setBubbleOpen(v => !v)}>
            <Suspense fallback={<div style={{ width: '100%', height: '100%' }} />}>
              <LazyNovaAvatar isTalking={isTalking} />
            </Suspense>
          </div>
        </div>
      </div>

      {/* API Key Modal */}
      {modalOpen && (
        <div className="api-modal" onClick={() => setModalOpen(false)}>
          <div className="api-modal-card" onClick={e => e.stopPropagation()}>
            <div className="api-modal-header">
              <span>SYSTEM CONSOLE // API</span>
              <button onClick={() => setModalOpen(false)} className="api-close">×</button>
            </div>
            <p className="api-modal-desc">Enter your Anthropic API Key to activate NOVA's interactive messaging terminal. Key is stored in sessionStorage only.</p>
            <div className="api-modal-group">
              <label htmlFor="api-key-input">ANTHROPIC API KEY</label>
              <input
                id="api-key-input"
                type="password"
                value={modalInput}
                onChange={e => setModalInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveKey()}
                placeholder="sk-ant-..."
                className="api-modal-input"
              />
            </div>
            <button onClick={saveKey} className="api-modal-btn">ACTIVATE LINK</button>
          </div>
        </div>
      )}
    </>
  );
}
