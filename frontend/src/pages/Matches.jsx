// Mtaches page show matches recommended by the system
import React, { useEffect } from 'react';
import { useMatches } from "../components/matches/MatchesContext";
import MatchItem from '../components/matches/MatchItem';
import { useProfile } from '../components/profile/ProfileContext';
import ProfileCompletePrompt from '../components/ProfileComplePrompt';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --border: #2e2e2e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --text-value: #c8c4bc;
    --accent: #e8c97e;
    --accent-hover: #f2d98c;
    --radius: 6px;
    --transition: 200ms ease;
  }

  .mx-wrapper {
    min-height: 100vh;
    background-color: var(--bg);
    background-image:
      radial-gradient(ellipse 55% 35% at 90% 5%, rgba(232,201,126,0.05) 0%, transparent 70%);
    font-family: 'DM Sans', sans-serif;
    color: var(--text-primary);
    padding: 3rem 1.5rem;
  }

  .mx-inner {
    max-width: 720px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  /* ── Header ── */
  .mx-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--border);
  }

  .mx-header-left {}

  .mx-eyebrow {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 0.5rem 0;
  }

  .mx-eyebrow span {
    color: var(--accent);
  }

  .mx-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 2.1rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    line-height: 1.1;
    letter-spacing: -0.01em;
  }

  /* ── Nearby toggle filter ── */
  .mx-filter {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-shrink: 0;
  }

  .mx-filter-label {
    font-size: 0.8rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    cursor: pointer;
    user-select: none;
    transition: color var(--transition);
  }

  .mx-filter-label:hover {
    color: var(--text-primary);
  }

  /* Toggle */
  .mx-toggle {
    position: relative;
    display: inline-flex;
    width: 42px;
    height: 24px;
    flex-shrink: 0;
  }

  .mx-toggle input {
    opacity: 0;
    width: 0;
    height: 0;
    position: absolute;
  }

  .mx-toggle-track {
    position: absolute;
    inset: 0;
    background: var(--border);
    border-radius: 999px;
    transition: background var(--transition);
    cursor: pointer;
  }

  .mx-toggle-track::after {
    content: '';
    position: absolute;
    left: 3px;
    top: 3px;
    width: 18px;
    height: 18px;
    background: var(--text-muted);
    border-radius: 50%;
    transition: transform var(--transition), background var(--transition);
  }

  .mx-toggle input:checked + .mx-toggle-track {
    background: rgba(232,201,126,0.2);
    border: 1px solid var(--accent);
  }

  .mx-toggle input:checked + .mx-toggle-track::after {
    transform: translateX(18px);
    background: var(--accent);
  }

  .mx-toggle input:focus-visible + .mx-toggle-track {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  /* ── Match list ── */
  .mx-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  /* ── Empty state ── */
  .mx-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 4rem 2rem;
    background: var(--surface);
    border: 1px dashed var(--border);
    border-radius: 12px;
    gap: 0.75rem;
  }

  .mx-empty-icon {
    font-size: 2.5rem;
    line-height: 1;
    opacity: 0.4;
  }

  .mx-empty-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.3rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    opacity: 0.7;
  }

  .mx-empty-text {
    font-size: 0.875rem;
    color: var(--text-muted);
    margin: 0;
    max-width: 300px;
    line-height: 1.6;
  }

  .mx-empty-link {
    display: inline-block;
    margin-top: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--accent);
    text-decoration: none;
    border-bottom: 1px solid rgba(232,201,126,0.3);
    padding-bottom: 1px;
    transition: border-color var(--transition), color var(--transition);
  }

  .mx-empty-link:hover {
    color: var(--accent-hover);
    border-color: var(--accent-hover);
  }

  .mx-empty-link:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
    border-radius: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .mx-toggle-track,
    .mx-toggle-track::after,
    .mx-filter-label,
    .mx-empty-link {
      transition: none;
    }
  }
`;

const Matches = () => {
    useEffect(() => {
    // This WILL run every time you navigate to the Matches page
    fetchMatches();
  }, []); // Empty array means "on mount" of THIS page
  const {isProfileComplete} =useProfile();
  const { matches, fetchMatches, showNearbyOnly, useAIMatches } = useMatches();
  if(!isProfileComplete) return <ProfileCompletePrompt/>;
  //if (loading || !matches) return <div className="matches-page">No matches found. Update your profile to find more matches</div>;

  const onNearbyChanged = async (cb) => {
    fetchMatches(cb.target.checked, useAIMatches);
  }

  const onAIMatchesChanged = async (cb) => {
    fetchMatches(showNearbyOnly, cb.target.checked);
  }

  




  return (
    <>
      <style>{styles}</style>
      <main className="mx-wrapper">
        <div className="mx-inner">

          {/* ── Header ── */}
          <div className="mx-header">
            <div className="mx-header-left">
              <p className="mx-eyebrow" aria-hidden="true">Gamers<span>Match</span></p>
              <h1 className="mx-heading">Your matches</h1>
            </div>

            {/* ── Nearby filter ── */}
            <div className="mx-filter">
              <label htmlFor="nearby-checkbox" className="mx-filter-label">
                Nearby only
              </label>
              <label className="mx-toggle">
                <input
                  type="checkbox"
                  id="nearby-checkbox"
                  checked={showNearbyOnly}
                  onChange={onNearbyChanged}
                  aria-label="Only show nearby matches"
                />
                <span className="mx-toggle-track" aria-hidden="true" />
              </label>
            </div>

            <div className="mx-filter">
              <label htmlFor="ai-matches-checkbox" className="mx-filter-label">
                AI matches
              </label>
              <label className="mx-toggle">
                <input
                  type="checkbox"
                  id="ai-matches-checkbox"
                  checked={useAIMatches}
                  onChange={onAIMatchesChanged}
                  aria-label="Use AI generated matches"
                />
                <span className="mx-toggle-track" aria-hidden="true" />
              </label>
            </div>
          </div>

          {/* ── Match list or empty state ── */}
          {matches && matches.length > 0 ? (
            <section className="mx-list" aria-label="Match results">
              {matches.map((match) => (
                <MatchItem key={match} id={match} />
              ))}
            </section>
          ) : (
            <div className="mx-empty" role="status" aria-live="polite">
              <span className="mx-empty-icon" aria-hidden="true">🎮</span>
              <h2 className="mx-empty-title">No matches yet</h2>
              <p className="mx-empty-text">
                Update your profile with more interests and preferences to help us find your people.
              </p>
              <a href="/profile" className="mx-empty-link">
                Go to your profile →
              </a>
            </div>
          )}

        </div>
      </main>
    </>
  );
}

export default Matches;
