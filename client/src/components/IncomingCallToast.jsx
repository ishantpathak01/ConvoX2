export default function IncomingCallToast({ from, onRespond }) {
  if (!from) return null;

  const initials = from.substring(0, 2).toUpperCase();

  return (
    <div className="incoming-toast fade-in">

      <div className="incoming-header">

        <div className="incoming-badge">
          INCOMING CALL
        </div>

      </div>

      <div className="incoming-user">

        <div className="avatar-wrap">

          <div className="ring-pulse"></div>

          <div className="avatar">
            {initials}
          </div>

        </div>

        <div className="incoming-info">

          <h2>{from}</h2>

          <p>
            wants to start a secure video call with you.
          </p>

        </div>

      </div>

      <div className="call-details">

        <div className="detail-card">
          <strong>Encryption</strong>
          <span>End-to-End</span>
        </div>

        <div className="detail-card">
          <strong>Type</strong>
          <span>Video Call</span>
        </div>

      </div>

      <div className="actions">

        <button
          className="decline"
          onClick={() => onRespond(false)}
        >
          Decline
        </button>

        <button
          className="accept"
          onClick={() => onRespond(true)}
        >
          Accept Call
        </button>

      </div>

    </div>
  );
}