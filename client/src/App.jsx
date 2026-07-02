import { useState } from "react";
import { useSignaling } from "./hooks/useSignaling";

import Login from "./components/Login";
import SearchPanel from "./components/SearchPanel";
import Directory from "./components/Directory";
import IncomingCallToast from "./components/IncomingCallToast";
import StatusToast from "./components/StatusToast";
import CallModal from "./components/CallModal";
import ChatWindow from "./components/ChatWindow";

export default function App() {
  const {
    myUsername,
    registerError,
    directory,
    searchResults,
    incomingFrom,
    statusMessage,
    callState,
    callPeer,
    localStream,
    remoteStream,
    chatMessages,
    unreadCounts,
    register,
    search,
    requestCall,
    respondToCall,
    hangUp,
    toggleTrack,
    sendChat,
    openChat,
    closeChat,
  } = useSignaling();

  const [chatWith, setChatWith] = useState(null);

  function handleOpenChat(username) {
    setChatWith(username);
    openChat(username);
  }

  function handleCloseChat() {
    setChatWith(null);
    closeChat();
  }

  const onlineUsers = directory.filter((u) => u.online).length;

  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  return (
    <>
      {/* ================= NAVBAR ================= */}
      <nav className="navbar">
        <div className="wrap nav-content">
          <div className="logo">
            <span className="dot"></span>
            <div>
              <h2>ConvoX</h2>
              <small>Secure Communication Platform</small>
            </div>
          </div>

          {myUsername && (
            <div className="navbar-right">
              {totalUnread > 0 && (
                <div className="nav-unread-badge">{totalUnread} new</div>
              )}
              <div className="me-pill">
                <span className="blip"></span>
                <div>
                  <strong>{myUsername}</strong>
                  <small>ONLINE</small>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* ================= MAIN ================= */}
      <main className="dashboard">
        <div className="wrap">
          {!myUsername ? (
            <Login onRegister={register} error={registerError} />
          ) : (
            <>
              {/* HERO */}
              <section className="hero-card panel">
                <div className="hero-text">
                  <span className="eyebrow">ENCRYPTED NETWORK</span>
                  <h1>Secure Peer-to-Peer Video & Chat</h1>
                  <p>
                    Discover users instantly, establish encrypted WebRTC
                    connections, and communicate with zero intermediaries.
                  </p>
                </div>
                <SearchPanel
                  onSearch={search}
                  results={searchResults}
                  onCall={requestCall}
                  onChat={handleOpenChat}
                  unreadCounts={unreadCounts}
                />
              </section>

              {/* STATS */}
              <section className="stats-grid">
                <div className="stat-card">
                  <span className="stat-label">ONLINE USERS</span>
                  <h2>{onlineUsers}</h2>
                  <p>Available right now</p>
                </div>
                <div className="stat-card">
                  <span className="stat-label">TOTAL DIRECTORY</span>
                  <h2>{directory.length}</h2>
                  <p>Registered identities</p>
                </div>
                <div className="stat-card">
                  <span className="stat-label">ENCRYPTION</span>
                  <h2>AES</h2>
                  <p>End-to-End Secure</p>
                </div>
                <div className="stat-card">
                  <span className="stat-label">STATUS</span>
                  <h2>LIVE</h2>
                  <p>WebRTC Active</p>
                </div>
              </section>

              {/* CONTENT */}
              <section className="dashboard-grid">
                {/* LEFT */}
                <div className="panel large-panel">
                  <div className="panel-header">
                    <span className="eyebrow">GLOBAL DIRECTORY</span>
                    <h2>Available Users</h2>
                  </div>
                  <Directory
                    users={directory}
                    onCall={requestCall}
                    onChat={handleOpenChat}
                    unreadCounts={unreadCounts}
                  />
                </div>

                {/* RIGHT */}
                <aside className="sidebar">
                  <div className="panel">
                    <span className="eyebrow">NETWORK STATUS</span>
                    <h2>System Health</h2>
                    <div className="status-item">
                      <span>Signal Server</span>
                      <strong className="online">ONLINE</strong>
                    </div>
                    <div className="status-item">
                      <span>Encryption</span>
                      <strong className="online">ACTIVE</strong>
                    </div>
                    <div className="status-item">
                      <span>ICE Connection</span>
                      <strong className="online">READY</strong>
                    </div>
                    <div className="status-item">
                      <span>WebRTC</span>
                      <strong className="online">CONNECTED</strong>
                    </div>
                  </div>

                  <div className="panel">
                    <span className="eyebrow">ACTIVITY</span>
                    <h2>Overview</h2>
                    <div className="activity-item">👥 {onlineUsers} users online</div>
                    <div className="activity-item">🔒 End-to-End Encryption Enabled</div>
                    <div className="activity-item">📡 Ready to receive calls</div>
                    <div className="activity-item">🎥 HD Video Supported</div>
                  </div>
                </aside>
              </section>
            </>
          )}
        </div>
      </main>

      {/* ================= POPUPS ================= */}
      <IncomingCallToast from={incomingFrom} onRespond={respondToCall} />
      <StatusToast message={statusMessage} />

      <CallModal
        callState={callState}
        callPeer={callPeer}
        localStream={localStream}
        remoteStream={remoteStream}
        onHangUp={hangUp}
        onToggleTrack={toggleTrack}
        chatMessages={callPeer ? (chatMessages[callPeer] || []) : []}
        myUsername={myUsername}
        onSendChat={sendChat}
      />

      {/* ================= CHAT DRAWER ================= */}
      {chatWith && callState === "idle" && (
        <div className="chat-drawer-overlay" onClick={handleCloseChat}>
          <div className="chat-drawer" onClick={(e) => e.stopPropagation()}>
            <ChatWindow
              peer={chatWith}
              myUsername={myUsername}
              messages={chatMessages[chatWith] || []}
              onSend={sendChat}
              onClose={handleCloseChat}
            />
          </div>
        </div>
      )}
    </>
  );
}
