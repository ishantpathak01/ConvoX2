import { useState } from "react";

export default function Login({ onRegister, error }) {
  const [value, setValue] = useState("");

  function submit() {
    const username = value.trim();
    if (username) {
      onRegister(username);
    }
  }

  return (
    <section className="login-wrapper">

      <div className="login-panel panel">

        <div className="login-header">

          <div className="login-badge">
            SECURE NETWORK
          </div>

          <h1>
            Welcome to <span>ConvoX</span>
          </h1>

          <p>
            A secure peer-to-peer communication platform powered by WebRTC.
            Connect instantly with other users using end-to-end encrypted
            video calls.
          </p>

        </div>

        <div className="login-form">

          <label>Your Username</label>

          <div className="field-row">

            <input
              type="text"
              placeholder="Enter a unique username..."
              maxLength={20}
              autoComplete="off"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />

            <button
              className="btn"
              onClick={submit}
            >
              Connect
            </button>

          </div>

          {error && (
            <div className="form-error">
              {error}
            </div>
          )}

        </div>

        <div className="login-features">

          <div className="feature-card">
            <div className="feature-icon">🔒</div>

            <div>
              <h3>Encrypted</h3>
              <p>Peer-to-peer secure communication</p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚡</div>

            <div>
              <h3>Fast</h3>
              <p>Instant WebRTC connection setup</p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎥</div>

            <div>
              <h3>HD Video</h3>
              <p>Crystal clear audio and video calls</p>
            </div>
          </div>

        </div>

      </div>

    </section>
  );
}