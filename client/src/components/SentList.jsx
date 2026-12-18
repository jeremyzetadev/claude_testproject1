// Shows the batches the server has recorded from "Send to server", newest first.
export default function SentList({ batches }) {
  if (batches.length === 0) {
    return <p className="empty">Nothing has been sent to the server yet.</p>;
  }

  return (
    <div className="sent-list">
      {batches.map((batch) => (
        <section key={batch.id} className="sent-batch" aria-label={`Sent ${formatTime(batch.sentAt)}`}>
          <h2 className="sent-time">
            {formatTime(batch.sentAt)} · {batch.items.length}{' '}
            {batch.items.length === 1 ? 'item' : 'items'}
          </h2>
          <ul>
            {batch.items.map((item) => (
              <li key={item.id}>
                {item.name}
                {item.quantity > 1 && <span className="item-qty"> ×{item.quantity}</span>}
                <span className={`sent-tag${item.purchased ? ' done' : ''}`}>
                  {item.purchased ? 'purchased' : 'not purchased'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function formatTime(iso) {
  return new Date(iso).toLocaleString();
}
