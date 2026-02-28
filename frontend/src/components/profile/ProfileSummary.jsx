import React from 'react';
import { useNavigate } from "react-router-dom";

import profileSetupService from '../../services/profileSetupService';

import locationService from '../../services/locationService';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --surface-raised: #242424;
    --border: #2e2e2e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --text-value: #c8c4bc;
    --accent: #e8c97e;
    --accent-hover: #f2d98c;
    --radius: 6px;
    --transition: 200ms ease;
  }

  .sm-wrapper {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg);
    background-image:
      radial-gradient(ellipse 60% 50% at 50% 0%, rgba(232,201,126,0.07) 0%, transparent 65%);
    font-family: 'DM Sans', sans-serif;
    padding: 3rem 1.5rem;
  }

  .sm-container {
    width: 100%;
    max-width: 520px;
    display: flex;
    flex-direction: column;
    gap: 1.75rem;
  }

  /* ── Header ── */
  .sm-header {
    text-align: center;
  }

  .sm-eyebrow {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 0.6rem 0;
  }

  .sm-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 2.1rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0 0 0.4rem 0;
    line-height: 1.1;
    letter-spacing: -0.01em;
  }

  .sm-subheading {
    font-size: 0.9rem;
    color: var(--text-muted);
    margin: 0;
  }

  /* ── Card ── */
  .sm-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 8px 48px rgba(0,0,0,0.5);
  }

  /* ── Section divider inside card ── */
  .sm-section-label {
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--text-muted);
    padding: 0.85rem 1.5rem 0.5rem;
    border-bottom: 1px solid var(--border);
    margin: 0;
    background: var(--surface-raised);
  }

  /* ── Grid of fields ── */
  .sm-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .sm-item {
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--border);
    border-right: 1px solid var(--border);
  }

  .sm-item:nth-child(even) {
    border-right: none;
  }

  .sm-item.sm-full {
    grid-column: 1 / -1;
    border-right: none;
  }

  /* Remove bottom border from last row */
  .sm-item:nth-last-child(-n+2):not(.sm-full),
  .sm-item:last-child {
    border-bottom: none;
  }

  .sm-item-label {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin: 0 0 0.3rem 0;
    display: block;
  }

  .sm-item-value {
    font-size: 0.95rem;
    color: var(--text-value);
    margin: 0;
    line-height: 1.5;
    word-break: break-word;
  }

  .sm-badge {
    display: inline-block;
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    letter-spacing: 0.03em;
  }

  .sm-badge-yes {
    background: rgba(110,207,149,0.12);
    color: #6ecf95;
    border: 1px solid rgba(110,207,149,0.2);
  }

  .sm-badge-no {
    background: rgba(122,118,112,0.12);
    color: var(--text-muted);
    border: 1px solid rgba(122,118,112,0.2);
  }

  /* ── Footer ── */
  .sm-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 1.25rem 1.5rem;
    border-top: 1px solid var(--border);
    background: var(--surface);
  }

  .sm-btn {
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 500;
    letter-spacing: 0.03em;
    padding: 0.7rem 1.35rem;
    transition: background var(--transition), box-shadow var(--transition), transform var(--transition);
  }

  .sm-btn:active { transform: translateY(1px); }

  .sm-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }

  .sm-btn-primary {
    background: var(--accent);
    color: #141414;
  }

  .sm-btn-primary:hover {
    background: var(--accent-hover);
    box-shadow: 0 4px 20px rgba(232,201,126,0.25);
  }

  .sm-btn-secondary {
    background: transparent;
    color: var(--text-muted);
    border: 1px solid var(--border);
  }

  .sm-btn-secondary:hover {
    border-color: var(--text-muted);
    color: var(--text-primary);
  }

  /* ── Confirmation note ── */
  .sm-note {
    text-align: center;
    font-size: 0.8rem;
    color: var(--text-muted);
    margin: 0;
    font-style: italic;
  }

  @media (max-width: 480px) {
    .sm-grid {
      grid-template-columns: 1fr;
    }
    .sm-item {
      border-right: none;
    }
    .sm-item.sm-full {
      grid-column: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sm-btn { transition: none; }
  }
`;

const  ProfileSummary = ({ formData, prevStep }) => {
    const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payloadData = {...formData, 'radius':parseInt(formData.radius)}
      await profileSetupService.setupProfile(payloadData);

      await locationService.sendCityLocation(formData.city);
      
      navigate(0);
    } catch (error) {
      // Set error message
      alert('saving error');
    }
  };


  return (
    <>
      <style>{styles}</style>
      <div className="sm-wrapper">
        <div className="sm-container">

          {/* ── Header ── */}
          <header className="sm-header">
            <p className="sm-eyebrow" aria-hidden="true">Gamers Match</p>
            <h1 className="sm-heading">Almost there</h1>
            <p className="sm-subheading">Review your details before submitting.</p>
          </header>

          {/* ── Summary card ── */}
          <section className="sm-card" aria-label="Profile summary">

            {/* Account */}
            <p className="sm-section-label" aria-hidden="true">Account</p>
            <dl className="sm-grid">
              <div className="sm-item">
                <dt className="sm-item-label">Email</dt>
                <dd className="sm-item-value">{formData.email}</dd>
              </div>
              <div className="sm-item">
                <dt className="sm-item-label">Username</dt>
                <dd className="sm-item-value">{formData.username}</dd>
              </div>
            </dl>

            {/* About */}
            <p className="sm-section-label" aria-hidden="true">About</p>
            <dl className="sm-grid">
              <div className="sm-item">
                <dt className="sm-item-label">Languages</dt>
                <dd className="sm-item-value">{formData.languages}</dd>
              </div>
              <div className="sm-item">
                <dt className="sm-item-label">City</dt>
                <dd className="sm-item-value">{formData.city}</dd>
              </div>
              <div className="sm-item sm-full">
                <dt className="sm-item-label">About Me</dt>
                <dd className="sm-item-value">{formData.aboutme}</dd>
              </div>
              <div className="sm-item sm-full">
                <dt className="sm-item-label">Interests</dt>
                <dd className="sm-item-value">{formData.interests}</dd>
              </div>
            </dl>

            {/* Preferences */}
            <p className="sm-section-label" aria-hidden="true">Preferences</p>
            <dl className="sm-grid">
              <div className="sm-item">
                <dt className="sm-item-label">Local groups</dt>
                <dd className="sm-item-value">
                  <span className={`sm-badge ${formData.local ? 'sm-badge-yes' : 'sm-badge-no'}`}>
                    {formData.local ? 'Yes' : 'No'}
                  </span>
                </dd>
              </div>
              <div className="sm-item">
                <dt className="sm-item-label">Online gaming</dt>
                <dd className="sm-item-value">
                  <span className={`sm-badge ${formData.online ? 'sm-badge-yes' : 'sm-badge-no'}`}>
                    {formData.online ? 'Yes' : 'No'}
                  </span>
                </dd>
              </div>
              <div className="sm-item sm-full" style={{ borderBottom: 'none' }}>
                <dt className="sm-item-label">Max proximity radius</dt>
                <dd className="sm-item-value">{formData.radius} km</dd>
              </div>
            </dl>

            {/* Footer nav */}
            <div className="sm-footer">
              <button
                type="button"
                onClick={prevStep}
                className="sm-btn sm-btn-secondary"
                aria-label="Go back and edit"
              >
                ← Edit
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="sm-btn sm-btn-primary"
                aria-label="Submit your profile"
              >
                Submit →
              </button>
            </div>
          </section>

          <p className="sm-note">You can always update your profile later.</p>

        </div>
      </div>
    </>
  );
}

export default ProfileSummary;