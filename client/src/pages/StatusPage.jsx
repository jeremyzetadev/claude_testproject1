import { useCallback, useEffect, useState } from 'react';
import ServerStatus from '../components/ServerStatus.jsx';
import * as api from '../services/groceryApi.js';

// Server status: is the server running, for how long, and how much each list holds.
export default function StatusPage() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [checkedAt, setCheckedAt] = useState(null);

  const check = useCallback(async () => {
    setChecking(true);
    setError('');
    try {
      setHealth(await api.getHealth());
    } catch {
      setHealth(null);
      setError('The server is not reachable. Start it with "npm run dev" in server/.');
    } finally {
      setCheckedAt(new Date());
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  return (
    <section className="card">
      <h1 className="card-title">Server status</h1>
      {error && <p className="error">{error}</p>}
      {health && <ServerStatus health={health} />}
      {!health && !error && <p className="empty">Checking…</p>}
      <div className="status-actions">
        <button type="button" className="btn-primary" onClick={check} disabled={checking}>
          {checking ? 'Checking…' : 'Check again'}
        </button>
        {checkedAt && <span className="muted">Last checked {checkedAt.toLocaleTimeString()}</span>}
      </div>
    </section>
  );
}
