import UserRow from "./UserRow";

export default function Directory({ users, onCall, onChat, unreadCounts = {} }) {
  return (
    <section className="directory-section">
      <div className="directory-header">
        <div>
          <span className="eyebrow">GLOBAL DIRECTORY</span>
          <h2>Available Users</h2>
          <p>Browse active users and start a secure encrypted video call or send a message.</p>
        </div>
        <div className="directory-count">
          <span>{users.length}</span>
          <small>ONLINE</small>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="empty-note">
          <div className="empty-icon">🌐</div>
          <h3>No users online</h3>
          <p>
            Open ConvoX in another browser or device and register a different username to begin
            testing peer-to-peer calls and chat.
          </p>
        </div>
      ) : (
        <div className="user-list">
          {users.map((user) => (
            <UserRow
              key={user.username}
              user={user}
              onCall={onCall}
              onChat={onChat}
              unread={unreadCounts[user.username] || 0}
            />
          ))}
        </div>
      )}
    </section>
  );
}
