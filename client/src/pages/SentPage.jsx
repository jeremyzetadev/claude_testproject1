import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GroceryList from '../components/GroceryList.jsx';
import StashBar from '../components/StashBar.jsx';
import useSelection from '../hooks/useSelection.js';
import * as api from '../services/groceryApi.js';

// The server list: everything sent with "Send to server", one entry per name.
// Pick items (and how many with − / +), then "Get from server" moves them
// back to the grocery list.
export default function SentPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [getting, setGetting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const picks = useSelection(items);

  useEffect(() => {
    api
      .getStored()
      .then(setItems)
      .catch(() => setError('Could not load the server list. Is the server running?'))
      .finally(() => setLoading(false));
  }, []);

  // After a failed get the list on screen may be out of date (another tab, or
  // a server restart). Reload it: picks for items that are gone are dropped and
  // amounts above what's left are capped, so the next try can work.
  async function reloadAfterError() {
    try {
      setItems(await api.getStored());
    } catch {
      // keep the old list; the error message is already showing
    }
  }

  async function handleGet() {
    setGetting(true);
    setError('');
    setNotice('');
    try {
      const { retrieved, stored } = await api.retrieveItems(picks.picked);
      setItems(stored);
      picks.clear();
      setNotice(
        `Moved to your grocery list: ${retrieved.map((r) => `${r.name} ×${r.quantity}`).join(', ')}.`
      );
    } catch (err) {
      setError(err.message);
      await reloadAfterError();
    } finally {
      setGetting(false);
    }
  }

  function handleDiscard() {
    setError('');
    picks.clear();
  }

  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <section className="card">
      <h1 className="card-title">On the server</h1>
      <p className="muted">
        Items you sent are kept here. Tick the ones you want back, choose how many, and press "Get
        from server" to move them to your grocery list.
      </p>
      {error && <p className="error">{error}</p>}
      {notice && (
        <p className="notice" role="alert">
          {notice} <Link to="/">Open the list</Link>
        </p>
      )}
      {loading ? (
        <p className="empty">Loading…</p>
      ) : (
        <GroceryList
          items={items}
          selection={picks.selection}
          verb="get"
          emptyText="Nothing on the server. Send items from your grocery list first."
          onToggle={picks.toggle}
          onChangeQuantity={picks.setQuantity}
        />
      )}
      <StashBar
        count={picks.count}
        units={picks.units}
        verb="get"
        busy={getting}
        onConfirm={handleGet}
        onDiscard={handleDiscard}
      />
      {items.length > 0 && (
        <footer className="summary">
          <span>
            {items.length} {items.length === 1 ? 'item' : 'items'} on the server · {totalUnits} in
            total
          </span>
        </footer>
      )}
    </section>
  );
}
