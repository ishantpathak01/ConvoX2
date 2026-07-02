import { useEffect, useRef, useState } from "react";
import UserRow from "./UserRow";

export default function SearchPanel({ onSearch, results, onCall, onChat, unreadCounts = {} }) {
  const [query, setQuery] = useState("");
  const debounceRef = useRef(null);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (!query.trim()) return;
    debounceRef.current = setTimeout(() => {
      onSearch(query.trim());
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [query, onSearch]);

  return (
    <section className="search-panel panel">
      <div className="search-header">
        <div>
          <span className="eyebrow">USER DISCOVERY</span>
          <h2>Search the Network</h2>
          <p>Find any active user instantly and start a secure video call or chat.</p>
        </div>
        <div className="search-icon">🔍</div>
      </div>

      <div className="search-box">
        <input
          type="text"
          placeholder="Search username..."
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {!query.trim() && (
        <div className="search-placeholder">
          <div className="placeholder-icon">🌐</div>
          <h3>Start typing to search</h3>
          <p>Search users by their username. Results will appear instantly as you type.</p>
        </div>
      )}

      {query.trim() && results !== null && results.length === 0 && (
        <div className="empty-note">
          <div className="empty-icon">🔎</div>
          <h3>No results found</h3>
          <p>No online user matches "<strong>{query}</strong>"</p>
        </div>
      )}

      {results && results.length > 0 && (
        <div className="user-list">
          {results.map((user) => (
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
