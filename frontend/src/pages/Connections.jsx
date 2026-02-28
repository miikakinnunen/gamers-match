import React, { useEffect, useState, useRef } from 'react';
import { useConnections } from '../components/connections/ConnectionContext';
import Loading from '../components/Loading';
import ConnectionItem from '../components/connections/ConnectionItem';
import chatService from '../../src/services/chatService';
import InfoBarItem from '../components/connections/InfoBarItem';
import { LuSendHorizonal, LuUserX, LuX, LuMessageSquare } from "react-icons/lu";
import { useProfile } from '../components/profile/ProfileContext';
import ProfileCompletePrompt from '../components/ProfileComplePrompt';
import connectionService from '../services/connectionService';

// ── Styles at module scope ──
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@400;500&display=swap');

  :root {
    --bg: #141414;
    --surface: #1e1e1e;
    --surface-raised: #242424;
    --border: #2e2e2e;
    --border-focus: #e8c97e;
    --text-primary: #f0ece4;
    --text-muted: #7a7670;
    --text-value: #c8c4bc;
    --accent: #e8c97e;
    --accent-hover: #f2d98c;
    --red: #f08080;
    --red-bg: rgba(240,128,128,0.1);
    --red-border: rgba(240,128,128,0.45);
    --radius: 6px;
    --sidebar-w: 280px;
    --infobar-h: 60px;
    --inputbar-h: 64px;
    --transition: 200ms ease;
  }

  .cx-root {
    height: calc(100vh - 60px);
    background: var(--bg);
    display: flex;
    justify-content: center;
    align-items: stretch;
  }

  .cx-page {
    display: flex;
    height: 100%;
    width: 100%;
    max-width: 1400px;
    background: var(--bg);
    font-family: 'DM Sans', sans-serif;
    color: var(--text-primary);
    overflow: hidden;
    border-left: 1px solid var(--border);
    border-right: 1px solid var(--border);
  }

  .cx-sidebar {
    width: var(--sidebar-w);
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    border-right: 1px solid var(--border);
    background: var(--surface);
  }

  .cx-sidebar-header {
    padding: 1.25rem 1.25rem 1rem;
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .cx-sidebar-eyebrow {
    font-size: 0.65rem;
    font-weight: 500;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 0.3rem 0;
  }

  .cx-sidebar-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.35rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
    letter-spacing: -0.01em;
  }

  .cx-conn-list {
    list-style: none;
    margin: 0;
    padding: 0.5rem 0;
    overflow-y: auto;
    flex: 1;
  }

  .cx-conn-list::-webkit-scrollbar { width: 3px; }
  .cx-conn-list::-webkit-scrollbar-track { background: transparent; }
  .cx-conn-list::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }

  .cx-conn-item {
    padding: 0.1rem 0.75rem;
    cursor: pointer;
  }

  .cx-conn-item > * {
    border-radius: 8px;
    padding: 0.6rem 0.5rem;
    transition: background var(--transition);
  }

  .cx-conn-item:hover > * { background: rgba(255,255,255,0.04); }
  .cx-conn-item.cx-selected > * { background: rgba(232,201,126,0.08); }

  .cx-conn-empty {
    padding: 2rem 1.25rem;
    font-size: 0.875rem;
    color: var(--text-muted);
    text-align: center;
  }

  .badge { position: relative; }

  .badge.unread::after {
    content: '';
    position: absolute;
    top: 6px;
    right: 6px;
    width: 8px;
    height: 8px;
    background: var(--accent);
    border-radius: 50%;
    border: 2px solid var(--surface);
  }

  .cx-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    background: var(--bg);
  }

  .cx-infobar {
    height: var(--infobar-h);
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0 1.25rem;
    border-bottom: 1px solid var(--border);
    background: var(--surface);
    flex-shrink: 0;
  }

  .cx-infobar-content {
    flex: 1;
    min-width: 0;
  }

  .cx-typing {
    font-size: 0.75rem;
    color: var(--accent);
    font-style: italic;
    animation: cx-pulse 1.2s ease-in-out infinite;
  }

  @keyframes cx-pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.4; }
  }

  .cx-remove-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    background: rgba(240,128,128,0.12);
    border: 1px solid rgba(240,128,128,0.6);
    border-radius: var(--radius);
    color: #f08080;
    cursor: pointer;
    flex-shrink: 0;
    transition: background var(--transition), border-color var(--transition);
  }

  .cx-remove-btn svg { display: block; flex-shrink: 0; color: #f08080; }
  .cx-remove-btn:hover { background: rgba(240,128,128,0.25); border-color: #f08080; color: #ffaaaa; }
  .cx-remove-btn:hover svg { color: #ffaaaa; }
  .cx-remove-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  .cx-messages {
    flex: 1;
    overflow-y: auto;
    padding: 1.25rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-width: 1200px;
    width: 100%;
    margin: 0 auto;
    align-self: center;
  }

  .cx-messages::-webkit-scrollbar { width: 3px; }
  .cx-messages::-webkit-scrollbar-track { background: transparent; }
  .cx-messages::-webkit-scrollbar-thumb { background: var(--border); border-radius: 999px; }

  .cx-bubble {
    display: flex;
    flex-direction: column;
    max-width: 50%;
    gap: 0.25rem;
  }

  /* Visually hidden but readable by screen readers */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0,0,0,0);
    white-space: nowrap;
    border: 0;
  }

  .cx-bubble.received { align-self: flex-start; align-items: flex-start; }
  .cx-bubble.sent { align-self: flex-end; align-items: flex-end; }

  .cx-bubble-body {
    padding: 0.6rem 0.9rem;
    border-radius: 14px;
    font-size: 0.92rem;
    line-height: 1.5;
    word-break: break-word;
  }

  .cx-bubble.received .cx-bubble-body {
    background: var(--surface-raised);
    color: var(--text-primary);
    border-bottom-left-radius: 4px;
  }

  .cx-bubble.sent .cx-bubble-body {
    background: rgba(232,201,126,0.15);
    color: var(--text-primary);
    border: 1px solid rgba(232,201,126,0.2);
    border-bottom-right-radius: 4px;
  }

  .cx-bubble-body p { margin: 0; }

  .cx-timestamp {
    font-size: 0.68rem;
    color: var(--text-muted);
    padding: 0 0.25rem;
  }

  .cx-no-messages {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    color: var(--text-muted);
    font-size: 0.875rem;
  }

  .cx-no-messages-icon { font-size: 2rem; opacity: 0.2; }

  .cx-input-bar {
    height: var(--inputbar-h);
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0 1.25rem;
    border-top: 1px solid var(--border);
    background: var(--surface);
    flex-shrink: 0;
  }

  .cx-input {
    flex: 1;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 999px;
    color: var(--text-primary);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.92rem;
    padding: 0.6rem 1.1rem;
    outline: none;
    transition: border-color var(--transition), box-shadow var(--transition);
  }

  .cx-input::placeholder { color: var(--text-muted); opacity: 0.6; }
  .cx-input:focus { border-color: var(--border-focus); box-shadow: 0 0 0 3px rgba(232,201,126,0.1); }
  .cx-input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  .cx-send-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    background: var(--accent);
    border: none;
    border-radius: 50%;
    color: #141414;
    cursor: pointer;
    flex-shrink: 0;
    transition: background var(--transition), transform var(--transition), box-shadow var(--transition);
  }

  .cx-send-btn svg { display: block; flex-shrink: 0; color: #141414; }
  .cx-send-btn:hover { background: var(--accent-hover); box-shadow: 0 4px 16px rgba(232,201,126,0.3); }
  .cx-send-btn:active { transform: scale(0.92); }
  .cx-send-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  .cx-send-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }

  .cx-empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    color: var(--text-muted);
  }

  .cx-empty-icon { font-size: 2.5rem; opacity: 0.15; }
  .cx-empty-label { font-size: 0.9rem; color: var(--text-muted); }

  .cx-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.7);
    backdrop-filter: blur(4px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    animation: cx-fade-in 150ms ease;
  }

  @keyframes cx-fade-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .cx-modal {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    width: 100%;
    max-width: 360px;
    padding: 2rem;
    box-shadow: 0 24px 64px rgba(0,0,0,0.7);
    display: flex;
    flex-direction: column;
    gap: 1rem;
    animation: cx-slide-up 200ms ease;
  }

  @keyframes cx-slide-up {
    from { transform: translateY(10px); opacity: 0; }
    to   { transform: translateY(0);    opacity: 1; }
  }

  .cx-modal-title {
    font-family: 'DM Serif Display', serif;
    font-size: 1.3rem;
    font-weight: 400;
    color: var(--text-primary);
    margin: 0;
  }

  .cx-modal-body { font-size: 0.9rem; color: var(--text-muted); margin: 0; line-height: 1.5; }
  .cx-modal-actions { display: flex; gap: 0.75rem; margin-top: 0.25rem; }

  .cx-modal-btn {
    flex: 1;
    border: none;
    border-radius: var(--radius);
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.875rem;
    font-weight: 500;
    padding: 0.65rem 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    transition: background var(--transition), box-shadow var(--transition);
  }

  .cx-modal-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .cx-modal-btn-confirm { background: var(--red-bg); color: var(--red); border: 1px solid var(--red-border); }
  .cx-modal-btn-confirm:hover { background: rgba(240,128,128,0.2); border-color: var(--red); }
  .cx-modal-btn-cancel { background: transparent; color: var(--text-muted); border: 1px solid var(--border); }
  .cx-modal-btn-cancel:hover { border-color: var(--text-muted); color: var(--text-primary); }

  @media (max-width: 600px) {
    :root { --sidebar-w: 72px; }
    .cx-sidebar-header { padding: 1rem 0.75rem; }
    .cx-sidebar-eyebrow, .cx-sidebar-title { display: none; }
    .cx-conn-item { padding: 0.1rem 0.4rem; }
  }

  @media (prefers-reduced-motion: reduce) {
    .cx-overlay, .cx-modal { animation: none; }
    .cx-typing { animation: none; }
    .cx-remove-btn, .cx-send-btn, .cx-input { transition: none; }
  }
`;

const Connections = () => {
  const { isProfileComplete } = useProfile();
  const { connections, chats, setChats, currentUserID, loading, fetchConnectionsAndRequests, hasFetchedConnections } = useConnections();
  const [selectedConnection, setSelectedConnection] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const messagesEndRef = useRef(null);
  const wsURL = process.env.REACT_APP_WEBSOCKET_URL;
  const selectedConnectionRef = useRef(null);
  const [showModal, setShowModal] = useState(false);
  const handleOpenModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);
  const [loadingOlderMessages, setLoadingOlderMessages] = useState(false);
  const [scrollLock, setScrollLock] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [chatLoaded, setChatLoaded] = useState(false);
  const [chatAnnouncement, setChatAnnouncement] = useState('');
  const ws = useRef(null);
  const typingTimeout = useRef(null);

  const handleScroll = async (e) => {
    const scrollTop = e.target.scrollTop;
    if (scrollTop === 0 && !loadingOlderMessages) {
      setLoadingOlderMessages(true);
      await loadOlderMessages();
      setLoadingOlderMessages(false);
    }
  };

  const loadOlderMessages = async () => {
    if (!selectedConnection) return;
    const messageList = document.querySelector('.cx-messages');
    const currentScrollHeight = messageList.scrollHeight;
    const currentScrollTop = messageList.scrollTop;
    const currentMessagesLength = chats[selectedConnection]?.length || 0;
    try {
      const olderMessages = await chatService.loadOlderMessages(selectedConnection, currentMessagesLength);
      if (!olderMessages) return;
      setScrollLock(true);
      setChats((prevChats) => {
        const updatedChats = { ...prevChats };
        if (updatedChats[selectedConnection]) {
          updatedChats[selectedConnection] = [...olderMessages, ...updatedChats[selectedConnection]];
        } else {
          updatedChats[selectedConnection] = olderMessages;
        }
        return updatedChats;
      });
      setTimeout(() => {
        const newScrollHeight = messageList.scrollHeight;
        const heightDifference = newScrollHeight - currentScrollHeight;
        messageList.scrollTop = currentScrollTop + heightDifference;
        setScrollLock(false);
      }, 0);
    } catch (err) {
      console.error('Error loading older messages:', err);
    }
  };

  const hasUnreadMessages = (connectionID) => {
    if (!connectionID) return false;
    const userChats = chats[connectionID];
    if (!userChats) return false;
    return userChats.some(chat => chat.receiver === currentUserID && !chat.is_read);
  };

  const handleConnectionClick = (connectionID) => {
    setScrollLock(false);
    setSelectedConnection(connectionID);
    selectedConnectionRef.current = connectionID;
    chatService.markAsSeen(connectionID);
    setChats((prevChats) => {
      const updatedChats = { ...prevChats };
      if (updatedChats[connectionID]) {
        updatedChats[connectionID] = updatedChats[connectionID].map(chat => ({
          ...chat,
          is_read: chat.receiver === currentUserID ? true : chat.is_read,
        }));
      }
      return updatedChats;
    });
  };

  const sendMessage = () => {
    if (socket && newMessage.trim()) {
      const messageData = {
        receiver: selectedConnection,
        message: newMessage,
        timestamp: new Date().toISOString(),
      };
      socket.send(JSON.stringify(messageData));
      setNewMessage('');
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    if (ws.current) {
      ws.current.send(JSON.stringify({
        receiver: selectedConnection,
        typing: e.target.value !== '',
      }));
    }
  };

  const handleRemoveConnection = async (e) => {
    e.preventDefault();
    try {
      await connectionService.removeConnection(selectedConnection);
      alert('Connection removed');
      fetchConnectionsAndRequests();
      setShowModal(false);
    } catch (error) {
      alert(error);
    }
  };

  // Builds a one-time screen reader announcement when the user switches conversations.
  // Reads a summary (total + unread count) and the last 4 messages.
  // Intentionally excludes `chats` from deps so it never re-fires on new messages.
  useEffect(() => {
    if (!selectedConnection) {
      setChatLoaded(false);
      setChatAnnouncement('');
      return;
    }

    const msgs = chats?.[selectedConnection];

    if (!msgs || msgs.length === 0) {
      setChatAnnouncement('No messages yet.');
      setTimeout(() => setChatLoaded(true), 100);
      return;
    }

    const unreadCount = msgs.filter(
      m => m.sender === selectedConnection && !m.is_read
    ).length;

    const summary = unreadCount > 0
      ? `${msgs.length} messages, ${unreadCount} unread.`
      : `${msgs.length} messages.`;

    const preview = msgs.slice(-4).map(m => {
      const sender = m.sender === selectedConnection ? 'Them' : 'You';
      return `${sender}: ${m.message}`;
    }).join('. ');

    setChatAnnouncement(`${summary} Recent messages: ${preview}`);
    setTimeout(() => setChatLoaded(true), 100);

  }, [selectedConnection]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    ws.current = new WebSocket(`${wsURL}/chat`);
    setSocket(ws.current);
    ws.current.onopen = () => {};
    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.typing !== undefined) {
        setIsTyping(message.typing);
        clearTimeout(typingTimeout);
        typingTimeout.current = setTimeout(() => setIsTyping(false), 2000);
      }
      if (message.online !== undefined) {
        setOnlineUsers(message.users);
      }
      if (!message.typing && !message.online) {
        setChats((prevChats) => {
          const senderID = message.sender;
          const receiverID = message.receiver;
          const updatedChats = { ...prevChats };
          const isDuplicate = updatedChats[senderID]?.some(chat => chat.timestamp === message.timestamp);
          if (senderID === currentUserID) {
            if (!updatedChats[receiverID]) updatedChats[receiverID] = [];
            updatedChats[receiverID].push(message);
            return updatedChats;
          }
          if (!isDuplicate) {
            if (!updatedChats[senderID]) updatedChats[senderID] = [];
            if (senderID === selectedConnectionRef.current) {
              message.is_read = true;
              chatService.markAsSeen(selectedConnectionRef.current);
            }
            updatedChats[senderID].push(message);
            setIsTyping(false);
          }
          return updatedChats;
        });
      }
    };
    return () => ws.current.close();
  }, []);

  useEffect(() => {
    if (!hasFetchedConnections) fetchConnectionsAndRequests();
  }, [fetchConnectionsAndRequests, hasFetchedConnections]);

  useEffect(() => {
    if (!scrollLock) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, selectedConnection]);

  const messages = selectedConnection && chats && chats[selectedConnection]
    ? chats[selectedConnection]
    : [];

  const [sortedConnections, setSortedConnections] = useState([]);

  useEffect(() => {
    if (!connections || !chats) return;
    const orderedConnections = [...connections].sort((a, b) => {
      const lastMessageA = chats[a]?.length > 0 ? new Date(chats[a][chats[a].length - 1].timestamp).getTime() : 0;
      const lastMessageB = chats[b]?.length > 0 ? new Date(chats[b][chats[b].length - 1].timestamp).getTime() : 0;
      return lastMessageB - lastMessageA;
    });
    setSortedConnections(orderedConnections);
  }, [connections, chats]);

  if (loading) return <Loading />;
  if (hasFetchedConnections && !connections) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#141414', color: '#7a7670', fontFamily: 'DM Sans, sans-serif' }}>
      No data...
    </div>
  );
  if (!isProfileComplete) return <ProfileCompletePrompt />;

  return (
    <>
      <style>{styles}</style>

      {/* ── Remove connection modal ── */}
      {showModal && (
        <div
          className="cx-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm remove connection"
          onClick={(e) => e.target === e.currentTarget && handleCloseModal()}
        >
          <div className="cx-modal">
            <h2 className="cx-modal-title">Remove connection?</h2>
            <p className="cx-modal-body">
              This will permanently remove this connection and all your chat history with them.
            </p>
            <div className="cx-modal-actions">
              <button className="cx-modal-btn cx-modal-btn-confirm" onClick={handleRemoveConnection}>
                <LuUserX size={15} aria-hidden="true" /> Remove
              </button>
              <button className="cx-modal-btn cx-modal-btn-cancel" onClick={handleCloseModal}>
                <LuX size={15} aria-hidden="true" /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="cx-root"><div className="cx-page">

        {/* ── Sidebar ── */}
        <aside className="cx-sidebar" aria-label="Connections list">
          <div className="cx-sidebar-header">
            <h1 className="cx-sidebar-title">Connections</h1>
          </div>

          {connections && sortedConnections.length > 0 ? (
            <ul className="cx-conn-list" role="list">
              {sortedConnections.map((connection, index) => {
                const isUnread = hasUnreadMessages(connection);
                const isSelected = connection === selectedConnection;
                let badgeClass = 'badge';
                if (isSelected) badgeClass += ' active';
                else if (isUnread) badgeClass += ' unread';

                return (
                  <li
                    key={index}
                    className={`cx-conn-item${isSelected ? ' cx-selected' : ''}`}
                    onClick={() => handleConnectionClick(connection)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleConnectionClick(connection)}
                    aria-pressed={isSelected}
                  >
                    <ConnectionItem
                      id={connection}
                      badge={badgeClass}
                      online={onlineUsers.includes(connection)}
                    />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="cx-conn-empty">No connections yet.</div>
          )}
        </aside>

        {/* ── Main area ── */}
        <main className="cx-main">
          {selectedConnection ? (
            <>
              {/* Info bar */}
              <div className="cx-infobar">
                <div className="cx-infobar-content">
                  <InfoBarItem
                    id={selectedConnection}
                    online={onlineUsers.includes(selectedConnection)}
                  />
                  {isTyping && (
                    <span className="cx-typing" aria-live="polite" aria-label="User is typing">
                      typing…
                    </span>
                  )}
                </div>
                <button
                  className="cx-remove-btn"
                  onClick={handleOpenModal}
                  aria-label="Remove this connection"
                  title="Remove connection"
                >
                  <LuUserX size={17} />
                </button>
              </div>

              {/* Announces chat summary + last 4 messages once when conversation
                  opens. Key forces a fresh DOM node on each conversation switch
                  so the announcement fires exactly once, then goes silent. */}
              <span
                key={`announcement-${selectedConnection}`}
                className="sr-only"
                role="status"
                aria-live="polite"
              >
                {chatAnnouncement}
              </span>

              {/* Messages — silent during initial load, live once settled */}
              <div
                className="cx-messages"
                role="log"
                aria-label="Chat messages"
                aria-live={chatLoaded ? "polite" : "off"}
                onScroll={handleScroll}
              >
                {messages.length > 0 ? (
                  messages.map((message, index) => (
                    <div
                      key={index}
                      className={`cx-bubble ${message.sender === selectedConnection ? 'received' : 'sent'}`}
                    >
                      <div className="cx-bubble-body">
                        <p>
                          {/* Hidden sender label for screen readers */}
                          <span className="sr-only">
                            {message.sender === selectedConnection ? 'Them' : 'You'}:
                          </span>
                          {message.message}
                        </p>
                      </div>
                      <span className="cx-timestamp" aria-hidden="true">
                        {new Date(message.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="cx-no-messages" aria-label="No messages">
                    <LuMessageSquare size={32} className="cx-no-messages-icon" aria-hidden="true" />
                    <span>No messages yet — say hello!</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input bar */}
              <div className="cx-input-bar">
                <input
                  type="text"
                  className="cx-input"
                  value={newMessage}
                  onChange={handleInputChange}
                  placeholder="Type a message…"
                  aria-label="Message input"
                  autoComplete="off"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <button
                  className="cx-send-btn"
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  aria-label="Send message"
                >
                  <LuSendHorizonal size={17} />
                </button>
              </div>
            </>
          ) : (
            <div className="cx-empty-state" aria-label="No conversation selected">
              <LuMessageSquare size={40} className="cx-empty-icon" aria-hidden="true" />
              <span className="cx-empty-label">Select a connection to start chatting</span>
            </div>
          )}
        </main>
      </div>
    </div>
    </>
  );
};

export default Connections;