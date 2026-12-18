// Shows what's picked to move, with buttons to move it or unpick everything.
// Hidden when nothing is picked.
// count: items picked; units: total quantity; verb: "send" or "get".
const BUTTON = { send: 'Send to server', get: 'Get from server' };
const BUSY = { send: 'Sending…', get: 'Getting…' };

export default function StashBar({ count, units, verb = 'send', busy, onConfirm, onDiscard }) {
  if (count === 0) return null;

  return (
    <div className="stash-bar" role="status">
      <span>
        {count} {count === 1 ? 'item' : 'items'} picked · {units} to {verb}
      </span>
      <div className="stash-actions">
        <button type="button" className="btn-link" onClick={onDiscard} disabled={busy}>
          Discard
        </button>
        <button type="button" className="btn-primary" onClick={onConfirm} disabled={busy}>
          {busy ? BUSY[verb] : BUTTON[verb]}
        </button>
      </div>
    </div>
  );
}
