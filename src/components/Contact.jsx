import { useRef, useState } from 'react';
import useFadeUp from '../hooks/useFadeUp';
import useInView from '../hooks/useInView';
import SectionHeader from './SectionHeader';
import './Contact.css';

export default function Contact() {
  const ref = useRef(null);
  useFadeUp(ref);
  const bgReady = useInView(ref, { rootMargin: '250px 0px', once: true, initial: false });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    e.target.reset();
    setTimeout(() => setSent(false), 6000);
  };

  return (
    <section
      id="contact"
      className="section contact-section"
      style={{
        backgroundImage: bgReady
          ? `linear-gradient(to bottom, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.80) 50%, rgba(10,10,10,0.95) 100%), url('/assets/images/solar-sail.png')`
          : 'linear-gradient(to bottom, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.80) 50%, rgba(10,10,10,0.95) 100%)',
      }}
    >
      <div className="section-container fade-up" ref={ref}>
        <SectionHeader
          sub="// 06 Establish Communication"
          title="OPEN A SECURE CHANNEL"
          right="SIGNAL EMITTER: ONLINE"
        />

        <div className="contact-layout">
          {/* Left */}
          <div className="contact-left">
            <p className="contact-sub">Have a mission idea, collaboration proposal, or just want to connect? Drop a signal. I'll respond through the secured terminal.</p>

            {/* Info rows */}

            <div className="contact-rows">
              <div className="contact-row">
                <span className="crl">RESPONSE TIME</span>
                <span className="crv crv-gold">24–48 HRS</span>
              </div>
              <div className="contact-row">
                <span className="crl">EMAIL</span>
                <a href="mailto:makewatch7@gmail.com" className="crv crv-link">makewatch7@gmail.com</a>
              </div>
              <div className="contact-row">
                <span className="crl">GITHUB</span>
                <a href="https://github.com/makekush7-netizen" target="_blank" rel="noopener noreferrer" className="crv crv-link">github.com/makekush7-netizen</a>
              </div>
              <div className="contact-row">
                <span className="crl">LINKEDIN</span>
                <a href="https://www.linkedin.com/in/kush-yadav-926a6329b/" target="_blank" rel="noopener noreferrer" className="crv crv-link">linkedin.com/in/kush-yadav-926a6329b</a>
              </div>
              <div className="contact-row">
                <span className="crl">LOCATION</span>
                <span className="crv">Indore, Madhya Pradesh, India</span>
              </div>
            </div>
          </div>

          {/* Right — form */}
          <form className="contact-form hud-card" onSubmit={handleSubmit}>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="c-name">NAME</label>
                <input type="text" id="c-name" placeholder="Your name" className="form-input" required />
              </div>
              <div className="form-group">
                <label htmlFor="c-email">EMAIL</label>
                <input type="email" id="c-email" placeholder="your@email.com" className="form-input" required />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="c-mission">MISSION TYPE</label>
              <select id="c-mission" className="form-select">
                <option>Collaboration</option>
                <option>Project</option>
                <option>Just saying hi</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="c-msg">MESSAGE</label>
              <textarea id="c-msg" placeholder="Type your message..." className="form-input form-textarea" required />
            </div>

            <button type="submit" className="form-submit-btn">
              TRANSMIT MESSAGE
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>
              </svg>
            </button>

            {sent && (
              <div className="form-feedback">
                <span>✔</span> TRANSMISSION SENT. SIGNAL RECEIVED.
              </div>
            )}
          </form>
        </div>

        <footer className="site-footer">
          <div>
            <div>© 2026 KUSH YADAV — ALL SYSTEMS RESERVED</div>
            <div>CLASSIFIED PORTFOLIO · KY-2026 · ████████</div>
          </div>
          <div className="footer-right">
            <div>CLEARANCE LEVEL 7</div>
            <div>DESIGN META: HUD V3.0 · REACT</div>
          </div>
        </footer>
      </div>
    </section>
  );
}
