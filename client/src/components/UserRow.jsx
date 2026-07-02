export default function UserRow({ user, onCall, onChat, unread = 0 }) {
  const initials = user.username.substring(0, 2).toUpperCase();
  const isBusy = user.status === 'busy';

  return (
    <div className="user-row">
      <div className="user-top">
        <div className="avatar">{initials}</div>
        <div className={`status-badge ${isBusy ? 'busy' : 'online'}`}>
          <span className="blip"></span>
          {isBusy ? 'Busy' : 'Online'}
        </div>
      </div>

      <div className="user-body">
        <h3 className="uname">{user.username}</h3>
        <p className="user-role">Secure Signal User</p>
      </div>

      <div className="user-info">
        <div className="info-item">
          <small>Status</small>
          <strong>{isBusy ? 'In Call' : 'Available'}</strong>
        </div>
        <div className="info-item">
          <small>Security</small>
          <strong>Encrypted</strong>
        </div>
      </div>

      <div className="user-actions">
        <button
          className="msg-btn"
          onClick={() => onChat(user.username)}
        >
          {unread > 0 && <span className="unread-badge">{unread}</span>}
          💬 Message
        </button>

        <button
          className="call-btn"
          disabled={isBusy}
          onClick={() => onCall(user.username)}
        >
          {isBusy ? 'Unavailable' : '📹 Call'}
        </button>
      </div>
    </div>
  );
}
