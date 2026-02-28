import React, { useEffect, useState } from "react";
import Avatar from "../Avatar";
import Loading from "../Loading";
import axiosInstance from "../../services/axiosInstance";

const URL = process.env.REACT_APP_BACK_END_URL;

const styles = `
  /* ── Connection item ── */
  .ci-item {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.5rem 0.6rem;
    border-radius: 8px;
    cursor: pointer;
    transition: background 200ms ease;
    position: relative;
    min-width: 0;
  }

  .ci-item:hover { background: rgba(255,255,255,0.04); }

  .ci-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .ci-username {
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    font-weight: 500;
    color: #f0ece4;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* ── Unread badge dot ── */
  .ci-badge {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .ci-badge.unread {
    background: #e8c97e;
    box-shadow: 0 0 6px rgba(232,201,126,0.5);
  }

  .ci-badge.active {
    background: #6ecf95;
    box-shadow: 0 0 6px rgba(110,207,149,0.5);
  }

  /* Hide badge dot if neither state */
  .ci-badge:not(.unread):not(.active) {
    background: transparent;
  }

  @media (prefers-reduced-motion: reduce) {
    .ci-item { transition: none; }
  }
`;

const ConnectionItem = ({ id, badge, online }) => {
  const [connectionData, setConnectionData] = useState(null);

  useEffect(() => {
    const fetchConnectionData = async () => {
      try {
        const { data: response } = await axiosInstance.get(`${URL}/users/${id}`);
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

  // Extract the badge state from the class string passed in
  const isUnread = badge?.includes('unread');
  const isActive = badge?.includes('active');
  const badgeClass = `ci-badge${isActive ? ' active' : isUnread ? ' unread' : ''}`;

  return (
    <>
      <style>{styles}</style>
      <div className="ci-item">
        <Avatar src={connectionData.profile_pic} size={40} online={online} />
        <div className="ci-info">
          <h3 className="ci-username">{connectionData.username}</h3>
        </div>
        <div className={badgeClass} aria-hidden="true" />
      </div>
    </>
  );
};

export default ConnectionItem;