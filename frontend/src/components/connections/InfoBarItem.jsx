import React, { useEffect, useState } from "react";
import Avatar from "../Avatar";
import Loading from "../Loading";
import axiosInstance from "../../services/axiosInstance";
import { LuX, LuMapPin, LuLanguages, LuGamepad2, LuSparkles } from "react-icons/lu";

const URL = process.env.REACT_APP_BACK_END_URL;

const styles = `
  /* ── Infobar item ── */
  .ib-item {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
  }

  .ib-username {
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    color: #f0ece4;
    margin: 0;
    cursor: pointer;
    transition: color 200ms ease;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ib-username:hover { color: #e8c97e; }

  /* ── Modal overlay ── */
  .ib-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.7);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 300;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    animation: ib-fade-in 150ms ease;
  }

  @keyframes ib-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .ib-modal {
    background: #1e1e1e;
    border: 1px solid #2e2e2e;
    border-radius: 14px;
    width: 100%;
    max-width: 420px;
    max-height: 88vh;
    overflow-y: auto;
    box-shadow: 0 24px 64px rgba(0,0,0,0.7);
    font-family: 'DM Sans', sans-serif;
    animation: ib-slide-up 200ms ease;
    display: flex;
    flex-direction: column;
  }

  @keyframes ib-slide-up {
    from { transform: translateY(12px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  .ib-modal::-webkit-scrollbar { width: 4px; }
  .ib-modal::-webkit-scrollbar-track { background: #1e1e1e; }
  .ib-modal::-webkit-scrollbar-thumb { background: #2e2e2e; border-radius: 999px; }

  /* Modal header */
  .ib-modal-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 2rem 1.75rem 1.5rem;
    border-bottom: 1px solid #2e2e2e;
    position: relative;
  }

  .ib-modal-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: transparent;
    border: 1px solid #2e2e2e;
    border-radius: 6px;
    color: #7a7670;
    cursor: pointer;
    transition: border-color 200ms ease, color 200ms ease;
  }

  .ib-modal-close:hover { border-color: #7a7670; color: #f0ece4; }
  .ib-modal-close:focus-visible { outline: 2px solid #e8c97e; outline-offset: 2px; }

  .ib-modal-username {
    font-family: 'DM Serif Display', serif;
    font-size: 1.5rem;
    font-weight: 400;
    color: #f0ece4;
    margin: 0;
    letter-spacing: -0.01em;
    text-align: center;
  }

  .ib-modal-bio {
    font-size: 0.9rem;
    font-style: italic;
    color: #7a7670;
    margin: 0;
    text-align: center;
    line-height: 1.55;
    max-width: 320px;
  }

  /* Modal body rows */
  .ib-modal-body { display: flex; flex-direction: column; }

  .ib-modal-row {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.9rem 1.75rem;
    border-bottom: 1px solid #2e2e2e;
  }

  .ib-modal-row:last-of-type { border-bottom: none; }

  .ib-row-icon { color: #e8c97e; flex-shrink: 0; margin-top: 2px; }

  .ib-row-label {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #7a7670;
    margin: 0 0 0.35rem 0;
    display: block;
  }

  .ib-row-value { font-size: 0.92rem; color: #c8c4bc; margin: 0; }

  .ib-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .ib-chip {
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    background: rgba(232,201,126,0.1);
    color: #e8c97e;
    border: 1px solid rgba(232,201,126,0.2);
    white-space: nowrap;
  }

  /* Modal footer */
  .ib-modal-footer {
    padding: 1.25rem 1.75rem;
    border-top: 1px solid #2e2e2e;
  }

  .ib-btn-close {
    width: 100%;
    background: transparent;
    border: 1px solid #2e2e2e;
    border-radius: 6px;
    color: #7a7670;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    padding: 0.65rem 1rem;
    transition: border-color 200ms ease, color 200ms ease;
  }

  .ib-btn-close:hover { border-color: #7a7670; color: #f0ece4; }
  .ib-btn-close:focus-visible { outline: 2px solid #e8c97e; outline-offset: 2px; }

  @media (prefers-reduced-motion: reduce) {
    .ib-overlay, .ib-modal { animation: none; }
    .ib-username, .ib-modal-close, .ib-btn-close { transition: none; }
  }
`;

const InfoBarItem = ({ id, online }) => {
  const [connectionData, setConnectionData] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  useEffect(() => {
    const fetchConnectionData = async () => {
      try {
        const bioResponse = await axiosInstance.get(`${URL}/users/${id}/bio`, { withCredentials: true });
        const profileResponse = await axiosInstance.get(`${URL}/users/${id}/profile`, { withCredentials: true });
        const response = Object.assign(bioResponse.data, profileResponse.data);
        setConnectionData(response);
      } catch (error) {
        if (error.response) {
          if (error.response.status === 401) throw new Error("Unauthorized");
          throw error.response.data;
        } else if (error.request) {
          console.error("Error request:", error.request);
          throw new Error("Network error");
        } else {
          console.error("Error:", error.message);
          throw new Error("Unexpected error");
        }
      }
    };
    fetchConnectionData();
  }, [id]);

  if (!connectionData) return <Loading />;

  const lookingFor = [
    connectionData.local  && "Local meetup",
    connectionData.online && "Online friend",
  ].filter(Boolean).join(" · ") || "—";

  return (
    <>
      <style>{styles}</style>

      {/* ── Infobar display ── */}
      <div className="ib-item">
        <Avatar src={connectionData.profile_pic} size={36} online={online} />
        <h2
          className="ib-username"
          onClick={handleOpenModal}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleOpenModal()}
          aria-haspopup="dialog"
          title={`View ${connectionData.username}'s profile`}
        >
          {connectionData.username}
        </h2>
      </div>

      {/* ── Profile modal ── */}
      {showModal && (
        <div
          className="ib-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${connectionData.username}'s profile`}
          onClick={(e) => e.target === e.currentTarget && handleCloseModal()}
        >
          <div className="ib-modal">

            <div className="ib-modal-header">
              <button
                className="ib-modal-close"
                onClick={handleCloseModal}
                aria-label="Close profile"
              >
                <LuX size={16} />
              </button>
              <Avatar src={connectionData.profile_pic} size={88} />
              <h2 className="ib-modal-username">{connectionData.username}</h2>
              {connectionData.aboutme && (
                <p className="ib-modal-bio">"{connectionData.aboutme}"</p>
              )}
            </div>

            <div className="ib-modal-body">
              <div className="ib-modal-row">
                <LuMapPin size={16} className="ib-row-icon" aria-hidden="true" />
                <div>
                  <span className="ib-row-label">City</span>
                  <p className="ib-row-value">{connectionData.city || "—"}</p>
                </div>
              </div>

              <div className="ib-modal-row">
                <LuLanguages size={16} className="ib-row-icon" aria-hidden="true" />
                <div>
                  <span className="ib-row-label">Languages</span>
                  <ul className="ib-chips" aria-label="Languages">
                    {connectionData.languages.split(',').map((lang) => (
                      <li key={lang.trim()} className="ib-chip">{lang.trim()}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="ib-modal-row">
                <LuGamepad2 size={16} className="ib-row-icon" aria-hidden="true" />
                <div>
                  <span className="ib-row-label">Looking for</span>
                  <p className="ib-row-value">{lookingFor}</p>
                </div>
              </div>

              <div className="ib-modal-row">
                <LuSparkles size={16} className="ib-row-icon" aria-hidden="true" />
                <div>
                  <span className="ib-row-label">Interests</span>
                  <ul className="ib-chips" aria-label="Interests">
                    {connectionData.interests.split(',').map((interest) => (
                      <li key={interest.trim()} className="ib-chip">{interest.trim()}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="ib-modal-footer">
              <button className="ib-btn-close" onClick={handleCloseModal}>
                Close
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default InfoBarItem;