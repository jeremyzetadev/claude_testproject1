// Shows what's picked to send to the server, with buttons to send it or
// unpick everything. Hidden when nothing is picked.
// count: number of items picked; units: total quantity that will be sent.
export default function StashBar({ count, units, sending, onSend, onDiscard }) {
  if (count === 0) return null;

  return (
    <div className="stash-bar" role="status">
      <span>
        {count} {count === 1 ? 'item' : 'items'} picked · {units} to send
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
