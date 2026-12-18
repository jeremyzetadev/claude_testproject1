// Shows how many checkbox changes are waiting in the stash, with buttons to
// send them to the server or throw them away. Hidden when the stash is empty.
export default function StashBar({ count, sending, onSend, onDiscard }) {
  if (count === 0) return null;

  return (
    <div className="stash-bar" role="status">
      <span>
        {count} {count === 1 ? 'change' : 'changes'} not sent yet
      </span>
      <div className="stash-actions">
        <button type="button" className="btn-link" onClick={onDiscard} disabled={sending}>
          Discard
        </button>
        <button type="button" className="btn-primary" onClick={onSend} disabled={sending}>
          {sending ? 'Sending…' : 'Send to server'}
        </button>
      </div>
    </div>
  );
}
