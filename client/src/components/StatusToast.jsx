export default function StatusToast({ message }) {
  if (!message) return null;

  return (
    <div className="status-toast fade-in">

      <div className="status-icon">
        ✓
      </div>

      <div className="status-content">
        <h4>Signal Status</h4>
        <p>{message}</p>
      </div>

    </div>
  );
}