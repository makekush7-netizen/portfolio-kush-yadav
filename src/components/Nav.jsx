import { useState, useEffect } from 'react';
import './Nav.css';

const links = [
  { href: '#hero',          label: 'Dossier' },
  { href: '#operations',   label: 'Operations' },
  { href: '#systems',      label: 'Systems' },
  { href: '#objectives',   label: 'Objectives' },
  { href: '#commendations',label: 'Commendations' },
  { href: '#contact',      label: 'Contact' },
];

export default function Nav() {
  const [active, setActive] = useState('hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleClick = (href) => {
    setActive(href.slice(1));
    setMenuOpen(false);
  };

  return (
    <header className={`nav-header${scrolled ? ' scrolled' : ''}`}>
      <a href="#hero" className="nav-logo" onClick={() => handleClick('#hero')}>[KY-2026]</a>

      <button
        className={`mobile-menu-btn${menuOpen ? ' open' : ''}`}
        onClick={() => setMenuOpen(v => !v)}
        aria-label="Toggle navigation"
      >
        <span /><span /><span />
      </button>

      <nav className={menuOpen ? 'open' : ''}>
        {links.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            className={`nav-link${active === href.slice(1) ? ' active' : ''}`}
            onClick={() => handleClick(href)}
          >
            {label}
          </a>
        ))}
        <a
          href="https://github.com/makekush7-netizen"
          target="_blank"
          rel="noopener noreferrer"
          className="nav-btn"
        >
          [Access Terminal ↗]
        </a>
      </nav>
    </header>
  );
}
