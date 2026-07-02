import { useEffect, useRef, useState } from 'react';

export default function ChatWindow({ peer, myUsername, messages = [], onSend, onClose }) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [peer]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(peer, text);
    setText('');
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  function fmt(ts) {
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const initials = peer.substring(0, 2).toUpperCase();

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-left">
          <div className="chat-avatar">{initials}</div>
          <div>
            <strong className="chat-peer-name">{peer}</strong>
            <span className="chat-peer-sub">Online • Encrypted</span>
          </div>
        </div>
        <button className="chat-close-btn" onClick={onClose} aria-label="Close chat">✕</button>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-empty">
            <span>🔒</span>
            <p>Messages are end-to-end encrypted</p>
            <small>Say hi to {peer}!</small>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble-row ${m.self ? 'self' : 'other'}`}>
            {!m.self && (
              <div className="bubble-avatar">{peer.substring(0, 1).toUpperCase()}</div>
            )}
            <div className="chat-bubble">
              <p>{m.text}</p>
              <time>{fmt(m.ts)}</time>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input-row" onSubmit={handleSubmit}>
        <textarea
          ref={inputRef}
          className="chat-input"
          placeholder={`Message ${peer}…`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKey}
          rows={1}
          maxLength={2000}
        />
        <button
          type="submit"
          className="chat-send-btn"
          disabled={!text.trim()}
          aria-label="Send message"
        >
          ➤
        </button>
      </form>
    </div>
  );
}
