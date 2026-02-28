import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import "../../css/Navigation.css";
import Logout from '../auth/Logout';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --border: #2e2e2e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --accent: #e8c97e;
    --accent-hover: #f2d98c;
    --transition: 200ms ease;
  }

  .nb-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    width: 100%;
    background: rgba(20, 20, 20, 0.85);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--border);
    font-family: 'DM Sans', sans-serif;
    box-sizing: border-box;
  }

  .nb-inner {
    max-width: 1300px;
    margin: 0 auto;
    padding: 0 1.5rem;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  /* ── Logo ── */
  .nb-logo {
    font-family: 'DM Serif Display', serif;
    font-size: 1.35rem;
    font-weight: 400;
    color: var(--text-primary);
    letter-spacing: -0.01em;
    text-decoration: none;
    flex-shrink: 0;
  }

  .nb-logo span {
    color: var(--accent);
  }

  /* ── Desktop links ── */
  .nb-links {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .nb-links li a {
    display: block;
    padding: 0.45rem 0.85rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--text-muted);
    text-decoration: none;
    border-radius: 6px;
    letter-spacing: 0.02em;
    transition: color var(--transition), background var(--transition);
  }

  .nb-links li a:hover {
    color: var(--text-primary);
    background: rgba(255,255,255,0.05);
  }

  .nb-links li a.active {
    color: var(--accent);
  }

  .nb-links li a:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* Logout sits in the nav list but uses the button style */
  .nb-links li:last-child {
    margin-left: 0.5rem;
  }

  /* ── Hamburger ── */
  .nb-hamburger {
    display: none;
    flex-direction: column;
    justify-content: center;
    gap: 5px;
    width: 36px;
    height: 36px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .nb-hamburger:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .nb-bar {
    display: block;
    width: 22px;
    height: 1.5px;
    background: var(--text-muted);
    border-radius: 2px;
    transition: transform 250ms ease, opacity 250ms ease, background 250ms ease;
    transform-origin: center;
  }

  .nb-hamburger:hover .nb-bar {
    background: var(--text-primary);
  }

  /* Animated X when open */
  .nb-hamburger.open .nb-bar:nth-child(1) {
    transform: translateY(6.5px) rotate(45deg);
  }
  .nb-hamburger.open .nb-bar:nth-child(2) {
    opacity: 0;
    transform: scaleX(0);
  }
  .nb-hamburger.open .nb-bar:nth-child(3) {
    transform: translateY(-6.5px) rotate(-45deg);
  }

  /* ── Mobile ── */
  @media (max-width: 640px) {
    .nb-hamburger {
      display: flex;
    }

    .nb-links {
      position: fixed;
      top: 60px;
      left: 0;
      right: 0;
      flex-direction: column;
      align-items: stretch;
      gap: 0;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0.5rem 0;
      transform: translateY(-110%);
      opacity: 0;
      pointer-events: none;
      transition: transform 250ms ease, opacity 250ms ease;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    }

    .nb-links.nb-open {
      transform: translateY(0);
      opacity: 1;
      pointer-events: auto;
    }

    .nb-links li a {
      padding: 0.85rem 1.5rem;
      font-size: 0.95rem;
      border-radius: 0;
    }

    .nb-links li a:hover {
      background: rgba(255,255,255,0.04);
    }

    .nb-links li:last-child {
      margin-left: 0;
      padding: 0.5rem 1rem;
      border-top: 1px solid var(--border);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .nb-bar,
    .nb-links,
    .nb-links li a {
      transition: none;
    }
  }
`;

function NavBar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  const close = () => setIsMobileMenuOpen(false);





  return (
    <>
      <style>{styles}</style>
      <nav className="nb-nav" aria-label="Main navigation">
        <div className="nb-inner">

          {/* ── Logo ── */}
          <Link to="/" className="nb-logo" aria-label="GamersMatch home">
            Gamers<span>Match</span>
          </Link>

          {/* ── Nav links ── */}
          <ul
            className={`nb-links${isMobileMenuOpen ? ' nb-open' : ''}`}
            role="list"
            id="nb-menu"
          >
            <li><Link to="/matches"     onClick={close}>Matches</Link></li>
            <li><Link to="/connections" onClick={close}>Connections</Link></li>
            <li><Link to="/requests"    onClick={close}>Requests</Link></li>
            <li><Link to="/profile"     onClick={close}>Profile</Link></li>
            <li><Logout /></li>
          </ul>

          {/* ── Hamburger ── */}
          <button
            className={`nb-hamburger${isMobileMenuOpen ? ' open' : ''}`}
            onClick={toggleMobileMenu}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="nb-menu"
          >
            <span className="nb-bar" aria-hidden="true" />
            <span className="nb-bar" aria-hidden="true" />
            <span className="nb-bar" aria-hidden="true" />
          </button>

        </div>
      </nav>
    </>
  );
}

export default NavBar;