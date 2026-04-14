import React, { useEffect, useState } from "react";
import Avatar from "../Avatar";
import Loading from "../Loading";
import axiosInstance from "../../services/axiosInstance";
import connectionService from "../../services/connectionService";
import matchService from "../../services/matchService";
import { LuX, LuMapPin, LuLanguages, LuGamepad2, LuSparkles, LuCheck } from "react-icons/lu";
import { useMatches } from "./MatchesContext";

const URL = process.env.REACT_APP_BACK_END_URL;

// ── Styles at module scope (never inside the component) ──
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500&display=swap');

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
    --green: #6ecf95;
    --green-bg: rgba(110,207,149,0.1);
    --green-border: rgba(110,207,149,0.2);
    --red: #f08080;
    --red-bg: rgba(240,128,128,0.1);
    --red-border: rgba(240,128,128,0.2);
    --radius: 6px;
    --transition: 200ms ease;
  }

  .mi-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    font-family: 'DM Sans', sans-serif;
    transition: border-color var(--transition), box-shadow var(--transition);
  }

  .mi-card:hover {
    border-color: #3a3a3a;
    box-shadow: 0 4px 24px rgba(0,0,0,0.35);
  }

  .mi-avatar { flex-shrink: 0; }

  .mi-name {
    flex: 1;
    font-family: 'DM Serif Display', serif;
    font-size: 1.1rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    cursor: pointer;
    transition: color var(--transition);
    letter-spacing: -0.01em;
  }

  .mi-name:hover { color: var(--accent); }

  .mi-actions {
    display: flex;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  .mi-icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border: 1px solid transparent;
    border-radius: var(--radius);
    background: transparent;
    cursor: pointer;
    color: inherit;
    transition: background var(--transition), border-color var(--transition), color var(--transition);
  }

  .mi-icon-btn svg {
    display: block;
    flex-shrink: 0;
  }

  .mi-icon-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .mi-icon-btn.green { color: #6ecf95; border-color: rgba(110,207,149,0.6); background: rgba(110,207,149,0.12); }
  .mi-icon-btn.green:hover { background: rgba(110,207,149,0.25); border-color: #6ecf95; color: #9dffc0; }
  .mi-icon-btn.red { color: #f08080; border-color: rgba(240,128,128,0.6); background: rgba(240,128,128,0.12); }
  .mi-icon-btn.red:hover { background: rgba(240,128,128,0.25); border-color: #f08080; color: #ffaaaa; }

  .mi-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.7);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    animation: mi-fade-in 150ms ease;
  }

  @keyframes mi-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .mi-modal {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    width: 100%;
    max-width: 440px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 24px 64px rgba(0,0,0,0.7);
    font-family: 'DM Sans', sans-serif;
    animation: mi-slide-up 200ms ease;
    display: flex;
    flex-direction: column;
  }

  @keyframes mi-slide-up {
    from { transform: translateY(12px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  .mi-modal::-webkit-scrollbar { width: 4px; }
  .mi-modal::-webkit-scrollbar-track { background: var(--surface); }
  .mi-modal::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }

  .mi-modal-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 2rem 1.75rem 1.5rem;
    border-bottom: 1px solid var(--border);
    position: relative;
  }

  .mi-modal-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: rgba(240,128,128,0.12);
    border: 1px solid rgba(240,128,128,0.5);
    border-radius: var(--radius);
    color: #f08080;
    cursor: pointer;
    transition: border-color var(--transition), color var(--transition), background var(--transition);
  }

  .mi-modal-close svg { display: block; flex-shrink: 0; color: #f08080; }

  .mi-modal-close:hover {
    background: rgba(240,128,128,0.25);
    border-color: #f08080;
    color: #ffaaaa;
  }
  .mi-modal-close:hover svg { color: #ffaaaa; }
  .mi-modal-close:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  .mi-modal-username {
    font-family: 'DM Serif Display', serif;
    font-size: 1.5rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    letter-spacing: -0.01em;
    text-align: center;
  }

  .mi-modal-bio {
    font-size: 0.9rem;
    font-style: italic;
    color: var(--text-muted);
    margin: 0;
    text-align: center;
    line-height: 1.55;
    max-width: 320px;
  }

  .mi-modal-body { display: flex; flex-direction: column; }

  .mi-modal-row {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.9rem 1.75rem;
    border-bottom: 1px solid var(--border);
  }

  .mi-modal-row:last-of-type { border-bottom: none; }

  .mi-row-icon { color: var(--accent); flex-shrink: 0; margin-top: 2px; }

  .mi-row-label {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin: 0 0 0.35rem 0;
    display: block;
  }

  .mi-row-value { font-size: 0.92rem; color: var(--text-value); margin: 0; }

  .mi-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .mi-chip {
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    background: rgba(232,201,126,0.1);
    color: var(--accent);
    border: 1px solid rgba(232,201,126,0.2);
    white-space: nowrap;
  }

  .mi-modal-footer {
    display: flex;
    gap: 0.75rem;
    padding: 1.25rem 1.75rem;
    border-top: 1px solid var(--border);
    flex-wrap: wrap;
  }

  .mi-btn {
    flex: 1;
    min-width: 120px;
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    letter-spacing: 0.03em;
    padding: 0.65rem 1rem;
    transition: background var(--transition), box-shadow var(--transition), transform var(--transition);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
  }

  .mi-btn svg {
    display: block;
    flex-shrink: 0;
  }

  .mi-btn:active { transform: translateY(1px); }
  .mi-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  .mi-btn-connect {
    background: rgba(110,207,149,0.2);
    color: #8eedb5;
    border: 1px solid rgba(110,207,149,0.45);
  }
  .mi-btn-connect:hover {
    background: rgba(110,207,149,0.32);
    border-color: #6ecf95;
    color: #b6f5d0;
    box-shadow: 0 4px 16px rgba(110,207,149,0.2);
  }

  .mi-btn-dismiss {
    background: rgba(240,128,128,0.2);
    color: #f5a0a0;
    border: 1px solid rgba(240,128,128,0.45);
  }
  .mi-btn-dismiss:hover {
    background: rgba(240,128,128,0.32);
    border-color: #f08080;
    color: #ffc0c0;
  }

  @media (prefers-reduced-motion: reduce) {
    .mi-overlay, .mi-modal { animation: none; }
    .mi-card, .mi-name, .mi-icon-btn, .mi-modal-close, .mi-btn { transition: none; }
  }
`;

const MatchItem = ({ id }) => {
  const [matchData, setMatchData] = useState(null);
  const { fetchMatches, matchDataVersion } = useMatches();
  const [showModal, setShowModal] = useState(false);

  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  useEffect(() => {
    let isMounted = true;

    const fetchMatchData = async () => {
      setMatchData(null);
      setShowModal(false);

      try {
        const [bioResponse, profileResponse] = await Promise.all([
          axiosInstance.get(`${URL}/users/${id}/bio`, { withCredentials: true }),
          axiosInstance.get(`${URL}/users/${id}/profile`, { withCredentials: true }),
        ]);
        const response = {
          ...bioResponse.data,
          ...profileResponse.data,
        };
        if (isMounted) {
          setMatchData(response);
        }
      } catch (error) {
        if (error.response) {
          if (error.response.status === 401) {
            throw new Error("Unauthorized");
          }
          throw new Error(error.response.data?.message || "Request failed");
        }
      }
    };

    fetchMatchData();

    return () => {
      isMounted = false;
    };
  }, [id, matchDataVersion]);

  const handleSendConnReq = async (e) => {
    e.preventDefault();
    try {
      await connectionService.sendConnectionRequest(id);
      fetchMatches();
      alert('Request sent');
    } catch (error) {
      alert(error);
    }
  };

  const handleDismissMatch = async (e) => {
    e.preventDefault();
    try {
      await matchService.dismissMatch(id);
      fetchMatches();
      alert('Dismissed');
    } catch (error) {
      alert(error);
    }
  };

  // Early return AFTER all hooks
  if (!matchData) return <Loading />;

  // lookingFor computed AFTER matchData is confirmed non-null
  const lookingFor = [
    matchData.local  && "Local meetup",
    matchData.online && "Online friend",
  ].filter(Boolean).join(" · ") || "—";

  return (
    <>
      <style>{styles}</style>

      <article className="mi-card">
        <div className="mi-avatar">
          <Avatar src={matchData.profile_pic} size={48} />
        </div>

        <h3
          className="mi-name"
          onClick={handleOpenModal}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleOpenModal()}
          aria-haspopup="dialog"
        >
          {matchData.username}
        </h3>

        <div className="mi-actions">
          <button
            className="mi-icon-btn green"
            onClick={handleSendConnReq}
            aria-label={`Send connection request to ${matchData.username}`}
            title="Send connection request"
          >
            <LuCheck size={20} strokeWidth={2.5} />
          </button>
          <button
            className="mi-icon-btn red"
            onClick={handleDismissMatch}
            aria-label={`Dismiss ${matchData.username}`}
            title="Dismiss match"
          >
            <LuX size={20} strokeWidth={2.5} />
          </button>
        </div>
      </article>

      {showModal && (
        <div
          className="mi-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${matchData.username}'s profile`}
          onClick={(e) => e.target === e.currentTarget && handleCloseModal()}
        >
          <div className="mi-modal">

            <div className="mi-modal-header">
              <button
                className="mi-modal-close"
                onClick={handleCloseModal}
                aria-label="Close profile"
              >
                <LuX size={16} />
              </button>
              <Avatar src={matchData.profile_pic} size={88} />
              <h2 className="mi-modal-username">{matchData.username}</h2>
              {matchData.aboutme && (
                <p className="mi-modal-bio">"{matchData.aboutme}"</p>
              )}
            </div>

            <div className="mi-modal-body">
              <div className="mi-modal-row">
                <LuMapPin size={16} className="mi-row-icon" aria-hidden="true" />
                <div>
                  <span className="mi-row-label">City</span>
                  <p className="mi-row-value">{matchData.city || "—"}</p>
                </div>
              </div>

              <div className="mi-modal-row">
                <LuLanguages size={16} className="mi-row-icon" aria-hidden="true" />
                <div>
                  <span className="mi-row-label">Languages</span>
                  <ul className="mi-chips" aria-label="Languages">
                    {matchData.languages.split(',').map((lang) => (
                      <li key={lang.trim()} className="mi-chip">{lang.trim()}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mi-modal-row">
                <LuGamepad2 size={16} className="mi-row-icon" aria-hidden="true" />
                <div>
                  <span className="mi-row-label">Looking for</span>
                  <p className="mi-row-value">{lookingFor}</p>
                </div>
              </div>

              <div className="mi-modal-row">
                <LuSparkles size={16} className="mi-row-icon" aria-hidden="true" />
                <div>
                  <span className="mi-row-label">Interests</span>
                  <ul className="mi-chips" aria-label="Interests">
                    {matchData.interests.split(',').map((interest) => (
                      <li key={interest.trim()} className="mi-chip">{interest.trim()}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mi-modal-footer">
              <button className="mi-btn mi-btn-connect" onClick={handleSendConnReq}>
                <LuCheck size={16} aria-hidden="true" />
                Connect
              </button>
              <button className="mi-btn mi-btn-dismiss" onClick={handleDismissMatch}>
                <LuX size={16} aria-hidden="true" />
                Dismiss
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default MatchItem;
