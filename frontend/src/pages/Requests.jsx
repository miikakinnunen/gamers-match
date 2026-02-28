import React, { useEffect } from 'react';
import { useProfile } from '../components/profile/ProfileContext';
import ProfileCompletePrompt from '../components/ProfileComplePrompt';
import { useConnections } from '../components/connections/ConnectionContext';
import ConnectionRequestItem from '../components/connections/ConnectionRequestItem';
import Loading from '../components/Loading';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --border: #2e2e2e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --accent: #e8c97e;
  }

  .rq-wrapper {
    min-height: 100vh;
    background-color: var(--bg);
    background-image:
      radial-gradient(ellipse 50% 40% at 10% 15%, rgba(232,201,126,0.05) 0%, transparent 70%);
    font-family: 'DM Sans', sans-serif;
    color: var(--text-primary);
    padding: 3rem 1.5rem;
  }

  .rq-inner {
    max-width: 720px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  /* ── Header ── */
  .rq-header {
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--border);
  }

  .rq-eyebrow {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 0.5rem 0;
  }

  .rq-heading {
    font-family: 'DM Serif Display', serif;
    font-size: 2.1rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    line-height: 1.1;
    letter-spacing: -0.01em;
  }

  /* ── Request list ── */
  .rq-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  /* ── Empty state ── */
  .rq-empty {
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

  .rq-empty-icon {
    font-size: 2.5rem;
    line-height: 1;
    opacity: 0.35;
  }

  .rq-empty-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.3rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    opacity: 0.6;
  }

  .rq-empty-text {
    font-size: 0.875rem;
    color: var(--text-muted);
    margin: 0;
    max-width: 300px;
    line-height: 1.6;
  }
`;

const Requests = () => {
  const { isProfileComplete } = useProfile();
  const { requests, loading, fetchConnectionsAndRequests } = useConnections();

  useEffect(() => {
    if (!requests) fetchConnectionsAndRequests();
  }, [loading, fetchConnectionsAndRequests, requests]);

  if (!isProfileComplete) return <ProfileCompletePrompt />;
  if (loading) return <Loading />;

  return (
    <>
      <style>{styles}</style>
      <main className="rq-wrapper">
        <div className="rq-inner">

          <header className="rq-header">
            <p className="rq-eyebrow" aria-hidden="true">Gamers<span>Match</span></p>
            <h1 className="rq-heading">Incoming requests</h1>
          </header>

          {requests && requests.length > 0 ? (
            <section className="rq-list" aria-label="Connection requests">
              {requests.map((request) => (
                <ConnectionRequestItem key={request} id={request} />
              ))}
            </section>
          ) : (
            <div className="rq-empty" role="status">
              <span className="rq-empty-icon" aria-hidden="true">📬</span>
              <h2 className="rq-empty-title">No requests yet</h2>
              <p className="rq-empty-text">
                When someone sends you a connection request it will appear here.
              </p>
            </div>
          )}

        </div>
      </main>
    </>
  );
};

export default Requests;