import { useEffect, useRef, useState } from "react";
import ChatWindow from "./ChatWindow";

export default function CallModal({
  callState,
  callPeer,
  localStream,
  remoteStream,
  onHangUp,
  onToggleTrack,
  chatMessages = [],
  myUsername,
  onSendChat,
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (localVideoRef.current)
      localVideoRef.current.srcObject = localStream || null;
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current)
      remoteVideoRef.current.srcObject = remoteStream || null;
  }, [remoteStream]);

  useEffect(() => {
    if (callState !== "live") {
      setSeconds(0);
      return;
    }
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [callState]);

  useEffect(() => {
    if (callState === "idle") {
      setMicOn(true);
      setCamOn(true);
      setChatOpen(false);
    }
  }, [callState]);

  if (callState === "idle" || !callPeer) return null;

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const initials = callPeer.substring(0, 2).toUpperCase();
  const isLive = callState === "live";

  function toggleMic() {
    const next = !micOn;
    setMicOn(next);
    onToggleTrack("audio", next);
  }

  function toggleCam() {
    const next = !camOn;
    setCamOn(next);
    onToggleTrack("video", next);
  }

  return (
    <div className="call-overlay">
      <div className={`call-modal ${chatOpen ? "with-chat" : ""}`}>

        <div className="call-main">
          <div className="call-stage">
            <video ref={remoteVideoRef} className="remote-video" autoPlay playsInline />

            {!remoteStream && (
              <div className="agent-avatar float">{initials}</div>
            )}

            <div className={`call-status ${isLive ? "live" : ""}`}>
              <span className="blip"></span>
              {isLive ? "LIVE" : "CONNECTING"}
            </div>

            {isLive && (
              <div className="call-timer">{mm}:{ss}</div>
            )}

            <div className="local-pip">
              {localStream ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  style={{ transform: "scaleX(-1)" }}
                />
              ) : (
                <div className="pip-fallback">Camera Disabled</div>
              )}
            </div>
          </div>

          <div className="call-meta">
            <h2>{callPeer}</h2>
            <p>
              {isLive ? "Secure WebRTC Connection" : "Establishing encrypted connection..."}
            </p>
            <div className="connection-quality">
              <div className="quality-bar"><span></span></div>
              <small>Excellent Connection</small>
            </div>
          </div>

          <div className="call-controls">
            <button className={`ctrl-btn ${!micOn ? "active-off" : ""}`} onClick={toggleMic}>
              {micOn ? "🎤" : "🔇"}
            </button>
            <button className={`ctrl-btn ${!camOn ? "active-off" : ""}`} onClick={toggleCam}>
              {camOn ? "📹" : "🚫"}
            </button>
            <button
              className={`ctrl-btn ${chatOpen ? "chat-active" : ""}`}
              onClick={() => setChatOpen((o) => !o)}
              title="Toggle chat"
            >
              💬
            </button>
            <button className="ctrl-btn">🔊</button>
            <button className="ctrl-btn end" onClick={onHangUp}>📞</button>
          </div>
        </div>

        {chatOpen && (
          <div className="call-chat-panel">
            <ChatWindow
              peer={callPeer}
              myUsername={myUsername}
              messages={chatMessages}
              onSend={onSendChat}
              onClose={() => setChatOpen(false)}
            />
          </div>
        )}

      </div>
    </div>
  );
}
