import { useState } from 'react';
import SentList from '../components/SentList.jsx';
import * as api from '../services/groceryApi.js';

// The server's sent list: what "Send to server" has stored. Nothing loads
// until "Get from server" is clicked, and each click fetches it again.
export default function SentPage() {
  const [batches, setBatches] = useState(null); // null = not fetched yet
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleGet() {
    setLoading(true);
    setError('');
    try {
      setBatches(await api.getSentBatches());
    } catch (err) {
      setError(`Could not get the sent list: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <h1 className="card-title">Sent to server</h1>
      <p className="muted">
        Items sent with "Send to server" leave your grocery list and are kept on the server, in
        this separate list.
      </p>
      <button type="button" className="btn-primary" onClick={handleGet} disabled={loading}>
        {loading ? 'Getting…' : 'Get from server'}
      </button>
      {error && <p className="error">{error}</p>}
      {batches === null ? (
        !error && <p className="empty">Click "Get from server" to load the list.</p>
      ) : (
        <SentList batches={batches} />
      )}
    </section>
  );
}
