import React, { useEffect, useState } from "react";
import Avatar from "../Avatar";
import Loading from "../Loading";
import axiosInstance from "../../services/axiosInstance";
import connectionService from "../../services/connectionService";
import { useConnections } from "./ConnectionContext";
import { LuCheck, LuX, LuMapPin, LuLanguages, LuGamepad2, LuSparkles } from "react-icons/lu";

const URL = process.env.REACT_APP_BACK_END_URL;

const styles = `
  /* ── Request card ── */
  .ri-card {
    background: #1e1e1e;
    border: 1px solid #2e2e2e;
    border-radius: 10px;
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    font-family: 'DM Sans', sans-serif;
    transition: border-color 200ms ease, box-shadow 200ms ease;
  }

  .ri-card:hover {
    border-color: #3a3a3a;
    box-shadow: 0 4px 24px rgba(0,0,0,0.35);
  }

  .ri-avatar { flex-shrink: 0; }

  .ri-name {
    flex: 1;
    font-family: 'DM Serif Display', serif;
    font-size: 1.1rem;
    font-weight: 400;
    color: #f0ece4;
    margin: 0;
    cursor: pointer;
    transition: color 200ms ease;
    letter-spacing: -0.01em;
  }

  .ri-name:hover { color: #e8c97e; }

  .ri-actions {
    display: flex;
    gap: 0.5rem;
    flex-shrink: 0;
  }

  .ri-icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    cursor: pointer;
    transition: background 200ms ease, border-color 200ms ease;
  }

  .ri-icon-btn svg { display: block; flex-shrink: 0; }

  .ri-icon-btn:focus-visible { outline: 2px solid #e8c97e; outline-offset: 2px; }

  .ri-icon-btn.accept {
    color: #6ecf95;
    border-color: rgba(110,207,149,0.6);
    background: rgba(110,207,149,0.12);
  }
  .ri-icon-btn.accept:hover {
    background: rgba(110,207,149,0.25);
    border-color: #6ecf95;
  }

  .ri-icon-btn.dismiss {
    color: #f08080;
    border-color: rgba(240,128,128,0.6);
    background: rgba(240,128,128,0.12);
  }
  .ri-icon-btn.dismiss:hover {
    background: rgba(240,128,128,0.25);
    border-color: #f08080;
  }

  /* ── Modal overlay ── */
  .ri-overlay {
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
    animation: ri-fade-in 150ms ease;
  }

  @keyframes ri-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .ri-modal {
    background: #1e1e1e;
    border: 1px solid #2e2e2e;
    border-radius: 14px;
    width: 100%;
    max-width: 440px;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 24px 64px rgba(0,0,0,0.7);
    font-family: 'DM Sans', sans-serif;
    animation: ri-slide-up 200ms ease;
    display: flex;
    flex-direction: column;
  }

  @keyframes ri-slide-up {
    from { transform: translateY(12px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  .ri-modal::-webkit-scrollbar { width: 4px; }
  .ri-modal::-webkit-scrollbar-track { background: #1e1e1e; }
  .ri-modal::-webkit-scrollbar-thumb { background: #2e2e2e; border-radius: 999px; }

  .ri-modal-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 2rem 1.75rem 1.5rem;
    border-bottom: 1px solid #2e2e2e;
    position: relative;
  }

  .ri-modal-close {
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

  .ri-modal-close:hover { border-color: #7a7670; color: #f0ece4; }
  .ri-modal-close:focus-visible { outline: 2px solid #e8c97e; outline-offset: 2px; }

  .ri-modal-username {
    font-family: 'DM Serif Display', serif;
    font-size: 1.5rem;
    font-weight: 400;
    color: #f0ece4;
    margin: 0;
    letter-spacing: -0.01em;
    text-align: center;
  }

  .ri-modal-bio {
    font-size: 0.9rem;
    font-style: italic;
    color: #7a7670;
    margin: 0;
    text-align: center;
    line-height: 1.55;
    max-width: 320px;
  }

  .ri-modal-body { display: flex; flex-direction: column; }

  .ri-modal-row {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 0.9rem 1.75rem;
    border-bottom: 1px solid #2e2e2e;
  }

  .ri-modal-row:last-of-type { border-bottom: none; }

  .ri-row-icon { color: #e8c97e; flex-shrink: 0; margin-top: 2px; }

  .ri-row-label {
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #7a7670;
    margin: 0 0 0.35rem 0;
    display: block;
  }

  .ri-row-value { font-size: 0.92rem; color: #c8c4bc; margin: 0; }

  .ri-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .ri-chip {
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    background: rgba(232,201,126,0.1);
    color: #e8c97e;
    border: 1px solid rgba(232,201,126,0.2);
    white-space: nowrap;
  }

  .ri-modal-footer {
    display: flex;
    gap: 0.75rem;
    padding: 1.25rem 1.75rem;
    border-top: 1px solid #2e2e2e;
  }

  .ri-btn {
    flex: 1;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    padding: 0.65rem 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    transition: background 200ms ease, box-shadow 200ms ease, transform 200ms ease;
  }

  .ri-btn svg { display: block; }
  .ri-btn:active { transform: translateY(1px); }
  .ri-btn:focus-visible { outline: 2px solid #e8c97e; outline-offset: 2px; }

  .ri-btn-accept {
    background: rgba(110,207,149,0.2);
    color: #8eedb5;
    border: 1px solid rgba(110,207,149,0.45);
  }
  .ri-btn-accept:hover {
    background: rgba(110,207,149,0.32);
    border-color: #6ecf95;
    color: #b6f5d0;
    box-shadow: 0 4px 16px rgba(110,207,149,0.2);
  }

  .ri-btn-dismiss {
    background: rgba(240,128,128,0.2);
    color: #f5a0a0;
    border: 1px solid rgba(240,128,128,0.45);
  }
  .ri-btn-dismiss:hover {
    background: rgba(240,128,128,0.32);
    border-color: #f08080;
    color: #ffc0c0;
  }

  @media (prefers-reduced-motion: reduce) {
    .ri-overlay, .ri-modal { animation: none; }
    .ri-card, .ri-name, .ri-icon-btn, .ri-modal-close, .ri-btn { transition: none; }
  }
`;

const ConnectionRequestItem = ({ id }) => {
  const [requestData, setRequestData] = useState(null);
  const { fetchConnectionsAndRequests } = useConnections();
  const [showModal, setShowModal] = useState(false);

  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  useEffect(() => {
    const fetchRequestData = async () => {
      try {
        const bioResponse = await axiosInstance.get(`${URL}/users/${id}/bio`, { withCredentials: true });
        const profileResponse = await axiosInstance.get(`${URL}/users/${id}/profile`, { withCredentials: true });
        const response = Object.assign(bioResponse.data, profileResponse.data);
        setRequestData(response);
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
    fetchRequestData();
  }, [id]);

  const handleAcceptConnReq = async (e) => {
    e.preventDefault();
    try {
      await connectionService.acceptConnectionRequest(id);
      await fetchConnectionsAndRequests();
      //alert('Connection added');
    } catch (error) {
      alert(error);
    }
  };

  const handleRemoveConnReq = async (e) => {
    e.preventDefault();
    try {
      await connectionService.dismissConnectionRequest(id);
      await fetchConnectionsAndRequests();
      //alert('Dismissed');
    } catch (error) {
      alert(error);
    }
  };

  if (!requestData) return <Loading />;

  const lookingFor = [
    requestData.local  && "Local meetup",
    requestData.online && "Online friend",
  ].filter(Boolean).join(" · ") || "—";

  return (
    <>
      <style>{styles}</style>

      {/* ── Request card ── */}
      <article className="ri-card">
        <div className="ri-avatar">
          <Avatar src={requestData.profile_pic} size={48} />
        </div>

        <h3
          className="ri-name"
          onClick={handleOpenModal}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleOpenModal()}
          aria-haspopup="dialog"
        >
          {requestData.username}
        </h3>

        <div className="ri-actions">
          <button
            className="ri-icon-btn accept"
            onClick={handleAcceptConnReq}
            aria-label={`Accept connection request from ${requestData.username}`}
            title="Accept request"
          >
            <LuCheck size={20} strokeWidth={2.5} />
          </button>
          <button
            className="ri-icon-btn dismiss"
            onClick={handleRemoveConnReq}
            aria-label={`Dismiss connection request from ${requestData.username}`}
            title="Dismiss request"
          >
            <LuX size={20} strokeWidth={2.5} />
          </button>
        </div>
      </article>

      {/* ── Profile modal ── */}
      {showModal && (
        <div
          className="ri-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`${requestData.username}'s profile`}
          onClick={(e) => e.target === e.currentTarget && handleCloseModal()}
        >
          <div className="ri-modal">

            <div className="ri-modal-header">
              <button
                className="ri-modal-close"
                onClick={handleCloseModal}
                aria-label="Close profile"
              >
                <LuX size={16} />
              </button>
              <Avatar src={requestData.profile_pic} size={88} />
              <h2 className="ri-modal-username">{requestData.username}</h2>
              {requestData.aboutme && (
                <p className="ri-modal-bio">"{requestData.aboutme}"</p>
              )}
            </div>

            <div className="ri-modal-body">
              <div className="ri-modal-row">
                <LuMapPin size={16} className="ri-row-icon" aria-hidden="true" />
                <div>
                  <span className="ri-row-label">City</span>
                  <p className="ri-row-value">{requestData.city || "—"}</p>
                </div>
              </div>

              <div className="ri-modal-row">
                <LuLanguages size={16} className="ri-row-icon" aria-hidden="true" />
                <div>
                  <span className="ri-row-label">Languages</span>
                  <ul className="ri-chips" aria-label="Languages">
                    {requestData.languages.split(',').map((lang) => (
                      <li key={lang.trim()} className="ri-chip">{lang.trim()}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="ri-modal-row">
                <LuGamepad2 size={16} className="ri-row-icon" aria-hidden="true" />
                <div>
                  <span className="ri-row-label">Looking for</span>
                  <p className="ri-row-value">{lookingFor}</p>
                </div>
              </div>

              <div className="ri-modal-row">
                <LuSparkles size={16} className="ri-row-icon" aria-hidden="true" />
                <div>
                  <span className="ri-row-label">Interests</span>
                  <ul className="ri-chips" aria-label="Interests">
                    {requestData.interests.split(',').map((interest) => (
                      <li key={interest.trim()} className="ri-chip">{interest.trim()}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="ri-modal-footer">
              <button className="ri-btn ri-btn-accept" onClick={handleAcceptConnReq}>
                <LuCheck size={15} aria-hidden="true" />
                Accept
              </button>
              <button className="ri-btn ri-btn-dismiss" onClick={handleRemoveConnReq}>
                <LuX size={15} aria-hidden="true" />
                Dismiss
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default ConnectionRequestItem;